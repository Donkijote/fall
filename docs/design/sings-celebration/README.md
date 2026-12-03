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
card. The owner authorized explicit family selection and a one-point incorrect
declaration penalty on 2026-12-02; see the current selection behavior below. Bots
select correctly; human choices are never inferred from their hand.
All Sings, including configured instant-win Three of a Kind, resolve only after
every hand is empty.

The local live match now uses the shared declaration and end-of-deal settlement
helpers. The following visual exploration records the original staged design.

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
fades. Live-match adoption remains pending. The owner subsequently approved
Patrol's separate marching concept, described below.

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

## Patrol direction authorized for the playground

After approving Pair, the owner selected Patrol and approved a separate side-on
procession: three medieval guards march along a short cobbled path beside the
active player, with staggered footsteps, swaying cloaks and light dust. Only the
live **Patrol** title appears beneath them. This is an open vignette with its
own artwork and movement. It has no parchment, player caption, cards or points.

`Animation playground → Sings → Patrol` now previews that direction. Each guard
has independently animated opposing leg layers, a slight body lift and a cloak
attached behind the torso. Their strides are offset from one another. The
procession crosses from left to right at a constant pace throughout entry, title
reveal and exit. There is no slowed centre section or accelerated departure. Discrete dust puffs accompany the footsteps. A small
DOM shaft continuation joins the torso artwork's spear to the ground.

The GSAP sequence lasts 6.4 seconds at 1×. All gait, cloth, translation, dust and
title channels belong to the same timeline/context, including speed control and
interruption. Reduced motion presents the three guards and title as a static
vignette for 2.5 seconds, without stepping, drifting, cloth motion or dust.
Reset, replay, switching Sing, settings changes and tab leave dispose the scene.
Resize remeasures the adjacent seat position without restarting the march.

Six independently generated RGBA masters live here as `patrol-*.png`: three
matching torso/helmet/spear figures, a reusable leg, a reusable cloak and a short
cobblestone strip. They were generated only after this Patrol direction was
approved. The Pair companion was a materials/brushwork reference, and the lead
guard was the proportion/equipment reference for the other two guards. These
assets are unrelated to the earlier rejected batch. Runtime exports live in
[`src/assets/sings-celebration/patrol`](../../../src/assets/sings-celebration/patrol)
and total approximately 313 KB. The [same manifest](prompts.json) records exact
prompts, references, dates, hashes and alpha-preserving export settings. Credits
entry `patrol-march` records adoption for playground review and the separate
pending provider-term review. The tool did not expose an exact model ID.

The owner's first Patrol motion review requested a more fluid pass rather than
fast entry, a slow centre section and a fast exit. The crossing is now a single
linear six-second tween. Half-steps take 0.5 seconds instead of 0.28, with body
lift, cloak sway and dust retimed to the slower cadence. The Patrol name rises
80% of its own height from below over 0.8 seconds inside a clipped title area;
the march keeps its speed during that reveal. The title and cobblestones clear behind the guards, ending the sequence at
6.4 seconds. Reduced motion stays static.
No artwork was regenerated for this refinement. Browser measurements confirmed
constant travel through entry, title reveal and exit (135 pixels per second in
the 360-pixel desktop vignette). Supported-size, reduced-motion and interruption
checks pass with no page errors.

The next owner review requested that the title and floor fade out following the
characters. Both now share a soft left-to-right exit mask that trails the rear
guard. The march translation and mask use the same GSAP-controlled
`--patrol-pass` coordinate, so their relationship survives speed and size changes.
The uniform title/path fades and upward title exit are removed: the title stays
in place while the passing fade conceals it. The guard travel continues beyond
the viewport at its existing constant speed until the feathered edge has cleared
all the artwork. Total duration and the static reduced-motion reading interval
are unchanged. Existing artwork is reused.

The owner approved the final Patrol artwork and motion on 2026-11-30,
including the steady pass, slower steps, rising title and trailing title/floor
fade. This does not connect either study to live-match timing or scoring.

Verification on 2026-11-30: 64 focused tests across nine files pass, along with
scoped lint, formatting and the production build/license-notice checks. Patrol
browser checks on port 3000 covered all ten supported landscape sizes, all six
seat positions across duel/free-for-all/teams, light/dark themes, reduced motion,
resize/reset and tab leave. All sampled vignettes stayed inside the board and
cleared after playback; no page errors were reported. The Pair regression pass
also retained its paper/roller alignment through 22 intermediate desktop/phone
poses, reset and reduced motion. Native-device certification remains separate.

## Watchtower direction authorized for the playground

The owner selected Watchtower after approving Patrol and authorized its own
concept before generation: a stone tower emerges through low mist, a lantern
lights at its upper lookout and sweeps a soft beam across the scene, a small
pennant stirs, and the tower recedes into mist as its light dims. The live
**Watchtower** name appears beneath the vignette beside the active seat. It has
no parchment, player caption, cards, ranks or points.

