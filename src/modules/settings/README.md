# Settings

Public entry point: `SettingsDialog` from `index.ts`. Hall and match compose the
same modal; neither imports the other's UI. `ui/SettingsDialog.tsx` owns dialog
composition; `ui/components/SettingsContent.tsx` owns preference controls/navigation;
`DeckPreferences.tsx` owns independent preview state and explicit deck selection.
No domain/application layer is needed: this module adapts existing preference and
artwork owners without duplicating game rules or storage.

Preferences remain owned by `infrastructure/preferences/gamePreferences.ts`.
Random is the default, invalid/missing choices normalize to Random, and valid
explicit choices survive. A preview never writes storage until **Use [deck]** or
the saved-preference selector is used. Reset restores Random. Match changes apply
next match; the concrete match deck comes from its own artwork context. Outside
matches, Random uses the existing default artwork for neutral examples.

The dark semantic tokens live directly on `:root`; the HTML document declares
its dark class and color scheme before JS. Legacy `fall-theme` values are ignored,
OS appearance has no owner/listener, and resetting preferences cannot switch theme.
The dark class remains solely for unchanged generated primitive styles. App-owned
styles use unconditional utilities, including overrides of generated styles.

The modal retains native focus trapping, Escape/dismissal, GSAP presence cleanup,
fixed header/actions and a scrolling body within symmetric horizontal and asymmetric
vertical safe-area bounds. In-match Settings removes navigation links and explains
that play/timers continue. Board input is blocked without pausing the match.

Verification: SettingsDialog tests distinguish preview from selection/reset and
exercise live mute, dismissal and focus return; preferences tests cover legacy,
invalid/default/reset/persistence; cardArtwork tests cover complete-deck selection;
TavernMatch integration covers current state/artwork, motion updates and next match.
Chromium at the existing port 3000 passed all ten documented landscape sizes,
legacy light startup, dialog bounds and keyboard return, plus live deck/mute/motion
changes. Physical iOS/Android, native safe areas, Safari and Firefox are untested.
