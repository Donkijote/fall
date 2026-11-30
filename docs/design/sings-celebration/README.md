# Sing declarations and resolution — #128

## Product direction (2026-11-30)

The owner requested two distinct moments for Sings:

- Before a player's first card of a deal, declare their eligible Sing and show
  its illustration to every participant. At this point all three cards are
  still in that player's hand. This presentation does not award points.
- After every player has emptied their hand, resolve the strongest declared
  Sing and award its points before dealing new hands. This applies to the
  final deal too, before captured-card counting. Here “end of deal” means
  empty hands, not the end of one circuit of turns or the entire deck.

All four Pair entries share one public title, illustration and animation:
**Pair**. The declaration must not reveal ranks, card faces, exact catalog ID,
strength, point amount, or distinguishing optional/mandatory treatment. Players
infer Pair strength during play. The authoritative resolver retains the exact
combination for comparison and eventual scoring.

The shared catalog contains ten entries, requiring seven illustration families:
Big House, Small House, Register, Watchtower, Patrol, Pair, and Three of a Kind.
Each adopted illustration must be generated independently at its runtime aspect
ratio; storyboard panels cannot be cropped into production artwork.

## Confirmed declaration rules

Every player explicitly declares a Sing or no Sing before playing their first
card. There are no automatic declarations. Misdeclaration selection rules and
penalties will be designed later; do not invent them in this issue's exploration.
All Sings, including configured instant-win Three of a Kind, resolve only after
every hand is empty.

Tested standalone domain helpers now support explicit declarations and deferred
settlement. They are not connected to the live match; its timing is unchanged.

## Visual exploration

Begin in the animation playground before live-match adoption. An initial
unapproved storyboard explored three generic treatments:

1. A parchment proclamation unfurls around the thematic illustration.
2. A wax seal opens to reveal a circular painted vignette.
3. A restrained heraldic flourish surrounds a soft-edged painted vignette.

The owner stopped this approach on 2026-11-30. Do not select a shared treatment
or generate the entire set. Design **one Sing at a time**, developing its own
artwork concept and related animation together. Get the owner's approval before
generating artwork or proceeding to another Sing. Patrol was discussed as an
example, not approved as a specific design. Only the four Pair variants share
one illustration and choreography.

The earlier unapproved batch was stopped. Those draft outputs remain outside
the repository and are not adopted. They are distinct from the subsequently
authorized, independently generated Pair layers described below.

## Pair direction authorized for the playground

The owner selected **A: parchment proclamation**, then authorized implementing
only Pair. This does not establish a shared treatment for other Sings.

- A closed parchment scroll appears beside the active declaring player.
- Top and bottom rollers separate vertically, revealing the mountain painting.
- Two independently generated hooded companions fade in from opposite edges
  and move inward to meet face to face within the parchment.
- The live Cinzel title **Pair** fades in and holds. Show no player name in the
  illustration: its position beside the active seat already identifies who
  declared. Do not show cards, Pair tier, badges, point amount or score travel.
- The figures and title stay visible as the scroll rolls closed over them;
  the closed scroll then exits.

The standard sequence lasts 4.45 seconds at 1×. Reduced motion shows a static
open composition for 2.25 seconds before clearing, with no sliding, scaling or
roll movement. Reset, replay, settings changes and tab leave cancel the GSAP
context. Active seat highlighting persists through the preview. A resize
repositions the scroll beside its actual seat without restarting playback.

The owner's first motion review identified paper extending past the moving
bottom roller and an incorrectly seated right companion. The refinement drives
both roller translations and the paper aperture from one GSAP-controlled
`--pair-roll-offset`. The clip inset converts the roller's travel from full-scroll
coordinates into the parchment's own height, so the paper edges remain beneath
the cylinders during opening and closing. Layout and playback share the same
paper geometry. The right figure now has the same bounded layer as the left,
with its eye-line correction on the inner image; a shared soft lower mask blends
both cloaks into the painted parchment without a clipped edge. No new artwork
was generated for this correction. Browser regression checks sampled 11 opening,
hold and closing positions at both 1440×900 and 568×320. In all 22 samples, the
exposed paper edges stayed inside the opaque roller bands. Reset and reduced
motion also passed, with no page errors.

Subsequent owner reviews requested matching apparent depth, then using the left
companion's reflected position as the actual placement reference. Both companions
now use mirrored, equally sized entrance containers. The right inner image is
normalized to the reflected left eye line and shoulder-clasp height rather than
aligned by its transparent canvas: 90% scale from the upper-left origin, 1.5%
horizontal and 6.5% vertical translation compensate for its different source
framing. Both retain the same lower blend. The earlier 88% bottom-origin
adjustment is superseded.

