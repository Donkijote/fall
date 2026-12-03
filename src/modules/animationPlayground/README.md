# Animation playground

Development-only card, deck and table studies. `ui/AnimationPlayground.tsx`
composes experiment selection, replay and tuning. `application/lab.ts` owns study
state and passes an audio port to renderers; it does not implement capture rules.
`adapters/three` renders shared card poses/timelines and supplies contact markers.
`adapters/audio/howlerAudio.ts` aliases the shared infrastructure
`createMotionAudio` session used by the live match. The Play gesture lazily
creates and unlocks the session. It delegates preferences to the audio adapters, and
stops playback on reset, replay, tuning and tab changes, and disposes it on unmount.
It creates no audio resources during render, including Strict Mode's extra render.

## Shared workspace (#156)

Every tab uses `ui/components/layout/StudyWorkspace.tsx`: catalog on the left,
preview stage and playback/reset in the center, animation modifiers on the right.
Supporting descriptions and scene status remain with the preview. Switching to a
bonus, earned-points study, any Sing, or live flow replaces the current workspace content;
there are no nested preview pages or additional stacked control cards.

| Group                  | Catalog and renderer                                                              | Right panel                                                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card                   | All 11 catalog experiments through the persistent `LabViewport`                   | Speed, easing, embers, pixel ratio, performance HUD, defaults                                                                                                   |
| Deck stack             | Fan and riffle through the same viewport                                          | Speed, easing, pixel ratio, performance HUD, defaults                                                                                                           |
| Table                  | All 11 entries: eight lab studies plus Table bonus, Clean table and Earned points | Lab tuning with count format/quota or impact options; bonus-specific format, pattern/order/example/dealer/speed; clean-table format/example/seat/reduced motion |
| Table → Earned points  | The Table → Earned points stage through `ScoreAwardsPreview`                      | Format plus six award reasons, all recipients and winning amount; reset and reconnect are center playback controls                                              |
| Sings                  | Pair, Patrol, Watchtower, Register, Big House, Small House and Three of a Kind    | Format, declaring seat, speed and reduced motion; Three of a Kind also exposes both combination values                                                          |
| Sings → Open live flow | The actual `SingFlowPreview` replaces the illustration study                      | Match format, deal example and winning seat; center reset, duplicate delivery and reconnect                                                                     |

`StudyTabs` composes native Base UI tabs with controlled `ChoiceButton` options
inside `ChoicePanel`, retaining native manual activation: arrow keys move focus,
Enter/Space selects, and the active tab exposes its selected state.
`ChoicePanel` promotes the opening-deal selector’s input frame to a shared owner;
the opening-deal groups reuse it as well. `CatalogLink` composes `GuideLink` leather
bookmarks with query-string navigation (`study`, `animation`, `sing`), selected-link
semantics, deep links, modified clicks and Back/Forward support. Changing studies
through browser history resets the departing preview just like catalog navigation.
`ActionButton` owns actions, `ChoiceButton` also owns the earned-points format selection,
`SelectField`/`TextInput` own fields, `BrassCheckbox` owns checkboxes and
`FramedCard` owns all three brass surfaces. Titles inherit Cinzel Regular.
Generated primitives, global theme tokens, animation artwork and choreography
are unchanged; inherited primitive transitions are disabled in this screen.

The shared, framework-level `PreviewLayout`/`PreviewSlots` contract lives under
`src/components/surfaces`. Match preview exports accept optional `renderLayout`
props and provide `stage`, `controls`, `playback`, `information` and optional
`catalog` nodes. They retain their state, keys and effect ownership. Their default
composition still works standalone. The playground imports only the match module's
public entry point; no production board or animation renderer depends on the
playground shell. Application/domain rules remain independent of UI.

`LabControls` owns lab-specific tuning; `layout/labPreview.ts` constructs UI replay
sessions. The viewport stays mounted across Card/Deck/Table lab selections,
replay, reset and tuning. Switching to composed match previews unmounts the
previous renderer. Sing illustration/live-flow selection is mutually exclusive;
Three of a Kind value changes still dispose their prior preview and audio context.

Responsive behavior preserves the three columns. At narrow widths, the labelled,
keyboard-focusable workspace scrolls horizontally instead of compressing the board
or stacking panels. The page scrolls vertically, and focus reveals offscreen
controls. Workspace minimum widths are 52rem below `md`, 60rem from `md`; larger
screens distribute remaining width to the stage. Safe-area insets apply to all
four page edges at every breakpoint. Phone users can pan between catalog, stage
and modifiers; the desktop layout displays all three together.

