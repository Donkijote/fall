import projectLicense from "../../../../LICENSE?raw";
import type { Attribution } from "./attribution";
import cinzelNotice from "./notices/cinzel.txt?raw";
import splineNotice from "./notices/spline-sans.txt?raw";
import softwareNotices from "./software-notices.json";

const ccBy = "https://creativecommons.org/licenses/by/3.0/";
const sourceRoot = "https://github.com/Donkijote/fall/blob/develop/";
const evidencePages: Record<string, string> = {
  hall: "docs/design/home-lobby/prompts.json",
  tavern: "docs/design/tavern-match/prompts.json",
  "clean-table-plaque": "docs/design/tavern-match/prompts.json",
  "matching-card-frame": "docs/design/tavern-match/prompts.json",
  "pair-scroll": "docs/design/sings-celebration/prompts.json",
  "patrol-march": "docs/design/sings-celebration/prompts.json",
  "watchtower-lookout": "docs/design/sings-celebration/prompts.json",
  "register-board": "docs/design/sings-celebration/prompts.json",
  "big-house-manor": "docs/design/sings-celebration/prompts.json",
  "small-house-lodge": "docs/design/sings-celebration/prompts.json",
  "three-kind-counters": "docs/design/sings-celebration/prompts.json",
  "three-kind-heraldry": "docs/design/sings-celebration/prompts.json",
  archive: "docs/design/how-to-play/prompts.json",
  sings: "docs/design/sings-reference/prompts.json",
  controls: "src/components/README.md",
  credits: "docs/design/credits-licenses/prompts.json",
  login: "docs/design/login/prompts.json",
  cards: "docs/design/card-deck/prompts.json",
  geometry: "src/assets/lobby/card-hall/icons/README.md",
  effects: "src/assets/effects",
  "public-icons": "public",
};
const iconGroups = [
  {
    creator: "Lorc",
    icons: [
      "visored-helm",
      "scroll-unfurled",
      "envelope",
      "cog",
      "cut-diamond",
      "scales",
      "wingfoot",
      "padlock",
      "jeweled-chalice",
      "crossed-swords",
      "wooden-door",
      "cross-mark",
      "trophy",
      "hunting-horn",
    ],
  },
  {
    creator: "Delapouite",
    icons: [
      "two-coins",
      "three-friends",
      "wood-club",
      "plain-arrow",
      "sparkles",
      "stairs",
      "round-table",
      "wooden-chair",
    ],
  },
  { creator: "Faithtoken", icons: ["card-pick", "card-draw"] },
  { creator: "Sbed", icons: ["electric"] },
  { creator: "Skoll", icons: ["rank-1", "open-palm"] },
];

export const iconAttributions: Attribution[] = iconGroups.map(({ creator, icons }) => ({
  id: `game-icons-${creator.toLowerCase()}`,
  name: icons.map((icon) => icon.replaceAll("-", " ")).join(" · "),
  creator,
  files: icons.map((icon) =>
    icon === "wingfoot" ? "src/assets/branding/wingfoot.svg" : `src/assets/**/${icon}.svg`,
  ),
  source: `https://game-icons.net/1x1/${creator.toLowerCase()}/${icons[0]}.html`,
  license: "Creative Commons Attribution 3.0 Unported (CC BY 3.0)",
  licenseUrl: ccBy,
  notice: `Icons made by ${creator} for Game-icons.net. Licensed under CC BY 3.0.`,
  modifications:
    "Source silhouettes are retained. Fall applies its own colors and gradients through masks.",
  provenance: "third-party",
  evidence: "src/assets/{icons,login/icons,lobby/card-hall/icons,lobby/tavern-match}/README.md",
}));