`Animation playground → Sings → Watchtower` implements that direction for review.
The tower eases upward through two slowly drifting mist layers. The lantern
glow and beam share an anchor at the actual illustrated glass aperture; the
beam sweeps smoothly from left to right, dims, and the tower settles back into
the mist. The separate pennant is attached to the painted bare pole and stirs
around its left seam. Its cloth is generated independently, not cut from the
tower. The beam has a clipped inner light shape and an outer softening layer.
The name rises below the tower and recedes with it.

The complete GSAP timeline lasts 6.5 seconds at 1×. The tower, glow, sweep,
pennant, title and both mist copies share one cancellation context and playback
speed. Reduced motion shows a static tower, lit lantern, pennant, mist and title
for 2.5 seconds with no sweeping light, drifting fog, waving cloth or reveal
movement. Reset/replay, settings, switching Sing and leaving Sings dispose all
channels. Resize repositions the scene beside its measured declaring seat.

The first owner review identified fog stopping before its last fade completed.
Both fog layers now keep drifting and expanding through the final transparent
frame at 6.5 seconds. Their previous movement rate is preserved; only the travel
continues farther. The fade timing, total sequence and reduced-motion behavior
are unchanged. The eight focused playback/preview tests pass, including late
fade position/opacity checks. Browser checks at 1440×900 and 568×320 confirm both
layers still move at 6.45 seconds, then clear on completion with no page errors.

Three standalone RGBA masters are retained here as `watchtower-*.png`: tower
with unlit lantern/bare pole, low mist, and pennant. The Pair companion is only
a painterly materials reference; the newly generated tower guides the pennant's
cloth treatment and attachment. The earlier rejected Watchtower batch is not
reused. Full alpha-preserving runtime exports live in
[`src/assets/sings-celebration/watchtower`](../../../src/assets/sings-celebration/watchtower)
and total about 121 KB. The [single manifest](prompts.json) preserves exact
prompts, reference roles, source/export hashes and export settings. Inventory
entry `watchtower-lookout` records built-in OpenAI image_gen provenance and the
separate pending provider-term review; the exact model ID was not exposed.

The owner approved the final Watchtower artwork and motion on 2026-11-30,
including fog movement continuing through the full exit fade. Live-match
integration remains pending. No further Sing design is inferred or generated.

Verification on 2026-11-30: 73 focused tests across eleven files pass, along with
scoped lint, formatting and the production build/license-notice checks. Browser
review on port 3000 covered all ten supported landscape sizes, all six seat
positions across the three formats, light/dark themes, reduced motion,
resize/reset and tab leave. Sampled vignettes stayed within the table and cleared
after completion; no page errors were reported. Intermediate desktop poses
were inspected for mist entry, beam attachment/sweep, pennant and retreat.
The tower and title were reframed to keep neighboring seats clear on small team
tables. These are browser checks, not native-device certification.

## Shared study hosting

All seven Sing families retain their own illustration components and choreography.
Three of a Kind has separate counter and heraldic value treatments. Their
format/seat/speed/reduced-motion controls, preload/error handling, table seats,
measurement and disposal are shared under the match module's
`ui/components/previews/sings`. `singPlacement` accepts each illustration's
aspect ratio; Pair, Watchtower and match-value Three of a Kind use 4:5 compositions;
the remaining studies use 4:3. The playground
owns the Sing selector and imports the previews through the match public entry
point. No feature presentation is promoted into shared core primitives.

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

## Register: rank registration (2026-11-30)

The owner approved [the rank-registration storyboard](register-storyboard.png)
for implementation. It connects Register's fixed 12–11–1 combination with three
entries in an official parchment register: crown, horse and radial Ace emblems.
The earlier open-ledger/quill concept is retained as a backup outside the
approved tree, in the chat's artwork drafts; it is not used at runtime.

The board arrives, three independent plaques slide upward into their slots,
and three red wax seals stamp in sequence. Live Cinzel **Register** rises below.
After the hold, sealed plaques withdraw downward, then the empty board descends and fades
away. No player-name caption, actual card suits or point amount is shown. This
is fixed combination iconography, not a reveal of the player's card faces.

Five standalone layers were generated from the storyboard, never cropped from
it. Masters are `register-*.png`; transparent runtime WebP exports live under
`src/assets/sings-celebration/register`. The approved storyboard is a generation
reference only. Exact built-in prompts and exports are in the shared manifest;
provider-term review remains separate and pending.

`RegisterBoard` and `registerPlayback` own the illustration and GSAP choreography.
The shared study host supplies preload/error handling, all supported formats and
seat positions, replay/reset, speed and measured responsive placement. Standard
playback lasts 5.8 seconds at 1×; reduced motion holds the fully registered board
for 2.5 seconds without sliding, scaling or stamping. The owner approved the
final artwork and motion, including refined plaque alignment and the downward
board fade, on 2026-11-30. Live-game integration remains pending.