## Adding an animation

New animations must extend the existing workspace and catalog conventions.

1. Choose the category by what the animation demonstrates:
   - **Card:** an individual card's motion, material or impact, plus the existing
     isolated chip/physics studies.
   - **Deck stack:** a deck or packet, such as fan, riffle or shuffle motion.
   - **Table:** deals, plays, captures, counting, table bonuses and earned-points
     flights. Keep points here rather than introducing a separate Points tab.
   - **Sings:** Sing declaration illustrations and live declaration/settlement flow.
2. Add a catalog entry for a distinct study. Put alternate examples, award reasons,
   recipients, formats, motion settings and other variations in that study's
   **Live tuning** panel. A new variation does not warrant a separate top-level
   tab or another page stacked inside the current study. If no existing category
   fits a genuinely new animation family, document the categorization decision in
   this README before extending the navigation.
3. Register Card/Deck/Table entries in `application/catalog.ts` through
   `lessonsByStudy`. For Sings, update `singStudyOrder` there and the preview registry
   in `ui/components/sings/SingStudies.tsx`. Keep tab counts derived from the same
   catalog that renders its entries, including live-flow examples; do not hardcode
   counts in `StudyTabs`.
4. Compose through `StudyWorkspace`: **left catalog → center stage and playback/
   reset → right modifiers**. Keep the study description and status with the stage.
   Use `CatalogLink`/`GuideLink` for navigation and the existing centered
   `ChoiceButton`/`ChoicePanel` tabs with count pills. Reuse `ActionButton`,
   `SelectField`, `TextInput`, `BrassCheckbox` and `FramedCard` for their established
   roles. Keep semantic colors, Cinzel Regular titles and named radii; preserve
   generated primitives and shared component styling.
5. Supply only study-specific controls and renderer content. Match-owned previews
   must expose their presentation through `PreviewLayout`/`renderLayout` and the
   match module's public entry point. Production renderers must stay independent
   of playground layout. Keep variations in the controls slot, playback actions in
   the playback slot, and avoid additional catalog/toolbars or full-page wrappers
   inside the stage.
6. Preserve the local horizontal workspace scroll, vertical page scroll, safe-area
   padding and keyboard/focus behavior. Use GSAP for DOM motion and respect reduced
   motion. Replay, reset, settings changes, catalog/tab navigation, browser history
   and unmount must dispose the appropriate timelines, listeners and audio. Keep
   the existing WebGL viewport mounted for lab studies that share it.
