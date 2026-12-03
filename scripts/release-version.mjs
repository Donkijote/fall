import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function parseVersion(value, snapshot = false) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-snapshot)?$/.exec(value);
  if (!match || (!snapshot && match[4]))
    throw new Error(`Invalid ${snapshot ? "development" : "stable"} version: ${value}`);
  const parts = match.slice(1, 4).map(Number);
  if (!parts.every(Number.isSafeInteger)) throw new Error("Version number is too large");
  return parts;
}

export function compareVersions(left, right) {
  const a = parseVersion(left, true);
  const b = parseVersion(right, true);
  const index = a.findIndex((part, i) => part !== b[i]);
  return index < 0 ? 0 : Math.sign(a[index] - b[index]);
}

export function releaseKind(labels) {
  const releases = labels
    .map((label) => (typeof label === "string" ? label : label.name))
    .filter((name) => name.startsWith("release/"));
  if (releases.length !== 1 || !/^release\/(major|minor|patch|hotfix|current)$/.test(releases[0])) {
    throw new Error("Require exactly one release/{major|minor|patch|hotfix|current} label");
  }
  return releases[0].split("/")[1];
}

export function releaseVersion(main, kind, source) {
  const [major, minor, patch] = parseVersion(main);
  if (kind === "current") {
    parseVersion(source);
    if (compareVersions(source, main) <= 0)
      throw new Error("release/current requires a prepared stable version newer than main");
    return source;
  }
  const bump = kind === "hotfix" ? "patch" : kind;
  const next = {
    major: [major + 1, 0, 0],
    minor: [major, minor + 1, 0],
    patch: [major, minor, patch + 1],
  }[bump];
  if (!next) throw new Error(`Unsupported release kind: ${kind}`);
  return next.join(".");
}

export function snapshotVersion(released, develop) {
  const [major, minor] = parseVersion(released);
  parseVersion(develop, true);
  return compareVersions(develop, released) > 0
    ? `${parseVersion(develop, true).join(".")}-snapshot`
    : `${major}.${minor + 1}.0-snapshot`;
}

export function packageVersion(text, version) {
  const pkg = JSON.parse(text);
  pkg.version = version;
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

export function releaseChangelog(text, version) {
  parseVersion(version);
  const heading = `## [${version}]`;
  const count = text.split("\n").filter((line) => line.trimEnd() === heading).length;
  if (count > 1) throw new Error(`Duplicate changelog heading ${heading}`);
  if (!/^## \[Unreleased\]\s*$/m.test(text))
    throw new Error("Missing Unreleased changelog heading");
  if (!count)
    text = text.replace(/(^## \[Unreleased\])[^\S\n]*\n(?:[ \t]*\n)*/m, `$1\n\n${heading}\n\n`);
  return text.replace(/(^## \[[^\]]+\][^\n]*)\n(?=\S)/gm, "$1\n\n");
}

export function validateRelease(main, version, changelog, labels) {
  parseVersion(version);
  const expected = releaseVersion(main, releaseKind(labels), version);
  if (version !== expected) throw new Error(`Committed version ${version} must be ${expected}`);
  if (
    releaseChangelog(changelog, version) !== changelog ||
    !changelog.includes(`## [${version}]\n`)
  ) {
    throw new Error("Commit the formatted release changelog before merging");
  }
  const first = changelog.match(/^## \[(?!Unreleased\])([^\]]+)\]/m)?.[1];
  if (first !== version) throw new Error("Release must be the newest changelog entry");
  return version;
}

export function validateMainPR(main, version, changelog, labels) {
  parseVersion(version);
  const releases = labels.filter((label) =>
    (typeof label === "string" ? label : label.name).startsWith("release/"),
  );
  if (releases.length) return validateRelease(main, version, changelog, labels);
  if (version !== main) throw new Error("Version changes into main require a release label");
  return version;
}

// The same validation runs before merge and again on the exact merged commit.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const main = JSON.parse(
    execFileSync("git", ["show", `${process.argv[2]}:package.json`], { encoding: "utf8" }),
  ).version;
  const version = JSON.parse(readFileSync("package.json", "utf8")).version;
  const validate = process.argv[3] === "--pr" ? validateMainPR : validateRelease;
  validate(
    main,
    version,
    readFileSync("CHANGELOG.md", "utf8"),
    JSON.parse(process.env.RELEASE_LABELS),
  );
  console.log(`Validated committed release ${version}`);
}