Verification: 69 focused tests across 13 files, `pnpm check`, and `pnpm build`
(including shipped license notices) pass. Browser review on port 3000 covers all
ten supported landscape sizes, all six seat positions across all three formats,
light/dark themes, static reduced motion, completion, resize/reset and tab leave.
Sampled entry/hold/exit poses keep plaques aligned inside the board, retaining
their seals through withdrawal. No page errors or retained decoration were found.

Register owner refinement: align each plaque’s visible alpha bounds to its own
measured slot interior, rather than spacing its padded canvas uniformly. Slots
now clip independently. The empty board descends 15% while fading over the last
0.6 seconds; it no longer lifts on exit. Artwork exports are unchanged.

Second Register placement review: inspect the recess shadow boundaries and a
3× browser capture, narrow each plaque to its individual slot, and recenter the
visible silhouettes. All three use the same top/baseline, leaving an even inset
inside the illustrated recess borders. Independent alpha normalization and the
downward background exit remain in place. No artwork was regenerated.

## Big House: stationary royal household (2026-11-30)

The owner approved [the manor storyboard](big-house-storyboard.png), then revised
its motion before implementation: **the kings remain standing inside the doorway**.
The original storyboard's walking arrows are superseded by this decision. Doors
open to reveal them; only their separate cloaks stir. Warm doorway light grows,
the Ace crest catches a restrained highlight, and live Cinzel **Big House** rises
below. Doors close over the still-present kings before the manor fades downward.

Two illustrated 12 clasps and the Ace crest reference Big House's fixed 12–12–1
pattern. They do not reveal actual player suits or award points. This study
reuses controls and seat placement, with its own manor, doors, kings, cloaks,
crest and GSAP choreography; it does not establish a treatment for Small House.

Seven independent standalone layers were generated using the approved storyboard
as reference. `big-house-*.png` are masters; runtime WebP exports live under
`src/assets/sings-celebration/big-house`. The single door leaf is mirrored for the
other side. The storyboard is never cropped into a runtime asset. Exact prompts,
source references, export settings and hashes are in the shared manifest; credits
record the built-in provider with separate provider-term review pending.

`BigHouseReveal` owns illustration composition and `bigHousePlayback` owns a
single GSAP context for doors, cloaks, light, crest highlight, title and manor.
Normal playback lasts 6.5 seconds at 1×. Reduced motion holds a fully revealed
static household for 2.5 seconds, without door swing, cloth motion or highlight.
The owner approved final Big House artwork and motion on 2026-11-30.
Live-game integration remains pending.

Verification: 76 focused tests across 15 files, `pnpm check`, and `pnpm build`
(including shipped license-notice checks) pass. Browser review on the existing
port 3000 covers all ten supported landscape sizes, all six seat positions across
all three formats, light/dark themes, reduced motion, completion, resize/reset and
tab leave. Desktop captures at 3× inspect the closed arch, intermediate door
poses, matched king depth/footing, title and exit. No page errors or retained
decoration were found. These are browser checks, not physical-device certification.

## Small House: the knights' lodge (2026-11-30)

The owner approved [the Small House storyboard](small-house-storyboard.png)
for implementation: a modest stone-and-timber lodge, closed central door, two
stationary knights at separate windows and an Ace crest. Illustrated 11 clasps
and the crest reference Small House's fixed 11–11–1 pattern, without revealing
actual suits, player names or point awards. The front door remains closed.

Four mirrored shutter leaves swing outward to reveal the knights. Warm window
light grows and live Cinzel **Small House** rises below the lodge. The shutters
close over the still-present figures before the lodge and title fade downward.
Two independent copies of the chimney-smoke layer keep rising and drifting
through the entire final fade, ending only at full transparency.

Six independent layers were generated from the approved composition: lodge,
one shutter leaf, two knights, smoke and a warm tavern-room interior. Masters are `small-house-*.png`;
optimized transparent WebP exports live under
`src/assets/sings-celebration/small-house`. The Ace crest is part of the lodge.
Storyboard panels are never cropped for runtime use. The single shutter export
removes only empty alpha margin and is normalized to its hinged frame. Other
complete masters fit transparent canvases. Exact prompts, reference roles,
source/export hashes and settings are in the shared manifest; credits retain
provider information with separate provider-term review pending.

`SmallHouseReveal` owns the lodge, measured window apertures, stationary figures,
shutters, tavern interiors, window light, smoke and live title. Lodge and smoke
share one moving parent, with separate opacity envelopes ending together. `smallHousePlayback` owns a single
GSAP context for opening/closing, light, title, downward lodge exit and smoke.
The shared preview host handles asset loading/errors, formats, seat measurement,
speed, replay/reset and disposal. Normal duration is 6.9 seconds at 1×. Reduced
motion holds the fully revealed lodge, static smoke and warm windows for 2.5
seconds without hinge motion or drifting. The owner approved final Small House
artwork and motion on 2026-11-30, including smoke following the chimney and the
lantern-lit tavern interiors. Live-game integration remains pending.

