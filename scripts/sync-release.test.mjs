// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";

// Exercise the actual github-script steps without an implementation helper.
const workflow = readFileSync(
  new URL("../.github/workflows/sync-release.yml", import.meta.url),
  "utf8",
);
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const steps = [...workflow.matchAll(/^ {10}script: \|\n((?: {12}.*\n|\n)+)/gm)].map(
  (match) => new AsyncFunction("github", "context", "core", match[1].replace(/^ {12}/gm, "")),
);
const context = {
  repo: { owner: "owner", repo: "fall" },
  payload: { workflow_run: { id: 170, html_url: "https://example.test/release/170" } },
};
const branch = "sync/develop-170";

function fixture(existing = []) {
  const pr = { number: 12, state: "open", html_url: "https://example.test/pr/12" };
  const summary = {
    addHeading: vi.fn(() => summary),
    addLink: vi.fn(() => summary),
    write: vi.fn(),
  };
  const core = { setOutput: vi.fn(), info: vi.fn(), summary };
  const github = {
    paginate: vi.fn().mockResolvedValue(existing),
    rest: {
      actions: { listJobsForWorkflowRun: vi.fn() },
      pulls: { list: vi.fn(), create: vi.fn().mockResolvedValue({ data: pr }) },
      git: {
        getRef: vi.fn(async ({ ref }) => {
          if (ref === "heads/main") return { data: { object: { sha: "latest-main" } } };
          throw Object.assign(new Error("Branch absent"), { status: 404 });
        }),
        createRef: vi.fn(),
      },
      repos: { compareCommitsWithBasehead: vi.fn().mockResolvedValue({ data: { ahead_by: 3 } }) },
      users: { getAuthenticated: vi.fn().mockResolvedValue({ data: { login: "creator" } }) },
      issues: { setLabels: vi.fn(), addAssignees: vi.fn() },
    },
  };
  return { github, core, run: () => steps[1](github, context, core) };
}

test("only a successful release job qualifies, including when internal main merges skip Release", async () => {
  const f = fixture();
  for (const conclusion of ["success", "skipped", "failure"]) {
    f.github.paginate.mockResolvedValue([{ name: "release", conclusion }]);
    await steps[0](f.github, context, f.core);
    expect(f.core.setOutput).toHaveBeenLastCalledWith("published", conclusion === "success");
  }
  expect(workflow).toContain("github.event.workflow_run.conclusion == 'success'");
});

test("branches from latest main and opens an internal PR into develop without creating commits", async () => {
  const f = fixture();
  await f.run();
  expect(f.github.rest.git.createRef).toHaveBeenCalledWith({
    owner: "owner",
    repo: "fall",
    ref: `refs/heads/${branch}`,
    sha: "latest-main",
  });
  expect(f.github.rest.pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({
      head: branch,
      base: "develop",
      body: expect.stringContaining("**develop**"),
    }),
  );
  expect(f.github.rest.issues.setLabels).toHaveBeenCalledWith(
    expect.objectContaining({ labels: ["kind/internal"] }),
  );
  expect(f.github.rest.issues.addAssignees).toHaveBeenCalledWith(
    expect.objectContaining({ assignees: ["creator"] }),
  );
  expect(f.core.setOutput).toHaveBeenCalledWith("pull-request-number", 12);
  expect(f.core.summary.addLink).toHaveBeenCalledWith("PR #12", "https://example.test/pr/12");
});

test("retry reuses an open PR and repairs its labels/assignment without replacing its branch", async () => {
  const f = fixture([{ number: 12, state: "open", html_url: "https://example.test/pr/12" }]);
  await f.run();
  expect(f.github.rest.pulls.create).not.toHaveBeenCalled();
  expect(f.github.rest.git.getRef).not.toHaveBeenCalled();
  expect(f.github.rest.issues.setLabels).toHaveBeenCalled();
});

test("retry after branch creation reuses that branch if opening the PR previously failed", async () => {
  const f = fixture();
  f.github.rest.git.getRef.mockResolvedValue({ data: { object: { sha: "latest-main" } } });
  await f.run();
  expect(f.github.rest.git.createRef).not.toHaveBeenCalled();
  expect(f.github.rest.pulls.create).toHaveBeenCalledOnce();
});

test("a completed sync remains a no-op after its branch has been deleted", async () => {
  const f = fixture([
    { number: 12, state: "closed", merged_at: "today", html_url: "https://example.test/pr/12" },
  ]);
  await f.run();
  expect(f.github.rest.git.getRef).not.toHaveBeenCalled();
  expect(f.github.rest.pulls.create).not.toHaveBeenCalled();
  expect(f.github.rest.issues.setLabels).not.toHaveBeenCalled();
});

test("main already contained in develop needs no branch or PR", async () => {
  const f = fixture();
  f.github.rest.repos.compareCommitsWithBasehead.mockResolvedValue({ data: { ahead_by: 0 } });
  await f.run();
  expect(f.github.rest.git.createRef).not.toHaveBeenCalled();
  expect(f.github.rest.pulls.create).not.toHaveBeenCalled();
});

test("a closed unmerged PR requires manual reopening instead of creating duplicates", async () => {
  const f = fixture([{ number: 12, state: "closed" }]);
  await expect(f.run()).rejects.toThrow("Reopen sync PR #12");
  expect(f.github.rest.pulls.create).not.toHaveBeenCalled();
});
