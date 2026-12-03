# Local Tavern match

## Background and resume policy (#155)

The local match queue previously waited for rendered card/Sing completion and
the board's bonus/points feedback gate. Browsers can stop animation frames in a
hidden page while timers and audio clocks follow different suspension policies;
the rendering deadline alone cannot release every DOM/points gate reliably.

`ui/components/flow/useMatchBackground` adapts Page Visibility through a React
external store. Visible but unfocused windows keep normal playback. Hidden tabs
and minimized windows unmount `PlayableBoard` and stop the atmosphere. Existing
layout-effect disposal cancels GSAP contexts, canvas playback, pending cues,
audio sessions, measurement listeners and illustration loading. An interrupted
presentation is cancelled, not paused for later replay.

`useLocalMatch` keeps the authoritative queue outside that presentation lifetime.
On hide it replaces the queued transition with its final state marked as a
snapshot. A transition already contains the outcome of the move/award, so this
never reruns game rules. While hidden, bot/dealer/counting timers publish final
snapshots directly without animation callbacks or presentation gates. The human
player's card, declaration and dealer choices still require input. Explicit
leave-dialog pause and route return still stop automatic turns; decorative bonus
and points gates are released on hide. An unfinished lobby fade is also released.

On return the board mounts against that snapshot: cards, current player, scores,
declaration state and result all come from the same authoritative state. Historical
awards establish the points baseline and do not replay announcements, sound or
illustrations. Subsequent new moves retain normal motion/audio and score delivery.
The existing frame-identity check rejects completion callbacks from disposed
renderers after the queue advances.

### Verification and browser limits (2026-12-02)

- 686 tests across 126 files pass, along with formatting/lint, TypeScript and the
  production build/shipped-license checks.
- Added hook regressions complete seeded matches in Duel, Free-for-all and Teams
  with full/reduced motion and repeated background transitions. They cover Sings,
  card plays/captures, score totals, counting/new rounds, match completion, unique
  award IDs, conservation of all 40 cards, stale callbacks, human-input boundaries,
  explicit pause, navigation and timer cleanup.
- Composed Tavern tests use the real board and a deliberately stalled renderer.
  They verify visibility-driven disposal, bypass of the opening-bonus gate,
  30-second simulated absences, bot progression to the human turn, current score
  display, no historical points/source feedback on resume, and enabled input in
  all three formats. Visibility subscription also runs under Strict Mode and
  distinguishes blur from hiding. Existing motion/audio lifecycle tests cover
  cancellation and stopping active/pending cues.
- These are jsdom/fake-timer checks, not real browser certification. Actual tab
  switching, short/extended absences and background/minimized-window checks on
  macOS browsers and iOS remain **pending**; no browser/version is certified here.

Browser timers can be throttled (so bot turns can take longer), and a fully frozen,
discarded or OS-suspended page cannot execute local authority code. This policy
does not promise wall-clock turn progression during total suspension or persist a
discarded match. Once execution resumes, state proceeds without waiting for old
rendering and without replaying missed presentation. Real server authority and
durable reconnect remain separate work under #144.

### Owner verification and final-card ordering follow-up (2026-12-02)

The owner reports natural resume after inactivity on web, macOS and iOS, and
confirms that the #155 changes work correctly. This is owner-reported platform
verification, superseding the pending owner review above. Browser/version names,
exact absence durations and specific minimized-window cases were not supplied;
no additional agent-run browser certification is claimed.

The owner also reported a final-card clean-table celebration appearing after the
next hand was dealt. A regression reproduces that ordering for match states
without a Sing ledger: finalization used to deal immediately, so the score queue
only received the capture award after the deal motion. All local final-card
transitions now defer the deal and publish an empty-hand score frame first,
whether or not a declaration ledger exists. The existing celebration and points
queue completes there before the queued deal. Retained Sing awards use the same
handoff; no settlement illustration replay is introduced. The parent playback
gate now includes score settling as well as pending awards.

Composed Tavern regressions cover clean table alone and clean table plus Sing,
with and without a ledger, in every format and with full/reduced motion. They
hold the actual celebration/points timelines to prove that even a long wait
cannot start the next deal, then verify every point and the scoreboard before
releasing it. Domain tests additionally check full-deck conservation across the
empty-hand score frame and subsequent deal. Background snapshots retain their
existing immediate reconciliation policy.

Verification: 707 tests across 126 files pass; the final affected regressions,
formatting/lint, TypeScript and production build/license checks pass. The owner
platform report applies to the inactivity fix; this ordering follow-up is
automated-test verified.

## Live Sing declarations and end-of-deal settlement (#128)

The approved artwork now runs in the local Tavern match as well as the playground.
`declareMatchSing` requires an explicit Sing-family selection or No Sing on a player's turn
before their first card of each deal. `playMatchCard` enforces that requirement
independently of the UI; simulated guests declare on their own turns too. There
is no automatic Sing scoring at deal time.

Private `GameState.singDeal` retains copied original hands and evaluated declared
matches; `singDealNumber` provides stable deal IDs within the match stream.
Domain `beginSingDeal`, `submitSingDeclaration` and `settleSingDeal` own this ledger. The
shared `bestHand`/`selectWinningSing` rules remain authoritative, including
optional Sings, rank strength, dealer-right ties and configured Three of a Kind
wins. Incorrect declarations are validated against the selected family and cost one point immediately.

`finalizeAfterPlay(..., true)` pauses the shared move transition at empty hands.
`localMatch` settles the ledger once, emits its resolved award and settlement metadata,
and only then calls shared `finishDeal`. A configured instant win also waits for
empty hands and prevents another deal. Captures during a deal retain their normal
immediate-win behavior; at empty hands the Sing settlement precedes the final
result decision. The legacy, unmounted GameService/resolveHands entry points stay
compatible; the routed Tavern screen uses this module's explicit flow.

`singPresentation` maps every catalog entry to seven public illustration families.
Declaration events contain only ID, deal ID, player and family; Pair ranks, cards,
points and strength never enter them. The public match-value flag comes from
configuration. Empty-hand resolution events retain authoritative winner/side,
source card keys, award and match-winning metadata. Runtime presentation uses the
approved artwork and points handoff; it does not display a detailed card/award panel.

The runtime scene registry/audio provider now live under `flow/sings`; preview
imports delegate to them. `MatchSingLayer` owns match-scoped event deduplication.
`LiveSingPlayback` owns preload, bounded failure/renderer deadlines, one-shot
completion and disposal. `useLiveSingPlacement` measures the active portrait and
nameplate, retaining seat visibility on resize without replaying the animation.
Only other players' Sing animations are shown to the viewer. Own declarations
and own winning-Sing events complete immediately without artwork, loading or
contact audio; the shared event and award remain unchanged. Opponent declarations
show only the live Sing name beside their portrait. At deal end there is no Sing
replay for any player: the resolved award goes directly to the points queue.
`MatchFrame.singResolution` carries settlement metadata without a motion request.
Legacy `sing-result` motions also complete immediately without rendering artwork.
There is no explanatory card list, badge panel or additional result dialog.