Initial Small House verification: 83 focused tests across 17 files, `pnpm check`, and
`pnpm build` (including shipped license-notice checks) pass. Browser review covers
all ten supported landscape sizes, all six seats across all three formats,
light/dark themes, reduced motion, completion, resize/reset and tab leave. Extra
desktop/phone checks sample both smoke layers at 6.1, 6.35, 6.65 and 6.85 seconds:
their upward growth and lateral lean continue while opacity falls, followed by
complete disposal. No page errors or retained decoration were found. Smoke
scales/skews around the chimney base to stay connected during the hold; the lodge
sits above the title with clear spacing. These are browser checks, not native or
physical-device certification.

Small House owner refinement: replace the flat dark window interiors with a
standalone timber-and-stone tavern room, lit by a hanging lantern and a distant
candle, behind each knight. The interior is an independent generated layer, not
a crop from the mockup. Smoke now inherits the lodge’s translation from a shared
parent, while its own upward growth/lean continues independently. Synchronize
lodge and smoke fade completion at 6.9 seconds so no plume remains after the house.
Seven targeted playback/lifecycle tests pass. Desktop/phone browser samples at
6.1, 6.35, 6.65 and 6.85 seconds confirm both smoke bases follow exactly the same
vertical travel as the chimney while their motion and opacity fades continue.

## Three of a Kind: two value treatments (2026-11-30)

The owner approved two distinct directions, then authorized both implementations:

- **Five points:** [three carved tavern counters](three-kind-counters-storyboard.png)
  follow coordinated left/right/top paths, rolling upright with axle rotation and upright-plane spinning before
  physical settling and wooden clacks, align into a row,
  then lift and drop into a triangular two-below/one-above pile before moving downward and fading together.
- **Match-winning value:** three matching oak-leaf shields gather, two oxblood
  standards unfurl behind them, and substantial brass laurels reveal around the
  sides. Laurels sit behind the shields, leaving their faces clear. Moving cloth,
  repeated masked shield-border and laurel shines, and small motes add emphasis.
  The entire composition and title fade together in place; cloth continues moving
  throughout. This owner refinement supersedes the storyboard's folding exit.

The owner approved only the **right** column of the
[source storyboard](../../artwork-provenance/three-kind-match-source-storyboard.png).
Its left five-point shield treatment was rejected and is unused. That sheet is
source evidence outside the approved feature folder; no panel is cropped for
runtime use. The independently approved counter storyboard replaces the rejected
five-point idea. Exact generation prompts are recorded in [the manifest](prompts.json).

Both scenes display only live Cinzel **Three of a Kind**, without actual ranks,
suits, score badges or player names. Value selection is a playground setting.
Every award, including a configured match win, still resolves at the end of the
deal when all hands are empty. These studies do not trigger a result screen.

Six standalone images were generated: a counter, an orthographic counter top,
a shield, a cloth standard, a pole and a left laurel branch. Masters are
`three-kind-*.png`; runtime exports live under
`src/assets/sings-celebration/three-of-a-kind`. The counter top supplies the 3D
faces; the original counter is retained for static fallback. Cloth received a
separate alpha-cleanup edit and empty-margin normalization to meet the pole.
Other images fit their runtime canvases proportionally. No mockup crops or
painted labels are used. Credits retain separate provider-term review pending.

In Animation playground → Sings → Three of a Kind, **Combination value** selects
Five points or Match-winning value. Counter playback lasts 7.3 seconds at 1×;
heraldic playback lasts 6.8 seconds. Both have a static 2.5-second reduced-motion
hold. Renderer failure also falls back to the static counter illustration.
The shared host owns preload/errors, format/seat/speed controls, measured
placement, replay/reset and cancellation. The owner approved final counter motion
on 2026-12-01. Live-game integration remains pending.

The counter adapter reuses the Drop chip experiment's Rapier gravity, restitution,
friction and damping. It samples three kinematic rolling/flipping paths followed by
Rapier dynamic settling at 120 Hz, frees the physics world, then plays its repeatable trace through a lazy R3F canvas using one
GSAP clock. The authored row-to-triangle phase lifts the middle counter directly above
the midpoint of two lower neighbors at their same table depth, with a gravity-shaped landing, with no intersecting counters. Table-contact force peaks and stack landings
trigger short procedural wooden clacks. Sound respects mute, volume and document
visibility, stops on cancellation, and disposes with the preview. No external
sound assets are introduced.

