# Release runbook

This is the operating guide for developers and agents releasing Fall. The GitHub
workflows are authoritative; this guide explains their sequence, checks and safe
recovery. Releasing includes a real production deployment to Cloudflare.

## Version contract

- `main` contains a committed stable package version, for example `0.3.0`.
- `develop` contains the next planned version, for example `0.4.0-snapshot`.
- The release label calculates the stable version from main. The stable version
  and changelog must be committed in the release PR before it merges.
- After publication and deployment, the sync PR preserves a higher development
  plan; otherwise it advances to the next minor snapshot.

With main `0.3.0` and develop `0.4.0-snapshot`:

| Type      | Default source                     | Released version                | Develop after sync                          |
| --------- | ---------------------------------- | ------------------------------- | ------------------------------------------- |
| `minor`   | develop                            | `0.4.0`                         | `0.5.0-snapshot`                            |
| `patch`   | main                               | `0.3.1`                         | `0.4.0-snapshot`                            |
| `hotfix`  | main or a main-based hotfix branch | `0.3.1`                         | `0.4.0-snapshot`                            |
| `major`   | develop                            | `1.0.0`                         | `1.1.0-snapshot`                            |
| `current` | explicitly prepared stable branch  | source version, newer than main | preserve higher plan or next minor snapshot |

`current` cannot publish a snapshot or reuse the version already on main. It is
not a production redeploy command. Exactly one supported `release/*` label is
required on a release PR.

## Before starting

1. Confirm the owner authorized this production release. An agent must not infer
   deployment authorization from a request to prepare a draft or write docs.
2. Confirm the intended source changes are reviewed, committed and pushed.
   Normal releases use develop. Hotfixes use a branch created from main, with
   the fix committed there; using develop would include unfinished features.
3. Check current main/develop versions and existing release/sync PRs. Finish any
   pending sync or inspect conflicts before preparing another release.
4. Confirm main and develop require `report-build-status`, up-to-date branches,
   verified commits and normal PRs. Do not bypass these protections.
5. Confirm the existing secret names are configured: `TOKEN`, `GPG_PRIVATE_KEY`,
   `GPG_PASSPHRASE`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Do not print
   their values. TOKEN needs contents/pull-request write access; its PR events
   must be able to trigger independent checks. Register the GPG public key on the
   account owning its email. No new GitHub App or commit-signing key is needed.

The shared version policy is `scripts/release-version.mjs`; signed PR creation is
`scripts/release-pr.mjs`. Each owner has focused tests under scripts.

## 1. Prepare the release PR

Run **Prepare Release** from the default branch, currently develop. Select the
release type and optionally the source branch. CLI equivalents:

```sh
gh workflow run prepare-release.yml --ref develop -f type=minor
gh workflow run prepare-release.yml --ref develop -f type=hotfix -f source=hotfix/example
```

Run only the command appropriate to the release. Omitting source for a patch or hotfix
uses main itself; it does not collect fixes from develop.

Find the dispatched run and inspect its completed steps and summary:

```sh
gh run list --workflow prepare-release.yml --limit 5
gh run view <prepare-run-id> --log
```

Preparation creates `release/prepare-<prepare-run-id>` from the chosen source. It
commits the stable package version and one formatted changelog heading through
GitHub's signed commit API, verifies the signature, and opens a main-targeted PR.
The PR is assigned to its creator with `kind/internal` and one release label.
Its summary links the actual PR.

Verify before merging:

- Base is main, source and diff contain the intended release changes only.
- `package.json` has the intended stable version without `-snapshot`.
- The new changelog heading appears once and contains accurate release notes.
  Edit and commit meaningful notes if the Unreleased section was empty.
- The generated commit is marked **Verified** and all additional commits are
  verified. GitHub's API commit signing uses TOKEN; GPG secrets sign tags later.
- The independent `report-build-status` check passed on the current head. It
  validates label/version/changelog, formatting/lint, coverage and the build.

If main advanced, update the release branch with a signed merge, reconcile the
release version/changelog, and rerun checks. Do not merely change the label or
merge a stale release candidate. An agent should use the provided PR tools when
available; CLI examples here are for human operators.

### Hotfix branches and manual release PRs

`kind/hotfix` classifies the issue/work and produces a `hotfix/ghi#<issue>` branch
under the normal issue workflow. Create that branch from main and commit only
the production fix. `release/hotfix` is a separate release instruction: it uses
the same patch increment as `release/patch` and triggers publication/deployment.
The work-type label alone never publishes anything.