export const fontAttributions: Attribution[] = [
  {
    id: "cinzel",
    name: "Cinzel",
    creator: "Natanael Gama · The Cinzel Project Authors",
    files: ["src/assets/fonts/Cinzel-Variable.ttf"],
    source: "https://github.com/NDISCOVER/Cinzel",
    license: "SIL Open Font License 1.1",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/cinzel/OFL.txt",
    notice: cinzelNotice,
    modifications:
      "Self-hosted official Google Fonts variable TTF; Fall does not modify the font sources.",
    provenance: "third-party",
    evidence:
      "Official google/fonts Cinzel METADATA.pb and OFL.txt verified 2026-11-17. Pinned binary and unchanged OFL notice verified 2026-11-21; src/assets/fonts/sources.json and README.md.",
  },
  {
    id: "spline-sans",
    name: "Spline Sans",
    creator: "Eben Sorkin · Mirko Velimirović · The Spline Sans Project Authors",
    files: ["src/assets/fonts/SplineSans-Variable.ttf"],
    source: "https://github.com/SorkinType/SplineSans",
    license: "SIL Open Font License 1.1",
    licenseUrl: "https://github.com/google/fonts/blob/main/ofl/splinesans/OFL.txt",
    notice: splineNotice,
    modifications:
      "Self-hosted official Google Fonts variable TTF; Fall does not modify the font sources.",
    provenance: "third-party",
    evidence:
      "Official google/fonts Spline Sans METADATA.pb and OFL.txt verified 2026-11-17. Pinned binary and unchanged OFL notice verified 2026-11-21; src/assets/fonts/sources.json and README.md.",
  },
];

type ArtworkRecord = Pick<Attribution, "id" | "name" | "files" | "evidence" | "provenance"> &
  Partial<Attribution>;