Verification covers real rolling contacts, nonintersecting gathering, audio mute/
volume/disposal, both timelines, static fallback, preview lifecycle and the prior
Sing regression suite. Browser review uses the real shared SelectField and WebGL,
both values at all ten supported landscape sizes, formats/seats, themes, reduced
motion, speed, reset/resize and keyboard selection. Additional desktop/phone
checks inspect the upright spins and late falls, row and triangular pile, sound cancellation, shield spacing,
border shines and the stationary parent fade. Native-device certification and
live-match integration remain outside this playground iteration.

### Rolling entry and canvas correction (2026-12-01)

Owner review clarified that Drop chip supplies physics, not its falling-entry
choreography. Counters now start grounded on their rims with diagonal travel from
the upper left/right and angular velocity matched to rolling speed/radius. They
tip under Rapier gravity/friction, then settle into the existing row and hold.
The gather produces an exact three-high pile; the pile moves down the table while
the composition fades. This supersedes the previous dropping and sideways exit.

The WebGL canvas now fills the entire 4:3 stage. Its camera includes safe margins
for every counter, including upright rims, stacking lifts and the complete exit.
Projection checks sample full bounding spheres at 120 Hz at compact and maximum
sizes, rather than relying only on a few screenshots. Contact-force peaks supply
clacks because rolling rims remain continuously in contact with the table.
No runtime artwork changed. Owner review of these refinements remains pending.

### Coordinated flips and triangular gather (2026-12-01)

Further owner review specifies one entry from the left, one from the right and
one from the top. Each counter follows a programmed path with a visible turnover
and face rotation while moving horizontally across the table. All reach the row
at the same time. Their kinematic entry hands off to Rapier for the short final
settle and contact clacks; a free simulation no longer determines their routes.

After the row hold, the outer counters gather as two lower neighbors and the
middle counter lifts and lands above/between them, offset back on the table.
This forms the storyboard's triangular pile, superseding the vertical three-high
stack. The complete triangle exits downward together. Canvas clearance, static
fallback, mute/volume, reduced motion and cleanup remain covered. No image changes.
Owner review of this revised choreography remains pending.

### Upright spinning and centered pile correction (2026-12-01)

Owner clarified the intended coin motion after rejecting the end-over-end flips.
The counters stay upright on their rims during the first 65% of each route. Two
rotations combine: turning around their own axle while rolling, and rotating the
upright disc plane around world-up, giving a spinning-coin silhouette that turns
between face and edge. Small lean oscillations precede a late tip onto the table;
the face never turns downward during the upright phase. Rapier supplies the final
settle, with the coordinated left/right/top routes preserved.

The upper gathered counter now shares the exact table depth of both lower
counters and sits directly over their horizontal midpoint. Remove the backward
shift that made it look detached. The two lower discs remain neighbors; their
upper disc rests one thickness higher with all three faces visible. The complete
pile continues downward as one group. This supersedes the earlier backward-offset
triangle and end-over-end entry. No runtime artwork changes.

Review includes a frame-by-frame browser capture of the complete sequence, with
separate close inspection of upright facing changes, late tipping, row alignment,
gather contact and shared downward exit. Temporary captures stay outside the repo.
Owner review remains pending; automated checks do not substitute for that review.

### Final counter motion approval (2026-12-01)

The owner approved the upright rolling/spinning entry, late fall and centered
pile after reviewing the moving browser capture, and requested a commit. This
supersedes the pending counter-motion review notes above. Verification: 22 focused
tests across six files, 20 browser layout cases, full sequence frame inspection,
formatting/lint and production build/license checks pass.

Catalog reconciliation confirms all seven public Sing families have approved
playground animations: Pair, Patrol, Watchtower, Register, Big House, Small House
and Three of a Kind. Pair strengths share one illustration; Three of a Kind has
separate five-point and match-winning treatments. No additional Sing design is
missing. Live declaration playback and end-of-deal award/result integration remain
open under #128.

## Live match adoption (2026-12-01)

Owner authorized wiring all approved scenes into play, then refined the result
presentation and viewer policy. Before their first card of each deal, every player
declares a Sing or no Sing on their own turn. Other players' illustrations appear
beside their active portrait/nameplate with only the Sing name. All Pair tiers
share the same public payload and art. Manual selection and penalties were deferred in that initial integration and
are now implemented in the follow-up documented below.

All original declared hands are retained privately until every hand is empty.
The shared rule resolver selects the strongest eligible declared Sing, preserving
optional-combination settings and rank/dealer-right tie breaking. After settlement,
the winning Sing award goes directly to the existing points flight, without any
Sing illustration replay for local or opponent winners. There is no explanatory result panel, card list or
mandatory/points badge panel. Your own declaration and own winning-Sing events
skip their illustrations and continue immediately to play or points. This is a
viewer-specific rendering decision; the authority still emits the same event to
other players and awards the same points.

Configured Three of a Kind wins also wait until hands are empty. Both local and opponent winners proceed straight to points and then the separate
final Victory/Defeat artwork. Sing illustrations play only at opponents'
declarations, not at settlement. No new image assets are generated. Runtime composition
and audio are shared by the playground and routed match. Loading failure or a
stalled renderer cannot change scoring or permanently hold input. Reduced motion
uses the static alternatives. Snapshots never replay old illustrations or points.
The live-flow preview's **Winning seat** control permits review of both viewpoints.

