# Animation playground workspace (#156)

## Owner direction

On 2026-12-02 the owner requested the Table tab's arrangement throughout the
playground: animations in a left panel, playback in the center, modifiers in a
right panel, using the same existing Fall components and styling in every group.

## Implemented for review

One shared brass-framed workspace now covers Card, Deck stack, Table (including
both bonus studies and earned points), all Sing illustrations and live flow.
Live flow is an entry in the Sing catalog and replaces the current illustration. Playback and
reset belong below the center stage; settings belong on the right. Earned points
is one Table catalog entry. Its award triggers and format settings live in the
right panel, so queuing multiple awards remains possible.

The three-column arrangement stays intact on phones using a local horizontal
scroll region, with a readable stage and native keyboard/focus scrolling. The
page scrolls vertically. Theme tokens, Cinzel titles, shared controls and shared
brass surfaces supply presentation; no new component palette or artwork is added.

This change reuses the [shared action skins](../action-button/README.md),
[choice controls](../choice-button/README.md), the existing brass surface assets,
[match table](../tavern-match/README.md) and
[approved Sing illustrations](../sings-celebration/README.md).
There are no generated images, new prompts, background masters or approved mockups
for this layout-only revision. Temporary browser captures remain outside the repo.

## Review status

Implementation and automated browser checks are complete; owner visual approval
is pending. The 52rem/60rem minimum workspace widths and horizontal phone navigation
are implementation choices proposed for this review. No owner approval is inferred
from passing checks. Implementation boundaries and verification results live in the
[playground module README](../../../src/modules/animationPlayground/README.md#shared-workspace-156).

## Owner feedback revision (2026-12-02)

The owner requested GuideLink-style catalog navigation, choice controls for the
tabs (with the opening-deal selector as a reference), and Points grouped under
Table with its variations in Live tuning. Catalog entries now use the shared
GuideLink bookmarks and addressable query-string navigation. The four top-level
tabs use controlled ChoiceButton options inside the shared ChoicePanel input
frame extracted from OpeningDeal. Points is Table → Earned points; its six award
reasons, all-recipient and winning-amount triggers are on the right. This records
the requested direction; approval of the revised composition is still pending.

### Tab alignment refinement

The owner's subsequent review requests centered tab labels/count pills, a Sings
counter and removal of the redundant Development only badge. The four options
now use equal-width columns with centered label/count groups. Sings derives its
count from the same ordered catalog as its seven illustrations and live-flow entry.
The header omits the development badge. A blanket descendant pseudo-element
transition override was also removed: it generated empty trailing flex items that
shifted the tab groups and pill numbers away from their centers. Review of these
refinements remains pending.

Verification: all ten supported landscape sizes in both themes have equal-width
tabs, centered label/count groups and centered pill text without overflow. The
23 playground regressions, TypeScript, lint and formatting checks pass.

### Developer-screen return navigation

The owner requested matching back controls for Card Collection, Animation
Playground and Component Gallery. All three now reuse `HallReturnAction`, with
the same left arrow, Back to Hall label and shared action styling. They preserve
ordinary home navigation without triggering the guide-specific Help focus return.

Verification: the 22 relevant screen/navigation tests, TypeScript, lint, formatting
and production build pass. Browser verification of the new return controls could
not run because the existing port 3000 app was unavailable.
