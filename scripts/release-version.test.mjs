// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";

import {
  parseVersion,
  releaseKind,
  releaseVersion,
  snapshotVersion,
  releaseChangelog,
  validateRelease,
  validateMainPR,
  packageVersion,
} from "./release-version.mjs";

const changelog = "### CHANGELOG\n\n## [Unreleased]\n\n### Added\n\n- Feature\n\n## [0.3.0]\n";

test.each([
  ["minor", "0.4.0", "0.5.0-snapshot"],
  ["patch", "0.3.1", "0.4.0-snapshot"],
  ["hotfix", "0.3.1", "0.4.0-snapshot"],
  ["major", "1.0.0", "1.1.0-snapshot"],
])(
  "%s release comes from stable main and preserves/advances the development plan",
  (kind, stable, snapshot) => {
    expect(releaseVersion("0.3.0", kind, "0.4.0-snapshot")).toBe(stable);
    expect(snapshotVersion(stable, "0.4.0-snapshot")).toBe(snapshot);
    expect(
      validateRelease("0.3.0", stable, releaseChangelog(changelog, stable), [`release/${kind}`]),
    ).toBe(stable);
  },
);

test("current uses an explicitly prepared stable version without bumping it again", () => {
  expect(releaseVersion("0.3.0", "current", "0.4.0")).toBe("0.4.0");
  expect(() => releaseVersion("0.3.0", "current", "0.4.0-snapshot")).toThrow("stable");
  expect(() => releaseVersion("0.3.0", "current", "0.3.0")).toThrow("newer");
  expect(() => releaseVersion("0.3.0", "current", "0.2.0")).toThrow("newer");
});

test("higher planned versions survive repeated hotfixes and major release syncs", () => {
  expect(snapshotVersion("0.3.2", "0.4.0-snapshot")).toBe("0.4.0-snapshot");
  expect(snapshotVersion("1.0.0", "2.0.0-snapshot")).toBe("2.0.0-snapshot");
  expect(snapshotVersion("0.4.0", "0.5.0-snapshot")).toBe("0.5.0-snapshot");
  expect(snapshotVersion("0.4.0", "0.4.0")).toBe("0.5.0-snapshot");
});

test("requires one supported release label and rejects invalid versions", () => {
  expect(releaseKind([{ name: "kind/internal" }, { name: "release/patch" }])).toBe("patch");
  for (const labels of [
    [],
    ["release/patch", "release/minor"],
    ["release/patch", "release/hotfix"],
    ["release/unknown"],
  ]) {
    expect(() => releaseKind(labels)).toThrow("exactly one");
  }
  for (const version of [
    "01.2.3",
    "1.2",
    "1.2.3-beta",
    "1.2.3-snapshot",
    "999999999999999999999.0.0",
  ]) {
    expect(() => parseVersion(version)).toThrow();
  }
  expect(() => releaseVersion("0.3.0-snapshot", "patch")).toThrow("stable");
});

test("release changelog preserves notes, adds one formatted heading and is idempotent", () => {
  const result = releaseChangelog(changelog, "0.4.0");
  expect(result).toContain("## [Unreleased]\n\n## [0.4.0]\n\n### Added\n\n- Feature");
  expect(releaseChangelog(result, "0.4.0")).toBe(result);
  expect(releaseChangelog("## [Unreleased]\n\n    preserved code block\n", "0.4.0")).toContain(
    "\n\n    preserved code block\n",
  );
  expect(releaseChangelog("## [Unreleased]\n## [0.3.0]\n", "0.3.1")).toBe(
    "## [Unreleased]\n\n## [0.3.1]\n\n## [0.3.0]\n",
  );
  expect(() => releaseChangelog("## [0.4.0]\n\n## [0.4.0]\n", "0.4.0")).toThrow("Duplicate");
  expect(() => releaseChangelog("## [0.3.0]\n", "0.4.0")).toThrow("Unreleased");
});

test("validation rejects snapshots, wrong label/version combinations and uncommitted changelog preparation", () => {
  expect(() => validateRelease("0.3.0", "0.4.0-snapshot", changelog, ["release/minor"])).toThrow(
    "stable",
  );
  expect(() =>
    validateRelease("0.3.0", "0.4.0", releaseChangelog(changelog, "0.4.0"), ["release/patch"]),
  ).toThrow("0.3.1");
  expect(() => validateRelease("0.3.0", "0.4.0", changelog, ["release/minor"])).toThrow(
    "changelog",
  );
  expect(packageVersion('{"version":"0.4.0-snapshot","private":true}', "0.4.0")).toBe(
    '{\n  "version": "0.4.0",\n  "private": true\n}\n',
  );
});