### Multiplayer event contract

The current Tavern is a local authority with simulated guests. #144 owns the real
server and transport after research #129; this contract is ready for that adapter, not a claim of live
connected multiplayer verification. Do not send private `GameState` or `SingDeal`
to opponents. Private hands, evaluated strength and undeclared/misdeclared matches
remain server-owned. Public state snapshots need redacted opponent hands/counts and explicit per-deal
declaration readiness, so clients can gate first-card input without receiving the
private evaluation ledger.

Declaration commands use schema version 2, authenticated player identity,
`matchId`, `dealId`, a unique `commandId`, and `claim: SingFamily | null`.
The seven allowed IDs are `pair`, `patrol`, `watchtower`, `register`, `big-house`,
`small-house` and `three-of-a-kind`; null means No Sing. Reject the old boolean
command rather than silently inferring a family. Validate active turn, current
deal, three held cards and absence of a prior attempt atomically. Deduplicate
commands; retrying returns the original result, never another deduction/event.
Use `submitSingDeclaration` and shared HANDS/configuration to validate only the
chosen family. An accepted incorrect known family consumes the attempt and emits
one -1 `sing-penalty` ScoreAward (`source: hand`, no sourceCards), including below
zero or against a shared team score. Unknown/malformed, stale, out-of-turn and
duplicate commands do not charge. No Sing has no penalty. Incorrect claims emit
no Sing illustration and cannot win settlement. Only valid public family events
are broadcast; do not expose the private hand or alternative correct selection.
Normal Sing awards still wait for empty hands. Declaration command v2 leaves the
public illustration DTO unchanged; signed ScoreAwards must be supported by all
clients before enabling this command. Server implementation/delivery is pending #129.

Use a version-1 transport envelope `{ schemaVersion, matchId, sequence, type,
event }`, with a durable monotonically increasing sequence scoped to a match.
`type` is `sing-declaration` or `sing-result`. Broadcast the exact same resolved
payload to every participant; clients never inspect opponents' hands or select a
winner themselves. Current local DTOs are `SingDeclarationEvent` and
`SingResolutionEvent` in `application/singPresentation.ts`:

```json
{
  "id": "deal:3:declare:player-2",
  "dealId": "deal:3",
  "player": "player-2",
  "family": "pair"
}
```

This declaration payload is identical for every Pair tier. `matchValue` in the
local motion envelope is derived solely from public match configuration for
Three of a Kind; it must not encode private rank/strength. A no-Sing declaration
acknowledges readiness but emits no family illustration. Do not serialize the
private declaration alongside the public payload.

```json
{
  "id": "deal:3:resolve",
  "dealId": "deal:3",
  "player": "player-2",
  "side": "2",
  "family": "pair",
  "name": "Pair of 12",
  "cards": ["coins-12", "cups-12", "swords-5"],
  "points": 4,
  "mandatory": true,
  "matchWinning": false
}
```

Emit a resolution only after all hands empty and settlement commits. Its side,
cards and points come from the authoritative score award, never from client
pattern inference. Settle the deal, persist its award ID (`score:N` locally;
server IDs may differ), event ID and next-state transition in one transaction.
`dealId:resolve` is unique within `matchId`; retries cannot award twice. No eligible
declared Sing emits no winner illustration or phantom award. The configured
match-winning Three of a Kind is resolved here, not at declaration; ordinary
capture wins before the deal ends keep their existing timing.

Order events with their authoritative state changes: complete final card/capture,
apply the resolved Sing award directly, finish its points travel, then begin the
next deal or winner screen. A settlement notification is data-only, never a request
to replay Sing artwork. Animation acknowledgement is local readiness only and must never
cause another score mutation. The server may advance rules without waiting for a
slow renderer; clients sequence presentation against the supplied state stream.
Artwork load failure/renderer expiry uses a finite fallback and releases readiness.

On initial join/reconnect, apply a redacted snapshot and its sequence watermark as
a baseline. Set displayed scores to the snapshot; discard all presentation events
at or below that watermark. Resume only newer envelopes from the same `matchId`,
in sequence; buffer gaps or request a snapshot rather than playing out-of-order
results. Duplicate sequence/event IDs must not restart art or points, even across
a reconnect. Persist the consumed cursor per match/session and namespace IDs by
match. Clear it for a genuinely new match. Do not replay an old celebration merely
because private hands or React components were reconstructed. The current local
layer deduplicates completed event IDs and skips snapshot presentations; its score
queue already deduplicates awards and establishes snapshot baselines. Server
sequence persistence, redaction and connected-delivery tests remain #129 work.

### Live integration verification (2026-12-01)

