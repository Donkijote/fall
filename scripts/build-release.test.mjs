// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const release = readFileSync(
  new URL("../.github/workflows/build-release.yml", import.meta.url),
  "utf8",
);
const checks = readFileSync(
  new URL("../.github/workflows/report-build-status.yml", import.meta.url),
  "utf8",
);
const deploy = readFileSync(
  new URL("../.github/workflows/deploy-main.yml", import.meta.url),
  "utf8",
);

test("publishes the committed merge version and validates it against pre-merge main", () => {
  expect(release).toContain("ref: ${{ github.event.pull_request.merge_commit_sha }}");
  expect(release).toContain('node scripts/release-version.mjs "$RELEASE_COMMIT^1"');
  expect(release.indexOf("Validate the committed release version")).toBeLessThan(
    release.indexOf("Build the committed release"),
  );
  expect(release).not.toContain("pnpm version");
  expect(release).not.toContain("pkg.version=");
  expect(release).toContain("V=$(node -p \"require('./package.json').version\")");
  expect(release).toContain("skipIfReleaseExists: true");
});

test("signing failures cannot fall back to unsigned tags and retries verify the existing tag", () => {
  expect(release).toContain('git verify-tag "$TAG"');
  expect(release).toContain('tag -s "$TAG"');
  expect(release).not.toContain("tag -a");
  expect(release).toContain(
    'exec gpg --batch --yes --pinentry-mode loopback --passphrase "$GPG_PASSPHRASE" "$@"',
  );
});

test("independent PR checks validate release labels/version/changelog before main merge and rerun on label edits", () => {
  expect(checks).toContain("branches: [develop, main]");
  expect(checks).toContain("labeled, unlabeled, edited");
  expect(checks).toContain('node scripts/release-version.mjs "$RELEASE_BASE"');
  expect(checks).toContain("ref: ${{ github.event.pull_request.head.sha }}");
  expect(checks).toContain("pnpm run test:coverage");
  expect(checks).toContain("fetch-depth: 0");
  expect(checks).not.toContain("git fetch");
});

test("production still uses the saved build and verifies its tag/version/source rather than rebuilding", () => {
  expect(release).toContain("name: cloudflare-release-assets");
  expect(release).toContain("RELEASE_COMMIT: ${{ github.event.pull_request.merge_commit_sha }}");
  expect(deploy).toContain("assert.equal(metadata.commit, process.env.SOURCE_COMMIT)");
  expect(deploy).toContain("assert.equal(metadata.tag, `v${metadata.version}`)");
  expect(deploy).not.toContain("pnpm run build");
});