test("CLI validates the committed release against its actual git parent without modifying files", () => {
  const directory = mkdtempSync(join(tmpdir(), "fall-release-version-"));
  const git = (...args) => execFileSync("git", args, { cwd: directory, stdio: "pipe" });
  try {
    git("init", "-q");
    git("config", "user.name", "Release test");
    git("config", "user.email", "release@example.test");
    git("config", "commit.gpgsign", "false");
    writeFileSync(join(directory, "package.json"), '{"version":"0.3.0"}\n');
    git("add", ".");
    git("commit", "-qm", "stable main");
    writeFileSync(join(directory, "package.json"), packageVersion('{"version":"0.3.0"}', "0.4.0"));
    writeFileSync(join(directory, "CHANGELOG.md"), releaseChangelog(changelog, "0.4.0"));
    git("add", ".");
    git("commit", "-qm", "prepared release");
    const output = execFileSync(
      process.execPath,
      [new URL("./release-version.mjs", import.meta.url).pathname, "HEAD^1"],
      {
        cwd: directory,
        env: { ...process.env, RELEASE_LABELS: '["release/minor"]' },
        encoding: "utf8",
      },
    );
    expect(output).toContain("Validated committed release 0.4.0");
    expect(git("status", "--porcelain").toString()).toBe("");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test.each(["minor", "patch", "hotfix"])(
  "real Git %s release and snapshot merge preserve release ancestry and newer develop work",
  (kind) => {
    const directory = mkdtempSync(join(tmpdir(), "fall-release-merge-"));
    const git = (...args) =>
      execFileSync("git", args, { cwd: directory, stdio: "pipe" }).toString().trim();
    const writeVersion = (version) =>
      writeFileSync(
        join(directory, "package.json"),
        packageVersion('{"version":"0.3.0"}', version),
      );
    const commit = (message) => {
      git("add", ".");
      git("commit", "-qm", message);
    };
    try {
      git("init", "-q", "-b", "main");
      git("config", "user.name", "Release test");
      git("config", "user.email", "release@example.test");
      git("config", "commit.gpgsign", "false");
      writeVersion("0.3.0");
      writeFileSync(join(directory, "CHANGELOG.md"), "## [Unreleased]\n\n## [0.3.0]\n");
      commit("stable main");
      git("checkout", "-qb", "develop");
      writeVersion("0.4.0-snapshot");
      writeFileSync(join(directory, "future-feature"), "preserve develop work");
      commit("development iteration");
      git("checkout", "-qb", "release", kind !== "minor" ? "main" : "develop");
      const stable = releaseVersion("0.3.0", kind, "0.4.0-snapshot");
      writeVersion(stable);
      writeFileSync(
        join(directory, "CHANGELOG.md"),
        releaseChangelog("## [Unreleased]\n\n## [0.3.0]\n", stable),
      );
      if (kind !== "minor") writeFileSync(join(directory, "hotfix"), "fix production");
      commit("prepared stable release");
      git("checkout", "-q", "main");
      git("merge", "--no-ff", "-qm", "release merged", "release");
      const releasedTip = git("rev-parse", "HEAD");
      expect(JSON.parse(git("show", "HEAD:package.json")).version).toBe(stable);
      git("checkout", "-qb", "sync");
      writeVersion(snapshotVersion(stable, "0.4.0-snapshot"));
      commit("next snapshot");
      git("checkout", "-q", "develop");
      git("merge", "--no-ff", "-qm", "snapshot sync", "sync");
      git("merge-base", "--is-ancestor", releasedTip, "HEAD");
      expect(JSON.parse(git("show", "HEAD:package.json")).version).toBe(
        kind !== "minor" ? "0.4.0-snapshot" : "0.5.0-snapshot",
      );
      expect(git("show", "HEAD:future-feature")).toBe("preserve develop work");
      if (kind !== "minor") expect(git("show", "HEAD:hotfix")).toBe("fix production");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  },
);

test("main maintenance PRs keep their stable version; version changes require one release label", () => {
  expect(validateMainPR("0.3.0", "0.3.0", changelog, ["kind/internal"])).toBe("0.3.0");
  expect(() => validateMainPR("0.3.0", "0.4.0", changelog, [])).toThrow("require a release label");
  expect(() => validateMainPR("0.3.0", "0.4.0-snapshot", changelog, [])).toThrow("stable");
  expect(
    validateMainPR("0.3.0", "0.4.0", releaseChangelog(changelog, "0.4.0"), ["release/minor"]),
  ).toBe("0.4.0");
});

test("a manually prepared main-targeted hotfix validates independently of its work-type label", () => {
  const text = releaseChangelog(changelog, "0.4.1");
  expect(validateMainPR("0.4.0", "0.4.1", text, ["kind/hotfix", "release/hotfix"])).toBe("0.4.1");
  expect(snapshotVersion("0.4.1", "0.5.0-snapshot")).toBe("0.5.0-snapshot");
  expect(() => validateMainPR("0.4.0", "0.4.1", text, ["kind/hotfix"])).toThrow("release label");
  expect(() =>
    validateMainPR("0.4.0", "0.5.0", releaseChangelog(changelog, "0.5.0"), ["release/hotfix"]),
  ).toThrow("0.4.1");
});