- 648 tests across 123 files pass, including full seeded matches in all formats,
  explicit declaration gates, retained-hand settlement, hidden Pair metadata,
  ordered points/result handoffs, grouping of revealed cards, duplicate/snapshot
  delivery, stalled artwork, Strict Mode, resize cleanup and stale callbacks.
- Formatting/lint and production build/shipped-license checks pass (37 shipped
  package entries; existing missing-root-notice records remain tracked).
- All six deal examples pass in all three formats: 18 browser flow cases across
  desktop and phone layouts with full and reduced motion. The three five-point
  counter cases use real WebGL contacts and schedule 20 procedural voices per deal.
- Real routed matches require declarations before card input in Duel,
  Free-for-all and Teams. A paused active illustration remains bounded and keeps
  its portrait clear through all ten supported landscape resize cases, in both
  themes. Aborted illustration-image requests fall back and unlock play.
- Winning Three of a Kind checks sample the common parent at half opacity while
  shields, standards, laurels, artwork root and result details retain local opacity
  1; the complete group fades together without translation. No browser page errors
  or retained Sing layers were found after closing the flow.

The supported landscape policy follows #137. Native-device certification and real
connected-server delivery/reconnect/redaction verification remain outside these
local browser checks; #129 owns the server/transport implementation. Runtime
integration is ready for owner review and remains uncommitted in this iteration.

### Owner refinement: artwork only and hide own Sings (2026-12-01)

The owner rejected the detailed end-of-deal explanatory panel. Remove that panel,
its visible winner/card/award breakdown, its separate fade and its unused card
presentation helper. Keep only the approved Sing illustration before points and
center it in the space freed by the removed panel.

Suppress the current viewer's own Sing events in both declaration and settlement.
Mark them consumed and complete immediately, without mounting/preloading artwork
or scheduling coin clacks. Keep other players' events visible. Read viewer identity
from the client view's `mainPlayer`, never by globally dropping the authority's
event: every other participant must still receive it. A future server adapter must
supply the authenticated viewer identity in that client model. Scoring, original
hands, winner selection, event metadata and end-of-deal timing are unchanged.

This decision supersedes the earlier detailed-result/card-reveal presentation and
its shared art/details fade. The previously approved standalone artwork, including
Three of a Kind's complete stationary fade, is unchanged. The final game-result
Victory/Defeat screen is still shown normally. Live-flow fixtures now support both
local and opponent winners for all six examples and all three formats.

### Visual-only / viewer-specific verification (2026-12-01)

649 tests across 123 files pass, with focused board checks after hiding stale
visible points announcements during Sing artwork (accessible status remains).
Own declaration and own result events complete once immediately in Strict Mode,
without mounting/preloading illustrations or playing counter clacks. Opponent
results render only the centered Sing artwork and a brief accessible status;
no card list, explanatory panel or extra result-detail fade remains.

All 18 browser cases pass: normal, five-point and match-winning Three of a Kind,
with local and opponent winners in Duel, Free-for-all and Teams across phone and
desktop layouts, full/reduced motion, duplicate delivery, points and next-deal or
final-result handoffs. Own five-point cases emit no contact voices; opponent
five-point cases still render real contacts and schedule 20 voices per deal.
All six fixture outcomes resolve correctly for both winner selections in every
format through the same authoritative transitions. This supersedes the earlier
detailed-card-result presentation checks. No runtime image changes were made.

### Owner refinement: award points without a winning-Sing replay (2026-12-02)

After every hand is empty, the owner requested points only, with no second
illustration for the strongest declared Sing. Keep the approved illustrations
only for opponents' declarations during their turns; own declarations stay hidden.
This supersedes the earlier opponent-winning-artwork replay at deal end.

`localMatch` now emits a normal score-handoff frame with `singResolution` metadata
and the already-resolved award, rather than a `sing-result` motion. The existing
points queue runs immediately after the final card/capture and still gates the
next deal, counting and final game-result screen. Legacy/duplicate result-motion
deliveries complete silently, so they cannot resurrect the replay or hold input.
Winner selection, retained hands, points, instant-win timing and the separate
Victory/Defeat artwork are unchanged. No image changes or generation are needed.

### No-replay settlement verification (2026-12-02)

649 tests across 123 files, formatting/lint and production build/license checks
pass. All six full-deck fixtures in all three formats and both winner choices now
assert settlement metadata/awards without any `sing-result` motion. A received
legacy opponent result also completes immediately with no images or loading.

Nine browser flow cases pass: normal, five-point and configured match-winning
Sings in Duel, Free-for-all and Teams with an opponent winner. Each shows exactly
one opponent declaration, no result illustration, the actual Sing points, and the
next-deal or final-result handoff. Five-point counters schedule ten voices for the
single declaration rather than twenty for a declaration plus replay. Duplicate
legacy deliveries do not replay, and no browser page errors were found.

### Local-flow approval (2026-12-02)

