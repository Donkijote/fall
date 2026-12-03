// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";

import { publishedRun, releaseFiles, syncRelease } from "./sync-release.mjs";

const source = "a".repeat(40);
const metadata = { version: "0.3.0", tag: "v0.3.0", commit: source };
const initial = {
  "package.json": '{\n  "version": "0.2.0"\n}\n',
  "CHANGELOG.md": "### CHANGELOG\n\n## [Unreleased]\n\n### Added\n\n- New work\n\n## [0.2.0]\n",
};

function fixture() {
  const commits = new Map([
    [source, { files: initial, parents: [] }],
    ["develop-work", { files: { ...initial, "new-feature": "preserve me" }, parents: [source] }],
  ]);
  const branches = { main: source, develop: "develop-work" };
  const prs = [];
  let sequence = 0;
  const state = { merge: true, failDevelop: false, failPR: false, signed: true };
  const ancestor = (base, head) =>
    base === head || (commits.get(head)?.parents ?? []).some((parent) => ancestor(base, parent));
  const addCommit = (files, parents) => {
    const sha = `commit-${++sequence}`;
    commits.set(sha, { files, parents });
    return sha;
  };
  const notFound = () => {
    throw Object.assign(new Error("Not found"), { status: 404 });
  };
  const github = {
    paginate: vi.fn(async (_method, params) =>
      prs.filter(
        (pr) => `${"owner"}:${pr.head.ref}` === params.head && pr.base.ref === params.base,
      ),
    ),
    rest: {
      repos: {
        getReleaseByTag: vi.fn(async () => ({
          data: { html_url: "https://example.test/v0.3.0", draft: false, prerelease: false },
        })),
        getCommit: vi.fn(async ({ ref }) => ({
          data: {
            sha: ref === metadata.tag ? source : branches[ref],
            commit: { verification: { verified: state.signed } },
          },
        })),
        getContent: vi.fn(async ({ path, ref }) => ({
          data: { content: Buffer.from(commits.get(ref).files[path]).toString("base64") },
        })),
        compareCommitsWithBasehead: vi.fn(async ({ basehead }) => {
          const [base, head] = basehead.split("...");
          return { data: { status: ancestor(base, head) ? "ahead" : "diverged" } };
        }),
      },
      git: {
        getRef: vi.fn(async ({ ref }) => {
          const sha = branches[ref.slice(6)];
          if (!sha) return notFound();
          return { data: { object: { sha } } };
        }),
        createRef: vi.fn(async ({ ref, sha }) => {
          if (state.failDevelop && ref.includes("sync/develop"))
            throw new Error("Develop creation failed");
          branches[ref.slice(11)] = sha;
        }),
      },
      users: { getAuthenticated: vi.fn(async () => ({ data: { login: "creator" } })) },
      issues: { setLabels: vi.fn(), addAssignees: vi.fn() },
      pulls: {
        list: vi.fn(),
        create: vi.fn(async (params) => {
          if (state.failPR) throw new Error("PR creation failed");
          const pr = {
            ...params,
            number: prs.length + 1,
            node_id: `pr-${prs.length + 1}`,
            html_url: `https://example.test/pr/${prs.length + 1}`,
            state: "open",
            head: { ref: params.head, sha: branches[params.head] },
            base: { ref: params.base },
          };
          prs.push(pr);
          return { data: pr };
        }),
        update: vi.fn(async ({ pull_number, ...params }) => {
          const pr = prs.find((item) => item.number === pull_number);
          Object.assign(pr, params);
          return { data: pr };
        }),
        get: vi.fn(async ({ pull_number }) => {
          const pr = prs.find((item) => item.number === pull_number);
          if (state.merge && pr.base.ref === "main" && !pr.merged) {
            pr.merged = true;
            pr.merged_at = "today";
            pr.state = "closed";
            branches.main = addCommit(commits.get(branches[pr.head.ref]).files, [
              branches.main,
              branches[pr.head.ref],
            ]);
            pr.merge_commit_sha = branches.main;
            // Reproduce GitHub's automatic deletion before the develop step.
            delete branches[pr.head.ref];
          }
          return { data: pr };
        }),
      },
    },
    graphql: vi.fn(async (_query, { input }) => {
      if (!input) return {};
      const files = { ...commits.get(input.expectedHeadOid).files };
      for (const { path, contents } of input.fileChanges.additions)
        files[path] = Buffer.from(contents, "base64").toString("utf8");
      branches[input.branch.branchName] = addCommit(files, [input.expectedHeadOid]);
      return {};
    }),
  };
  const summary = {
    addHeading: vi.fn(() => summary),
    addTable: vi.fn(() => summary),
    addRaw: vi.fn(() => summary),
    write: vi.fn(),
  };
  const core = { setOutput: vi.fn(), summary };
  const run = () =>
    syncRelease({
      github,
      core,
      context: { repo: { owner: "owner", repo: "fall" } },
      metadata,
      wait: vi.fn(),
    });
  return { github, core, run, branches, prs, commits, state, ancestor, addCommit };
}

