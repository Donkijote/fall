# Animation playground workspace (#156)

## Owner direction

On 2026-12-02 the owner requested the Table tab's arrangement throughout the
playground: animations in a left panel, playback in the center, modifiers in a
right panel, using the same existing Fall components and styling in every group.

## Implemented for review

One shared brass-framed workspace now covers Card, Deck stack, Table (including
both bonus studies), Points, all Sing illustrations and live flow. Live flow is
an entry in the Sing catalog and replaces the current illustration. Playback and
reset belong below the center stage; settings belong on the right. Points keeps
its award triggers in the left catalog, so queuing multiple awards remains possible.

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