The owner approved declarations during player turns, hidden own illustrations,
visual-only opponent declarations and direct end-of-deal points without a winning
Sing replay, and requested a commit. Verification: 649 tests, nine current browser
flows, formatting/lint and production build/license checks pass. The owner then
authorized explicit Sing selection and a one-point incorrect-declaration penalty
as a separate implementation step.

### Selected family and incorrect-claim follow-up (2026-12-02)

The approved local-flow changes were committed as `c633179`. The owner then
requested a family picker and a minus-one-point penalty for declaring a Sing
not present in the hand, with bots always declaring correctly. This follow-up
uses seven named artwork choices, no preselection, explicit Declare Sing
confirmation, and No Sing. The choices use complete existing standalone layers,
not cropped mockups or newly generated artwork. Pair remains one choice for all
private rank tiers. Optional-Sing configuration controls availability, never the
player's actual hand.

One accepted declaration consumes the deal's attempt. A wrong family costs one
point immediately, even below zero; Teams deducts from the shared side. A valid
lower family remains valid and is not upgraded. No Sing has no penalty. Rejected
malformed/late/out-of-turn/duplicate submissions do not charge. Wrong claims
produce no illustration or later Sing award. Feedback is an inline status and the
existing signed points animation, with no explanatory modal. Own illustrations
remain hidden, and end-of-deal winners receive points without an artwork replay.

669 tests across 124 files, formatting/lint and production build/license checks
pass. Twenty-seven browser scenarios across the three formats and ten supported
landscape sizes passed with full/reduced motion, readable phone cards, valid and
wrong choices, lower-family claims, No Sing, optional settings, ties, configured
match wins and correct bot declarations. No browser page errors were found.
The owner approved the follow-up and artwork notification on 2026-12-02 and
requested their commit. Connected multiplayer and native-device certification
remain unverified.

### Incorrect-declaration notification styling (2026-12-02)

The owner approved the family picker and its behavior, then requested that the
plain incorrect-declaration message match the artwork. The live board now reuses
the shared warning `Callout`: existing painted gold frame, hunting-horn icon,
Cinzel title and a separate signed point line. The existing polite atomic status
region owns the announcement. No new artwork, generated assets, scoring changes,
modal, timing or motion were introduced. The notice clears under the same
first-card/turn rules as before. Phone browser review at 568×320 shows the complete
callout and readable local hand with no page errors; 21 focused board/points tests
and formatting/lint pass.

### Rules-guide check and approval (2026-12-02)

The owner approved the artwork callout and requested the complete selection and
penalty implementation be committed. How to play and Rules open the same `/rules`
guide. Both Your turn and Sings render the shared `RULES` content documenting
selection, confirmation, No Sing and the immediate one-point incorrect-claim
penalty. The Sings chapter also explains one attempt, negative/shared-side scores,
the common Pair choice and valid awards at empty hands. Browsing a choice does
not incur a penalty; confirming the incorrect declaration does.

### Mobile picker and illustration sizing (2026-12-02)

The owner reported excessive iOS picker spacing and oversized declaration art,
with macOS already working well. All seven choices now share one row below the
desktop breakpoint, in a narrower panel with smaller contained thumbnails and
wrapped labels. Touch targets stay at least 44×44 CSS pixels. Desktop retains its
44rem panel, larger thumbnails and text. Confirmation, penalty rules and keyboard
selection are unchanged.

Shared board-relative `singPlacement` reduces width and height to 78% on boards
narrower than 1024 CSS pixels, then computes placement beside the seat using the
new dimensions. All seven families and both Three of a Kind values use this
layout in live play and playground studies. Larger boards retain their existing
size. No runtime artwork, generation or choreography was changed.

Browser layout checks pass at all ten supported landscape sizes plus 874×402,
matching the supplied iOS screenshot proportions: one row, no choice overflow,
44px touch targets, contained panel and readable local cards. These are browser
checks. The owner approved the mobile result and requested commit/push on
2026-12-02; broader native-device certification remains pending.

### Final scope and platform acceptance (2026-12-02)

The owner reports checking the complete implementation on macOS and iOS, with
all functionality working, and approves completion of the platform/interaction
review for #128. This is owner-reported physical-platform verification, separate
from the recorded automated/browser checks. Native packaging #140 is closed.
The local Sing implementation is complete under the approved scope: opponent
turn declarations only, hidden own artwork, explicit family selection/penalties,
and direct strongest-Sing points after empty hands without a result replay.
Earlier criteria requiring revealed cards or a second winner illustration are
superseded by those explicit owner decisions. Portrait gameplay is outside the
supported #137 landscape policy.

Actual server broadcast/redaction/reconnect verification belongs to open
implementation #144, following closed research #129. Those checks have not been
performed by this local-artwork feature and do not block closing #128. The
separate background-tab bug is #155. PR #154 must include `Closes #128`, remain
against default branch `develop`, and close #128 when merged.
