# Cross-platform distribution investigation (#126)

Date: 2026-11-18. Status: research complete; Tauri-first experiment agreed;
packaging validation delegated to [#140](https://github.com/Donkijote/fall/issues/140).
Owner: [issue #126](https://github.com/Donkijote/fall/issues/126).
Coordinates with [authoritative backend #129](https://github.com/Donkijote/fall/issues/129)
and the existing [preview lifecycle #130](https://github.com/Donkijote/fall/issues/130).

The original #126 deliverable was a documentation-only investigation and setup
plan. The #140 configuration work below now adds the native host; the historical
research sections retain their original baseline. No native performance budgets
have been measured in this configuration pass. The owner agreed to close #126 as the research phase and
transfer the reproducible packaging spike to #140 without claiming it passed.
No artwork was generated or adopted, so
there are no mockups, background masters, or prompt manifests for this feature.

## Current validation ownership (2026-11-21)

The owner narrowed #140 to macOS and iOS, completing remaining macOS checks
before proceeding to iOS. Windows validation belongs to
[#147](https://github.com/Donkijote/fall/issues/147), Linux VirtualBox to
[#148](https://github.com/Donkijote/fall/issues/148), and Android to
[#149](https://github.com/Donkijote/fall/issues/149). The five-platform matrix
below remains useful context; those platform executions no longer block #140.
In-game reduced-motion presentation improvement belongs to
[#150](https://github.com/Donkijote/fall/issues/150).

The Apple spike decides whether to continue development on the measured reference
devices. Actual older/floor hardware, iPad/windowing, additional architectures,
clean-machine signing/notarization/store distribution and comprehensive
interruption coverage remain explicit production follow-ups. VoiceOver and
comprehensive keyboard-only usability are excluded by owner decision, not marked
as passed. External OS deep links and controllers are unsupported by this spike;
packaged local routes are tested separately. Broader web/PWA orientation
enforcement remains a follow-up; Android orientation is owned by #149.

## Packaging configuration review (#140, 2026-11-20)

The owner reports successful initial testing on macOS, iOS, Windows and Android.
Those results have not yet been captured as reproducible device/performance
measurements. The branch contains a Tauri 2 host; this pass aligns configuration
without claiming the entire packaging spike or store release is validated.

Decisions and implementation:

- Tauri owns the development server through `beforeDevCommand`; keep port 3000
  and stop a separately launched web server before `pnpm desktop` / `pnpm ios`.
- Desktop opens at 1280 × 720 logical pixels, centered, resizable and windowed,
  with work-area overflow prevention. Future display preferences remain deferred.
- Set iOS/iPadOS 17.0 and macOS 14.0 minimums. Align the generated Apple project,
  XcodeGen source, plist and Podfile; Xcode resolves release deployment to 17.0.
- Preserve the iOS hidden status bar. Declare portrait plus both landscape
  directions consistently in the phone/tablet plist and XcodeGen source, then
  restrict the active native controller to landscape outside Login. Login
  permits portrait and both landscape directions. Reapply on foreground without
  remounting screens. iPad requests full-screen operation for orientation locking;
  newer iPadOS windowing remains a device check.
- Keep version `0.2.0`; Tauri reads it from `package.json`. Cargo and Apple
  marketing versions agree. Apple build number starts at `1` and must increase
  for subsequent uploads. No tag, commit, push or deployment was created.
- Replace Rust author/repository/license placeholders with Donkijote, this
  repository, and the existing proprietary LICENSE. Add the Tauri frontend API
  for the native command and regenerate its shipped third-party notice.

Implementation ownership and the complete verification checklist are in
[`src-tauri/README.md`](../../../src-tauri/README.md). Browser and Android
orientation behavior are unchanged in this pass; web/PWA enforcement remains
pending. The native bridge uses Tauri's UI-thread webview callback and Tao's
controller setter, checked at runtime. Tauri is pinned to 2.12.7 and Cargo.lock
pins Tao to 0.37.3; upgrades must recheck this bridge.

Source verification on the local Apple Silicon Mac: Node 26.12.1, pnpm 12.15.0,
Rust/Cargo 1.100.0, Xcode 27.2, iOS SDK 27.2. Focused orientation/router tests
passed (21 tests); production web build and shipped-notice check passed; macOS
and arm64 iOS `cargo check --locked --offline` passed; the macOS host linked
successfully with `MACOSX_DEPLOYMENT_TARGET=14.0 cargo build --locked --offline`; the Objective-C++ bridge
passed iOS 17 syntax checking; plist lint and Xcode release deployment setting
inspection passed. The build retains the existing large-chunk warnings and three
notice entries without root notice files. No new exception was added.

Physical rotation, keyboard/safe areas, suspend/resume/audio, installed standalone
packages, performance measurements, Windows DPI sizing, Linux work areas,
production signing, CSP policy and release distribution remain unverified in
this pass. The broad acceptance checkboxes in #140 remain incomplete. These are
pending checks, not a finding that the owner's existing packages failed.

## macOS title-bar follow-up (#140)

After the configuration alignment commit, the owner requested that the macOS
header blend into the screen artwork, keeping native rounded corners, traffic
lights and window dragging while hiding the title. Use Tauri's overlay title bar
with native decorations retained; reserve a transparent 2.5rem drag strip above
page controls using the existing safe-area system. A macOS-only native flag
enables the strip before the first React layout. At this stage,
Browser/iOS/Windows/Linux did not receive that strip; Windows later adopted the
separate right-side caption arrangement documented under #147 below.
The owner confirmed the blended header appearance and
requested more traffic-light padding, using Chrome on macOS as the closer
reference. After an inspector screenshot showed the buttons above center and too close
to the left edge, increase the native inset to `{ x: 20, y: 22 }`. Reserve a 40px strip
with an 88px button exclusion. The revised spacing and native drag hit testing
need a restart and runtime check; implementation details are in the native host
README.

## iOS landscape safe-area follow-up (#140)

The owner reported a displaced Hall header and edge-hugging profile, resource,
and footer actions after entering landscape. Keep the merged #137 landscape
layout and its gutters authoritative. The physical iPhone investigation found
that the Tauri window itself could retain portrait safe insets after native
rotation; reading only CSS `env()` or the main native window was insufficient.

The iOS host now publishes a UIKit safe rectangle converted to web-view
coordinates. For the observed phone mismatch (landscape scene/window geometry
with portrait top inset and no side insets), a transparent, non-interactive,
non-key reference window in the same scene supplies fresh system insets. Layout
callbacks update them and document reloads republish them. Browser `env()` remains
the fallback. Hall layout and full-bleed artwork are preserved; the legacy bottom
navigation also consumes the shared insets.

On 2026-11-20 the physical iPhone's 874 × 402 viewport reported native landscape
insets top/left/bottom/right 0/62/20/62. Inspection of the running Hall confirmed
header padding top 4px and sides 68px, plus footer sides 68px and bottom 22px.
The owner confirmed the current appearance.
An iOS 27.0 simulator harness also reproduced stale native portrait insets and
verified both landscapes, document replacement, portrait return, and an
already-inset web view. Physical visual/touch sign-off across both directions,
Login keyboard behavior and lifecycle checks remain pending. Native host
documentation owns the implementation and verification details.

## Remaining Apple checks (2026-11-21)

After the scope split, the production web build and shipped-notice check passed
again, along with 42 focused native-orientation/router/motion-deadline/fallback
and audio lifecycle tests. `pnpm exec wrangler deploy --dry-run --outdir
/tmp/fall-macos-validation/final-cloudflare-dry-run` passed against that output.
This is packaging validation, not a new deployed Cloudflare preview probe; the
latest local source has not been pushed. Normal output excludes the opt-in
fixture. Native calls remain in platform adapters; domain/application rules did
not acquire Tauri dependencies. Proprietary metadata and third-party notices
remain intact.

### Additional macOS checks

A local document-start probe disabled all WebGL context creation in the optimized
standalone Mac app. The owner dealt and tried card plays and reported no frozen
deal, missing cards or stuck turn. This verifies graceful non-3D fallback on the
reference Mac, not visual equivalence with the rendered effects.

A separate probe used `WEBGL_lose_context` on the live card-flight canvas, then
requested restoration after one second. Native reports recorded loss/restoration
and an enabled local hand afterward, with no reported runtime error. The owner
observed sound but cards appearing directly in their dealt positions, rather than
a preserved deal animation. This is degraded recovery evidence; seamless visual
recovery is not marked passed. The owner confirmed that later plays/captures, turns and audio behaved normally.
A context interruption may settle the current deal without its normal animation;
it did not permanently disable subsequent animations. The owner then hid the
same app for approximately three minutes (not the requested five), returned and
played, then put the Mac to sleep for approximately 30 seconds and played again.
Both returns retained match continuity, animation and audio without freezing or
missing/duplicated playback. These durations are owner estimates; native power
logs corroborated software sleep with intervening dark wakes. This is not a
five-minute timed suspension pass or a guarantee across every interruption.
An
earlier injection hit the decorative atmosphere canvas and is not counted as
card-renderer recovery. Diagnostic scripts/results stay local under the existing
exclusions; no production global test API was added.

## macOS validation pass (#140, 2026-11-21)

**Continue developing with Tauri on macOS.** The standalone arm64 build, packaged
routes, offline assets and representative live renderer passed the checks below.
This is a positive development decision on one reference Mac. Owner-reported
interaction checks and scope decisions are recorded below; remaining native
resilience and release checks are separate.
iOS validation was initially deferred; the later physical-device pass is recorded below.

The reference host was an Apple M4 Pro MacBook Pro with 24GB RAM, macOS 27.2.1,
WebKit 22625.2.8.11.9 and Xcode 27.2. The native deployment floor is macOS 14;
macOS 14 runtime and Intel hardware were not tested. The completed soak used a
3440×1440 external display at 100Hz, a 1280×720 CSS-pixel viewport and DPR 1.
Earlier Retina samples used different display conditions. Results are specific
to these environments and must be measured again on other machines.

- The optimized standalone `.app` loaded without a development server. Login,
  Rules, Credits and the local-match path loaded and survived document reloads
  without reported errors. These are route/asset checks, not registered external
  deep links or a complete match playthrough.
- Thirty launches of the final bundled-font app reached the Hall shell, fonts
  and images in 412ms median / 422ms p95; thirty same-process document reloads
  measured 62ms median / 79ms p95. OS caches were retained. These markers do not
  measure completed onboarding, first playable match, or warm app reactivation.
- The 20m00.8s foreground soak completed 384 post-warmup captures through the
  existing GSAP/Three.js/Quarks renderer, with no reported runtime errors or
  visibility interruptions. All thermal reports were nominal. Every effect’s
  first 30 post-warmup repetitions measured 10ms median / 11ms p95, maxima
  13–14ms, and no intervals above 33.3ms. Across the entire soak there was one
  37ms cascade interval; the initial ice warmup separately had an 87ms interval.
  Real WebGL draws, expected audio cue sequences and a running audio context
  were observed; these do not prove GPU execution time or audible alignment.
- Approximate one-second sampling saved 1,133 paired native-host/WebContent RSS
  observations: median 321.7MiB, p95 337.6MiB, peak 337.9MiB, final 325.5MiB.
  Shared GPU/network services and peak GPU memory are excluded. This is a local
  baseline, not a memory budget or proof that the app has no leaks.
- A fresh WebKit store with HTTP/HTTPS blocked loaded both font families and
  Hall artwork without errors. The initial test exposed the remote Google
  Fonts dependency; Cinzel and Spline Sans are now bundled with pinned sources
  and their existing OFL notices.
- The app was about 21.56MiB installed; its unsigned headless DMG was 14.61MiB.
  The normal DMG build’s Finder styling timed out (`-1712`); the generated
  `bundle_dmg.sh --skip-jenkins` workaround produced an integrity-checked image.
  Ad-hoc signing does not satisfy Gatekeeper distribution requirements.
- Focused audio/motion/local-match tests (61), credits tests (7), the production
  build/notice check and Cloudflare deploy dry-run passed. Normal production
  output excludes the diagnostic route and fixture.

An earlier soak was interrupted by screen lock at 18m27s. Later hidden-window
attempts could not start rendering. Those attempts were retained locally as
interruptions rather than counted as passes. The fixture now waits for initial
visibility before starting its clock and aborts if the document becomes hidden.
The successful run kept the test window visible and the Mac unlocked throughout.

### Owner verification and scope decisions (2026-11-21)

The owner manually verified the following on macOS. These are owner-reported
results, separate from the automated rendering measurements:

- Existing keyboard navigation, visible focus, Escape dismissing dialogs,
  window dragging/resizing, traffic lights and themes work.
- Enlarged text is readable. The reduced-motion preference is respected and
  the UI/HUD behavior is acceptable. The in-game reduced-motion presentation
  needs design/animation improvement in a separate follow-up; respecting the
  preference does not mean its current game presentation is approved.
- Audio was audible and played appropriately during the rendering run. Switching
  speaker/output devices, disconnecting a device, mute and volume work.
- Minimizing/hiding and switching away work, and the owner reports lifecycle
  behavior is otherwise okay. Specific controlled sleep/wake, forced process
  termination and timed background trials were not separately documented.

VoiceOver support/testing and comprehensive keyboard-only usability are not
planned for this packaging scope by the owner's decision. Existing keyboard
behavior is retained; these exclusions are scope decisions, not passing
accessibility tests or a claim of full accessibility compliance. Do not spend
implementation time expanding those areas for #140.

Actual WebGL context-loss recovery, GPU memory and low-tier hardware remain
unverified. Source inspection identified visibility handling in motion/audio as
an area for future controlled lifecycle testing; the owner reports no observed
issue in ordinary background use. Authoritative reconnect, auth and session
continuity remain blocked by #129. Signing/notarization, a tested CSP and
clean-machine distribution remain release work. This macOS sign-off does not
substitute for the deferred iOS/device checks.

Additional optimized normal-package measurements used 30 fresh processes with
OS/WebKit caches retained. Time from process request to the first actionable
match state was recorded separately for the randomized dealer paths: 12 runs
reached an enabled opening-deal control (median 1,613.5ms; p95/max 1,645ms), while
18 runs reached a playable three-card hand after the simulated opponent's lobby
and deal (median 5,371ms; p95/max 5,789ms). All documents were visible by the first polling observation within
69ms of document navigation and had no reported runtime errors. This visibility
observation is not a paint timestamp. These are separate
small samples, not 30 repetitions of each path; the measurement excludes human
input delay and does not measure onboarding. The earlier Hall p95 remains below
the proposed three-second desktop Hall budget. There is no approved match-entry
budget; the simulated lobby/deal intentionally contributes to the longer path.

A controlled SIGKILL of the isolated test host followed by relaunch reached an
actionable match again. Existing preferences and user-presence markers matched
before/after; no synthetic storage was written. The local match is in-memory and
restarts after process loss by design; this does not verify authoritative match
restoration. The freshly rebuilt normal macOS `.app` passed its production
build/notice checks. Shared GPU/network memory remains excluded from the earlier
RSS figures; full-GPU attribution and older hardware remain release coverage.

The first-use ice stall remains a named performance limitation: the existing
warmup compiles the base card/shadow path, while ice introduces additional effect
materials. That source review suggests a targeted ice/effect prewarm experiment,
but does not establish the cause of the measured stall. Profile shader compilation,
texture upload and effect allocation separately before changing prewarm behavior;
do not hide the stall inside the steady-state frame-budget result. The original
post-warmup samples pass the proposed scheduling budget, while the initial ice
frame exceeds it. No speculative renderer change was made for this spike.

### Additional physical iOS checks

The same physical iPhone received an optimized diagnostic upgrade with existing
development signing; app data was preserved. With all WebGL context creation
blocked, the owner confirmed cards, touch/turns and audio remained usable, with
cards appearing in their final positions and the usual audio sequence continuing.
This is the intended non-3D fallback, not an animation pass.

Targeted one-second context loss on the live card canvas recorded loss at
16,335ms, restoration at 17,343ms and an enabled three-card local hand at 21,089ms
from document navigation. The time before injection included owner input and is
not startup timing. The owner saw the interrupted table deal settle directly,
then normal animated hand dealing and subsequent plays, with correct continued
gameplay. There were no reported runtime errors. Seamless replay of the interrupted
deal is not claimed.

The longer background check exposed an audio failure: after approximately three
minutes backgrounded, local play and visuals continued but all sound was lost.
Connecting Bluetooth headphones, changing volume, disconnecting and returning to
speakers did not restore it; silence began before the output change. This was a reproduced iOS lifecycle defect. Earlier 30-second
background/lock checks did not expose it; the fix and verified standalone retests
below supersede this failure without removing it from the evidence history.

A second normal-renderer diagnostic run reproduced silence after about 60
seconds backgrounded. Telemetry showed WebKit `ctx.state = interrupted`, a
non-advancing audio clock, Howler `state = suspending`, and a later play request
setting `_resumeAfterSuspend` without recovering. Mute and master gain were not
responsible. The source now resumes both suspended and interrupted contexts,
retries from foreground and real gestures, and stops active sounds while hidden.
It uses the public AudioContext resume operation rather than replacing the
shared context or replaying game actions. Fifty-nine focused audio/hook/motion/
orientation/router tests, changed-source lint and the updated macOS package
build passed. The candidate iOS build also compiled/exported. An initial retest was inconclusive because a resumed iOS dev session replaced
the diagnostic installation. After the owner stopped that native dev session,
the preserved standalone candidate was reinstalled and its native telemetry
verified. The owner confirmed audible recovery after the 60-second background
case (native visibility reports measured 74.0 seconds), then after another
approximately three-minute background, lock/unlock, earphones, speaker return
and a brief Siri/system audio interruption. No duplicated playback or remaining
audio failure was reported. The longer manual duration is an owner estimate;
other recorded hidden intervals were 48.9 and 118.3 seconds, not a controlled
five-minute suspension trial. Recovery telemetry showed both context and Howler
running again and an advancing audio clock. A phone-call-specific scenario was
not separately identified. Keep extended suspension and broader interruption/
device coverage as release follow-ups. These measurements preceded publication of the validation follow-up.

A fresh all-process Activity Monitor recording succeeded with the physical device
connected. An additional 20-second recording during the real match yielded 21
host/WebContent observations. WebContent RSS peaked at **333.1MiB** (median
315.9MiB), while its separately reported physical footprint peaked at
**542.1MiB** (median 519.7MiB). Host RSS peaked at **67.9MiB**. These are different
OS memory metrics: do not add footprint to RSS or treat this short recording as a
20-minute memory soak, a leak-free guarantee, or total app/GPU memory. GPU/network
service processes were visible, but their responsibility field was launchd and
reliable per-app GPU allocation attribution was not established. Earlier failed
profiler attempts remain historical evidence; renderer RSS is no longer wholly
unmeasured. Set a memory budget and validate older hardware before release.

A later all-process Time Profiler recording captured the shared five-effect
workload and **5,966 WebContent CPU samples**. The renderer PID was present in
the trace; this overcomes the earlier attach-by-PID limitation. Most exported
frames remain raw/JIT addresses, so no precise stall attribution is claimed.
The cached diagnostic run completed one warmup plus one measured repetition of
every effect with running audio contexts, no reported runtime errors, and warmup
maximum intervals 22/23/17/18/18ms (plain/ice/heat/flame/cascade). This profiled,
small, cached run is not a replacement frame-budget sample and does not negate
the original 121ms first-use ice stall. Next profiling step: obtain matching OS
symbols and correlate first-effect shader/texture/allocation work in a controlled
cold/warm comparison before changing prewarming.

Startup-harness failures are retained separately: the first six actionable-match
launches succeeded, then CoreDevice could not determine the next launched PID.
No contemporaneous Fall crash or jetsam report was present. A retry was rejected
because native report filenames reused earlier rows. The corrected local runner
uses a unique run token, verifies the report PID against the launch result and
waits two seconds between relaunches. Do not mix rejected/stale rows into timing
statistics or silently count a CoreDevice launch failure as a pass.

An earlier debugger-inspection session also produced a diagnostic-host crash:
a cyclic inspection payload reached the local recorder's JSON serializer and
exhausted its stack. This was a harness defect; current audio telemetry contains
only primitive snapshots. The recorder is absent from the normal package. Keep
that raw crash report local alongside the failed inspection history.

The accepted, corrected startup run completed **30 paced fresh processes** with
no reported runtime errors. Native-constructor-to-first-actionable-state timing
was kept separate for randomized dealer paths: 13 runs reached an enabled
opening-deal control (median/p95 **1,534/1,574ms**); 17 reached a playable local
hand after the opponent's lobby/deal (median/p95 **5,286/5,340ms**). Launches were
spaced by two seconds; that delay is outside the measured clock. These are not
30 repetitions of each path, full OS-launch/dyld timing, or human-input-response
measurements. Caches were retained; no match-entry budget is approved.

An isolated SIGKILL followed by fresh launch reached an actionable match again,
with existing preferences and user-presence markers unchanged. In-memory local
matches restart; authoritative restoration remains blocked by #129. The normal
optimized developer-signed package was then installed/launched, with the native
probe absent from its binary and the opt-in fixture absent from normal frontend
output. No app data was erased. The owner confirmed the normal app honors reduced motion: audible playback
continues while cards settle directly without animation. UI/HUD preference behavior
and a short local match remained usable; visual polish remains #150. Normal
animations require restoring Motion to System.

### Scoped Apple decision and release follow-ups

Continue development with **Tauri 2 on the measured macOS and iPhone reference
devices**. The sustained renderer, packaged/offline routes, scoped input/layout,
audio and lifecycle evidence support this decision. The longer iOS audio failure
was reproduced and corrected in the shared Web Audio adapter; it did not require
a different native shell. No Capacitor/Electron fallback experiment is justified
by the observed results. This is a development decision, not a universal device,
minimum-OS or public-store release sign-off.

Before production distribution:

- Profile the original first-use ice stall with matching symbols and controlled
  cold/warm conditions; compare effect prewarming without hiding the startup cost.
  Establish first-playable-match and memory budgets on lower hardware. Attribute
  GPU allocations separately from host/WebContent RSS and physical footprint.
- Cover actual macOS 14/iOS 17 and older hardware, iPad/windowing and any additional
  claimed Mac architecture. Run controlled five-minute/extended suspension,
  incoming-call-specific and additional audio-route interruption cases; investigate
  the retained CoreDevice rapid-relaunch failure without assuming an app crash.
- Configure protected Apple release CI/signing, macOS Developer ID/hardened runtime,
  notarization/stapling and clean-machine Gatekeeper/install/upgrade checks. Finish
  iOS store provisioning/TestFlight/App Store requirements and increment upload
  build numbers. Paid enrollment and public release are outside this spike.
- Replace the current null CSP with a tested production policy and review native
  capabilities/entitlements. Coordinate PKCE/secure session storage and authoritative
  reconnect/revisions/rewards with #129; local simulation is not backend evidence.
- Run the current source through the opted-in Cloudflare preview/deep-link probe
  after publishing the branch with the `autodeploy` label. Local web/native builds, focused tests, notice
  checks and deployment dry-run passed; the live current-source preview must pass its deep-link probe before
  completing that acceptance check. Preserve browser/PWA orientation enforcement as a separate
  follow-up. Windows/Linux/Android execution and reduced-motion polish remain
  #147/#148/#149 and #150 respectively.

### Repeat fault and lifecycle checks

Use an isolated copy of the normal optimized `.app` and the same local native
probe described below. In a document-start diagnostic script, override canvas
`getContext` to return `null` for WebGL to test unavailable graphics. Separately,
observe the canvas inside `[data-card-flights]`, obtain `WEBGL_lose_context`,
request loss during a live deal, and request restoration after one second.
Record native `webglcontextlost`/`webglcontextrestored` events, subsequent enabled
local cards, later visible animations and actual audible output. Do not count a
loss on the atmosphere canvas as a live-card test or aggregate draw calls as proof
that a particular canvas recovered. Do not replay moves/cues through a test-only
game API. The owner supplies actual clicks when native UI automation is unavailable.

For first-actionable-match timing, launch the normal package at the existing
local-match route and observe the first visible enabled opening-deal button or
local playable hand after the simulated opponent's deal. Report these separate
paths and exclude human waiting time; this is not completed onboarding or a human
input-response measurement. Retain process-request and document timestamps,
visibility, errors and cache conditions. To test forced termination, kill only
the isolated test host with SIGKILL and relaunch; compare existing preferences
without writing synthetic data. Local simulation is in-memory and starts a new
match after process loss; authoritative restoration remains blocked by #129.

Manually hide/return and sleep/wake during a normal match, recording the actual
or estimated durations, state and audio/animation behavior. Never count background
or sleep time as active-rendering soak time. Restore a non-instrumented normal
app after diagnostics; keep all scripts and raw reports local.

### Repeat the macOS measurements

The reusable fixture is versioned; machine-specific diagnostic scripts, JSON,
logs, traces and generated apps are local only. On this checkout, optional tools
live in `scripts/tauri-validation/`, and the dated JSON report remains under
`docs/design/platform-distribution/`; both are excluded through `.git/info/exclude`.
They are not included in a fresh clone. Preserve useful raw evidence outside the
checkout in a durable local directory; `/tmp` is temporary. Never commit device
serials, hardware UUIDs or raw profiler metadata.

On another machine, use the following protocol to recreate the local harness or
use equivalent native profiling tools:

1. Record the source revision and local changes, build/tool versions, hardware,
   OS/WebKit, display refresh rate, viewport and DPR. Build a normal optimized
   app with `pnpm exec tauri build --bundles app` and preserve a separate copy.
2. Build a diagnostic copy with `VITE_PACKAGING_SPIKE=1 pnpm exec tauri build
   --bundles app`. Open `/packaging-spike?runs=30&soak=1200` in that app, then
   restore the normal generated app before measuring. Never distribute the
   diagnostic build. Do not start another development server.
3. For the local probe, compile an Objective-C++ dylib linked with AppKit/WebKit.
   Intercept `WKWebView` initialization to install a document-start `WKUserScript`
   and a script message handler. Set the initial history path before React
   starts, count actual WebGL draw calls, collect JS errors and listen for
   `fall:packaging` events. The fixture reports `started`, per-capture frame
   intervals/cues/duration, warmup status, `complete`, or interruption/error.
   Write JSONL with native timestamps, process IDs, window occlusion and thermal
   state. This injection is diagnostic-only and does not test hardened signing.
4. Launch the copied app executable with `DYLD_INSERT_LIBRARIES` pointing to
   that local probe. Sample native-host and attributed WebContent RSS/CPU about
   once per second and save partial evidence on failure. WebContent attribution
   in the local harness uses WebKit diagnostic SPI; recheck it after OS upgrades
   or use a native profiler. Keep the window unoccluded and the Mac unlocked.
   Use a scoped `caffeinate -di` assertion to prevent idle sleep during the run.
5. Exclude one warmup per case; summarize the first 30 repetitions of plain Fall,
   ice, heat, flame and cascade, then retain all later captures for the soak.
   Report median/p95/max intervals, counts above 33.3ms, errors, visibility,
   thermal state, RSS scope and outliers. Do not count hidden/locked time as
   active rendering or infer audible output from scheduled cue calls.
6. For startup, run 30 fresh processes and 30 same-process reloads, recording
   readiness only after the Hall header, fonts, decoded images and a frame.
   Distinguish retained OS caches from true cold launches. For offline assets,
   use a nonpersistent WebKit store with an HTTP/HTTPS-blocking content rule;
   leave system networking alone. A timer-only resource check is not a visible
   startup measurement.

With the optional local tools present, the foreground soak command is:

```sh
xcrun clang++ -dynamiclib -fobjc-arc -framework AppKit -framework WebKit \
  scripts/tauri-validation/macos-probe.mm -o /tmp/fall-probe.dylib
caffeinate -di python3 scripts/tauri-validation/run-macos.py \
  /path/to/diagnostic.app /path/to/local-results \
  --probe /tmp/fall-probe.dylib --mode fixture --count 30 --soak 1200 \
  --startup-timeout 240
```

The runner’s local README covers launch/reload/offline modes and summarization.
For a new machine, retain a separate report with that environment’s results;
update this decision only when the new evidence changes it.

## iOS validation pass (#140, 2026-11-21)

**Continue developing with Tauri on iOS on the tested reference device.** The
optimized standalone build, representative renderer, packaged assets and
owner-verified orientation/audio behavior passed. This is not App Store readiness
or validation of every device capable of running the iOS 17 minimum.

The physical device was an iPhone 17 Pro (iPhone18,1), iOS 27.2.1 (24B156),
WebKit 8625.2.8.10.7, connected by cable to the Mac. Xcode/SDK 27.2 built an arm64
release configuration, exported with existing development signing using
`pnpm exec tauri ios build --ci --export-method debugging`. The 874×402 landscape
viewport had DPR 3; the live capture canvas was capped at DPR 2 (1748×804 pixels).
The screen advertises up to 120Hz; measured capture scheduling was approximately
60Hz. Low Power Mode was off. Measurements use `f5a6357` plus the local optional
tap-to-start fixture change; native probe code and reports remain local only.

- The 20m01.0s workload completed **383 post-warmup captures**, all with real
  WebGL draws, expected cue sequences, running audio contexts and no reported
  runtime errors. All 391 native thermal reports were nominal. Across 66,427
  post-warmup frame intervals, median/p95 were **17/17ms**, maximum **30ms**,
  and none exceeded 33.3ms. Every effect passed its first 30 repetitions at
  17ms p95. The initial ice warmup separately contained a **121ms** interval;
  first-use rendering deserves further profiling/tuning.
- All capture reports had a visible document. UIKit reported 380 captures as
  foreground-active and three as foreground-inactive during the audio checks;
  two of those were in the first 30-per-effect sample. No background capture
  reports or document-visibility interruptions occurred. Treat this as a
  continuous rendering run with brief system-interaction conditions, not proof
  that no system overlay appeared throughout the test.
- Thirty fresh processes reached the Hall shell/fonts/images in **220ms median /
  228ms p95 from the native probe constructor**, or 105/109ms from document
  navigation. Thirty same-process document reloads measured **61.5/68ms**.
  The constructor marker excludes OS launch/dispatch and earlier dyld work;
  USB command/file-copy time is not counted. OS caches were retained. These are
  not true cold launches, full OS-to-input latency, completed onboarding or
  first-playable-match measurements.
- Login, Rules, Credits and the local-match route loaded and survived document
  reloads without reported errors. A nonpersistent WebKit store with HTTP/HTTPS
  blocked loaded the Hall, both bundled font families and artwork without
  errors (132ms document readiness). These are packaged path/resource tests,
  not registered OS deep links or authoritative reconnect tests.
- The 391 event-driven native-host RSS samples peaked at **67.0MiB**. This
  excludes WebContent, GPU and networking processes and is not total app
  footprint. Activity Monitor recordings timed out waiting for the device;
  Time Profiler/VM Tracker could not select the reported WebContent PID.
  Renderer/GPU memory and full native-renderer profiling remain unmeasured.
- The normal exported app bundle was **17,084,073 bytes** and the developer-signed
  IPA **14,219,024 bytes**. These are exported artifact sizes, not the device’s
  filesystem allocation or an App Store-thinned download size.
- The diagnostic probe was linked through temporary Xcode linker settings.
  Those settings were restored, and the normal package was rebuilt, installed
  and launched after measurements. Its native binary excludes the probe; normal
  production output excludes the capture fixture. Read-only inspection of the
  restored app confirmed `tauri://localhost`, loaded fonts and CSS safe insets
  top/left/bottom/right **0/62/20/62**, despite stale native-window portrait insets.

Owner-reported physical-device checks:

- Portrait Login with the keyboard open, leaving Login into landscape, both
  landscape directions, returning to Login and safe-area/control placement work.
- Speaker audio is audible and aligned with the effects. Initial silence was
  traced to iPhone Silent Mode; the owner confirmed correct output after
  disabling it. Do not count that device setting as a Tauri audio failure.
- In the restored normal standalone app, the owner completed a short local
  match, touch controls, menus/settings including mute/volume, approximately
  30 seconds in the background, and lock/unlock followed by return. Match state,
  animations and audio remained correct, without freezing or duplicated playback.
  This is owner-reported manual evidence, separate from the scripted soak.

Actual WebGL context loss, reduced-motion presentation on this phone, long
background/process-termination resilience, output-device changes, GPU/renderer
memory, older/iOS 17 hardware, iPad windowing and production signing/store
validation remain separate. VoiceOver and comprehensive keyboard-only coverage
remain excluded from this packaging scope by owner decision. In-game
reduced-motion design improvement is a separate follow-up. Backend-dependent
auth/session/reconnect acceptance remains blocked by #129.

### Repeat the iOS measurements

The shared fixture supports `?runs=30&soak=1200&manual=1`. The optional manual
flag waits for a real pointer release before beginning, so iOS audio can unlock
from touch; the workload clock still waits for visibility and aborts on document
visibility loss. Record the actual audio output and Silent Mode state, rather
than treating a running Web Audio context as proof of audible playback.

Keep optional local tools under `scripts/tauri-validation/ios/` and per-device
JSON reports excluded through `.git/info/exclude`; these are not in a fresh clone.
Use unique native report names for each run/launch and verify each row's PID
against the launch result before accepting readiness. The local recorder appends
to existing files; reused names can return stale rows. Validate/clone diagnostic
payloads through JSON serialization in JavaScript before posting to WKWebView so
cyclic inspection objects never reach the native JSON writer.

Raw evidence for this pass is under `/tmp/fall-ios-validation` and should be
preserved to a durable local location if needed. Do not commit UDIDs, serials,
provisioning profiles or unfiltered profiler data. Other machines/devices require
fresh measurements; the figures above are a dated reference only.

Use the macOS probe protocol above with a UIKit recorder: embed the document-start
JS in an Objective-C++ object compiled for `arm64-apple-ios17.0`, install the
WKWebView script/message handler, and record thermal state, app/scene visibility,
WebContent attribution and explicitly scoped host RSS. A constructor uptime marker
can measure native-initialization-to-readiness; label its missing OS/dyld portion.
For a local diagnostic build, temporarily add the object to Xcode `OTHER_LDFLAGS`,
build with `VITE_PACKAGING_SPIKE=1`, preserve the exported package, then restore
the project settings and build the normal app. Use `try/finally` restoration and
verify the normal binary does not contain the probe. Do not commit the linker
setting or ship the instrumented package.

Install/launch the copied diagnostic package with `xcrun devicectl`, supplying
`FALL_VALIDATION_CONFIG` and a unique report filename through launch environment
variables. The probe writes JSONL into the app’s temporary directory; copy it
using the app-data-container file service. Run captures on the physical device
with an initial touch and keep it visible/unlocked. Run launch/reload/offline and
route checks separately, retain failed/partial results, and restore the normal
package afterward. Restore by installing the normal app over the diagnostic
build; do not uninstall or clear the owner’s app data. See the optional local
runner README for concrete commands on this checkout.

## Windows validation in progress (#147, 2026-12-07)

This Windows pass covers packaging, owner-verified interactions and measured
rendering on one high-end desktop; broader Windows validation and release
certification remain open. The initial packaging baseline was `8286b5c` on
`develop`; automated diagnostics use `707c0bb` with a temporary local probe.
Draft PR: [#178](https://github.com/Donkijote/fall/pull/178).
The installed release host uses `http://tauri.localhost/`. The port-3000 server
was preserved throughout; the diagnostic build restricts external resources
inside WebView2 rather than changing system networking.

### Environment and reproducible setup

| Component                 | Observed version / condition                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| OS                        | Windows 11 Pro, 10.0.26300, x86_64                                                               |
| GPU                       | NVIDIA GeForce RTX 5070, driver 32.0.16.1742, driver date 2026-09-30                             |
| Display                   | 3440 × 1440 at 180 Hz; native scale 1.0 / 100%, WebView DPR 1; additional DPI/work areas pending |
| Rust / Cargo              | 1.100.0, x86_64-pc-windows-msvc; installed through the `stable` alias during this pass           |
| Visual Studio             | Community and Build Tools 2026, 18.12.12412.261                                                  |
| MSVC / Windows SDK        | MSVC tools 14.52.37025; SDK include directory 10.0.26100.0                                       |
| WebView2                  | 158.0.4370.61, already installed                                                                 |
| Node / pnpm               | 26.12.1 / 12.23.0                                                                                |
| Tauri host / CLI / JS API | 2.12.7 / 2.12.6 / 2.12.5; retain Cargo.lock and pnpm-lock.yaml                                   |
| Bundlers                  | NSIS 3.13, nsis-tauri-utils 0.5.3; WiX 3.14.1 downloaded by Tauri                                |

For another Windows machine, install the MSVC C++ desktop workload and Windows
SDK, WebView2, Node/pnpm versions above, and Rust's MSVC target. Record versions
again rather than treating an evergreen runtime or the Rust `stable` alias as a
pin. To reproduce the tested compiler explicitly:

```powershell
rustup toolchain install 1.100.0 --profile minimal --target x86_64-pc-windows-msvc
$env:RUSTUP_TOOLCHAIN = '1.100.0-x86_64-pc-windows-msvc'
pnpm install --frozen-lockfile
pnpm exec tauri info
rustc -Vv
cargo -V
pnpm exec tauri build --bundles nsis
```

The explicit-version Rust installation command is a retest instruction; this
pass used the existing stable installation reporting that exact compiler.
See Tauri's [Windows prerequisites](https://v2.tauri.app/start/prerequisites/#windows)
and [installer guide](https://v2.tauri.app/distribute/windows-installer/).
Do not upgrade the tested host dependencies as part of setup.

### Observed results and failures

- The first `pnpm exec tauri build --bundles nsis,msi` failed before native
  compilation because `core.autocrlf=true` converted pnpm-lock.yaml to CRLF.
  The software-notice fingerprint hashed raw checkout bytes, so it reported
  stale notices despite identical dependency membership. The generator now
  fingerprints LF-normalized text. Its regression test checks LF/CRLF
  equivalence and detection of a dependency-version change. All four notice
  tests, focused formatting/lint and a subsequent `pnpm build` passed. The
  checked-in software notices and third-party notices remain unchanged.
- The broader `pnpm exec vp check` reported formatting failures in 625 files
  on this checkout. Only the changed notice scripts and report were formatted;
  no repository-wide rewrite was performed. The focused script lint/format
  checks and TypeScript production build passed. Full `vp check` is not a pass.
- The retried combined build compiled the optimized native host (2m01s for
  that native compilation) and produced the NSIS installer, then failed at MSI:
  `optional pre-release identifier in app version must be numeric-only and
  cannot be greater than 65535 for msi target`. The marketing version is
  `0.5.0-snapshot`. This is a package-version constraint, not a launch failure.
  Use the NSIS-only command above for this snapshot; define and test the MSI
  numeric-version mapping before enabling MSI in a release pipeline.
- The initially installed `The Fall_0.5.0-snapshot_x64-setup.exe` is 34,920,078 bytes; SHA-256
  `38432ffd202e69a5b5cc5646f10497f283cb58d7e3b76c433e0ff2dcd4ae6981`.
  The installed executable is 41,587,712 bytes and is unsigned. NSIS `/S`
  installation returned 0 and registered version `0.5.0-snapshot` with a
  per-user installation and uninstaller under `%LOCALAPPDATA%\The Fall`.
- A separate `pnpm exec tauri build --bundles nsis` completed with exit 0
  (31.77s native rebuild). That pre-diagnostic installer is 34,920,392 bytes; SHA-256
  `9998d39d6655ae75aeba2a419e2ba8272b0e052de042b542246ea424c9ed0719`.
  The earlier installed package remains the runtime-test subject; the second
  artifact has not been installed over it. Installer bytes need not be identical
  between builds; no byte-reproducibility claim is made.
- The installed executable launched into the Hall with local artwork and
  fonts visible. A fresh diagnostic user-data directory was used to avoid
  editing the owner's existing profile. UI inspection verified username input,
  local profile saving, opening Tavern, choosing Duel, and reaching the opening
  deal selector with the table artwork. This demonstrates lazy match-route
  loading, not measured first-playable timing or an exhaustive asset check.
- Native title bar, minimize/maximize/close controls and the landscape client
  surface were visible. The owner subsequently verified minimizing and returning
  to a maximized window as described below. The agent later verified native
  close and normal relaunch with the local profile retained. Free resizing,
  alternate DPI/work areas and keyboard focus-return checks remain open.
- A later normal optimized rebuild passed (34.92s native rebuild). A normal
  frontend build passed the notice check and contained no `packaging-spike`,
  `Preparing capture fixture`, or `Capture measurements complete` strings.
  No instrumented fixture package was installed or distributed in this pass.

### Startup, reload and offline resources (2026-12-07)

Thirty fresh native processes and thirty same-process Hall reloads passed the
readiness marker: Hall heading present, Cinzel and Spline Sans loaded, document
images decoded, then two animation frames. No failed document images or uncaught
JavaScript errors were recorded in those launch samples.

| Readiness timing                                               | Samples | Median  | p95     | Maximum |
| -------------------------------------------------------------- | ------- | ------- | ------- | ------- |
| Process launch request to Hall marker received by native probe | 30      | 1,406ms | 1,573ms | 1,674ms |
| Native probe initialization to Hall marker                     | 30      | 1,214ms | 1,343ms | 1,384ms |
| Reload document navigation start to Hall marker                | 30      | 152ms   | 169ms   | 177ms   |

These are readiness-marker timings, not OS compositor presentation or input
latency. The processes reused an isolated WebView profile and retained OS caches;
they are not thirty cold boots. Reload timing starts at the new document's
performance time origin. The native window fit the reported 3440 × 1392 work
area at 100% scaling. Additional DPI/monitor configurations remain untested.

Five separate real-match trials reached an enabled local hand after the
diagnostic harness selected the default opening deal when offered and declined
Sing. From native probe initialization, the median was **11.64s**, range
**9.34–18.58s**; all five had decoded document images. This includes simulated
guest arrival, dealing, bonuses and bot/declaration flow, so it is a workflow
readiness measurement rather than asset-loading latency. These small samples
and randomized deals do not establish a tight startup budget.

Fresh isolated profiles also loaded `/`, `/login`, `/rules`, `/sings`, `/credits`
and `/game/tavern-7f3a?mode=1vs1`, each followed by one same-process reload, under
the diagnostic build's restrictive CSP. All twelve route readiness checks
completed with loaded fonts, decoded document images and no failed assets or
uncaught errors. Every recorded resource came from `http://tauri.localhost` or
Tauri's `http://ipc.localhost` IPC endpoint. Deliberate fetches to the running
port-3000 server and an external HTTPS origin were blocked on both loads of
each route, with corresponding CSP-violation records. This tests local resource
independence without disconnecting the computer or stopping the dev server.
The match route reached an enabled three-card hand after deal/Sing choices;
the agent advanced `No Sing` during that route test, so its elapsed time is
not used as a startup measurement.

Console warnings included the existing lazy-route hydration fallback and
Three.Clock deprecation messages, plus diagnostic IPC callbacks racing document
replacement during reload. They are retained locally and are not represented
as uncaught app errors. This check is not a clean-machine test of WebView2
installation or a simulation of an authoritative multiplayer reconnect.

### Measured capture soak (2026-12-07)

The unchanged shared fixture completed **20m01.819s**, five warmups followed by
**386 measured captures**. A document-start diagnostic probe observed
`fall:packaging` events and real WebGL draw calls. The window stayed visible,
focused and unminimized for every capture; no capture errors, uncaught JavaScript
errors, promise rejections or interruptions were recorded. Every capture had a
running 48 kHz AudioContext. This verifies scheduled audio state; audible
synchronization is covered by the separate owner observations below.

The viewport/canvas was 1280 × 720 at DPR 1 on the 180 Hz display. WebGL2 reported
ANGLE on the NVIDIA RTX 5070 using Direct3D11. The native client was 1280 × 720,
outer window 1296 × 759 at position (1072, 320), with scale 1.0. Around 1.99
million draw calls were observed by completion. Screenshot inspection showed
complete card faces and the final `Capture measurements complete` status.

| Effect  | Measured captures | Frame intervals | Median | p95   | Maximum | Intervals >33.3ms |
| ------- | ----------------- | --------------- | ------ | ----- | ------- | ----------------- |
| Plain   | 78                | 28,477          | 5.6ms  | 5.7ms | 6.0ms   | 0                 |
| Ice     | 77                | 28,181          | 5.6ms  | 5.7ms | 11.1ms  | 0                 |
| Heat    | 77                | 28,113          | 5.6ms  | 5.7ms | 6.1ms   | 0                 |
| Flame   | 77                | 61,836          | 5.6ms  | 5.7ms | 11.1ms  | 0                 |
| Cascade | 77                | 55,286          | 5.6ms  | 5.7ms | 5.9ms   | 0                 |

The first 30 measured repetitions of each effect also had p95 5.7ms and no
interval above 33.3ms. The five warmups are excluded from that table: their
maximum interval was 27.7ms. These are `requestAnimationFrame` scheduling
intervals, not GPU render durations, presentation latency or input latency.
Results at 180 Hz on this GPU do not certify slower hardware or other refresh
rates. The diagnostic logger and resource policy also make this an instrumented
local run, not a signed-production performance certification.

Process attribution followed the test host and its recursive Windows process
descendants, including WebView2's broker, renderer, GPU, utility and crashpad
processes. There were 226 memory samples during active rendering, approximately
one every five seconds:

| Memory scope                            | Peak      | Final     |
| --------------------------------------- | --------- | --------- |
| Native host working set                 | 36.9 MiB  | 36.3 MiB  |
| Host + WebView2 gross working set       | 715.2 MiB | 516.4 MiB |
| Host + WebView2 private committed bytes | 669.4 MiB | 451.3 MiB |

Gross working set may double-count shared pages. Private committed bytes are a
different measure and are not dedicated GPU VRAM. GPU-process memory is included
in the process tree; dedicated graphics memory and CPU temperature remain
unmeasured. Memory stayed below its initial warmup peak during this run; that
observation does not prove the absence of long-duration leaks. NVIDIA telemetry
sampled 72 times from approximately 2m10s through 19m59s of the soak at 48–54°C,
with neither hardware nor software thermal-slowdown flags active. This is system-wide GPU telemetry,
not an app-only thermal attribution.

### WebGL failure and recovery (2026-12-07)

In a separate real-match run, the probe forced WebGL context creation to return
null. The expected four Three.js context-creation console errors were recorded;
no uncaught JavaScript error or rejected promise followed. The app reached an
enabled three-card hand, accepted a card play through the fallback, and returned
to an enabled two-card hand. No WebGL contexts existed in that run.

Another real-match run requested `WEBGL_lose_context` loss on two connected
contexts during play, then restored them about 1.5s later. Both loss and both
restoration events were recorded. Drawing resumed; a later card play increased
the draw counter from 33,042 to 41,069, and the final hand had one enabled card
after two local plays. No uncaught error, rejected promise or console error was
recorded in this recovery run. This exercises controlled context loss, not a
GPU-driver reset, WebView2 renderer crash, or recovery of an online match.

### Owner-verified audio and lifecycle checks (2026-12-07)

The owner reported the following observations after testing the installed app.
These are manual runtime observations, not instrumented timing measurements:

- [x] Played cards; sound stayed synchronized with the animations.
- [x] Muted and unmuted; playback remained synchronized afterward.
- [x] Changed audio output and switched back; playback remained synchronized.
- [x] Minimized the window for approximately 30 seconds, then maximized it;
      animations and sound worked correctly afterward.
- [x] Put Windows to sleep and woke it; the game worked correctly afterward.
      The sleep duration was not reported.

These checks cover ordinary audio synchronization, mute/output switching,
minimize return and sleep/wake on this machine. Volume-level adjustment,
longer suspension, forced process termination and network changes still need
separate checks. Normal relaunch and controlled WebGL recovery were verified
separately by the agent. No sustained-rendering, thermal, startup or memory
result is inferred from the owner's interaction report.

The exact silent install command was:

```powershell
$installer = (Resolve-Path 'src-tauri/target/release/bundle/nsis/The Fall_0.5.0-snapshot_x64-setup.exe').Path
$installation = Start-Process -FilePath $installer -ArgumentList '/S' -WindowStyle Hidden -PassThru -Wait
$installation.ExitCode
```

### Repeating diagnostics and restoring the normal build

The probe and raw JSONL are local only. On this machine, the harness lives in
the ignored `scripts/tauri-validation/windows/` directory, with a durable copy
and reports under `%LOCALAPPDATA%/FallValidation/147-2026-12-07`. An early batch
runner accidentally launched several route trials concurrently; those abandoned
`offline-*`/`playable-*` records are excluded. Results above use the sequential
`offline2-*`, `offline3-match`, `playable3-*`, startup/reload and soak records.
Raw files and process metadata are not committed.

To recreate the probe on another machine, temporarily add a Tauri plugin with
a document-start initialization script and an app command writing JSONL to a
local path. Listen for `fall:packaging`, error/rejection and visibility events;
count actual WebGL draws and record native scale, work area, focus and window
geometry. Keep this instrumentation outside the normal host. Build an optimized
diagnostic executable with `VITE_PACKAGING_SPIKE=1` and `--no-bundle`, applying
a local-only CSP override that allows same-origin assets and Tauri IPC and
excludes remote HTTP/HTTPS resources. A fresh WebView2 user-data directory keeps
owner data and caches separate. Do not expose a remote-debugging listener.

Open `/packaging-spike?runs=30&soak=1200&manual=1`, activate the window and click
the stage once for audio unlock. Hold a scoped display/system wake assertion for
the run and release it when the diagnostic host exits. Sample the host and its
recursive process descendants about every five seconds, retaining working set
and private committed bytes separately. Exclude one warmup per effect; report
both the first thirty measured repetitions and the entire active-rendering
soak. Never count hidden/suspended time as rendering. For startup/reload/offline
and controlled context tests, use the readiness and resource-blocking conditions
described above. Keep induced WebGL errors separate from spontaneous failures.

After diagnostics, the temporary host registrations were removed and the normal
`pnpm exec tauri build --bundles nsis` passed, including TypeScript and shipped
notice checks (31.70s native rebuild). The restored executable is 41,587,712
bytes; the restored installer is 34,920,882 bytes, SHA-256
`ac2d38c0cc81b714d2aed55edb2136712302676520c5ba7760a1128752d15b97`.
Normal `dist` contained no fixture route/status strings; the native executable
contained none of the probe/plugin markers. Diagnostic hosts, memory/thermal
samplers and the wake assertion exited. The installed normal app was closed and
relaunched without debugging arguments; UI inspection confirmed the saved
`Windows validation` local profile, and no port-9147 debug listener remained.
The restored installer was not installed over the earlier runtime-test package.

### Windows artwork title-bar refinement (owner request, 2026-12-07)

The owner requested the macOS-style artwork continuation with the visible
Windows title/icon band removed and minimize/maximize/close retained. Windows
now has a platform-specific borderless, resizable, shadowed window configuration.
A document-start host flag enables a 40px shared drag/safe-area strip and
Windows-style caption controls calling Tauri's native window actions. Resize
events switch the maximize/restore label and icon; asynchronous subscriptions
clean up on unmount. Browser/mobile hosts remain unchanged. No experimental
Win32 frame subclass or additional native dependency is part of the final change.

The built host showed full-bleed artwork and all three controls. Minimize/return,
maximize/restore, title-strip double-click maximize, Alt+Space/native-menu
restore and the custom Close button were exercised successfully with the welcome
dialog open, which survived the non-closing actions. Eleven focused tests passed
for drag-region insets, marker isolation, actions during app modality, restore
label and late subscription cleanup. Production build and focused lint/format
checks passed. The native Snap Layouts hover flyout is not implemented by the
DOM maximize button. Edge resizing and other DPI/work areas remain unverified.

The NSIS build with this refinement passed and produced a 34,927,375-byte
installer with SHA-256
`91a527a8b14c7bc6b15cbc5426946219444926c8c39452510e38c851943c313a`.
It was not installed over the earlier measured package. A normal optimized
preview was left open using the isolated local validation profile.

The owner subsequently requested brighter caption icons for visibility. Their
foreground is now pure white and the icon strokes are 1.5px rather than 1px;
icon dimensions, caption targets and layout are unchanged.

These are Windows-style controls backed by native actions, rather than
OS-painted caption buttons. The earlier measured soak and memory results above
used the preceding standard-frame build; the renderer/domain code is unchanged,
but that 20-minute measurement was not repeated for this UI refinement.

### Remaining validation and scoped decision

Continue the existing Tauri host for the local Windows spike using NSIS.
The measured rendering, startup/reload, local-resource and controlled WebGL
checks support that decision on this desktop. Wider lifecycle/display coverage
and release acceptance remain open. Keep browser/Cloudflare
development, the shared game rules, module boundaries and proprietary/third-party
notices intact.

Still required in #147: additional display scaling/work-area coverage; free
resizing, keyboard focus and actual OS reduced-motion preference checks;
volume-level adjustment, network changes, longer suspension and forced process
termination. Multiple-theme testing is superseded by the dark-only appearance
implemented in #161/#162; current dark appearance was visible in the native UI.
CPU thermal and dedicated GPU-memory measurements remain limitations. Ordinary
audio synchronization, mute/output switching, approximately 30-second minimize
return and sleep/wake are owner-verified above.
The first remote-debugging collection attempt was blocked; the subsequent local
native probe produced the measured soak above. Do not substitute browser results
for WebView2 measurements or count hidden/suspended time as active rendering.
Reuse the shared fixture and the measurement protocol above, keeping raw reports and diagnostic scripts
outside Git. Authoritative reconnect remains an unimplemented backend follow-up.

Release follow-ups: publisher signing/timestamping and trust prompts; clean
machine WebView2 bootstrap including no-network installation; NSIS uninstall,
same-version reinstall and upgrade/data retention; explicit MSI numeric version
mapping and MSI install testing if selected; minimum Windows/GPU coverage and CI.
No paid signing, store publication, or visibility change is part of this spike.

## Android emulator validation (#149, 2026-12-02)

This evaluation uses the existing local Android setup on the owner's Mac; the
older owner-reported Android run remains preliminary, with no reconstructed
claims about its environment. This run starts from `e94bb3d` plus the
#149 implementation changes. It evaluates packaged Tauri, not a Play release or physical Android
performance. Raw JSON, APKs and machine-specific probe/runner scripts stay local
under `/tmp/fall-149`; retain them elsewhere before that temporary directory is
cleared. No test route or WebView debugging setting belongs in a shipped build.

### Recorded toolchain and emulator

| Component                    | Measured configuration                                                                                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host                         | Apple M4 Pro, arm64, macOS 27.2.1 (26B131)                                                                                                                     |
| Android Studio               | AI-262.10968.63.2622.16975389 (2026.2)                                                                                                                         |
| Node / pnpm                  | 26.12.1 / 12.23.0, repository pins                                                                                                                             |
| Rust                         | 1.100.0; `aarch64-linux-android` used (armv7, i686 and x86_64 targets also installed, not validated)                                                           |
| Tauri                        | Rust 2.12.7, CLI 2.12.6, frontend API 2.12.5; Cargo/pnpm locks                                                                                                 |
| Java                         | Android Studio JBR OpenJDK 25.0.4+-16339643-b508.27; Gradle daemon toolchain major 25                                                                          |
| Gradle / AGP / Kotlin        | 9.6.1 / 9.3.1 / 2.2.10, checked-in configuration                                                                                                               |
| Android SDK                  | Platform `android-37.0` revision 2; compile/target API 37; minimum API 24 (minimum not runtime-tested)                                                         |
| Build tools / platform tools | 37.0.0 / 37.0.3; command-line tools revision 23.0                                                                                                              |
| NDK                          | 30.0.16248370, now explicitly selected by `android.ndkVersion`                                                                                                 |
| Emulator / AVD               | 37.3.10.0, build 16970787; `Medium_Phone_API_37.0`                                                                                                             |
| System image                 | `system-images;android-37.0;google_apis_playstore;arm64-v8a`, revision 7, extension 22; Android 17 / API 37                                                    |
| Guest build                  | `google/sdk_gphone64_arm64/emu64a:17/CE2A.260420.051.A2/16418371:user/release-keys`                                                                            |
| Display / CPU / RAM          | 1080 × 2400, 420 dpi, DPR 2.625; 411 × 914 portrait / 914 × 411 landscape CSS viewport; one virtual CPU; configured 2GiB, emulator increased to 4GiB at launch |
| Acceleration                 | `emulator -accel-check` succeeds with Hypervisor.Framework; gfxstream, ANGLE on Vulkan, Apple M4 Pro; guest GLES 3.1. This is host-translated GPU work.        |
| Android WebView              | `com.google.android.webview` 145.0.7632.218, versionCode 763221804; record again after automatic updates                                                       |

The API/image and dependency pins describe the measured combination. They do not
establish coverage of API 24, older WebViews, large-screen orientation overrides,
other ABIs or physical GPUs. Keep the existing Gradle 9 compatibility flags;
the build reports AGP legacy-DSL, Java 8 source/target and generated API
deprecation warnings. Those need an upgrade pass before AGP 10, not blanket
warning suppression.

### Setup and standalone reproduction

Use Android Studio's SDK Manager to install the recorded platform, build tools,
NDK, emulator and arm64 Google Play image; accept its SDK licenses. Install Rust
1.100.0 and add `aarch64-linux-android` for that toolchain. Restore JS dependencies
with the repository-pinned pnpm and lockfile. The checked-in Android project is
already initialized; do not regenerate it and overwrite deliberate native edits.
On another machine, create an arm64 AVD with the recorded image and record its
actual hardware settings and acceleration rather than assuming this AVD exists.

```sh
export ANDROID_HOME="$HOME/Library/Android/sdk"
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export NDK_HOME="$ANDROID_HOME/ndk/30.0.16248370"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

emulator -list-avds
emulator -accel-check
emulator -avd Medium_Phone_API_37.0 -no-snapshot-save
# In a second terminal, wait for Android boot completion, then:
adb devices -l
adb shell getprop sys.boot_completed
pnpm exec tauri android build --apk --target aarch64 --ci
```

This is the optimized Rust/Gradle release variant, with local embedded frontend
assets, cleartext traffic disabled and no development server. It outputs
`src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release-unsigned.apk`.
The name "universal" does not imply all ABIs: this command builds arm64 only.
Sign a **copy** for emulator installation with the local Android debug keystore,
using `build-tools/37.0.0/apksigner`; never treat that test signature as a release
credential. The default debug-keystore password is `android`:

```sh
"$ANDROID_HOME/build-tools/37.0.0/apksigner" sign \
  --ks "$HOME/.android/debug.keystore" --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android \
  --out /tmp/fall-test.apk \
  src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release-unsigned.apk
adb install -r /tmp/fall-test.apk
adb shell am start -W -n com.donkijote.the_fall/.MainActivity
```

Preserve app data with `install -r`; do not uninstall or clear the owner's store.
A package previously signed with a different key needs its original signing key,
not an automatic uninstall. The tested normal APK has versionName 0.2.0,
versionCode 2000, arm64-v8a, and no debuggable package flag. Its signed size was
43,874,558 bytes (41.84MiB). Installed APK/code, app data, process memory and host
GPU allocation are different measurements; this APK size is not a Play download
estimate.

For interactive development, reuse the existing server on port 3000. If invoking
`pnpm android`, override `beforeDevCommand` to an empty string when that server is
already running; otherwise Tauri starts it. Standalone validation above never
starts a server and does not need port forwarding to one.

### Android orientation and input

The shared route hook now reaches Android `Activity.setRequestedOrientation`
through Tauri/Wry's UI-thread JNI callback. Login uses `SENSOR` (4); all other
routes use `SENSOR_LANDSCAPE` (6), allowing both landscape directions. The manifest
starts at `sensorLandscape` so cold Hall/direct match launches do not begin in an
unsupported portrait layout. Existing `configChanges` handling keeps the same
Activity/WebView document through rotation. Native errors reach the serialized
route hook; any JNI exception is cleared before returning to Wry's UI thread.
No React, browser integration or platform dependency enters game rules.

Measured checks: portrait Login; both landscapes; portrait-held touch navigation
from Login to Hall; Android Back restoring portrait Login; direct rules/match
navigation; keyboard text entry with the soft keyboard enabled despite the AVD's
hardware keyboard; and Back dismissal of that keyboard. Route changes from
Login to Hall and Back and sensor rotations kept the same `performance.timeOrigin`.
The WebView supplied CSS safe areas of 24px top/bottom and 0px left/right on this
rectangular image. Native screenshots were inspected; cutout devices, gesture
variants, keyboard/password-manager combinations and tablet/windowing behavior
remain physical/device-matrix checks.

The final Back pass exposed two Android host behaviors: Back with Settings open
left the Hall, and native `WebView.goBack()` could skip React Router's
same-document history entries. `MainActivity.onWebViewCreate` now registers a
lifecycle-owned Back callback. For visible semantic dialogs, menus or listboxes,
it sends Escape to the focused element so the existing component owns dismissal,
prevented dismissal and focus. Otherwise, a positive React Router history index
uses `history.back()`; root/document history falls through to the existing native
dispatcher. Android still handles IME dismissal first. A pending-request guard
prevents overlapping WebView evaluations; the native callback is disabled only
while forwarding to the original dispatcher. No global JS bridge is installed. The installed candidate passed a nested
Deck selector → Settings → Login Back sequence: the first Back collapsed the
selector and restored its trigger focus, the second closed Settings and restored
the Settings button focus, and the third returned to Login without replacing the
document. With the Login soft keyboard open, Back restored the visual viewport
from about 126px to 411px in landscape while staying on Login. These checks used
native adb touches/Back, not synthetic DOM clicks for the controls under test.

### Packaged resources and graphics/lifecycle checks

A temporary **local-only** `MainActivity.onWebViewCreate` override enabled
`WebView.setWebContentsDebuggingEnabled(true)` for an optimized diagnostic APK
built with `VITE_PACKAGING_SPIKE=1`. The override was restored after building;
Chrome DevTools Protocol through `adb forward` provided read-only measurements
and controlled fault injection. CDP scripts install page-local listeners before
navigation; they are not production globals or committed native APIs. A fresh
normal build must be restored after diagnostics, with no fixture flag and no
WebView debugging override.

With browser cache disabled/cleared, an interceptor allowed only
`http://tauri.localhost/` and rejected external HTTP/HTTPS. `/login`, `/`, `/rules`,
`/sings`, `/credits` and `/game/tavern-7f3a` each loaded and reloaded: 12 checks,
zero uncaught JS exceptions, zero attempted external requests, zero broken visible
images, and loaded Cinzel/Spline Sans. This tests packaged local navigation and
lazy chunks, not OS deep-link registration or server reconnect.

A local capture of WebGL contexts and AudioContexts recorded preserved document,
opening-choice state and route after Home/background and lock/unlock. Background
and lock durations exceeded 30 seconds; the initial background-state CDP reads
waited for the WebView to resume, so these are lower bounds rather than precise
30-second trials. Hidden rendering contexts were disposed and fresh ones created
on return. Explicit `WEBGL_lose_context` loss left the DOM opening controls
available; a restore request did not immediately restore those old contexts.
With WebGL creation disabled before a fresh match document, the match still dealt,
showed Sing choices and playable DOM cards. A native touch dismissed No Sing and
played a hand card, reducing the local hand from three cards to two. This is
usable graceful degradation, not proof of seamless GPU animation replay.

Final handoff verification rebuilt and installed the normal optimized APK with
no fixture flag. `dist` contained no fixture route/status strings, the release DEX
retained the Back adapter, and the running package exposed no WebView debug socket
or debuggable flag. Native touch opened Settings; native Back closed it and
restored the Settings button focus in the Hall. The owner's stored identity and
preferences were preserved. The final emulator APK is 43,874,558 bytes; its local
SHA-256 is `51546bc846bde8857dfda5ed6f6ac15b01058af121bc7e999985386d31b3ba0c`.
The focused orientation/router suite passed 23 tests; the final web/native release
build, shipped-notice check, Rust formatting and changed-document formatting
checks passed. Source changes and the summarized evidence are delivered through
the #149 pull request; no release upload was performed.

### Android status-bar follow-up (2026-12-02)

At the owner's request, hide Android's status bar as on iOS, allowing the Hall
header to use the space. `MainActivity` hides status bars with the AndroidX
controller after creation and on returning window focus. Both launch themes also
request fullscreen; only status bars are hidden. Navigation/IME remain available,
and edge swipes can reveal transient system bars. No shared header/CSS padding
was overridden: the WebView publishes a 0px top safe area, so the existing header
uses its 4px base padding. Bottom safe area remains 24px on this emulator.

The earlier 24px top safe-area measurements describe the initial validation
before this approved change. A separate installed-build check covers both
landscape directions, background/foreground, portrait Login and return to the
Hall. Physical display-cutout behavior remains a device-matrix check. The
renderer/effects were not changed and the 20-minute measurements above were not
repeated for this native chrome change.

### Android triangular-card correction (2026-12-02)

The owner reported that animated cards lost a diagonal half. The initial
20-minute fixture completed its timing/audio workload despite that visual defect;
its scheduling and memory results remain pre-fix evidence, not visual acceptance
or a repeated soak of the corrected build.

An isolated card reproduced the defect in the same Android WebView/ANGLE host.
Both cap meshes had complete geometry, and canvas pixel reads contained artwork
on both sides of the diagonal. Disabling alpha testing exposed black pixels in
the missing region; changing the mesh/culling was not the fix. Fresh accelerated
staging canvases uploaded only half the artwork to WebGL. In a repeated controlled
check using the same mesh, camera and source image, accelerated uploads produced
118,400 opaque framebuffer pixels and CPU-backed uploads 235,889, twice in
alternating order, with no WebGL errors. Source pixels and geometry were intact.

`src/components/cards/three/CardArtwork.tsx` now requests a 2D context with
`willReadFrequently: true`, choosing CPU backing for the static texture staging
canvas. This avoids the broken accelerated canvas-to-WebGL interop path on the
measured emulator. The complete artwork, alpha, proportions, sRGB, texture
resolution and disposal stay unchanged. Canvas preprocessing happens once per
texture; animation still uses the shared GPU renderer. This is a shared adapter
correction, without an Android-specific mesh or disabled capture effects.

The corrected diagnostic APK was rebuilt and installed after restarting the AVD.
Isolated front/back GPU readbacks and native screenshots showed complete card
silhouettes; native animation screenshots for plain, ice, heat, flame and cascade
also showed complete cards. The existing artwork tests passed (2). A separate 46.433-second fixture retest
completed five warmups and ten measured captures (two each of plain, ice, heat,
flame and cascade), with no capture failures or uncaught exceptions and running
audio contexts. This short retest is separate from the original 20-minute run.
Raw scripts, images and reports remain local under `/tmp/fall-149`.

### Repeating the diagnostic measurements

1. Save `MainActivity.kt`, then temporarily override `onWebViewCreate`, call its
   superclass implementation and enable WebView debugging there. Build with
   `VITE_PACKAGING_SPIKE=1 pnpm exec tauri android build --apk --target aarch64 --ci`.
   Preserve/sign/install a diagnostic copy, and restore the Kotlin source in a
   `finally` step. Keep that setting out of Git and distributable artifacts.
2. Launch the installed package, find its PID with `adb shell pidof
   com.donkijote.the_fall`, and forward a local TCP port to
   `localabstract:webview_devtools_remote_<PID>`. Read `/json` from that port and
   connect to its page WebSocket. A local Node runner can use its built-in
   `WebSocket`; no server or new dependency is required.
3. Enable CDP Page/Runtime, register a Runtime binding, and install a
   `Page.addScriptToEvaluateOnNewDocument` listener for `fall:packaging` that
   forwards each `event.detail` to that binding. Install it **before** navigation,
   including reloads. Write raw events to local JSONL; retain warmup and failed
   events separately rather than dropping evidence.
4. Navigate to
   `http://tauri.localhost/packaging-spike?runs=30&soak=1200&manual=1`, wait until
   visible and tap the native emulator window once. Keep the emulator foreground
   and unlocked for the entire run. The fixture warms up each of the five cases,
   then continues until both its repetition count and soak duration are met.
   A hidden document aborts the run and must not be reported as a successful soak.
5. Every 15 seconds, capture `adb shell ps -A -o PID,PPID,RSS,NAME` and
   `adb shell dumpsys meminfo -s <PID>` for the app and its bound isolated WebView
   renderer. Confirm the connection in `dumpsys activity processes`; exclude
   unrelated Chrome/Play processes. Save PSS and RSS separately. Shared host GPU
   allocations and emulator memory are not attributable Android app memory.
6. Report per-case frame interval median/p95 (nearest rank) and intervals above
   33.3ms from non-warmup captures. These are `requestAnimationFrame` scheduling
   intervals during active playback, not GPU render/compositor durations. Record
   capture errors, cues, AudioContext state and the final `complete` event.
7. Run route/input, offline interception, fault injection and background tests
   separately so those deliberate interruptions do not invalidate the soak.
   Source tests and builds are separate from sustained measurement. Rebuild and
   reinstall the normal package afterward without clearing its store; confirm
   no fixture chunk/route and no WebView debug socket remain.

### Launch measurements

Thirty force-stop/relaunch cycles each reached the Hall with its visible images
loaded. The host clock starts immediately before `adb shell am start -W` and
stops after a CDP readiness poll: this includes adb/CDP connection/polling
latency and is an observed upper bound, not an instrumented OS compositor or
first-touch timestamp. Force-stop is process-cold with OS/filesystem caches
retained; no claim of 30 pristine first installs is made. Each cycle also issued
an intent to the already-running foreground Activity. That "warm" series measures
intent delivery overhead, not background restoration or a fresh renderer load.

| Observation                                                            | Samples |  Median | p95 (nearest rank) |  Maximum |
| ---------------------------------------------------------------------- | ------: | ------: | -----------------: | -------: |
| Process-cold launch to loaded Hall                                     |      30 |   662ms |            1,022ms |  1,117ms |
| Intent to already-running Hall                                         |      30 |    33ms |               57ms |     64ms |
| Direct match document navigation to opening control                    |      13 | 1,607ms |            1,903ms |  1,903ms |
| Direct match document navigation through opponent deal to enabled hand |      17 | 8,576ms |           11,967ms | 11,967ms |

Match times start at the subsequent CDP `Page.navigate`, separately from app
launch. The bot-dealer path includes matchmaking/intro/deal and automated
"No Sing" dismissal; the other path becomes actionable at the opening-deal
control. These paths do not measure the same work, and the final hand selector
excludes declaration thumbnails and disabled cards. A first runner attempt read
the document before `body` existed; another used an overly broad image selector.
Both were discarded, retained locally and replaced by this complete 30-sample
run. No failed/partial samples were silently included as successful launches.

### Sustained capture results

The shared live renderer fixture completed **20m01.139s**, emitting `complete`
with **383 measured captures**, following five warmup captures. There were no
capture errors/timeouts or uncaught JavaScript exceptions. Every capture reported
AudioContext `running`; the owner confirmed audible, impact-aligned playback.
The diagnostic workload used the unchanged shared renderer/fixture, at the
recorded 914 × 411 CSS viewport and canvas DPR cap of 2. A later host-only Back
fix was validated separately. The later texture-staging correction above was
verified with its own short retest; these measurements are from before that fix.

| Effect  | Measured captures | Frame intervals | Median |    p95 | Intervals >33.3ms | Maximum |
| ------- | ----------------: | --------------: | -----: | -----: | ----------------: | ------: |
| Plain   |                77 |           9,316 | 16.7ms | 16.8ms |                 0 |  33.3ms |
| Ice     |                77 |           9,314 | 16.7ms | 16.8ms |                 3 | 133.4ms |
| Heat    |                77 |           9,311 | 16.7ms | 16.8ms |                 4 |  50.0ms |
| Flame   |                76 |          20,289 | 16.7ms | 16.8ms |                 2 |  66.6ms |
| Cascade |                76 |          18,145 | 16.7ms | 16.8ms |                11 | 116.6ms |

Twenty of 66,375 measured scheduling intervals exceeded 33.3ms. The proposed p95
budget was met on this emulator; the isolated longer stalls remain evidence and
must not be described as uniformly smooth or a physical-device GPU benchmark.
Warmup is retained in the raw report and excluded from this table. Cue timestamps
measure adapter scheduling, not speaker output latency.

Eighty-one guest memory samples (15-second cadence plus endpoints) covered the
app host and its bound isolated WebView renderer. Combined **PSS** was 304.6MiB
initially, ranged 275.6–304.6MiB, and ended at 285.5MiB. Combined **RSS** peaked at
617.6MiB and ended at 603.8MiB; RSS double-counts shared mappings, so it is not
interchangeable with PSS. The samples show no sustained growth across this run,
not proof that no leak exists. Host emulator/Metal/Vulkan allocations, shared GPU
memory and the unrelated WebView service/zygote are excluded. Android's virtual
thermal status was 0; virtual temperatures are not physical thermal evidence.
The Mac was kept awake, the emulator remained visible/unlocked, and builds and
source tests were kept outside the sustained measurement window.

### Audio, network and release boundaries

The Settings mute switch stored `muted: true`, then false; keyboard input on the
volume slider stored 1.0, with its original 0.48/null-storage state restored
afterward. Setting the emulator system music stream to zero did **not** change
its reported index from 5; system-volume attenuation is unverified. A page-local
AudioContext suspension in a live match changed `running` to `suspended`; a native
touch on the opening control restored running audio contexts and dealt cards.
This verifies the app's simulated suspension recovery, not Android's entire
audio-focus stack. During the sustained emulator fixture, the owner separately
confirmed that sounds were audible and aligned with the impacts. This is
owner-reported listening evidence, not an instrumented audio/video latency test. A synthetic emulator GSM call/cancel was
accepted, and the app remained usable, but no confirmed telecom/audio-focus state
transition was captured; do not count it as a passed incoming-call interruption.

Enabling airplane mode, reloading the Hall and restoring connectivity worked
without changing the document's packaged resource origin. Original Wi-Fi,
airplane-mode, keyboard and timeout settings were restored; no app store was
cleared. Local match state survives ordinary background/lock, whereas a terminated
process starts a new local simulation and preserves user preferences. Authoritative
authentication/reconnect/match restoration remains separate backend work (#129).

**Decision:** retain Tauri for continued Android development on the measured
emulator, supported by the rendering results above. No evidence currently warrants
a Capacitor comparison; both wrappers would still depend on Android WebView.
This is a technical packaging decision, not a Play production-release approval.

Follow-ups remain explicit:

- Test physical Android GPUs, temperatures/throttling, battery, audible cues and
  impact alignment, Bluetooth/headphones, real calls/audio focus, hardware/system
  mute and volume, extended suspension/process death, cutouts, TalkBack and the
  intended minimum Android/WebView versions. Emulator frame scheduling, guest
  memory and host graphics translation cannot certify these.
- Validate large-screen and Android orientation policy overrides, both landscape
  directions on physical phones, keyboard/password managers and tablet/windowing.
- Build an AAB with `pnpm exec tauri android build --aab --target aarch64 --ci`;
  inspect supported ABIs, native library alignment/16KiB page compatibility and
  Play target/minimum API policy before uploading. The SDK target here is 37,
  not evidence of store acceptance or testing API 24.
- Establish a private upload key/secure CI secret, Play App Signing, version-code
  increments, internal-track install/update and release rollback. Debug-keystore
  APKs are emulator artifacts. No public release, enrollment or signing credential
  was created by this spike.
- Add Android CI with pinned JDK/SDK/NDK/Rust/Node/pnpm, locked dependency restores,
  release APK/AAB builds and installed-emulator probes, cache measurements and
  archived summaries. Keep `VITE_PACKAGING_SPIKE` and WebView debugging off for
  distributable jobs. The existing CI has no Android release/certification gate.

### Acceptance of #149

Accept the Android emulator packaging evaluation for continued development. Its
six task/checklist items are complete with the evidence limits above: installed
standalone packaging, input/orientation/lifecycle exercises, recorded performance
observations and a corrected visual defect have been evaluated on the documented
emulator. The Tauri decision is supported for that environment.

This acceptance does not certify physical Android or Play release readiness.
The original 20-minute workload predates the texture fix; a full soak of the
corrected build remains recommended before release qualification, alongside the
physical-device, OS/WebView, audio-focus/system-volume, AAB/alignment, signing,
store and CI checks already listed. Those are follow-up validation gates, not
claims of checks performed here. Close #149 through its implementation PR merge;
keep the project's automated preview/review/Done transitions authoritative.

## Proposed decision

Test **Tauri 2 across all five native platforms**, preserving the current web
build and React UI. Choose it only after the spike below passes. Reusing one
shell family is a reasonable first experiment for a small team; it does not
mean one binary, one rendering engine, or identical platform behavior.

Keep **Capacitor for iOS/Android plus Tauri for desktop** as the fallback if
mobile lifecycle, auth, or plugin integration is materially easier there.
Capacitor uses system WebViews too: changing wrappers alone is not a solution
to a WebKit rendering problem. If Linux WebKitGTK or other desktop graphics
fail the budgets after bounded tuning, compare **Electron on desktop** with
the same scene. Consider a native UI/game-engine rewrite only if measured
requirements still fail; portable game rules alone do not make that rewrite cheap.

The decision priorities are correct lifecycle/reconnect, usable input and
accessibility, acceptable capture performance, then delivery and maintenance
cost. Download size is a secondary criterion. Store acceptance is a separate
release gate from technical packaging.

## Alternatives and tradeoffs

| Strategy                            | Reuse and reach                                                                                         | Rendering and operational tradeoff                                                                                                               | Decision                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Web / installable PWA               | Existing DOM, artwork, rules and deployment; browser delivery on all five OS families                   | Browser installation varies; no native installer/store/signing path by itself; background execution and OS integrations vary                     | Retain as baseline and fastest distribution channel |
| Tauri 2 desktop + mobile            | Same frontend and rules; Rust host plus generated mobile projects                                       | System WebViews; Rust and platform SDK maintenance; avoid bundling an entire browser                                                             | First spike candidate, conditional on results       |
| Capacitor mobile + Tauri desktop    | Same frontend and rules; no Ionic UI rewrite required                                                   | Two shell/plugin ecosystems; Swift/Gradle mobile projects plus Rust desktop host                                                                 | Mobile integration fallback                         |
| Capacitor mobile + Electron desktop | Same frontend and rules                                                                                 | Desktop Chromium consistency; bundled runtime, greater expected download/memory cost and frequent runtime security updates; two shell ecosystems | Desktop rendering comparator                        |
| Native UI / game-engine rewrite     | Reuse framework-independent rules only where language/runtime permits; assets need adapted presentation | Rebuild DOM controls, GSAP sequencing, accessibility and scene integration; potentially better native rendering, unproven benefit                | Defer until measurements justify cost               |

[Tauri's WebView reference](https://v2.tauri.app/reference/webview-versions/)
identifies WebView2 on Windows, Android WebView, and WebKit on Apple/Linux.
[Capacitor's supported targets](https://capacitorjs.com/docs/getting-started/environment-setup)
are iOS, Android and web; desktop requires another wrapper.
[Electron packaging](https://www.electronjs.org/docs/latest/tutorial/application-distribution)
uses a bundled runtime and recommends Forge.
[Tauri size guidance](https://v2.tauri.app/concept/size/) supports the runtime
size distinction, but gives no Fall-specific size guarantee. All comparative
performance and maintenance judgments above are hypotheses to test.

[PWA installability](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
depends on browser support and manifest configuration. Fall already links
`public/site.webmanifest` with standalone display, icons and an unrestricted
orientation. No service-worker registration was found in the inspected source.
Installation and offline behavior have not been tested. Offline shell caching
would need versioning and eviction; it must never imply offline authority over
multiplayer outcomes or progression.

## Repository evidence

Inspected baseline: `f4fe920e5ffec75da243ef67bdb5e00699167bb0` on `develop`.

- [`package.json`](../../../package.json): React/TypeScript, Vite Plus,
  GSAP, R3F/Three.js/Quarks and Howler already form the presentation stack.
- [`Router.tsx`](../../../src/routes/Router.tsx) uses browser history and lazy
  modules. `/dev/animations` and `/dev/components` exist only in development.
  A release spike must exercise `/game/tavern-7f3a`, not depend on those routes.
  Packaged reloads and external deep links need explicit validation.
- [`match`](../../../src/modules/match/README.md) runs local simulated matches;
  refreshing starts over. It shares 3D capture playback/audio with the playground
  and has reduced-motion/WebGL fallbacks. These are code paths, not proof that
  every WebView renders or resumes correctly.
- [`useMotionAudio`](../../../src/infrastructure/ui/hooks/useMotionAudio.ts)
  preloads and unlocks in pointer/keyboard gestures; the Howler adapters resume
  suspended contexts. Native interruption and background recovery remain untested.
- [`login`](../../../src/modules/login/README.md) is presentation only. There
  is no implemented authenticated native login or reconnect protocol to validate.
- [`vite.config.ts`](../../../vite.config.ts) uses port 3000 and emits `dist`.
  [`wrangler.jsonc`](../../../wrangler.jsonc) serves that folder with SPA fallback.
  The [preview workflow](../../../.github/workflows/deploy-cloudflare.yml) is
  label-opted-in and probes `/login`; preserve that contract.

Local observations on 2026-11-18: macOS 27.2.1, Xcode 27.2, Node 26.12.1,
pnpm 12.15.0. `rustc`, `cargo`, and `adb` were not on PATH. This does not establish
whether unselected SDK installations or physical test devices are available.

`pnpm build` passed TypeScript, production bundling and shipped-notice checking.
The build warned about chunks over 500 kB; it reported 33 shipped package entries,
including three without a root notice file. No new notice exception was introduced.
The fresh output contained 162 files totaling **16,956,158 bytes** uncompressed:
7,032,161 PNG, 5,246,642 WebP, 2,197,858 JS, 2,042,400 SVG, 219,586 CSS,
169,010 MP3 and 48,501 other bytes. This includes copied public files and build
metadata; it is neither initial transferred payload nor a native installer size.
Reproduce the byte count after `pnpm build` with:

```sh
python3 - <<'PY'
from pathlib import Path
files = [p for p in Path('dist').rglob('*') if p.is_file()]
print(len(files), sum(p.stat().st_size for p in files))
PY
```

## Planned structure and integration boundaries

Add these only during the packaging milestone, after selecting exact tool versions:

```text
src-tauri/                         # Tauri host, Cargo.lock, capabilities, config, icons
  gen/apple/                       # generated Xcode project, deliberate native edits
  gen/android/                     # generated Gradle project, deliberate native edits
src/infrastructure/adapters/platform/ # lifecycle, links, secure session integration
docs/design/platform-distribution/ # this decision and eventual measured evidence
.github/workflows/native-build.yml # unsigned native build/test matrix first
.github/workflows/native-release.yml # separately protected signing/publishing
```

Use Tauri's conventional root `src-tauri` to keep CLI discovery simple. Commit
native project configuration and lockfiles; exclude SDK caches, build outputs,
keystores, profiles and credentials. If Capacitor wins mobile, use root
`capacitor.config.ts`, `ios/` and `android/` instead of Tauri's mobile projects;
do not maintain both mobile shells in production without a demonstrated need.

Proposed Tauri build settings are `frontendDist: "../dist"`,
`beforeBuildCommand: "pnpm build"`, and development URL `http://localhost:3000`.
Omit the automatic dev-server hook when attaching to the already-running app.
Use strict port selection and an explicit LAN host/HMR configuration for real
mobile devices; localhost on a phone does not refer to the Mac. Keep development
HTTP allowances out of release configuration. Follow the
[Vite integration guide](https://v2.tauri.app/start/frontend/vite/).

Package local release assets, not a privileged remote Cloudflare page. Verify
root-absolute public URLs, lazy chunks, fonts, MP3 decoding, image loading and
history-route fallback against each shell's origin/protocol. Preserve web history
URLs. Introduce a native routing adapter or shell fallback only if the spike
demonstrates it is needed; do not globally switch to hash routes speculatively.

Keep `src/domain` and module application code framework/platform independent.
Platform SDK calls belong in infrastructure or the owning feature's adapters;
UI composition connects them. Introduce ports only for real dependencies such
as session storage, app-state events or external auth. No speculative empty
platform module and no wrapper imports in game rules. Controller mappings
should submit the same application intents as keyboard/touch.

Treat backend URL, public OAuth client ID and environment name as public build
configuration. Never put signing keys, OAuth client secrets or backend admin
credentials in `VITE_*`, JS, bundled Rust resources or native config. Restrict
Tauri capabilities and IPC to required operations; use a tested CSP allowing
only the assets, shaders and API/WebSocket origins actually needed. Deny
arbitrary navigation and external-command execution. If Electron is selected,
follow its [security checklist](https://www.electronjs.org/docs/latest/tutorial/security):
sandboxed renderer, context isolation, no renderer Node integration, narrow
validated IPC and explicit URL handling.

Coordinate with #129 before choosing auth or backend providers. Plan system-browser
OAuth authorization-code + PKCE, state validation, exact registered return URIs,
verified universal/app links where supported, and OS-protected refresh-token
storage (Keychain/Keystore/appropriate desktop vault). The browser implementation
needs its own reviewed session mechanism. Keep long-lived tokens out of ordinary
localStorage and logs. Test cold and warm callbacks, cancellation, logout and
expired/revoked sessions. Validate link host/path/parameters before routing;
invite links never grant membership without a server check. See
[Tauri deep links](https://v2.tauri.app/plugin/deep-linking/).

On suspend: stop decorative rendering/audio and pending presentation timers;
do not pause server turns. On resume: recover transport, reauthenticate if needed,
request an authoritative revisioned snapshot, settle obsolete animation, and
re-enable input only after reconciliation. Retry intents with idempotency keys;
never replay stale captures as game commands. A terminated process must recover
through the same path. #129 owns hidden hands, deck order, legal moves, match
results and reward ledger. Offline clients may display local practice and cached
presentation, but cannot award trusted XP/coins or resolve online matches.

## Representative packaging spike protocol

First pair: **macOS desktop and iOS**, matching the owner's development equipment.
Confirm Mac architecture, physical iOS device/model and SDK availability during
setup. Next test Windows on the owner's computer after installing its toolchain,
then Linux in the owner's VirtualBox VM, and lastly Android using an emulator
on the Mac. Record VirtualBox graphics acceleration and Android emulator image,
architecture and acceleration. VM/emulator results do not establish physical
GPU, thermal or audio-interruption behavior; retain those release checks as
pending. This order and its implementation are tracked in #140.

1. Pin Tauri CLI/API/Rust dependencies and Rust toolchain; record SDK, NDK,
   JDK, Xcode and WebView versions. Use the repository Node/pnpm pins. Install
   host dependencies from [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).
   Use Android SDK/NDK plus Rust Android targets, and Xcode plus Rust iOS
   targets for Apple. Do not install or upgrade tools as part of this docs PR.
2. Add the minimal host/configuration described above. Register a temporary,
   explicit app identifier distinct from production. Add no broad native APIs.
3. Run the existing app on port 3000 for interactive work. Validate a production
   build separately, disconnected from the dev server. Development success
   alone does not validate packaged asset paths or release optimizations.
4. Reuse Hall/Tavern artwork, an ActionButton GSAP interaction, the live match
   canvas, Quarks capture effects and Howler cues. Add a deterministic,
   spike-only fixture using existing capture data/timelines, covering plain Fall,
   ice shatter, heat transfer, flame impact and cascade pickups. Keep fixture
   exposure out of production releases. Do not duplicate capture rules or
   assume random bot play will reproduce every effect.
5. Complete the common scenarios and record measurements below for both targets.
   Compare identical assets/effect settings with the browser on the same device.
   If Tauri mobile integration fails, run the same fixture in Capacitor; if the
   problem is GPU/WebKit, investigate rendering/fallbacks before changing shells.

The following is the original planning sequence, not the recorded macOS run.
Use the checked-in dependency pins and the reproduction commands in the macOS
validation section above for the actual experiment:

```sh
pnpm add -D @tauri-apps/cli@2
pnpm add @tauri-apps/api@2
pnpm exec tauri init
# Apply the reviewed configuration above before running the shell.
pnpm exec tauri dev
pnpm exec tauri build
pnpm exec tauri android init
pnpm exec tauri android dev
pnpm exec tauri android build --apk --target aarch64
# On macOS, for the subsequent iOS integration check:
pnpm exec tauri ios init
pnpm exec tauri ios dev
```

Fallback experiment: install pinned matching Capacitor core/CLI/iOS/Android
packages, initialize with `webDir: "dist"`, then `pnpm exec cap add android`,
`pnpm exec cap add ios`, `pnpm build`, `pnpm exec cap sync` and
`pnpm exec cap open android` / `ios`. Build/run using Android Studio/Xcode.
[Capacitor installation](https://capacitorjs.com/docs/getting-started) documents
the existing-web-project path. Its
[App plugin](https://capacitorjs.com/docs/apis/app) exposes lifecycle/link events;
compare callback behavior and cleanup, not just whether a window opens.

### Scenarios and proposed acceptance budgets

These budgets are proposals, not observed performance or approved minimum hardware.
Agree the device/OS floor before using them to accept a release.

- Run 30 cold launches and 30 warm launches of a release build. Record median/p95
  time from OS launch to usable Hall and first usable match; provisional p95
  budgets: 3 seconds desktop / 5 seconds mobile to Hall on local assets.
  Record device, OS, build SHA, shell/WebView version and profiling method.
- Record frame-time p50/p95 and frames over 33.3 ms during 30 repetitions of each
  capture after warmup; target p95 at most 33.3 ms on the agreed low-tier device,
  with a 60 fps target on reference hardware. Measure decode/texture-upload stalls,
  CPU/process-tree memory, peak GPU memory where available, and a 20-minute thermal
  soak. Inspect native profiler traces; average fps alone is insufficient.
- Measure compressed installer/download and installed size per architecture,
  resident memory after load and repeated navigation, clean/cached CI build time,
  and first-launch offline/slow-network behavior. No comparative limits yet:
  establish baseline before selecting budgets or promising smaller bundles.
- Verify audio unlock, mute/volume, rapid effect overlap, device lock, interruption,
  Bluetooth/headphone changes, background/foreground and repeated replay without
  duplicate cues. Check audio/impact alignment by recorded playback.
- Test both themes, reduced motion, WebGL unavailable/context loss, font scaling,
  keyboard-only input and focus return, VoiceOver/TalkBack and desktop screen
  readers. Decorative canvas stays hidden; the DOM exposes playable game state.
- Test touch target reach, pointer cancel, Android Back, Escape, resize, zoom,
  safe-area insets, keyboard appearance, portrait/landscape and notch/home-indicator
  clearance. Do not impose landscape until the current layout is measured.
- Prototype controller navigation only if required for release: focus, selection,
  confirm/cancel, reconnect and remapping; mark unsupported mappings explicitly.
- Test deep-link cold/warm start and packaged route refresh, app termination,
  30-second and 5-minute suspension, airplane mode/network switching, and server
  timeout. Until #129 exists, record reconnect/auth scenarios as blocked; simulated
  local resume cannot pass authoritative reconnect acceptance.

### Evidence register

| Target  | Current evidence                                                                                                                                                                                  | Required next evidence                                                                                                                                                        |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| macOS   | Measured Apple Silicon standalone app/DMG, routes, startup and capture soak; owner-verified controls, readable text, preference handling, audio/output changes and ordinary background use        | Context loss, controlled lifecycle, GPU/low-tier Mac, macOS 14/Intel runtime and signed distribution. VoiceOver/full keyboard-only coverage excluded from this scope by owner |
| iOS     | Measured physical iPhone 17 Pro standalone package, startup/routes/offline assets and capture soak; owner-verified orientation, touch/match/settings, audio, 30-second background and lock return | Context loss, renderer/GPU memory, longer suspension/forced termination, older hardware/iOS 17, iPad/windowing, output-device changes and production signing                  |
| Windows | Measured Windows 11 / RTX 5070 NSIS app, startup/reloads/offline assets, 20-minute capture soak, process memory and controlled WebGL recovery; owner-verified audio, minimize and sleep/wake      | Additional DPI/work areas, resize/keyboard/reduced-motion, volume/network changes, longer suspension/forced termination, lower-end hardware and signed clean-machine release  |
| Linux   | Untested; no VM evidence collected                                                                                                                                                                | Owner's VirtualBox guest: OS, guest additions, graphics acceleration, WebKitGTK and traces; VM results must remain distinct from physical GPU validation                      |
| Android | Measured API 37 arm64 emulator: standalone APK, routes/offline assets, orientation/Back, 30 launches and 20-minute capture soak; owner-confirmed audio                                            | Physical GPU/thermal/audio focus, system volume, minimum OS/WebView, large screens, signed AAB/store/CI and wider device matrix                                               |

Record exact commands, fixture seed/config, artifacts/checksums and raw timings
alongside the final decision in this folder. Mark failures and inferred targets
explicitly. A passing web build is not a passing native spike.

## Five-platform development and release matrix

Commands below assume the planned Tauri project and SDK setup. Desktop dev uses
`pnpm exec tauri dev` on each target host; Android/iOS use their `dev` subcommands.
Use native hosted runners initially; cross-compilation does not replace on-OS tests.

| Target  | Development / CI host and build                                                                                                             | Test path                                                                                                    | Signing and distribution path                                                                                                                                           |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iOS     | macOS runner with Xcode, iOS SDK, Rust targets; `pnpm exec tauri ios build --export-method app-store-connect`                               | Simulator integration, physical-device and TestFlight test of release candidate                              | Apple team, bundle ID, entitlements, distribution identity/provisioning; upload IPA through App Store Connect, TestFlight then App Store                                |
| Android | Linux runner with JDK, Android SDK/NDK, Rust targets; `pnpm exec tauri android build --aab --target aarch64` (add ABIs only when supported) | Emulator integration plus installed release APK on physical devices; Play internal track                     | Secure upload keystore, Play App Signing; signed AAB to Play Console; signed APK for explicitly supported direct distribution                                           |
| Windows | Windows runner, MSVC C++ build tools, Rust, WebView2; `pnpm exec tauri build --bundles nsis,msi`                                            | Clean Windows install/uninstall/upgrade, keyboard/controller and WebView2 bootstrap                          | Sign/timestamp executable and installer using approved publisher identity; direct NSIS/MSI release first, Microsoft Store packaging/listing as separate work            |
| Linux   | Ubuntu runner with WebKitGTK 4.1/GTK and native build dependencies; `pnpm exec tauri build --bundles appimage,deb`                          | Agreed oldest supported distro plus current distro; X11/Wayland, integrated/discrete GPUs and install/update | Signed checksums/update metadata and release artifacts; AppImage/deb direct downloads first; Flathub/Snap/repository channels require their own packaging review        |
| macOS   | macOS runner, Xcode CLT, Rust; `pnpm exec tauri build --bundles app,dmg`; separate arm64/x64 builds or reviewed universal target            | Apple Silicon plus Intel if claimed, clean-machine Gatekeeper, resume and upgrade                            | Developer ID signing, hardened runtime/required entitlements, notarization and stapling; DMG direct download first; Mac App Store is separate sandbox/provisioning work |

Source paths: [iOS store export](https://v2.tauri.app/distribute/app-store/),
[Android AAB/APK](https://v2.tauri.app/distribute/google-play/),
[Windows installer](https://v2.tauri.app/distribute/windows-installer/),
[Windows signing](https://v2.tauri.app/distribute/sign/windows/),
[AppImage](https://v2.tauri.app/distribute/appimage/),
[Debian](https://v2.tauri.app/distribute/debian/) and
[macOS signing/notarization](https://v2.tauri.app/distribute/sign/macos/).
For Linux, build on the agreed compatibility floor rather than assuming a newer
runner's glibc/WebKitGTK requirements work on older machines.
For AppImage audio, evaluate `bundle.linux.appimage.bundleMediaFramework` and
the required GStreamer codec plugins on the clean test machine. The AppImage
guide calls out media bundling and codec licensing; MP3 success on the build
host is insufficient. Audit those native third-party notices separately from
the existing JavaScript bundle inventory.

### Updates, CI, cost and store gates

Keep the existing Cloudflare preview/build/release jobs unchanged. Add unsigned
native build/test jobs independently; use explicit runner/SDK versions and cache
keys for lockfiles, architecture and toolchain. Promote a single tested commit
to protected signing jobs with scoped secrets; untrusted PR code never receives
release credentials. Preserve third-party notices and review artwork permission
records before each binary distribution. Fall remains proprietary; shell/runtime
licenses do not relicense project-owned code or art.

Initially update direct desktop installations by signed replacement installers;
defer an in-app updater until recovery and key management are tested.
[Tauri's updater](https://v2.tauri.app/plugin/updater/) provides signed update
artifacts; updater signing keys are separate from OS-signing identities.
Use store-managed mobile updates. Do not make unrestricted remotely replaced
JavaScript or downloaded executable code part of the initial mobile strategy;
[Capacitor update guidance](https://capacitorjs.com/docs/guides/deploying-updates)
does not remove store-policy obligations. Electron would need its own
[update pipeline](https://www.electronjs.org/docs/latest/tutorial/updates).

Keep the previous signed desktop installer and a recovery procedure, stop a
bad rollout, and publish a corrected higher version when required. Do not assume
stores support instant binary downgrade. Use backward-compatible backend/event
schemas and supported-client version windows so older mobile binaries can reconnect.
Cloudflare rollback restores a prior web artifact independently; it cannot undo
server migrations or installed native clients. Verify restore/upgrade paths before
turning on automatic updates.

Costs checked on 2026-11-18: [Apple membership](https://developer.apple.com/programs/enroll/)
lists USD 99/year (regional pricing varies), and
[Play registration](https://support.google.com/googleplay/android-developer/answer/6112435)
lists USD 25 once. Budget separately for Mac/iPhone/Android hardware, CI macOS
minutes/storage, Windows signing, device coverage and ongoing SDK/runtime updates.
No runner-minute, signing-service or store-commission quote is established here;
obtain current prices after channel, identity and monetization decisions.
No paid service is required to decide between the candidates.

Current [Play target requirements](https://support.google.com/googleplay/android-developer/answer/11926878)
specify API 36 for new standard Android apps/updates from August 31, 2026.
Do not confuse minimum supported device SDK with store target SDK.
Capacitor 8's environment page currently specifies Node 22+, Xcode 26+ and
Android Studio 2025.2.1+; pin a supported combination at implementation time.
[Apple submission requirements](https://developer.apple.com/news/upcoming-requirements/)
currently list Xcode 26+ with the iOS/iPadOS 26 SDK since April 28, 2026, and
iOS/iPadOS deployment targets of 13+ since September 9, 2026. These are store
floors, not a promise that Fall or its chosen shell supports that device floor.
Recheck the requirements and [submission guidance](https://developer.apple.com/app-store/submitting/)
before the release candidate; upload eligibility has not been established by
an actual submission in this investigation.

[Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/)
include minimum functionality (4.2), account/login and digital-purchase policies.
A functional game may be viable, but a wrapper alone guarantees no acceptance.
Before release review privacy manifests/required-reason APIs, data disclosures,
account deletion, age ratings, encryption/export declarations, support/privacy
URLs, third-party login requirements and any purchase/coin model. Review Play
Data Safety, developer verification/testing eligibility and account-specific
production-access requirements in Play Console. Monetization and target regions
remain undecided; do not assume external checkout or real-money gameplay is allowed.

## Ordered implementation plan and remaining decisions

[#140](https://github.com/Donkijote/fall/issues/140) owns the packaging experiment,
environment setup and validation below. Production release work can be split
into additional linked tasks as implementation establishes its requirements.

1. **Confirm release scope and toolchain.** Choose minimum OS/hardware, phone/tablet
   orientation, desktop architectures/distros, controller requirement, initial
   distribution channels, app identifiers and account ownership. Inventory test
   devices, Apple/Play access, signing availability and CI budget. Exit: recorded
   support matrix and pinned SDK/Rust/shell versions.
2. **Package and measure the representative spike.** Add only the minimal shell,
   production-like deterministic fixture and measurement hooks. Execute macOS +
   iOS first. Exit: reproducible commands/artifacts and measured
   budgets or named failures; replace this provisional decision with evidence.
3. **Resolve rendering/input gaps and complete desktop coverage.** Tune asset decode,
   DPR/particle budgets, safe areas and focus; compare Capacitor/Electron only for
   demonstrated gaps. Execute Windows after setup, Linux in VirtualBox, then
   Android in the Mac emulator, plus claimed Apple architectures.
   Exit: available five-platform environments measured, VM/emulator limitations
   and physical-device gaps explicit, chosen fallbacks documented, web regression checked.
4. **Integrate lifecycle/auth/backend adapters with #129.** Implement real session,
   link, transport and revision-reconciliation boundaries. Exit: two clients survive
   suspend/kill/reconnect without state/reward duplication or hidden-state leaks.
   This phase depends on #129; packaging phases do not require selecting its provider.
5. **Add unsigned native CI, then protected releases.** Add reproducible platform
   builds, smoke tests, notice inventory, checksums and symbol/crash artifact policy;
   subsequently configure signing, notarization, store tracks and staged updates.
   Exit: install/upgrade/recovery verified from trusted CI-produced artifacts.
6. **Complete release prerequisites and beta sign-off.** Review permissions/privacy,
   artwork evidence, accessibility, store metadata and operational support. Run
   TestFlight/Play internal testing and direct desktop betas. Exit: signed
   five-platform verification matrix and explicit rollout/rollback ownership.

Still unresolved: measured native performance and sizes, supported hardware/OS
floor, controller scope, exact shell/plugin versions, secure-storage provider,
auth/backend contracts, distribution accounts, signing budget, monetization and
store acceptance. These block a final production decision, not this plan's review.

## Acceptance-criteria reconciliation

The issue's wording is retained here and in the draft PR:

- [x] A justified recommendation and alternatives are documented, including blockers and unresolved questions.
- [ ] A reproducible packaging spike validates the main technical risks with setup commands and measured results.
- [x] Each requested platform has a concrete development, build, test, signing, and distribution path.
- [x] Migration/setup work and release prerequisites are scoped into an ordered implementation plan.

Checked items denote documented proposals, not native execution or release
readiness. The spike criterion remains unchecked because its execution was
transferred to #140 by the owner; it is not a missing research decision. Review
decision: close #126 as the documentation investigation, retain the current UI
and web pipeline, and test Tauri first through #140 using the agreed device order.
No final production provider selection or store readiness is implied.
