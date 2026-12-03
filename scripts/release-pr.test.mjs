// @vitest-environment node
import { expect, test, vi } from "vitest";

import { versionPR } from "./release-pr.mjs";

function fixture(existing = []) {
  const params = {
    repo: { owner: "owner", repo: "fall" },
    branch: "release/prepare-170",
    base: "main",
    start: "source",
    files: { "package.json": '{"version":"0.4.0"}' },
    title: "Release 0.4.0",
    body: "Review stable version",
    labels: ["kind/internal", "release/minor"],
  };
  const github = {
    paginate: vi.fn().mockResolvedValue(existing),
    graphql: vi.fn().mockResolvedValue({ createCommitOnBranch: { commit: { oid: "signed" } } }),
    rest: {
      git: {
        getRef: vi.fn().mockRejectedValue(Object.assign(new Error("missing"), { status: 404 })),
        createRef: vi.fn(),
      },
      repos: {
        getContent: vi.fn(async ({ ref }) => ({
          data: {
            content: Buffer.from(
              ref === "signed" ? params.files["package.json"] : '{"version":"0.4.0-snapshot"}',
            ).toString("base64"),
          },
        })),
        getCommit: vi
          .fn()
          .mockResolvedValue({ data: { commit: { verification: { verified: true } } } }),
      },
      pulls: {
        list: vi.fn(),
        create: vi.fn().mockResolvedValue({ data: { number: 12, state: "open" } }),
      },
      users: { getAuthenticated: vi.fn().mockResolvedValue({ data: { login: "creator" } }) },
      issues: { setLabels: vi.fn(), addAssignees: vi.fn() },
    },
  };
  const run = () => versionPR({ ...params, github });
  return { github, params, run };
}

test("creates a GitHub-signed commit on the source ancestry and verifies it before opening the PR", async () => {
  const f = fixture();
  await f.run();
  expect(f.github.rest.git.createRef).toHaveBeenCalledWith(
    expect.objectContaining({ sha: "source" }),
  );
  expect(f.github.graphql).toHaveBeenCalledWith(
    expect.stringContaining("createCommitOnBranch"),
    expect.objectContaining({ input: expect.objectContaining({ expectedHeadOid: "source" }) }),
  );
  expect(f.github.rest.repos.getCommit).toHaveBeenCalledWith(
    expect.objectContaining({ ref: "signed" }),
  );
  expect(f.github.rest.pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({ base: "main", head: "release/prepare-170" }),
  );
  expect(f.github.rest.issues.setLabels).toHaveBeenCalledWith(
    expect.objectContaining({ labels: ["kind/internal", "release/minor"] }),
  );
  expect(f.github.rest.issues.addAssignees).toHaveBeenCalledWith(
    expect.objectContaining({ assignees: ["creator"] }),
  );
});

test("unverified commits cannot open a release or snapshot PR", async () => {
  const f = fixture();
  f.github.rest.repos.getCommit.mockResolvedValue({
    data: { commit: { verification: { verified: false } } },
  });
  await expect(f.run()).rejects.toThrow("not verified");
  expect(f.github.rest.pulls.create).not.toHaveBeenCalled();
});

test("retry after signing but before opening the PR reuses the commit without another commit or push", async () => {
  const f = fixture();
  f.github.rest.git.getRef.mockResolvedValue({ data: { object: { sha: "signed" } } });
  await f.run();
  expect(f.github.graphql).not.toHaveBeenCalled();
  expect(f.github.rest.git.createRef).not.toHaveBeenCalled();
  expect(f.github.rest.pulls.create).toHaveBeenCalledOnce();
});

test("retry after branch creation but before signing completes the branch", async () => {
  const f = fixture();
  f.github.rest.git.getRef.mockResolvedValue({ data: { object: { sha: "source" } } });
  await f.run();
  expect(f.github.graphql).toHaveBeenCalledOnce();
  expect(f.github.rest.git.createRef).not.toHaveBeenCalled();
});

test("unexpected branch edits and API permission failures stop without overwriting anything", async () => {
  const f = fixture();
  f.github.rest.git.getRef.mockResolvedValue({ data: { object: { sha: "manual-edit" } } });
  await expect(f.run()).rejects.toThrow("different version files");
  expect(f.github.graphql).not.toHaveBeenCalled();
  f.github.rest.git.getRef.mockRejectedValue(Object.assign(new Error("denied"), { status: 403 }));
  await expect(f.run()).rejects.toThrow("denied");
  expect(f.github.rest.git.createRef).not.toHaveBeenCalled();
});

test("open PRs are reused and metadata repaired; merged PRs remain no-ops after branch deletion", async () => {
  const open = fixture([{ number: 12, state: "open" }]);
  await open.run();
  expect(open.github.rest.git.getRef).not.toHaveBeenCalled();
  expect(open.github.rest.pulls.create).not.toHaveBeenCalled();
  expect(open.github.rest.issues.addAssignees).toHaveBeenCalled();
  const merged = fixture([{ number: 12, state: "closed", merged_at: "today" }]);
  await merged.run();
  expect(merged.github.rest.git.getRef).not.toHaveBeenCalled();
  expect(merged.github.rest.issues.setLabels).not.toHaveBeenCalled();
  const closed = fixture([{ number: 12, state: "closed" }]);
  await expect(closed.run()).rejects.toThrow("Reopen PR");
});
