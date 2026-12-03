# 🎴 Fall* — Rules Specification

Fall is a proprietary, closed-source game intended for commercial distribution.
Project-owned code and original materials are reserved under the root [LICENSE](LICENSE).
Third-party components and assets retain their own licenses and attribution
requirements. This notice does not revoke rights validly granted for earlier
versions under a different license. Repository visibility is a separate setting;
the user chose to keep its current visibility on 2026-11-18.

## Development

Cross-platform delivery planning for iOS, Android, Windows, Linux and macOS lives
in the [distribution investigation](docs/design/platform-distribution/README.md).
The recommendation is provisional pending native packaging measurements.
Multiplayer, accounts and progression planning lives in the ongoing
[backend research](docs/design/authoritative-backend/README.md).

Use Node **26.12.1** (`nvm use`) and pnpm **12.15.0**, as pinned in `.nvmrc` and `package.json`. CI reads the same version pins.

```sh
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

The project uses Vite Plus (`vite-plus`), with its compatible Vite, Vitest, Oxlint, and Oxfmt toolchain pinned through the pnpm catalog. The existing pnpm commands invoke the local `vp` CLI; a global installation is not required.

Run `pnpm check` for formatting and lint checks, `pnpm build` for TypeScript project checking and the production build, and `pnpm test:coverage` for the test suite and coverage report. CI runs these same commands.

Software notices follow the packages in the production bundle, including lazy
chunks, plus reviewed distributed CSS. Run `pnpm credits:notices` after changing
shipped imports or dependencies. `pnpm credits:notices:check` audits a fresh
in-memory build; `pnpm build` validates notices against its own emitted package
report and fails if they are stale. See the [Credits module](src/modules/credits/README.md)
for asset attribution and notice maintenance. Build-tool tests are colocated
under `scripts` and run alongside the feature tests.

Use `pnpm lint` to check code with Oxlint and `pnpm lint:fix` to apply safe fixes. Use `pnpm format` to format the project with Oxfmt, or `pnpm format:check` to check formatting without writing files.

Linting and formatting use Vite Plus defaults. The `lint` block in `vite.config.ts` adds browser globals; TypeScript checking runs as part of `pnpm build`. The `fmt` block preserves the custom Tailwind class sorting (using `src/index.css`) and import groups with blank-line separation: unscoped packages and Node built-ins, `@react/*`, `@/*` project aliases, other scoped packages, then relative imports. All other formatting options use the toolchain defaults, including the 100-column print width. Side-effect imports retain their default ordering behavior.

### Git workflow

Issue branches follow the issue's single `kind/*` label: for example,
`kind/feature` → `feature/ghi#105`, or `kind/bugfix` → `bugfix/ghi#109`.
Resolve missing or conflicting type labels before creating a branch.

Before beginning implementation, move the issue's existing item in the
[Fall project](https://github.com/users/Donkijote/projects/5) to **In progress**:

```sh
node scripts/project-status.mjs start <issue-number>
```

The command uses your GitHub CLI login, which needs project write access
(`gh auth refresh -s project` for a classic OAuth login if necessary). It skips
issues outside the Fall project and does not create new project items.

Use `bash scripts/ghi-pr.sh <issue-number>` to create the branch and draft PR.
The PR targets `develop`, uses `[GHI#<issue>] <issue title>`, is assigned to
its creator, and inherits the issue's labels, including its `kind/*` type.
Apply the same conventions when creating or updating PRs manually.

Every issue-based PR, including a draft, must retain a standalone
`Closes #<primary-issue>` line. Pending review, incremental draft work and
dependencies owned by other issues do not justify substituting `Refs`.
Use `Refs #<issue>` for additional related issues, or for a primary issue only
when the user explicitly requests a partial PR that must leave it open.
Reconcile checklists against the approved scope, record owner platform checks
as reported, and identify superseded criteria and separately tracked follow-ups
without marking unperformed verification complete.
GitHub closes linked issues when the PR merges into the default
branch, currently `develop`; closing keywords are ignored for other targets.
Verify the target, assignee, labels, closing lines and linked closing issue
before handing off a PR.
See [GitHub's issue linking rules](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue).

Review acceptance-criteria and task checklists in the issue and PR before
starting work. Check off each item in the corresponding issue and PR when its
implementation and applicable verification are complete. Keep overlapping
checklists consistent and preserve existing wording and unrelated edits. Leave
partial, incomplete or unverified items unchecked. Before handing off the work,
reconcile both checklists and report any remaining tasks or verification gaps.

#### Project status automation

**Sync Project Status** uses trusted default-branch code to maintain Fall's
`Status` field. It is independent of the ready-only build workflow:

- A successful **Deploy Cloudflare Preview** run moves open issues linked by
  closing keywords (`Closes`, `Fixes`, `Resolves`) to **In review**, after checking
  that the `/login` probe succeeded and the PR is still open, opted in,
  same-repository, and on the deployed head. Manual deployments, skipped previews,
  failed/canceled runs, stale commits and `Refs`-only issues do not advance status.
- When an issue is closed as completed, its latest closing event must identify a
  merged PR in this repository before it moves to **Done**. Closing an issue
  manually or as not planned does not trigger this transition. The issue closure
  event is used because merging a PR and automatic issue closure can arrive in
  different orders. Reopened/closed issues are rechecked before each update.
- Updates target only existing items in project 5; other projects and fields are
  untouched. A shared queue serializes updates, and closed issues cannot be moved
  back to In review by a delayed deployment event. The CLI and workflow share
  `scripts/project-status.mjs`, with tests in `scripts/project-status.test.mjs`.

Configure a repository secret **PROJECTS_TOKEN** with write access to Fall's
user-owned Project and read access to this repository (issues, PRs and Actions).
A classic PAT needs `project` and, for this private repository, `repo` scopes;
a fine-grained PAT must explicitly permit the user Project and repository reads.
The existing **TOKEN** secret is used as a fallback; its Project permission must
be verified separately. The default `GITHUB_TOKEN` cannot update Projects v2.
Project credentials are exposed only to the trusted status-sync step, never to
PR checkout/build code or downloaded workflow artifacts. The workflow must exist
on the default branch before automatic events can trigger it. If access or a
project option is missing, the run fails with diagnostics; fix permissions or
field configuration and rerun it from Actions. For a queue overflow, retry the
canceled run after the queue drains.

### Theme colours

Use the existing shadcn tokens for surfaces, text, actions, borders, inputs, and
focus rings. Keep light and dark theme values in OKLCH in `src/index.css`, and
use semantic aliases when roles intentionally share a value. Use Tailwind's
palette for one-off decorative accents. A new global token needs a reusable role
across features that the existing palette cannot express. Shared gold trim and
artwork contrast are examples. See the [UI implementation rules](AGENTS.md).

### Animation in new features

Use GSAP with `@gsap/react` for DOM animation, Three.js or React Three Fiber for
3D scenes, and Three Quarks for 3D particle effects. This applies to a simple
fade, hover, or focus effect as much as to a game sequence. Keep Tailwind and
CSS for static styling, responsive layout, and immediate state changes. Do not
use CSS keyframes, CSS transitions, or Tailwind animation utilities. Disable
inherited transitions and keep focus cues visible with reduced motion. Scope timelines to the feature and clean them up on unmount.

See [AGENTS.md](AGENTS.md) for the implementation rules and the
[login screen](src/modules/login/README.md#interface-motion) for a working example.

### Module architecture

Feature work belongs under `src/modules/<feature>` and follows hexagonal
dependency direction: framework-independent domain rules, application logic
that depends inward on those rules, and adapters for routing, browser state or
other external dependencies. UI composes those pieces. Keep infrastructure
screens and routes thin and expose a small module entry point through `index.ts`.
Do not copy authoritative game rules into feature state or create empty layers
and ports without an actual dependency to isolate.

At a module's `ui` root, keep its exported screen/composition component and
colocated tests. Group supporting components under `ui/components` by
responsibility instead of flattening them into the root or growing a single
large screen. Shared presentation belongs in `src/components`; feature-only
presentation stays inside the module. Colocate tests and document ownership and
dependencies in each module's README.

The [rulebook module](src/modules/rulebook/README.md) illustrates this organization.
These conventions are also part of [AGENTS.md](AGENTS.md).

## Cloudflare Deployment

The app is hosted at the domain root on Cloudflare Workers using static assets.
`wrangler.jsonc` serves `dist` and uses SPA not-found handling so direct requests
and refreshes on `/login`, `/game/tavern-7f3a`, `/cards`, `/sings`, and `/rules` load the app.
There is no `/fall` URL prefix or GitHub Pages deployment workflow.

For local deployment, authenticate with `pnpm exec wrangler login`, then run:

```sh
pnpm deploy:dry-run
pnpm deploy:preview --name my-branch
pnpm deploy
```

These commands build first. `deploy:preview` creates or updates an isolated
Worker Preview; `deploy` is the low-level production command. Use the Release
workflow below for versioned production deployments rather than deploying a
branch directly.
To test Cloudflare routing locally without deploying,
run `pnpm build` followed by `pnpm preview:cloudflare`.
The Worker is named `fall` and uses the account's `workers.dev` subdomain;
no custom domain is configured.

### GitHub Actions

Configure `CLOUDFLARE_API_TOKEN` (scoped to deploying Workers on the target
account) and `CLOUDFLARE_ACCOUNT_ID` as repository secrets. Alternatively,
configure both secrets separately on the `preview` and `production` GitHub
environments. Preview deployments never use the production environment.
Both paths check formatting, lint, tests, and the build before uploading assets.

#### PR and manual branch Previews

- **Deploy Cloudflare Preview** automatically deploys same-repository PRs targeting
  `develop` or `main` only when they carry the `autodeploy` label. Draft and ready
  PRs behave identically. Opening, reopening, pushing commits, or adding that
  label starts a run; draft/ready conversions and unrelated labels do not redeploy.
  Fork PRs cannot opt in to deployment secrets.
- Every PR owns one stable Preview named `pr-<repository-id>-<PR-number>` under
  Worker `fall`. Titles and branches cannot change the identity or collide with
  another PR. This workflow introduces that naming scheme; any older title-named
  previews must be removed manually after checking ownership.
- Runs check formatting/lint, tests and build, then deploy and probe `/login`.
  Success appends a fresh bot comment with the verified URL, deployed SHA and run
  link. Failures (including installation/check/build failures) append a fresh
  failure comment with the failing stage and diagnostics, without reusing an old
  URL. Previous comments bearing this workflow's marker AND owned by
  `github-actions[bot]` are deleted; human and unrelated bot comments stay intact.
- Deployment and cleanup share a per-repository/PR concurrency group with
  cancellation disabled and `queue: max` so pending runs cannot displace cleanup.
  Running uploads settle before cleanup. Runs re-read PR state, labels, repository and head before
  provisioning and each comment mutation. Superseded same-head runs also skip.
  Intentional cancellations do not report failure. Removing `autodeploy` or
  closing a PR suppresses subsequent provisioning/reporting; an upload already
  in progress may finish. Existing previews are retained on opt-out or an
  unmerged close (and the last status is historical). Reopen/re-add the label to
  deploy the current head. There is no automatic deletion on an unmerged close.
- **Cleanup Cloudflare Preview** runs on same-repository PR merges through
  `pull_request: closed`, regardless of current labels. Fork PRs skip cleanup,
  matching deployment eligibility; unmerged closes also skip it.
  It waits for the same lock, checks the PR is merged, and deletes only that
  PR's named Preview and all its deployments. Production, other PRs and manual
  previews are untouched. Deleting an absent Preview is successful. Its fresh
  status comment replaces the live link with a removed notice; cleanup errors
  replace it with a failure notice and fail the workflow with diagnostic details.
  GitHub queues at most 100 runs per group; if cleanup is canceled because that
  queue is full, retry it after the queue drains. Retry a failed run in Actions, or run
  `gh workflow run cleanup-cloudflare-preview.yml -f 'pr-number=130'`.
  This checks out the workflow revision, already merged into the base branch
  for automatic runs, and never checks out PR head code or runs build/install
  scripts. It avoids `pull_request_target`, which GitHub restricts by default on
  public repositories. Automatic cleanup requires this workflow change on the
  base branch. For merges missed while the old trigger was blocked, dispatch
  cleanup with each merged PR number after the fix lands; rerunning the old
  failed runs retains their blocked workflow revision.
- Manual deployment accepts a trusted `branch` input and an optional
  `preview-name`, always using `wrangler preview` even for `main`. Names use
  `manual-<slug>-<source-hash>` so manual resources cannot collide with PR
  cleanup. Reusing a source name updates its Preview. The resulting name and URL
  appear in the job summary; manual runs do not write PR comments or auto-delete.
  Once the workflow exists on `develop`, run
  `gh workflow run deploy-cloudflare.yml -f 'branch=develop'` (optionally add
  `-f 'preview-name=my-preview'`). Remove a manual Preview using its exact summary
  name: `pnpm exec wrangler preview delete --name manual-my-preview-<hash>`.
- Only select trusted same-repository code: build scripts execute in the deploy
  job. Preview isolation protects production, not the API token from malicious
  trusted-branch code. Cloudflare credentials are step-scoped and use the
  `preview` environment. GitHub permissions are read-only by default; only the
  preview/cleanup jobs receive PR comment write access, and deployment receives
  Actions read access for stale-run checks.
- **Report Build Status / report-build-status** runs only for ready-for-review
  PRs, when marked ready or when new commits arrive. Draft PRs skip this job.
  The check is independent of `autodeploy` and also supports fork PRs.
  It is the independent build check to require in branch protection. Do not
  require optional deployment/cleanup jobs: intentionally skipped previews must
  not gate unrelated PRs. Deployment supports both `develop` and `main`; the
  existing independent PR build workflow targets `develop`.
- Preview settings belong in `wrangler.jsonc`'s `previews` block; static assets
  and SPA handling stay at the top level. There are currently no runtime bindings
  requiring separate resource cleanup. If bindings are introduced, extend the
  ownership/cleanup contract before enabling them in previews.

Lifecycle regression tests live in `scripts/preview-lifecycle.test.mjs` and run
with `pnpm test run scripts/preview-lifecycle.test.mjs`. They exercise draft/ready,
opt-in/out, stale/concurrent runs, comment ownership, failures and safe/idempotent
cleanup using mocked GitHub/Cloudflare APIs. Live deployment validation requires
GitHub/Cloudflare credentials: label a draft PR, verify its SHA/URL and `/login`,
push twice rapidly, convert draft/ready (no new deploy), remove/re-add the label,
and merge with the label removed to verify cleanup. On a disposable trusted PR,
introduce an install/build failure and verify the fresh failure comment, then fix
it and verify replacement. Retry cleanup after deletion and inspect that another
PR, a manual Preview and production are unchanged. These live checks are not
performed by the local regression suite.

#### Main and release production deployments

- **Deploy Main** is the only workflow that runs `wrangler deploy`. It cannot
  run independently or accept an arbitrary deployment branch. It is called
  only after the **Release** job succeeds.
- For PRs labeled `release/major`, `release/minor`, `release/patch`, or
  `release/current`, **Release** validates and builds the committed stable
  merge version and saves `dist` as `cloudflare-release-assets`. Only after
  that job has also pushed the tag and created the GitHub release does it call
  **Deploy Main** with the artifact and release tag. Production uploads that
  exact build without rebuilding or racing a second main deploy.
- Cloudflare's Worker version uses the same `v<version>` tag and a deployment
  message containing the GitHub release tag and source commit. The published
  `/release.json` also records the version, tag, and source commit. Deployment
  verifies that this metadata matches the checked-out Git tag before uploading.
- An unlabeled main merge does not create a release or deploy to production.
  Apply one of the release labels before merging when a release is intended.
- Reusing a release tag for a different source commit fails rather than
  deploying new assets under an old version. Use a new version label instead.
- A failed release job blocks its production deployment. Tags must be signed;
  a signing failure stops the release. Retries verify existing tag signatures
  and reject a tag attached to another commit.
- Release checkout and tag pushes use the workflow's built-in `GITHUB_TOKEN`
  with `contents: write`; they do not depend on the personal `TOKEN` secret.
  If a workflow fix is needed before a release tag is created, merge the fix
  into `main` with the original release label to retry the intended version.
  Rerunning the failed run uses its original workflow revision.
- To retry a failed production upload, rerun the failed **Deploy Main** job in
  the original **Release** run. It reuses the same release artifact, retained
  for seven days, instead of rebuilding a potentially different branch.
- Production deployments are serialized independently of Preview deployments.

#### Release versions and preparation

`main` holds the released stable version; `develop` holds the next planned
version with `-snapshot`. This change initializes develop to `0.4.0-snapshot`
while main stays at `0.3.0`. Version numbers follow SemVer; hotfixes use
`release/patch`, not a fourth number.

Run **Prepare Release** on the default branch (`develop`). Choose one type:

- `minor`: calculate the next minor from stable main; source defaults to develop.
- `major`: calculate the next major from stable main; source defaults to develop.
- `patch`: calculate the next patch from stable main; source defaults to main.
  For a hotfix, first commit the fix on a main-based branch and provide that
  branch as `source`. Do not use develop: it contains the next iteration's work.
- `current`: use an explicitly prepared stable source version newer than main.
  Supply its source branch; snapshot versions and already released versions
  are rejected. This is not a redeploy command.

Preparation creates `release/prepare-<run-id>` from that source, commits the stable
`package.json` version and one formatted changelog heading, and opens a release PR
into main with `kind/internal` and exactly one `release/*` label. Unreleased notes
move under that release heading. Review the content and release notes before
merging; no workflow bypasses review or merges it for you. The pnpm lockfile does
not record the root package version, and Tauri reads the root package version.

**Report Build Status** runs independently on main/develop PR opening, updates,
readiness, and label/base edits. Main PRs must have a stable package version;
changing that version requires a release label. Release PRs must have exactly one supported release label, the matching committed
version relative to main, and a prepared changelog. Release validates these rules
again against the merged commit's first parent, then builds, signs the tag,
publishes, and deploys that exact version. It never bumps the runner's version.
Keep `report-build-status` required on main and develop, with branches up to date,
so release validation gates merging. Manual commits also need verified signatures.

#### Snapshot sync and signing

After **Release** and production deployment succeed, **Sync Release** branches
from latest main into `sync/develop-<release-run-id>`. It adds one signed snapshot
commit and opens a PR into develop, assigned to its creator and labeled only
`kind/internal`. It cannot publish another release. Merge with a merge commit to
retain main ancestry and newer develop work; resolve any conflicts in that PR.

The snapshot rule compares the released version with develop's planned version:
keep a higher plan, otherwise advance to the next minor snapshot. Thus main
`0.3.0` / develop `0.4.0-snapshot` yields:

- Minor release: main `0.4.0`, develop `0.5.0-snapshot` after sync.
- Patch/hotfix release: main `0.3.1`, develop remains `0.4.0-snapshot`.
- Major release: main `1.0.0`, develop `1.1.0-snapshot` after sync, unless develop
  already has a higher planned version.

Generated release and sync commits use GitHub's `createCommitOnBranch` API with
`TOKEN`; GitHub signs them and the workflow checks `verification.verified` before
opening a PR. No new signing key or GitHub App is required. TOKEN needs contents
and pull-request write access, so its PR/commit events can trigger independent
checks. The built-in GITHUB_TOKEN authenticates artifact reads and tag pushes. Tag
signing uses the existing `GPG_PRIVATE_KEY` and `GPG_PASSPHRASE` secrets. Keep their public
GPG key registered to the account that owns its email. Tag signing has no unsigned
fallback. Rules require verified signatures and normal PRs; no bypass is added.

The shared version policy is `scripts/release-version.mjs`. The small GitHub
adapter `scripts/release-pr.mjs` creates verified commits/PRs; workflows own the
three lifecycle stages. Each module/workflow has its own focused regression file
under `scripts`; tests execute inline workflow steps and also exercise real Git
release/hotfix merges locally without publishing or accessing signing secrets.

To recover, rerun the original Prepare Release or Sync Release run so it reuses
its branch/PR rather than dispatching a new preparation. Partial retries reuse an
already signed commit; merged PRs are successful no-ops even after branch deletion.
Unexpected branch edits stop for inspection; nothing is force-pushed. Reopen a
closed unmerged PR manually. If main advanced to another release, finish/retry
that newer release and inspect its sync instead of overwriting versions.

New syncs read and verify the triggering Release build's `release.json` against
its tag, main ancestry and package version. That build is retained for seven days.
An existing sync PR can be resumed after artifact expiry. If no PR was created
before expiry, inspect the published release/tag before performing a manual
snapshot sync; do not guess a version or rerun Release just to repair sync.
Production-upload retries still use the original saved build as described above.
v0.3.0 was already recovered by PR #169 and needs no further release or recovery.

Rollout: merge this change into develop, then use Prepare Release for the next
main release so both branches receive the updated workflows. Workflow dispatch
uses trusted default-branch code; preparing a release does not build untrusted
source or expose signing secrets to PR checks. Live publication, tag signing and
Cloudflare deployment are intentionally not exercised by local tests.

GitHub Pages was disabled on 2026-11-18 and the remote `deployment` branch
was deleted. The legacy publishing workflow is already absent from `develop`;
the next release merge into `main` will remove its remaining copy there.

## UI Components

The interface uses the installed shadcn/ui `base-luma` preset with Base UI and Lucide icons.
Shared primitives live in `src/components/ui`; add components with `pnpm exec shadcn add <component>`.
Use semantic theme colors and radius aliases from `src/index.css`. Compose game actions and brass-framed surfaces through `src/components`.

The global theme preserves the proportional shadcn radius scale. Reusable app
components choose `rounded-md` (8px) for their common control and surface shape.
Other radius tokens remain available for distinct roles. Shared styled components
own brass frames and action presentation. Feature code supplies layout.
Native focus, dismissal, refs, keyboard, and touch behavior come from the primitives.
See [the design-system and migration guide](docs/shadcn-migration.md) for conventions and the component inventory.
[Fall art direction](docs/design/art-direction.md) covers the visual language.
The [design library](docs/design/README.md) indexes approved mockups, background masters, and reusable prompts, and explains how to organize new design work.
Record design decisions in the feature's README under `docs/design` and keep temporary reviews outside the repository.
Generate production illustrations as standalone artwork at the required aspect ratio and resolution. Use full mockups as visual references and export runtime assets from the standalone originals. Do not crop illustrations out of a full mockup.

### Asset sources and automatic credits

When you provide downloaded assets, the agent should ask where you found them
unless you have already supplied that information. Provide the specific asset
URL or stock ID, creator, license/usage terms, and any relevant download or
purchase record. A general search-page link establishes the platform but does
not identify the individual asset or its permissions.

The agent must automatically add or update adopted assets in
`src/modules/credits/domain/inventory.ts`, including their files, creator,
source, license, required notice, modifications and provenance evidence. Missing
details stay explicitly pending; attribution does not replace permission.

Generated project images must also receive provenance metadata automatically.
For adopted artwork, update the credits inventory and the owning feature's
prompt manifest together with the provider/model when known, generation date,
prompts, input references, edits and exports. Keep draft-only generation records
outside the approved design tree until adoption, and exclude rejected concepts
from shipped credits. Generated origin does not by itself establish legal
clearance. See the [Credits module](src/modules/credits/README.md) for the record
format and verification commands.

## 📖 Overview

Fall is a traditional Venezuelan card game played with the **Spanish 40-card deck**.  
It can be played in **duel (1v1)**, **three-player free-for-all (1v1v1)**, or **team mode (2v2)**.  
The first **player or team to reach 24 points** wins.

---

## 🎴 Deck

- **40 cards** from the Spanish deck.
- Suits: **golds, cups, spades, sticks**.
- Ranks: **1–7, 10–12** (8 and 9 are removed).

---

## 👥 Player Counts

- **1 vs 1** (duel).
- **1 vs 1 vs 1** (3-player).
- **2 vs 2** (team mode).

---

## 🏆 Objective

- First **player or team** to reach **24 points** wins.

---

## 🃏 Dealing & Setup

1. At the start of the game, each player draws a card.
   - The **highest card** becomes the **dealer**.
   - Turn order proceeds **counter-clockwise** (player to the dealer’s right goes first).

2. The **dealer** decides the deal order:
   - **Players first** → 3 cards per player, then deal the table.
   - **Table first** → deal table, then 3 cards per player.

3. **Table deal pattern:**
   - Dealer chooses **ascending (1-2-3-4)** or **descending (4-3-2-1)**.
   - Dealer reveals **4 cards** to the table.
   - If revealed cards match the chosen pattern → immediate bonus points to the dealer (or dealer’s team).

---

## 🔄 Turn Order

- Always **counter-clockwise** (right of dealer plays first).
- On a turn, a player must:
  1. **Announce a canto (sing)** if holding exactly 3 cards and eligible.
  2. **Play one card**:
     - **Capture** a card (or valid combo) from the table, or
     - **Throw** a card onto the table (no capture).

---

## ✋ Captures

- A card can capture a **same-rank card** from the table.
- **Cascade Rule:**  
  If the captured card can form a sequential chain (e.g., captured `2` → also take `3,4,5…`),  
  the capturing player takes the entire sequence.
- Captured card(s) + the played card go into the player’s **capture pile**.

**⚡ Special Rule — Fall**

- If a player **throws** a card onto the table…
- …and the **next player immediately captures it** with a card of the same rank → **Fall!**
- Fall points:
  - Rank **1–7** → +1 point
  - Rank **10** → +2 points
  - Rank **11** → +3 points
  - Rank **12** → +4 points

**Clean Table:**

- If after a capture (single or cascade) the table is completely empty, the capturing player/team earns **+4 points**. But only if it's not last round (no cards in deck)

---

## 🎶 Hands (Sings)

Cantos are **special 3-card patterns** scored only when a player has all 3 cards in hand (before playing).

- If multiple players announce cantos, the **highest ranking canto wins**.
- If tied, the player **closest to the dealer** wins.
- Some cantos are **optional** (must be agreed before play), others are **mandatory**.

| Name                           | Pattern             | Points               | Notes                                                                         |
| ------------------------------ | ------------------- | -------------------- | ----------------------------------------------------------------------------- |
| **Big House** (Casa Grande)    | 12–12–1             | 12 pts               | Optional                                                                      |
| **Small House** (Case Chica)   | 11–11–1             | 10 pts               | Optional                                                                      |
| **Register** (Registro)        | 12–11–1             | 8 pts                | Mandatory                                                                     |
| **Watchtower** (Vigía)         | x–x–(x+1 or x−1)    | 7 pts                | Mandatory; e.g. 5–5–4                                                         |
| **Patrol** (Patrulla)          | 3 consecutive ranks | 6 pts                | Mandatory; e.g. 6–7–10                                                        |
| **Three of a kind** (Trivilín) | x–x–x               | 5 pts / Instant Win* | Mandatory; must decide before game if it ends match instantly or scores 5 pts |
| **Pair + any card** (Ronda)    | x–x–y               | 1 pt                 | Mandatory; Special cases: 10–10 = 2 pts, 11–11 = 3 pts, 12–12 = 4 pts         |

---

## 🔚 Round End & Counting

When all cards have been dealt and played:

- Count captured cards
- If no player/team has reached 24 points → see **New Dealer** section

**Extra card rules:**

- **1v1:** Each counts to **20**. Extra cards beyond 20 → +1 point each.
- **1v1v1:** Each counts to **12**, dealer must count to **13**. Extra cards beyond quota → +1 point each.
- **2v2:** Each team counts to **20**. Extra cards beyond 20 → +1 point each.
- When it's the last round any card remaining on the table will be taken by the last player who captured a card from the table, if any player took a card, then the dealer takes the remaining cards on the table.

---

## 🔄 Next Dealer

- The **dealer role passes right** (counter-clockwise).
- New round begins with same flow.

---

## ✅ End of Game

- First player/team to reach **24 points** wins immediately.
- If **Three of a kind** is set to instant win → the match ends as soon as it is announced.

---

## 📌 Rule Variations (Pre-Game Agreements)

- **Big House / Small House** → decide if optional hands (sings) are used.
- **Three of a kind** → decide if it equals 5 points or instant win.
- **Dealing style** → dealer chooses each round (players first vs table first).

---

## Specification

The name Fall is a literal translation from the spanish word **Caída**

## Animation playground (development only)

Run `pnpm dev`, then open **Settings → Animation playground** on the home screen
or open `/dev/animations`. The route, home link, scene modules, and demo assets are
excluded from production builds.

All studies use the app’s Spanish card SVG artwork on the animated 3D mesh, with
the same light face and dark striped back as the app card design.

The Card, Deck stack, and Table catalogs contain the 21 experiments ported from
`threejs-game`. Select an experiment and press **Play / replay**. Replays reset
isolated lab state while keeping the canvas and WebGL context mounted. Play-card
and Fall capture previews start with a
settled dealt hand, so they can be previewed independently. **Reset scene** stops
the preview and returns to its initial pose.

Live tuning restarts the current preview with the new settings. Timeline speed
controls GSAP choreography; easing controls flips, deck motion, deals, and plays.
Sampled impact motion and Rapier physics retain their original curves. Ember
rate, capture impact, pixel ratio, and an optional FPS display are also available.
Card trajectories and state transitions use fixed starting conditions; decorative
particles remain stochastic. These studies do not dispatch gameplay animations
or change game state.

**Fall capture** retains the full opponent-play, impact, and collection sequence.
**Capture card** starts with a face-up card already on the table, plays a card onto
it, then collects the pair onto the player’s stack to their right without an
elemental impact. Each replay prepares the hands and center cards automatically.

**Cascade capture** matches the first of four face-up table cards, then carries
the growing pile around the grid, picking up each card in sequence before moving
all five cards face down onto the player’s stack to their right.

Capture card and Cascade capture use curved, banking gestures with slight landing
offsets and contact settling. Cascade pickups vary their cadence; collected cards
square up during the lift and align on the final pile. Motion variation is fixed
so replay remains repeatable.