The owner also requested keeping the characters while closing. The characters
and title remain fully visible inside the paper mask throughout roll-up; the
rollers conceal the illustration instead of a pre-close fade. The closed scroll
then exits. The 20 focused playback/preview/playground tests pass, including
opacity checks during closing. Desktop and phone browser checks sampled the
opening, hold and closing poses, reset and reduced motion with no page errors.

`Animation playground → Sings → Pair declaration` offers format, declaring
seat, playback speed, reduce-motion, replay and reset controls. It is a
declaration/artwork study, not a complete deal simulation. The popup contains
only the Sing name. Seat labels remain part of the normal table UI. No sound
has been selected or added. The owner approved the final Pair artwork and motion
on 2026-11-30 after reviewing the mirrored placement and closure without character
fades. Live-match adoption remains pending. Patrol is selected for the next design
conversation; no Patrol artwork or choreography is approved yet.

### Artwork and provenance

Five standalone RGBA masters live alongside this README as `pair-*.png`:
parchment/landscape, upper roller, sealed lower roller, left companion and right
companion. The [single prompt manifest](prompts.json) records exact generation
prompts, reference roles, hashes, right-figure isolation refinement and export
settings. The input storyboard is retained as generation evidence outside the
approved design tree; only its left-column A is selected. No runtime image was
cropped from that storyboard. The earlier rejected batch is not reused.

Optimized alpha-preserving WebP exports live in
[`src/assets/sings-celebration/pair`](../../../src/assets/sings-celebration/pair).
Only empty roller margins are trimmed. The runtime receives independent
layers and live text, not a baked mockup. Inventory entry `pair-scroll` records
the built-in OpenAI image_gen provider, generation date, modifications and
pending provider-term review; the exact model identifier was not exposed.

Follow [Fall art direction](../art-direction.md), the
[Sings reference](../sings-reference/README.md), and the
[table design](../tavern-match/README.md). Sing titles remain live; the Pair
popup omits a player caption.
Use GSAP for popup entry, accents and exit, respecting reduced motion and
cancellation. Do not reuse ordinary played-card audio for the declaration.

## Implementation audit

`src/domain/services/resolveHands.ts` currently evaluates all hands and awards
the winner during `announceSings`. Both `localMatch.ts` and the older
`GameService.ts` call it immediately after dealing. `finalizeAfterPlay` in
`moves.ts` refills empty hands immediately, so declarations must retain their
original three-card evaluation until settlement; evaluating the now-empty hands
at the end would lose the combinations.

Keep eligibility, ranking, optional-combination filtering, strength comparison
and dealer-relative tie breaks in the shared domain resolver. Presentation must
consume its outcome instead of duplicating those rules. The existing
`threeOfAKindWinsGame` configuration is currently not consumed by the resolver;
its behavior needs explicit implementation and tests once timing is decided.

## Event and playback requirements

Declarations and resolutions are separate events. A public declaration carries
only a stable event identity, deal identity, player identity, and one of the
seven illustration families. Never send hidden Pair details as public payload
and rely on the renderer to conceal them. Private authoritative records retain
the evaluated cards and strength.

The settlement event identifies the actual winning player/side, exact Sing,
resolved points, and permitted card reveal; its award ID links to the existing
points queue. No eligible declarations means no celebration or award. Team
ownership comes from the resolved award. The source celebration hands off to
the shared points flight before refill/readiness or the winning-result screen.

Live delivery deduplicates by event ID within a match stream. Reconnect snapshots
establish a consumed-event baseline; old declarations and settlements do not
replay. Reset, navigation, interrupted motion and reduced motion must release
input ownership and never duplicate scoring. The current match is local;
multiplayer server delivery remains an integration contract, not a claim that
connected playback exists.

## Verification still required

Pair study verification completed on 2026-11-30: 54 focused tests across seven
files pass, scoped lint passes, and the production build (including shipped
license-notice verification) passes. Browser review on the existing port 3000
covered 568×320, 667×375, 844×390, 932×430, 1024×768, 1180×820, 1366×1024,
1280×720, 1440×900 and 1920×1080. These checks span duel, free-for-all and teams,
all six seat positions, light/dark themes, static reduced motion, resize/reset
during playback and leaving Sings. Every sampled scroll remained inside the
board, contained only Pair text and cleared after playback; no page errors were
reported. These are browser checks, not physical-device/native certification.

The full-issue acceptance checkboxes remain incomplete. Required coverage includes first-turn
timing, optional choice, hidden Pair variants, ranking/ties, no eligible Sing,
final-deal settlement, instant-win timing, target-score transitions, duplicate
events, reconnect and cancellation. Exercise duel, free-for-all and teams,
reduced motion, and the supported landscape sizes in
[the viewport policy](../README.md#supported-viewport-policy). Portrait match
layouts in the original issue are superseded by #137's landscape policy.
