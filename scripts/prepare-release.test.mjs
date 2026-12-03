// @vitest-environment node
import { expect, test, vi } from "vitest";

import * as policy from "./release-version.mjs";
import { workflowCore, workflowSteps } from "./testing/workflowSteps.mjs";

const [prepare] = workflowSteps("prepare-release");
function fixture(kind, source = "", existing = []) {
  const github = {
    paginate: vi.fn().mockResolvedValue(existing),
    rest: {
      pulls: { list: vi.fn() },
      git: { getRef: vi.fn(async ({ ref }) => ({ data: { object: { sha: ref.slice(6) } } })) },
    },
  };
  const adapter = {
    versionPR: vi.fn().mockResolvedValue({ number: 12, html_url: "https://example.test/12" }),
    readVersionFile: vi.fn(async (_github, _repo, path, ref) =>
      path === "CHANGELOG.md"
        ? "## [Unreleased]\n\n## [0.3.0]\n"
        : JSON.stringify({ version: ref === "main" ? "0.3.0" : "0.4.0-snapshot" }),
    ),
  };
  const core = workflowCore(vi);
  const run = () =>
    prepare(
      github,
      { repo: { owner: "owner", repo: "fall" }, runId: 170 },
      core,
      { env: { RELEASE_TYPE: kind, RELEASE_SOURCE: source } },
      { "release-version": policy, "release-pr": adapter },
    );
  return { github, adapter, core, run };
}

test.each([
  ["minor", "develop", "0.4.0"],
  ["major", "develop", "1.0.0"],
  ["patch", "main", "0.3.1"],
  ["hotfix", "main", "0.3.1"],
])("prepares %s from %s with stable committed files", async (kind, start, version) => {
  const f = fixture(kind);
  await f.run();
  const params = f.adapter.versionPR.mock.calls[0][0];
  expect(params).toMatchObject({
    start,
    base: "main",
    branch: "release/prepare-170",
    labels: ["kind/internal", `release/${kind}`],
  });
  expect(JSON.parse(params.files["package.json"]).version).toBe(version);
  expect(params.files["CHANGELOG.md"]).toContain(`## [${version}]\n\n`);
});

test.each(["patch", "hotfix"])(
  "%s accepts an explicit main-based branch but rejects develop",
  async (kind) => {
    const hotfix = fixture(kind, "hotfix/fix");
    await hotfix.run();
    expect(hotfix.adapter.versionPR).toHaveBeenCalledWith(
      expect.objectContaining({ start: "hotfix/fix" }),
    );
    await expect(fixture(kind, "develop").run()).rejects.toThrow("main-based hotfix");
  },
);

test("current rejects snapshot sources and accepts an explicitly prepared stable branch", async () => {
  const f = fixture("current", "prepared");
  await expect(f.run()).rejects.toThrow("stable");
  f.adapter.readVersionFile.mockImplementation(async (_github, _repo, path, ref) =>
    path === "CHANGELOG.md"
      ? "## [Unreleased]\n\n## [0.4.0]\n"
      : JSON.stringify({ version: ref === "main" ? "0.3.0" : "0.4.0" }),
  );
  await f.run();
  expect(f.adapter.versionPR).toHaveBeenCalledWith(
    expect.objectContaining({ title: "Release 0.4.0" }),
  );
});

test("rerunning the same preparation after main changes reuses its original PR without recomputing a bump", async () => {
  const f = fixture("minor", "", [{ number: 12, merged_at: "today" }]);
  await f.run();
  expect(f.github.rest.git.getRef).not.toHaveBeenCalled();
  expect(f.adapter.readVersionFile).not.toHaveBeenCalled();
  expect(f.adapter.versionPR).toHaveBeenCalledWith(
    expect.objectContaining({ branch: "release/prepare-170" }),
  );
});