Either run Prepare Release with `type=hotfix` and that source branch, or prepare
the hotfix PR yourself: commit the stable patch version and changelog with
verified signatures, target main, and apply `kind/hotfix` plus `release/hotfix`.
Do not also add `release/patch`; there must be exactly one release label. For
main `0.4.0` and develop `0.5.0-snapshot`, the hotfix releases `0.4.1` and its
snapshot sync preserves `0.5.0-snapshot`. The label does not bypass the required
pre-merge version/changelog validation or bump an unprepared PR automatically.

Roll out hotfix-label support to main before relying on an old main-based
candidate: merge the updated workflow/version policy through the next normal
release, or include their reviewed backport in a main-based `release/patch`
candidate. A label alone cannot add this support to older workflow code.

## 2. Merge, publish and deploy

Merge the checked release PR into main. A merge commit is recommended to preserve
release ancestry. **Release** runs automatically on that merged PR:

1. Check out its exact merge commit and validate the committed stable version
   against the preceding main version and the release label.
2. Build that version without modifying package.json in the runner.
3. Write `dist/release.json` with version, tag and source commit; retain the built
   assets as `cloudflare-release-assets` for seven days.
4. Create and push a GPG-signed `v<version>` tag at that same commit, then publish
   its GitHub release. Signing failure stops the release; no unsigned fallback
   is allowed. Existing tags must have the same source and a valid signature.
5. Call **Deploy Main**, which independently checks/tests the tagged source,
   verifies the saved build's metadata and uploads that exact build to production.

Inspect both the Release job and the nested Deploy Main job. A successful build
or published GitHub release alone is not a successful production deployment.
Use the deployment log to obtain the production URL; do not assume a preview URL
is production. Confirm the production app loads and its `/release.json` reports
this version, tag and main merge commit. Check the release/tag and generated
commit signatures through GitHub as well as local metadata where available.

## 3. Merge the snapshot sync

After the whole Release workflow succeeds, **Sync Release** runs automatically:

1. Read the original build's release metadata and check tag/main ancestry.
2. Branch from latest main as `sync/develop-<release-run-id>`.
3. Commit the planned development snapshot through GitHub's signed API and
   verify its signature.
4. Open an internal-only PR into develop, assigned to its creator.

Verify the PR version against the version contract above. A hotfix must preserve
an existing higher plan, not reset develop to the patch version. Confirm no
release label is present, the commit is Verified, and the independent required
check passed. Resolve conflicts in this PR. If the up-to-date rule blocks merge,
update its branch with develop using a signed merge and rerun the check.

Merge this PR with a **merge commit**, so develop retains main's release ancestry
and its newer work. Verify the resulting develop package version and changelog.
An internal sync merge must not start another release or production deployment.
The full cycle is complete only after this merge and production verification.

## Recovery and retries

- Rerun the original Prepare Release or Sync Release run, rather than dispatching
  a second preparation. It reuses that run's branch/PR and any signed commit.
  Completed PRs remain successful no-ops after branch deletion. Reopen a closed
  unmerged PR before retrying. Nothing is force-pushed.
- An unverified commit, unexpected branch edit, label/version mismatch or changed
  main release version stops for inspection. Fix the cause with a verified
  commit and preserve unrelated edits; never weaken the rules or guess versions.
- If a workflow fix is needed after a release PR merged, rerunning the old run
  still uses its original workflow revision. A source/workflow change should
  normally be shipped through a new patch release PR. Do not reuse a published
  version for different source code or move an existing release tag.
- A credential/signing configuration failure can be corrected in its existing
  secret and the original failed run retried. Never expose secret values in chat,
  logs or issue comments. Missing credentials require the owner's secure input.
- For a failed production upload, rerun the failed Deploy Main job in the
  original Release run. It uses the retained original build; do not rebuild an
  arbitrary branch and call it the same release.
- New syncs need that original build artifact. If it expired before a sync PR was
  created, verify the published release/tag before creating a manual signed
  snapshot PR from main. Existing sync PRs can be retried after artifact expiry.
- For a PR/check wait, agents should use the available PR watch mechanism rather
  than polling or repeatedly rerunning successful checks.

## Verification record and test-release cleanup

Record evidence in the owning issue: preparation/release/sync run URLs, release
and sync PR URLs, published version/tag, main merge SHA, signature verification,
required check results, production URL and observed release.json, and final
develop snapshot version. Record every failure/fix and every test release/tag
created before declaring the complete flow successful.

For owner-authorized live tests, record the test releases and tags as a cleanup
inventory. Leave them in place for the owner when requested. Deleting a GitHub
release/tag does **not** undo the main/develop commits or roll back Cloudflare's
production deployment. Any source rollback or production rollback is a separate
action; do not reset version history automatically after a test.
