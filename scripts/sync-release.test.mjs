// @vitest-environment node
import { expect, test, vi } from "vitest";

import * as policy from "./release-version.mjs";
import { workflowCore, workflowSteps } from "./testing/workflowSteps.mjs";

const [check, sync] = workflowSteps("sync-release");
const context = {
  repo: { owner: "owner", repo: "fall" },
  payload: { workflow_run: { id: 170, html_url: "https://example.test/release/170" } },
};
function fixture(released = "0.4.0", planned = "0.4.0-snapshot", fresh = "true") {
  const github = {
    paginate: vi.fn().mockResolvedValue([{ name: "release", conclusion: "success" }]),
    rest: {
      actions: { listJobsForWorkflowRun: vi.fn() },
      pulls: { list: vi.fn() },
      git: { getRef: vi.fn(async ({ ref }) => ({ data: { object: { sha: ref.slice(6) } } })) },
      repos: {
        getCommit: vi.fn().mockResolvedValue({ data: { sha: "released-source" } }),
        compareCommitsWithBasehead: vi
          .fn()
          .mockResolvedValue({ data: { status: "ahead", behind_by: 3 } }),
      },
    },
  };
  const adapter = {
    versionPR: vi.fn().mockResolvedValue({ number: 12, html_url: "https://example.test/pr/12" }),
    readVersionFile: vi.fn(async (_github, _repo, _path, ref) =>
      JSON.stringify({ version: ref === "main" ? released : planned }),
    ),
  };
  const core = workflowCore(vi);
  const fs = {
    readFile: vi
      .fn()
      .mockResolvedValue(
        JSON.stringify({ version: released, tag: `v${released}`, commit: "released-source" }),
      ),
  };
  const run = () =>
    sync(
      github,
      context,
      core,
      { env: { NEW_SYNC: fresh } },
      { "release-version": policy, "release-pr": adapter, fs },
    );
  return { github, adapter, core, fs, run };
}

test("only successful release jobs qualify and an existing sync skips artifact download", async () => {
  const f = fixture();
  f.github.paginate
    .mockResolvedValueOnce([{ name: "release", conclusion: "success" }])
    .mockResolvedValueOnce([]);
  await check(f.github, context, f.core);
  expect(f.core.setOutput).toHaveBeenCalledWith("published", true);
  expect(f.core.setOutput).toHaveBeenCalledWith("new", true);
  f.github.paginate.mockResolvedValueOnce([{ name: "release", conclusion: "skipped" }]);
  await check(f.github, context, f.core);
  expect(f.core.setOutput).toHaveBeenLastCalledWith("published", false);
  f.github.paginate
    .mockResolvedValueOnce([{ name: "release", conclusion: "success" }])
    .mockResolvedValueOnce([{ number: 12 }]);
  await check(f.github, context, f.core);
  expect(f.core.setOutput).toHaveBeenLastCalledWith("new", false);
});

test.each([
  ["0.4.0", "0.4.0-snapshot", "0.5.0-snapshot"],
  ["0.3.1", "0.4.0-snapshot", "0.4.0-snapshot"],
  ["1.0.0", "0.4.0-snapshot", "1.1.0-snapshot"],
])(
  "syncs released %s from main while updating planned %s to %s",
  async (released, planned, snapshot) => {
    const f = fixture(released, planned);
    await f.run();
    const params = f.adapter.versionPR.mock.calls[0][0];
    expect(params).toMatchObject({
      start: "main",
      base: "develop",
      branch: "sync/develop-170",
      labels: ["kind/internal"],
    });
    expect(JSON.parse(params.files["package.json"]).version).toBe(snapshot);
    expect(params.body).toContain("**develop**");
    expect(f.core.setOutput).toHaveBeenCalledWith("pull-request-number", 12);
  },
);

test("retry after PR creation/merge works after artifact expiry and branch deletion", async () => {
  const f = fixture("0.4.0", "0.5.0-snapshot", "false");
  await f.run();
  expect(f.fs.readFile).not.toHaveBeenCalled();
  expect(f.github.rest.git.getRef).not.toHaveBeenCalled();
  expect(f.adapter.versionPR).toHaveBeenCalledWith(
    expect.objectContaining({ branch: "sync/develop-170" }),
  );
});

test("an already synchronized release/snapshot is a no-op without another commit or PR", async () => {
  const f = fixture("0.4.0", "0.5.0-snapshot");
  f.github.rest.repos.compareCommitsWithBasehead.mockResolvedValue({
    data: { status: "ahead", behind_by: 0 },
  });
  await f.run();
  expect(f.adapter.versionPR).not.toHaveBeenCalled();
});

test("rejects a changed main version, mismatched tag source, or lost main ancestry", async () => {
  const changed = fixture();
  changed.fs.readFile.mockResolvedValue(JSON.stringify({ version: "0.3.0", tag: "v0.3.0" }));
  await expect(changed.run()).rejects.toThrow("different release version");
  const tag = fixture();
  tag.github.rest.repos.getCommit.mockResolvedValue({ data: { sha: "other-source" } });
  await expect(tag.run()).rejects.toThrow("do not match");
  const ancestry = fixture();
  ancestry.github.rest.repos.compareCommitsWithBasehead.mockResolvedValue({
    data: { status: "diverged" },
  });
  await expect(ancestry.run()).rejects.toThrow("lost release ancestry");
});