Approved illustrations, including match-value Three of a Kind, play only when
opponents declare. Resolution hands straight to the existing idempotent points queue; pending points block queued deals,
input and the winner screen. `useLocalMatch` can advance intermediate score frames
only after the queue releases them; stale/double completion callbacks cannot skip
a subsequent motion. Reset/navigation cancel effects and audio; failed art falls
back to a finite name display. Snapshots establish score baselines and suppress
historical illustration playback. No scoring depends on successful animation.

Animation playground → Sings → **Open live flow** uses public `SingFlowPreview`.
Its deterministic full-deck fixtures cover normal awards, no eligible Sing, tied
Pairs, disabled optional Sings, five-point Three of a Kind and a configured match win in all three formats.
It uses the actual board, transitions, points, result screen and bot turns, with
controls for duplicate delivery and reconnect snapshots. **Winning seat** switches
between your own outcome (hidden animation) and the first opponent's outcome
(visible animation), using real hand fixtures and tie order. The elevated preview
target prevents ordinary captures from ending the fixture early.

Verification covers full seeded local matches, declaration/award privacy and
ordering, special wins, all fixture decks/outcomes, Strict Mode, duplicate and
snapshot playback, loading failures, navigation cleanup, intermediate score gates
and stale callbacks. Browser review covers own/opponent outcomes in all three formats,
phone/desktop, reduced motion, real routed matches and live resize through the ten
supported landscape sizes. See the [event contract](../../../docs/design/sings-celebration/README.md#multiplayer-event-contract)
for the #129 authority/transport handoff; connected-server delivery is not yet
implemented in this local match module.

## Pair declaration study (#128)

The public `PairSingPreview` entry point is used only by the animation
playground's Sings tab. Supporting controls/stage live under
`ui/components/previews`; reusable feature presentation lives under
`ui/components/flow/sings`. `PairScroll` composes five standalone artwork layers
and live Pair text. `pairScrollPlayback` owns the 4.45-second GSAP timeline and
static reduced-motion interval; its caller reverts the context on cancellation.
One GSAP-controlled roller offset also drives the paper aperture, converting
between scroll and paper height so the paper cannot advance ahead of either
roll. The figures share a feathered lower mask; the right figure's inner-image
alignment is separate from its animated entrance.
The component receives no player name, cards, rank or score. The surrounding
board identifies the declaring seat through the existing active-seat marker.
`application/singPlacement` computes bounded placement beside measured seat
rectangles; browser measurement and ResizeObserver stay in the UI adapter.

The original Pair-only study introduced no live-match timing or scoring change.
Standalone `domain/services/singDeclarations` helpers retain original evaluated
hands for explicit declarations and once-only empty-hand settlement, reusing
the same `bestHand` and `selectWinningSing` rules as the legacy resolver. They
were groundwork in the original Pair study and now drive `localMatch`; the legacy
GameService remains a compatibility entry point.
`application/singPresentation` maps ten catalog entries to seven public families
and constructs allowlisted declaration payloads; all Pair variants serialize
identically. The initial study deferred selection/penalties; the current live flow implements them as described below.

`pairScrollPlayback.test.ts` covers ordering, inward movement, hold, close,
reduced motion, speed and cancellation. `singPlacement.test.ts` covers bounds
and seat separation across supported landscape sizes. `PairSingPreview.test.tsx`
covers preload, title-only content, Strict Mode, reset/replay, failed loads,
reduced motion and disposal. The playground test covers entering and leaving
the Sings study. Domain declaration and presentation tests cover deferred
settlement and hidden Pair metadata separately.

Artwork direction and reproducible exports are in
[`docs/design/sings-celebration`](../../../docs/design/sings-celebration/README.md).
The 54 focused tests and production build pass. Browser review on port 3000
covered all ten supported landscape sizes, all seat positions across the three
formats, light/dark themes, reduced motion, resize/reset and tab leave, with no
page errors or retained scrolls. Full-issue gameplay/multiplayer acceptance
criteria and native-device certification remain pending.

## Patrol declaration study (#128)

The public `PatrolSingPreview` owns the owner-authorized side-on procession in
the playground. `ui/components/flow/sings/PatrolMarch.tsx` composes three distinct
torso images, reusable front/back leg and cloak layers, a short cobbled path,
live Patrol text and decorative dust. `patrolPlayback.ts` owns all 6.4 seconds
of constant-speed traversal, slower opposing leg swings, staggered body lift,
cloak sway, dust pulses and a title rising from below in one GSAP context. A shared
GSAP-controlled pass coordinate positions the guards and a soft trailing mask
over the title/path, clearing both left to right behind the rear guard. Reduced
motion shows a static scene for 2.5 seconds. No audio or scoring is introduced.

Both public preview wrappers now delegate to `previews/sings/SingStudyPreview`
and `SingStudyStage`. The small `singStudies` UI mapping supplies each scene,
preload list and aspect ratio. `application/singPlacement` is framework-free;
the stage owns measurement, ResizeObserver and window listeners. Pair retains
its existing artwork, timing and position. Switching scene, replaying, changing
settings or leaving the tab unmounts and disposes the prior owner. The
playground's `SingStudies` component owns the selector and feature description.

`patrolPlayback.test.ts` checks traversal, distinct gait phases, opposing legs,
body/cloth/dust motion, static reduced motion, speed and interruption.
`PatrolSingPreview.test.tsx` covers six-layer preload, Strict Mode, title-only
content, replay/reset, failed loads, reduced motion and disposal. The shared
placement tests check both aspect ratios across supported landscape sizes.
The playground integration test switches between Pair and Patrol during motion.
The owner approved the final Patrol visuals and motion on 2026-11-30;
live-match adoption remains pending.
Verification: 64 focused tests across nine files, scoped lint, formatting and
the production build/license-notice checks pass. Browser review covered all ten
supported landscape sizes, all seats/formats, light/dark themes, reduced motion,
resize/reset and tab leave with no page errors or retained effects. Pair's
intermediate opening/closing regression checks also pass after shared hosting.

## Watchtower declaration study (#128)

The public `WatchtowerSingPreview` reuses the study host with its own
`WatchtowerReveal` illustration and `watchtowerPlayback` timeline. The scene
composes three standalone image layers (tower, mist and pennant), a DOM lookout
glow/soft beam anchored to the lantern, and live Watchtower text. Two mist copies
drift independently; the pennant stirs around the painted pole. All motion runs
in one 6.5-second GSAP timeline/context. Reduced motion is a static lit lookout
for 2.5 seconds without mist drift, cloth movement or sweep.
Mist drift/expansion runs through the full 6.5-second exit fade at its original
rate, so fog never freezes while still visible. The playback regression samples
both layers immediately before and during the last fade, then verifies complete
transparency and handoff at the unchanged end time.

The UI `singStudies` mapping adds Watchtower's preload list, scene and 4:5 aspect
ratio. The playground selector imports its preview through this module's public
entry point. Existing Pair and Patrol renderers and timings are unchanged.
`watchtowerPlayback.test.ts` verifies reveal/light/retreat ordering, beam sweep,
independent cloth/mist poses, reduced motion, speed and cancellation.
`WatchtowerSingPreview.test.tsx` covers preload, Strict Mode, title-only content,
replay/reset, errors, reduced motion and unmount. The playground integration test
switches from an active lookout to Patrol. This is a presentation study only;
the live match does not yet consume it. The owner approved the final visuals
and motion on 2026-11-30, including the complete fog exit.
Verification: 73 focused tests across eleven files, scoped lint, formatting and
the production build/license-notice checks pass. Browser review covers all ten
supported landscape sizes, every seat position and the three formats, light/dark
themes, reduced motion, resize/reset and tab leave with no page errors or retained
vignettes. The checked mid-sequence poses include reveal, sweep and retreat.

## Live match

Landscape presentation (#137): use the small landscape layout as the unprefixed Tailwind base and standard width breakpoints for larger layouts. There are no portrait layout branches or compact-orientation variants. See [the supported viewport policy](../../../docs/design/README.md#supported-viewport-policy) for verification targets. Orientation enforcement is deferred to #140; historical portrait reviews below do not imply current support.

`index.ts` exports `MatchScreen` at `/game/:matchId`. The local table uses
`tavern-7f3a` and reads the selected format from the `mode` query. Opening
the URL directly or refreshing starts a fresh session. Cancel matchmaking and
Back to Tavern return to the format picker. During a match, the door control
and Escape open a leave confirmation. Keep playing or Escape dismisses the
dialog. Confirming discards the current local match.

- `application/localMatch.ts` composes the shared, framework-independent
  dealer selection, deal, Sing, play, capture, and counting rules. It returns
  board frames and motion events. Seats draw for the first dealer
  automatically; the local dealer can choose the opening deal order and
  table pattern. Sings are evaluated automatically at each deal.
- `ui/components/flow` owns the simulated arrivals, turn timers, and the
  handoff from the board to the 3D scene. It measures the current card, deck,
  and pile positions. For a play or capture, the hand and table stay in place
  until the first 3D frame takes over. Motion frames lock input until the
  scene finishes. The canvas advances card timelines with the same frame
  clock it uses to render and remeasures destinations when the window changes.
  If playback fails to start or stops responding, the queued move settles so
  the next turn can proceed. Reduced motion and unavailable WebGL settle
  captures without card movement using the same audio timeline. Ordinary play
  and deal fallback frames still settle immediately; count retains its reading pause. Leaving the table cancels pending
  timers, motion, and audio.
- `ui/components/board` renders seats, cards, scores and dealer controls. The
  score tally is an overlay above the seats, outside board layout flow. Table cards keep their assigned grid slots. A play reserves a
  free slot until the card lands; a capture flies directly to its targets.
  `adapters/three` renders the animated cards and decorative
  hearth ash. The Playground and match use the same R3F card mesh,
  GSAP timelines, 3D poses, counting playback, and Howler card sounds.
  The match supplies actual card faces and measured board positions. A
  single capture, cascade, or Fall is one sequence from hand to pile. If a
  Fall also takes a cascade, the shared Fall impact plays before the extra
  pickups. A Fall on rank 10 shatters ice, rank 11 transfers heat, and rank
  12 triggers the flaming impact. Artwork is loaded during the lobby and retained for the match.

- `ui/components/overlays` renders the waiting sign, opening deal, capture count, leave confirmation,
  and illustrated result with final standings. The dialog blocks board input and
  pauses new bot turns. An in-flight card sequence can finish behind it.

`localMatch.test.ts` plays each format through to a winner, checking full
deck accounting during motion and rules resolution. Home navigation tests
cover entering the table and returning focus on cancel. The
[table design notes](../../../docs/design/tavern-match/README.md) describe
the composition and responsive checks.

There is no server state: guests are local bots, and leaving the table
discards the match.

The capture tray enters before the first card lands and exits after the count
settles. The next frame then presents the opening deal, a bot deal, or the
result. Confirming the opening deal fades its controls before card motion
begins. Reduced motion keeps these handoffs immediate.

The module entry point also exports `matchGallery` for the development-only
Component gallery. Preview fixtures live under `ui/components/previews` and
render this module’s styled components with sample props.

OpeningDeal owns the selected deal order and bonus pattern and passes them to
the existing deal callback. OpeningDealPreview renders the destination diagram
and bonus tiles, with GSAP position changes and a reduced-motion preference.
OpeningDeal.test.tsx checks keyboard selection, retained selections, and the
submitted options.

WaitingSign shares the occupied-seat token between the live lobby and gallery.
It animates newly occupied seats using GSAP while retaining the live seat count
and honoring reduced motion.

## Capture sound playback (#125)

The match and animation playground use the same infrastructure
`createMotionAudio` session and shared `appendCapture` timeline. The match
passes the resolved capture kind, target count and rank-based visual effect;
sound never reclassifies a move or changes capture/scoring rules. The existing
live Fall starts with its target already on the table, so it uses the shared
compressed lift (0.42 seconds to contact) without replaying the prior target play.

| Resolved motion                     | Approved sound treatment                                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Ordinary play / single card capture | Original play-card cue at movement start, as requested in playground review                                                 |
| Cascade                             | Original play-card sound at each pickup start                                                                               |
| Plain Fall                          | Movement at hand release, short impact at contact                                                                           |
| Rank 10 Fall                        | Movement, frost during lift, shatter plus quiet card contact                                                                |
| Rank 11 Fall                        | Movement, fire during lift, separate quiet contact that preserves the fire tail                                             |
| Rank 12 Fall                        | Blizzard from hand release to contact, fire during hover, earth-only impact and rumble; no simple Fall movement or card hit |
| Fall with extra pickups             | One Fall sequence, then original card sounds for extra pickups; earth aftermath survives pickups                            |
| End-of-round sweep                  | Silent return; no new impact                                                                                                |
| Deal / count                        | Existing deal/count clips                                                                                                   |

`useMotionAudio` preloads before the motion layout effect and unlocks on pointer
or keyboard gestures. Hiding the document stops active sounds; foregrounding
retries preparation without replaying a cue. The shared audio-context adapter
resumes both suspended and WebKit-interrupted contexts. The physical iOS longer
background check exposed Howler stuck suspending while WebKit remained
interrupted; the recovery change passed standalone physical background, lock, output-change
and system-interruption retests, recorded with duration limits in the
platform-distribution report. Master mute/volume, per-layer gains and wind looping are
owned by the shared adapters. Leaving or restarting disposes both card and
capture sounds. Interrupted scenes stop audio; a completed scene may finish its
bounded tail. Reduced motion, missing measurements and unavailable WebGL run
`appendCapture` on an audio-only GSAP timeline before advancing the frame. A
renderer that never starts falls back to that timeline; a failure after handoff
stops and settles without replaying the capture. Neither fallback needs WebGL.

The original issue requested a distinct single-capture sound. The approved
review explicitly keeps it identical to Play a card. Assets, edits and license
records are in `src/assets/audio/captures` and the credits inventory. Playground
playback was approved on 2026-11-18; live-match playback was also approved on 2026-11-18.

Verification: `MatchMotionLayer.test.tsx` covers rendered-port wiring, resolved
Fall effects, cascade/follow-through, ordinary capture and sweep, reduced-motion
and no-WebGL playback, deadlines, renderer failure and interruption.
`useMotionAudio.test.tsx` covers first-layout readiness, gesture/foreground unlock,
hidden playback stop, listener cleanup, leave,
restart and Strict Mode cleanup. `motionAudio.test.ts` verifies the shared session
preloads once and owns both adapters. Existing shared timeline and capture-audio
tests retain timing, preference, layering, disposal and volume coverage.

Regression coverage also resolves real single and consecutive-rank table captures
through `playMatchCard` and verifies they never emit Fall cues. Only a resolved
Fall uses the imported flight/impact clips; cascade pickups use original card audio.

## Current-turn presentation — GHI #124

`MatchSeatMarker` composes the shared `PlayerPortrait` orbit-led brass draw/wipe
and the feature-owned `TurnPointer`. The pointer stays mounted for its exit,
uses a brief spring arrival and scale/fade release, and reads the real stored/system
motion preference. PlayableBoard suppresses seat arrival motion separately; that
suppression must not disable current-turn cues. Native active-seat text changes
immediately, and decorative arrow/ring artwork remains outside the accessibility tree.

`TurnPointer.test.tsx` covers interruption, reduced motion and unmount cleanup;
`PlayerPortrait.test.tsx` covers arc/head alignment and ring lifecycle. The module
gallery's seat preview has a Pass turn control for exercising both occupied seats
and retains an open-seat example.

The application seat model's `getActiveSeatPlayer` keeps the dealing frame's
dealer highlighted until motion completion, then derives the next active player
from the completed play frame. This is presentation ownership only: it does not
change domain turn order or enable card input during a deal. `matchSeats.test.ts`
covers the deal-to-play handoff in every mode and both deal orders, including a
playable destination state while deal playback still owns the indicator.

## Earned points — GHI #127

The shared `awardPoints` service emits a cumulative `ScoreAward` stream alongside
immediate authoritative totals. Each payload contains a stable match-stream ID,
recipient side and player, resolved amount, reason, optional Sing name, and source
anchor kind. No scoring formula lives in presentation code. The audited paths are:

| Rule owner                    | Award                                         | Anchor                     |
| ----------------------------- | --------------------------------------------- | -------------------------- |
| `deal.applyTablePatternBonus` | Opening pattern bonus                         | Table centre               |
| `resolveHands.resolveHands`   | Winning Sing, including its name              | Winner's hand              |
| `moves.finalizeAfterPlay`     | Clear table and Fall, separate ordered events | Table centre               |
| `scoring.applyCountingRule`   | Each positive captured-card award             | Recipient's capture pocket |
| `scoring.awardPoints` default | Other/future resolved awards                  | Table centre               |

`application/scorePresentation` deduplicates event IDs, queues simultaneous awards,
and maintains displayed totals independently of game state. IDs are scoped to one
match stream; a future server can supply authoritative IDs through the same payload.
Initial mount establishes a snapshot baseline. Reconnect adapters must provide a
`MatchFrame` with `snapshot: true`; snapshot totals/corrections settle immediately,
cancel pending presentation, and retain seen IDs. Duplicate delivery, stale retries,
and repeated completion callbacks cannot credit or present an award twice.

`useScorePresentation` observes resolved frames after card captures, deals/Sings,
and the capture-count overlay finish. It does not defer rule resolution or server
processing. `MatchPointsLayer` uses one weighted PointsBadge per award, shows the
provenance at its source, follows a GSAP arc into the exact side's scoreboard slot,
and pulses the destination before updating the displayed tally. Multiple events
remain ordered, including teammates sharing a slot. Live rectangles are read during
flight so responsive layout changes retarget without replay. Missing source anchors
fall back to the table centre. Missing destinations settle immediately. DOM motion
has no WebGL dependency. GSAP contexts and tally tweens are disposed on interruption,
leave, snapshot, and unmount. Result presentation waits for all awards and the final
260ms tally interpolation (with a 300ms handoff allowance).

Reduced motion settles immediately, keeps the most recent recipient/amount/reason
visible above the table, and announces it through a polite status region. Normal
motion uses the same accessible feedback without a second visual notification.

The gallery's MatchPointsLayer example covers each source, all recipients, large
winning amounts, explicit reconnects, and 1v1 / free-for-all / teams. Focused tests
cover domain totals through complete matches in all formats, duplicate and stale
events, snapshots, ordered arrivals, result handoff timing, GSAP cleanup, and live
retargeting at phone portrait, landscape and desktop dimensions. The user approved visual validation on 2026-11-19. Manual assistive-technology
announcement review remains pending.

`index.ts` also exports `ScoreAwardsPreview` for the animation playground's Points
tab. Both development surfaces share this fixture and the live match's points
layer/tally implementation. Reset scene remounts only the preview table, disposing
pending flights and clearing scores while retaining the chosen format.

## Pocket counting revision

Counting now targets `CaptureCount`'s measured `data-capture-pocket` opening,
separate from its bonus-coin anchor. Every quota and extra card lifts from its
owner's collected pile, fits the pocket width, approaches above the opening,
and slides behind the leather lip. `samplePocketCount` owns this rendered pose;
per-card world-space clipping hides the portion below the opening during entry.
Completed cards disappear into the pocket instead of forming a second table pile.
The shared counting arrival schedule still updates cards/bonus values only after
insertion. Teammates feed their own piles into their shared side's pocket.

The existing scene remeasurement retargets the pocket and clip plane on resize.
A missing/unmeasurable pocket uses the established count fallback. The shared
CardMesh accepts optional clipping planes; ordinary cards retain `null` clipping.
`samplePocketCount.test.ts` covers origins on every side, quota and extra-card
entry, complete consumption and resize; `measureCardScene.test.ts` covers side,
team and source-pile measurement in all three formats.

`CaptureCountingPreview` is the public fixture used by the animation playground's
Table → Count cards study. It composes the live seats/piles, counter artwork,
measurement, renderer, count feedback and completion fallback. The fixture exposes
all formats and reuses the playground's total, quota, speed, replay and reset.

The counting fixture waits until its board ref is attached before mounting the
motion layer. It begins directly in a count frame, unlike the live board that
initially mounts without motion. Its preview test checks board readiness in the
child layout effect, including format changes and replay.

Points flights scale to the board's available space and shrink into the measured
score tile. The badge owns the flight pivot; its source caption sits below it and
fades during travel. `pointsFlight` constrains the visible badge/caption to the
board edges, including the upward arc and entrance overshoot. Geometry tests cover
667×320 and 844×390 landscape, portrait, desktop and orientation changes. Browser
checks at both landscape sizes confirmed flights arrive without clipping.

## Native packaging fixture (#140)

`packaging.ts` is a separate, opt-in public entry for `ui/PackagingSpike.tsx`.
Only a build with `VITE_PACKAGING_SPIKE=1` registers `/packaging-spike`; ordinary
production builds remove the route and fixture. Supporting UI lives in
`ui/components/previews/PackagingCaptureFixture.tsx`. It uses fixed presentation
scenes and the existing live `MatchCardCanvas`, shared GSAP timelines, effects,
and infrastructure audio adapter; it does not resolve or duplicate game rules.
The fixture emits measurements through a DOM event consumed by local diagnostic
instrumentation, without adding a native API or production global test interface.

One warmup and 30 repetitions cover plain Fall, rank-10 ice, rank-11 heat, rank-12
flame, and a four-card cascade. An optional soak continues cycling for 20 minutes.
The workload clock starts only once the document is visible. Becoming hidden
after starting aborts the active-rendering run instead of counting background
time as a pass.
An optional `manual=1` query flag additionally waits for a pointer release before
starting, allowing the physical iOS test to unlock audio through a real touch.
Cleanup stops audio, timers, frame sampling and playback. This fixture deliberately
exercises full motion independently of preferences; reduced-motion and WebGL
fallback remain separate live-match checks. The owner verified the restored
normal iPhone app honors the reduced-motion preference with usable cards and
sound; improving that presentation belongs to #150. See
the [macOS validation protocol](../../../docs/design/platform-distribution/README.md#repeat-the-macos-measurements)
for measurement limits and native verification. Probe/runner scripts and raw
machine-specific JSON remain local and are not included in a fresh clone.

## Opening-table bonus prototype (#136)

The public `TableBonusPreview` is a playground-only composition. Its application
fixture builds deterministic decks and calls `dealRound`; it does not own rules.
`applyTablePatternBonus` attaches optional `ScoreAward.sourceCards` in deal order,
so source feedback uses the same resolution as the score. Existing awards and
consumers remain compatible when source-card metadata is absent.

Supporting preview UI separates settings, board/score orchestration and GSAP
playback. A deal motion frame holds the existing score-presentation handoff until
landings and the optional perfect-table celebration finish. The regular
`MatchPointsLayer` then owns score travel and arrival. Reset/replay replace the
scene and revert its GSAP context. Reduced motion settles immediately with static
source and recipient feedback. The fixture tests cover authoritative resolution;
playback and preview tests cover sequencing, cancellation and Strict Mode.
The live match now adopts this choreography for each dealer’s opening table deal.

The four consecutive source stages are glint, double pulse, the shared card
heat-transfer shader, and only the shared flame envelope. There are no table
waves or impact circles. `TableBonusFlames` owns only a decorative R3F
overlay; `tableBonusEffects` supplies mutable channels animated by the same GSAP
playback. Measured card rectangles keep effects aligned on resize. Missing WebGL
or renderer failure retains DOM highlights, while reduced motion uses static
halos. Heat and flames persist through points travel. The final points arrival clears
all card decorations and disposes the canvas; reset/replay/unmount also revert
all channels. Reduced motion clears decorations with its immediate score arrival.

## Live opening-table choreography (#136)

`openDeal` attaches an optional `motion.openingTable` payload containing the four
cards in deal order and only the opening award emitted by that deal. Later hand
refills omit it. Existing award history cannot create source highlights for a
no-bonus opening; authoritative scores and winners still resolve immediately.

`adapters/three/matchDealPlayback` retains the existing hand stagger/fan and sound
cues. The opening table cards each travel for 0.72 seconds, then return to their
DOM owner for the same source feedback as the playground before the next card
starts. `flow/tableBonus` owns shared decoration, GSAP choreography, perfect-table
award, heat/flame channels and rendering. The rendered timeline advances on the
existing R3F frame clock and includes all reading pauses in the motion deadline.
Interrupted contexts revert. Completed opening contexts preserve their source
feedback across the handoff to the existing ordered points queue. Score arrival
clears the source feedback and unmounts its canvas. No table-impact circles are
introduced. Reduced motion or unavailable WebGL settles the deal and provides
static source/recipient feedback through the same points owner.

`useOpeningTableBonus` retains this presentation session across frame changes;
`PlayableBoard` disables hand input and reports opening-feedback ownership to
`TavernMatch`, which pauses simulated turns until the opening points arrive.
Sing awards resolved by the same deal retain their separate ordered flights.
`tableSlots` seeds the four opening cards in a reading-order 2×2 centre block,
using the same logical slots in both the 6×2 small layout and 4×3 large layout.
Subsequent plays reserve other slots with the existing allocation; captures do
not move remaining cards. `wideTableSlot` is a bijection, preserving collision-free
placement across responsive layout changes.

Verification: `localMatch.test.ts` covers current-award ownership in all formats,
both directions and deal orders, including stale history in no-bonus deals.
`matchDealPlayback.test.ts` checks serial table arrivals, feedback pauses, sound
counts and unchanged hand timing/fan. `PlayableBoard.test.tsx` covers the real
source-to-points handoff in Strict Mode, simultaneous Sing awards, effect cleanup,
subsequent motion, reduced motion, no-bonus and match-winning openings.
`MatchMotionLayer.test.tsx` covers the per-card rendered-to-DOM handoff and
interruption; existing fallback/deadline tests remain in force. `tableSlots.test.ts`
checks 2×2 geometry, responsive mapping and stable later slots.

Browser verification on the existing port 3000: normal rendered perfect openings
at 1440×900 (duel) and 568×320 (teams), including source progression, perfect-table
award, opening/Sing point order and cleared effects. Reduced-motion checks at
844×390 (free-for-all, dark), 1180×820 (teams, light), and 1440×900 (duel, dark)
confirmed 2×2 alignment and cleared decorations without a retained input lock.
The browser fixtures reported no page errors. This is browser verification, not
physical-device or native lifecycle certification.

Opening-card landing visibility uses an explicit `DealFlight.landed` channel,
set at the same timeline position as the DOM reveal. It must not be inferred from
`progress === 1`: GSAP rounds the cubic eased value to 1 before the 0.72-second
flight ends, which previously hid the rendered card for a frame while its DOM
replacement was still hidden. The deal playback regression test samples that
rounding interval, the exact landing boundary and cancellation rollback.

## Clean-table playground prototype (#136)

The public `CleanTablePreview` is available under Animation playground → Table →
Clean table. `application/cleanTablePreview` constructs deterministic, complete
40-card positions and calls `playMatchCard`; it never computes capture plans,
bonus amounts, exclusions or winners. Examples cover single capture, cascade,
Fall plus clear, excluded last-round clear, a capture leaving cards behind, and
a match-winning clear, in all formats and from every seat.

Preview controls and stage live in `ui/components/previews/cleanTable`; shared
celebration markup and its GSAP timeline live in `ui/components/flow/cleanTable`.
`CleanTableStage` mounts the existing
`MatchMotionLayer` after its board ref is attached, preserving the live measured
capture, card artwork and audio. Once capture finishes it displays the resolved
empty table, holds score presentation with a motion frame, and runs a gold sweep
across the full board width followed by the existing PointsBadge with “Clean table!”
and recipient.
The approved celebration lasts one second. The existing `MatchPointsLayer` then
owns flight and scoreboard arrival. Compound clear/Fall events remain separate
and ordered; the preview does not invent another score-flight system.

Settings changes, reset, replay and leaving the study unmount the scene and
revert its GSAP context. The reduce-motion control combines with the persisted
motion preference, settling source celebration immediately and retaining the
standard recipient/score announcement. Last-round and non-clearing cases skip
bonus decoration. The approved choreography is now shared with the live match.

Verification: `cleanTablePreview.test.ts` checks full-deck accounting, real capture
kinds, award ownership, exclusions, simultaneous Fall points and winner resolution
for every format/seat. `cleanTablePlayback.test.ts` checks reveal sequencing,
one-second handoff, exclusions, reduced motion and interruption rollback.
`CleanTablePreview.test.tsx` checks board readiness, Strict Mode, capture → reward
→ single points handoff, reset cancellation and immediate reduced-motion feedback.
The playground test checks catalog placement and study disposal. Browser review
on the existing port 3000 covered a single capture at 1440×900, team Fall + clear
at 844×390 in dark theme, free-for-all cascade at 568×320, excluded last-round
clear at 1180×820 in dark theme, and a winning clear at 1440×900. No page errors
were reported; every completed preview removed its celebration decoration.

## Live clean-table feedback (#136)

`PlayableBoard` consumes the existing authoritative points queue after capture,
deal and count motion settle. A queued `clear` award first mounts the same full-width
0.55-second gold sweep and one-second badge celebration as the playground. Its
amount and recipient come directly from the award. `useCleanTableFeedback` gates
the ordinary points flight until this source celebration finishes and retains
feedback ownership until compound awards and the scoreboard tally settle.

`TavernMatch` receives the shared `bonusFeedbackBusy` callback for opening and
clean-table feedback, pausing simulated turns. Hand actions and winning-result
presentation honor that same ownership. A clear at the end of a deal waits for
the queued hand refill before its source/points feedback; refill and celebration
never overlap. Underlying domain totals, turns and winner resolution remain
immediate and unchanged. An excluded final-round clear or capture leaving cards
behind cannot create feedback because there is no queued clear award.

Award IDs are recorded once. Unrelated frame refreshes do not replay a celebration.
New motion, reconnect snapshots, route leave and unmount cancel and revert GSAP
contexts; interrupted awards proceed through the existing points owner without
replaying source feedback. Reduced motion skips the sweep/pop and retains the
existing immediate recipient/amount/reason announcement. The source celebration
is DOM-only and has no WebGL dependency; capture retains its existing rendered
or audio-only fallback before handing off.

`useCleanTableFeedback.test.tsx` covers the source gate, score-settle ownership,
duplicate delivery, interrupted resume, reduced motion and cleanup.
`PlayableBoard.test.tsx` verifies all formats, blocked hand actions, capture →
celebration → clear/Fall flight order, no extra credit on frame refresh, excluded
clears, winning-result handoff and snapshot cancellation. The shared timeline
and playground tests remain authoritative for sweep timing, appearance and reset.

Browser checks on port 3000 exercised live capture/source/points playback at
1440×900 (duel), 844×390 dark (team Fall plus clear), 568×320 (free-for-all cascade),
1180×820 dark (excluded final-round clear), 932×430 dark (non-clearing capture),
1440×900 (winning team clear), 667×375 dark (reduced motion), and 1024×768
(clear followed by hand refill and a separately queued Sing). Sweep width matched
the viewport in every visible celebration, award IDs appeared once, effects and
input locks cleared, and no browser page errors were reported. Physical-device
and native lifecycle certification remains separate.

Supplemental live browser checks covered the remaining standard 1280×720,
1366×1024 and 1920×1080 layouts with free-for-all, team and duel captures.
An 844×390 run with WebGL explicitly unavailable retained the audio-only capture
handoff followed by the full-width DOM celebration and a single points arrival.
All completed without page errors or retained input locks.

The approved clean-table contrast revision adds a standalone dark plaque behind
live content in `CleanTableCelebration`. The shared preload component fetches its
30 KB WebP before capture completes in both the game and preview. The image sits
behind artwork-title ivory text and the existing PointsBadge; the coin
remains at the normal flight source (50% horizontal, 48% vertical). Container
width/height clamps keep the 3:2 artwork inside small landscape boards. The sweep and playback channels are
unchanged. Artwork master, generation/edit prompts and reference roles are in
`docs/design/tavern-match`; generated provenance is in the credits inventory.
Browser checks on the actual wood background covered 568×320, 844×390 dark,
1180×820 and 1440×900, verifying containment, preload, source alignment and cleanup.

The turn-based feedback refinement removes the recipient caption from the plaque;
award metadata and accessible scoreboard announcements still identify the owner.
The two diamonds are now larger, with ivory cores and a gold halo. GSAP staggers
an outward rotating burst, a smaller rebound, and a second bright twinkle before
both fade. They remain anchored to the PointsBadge and clear before the unchanged
one-second handoff. Reduced motion still skips decorative movement entirely.

The shared `ui/components/flow/awards` presentation owns `AwardPlaque`, bonus
artwork preloads and clean-table glints. Feature choreography remains with its
respective clean-table or table-bonus flow. Perfect-table feedback reuses the
plaque with an alpha-masked sweep, a coin pulse and sixteen GSAP round motes;
clean-table retains its existing diamonds. The perfect-table source window is
still 1.55 seconds, followed by the normal queued points flight.

Table highlights build from a bright face shine to the illustrated brass frame,
then heat and flames. Frame entry uses a gradual upward reveal; its shine is
masked to the runtime artwork. Source-card membership remains domain-owned.
Decoration images are excluded from face measurement so enlarged frame corners
do not change flying-card targets. The parent board owns fallback visibility;
late motion-context cleanup cannot hide a landed card. Reduced motion restores
static frame geometry, and score arrival clears persistent decoration. Focused
measurement, motion, playback and interruption tests cover these boundaries.

Card skins (#132): board/hand images and all Three.js flight, bonus and counting textures resolve the current visual pack through shared artwork adapters. Full generated card images already contain their paper and frames; the renderer adds no inset or replacement card face. Hidden piles share the selected pack's single back. Game rules and card keys are unchanged.

## Register declaration study (#128)

Public `RegisterSingPreview` composes the shared study host with `RegisterBoard`
and `registerPlayback`. Its five preloaded artwork layers form an empty register,
three independently moving fixed 12/11/1 plaques and a reused wax seal. This is
presentation iconography of Register's fixed pattern, not actual private cards;
there are no suits, points or player-name captions. Domain rules remain in the
shared catalog, and live gameplay integration remains pending.

The GSAP timeline owns arrival, staggered entries, seal stamps, the live title,
withdrawal and downward fade. Context reversion cancels all parts on reset/replay/unmount.
Normal duration is 5.8 seconds; reduced motion is a static 2.5-second hold.
`singStudies` supplies the scene, assets and 4:3 placement to the unchanged shared
host. `registerPlayback.test.ts` verifies phase ordering, sealed withdrawal,
speed, completion, cancellation and reduced motion; `RegisterSingPreview.test.tsx`
verifies Strict Mode, preload/errors, replay/reset/unmount and title-only content.
Artwork and generation evidence belong to `docs/design/sings-celebration`.

## Big House declaration study (#128)

Public `BigHouseSingPreview` composes the shared study host with `BigHouseReveal`
and `bigHousePlayback`. The scene owns seven standalone illustrated layers and
DOM light/crest effects. Two stationary kings stand behind mirrored hinged doors;
separate cloth layers move while their bodies and feet remain planted. Doors
close before the manor fades downward. Fixed 12 clasps and the Ace crest refer
to the catalog pattern, without revealing actual card suits or awarding points.
The shared domain catalog remains authoritative; live integration is pending.

`singStudies` supplies preload assets, the scene and a 4:3 aspect ratio to the
unchanged shared placement/lifecycle owner. One GSAP context cancels every effect
on replay/reset/unmount. Normal duration is 6.5 seconds; reduced motion is a static
2.5-second open-house presentation. `bigHousePlayback.test.ts` verifies doors
closing before retreat, planted bodies, separate cloth, highlight cleanup,
reduced motion, speed and cancellation. `BigHouseSingPreview.test.tsx` covers
Strict Mode, preloading, recoverable asset errors, replay/reset and unmount.
Generation records belong to `docs/design/sings-celebration`.

## Small House declaration study (#128)

Public `SmallHouseSingPreview` composes the shared study host with
`SmallHouseReveal` and `smallHousePlayback`. Six standalone layers form the
modest lodge, two stationary half-body knights, four mirrored shutter leaves and
two smoke wisps, with warm tavern interiors behind the knights. UI-owned window light and live title complete the scene. The
illustrated 11 clasps/Ace crest are fixed combination iconography; eligibility
and scoring remain authoritative in the shared domain catalog. Live integration
is pending.

The scene owns aperture composition; its GSAP timeline owns shutter hinges,
window light, title, downward lodge fade and independent continuous smoke drift.
Shutters close before the lodge exits. Smoke moves through its whole fade until
6.9 seconds. Lodge and smoke inherit one shared parent translation, with opacity
envelopes finishing together. Reduced motion is a static 2.5-second open-lodge hold. One context
reversion cancels every effect on replay/reset/unmount. `singStudies` provides
the preload list and 4:3 geometry to the existing shared placement/lifecycle owner.
`smallHousePlayback.test.ts` verifies reveal/close/retreat ordering, stationary
knights, late smoke motion/fade, reduced motion, speed and cancellation.
`SmallHouseSingPreview.test.tsx` covers Strict Mode, preloading, recoverable asset
errors, replay/reset/unmount and title-only content. Generation and credits
records belong to `docs/design/sings-celebration`.

## Three of a Kind value studies (#128)

Public `ThreeOfAKindSingPreview` selects between two independent UI scenes:
`KindCounters`/`kindCountersPlayback` for five points and
`KindHeraldry`/`kindHeraldryPlayback` for match-winning value. The shared `singStudies`
UI registry has two study IDs for this one domain family: `three-of-a-kind` (4:3,
360 px maximum) and `three-of-a-kind-match` (4:5, 320 px maximum). The authoritative
catalog and public declaration family mapping remain unchanged. No ranks, suits,
awards or result transitions are emitted by either preview; configured match wins
still settle after all hands are empty. Live integration remains pending.

The framework-independent `application/counterMotion` samples physical poses and
owns programmed left/top/right upright rolling and spinning paths plus row-to-triangle
choreography. `adapters/three/sings/counterPhysics` bakes kinematic entry paths
followed by dynamic Rapier settling with the Drop chip experiment's contact
settings, then frees its world/event queue. The lazy `CounterPhysicsCanvas`
renders textured cylinders,
wooden edges, brass rims and contact shadows against one seekable GSAP clock.
`adapters/audio/counterClacks` synthesizes contact taps with live mute/volume
preferences; the preview's `CounterAudioProvider` prepares audio on gestures and
owns visibility and disposal. Cancellation stops pending cues and active voices.
Reduced motion or renderer failure uses the original static counter image.

The heraldic scene owns three shields, separately composed poles/standards,
laurels behind the shield faces, masked face/border/laurel glints and small motes.
One parent opacity tween fades the complete composition in place; standards stay
unfurled and cloth keeps moving until transparent. Each scene uses one reverting
GSAP context. Durations are 7.3/6.8 seconds, with static 2.5-second alternatives.
Value changes unmount the previous host and reset controls; preloading/errors and
measured seat placement remain owned by that host.

Colocated tests verify the real Rapier trace, grounded contacts, nonintersecting
centered triangular pile geometry, sound lifecycle and preferences, timeline timing, whole-crest
stationary exit, completion, reduced motion, speed and cancellation.
`ThreeOfAKindSingPreview.test.tsx` verifies both values, Strict Mode, value-change
cancellation, preload/error recovery, renderer fallback, replay/reset/unmount and
reduced motion. Its SelectField test adapter isolates lifecycle wiring from Base
UI pointer geometry; browser review uses the real control and WebGL renderer.
Artwork and provenance belong to `docs/design/sings-celebration`.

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
integration is ready for owner review.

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

## Selected Sings and incorrect-declaration penalties (2026-12-02)

Before the first card, `SingDeclarationChoice` offers seven named illustration
choices and a separate No Sing action. Selection requires explicit confirmation;
there is no default or hand-derived suggestion. Public optional-Sing configuration
controls availability. `SingChoiceArtwork` reuses complete standalone runtime
layers as decorative thumbnails, without new generation or mockup crops.

Framework-independent `domain/rules/singFamilies` owns the catalog-to-family mapping
and runtime allowlist. `bestHand` optionally restricts matching to the selected
family using the existing HANDS rules. A valid lower family is retained rather
than promoted to a different hand. Pair has one public choice; its private tier
is evaluated from the actual cards. Bots select their best eligible family or
No Sing and always declare correctly.

`submitSingDeclaration` atomically records one attempt and emits a signed
`sing-penalty` ScoreAward for an incorrect known family. The one-point deduction
applies immediately to the player's side, including shared team scores and totals
below zero. A wrong claim cannot earn end-of-deal Sing points or produce an
illustration. No Sing is not penalized. Malformed, duplicate, late and out-of-turn
submissions neither consume an attempt nor charge points. Accepted incorrect
claims consume the attempt; normal card play resumes after the score queue.
The owner approved the family picker, penalty behavior and artwork notification
on 2026-12-02 and requested their commit.
Incorrect-claim feedback reuses the shared artwork warning `Callout` inside the
board’s polite atomic status region, with a Cinzel title and signed point line.
The low-level `declareSing` writes the private ledger; authority callers must use
`submitSingDeclaration` to apply the complete scoring transition.

The existing points queue displays and announces signed deductions, deduplicates
events and blocks further input until delivery finishes. No explanatory modal or
winning-Sing replay is added. Only valid opponents' declarations play artwork;
valid Sing awards still wait until all hands are empty.

Verification: 669 tests across 124 files, formatting/lint and production
build/license checks pass. Twenty-seven browser scenarios across all three
formats and ten landscape sizes cover valid/lower/incorrect claims, No Sing,
optional configuration, ties, match wins, correct bots, negative scores and card
input recovery. Full and reduced motion were exercised. Server authority remains
part of #129; this implementation is the local authority and its UI adapter.

### Mobile Sing sizing

`SingDeclarationChoice` uses seven compact columns on phone landscape layouts,
with contained thumbnails, wrapping labels and minimum 44px touch targets. Larger
layouts retain the desktop panel and icon sizes. `singPlacement` applies a 0.78
scale to declaration scenes on boards narrower than 1024 CSS pixels before
positioning them beside their seat. This shared application layout covers every
family, both Three of a Kind values and the playground studies, without changing
scene timing or scoring.

### Final owner verification

On 2026-12-02 the owner reported verifying the complete #128 implementation on
macOS and iOS and approved the result. The local scope is complete; server-owned
broadcast, redaction and durable reconnect verification belong to #144 after the
closed #129 research. Native packaging #140 is closed. Earlier native-review
pending notes record historical validation state. #155 separately tracks the
background-tab playback bug. PR #154 closes #128 on merge into `develop`.

## Preview presentation slots (#156)

Public bonus, score, Sing illustration and live-flow previews accept optional
`PreviewLayoutProps` from the shared components entry point. `renderLayout` receives
React nodes for stage, controls, playback, information and optional catalog through
`PreviewSlots`. Without it, `PreviewLayout` supplies a standalone composition.
The host positions these nodes; preview state, revision keys, preload errors,
reduced motion, motion/audio cleanup and production gameplay stay with their
existing owners. Three of a Kind forwards its combination-value control into the
same modifier slot, preserving value-change disposal. No match application/domain
code or production board imports playground UI. Composed placement and leave-flow
cleanup are covered in `animationPlayground/ui/AnimationPlayground.test.tsx` alongside
the existing preview lifecycle regressions. See the playground README for the
supported-size and full-suite verification record.

## Reduced-motion placement playback — #150 (2026-12-02)

The approved direction is recorded in the [match design README](../../../docs/design/tavern-match/README.md#reduced-motion-match-direction--150-2026-12-02).
`MatchMotionLayer` routes reduced plays, deals and captures to
`ui/components/flow/reducedMatchPlayback.ts`. This UI adapter uses the existing
resolved frame and selected card deck, and owns its temporary decorative DOM
packet, GSAP context, reveal/placement timeline, resize listener and sound cleanup.
It never computes capture rules. Cards appear at their destinations; accumulated
capture packets jump to each resolved target at 700ms intervals, then disappear
after a 850ms reading interval. Deal reveals are 350ms apart; ordinary plays hold
750ms. Reduced-motion automatic turns/queued deals wait 800ms between transitions. Only short play/deal cues accompany these steps, and the owner stops audio
at completion or interruption. Reduced counting retains a static final-count
reading interval without a flight sound. Preference changes during a started
sequence settle the existing authoritative transition without replaying it.

The existing clean-table owner now holds its still artwork for one second before
releasing the points queue. Perfect-table artwork is held after the opening deal.
`MatchPointsLayer` holds the normal source badge for one second, removes it and
then credits its award once. Recipient motion and spatial flights remain exclusive
to normal motion. Sing owners already show full static artwork/text under reduced
motion and retain their existing reading intervals and cleanup.

Verification: placement/cascade/deal audio and cleanup tests, Strict Mode and live
preference-change regressions, score/celebration integration across all formats,
source previews and composed playground lifecycle coverage. The full automated
suite, lint, formatting and production build are recorded in the PR. Actual macOS
visual/audio review, physical iOS, other physical platforms, supported viewport
and theme visual checks remain unperformed for this revision. Earlier #140 owner
verification establishes preference detection, not visual acceptance of #150.

## Shared Settings and match artwork (#161)

`TavernMatch` resolves the player's Random/named cosmetic preference once per
mounted match, before rendering the board, and provides the concrete deck through
`DeckArtworkContext`. DOM faces/backs, 3D textures, reduced playback and preloads
all use that deck. Opening Settings, preference updates, rerenders, background
snapshots and resumed rendering retain it. A new match resolves again. The deck
never enters authoritative rules or state and never changes other players' choices.

The gear opens `SettingsDialog` through the Settings module's public entry point.
The native modal traps focus/dismissal; the board is inert and local action controls
are gated. Settings does not pause `useLocalMatch`, opponents or future authoritative
timers. Presentation continues behind the modal. Volume/mute and motion reuse their
existing owners, including cleanup during changes. Deck changes apply next match.
Credits/development navigation stays out of in-match Settings. Escape does not
propagate into the match Leave handler and closing restores the gear focus.

The composed TavernMatch tests cover preserved state/artwork, preference changes,
input recovery and next-match selection, alongside existing background and award
lifecycle regressions. Chromium exercised live Settings with normal/reduced motion,
mute and a changed named preference, preserving the dealt deck. Settings layout
checks covered all ten documented landscape sizes. Physical/native platforms,
Safari and Firefox remain untested.

## Critical artwork readiness (#171)

`TavernMatch` resolves the deck once, then mounts its local flow only after
`ArtworkGate` has decoded the selected 40 faces, back and table background.
This is shared by reduced-motion and no-WebGL rendering. There is no unbounded
Three texture prefetch alongside the DOM path. Shared card renderers reuse the
decoded image cache; optional effects and audio remain outside readiness.
Loading/failure offers truthful counts and Retry/Back; failed Leave/waiting art
uses opaque semantic surfaces. See the [delivery investigation](../../../docs/asset-delivery-171.md)
for verification and unresolved production requirements.