test("creates a separate develop branch at merged main after main branch auto-deletion", async () => {
  const f = fixture();
  await f.run();
  expect(f.branches["sync/release-0.3.0"]).toBeUndefined();
  expect(f.branches["sync/develop-0.3.0"]).toBe(f.branches.main);
  expect(f.ancestor(source, f.branches["sync/develop-0.3.0"])).toBe(true);
  expect(f.commits.get(f.branches.develop).files["new-feature"]).toBe("preserve me");
  expect(f.prs.map((pr) => pr.base.ref)).toEqual(["main", "develop"]);
  expect(f.prs[1].body).toContain("**develop**");
  expect(f.prs[1].title).toBe("Sync Release 0.3.0 into develop");
  expect(f.github.rest.issues.setLabels).toHaveBeenLastCalledWith(
    expect.objectContaining({ labels: ["kind/internal"] }),
  );
  expect(f.github.rest.issues.addAssignees).toHaveBeenLastCalledWith(
    expect.objectContaining({ assignees: ["creator"] }),
  );
  expect(f.core.setOutput).toHaveBeenCalledWith("pr_main", 1);
  expect(f.core.setOutput).toHaveBeenCalledWith("pr_develop", 2);
});

test("retry before main merges resumes the same version and PR", async () => {
  const f = fixture();
  f.state.merge = false;
  await expect(f.run()).rejects.toThrow("Timed out");
  const head = f.branches["sync/release-0.3.0"];
  f.state.merge = true;
  await f.run();
  expect(f.prs).toHaveLength(2);
  expect(f.github.graphql.mock.calls.filter(([, params]) => params.input)).toHaveLength(1);
  expect(JSON.parse(f.commits.get(head).files["package.json"]).version).toBe("0.3.0");
});

