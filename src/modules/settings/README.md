# Settings

Public entry point: `SettingsDialog` from `index.ts`. Hall and match compose the
same modal; neither imports the other's UI. `ui/SettingsDialog.tsx` owns dialog
composition; `ui/components/SettingsContent.tsx` owns preference controls/navigation;
`DeckPreferences.tsx` owns one saved deck selector and its derived artwork previews.
No domain/application layer is needed: this module adapts existing preference and
artwork owners without duplicating game rules or storage.

Preferences remain owned by `infrastructure/preferences/gamePreferences.ts`.
Random is the default, invalid/missing choices normalize to Random, and valid
explicit choices survive. Changing the single selector saves the preference and
updates the faces/back below immediately. Random displays no artwork preview;
there is no separate preview selector or confirmation action. Reset restores Random. Match changes apply
next match; the concrete match deck comes from its own artwork context. Outside
matches, Random uses the existing default artwork for neutral examples.

The dark semantic tokens and `color-scheme: dark` live directly on `:root` in
`src/index.css`. HTML loads that stylesheet before app JavaScript, with no theme
class or inline color-scheme style. Legacy `fall-theme` values are ignored,
OS appearance has no owner/listener, and resetting preferences cannot switch theme.
The CSS `dark` variant always matches the root and its descendants to retain
unchanged generated primitive styles independently of OS appearance. App-owned
styles use unconditional utilities, including overrides of generated styles.

The modal retains native focus trapping, Escape/dismissal, GSAP presence cleanup,
fixed header/actions and a scrolling body within symmetric horizontal and asymmetric
vertical safe-area bounds. In-match Settings removes navigation links and explains
that play/timers continue. Board input is blocked without pausing the match.

Verification: SettingsDialog tests cover selector/preview synchronization and Random reset, and
exercise live mute, dismissal and focus return; preferences tests cover legacy,
invalid/default/reset/persistence; cardArtwork tests cover complete-deck selection;
TavernMatch integration covers current state/artwork, motion updates and next match.
Chromium at the existing port 3000 passed all ten documented landscape sizes,
legacy light startup, dialog bounds and keyboard return, plus live deck/mute/motion
changes. Physical iOS/Android, native safe areas, Safari and Firefox are untested.

Owner scope correction: the original independent preview-before-commit requirement
is superseded by the single selector behavior requested after the first implementation.