const artworkRecords: ArtworkRecord[] = [
  {
    id: "credits",
    name: "Credits atelier",
    files: ["src/assets/credits/*.webp"],
    provenance: "generated",
    creator: "Generated with OpenAI ImageGen for Fall",
    evidence:
      "Generated 2026-11-18 with built-in ImageGen. The Card Hall and rulebook archive were palette/material references; the atelier landscape and dedicated phone/tablet recompositions were generated as standalone backgrounds. Provider model ID is not exposed by the tool. Prompts and exports: docs/design/credits-licenses/prompts.json.",
    modifications:
      "Landscape export retained for #137; obsolete portrait phone/tablet exports removed 2026-11-20. Original generation evidence: docs/artwork-provenance/retired-portrait-exports.json.",
  },
  {
    id: "hall",
    modifications:
      "Portrait-only runtime backgrounds retired in #137 on 2026-11-20. Historical prompts and edits: docs/artwork-provenance/retired-portrait-exports.json. Retained landscape artwork and permission status are unchanged.",
    name: "Card Hall paintings and Traveller portrait",
    files: ["src/assets/lobby/card-hall/*.webp"],
    evidence: "docs/design/home-lobby/prompts.json; src/assets/lobby/card-hall/README.md",
    provenance: "generated",
  },
  {
    id: "tavern",
    modifications:
      "Portrait-only runtime backgrounds retired in #137 on 2026-11-20. Historical prompts and edits: docs/artwork-provenance/retired-portrait-exports.json. Retained landscape artwork and permission status are unchanged.",
    name: "Tavern paintings, table and match props",
    files: ["src/assets/lobby/tavern/*", "src/assets/lobby/tavern-match/*.{webp,png}"],
    evidence:
      "docs/design/tavern/prompts.json; docs/design/tavern-match/prompts.json (includes supplied references)",
    provenance: "generated",
  },
  {
    id: "clean-table-plaque",
    name: "Clean-table and perfect-table bonus plaque",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/lobby/tavern-match/clean-table-plaque.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated and approved 2026-11-23 using built-in image_gen; model ID is not exposed. The edit used the shipped brass frame, seat plaque and primary-button artwork as direct style references. Original prompt, final refinement, references, selected master and export: docs/design/tavern-match/prompts.json. The rejected first draft is not shipped. The same approved plaque is reused for perfect-table awards without a new generation. Provider-term review is separate and pending.",
    modifications:
      "Resized the selected standalone 1536 × 1024 master to 768 × 512 WebP at quality 87 with alpha quality 100; preserved the full composition and transparency without cropping, recoloring or painted labels.",
  },
  {
    id: "pair-scroll",
    name: "Pair declaration scroll and two companions",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/sings-celebration/pair/*.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID was not exposed. The owner selected storyboard A for Pair and authorized separate layers and the unfurl/meeting/roll-up choreography, with only the Sing name. Final Pair artwork and playground motion were approved by the owner on 2026-11-30, including mirrored figure placement and roll-up without a character fade. Adopted by the live local match on 2026-12-01. Exact prompts, source references, right-figure background-removal refinement, master hashes and exports are recorded in docs/design/sings-celebration/prompts.json. Provider-term review remains separate and pending.",
    modifications:
      "Five independently generated standalone RGBA layers: parchment/landscape, upper roller, sealed lower roller and two companions. Runtime exports proportionally fit transparent 640×800, 800×120, 800×240 and 480×720 canvases as WebP quality 90, alpha quality 100. Only empty margins of standalone roller assets are trimmed; no illustration is cropped from a mockup. Figures and rollers are composed and animated with GSAP; the Pair title is live Cinzel text. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "patrol-march",
    name: "Patrol guards, cloaks, boots and cobbled path",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/sings-celebration/patrol/*.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID was not exposed. The owner approved the Patrol-only side-on marching direction before generation: three guards, staggered steps, swaying cloaks, light dust and the Sing name. Six standalone layers were generated using the approved Pair companion as a materials reference and the lead guard as the matching guard reference. Exact prompts, source references, hashes and exports are in docs/design/sings-celebration/prompts.json. Final Patrol artwork and playground motion were approved by the owner on 2026-11-30, including the steady pass and trailing title/floor fade. Adopted by the live local match on 2026-12-01; separate provider-term review remains pending.",
    modifications:
      "Proportionally fitted complete standalone masters to transparent runtime canvases: three torsos at 512×768, one reusable leg at 256×1024, one reusable cloak at 384×512 and the path at 1024×256. WebP quality 88, alpha quality 100. No mockup crops, recoloring or painted labels. GSAP composes opposed leg swings, staggered body lift, cloak sway, marching traversal and decorative DOM dust. Patrol is live Cinzel text. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "watchtower-lookout",
    name: "Watchtower stonework, low mist and pennant",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/sings-celebration/watchtower/*.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID was not exposed. The owner approved Watchtower's own mist reveal, lookout lantern sweep and stirring pennant before generation. Three independent standalone RGBA layers use the approved Pair companion only as a painterly materials reference; the pennant uses the new tower for materials/attachment reference. Actual prompts, reference roles, source/export hashes and settings are recorded in docs/design/sings-celebration/prompts.json. Final Watchtower artwork and playground motion were approved by the owner on 2026-11-30, including fog drift through the complete exit fade. Adopted by the live local match on 2026-12-01; separate provider-term review remains pending.",
    modifications:
      "Proportionally fitted complete masters to transparent WebP canvases at quality 88 and alpha quality 100: tower 640×800, mist 1024×256 and pennant 384×128. No cropping, recoloring or painted text. Two copies of the mist drift independently; GSAP animates the tower, pennant, live Watchtower title, and DOM lantern glow/sweep anchored to the illustrated aperture. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "register-board",
    name: "Register board, rank plaques and wax seal",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/sings-celebration/register/*.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID not exposed. The owner approved the rank-registration storyboard before implementation. Five standalone RGBA layers were generated from that reference: empty board, 12/crown, 11/horse and 1/radial plaques, and wax seal. Exact prompts, reference, source/export hashes and settings are in docs/design/sings-celebration/prompts.json. The owner approved final Register artwork and motion on 2026-11-30, including refined plaque alignment and the downward exit fade. Adopted by the live local match on 2026-12-01; separate provider-term review remains pending.",
    modifications:
      "Proportionally fitted complete standalone masters to transparent WebP canvases at quality 88 and alpha quality 100: board 960×576, plaques 200×360 each and seal 160×160. No mockup crops or recoloring. GSAP animates plaque registration, three seal stamps, withdrawal and downward board fade. REGISTER is live Cinzel text; illustrated ranks are fixed combination iconography, without player suits or scores. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "big-house-manor",
    name: "Big House manor, kings, cloaks, door and Ace crest",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/sings-celebration/big-house/*.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID not exposed. The owner approved the Big House manor storyboard and revised the choreography to stationary kings revealed behind swinging doors before runtime generation. Seven standalone layers use that storyboard as a reference: manor, door leaf, two kings, two cloaks and Ace crest. Exact prompts, reference roles, source/export hashes and export settings are recorded in docs/design/sings-celebration/prompts.json. The owner approved final Big House artwork and motion on 2026-11-30. Adopted by the live local match on 2026-12-01; separate provider-term review remains pending.",
    modifications:
      "Complete independent masters exported as transparent WebP at quality 88 and alpha quality 100: manor 1024×640, door 320×640, kings 384×768 each, cloaks 384×640 each and crest 320×320. Only the standalone door's empty alpha margin is trimmed and its full silhouette normalized to the hinged frame; other exports proportionally fit transparent canvases. No mockup crops. One door leaf is mirrored for its counterpart; GSAP animates hinged doors, separate cloaks, doorway light, masked crest highlight, live Cinzel title and the manor's downward exit. King bodies remain stationary. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "small-house-lodge",
    name: "Small House lodge, knights, shutter and chimney smoke",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/sings-celebration/small-house/*.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID not exposed. The owner approved Small House's knight-lodge storyboard before runtime generation: stationary knights revealed by window shutters, warm light and drifting chimney smoke. Six independent standalone layers use that storyboard as a reference, including a warm lantern-lit tavern interior added after owner review. Exact prompts, reference roles, source/export hashes and settings are recorded in docs/design/sings-celebration/prompts.json. The owner approved final Small House artwork and motion on 2026-11-30, including smoke following the chimney and lantern-lit tavern interiors. Adopted by the live local match on 2026-12-01; separate provider-term review remains pending.",
    modifications:
      "Complete independent masters exported as transparent WebP at quality 88 and alpha quality 100: lodge 1024×640, shutter 256×512, knights 512×512 each, smoke 256×512 and an opaque tavern interior at 512×512. Only the standalone shutter's empty alpha margin is trimmed and its full silhouette normalized to the hinged frame; other exports proportionally fit transparent canvases. No storyboard crops. One shutter leaf is mirrored for four hinges. GSAP animates shutters, window light, live title, downward lodge fade and two smoke wisps that continue moving through their complete exit fade. Knight figures stay stationary. Owner refinement: window interiors show timber beams, a lantern and distant candle; smoke inherits the lodge’s shared translation and both finish fading together. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "three-kind-counters",
    name: "Three of a Kind wooden tavern counter",
    creator: "Generated with OpenAI image_gen for Fall",
    files: [
      "src/assets/sings-celebration/three-of-a-kind/counter.webp",
      "src/assets/sings-celebration/three-of-a-kind/counter-top.webp",
    ],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID not exposed. The owner rejected a smaller version of the heraldic treatment for five points, then approved the separate wooden-counter storyboard before implementation. An independently generated counter supplies the static fallback; a separate orthographic top-face generation supplies the three rendered cylinders. Exact prompt, approved storyboard reference, source/export hashes and settings are in docs/design/sings-celebration/prompts.json. The owner approved final artwork/motion; adopted by the live local match on 2026-12-01. Separate provider-term review remains pending.",
    modifications:
      "Complete standalone masters proportionally fitted to transparent 512×512 WebP with alpha quality 100: original counter quality 88, top-face quality 90. No mockup crops. R3F cylinders reuse the top texture with procedural wooden side grain and brass rim geometry. Programmed left/top/right paths keep counters upright while rolling on their axles and spinning around world-up, then tip late; kinematic Rapier bodies hand off to dynamic settling and table-contact force peaks. One GSAP clock drives the trace, row alignment, two-below/one-above pile centered at a shared table depth and shared downward fading exit. A full-stage canvas and padded camera keep every counter visible throughout. Procedural Web Audio clacks accompany contacts and stack landings; no external sound asset. The Sing title is live Cinzel text. No actual card ranks, suits or points are painted or awarded. On 2026-12-02, complete standalone artwork layers were also reused as decorative Sing-declaration choice thumbnails, proportionally contained without crops or new generation; see the owning prompt manifest.",
  },
  {
    id: "three-kind-heraldry",
    name: "Three of a Kind match-value shields, standards and laurels",
    creator: "Generated with OpenAI image_gen for Fall",
    files: [
      "src/assets/sings-celebration/three-of-a-kind/shield.webp",
      "src/assets/sings-celebration/three-of-a-kind/standard.webp",
      "src/assets/sings-celebration/three-of-a-kind/pole.webp",
      "src/assets/sings-celebration/three-of-a-kind/laurel.webp",
    ],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-30 with built-in OpenAI image_gen; exact model ID not exposed. The owner approved only the right match-winning column of the initial storyboard; its left five-point shield concept is rejected and unused. Four standalone layers were independently generated: matching shield, cloth standard, pole and left laurel branch. The cloth received a separate image_gen alpha-cleanup edit. Exact generation/edit prompts, reference roles, source/export hashes and settings are in docs/design/sings-celebration/prompts.json. The owner approved final artwork/motion; adopted by the live local match on 2026-12-01. Separate provider-term review remains pending.",
    modifications:
      "Transparent WebP at quality 88 and alpha quality 100: shield 384×512, cloth 384×640, pole 512×80 and laurel 384×768. Only empty alpha margin is trimmed from pole and cloth; the cloth silhouette is normalized to its hanging frame, while other full masters fit proportionally. No storyboard crops. Reuse shield three times and mirror laurel for the right side. GSAP composes unfurling/stirring cloth, laurels behind the shields, repeated masked face/border/laurel shines and DOM motes. The entire composition fades together in place with cloth still moving; no folding or downward exit. Live Cinzel title only; no match result is awarded by the preview.",
  },
  {
    id: "matching-card-frame",
    name: "Illustrated matching-card bonus frame",
    creator: "Generated with OpenAI image_gen for Fall",
    files: ["src/assets/lobby/tavern-match/matching-card-frame.webp"],
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
    evidence:
      "Generated 2026-11-23 using built-in image_gen; model ID is not exposed. The shipped brass frame was edited into a portrait card overlay with the approved bonus plaque as a direct palette reference. Prompt, input references, standalone master and export settings: docs/design/tavern-match/prompts.json. Provider-term review remains separate and pending.",
    modifications:
      "Resampled the complete 1070 × 1470 RGBA master to 504 × 704 WebP at quality 90 and alpha quality 100, normalizing to the 63:88 card ratio without cropping. The same alpha masks a GSAP light sweep. No glow, cast shadow or painted card face was added.",
  },
  {
    id: "archive",
    modifications:
      "Portrait-only runtime backgrounds retired in #137 on 2026-11-20. Historical prompts and edits: docs/artwork-provenance/retired-portrait-exports.json. Retained landscape artwork and permission status are unchanged.",
    name: "Rulebook archive",
    files: ["src/assets/rulebook/*"],
    evidence: "docs/design/how-to-play/prompts.json; src/assets/rulebook/README.md",
    provenance: "generated",
  },
  {
    id: "sings",
    modifications:
      "Portrait-only runtime backgrounds retired in #137 on 2026-11-20. Historical prompts and edits: docs/artwork-provenance/retired-portrait-exports.json. Retained landscape artwork and permission status are unchanged.",
    name: "Sings sorting table and props",
    files: ["src/assets/sings-reference/*"],
    evidence: "docs/design/sings-reference/prompts.json",
    provenance: "generated",
  },
  {
    id: "controls",
    name: "Interface frames, buttons and dividers",
    files: ["src/assets/ui/**"],
    evidence:
      "docs/design/{action-button,choice-button,text-input,arrow-divider,framed-card,player-identity,settings}/prompts.json",
    provenance: "generated",
  },
  {
    id: "login",
    name: "Login mountain castle",
    files: ["src/assets/login/mountain-castle.png"],
    evidence:
      "User confirmed on 2026-11-17: generated through Google Stitch and taken from its mockup; docs/design/login/prompts.json records the supplied image.",
    provenance: "generated",
    creator: "Generated through Google Stitch for Fall",
    source: "https://stitch.google.com/",
    licenseStatus: "provider-terms-pending",
  },
  {
    id: "cards",
    name: "Mountain Keep, Maritime Guild, and Moonlit Grove decks",
    files: ["src/assets/cards/decks/**/*.webp"],
    evidence:
      "User approved three distinct deck identities and the complete-card generation approach on 2026-11-23. Each face and back is generated as one finished image using only the newly generated approved board and full-card references. Exact model identifier was not exposed. Actual prompts, inputs, original output hashes, lossless masters, optimized exports and pending provider-term applicability are recorded in docs/design/card-deck/prompts.json and README.md.",
    provenance: "generated",
    creator: "Complete-card artwork generated with OpenAI image_gen for Fall",
    source: "https://openai.com/",
    license: "Fall proprietary artwork; provider terms subject to account review",
    licenseUrl: "https://openai.com/policies/terms-of-use/",
    licenseStatus: "provider-terms-pending",
    notice:
      "AI-generated illustrations composed for Fall. All rights reserved to the extent applicable. Generation provenance does not establish exclusive rights or third-party clearance; provider-term applicability remains under review.",
    modifications:
      "Each face and back began as a complete standalone generated image, including its own paper, border and artwork. Original-resolution lossless WebP masters and source hashes are retained. All three packs use complete-card image generation to repair corner suit symbols. Moonlit Grove swords 5–7 retain their blade variations with standardized leather grips, oak-leaf guards and acorn pommels. The Mountain Keep club-holding pose uses the 10 of Swords as a reference; edit prompts and input/output hashes are retained. Faces receive only proportional runtime export, with no code-composited symbols. The user explicitly approved back-only rotational normalization on 2026-11-23; those backs are exported losslessly and checked pixel by pixel. No new frame or labels are added. No production artwork was extracted from the comparison board.",
  },
  {
    id: "deal-card-sound",
    name: "Taking playing card - 2 (deal card)",
    files: ["src/assets/cards/deal-card.mp3"],
    evidence:
      "User supplied Pixabay item 522516 on 2026-11-18 in deal/play order. Creator and Pixabay Content License verified from the item's official page. Original download date and any file edits are not recorded.",
    provenance: "third-party",
    creator: "OxidVideos",
    source:
      "https://pixabay.com/es/sound-effects/pel%C3%ADculas-y-efectos-especiales-taking-playing-card-2-522516/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Taking playing card - 2 by OxidVideos, obtained from Pixabay.",
    modifications:
      "Used as a card-dealing sound effect. Any edits to the original download are not recorded.",
  },
  {
    id: "play-card-sound",
    name: "Taking playing card 3 (play card)",
    files: ["src/assets/cards/play-card.mp3"],
    evidence:
      "User supplied Pixabay item 522513 on 2026-11-18 in deal/play order. Creator and Pixabay Content License verified from the item's official page. Original download date and any file edits are not recorded.",
    provenance: "third-party",
    creator: "OxidVideos",
    source:
      "https://pixabay.com/es/sound-effects/pel%C3%ADculas-y-efectos-especiales-taking-playing-card-3-522513/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Taking playing card 3 by OxidVideos, obtained from Pixabay.",
    modifications:
      "Used as a card-playing sound effect. Any edits to the original download are not recorded.",
  },
  {
    id: "freeze-capture-sound",
    name: "Ice and mud",
    files: ["src/assets/audio/captures/frozen-card-effect.mp3"],
    creator: "Irhouen",
    source: "https://pixabay.com/es/sound-effects/naturaleza-ice-and-mud-619090/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Ice and mud by Irhouen, obtained from Pixabay.",
    modifications:
      "Playground audition: excerpt 1.400–1.950 s; linear gain 0.55; 0.035 s fade in and 0.09 s fade out; mono 44.1 kHz MP3 at 128 kbit/s. See edits.json for source fingerprint.",
    provenance: "third-party",
    evidence:
      "User supplied original MP3 and specific Pixabay item URL on 2026-11-18. Source hash, selected interval, attenuation and fades recorded in src/assets/audio/captures/edits.json. Original download record not supplied. Creator and Content License verified on the Russian-language official page for the same Pixabay item 619090 on 2026-11-18; the supplied Spanish page was unavailable. Verification URL recorded in edits.json.",
  },
  {
    id: "shatter-capture-sound",
    name: "Chunks of Ice Shattering | Ice Blocks Breaking",
    files: ["src/assets/audio/captures/break-frozen-card.mp3"],
    creator: "Lesiakower",
    source:
      "https://pixabay.com/es/sound-effects/pel%C3%ADculas-y-efectos-especiales-chunks-of-ice-shattering-ice-blocks-breaking-466220/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Chunks of Ice Shattering | Ice Blocks Breaking by Lesiakower, obtained from Pixabay.",
    modifications:
      "Playground audition: card-contact layer mixed underneath ice at playback gain 0.22 (normal card contact 0.7); ice excerpt 5.735–6.400 s; linear gain 0.45; 0.002 s fade in and 0.1 s fade out; mono 44.1 kHz MP3 at 128 kbit/s. See edits.json for source fingerprint.",
    provenance: "third-party",
    evidence:
      "User supplied original MP3 and specific Pixabay item URL on 2026-11-18. Source hash, selected interval, attenuation and fades recorded in src/assets/audio/captures/edits.json. Original download record not supplied. Creator and Content License identified on the official item page on 2026-11-18.",
  },
  {
    id: "simple-capture-sound",
    name: "Whip Crack 02",
    files: [
      "src/assets/audio/captures/simple-capture.mp3",
      "src/assets/audio/captures/capture-flight.mp3",
    ],
    creator: "Universfield",
    source:
      "https://pixabay.com/es/sound-effects/pel%C3%ADculas-y-efectos-especiales-whip-crack-02-244949/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Whip Crack 02 by Universfield, obtained from Pixabay.",
    modifications:
      "Playground audition: movement excerpt 0.080–0.395 s at gain 2.5 with 15/25 ms fades, and contact excerpt 0.395–0.715 s at gain 0.65; 0.002 s fade in and 0.06 s fade out; mono 44.1 kHz MP3 at 128 kbit/s. See edits.json for source fingerprint.",
    provenance: "third-party",
    evidence:
      "User supplied original MP3 and specific Pixabay item URL on 2026-11-18. Source hash, selected interval, attenuation and fades recorded in src/assets/audio/captures/edits.json. Original download record not supplied. Creator and Content License identified on the official item page on 2026-11-18.",
  },
  {
    id: "heat-transfer-sound",
    name: "Fire Sound Effects (heat transfer)",
    files: ["src/assets/audio/captures/heat-transfer.mp3"],
    creator: "Alice_soundz",
    source:
      "https://pixabay.com/es/sound-effects/pel%C3%ADculas-y-efectos-especiales-fire-sound-effects-224089/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Fire Sound Effects by Alice_soundz, obtained from Pixabay.",
    modifications:
      "Also plays during the Flame impact hover, overlapping flight wind before earth contact. Heat-transfer audition: excerpt 0.700–2.400 s from the first fire burst; linear gain 0.5; 25 ms fade in and 500 ms fade out; mono 44.1 kHz MP3 at 128 kbit/s. Playback gain 0.6 during the precontact lift, with a later card-contact layer at gain 0.22. See edits.json for source fingerprint and export details.",
    provenance: "third-party",
    evidence:
      "User supplied original fire-card.mp3 and specific Pixabay item 224089 URL on 2026-11-18. Creator and Content License verified on the English-language official item page; verification URL recorded in src/assets/audio/captures/edits.json. Original download certificate/date not supplied.",
  },
  {
    id: "flame-buildup-sound",
    name: "Blizzard Wind (flame flight)",
    files: ["src/assets/audio/captures/flame-rise.mp3"],
    creator: "DRAGON-STUDIO",
    source: "https://pixabay.com/es/sound-effects/naturaleza-blizzard-wind-463217/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Blizzard Wind by DRAGON-STUDIO, obtained from Pixabay.",
    modifications:
      "Flame audition: rising wind excerpt 6.100–7.500 s; gain 0.4; 90 ms fade in and 150 ms fade out; mono 44.1 kHz MP3 at 160 kbit/s. Playback gain 0.55 from hand release until contact, overlapping the hover fire; loops for slower playback and stops at contact. See edits.json for source fingerprint.",
    provenance: "third-party",
    evidence:
      "User supplied blizzard.mp3 and Pixabay item 463217 URL on 2026-11-18. Creator and Content License verified on the official item page. Original download certificate/date not supplied.",
  },
  {
    id: "flame-earth-impact-sound",
    name: "Earth Spell Impact (flame impact and rumble)",
    files: ["src/assets/audio/captures/flame-impact.mp3"],
    creator: "DRAGON-STUDIO",
    source: "https://pixabay.com/es/sound-effects/horror-earth-spell-impact-478381/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
    licenseStatus: "source-verified",
    notice: "Earth Spell Impact by DRAGON-STUDIO, obtained from Pixabay.",
    modifications:
      "Flame audition: excerpt 2.500–4.900 s, 30 Hz high-pass, gain 0.42, 12 ms fade in and 600 ms fade out. Starts at contact; fire plays separately during the hover. Mono export limited to 0.7 without makeup gain; 44.1 kHz MP3 at 160 kbit/s. Playback gain 0.5. Exact filter and source hash are in edits.json.",
    provenance: "third-party",
    evidence:
      "User supplied earth-shake.mp3 and Pixabay item 478381 URL on 2026-11-18. Creator and Content License verified on the official item page. Original download certificate/date not supplied.",
  },
  {
    id: "geometry",
    name: "Help and Log out icons",
    files: [
      "src/assets/lobby/card-hall/icons/help.svg",
      "src/assets/lobby/card-hall/icons/logout.svg",
    ],
    evidence: "Card Hall icon README documents Help and Log out as project-drawn",
    provenance: "original",
  },
  {
    id: "effects",
    name: "Foreground mask and ember effect",
    files: ["src/assets/login/foreground-mask.svg", "src/assets/effects/ember.svg"],
    evidence:
      "User confirmed the foreground mask and ember SVG were generated on 2026-11-17; generation provider and original records are not yet recorded.",
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
  },
  {
    id: "public-icons",
    name: "App icons and favicon exports",
    files: ["public/*.{png,svg,ico}"],
    evidence:
      "User confirmed the current app icons/favicons were generated on 2026-11-17. Generation provider and mapping of individual exports to the original master remain to be recorded.",
    provenance: "generated",
    licenseStatus: "provider-terms-pending",
  },
];

export const artworkAttributions: Attribution[] = artworkRecords.map((entry) => ({
  creator:
    entry.provenance === "generated"
      ? "Generated artwork prepared for Fall"
      : entry.provenance === "original"
        ? "Fall project"
        : "Source awaiting confirmation",
  source: `${sourceRoot}${evidencePages[entry.id]}`,
  license:
    entry.provenance === "unresolved"
      ? "License awaiting confirmation"
      : "Project provenance record; no third-party license grant asserted",
  notice:
    entry.provenance === "unresolved"
      ? "Attribution details are being verified."
      : "Original and generated artwork provenance is recorded separately from third-party licenses.",
  modifications:
    "Runtime assets may be resized, converted to WebP, masked or tinted. See the source record for individual export details.",
  ...(entry.provenance === "generated" ? { licenseStatus: "provider-terms-pending" as const } : {}),
  ...entry,
}));

export const creditsInventory = {
  project: {
    name: "Fall",
    creator: "Donkijote",
    source: "https://github.com/Donkijote/fall",
    license: "Proprietary · All rights reserved",
    notice: projectLicense,
  },
  artwork: artworkAttributions,
  icons: iconAttributions,
  fonts: fontAttributions,
  software: softwareNotices,
};