7. Verify the **composed playground study**, not just its standalone renderer:
   catalog/category placement, derived counter, modifier/playback placement,
   keyboard navigation, replay/reset and departure cleanup. Run the relevant
   component/lifecycle regressions, formatting/lint and production build checks.
   Check the [supported landscape sizes](../../../docs/design/README.md#supported-viewport-policy)
   in the dark appearance, including scrolling and readable controls. Record the new study,
   ownership and verification here; keep design decisions and any adopted artwork
   provenance in the owning design documentation and credits inventory.

### Verification (2026-12-02)

- `AnimationPlayground.test.tsx` now exercises the actual composed controls and
  slots for all four tabs, both table bonuses, all seven Sings and live flow,
  including cleanup when returning from live flow to an illustration. Deep-link and
  Back/Forward regression coverage checks that points cleanup survives link navigation.
  The counting preview also checks host-controlled format changes without duplicate in-stage
  controls, preserving reset and completion behavior.
- Existing replay, tuning, viewport persistence, Sing asset/error/reduced-motion,
  award queue and cancellation tests remain in their owning modules.
- Full suite: 124 files / 672 tests pass. Lint, formatting, TypeScript, production
  build and built third-party notice validation pass.
- Headless Chromium against the existing port 3000 app: 640 composed-layout checks
  (32 catalog entries × ten supported landscape sizes × two themes), plus two
  simulated 44px safe-area checks. No page errors, page-width overflow, panel
  reordering, undersized modifier buttons or overflowing modifier labels were found.
  Keyboard focus reaches the right panel through the local scroll region.
- Additional Chromium checks cover all six live-flow examples in all three formats
  at all ten sizes in both themes (360 checks). The declaration picker stays inside
  the stage and above the playable cards. Both Three of a Kind values replay/reset,
  and native tab arrow-key navigation works. No page errors were observed.
- These are browser checks, not physical-device certification. Owner visual review
  of this presentation remains pending; #156 and its draft PR retain that criterion.

Design rationale and review status: [animation playground](../../../docs/design/animation-playground/README.md).

## Approved capture audio (#125)

The user-approved studies and the live match share these cues:

- Card → Freeze card: short freeze texture when the frost starts forming.
- Card → Shatter frozen card: freeze texture and movement, followed by shatter
  with a quieter card-contact layer.
- Table → Fall capture → Ice shatter: movement at hand release, freeze at the elemental
  lift, and shatter plus the quiet card hit at `impactAt`. The far player's initial ordinary play retains its own cue.
- Table → Capture card: the original play-card sound at movement start, matching
  Play a card. It does not use the new Fall movement or contact cues.
- Table → Cascade capture: the original play-card sound at each pickup start.
  Only a resolved Fall uses the new movement and impact clips.
- Table → Fall capture → Card drop: movement as the matching card leaves the
  hand, then a simple-capture accent on impact.
- Card → Drop hot card and Table → Fall capture → Heat transfer: the 1.7-second
  fire burst starts before contact, during the elemental lift like the frost cue
  (at the start of the isolated drop study). Movement sounds at release; a quiet
  card hit plays separately at contact without cutting off the fire.
- Card → Drop flame card and Table → Fall capture → Flame impact: fire starts
  while the card hovers. Wind starts at hand release, overlaps the fire and
  continues through descent until earth impact replaces it at contact. The earth-only tail continues through pickups;
  there is no simple Fall movement cue or card hit. The isolated drop has a 0.15-second hover.
- Sweep has no new contact and receives no capture hit with the new audio port.

Shared `appendCapture` opts into these cues only when the audio port supplies
`playCapture`. Both the live match and playground now provide the same port.
Ordinary deal, play and count clips remain separate.
GSAP markers use the animation clock and obey timeline speed; clip pitch remains
unchanged. Movement can overlap frost; an impact stops the previous impact
layers. Flame stops its flight wind at contact and keeps a separate aftermath
voice so following cascade pickups do not cut off the rumble. Shatter and heat layer the simple card hit at gain 0.22, about 31% of its normal
0.7 gain. Both layers follow master preferences, and reset stops every voice.

Runtime exports and reproducible edits live in
[`src/assets/audio/captures`](../../assets/audio/captures/README.md). The credits
inventory records source verification and outstanding download-record gaps.
Playground audio was approved by the user on 2026-11-18; live-match playback was also approved on 2026-11-18.

Verification: `lab.test.ts` checks state and capture intensity;
`AnimationPlayground.test.tsx` covers replay and audio lifecycle;
`cardTimelines.test.ts` checks shared contact cue scheduling and opt-in behavior;
`captureAudio.test.ts` checks gain, preferences, interruption and disposal.

## Earned points (#127)

Table → Earned points embeds the match module's public `ScoreAwardsPreview`, also used
by the component gallery. Its controls trigger each resolved award source, all
recipients, a winning amount, or a reconnect snapshot in all three game formats.
Reset scene cancels any flight and restores zero scores. The study uses the live
match's DOM/GSAP token, scoreboard and sequencing hook directly, without a WebGL
scene or unrelated card-animation tuning. Returning to a card study restores its
normal catalog and controls.

Table → Count cards now embeds the match module's public
`CaptureCountingPreview`. It shows the real counter artwork and each player's
collected pile, including two teammates feeding a shared pocket. The previous
study's quota pile on the table and centre-point destination have been removed.
Play/replay and tuning reset the count; format selection persists through replay.
The original playground canvas stays mounted but stops rendering while the live
count preview owns the scene. Both ordinary and extra cards enter their respective
pocket, while the existing counter and bonus-point treatment update on arrival.

## Table build bonus study (#136)

Table → Table bonus embeds the match module's public `TableBonusPreview` before
any live-match adoption. Table cards take 0.72 seconds to land, compared with
0.14 seconds for each hand card. Consecutive qualifying cards use four distinct
stages: a small gold glint, an emphatic double pulse, the shared card heat-transfer
shader, then only the shared `FlameEnvelope`. Heat and flames stay on their own
cards through the points flight; no table wave, scorch circle or impact burst is rendered.
Each stage retains its gold halo; earlier cards keep their individual intensity. A nonmatching card
breaks that streak and never receives a winner highlight. Four matches reveal a
large “Perfect table!” award, followed by the existing points flight. Partial
patterns hand off directly to that flight; no-bonus deals create no points token.

Controls cover all formats, every dealer seat, both pattern directions and deal
orders, perfect/partial/broken/no-bonus/winning cases, replay, reset and speed.
Changes cancel the old scene. Reduced motion shows the cards, source highlights,
recipient and final score immediately, without travel or pulsing. The winning
fixture resolves its result before presentation begins.

`tableBonusPreview` composes the authoritative deal service with a deterministic
deck. Opening awards now carry `sourceCards` from that service; the playback
adapter never compares ranks or calculates points. `TableBonusControls` owns
settings, `TableBonusTable` composes the board and score handoff, and
`tableBonusPlayback` owns cancellable GSAP choreography. No new assets are used.

Verification: fixture tests cover format/pattern/order/dealer combinations and
winning results; playback tests cover per-card intensity, escalating lift/burst/sheen, nonwinners, reduced
motion and interruption; preview integration tests cover Strict Mode, score
handoff, reset and unmount. Theme/responsive reviews and user approval are
recorded in the match/design notes; the clean-table study and both live bonus
treatments are now implemented under #136.

`TableBonusFlames` is a decorative orthographic R3F overlay, aligned with live
card rectangles each frame. GSAP owns its mutable channels alongside DOM playback,
including speed and cancellation. It unmounts after the final points arrival and is omitted
for reduced motion or unavailable WebGL; renderer failure leaves DOM feedback and
the score handoff intact. `tableBonusPlayback.test.ts` checks stage gating, reset
after gaps, persistent heat/flames, cancellation and the award handoff.

The latest review reduces the halo footprint and spread behind every card. The
final points-flight arrival clears all source halos, sheen, bursts, heat and flames,
and unmounts the decorative canvas while leaving dealt cards and scores visible.
Reduced motion clears decorations immediately after its immediate score arrival.
The preview integration test checks highlights survive until arrival and then clear.

The approved source treatment is now shared with the live match under
`match/ui/components/flow/tableBonus`: decoration, highlight timeline,
perfect-table award and heat/flame renderer. The playground keeps its deterministic
settings and DOM-deal fixture; the game uses its existing rendered-card, audio and
input-lock owner for the opening deal. Both call the same highlight choreography.

## Clean-table bonus study (#136)

Table → Clean table embeds the match module's public `CleanTablePreview` with
format, capture example, capturing seat, reduce-motion, replay and reset controls.
It uses the live capture renderer/audio and resolved play service before a proposed
one-second gold clearing sweep and “Clean table!” PointsBadge reveal. The ordinary
points flight then credits the scoreboard. Fall points remain a separate queued
award. Excluded final-round clears and captures leaving cards behind show no
clean-table celebration. The approved treatment is shared with the live match
under `match/ui/components/flow/cleanTable`; timing and artwork stay identical.

The catalog adds this composed preview without adding a command to the shared
3D lab state machine. Its capture, reward and points owners dispose on settings
changes or leaving the study. Tests and browser verification are recorded in the
[match module notes](../match/README.md#clean-table-playground-prototype-136).

The clean-table preview also uses the approved dark bonus plaque from the live
match, with a preloaded runtime image, live ivory title and points.
The gold sweep and one-second points handoff retain the approved timing.

The plaque omits a bottom player caption in the turn-based presentation. Its two
diamonds now use a brighter, larger GSAP burst and second twinkle around the coin;
recipient attribution remains available through the existing score announcement.

Card skins (#132): the shared artwork provider and active-pack preloader use the selected complete card faces and back. The playground adds no paper, frame or type to those images.

## Pair declaration study (#128)

The Sings tab embeds the match module's public `PairSingPreview`. It implements
only the owner-selected Pair scroll direction: vertical unfurl, two independent
companions fading/sliding inward, live Pair title, reading hold and roll-up
that conceals the still-visible illustration.
The popup is positioned beside the active declaring seat, using actual measured
seat bounds in duel, free-for-all and team layouts. It contains no player name,
rank, cards or points. All four Pair variants share this presentation.

The study preloads all five runtime layers before playback. Its format, seat,
speed and reduced-motion controls reset the scene. Replay, reset and leaving
Sings dispose the GSAP context; resize only remeasures placement. Reduced motion
retains the open artwork and title without movement, then clears after a reading
interval. Failed loads show a recoverable message with replay/reset available.
This study owns no audio, game turns, awards or rule resolution.

Artwork direction, prompt provenance and implementation boundaries live in
[`docs/design/sings-celebration`](../../../docs/design/sings-celebration/README.md)
and the [match module](../match/README.md#pair-declaration-study-128).

## Patrol declaration study (#128)

Sings now offers Pair and Patrol as individually designed studies. The selection
and description live in `ui/components/sings/SingStudies.tsx`; it imports the
match module's public previews. Switching between them disposes the departing
scene, and returning to Card/Deck/Table restores the existing lab controls.

Patrol is a separate open vignette: three guards pass from left to right at a
constant pace while the Patrol name rises from below. A soft fade follows the
rear guard, clearing the name and cobbled path progressively from left to right. The steps, body lift,
cloak sway and dust use the slower half-second cadence. GSAP controls opposing leg swings,
staggered steps/body lift, cloak sway and discrete dust puffs. A short standalone
cobblestone strip grounds the formation. The scene contains only the Sing name,
with identity supplied by the existing active-seat marker. No cards, ranks,
points or audio are added. Six generated layers preload before playback.

Pair and Patrol share the existing format/seat/speed/reduced-motion controls,
preload/error handling and measured placement through the match preview host.
Their illustration components, aspect ratios and animation timelines remain
separate. Patrol's reduced-motion mode is static, with a reading interval and
no gait or dust. Reset/replay/settings and scene/tab leave cancel every channel.
The owner approved its final artwork and movement on 2026-11-30; live integration
is pending.

## Watchtower declaration study (#128)

Sings now also offers Watchtower, using the match module's public
`WatchtowerSingPreview` in the shared study host. The separate owner-authorized
vignette reveals a stone tower through low mist, lights its lookout lantern,
sweeps a soft beam, stirs a pennant and settles back into mist with its name.
Only Watchtower appears in the illustration; the active seat supplies identity.

The tower, mist and pennant preload as three independent runtime images. All
6.5 seconds of reveal, glow, sweep, cloth, mist and title motion share one GSAP
context. The static reduced-motion composition keeps its lit lantern for a
reading interval. Existing format/seat/speed/reset controls and preload/error
handling are reused. Leaving the study, switching Sing, replaying or changing
settings cancels the prior scene; resize remeasures placement. The owner approved
the final Watchtower artwork/motion on 2026-11-30; live integration is pending.

## Register declaration study (#128)

Sings → Register uses the match module's public `RegisterSingPreview`. The owner
approved a rank-registration storyboard: three 12/11/1 plaques enter a parchment
board, wax seals stamp each entry, Register rises below, then plaques withdraw
and the board descends and fades away. It reuses study controls and seat placement, with its
own standalone artwork and GSAP timeline. The reduced-motion view is static.
Design reference, exact prompts and credits are recorded with the other approved
studies in `docs/design/sings-celebration`. The owner approved the final Register
artwork and motion on 2026-11-30. Live-match adoption remains pending.

## Big House declaration study (#128)

Sings → Big House uses the match module's public `BigHouseSingPreview`. The owner
approved the royal-manor direction with stationary kings: the doors reveal two
crowned figures, their cloaks stir, doorway light grows and the Ace crest catches
a soft highlight. Doors close before the house fades downward. The scene has its
own artwork/timeline and shares preview controls, asset loading and measured seat
placement. Reduced motion holds a static open manor. Design and generation
records are in `docs/design/sings-celebration`. The owner approved final Big House
artwork and motion on 2026-11-30; live-match integration remains pending.

## Small House declaration study (#128)

Sings → Small House uses the match module's public `SmallHouseSingPreview`.
The owner approved a modest knight-lodge storyboard: window shutters reveal two
stationary knights in lantern-lit tavern rooms, warm light grows, chimney smoke
drifts and the title rises.
Shutters close before the lodge fades downward; smoke follows the chimney through
the same shared translation while continuing to move until both fades end. The central door stays closed. Shared controls and measured seat
placement support all formats. Reduced motion holds a static open lodge.
Design references, standalone artwork, exact prompts and credits are recorded in
`docs/design/sings-celebration`. The owner approved final Small House artwork and
motion on 2026-11-30; live-match integration remains pending.

## Three of a Kind value studies (#128)

Sings → Three of a Kind uses public `ThreeOfAKindSingPreview`. **Combination value**
chooses two owner-approved, distinct treatments: matching wooden counters for
Five points, or shields, standards and laurels for Match-winning value. Value
changes dispose the previous playback and reset its controls. Both display only
the Sing name and use the shared stage, asset loader, format/seat/speed controls,
responsive placement and lifecycle. Reduced motion is a static hold for each.
Five-point counters use lazy R3F rendering of programmed left/top/right rolling
and upright spinning paths, late tipping and Rapier settling, using Card → Drop chip contact
settings. They align, hold, gather into a two-below/one-above triangular pile
and exit downward together, with procedural wooden clacks. Mute, volume and
visibility preferences apply. The match-value crest keeps its laurels behind the
shields, adds border shines and fades as one stationary composition. Reduced
motion and renderer failure keep static alternatives.
The preview declares the Sing; it does not award points or end a match. End-of-deal
settlement and live integration remain pending. Exact prompts, independent
masters, runtime exports and credits are in `docs/design/sings-celebration`.

## Live Sing flow integration (#128)

Sings → **Open live flow** mounts public `SingFlowPreview` from the match module.
It uses the routed match's actual `PlayableBoard`, `useLocalMatch`, declarations,
Sing playback, award queue and result screen, rather than a second simulation.
Framework-independent `singFlowPreview` supplies full, unique 40-card fixtures for
normal award, no eligible Sing, tied Pairs, optional Sings disabled, five-point Three of a Kind and configured
match-winning Three of a Kind. Each supports Duel, Free-for-all and Teams.

The local player selects a Sing or No Sing before their first card, plays three cards, and
sees settlement only after all hands empty. Replay delivery and reconnect snapshot
controls exercise the production event/score lifecycle without recalculating
winners in the playground. Reset/example/format changes and closing the flow
unmount the previous board, timers, audio and effects. Artwork is shared through
the runtime registry; no new generation is introduced by this integration.

### Viewer-specific Sing presentation (2026-12-01)

The live-flow preview's **Winning seat** selector arranges the fixture for You or
the first opponent; the normal rule resolver still determines the result. Your own
declaration and winning-Sing animations are suppressed, without a loading or audio
pause. Opponents' illustrations remain visible beside their seats when declared
and alone in the center if they win the deal. No explanatory card/award dialog is
shown before points. The existing final Victory/Defeat screen remains separate.

### Settlement without an illustration replay (2026-12-02)

Sing artwork now plays only for opponents' declarations during their turns.
At empty hands, both local and opponent winners receive their points directly;
there is no second Sing illustration. Normal next-deal and final Victory/Defeat
handoffs still wait for the points queue. The preview's settlement metadata is
separate from motion, and duplicate legacy result deliveries are consumed silently.

### Declaration selection and penalty review (2026-12-02)

Open live flow now uses the actual icon-based Sing picker. Select a family and
confirm Declare Sing, or choose No Sing. Try Patrol on the Normal award fixture
(Big House cards) or Register on No eligible Sing to verify the immediate -1
points event, visible incorrect-claim feedback, no false illustration and resumed
card input. Pair on Normal award is a valid lower claim worth four points at deal
end. Optional Sings disabled removes Big House/Small House choices. Bots always
select correctly. The picker never highlights an answer from the private hand.
Twenty-seven browser scenarios across Duel, Free-for-all and Teams passed,
including phone card readability, ties, no claims and configured match wins.

The screen uses the shared `HallReturnAction` for its header's **Back to Hall**
control, matching the other developer screens. Its explicit home `Link` preserves
ordinary navigation without the Help-focus restoration reserved for guide returns.

### Reduced-motion match feedback — #150 (2026-12-02)

Existing Clean table, Table bonus, Earned points and live-match studies reuse the
match owners' discrete placements and static artwork/badge holds. Their categories,
catalog counts, modifiers and shared workspace are unchanged. Reduced source and
points handoff/reset coverage lives with `CleanTablePreview.test.tsx`,
`TableBonusPreview.test.tsx` and their playback owners; the composed
`AnimationPlayground.test.tsx` lifecycle/navigation suite remains part of the full
regression run. No new study or artwork was introduced. Browser viewport/theme
review of this revision and physical-device verification remain pending.
