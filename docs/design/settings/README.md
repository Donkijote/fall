# Card Hall Settings

The [simplified mockup](mockup-simplified.png) guides the live Settings dialog.
The [detailed mockup](mockup-detailed.png) compares a richer material treatment
using the same layout. Both were composed in the browser over the running Hall.
The [prompt manifest](prompts.json) contains reusable briefs reconstructed from
the approved mockups.

Settings shares the [Card Hall background master](../home-lobby/background.png).
The dialog dims the live lobby behind it, including the viewport-specific Hall
painting, activity cards and HUD. It has no separate background asset.

Keep the header and actions visible while the body scrolls. Card deck previews, card
volume and mute, motion preference, Reset, and Credits & licenses are available.
The Animation Playground is development only. Help owns How to Play and Sings;
identity owns account actions; the Tavern picker owns match setup. The mockups
show some proposed preferences beyond the current controls.

See the [Settings module](../../../src/modules/settings/README.md) for the live dialog
and preference behavior. Check the dark appearance, short and narrow landscape viewports, and
keyboard dismissal and focus return to the gear when iterating.

The audio controls share a standalone brass and red wax thumb. Each has its
own illustrated blackened-iron track with a bronze rim. The volume rail scales
through the middle to preserve its ends, and the mute track gains an oxblood
tint when muted. The live controls also appear in the component
gallery.

The red fills use alpha masks traced from the painted channels. The slider mask
uses the same end slices as the rail so the curves stay aligned at different
widths.

## Shared Settings and dark-only appearance (#161)

The shared Settings dialog now opens from both the Hall gear and the live match
gear beside Leave. The existing dark OKLCH palette is the sole palette, including
startup and development previews. Appearance controls in older mockups are
superseded; no new artwork was adopted.

Cards offers one Random/named selector. Selecting a named deck saves the
preference and updates the ace, three court cards and shared back below it.
Random displays no preview, is the default/reset, and chooses a complete
deck once per match. Current-match artwork stays fixed. The owner requested this
single selector flow, superseding independent preview selection and **Use [deck]**.
The match dialog explains that changes apply next match and play/timers continue.
Navigation to Credits/development tools is available in the Hall only.

The header/footer stay fixed while the body scrolls. Chromium verification covered
all ten landscape sizes in the design standard (568×320 through 1920×1080),
keyboard Escape/focus return, live motion/mute changes and artwork stability.
Physical iOS/Android, native safe areas, Safari and Firefox remain untested.

The sole palette and browser color scheme are defined in `src/index.css` on
`:root`. HTML loads the stylesheet before app JavaScript; no dark class or inline
color-scheme style is required. Generated primitive dark utilities remain active
through the global CSS variant.