test("retry after main merges works with the deleted main branch and reuses an open develop PR", async () => {
  const f = fixture();
  f.state.failDevelop = true;
  await expect(f.run()).rejects.toThrow("Develop creation failed");
  expect(f.branches["sync/release-0.3.0"]).toBeUndefined();
  f.state.failDevelop = false;
  await f.run();
  const head = f.branches["sync/develop-0.3.0"];
  await f.run();
  expect(f.prs).toHaveLength(2);
  expect(f.branches["sync/develop-0.3.0"]).toBe(head);
  expect(f.commits.get(head).files["CHANGELOG.md"].match(/## \[0.3.0\]/g)).toHaveLength(1);
});

test("retry after branch signing but before PR creation reuses the signed commit", async () => {
  const f = fixture();
  f.state.failPR = true;
  await expect(f.run()).rejects.toThrow("PR creation failed");
  const head = f.branches["sync/release-0.3.0"];
  f.state.failPR = false;
  await f.run();
  expect(f.github.graphql.mock.calls.filter(([, params]) => params.input)).toHaveLength(1);
  expect(f.ancestor(head, f.branches.main)).toBe(true);
});

test("retry after branch creation but before signing completes the same branch", async () => {
  const f = fixture();
  f.branches["sync/release-0.3.0"] = source;
  await f.run();
  expect(f.prs).toHaveLength(2);
});

test("refuses an open main PR whose release files were changed before retry", async () => {
  const f = fixture();
  f.state.merge = false;
  await expect(f.run()).rejects.toThrow("Timed out");
  const old = f.branches["sync/release-0.3.0"];
  f.branches["sync/release-0.3.0"] = f.addCommit(
    { ...f.commits.get(old).files, "package.json": '{"version":"9.0.0"}' },
    [old],
  );
  f.state.merge = true;
  await expect(f.run()).rejects.toThrow("unexpected release files");
  expect(f.branches.main).toBe(source);
});

test("completed sync is a no-op even if newer main/develop releases now exist", async () => {
  const f = fixture();
  await f.run();
  const pr = f.prs[1];
  pr.merged_at = "today";
  pr.state = "closed";
  pr.merge_commit_sha = f.addCommit(
    { ...f.commits.get(f.branches.main).files, "new-feature": "preserved" },
    [f.branches.develop, f.branches.main],
  );
  f.branches.develop = pr.merge_commit_sha;
  delete f.branches["sync/develop-0.3.0"];
  f.branches.main = f.addCommit({ ...initial, "package.json": '{"version":"0.4.0"}' }, [
    f.branches.main,
  ]);
  await f.run();
  expect(f.prs).toHaveLength(2);
  expect(f.core.setOutput).toHaveBeenLastCalledWith("state", "Already synced");
});

test("already synchronized branches need no new commits or PRs (release/current)", async () => {
  const f = fixture();
  const files = releaseFiles(initial["package.json"], initial["CHANGELOG.md"], metadata.version);
  f.branches.main = f.addCommit(files, [source]);
  f.branches.develop = f.addCommit({ ...files, "new-feature": "preserved" }, [
    f.branches.main,
    f.branches.develop,
  ]);
  await f.run();
  expect(f.prs).toHaveLength(0);
  expect(f.github.graphql).not.toHaveBeenCalled();
});

test("uses published metadata without recomputing a version bump", async () => {
  const f = fixture();
  await f.run();
  expect(JSON.parse(f.commits.get(f.branches.main).files["package.json"]).version).toBe(
    metadata.version,
  );
});

test("rejects mismatched published tags, unsigned commits and divergent existing branches", async () => {
  const mismatch = fixture();
  mismatch.github.rest.repos.getCommit.mockResolvedValue({ data: { sha: "wrong" } });
  await expect(mismatch.run()).rejects.toThrow("does not match");
  const unsigned = fixture();
  unsigned.state.signed = false;
  await expect(unsigned.run()).rejects.toThrow("not verified");
  expect(unsigned.prs).toHaveLength(0);
  const divergent = fixture();
  divergent.branches["sync/develop-0.3.0"] = divergent.branches.develop;
  await expect(divergent.run()).rejects.toThrow("has changed");
});

test("release files are formatted, idempotent and preserve unreleased notes", () => {
  const result = releaseFiles(initial["package.json"], initial["CHANGELOG.md"], "0.3.0");
  expect(result["CHANGELOG.md"]).toBe(
    "### CHANGELOG\n\n## [Unreleased]\n\n## [0.3.0]\n\n### Added\n\n- New work\n\n## [0.2.0]\n",
  );
  expect(releaseFiles(result["package.json"], result["CHANGELOG.md"], "0.3.0")).toEqual(result);
  expect(() => releaseFiles('{"version":"0.4.0"}', initial["CHANGELOG.md"], "0.3.0")).toThrow(
    "newer version",
  );
  expect(() =>
    releaseFiles(initial["package.json"], "## [0.3.0]\n\n## [0.3.0]\n", "0.3.0"),
  ).toThrow("Duplicate");
});

test("workflow uses trusted metadata and a user token; independent checks run on generated PR opening", () => {
  const sync = readFileSync(
    new URL("../.github/workflows/sync-release.yml", import.meta.url),
    "utf8",
  );
  const check = readFileSync(
    new URL("../.github/workflows/report-build-status.yml", import.meta.url),
    "utf8",
  );
  expect(sync).toContain("name: cloudflare-release-assets");
  expect(sync).toContain("run-id: ${{ steps.release_run.outputs.id }}");
  expect(sync).toContain("github-token: ${{ secrets.TOKEN }}");
  expect(sync).toContain("cancel-in-progress: false");
  expect(check).toContain("types: [opened, reopened, ready_for_review, synchronize]");
  expect(check).toContain("ref: ${{ github.event.pull_request.head.sha }}");
  expect(check).toContain("pnpm run test:coverage");
});

test("only successful Release jobs qualify; internal main merges with skipped releases are no-ops", async () => {
  const github = {
    rest: {
      actions: {
        getWorkflowRun: vi.fn(async () => ({
          data: {
            id: 42,
            path: ".github/workflows/build-release.yml",
            event: "pull_request",
            conclusion: "success",
          },
        })),
        listJobsForWorkflowRun: vi.fn(),
      },
    },
    paginate: vi.fn(async () => [{ name: "release", conclusion: "success" }]),
  };
  const context = { repo: { owner: "owner", repo: "fall" } };
  expect(await publishedRun(github, context, "42")).toBe(42);
  github.paginate.mockResolvedValue([{ name: "release", conclusion: "skipped" }]);
  expect(await publishedRun(github, context, "42")).toBeNull();
  await expect(publishedRun(github, context, "invalid")).rejects.toThrow("Invalid");
  github.rest.actions.getWorkflowRun.mockResolvedValue({
    data: { path: "wrong.yml", event: "pull_request", conclusion: "success" },
  });
  await expect(publishedRun(github, context, "42")).rejects.toThrow("Expected a successful");
});
