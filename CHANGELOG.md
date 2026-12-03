### CHANGELOG

## [Unreleased]

### Added

- Explicit `release/hotfix` labeling and preparation for main-based patch releases ([#177](https://github.com/Donkijote/fall/pull/177)).

## [0.4.0]

### Added

- Stable release preparation with verified version/changelog commits and mandatory signed tags.
- Development snapshot synchronization that preserves planned versions after hotfixes.
- A developer and agent release runbook covering deployment verification and recovery.

## [0.3.0]

### Added

- Redesigned Card Hall home, login, Tavern format picker, match lobby, and playable Tavern table ([#94](https://github.com/Donkijote/fall/pull/94), [#98](https://github.com/Donkijote/fall/pull/98), [#100](https://github.com/Donkijote/fall/pull/100), [#107](https://github.com/Donkijote/fall/pull/107), [#115](https://github.com/Donkijote/fall/pull/115), [#118](https://github.com/Donkijote/fall/pull/118), [#119](https://github.com/Donkijote/fall/pull/119)).
- Illustrated How to Play rulebook, standalone Sings reference, redesigned Settings, and Credits and Licenses screen ([#108](https://github.com/Donkijote/fall/pull/108), [#110](https://github.com/Donkijote/fall/pull/110), [#112](https://github.com/Donkijote/fall/pull/112), [#131](https://github.com/Donkijote/fall/pull/131)).
- Three original card decks and development-only animation/component galleries ([#91](https://github.com/Donkijote/fall/pull/91), [#123](https://github.com/Donkijote/fall/pull/123), [#152](https://github.com/Donkijote/fall/pull/152)).
- Earned-point travel, clean-table capture and table-deal bonus feedback, capture sounds, and winning Sing celebrations ([#134](https://github.com/Donkijote/fall/pull/134), [#141](https://github.com/Donkijote/fall/pull/141), [#151](https://github.com/Donkijote/fall/pull/151), [#154](https://github.com/Donkijote/fall/pull/154)).
- Tauri packaging and validation work for macOS, iOS, and Android ([#146](https://github.com/Donkijote/fall/pull/146), [#159](https://github.com/Donkijote/fall/pull/159)).

### Changed

- Modernized dependencies and rebuilt the shared UI with shadcn components, then standardized playground layouts and controls ([#88](https://github.com/Donkijote/fall/pull/88), [#90](https://github.com/Donkijote/fall/pull/90), [#153](https://github.com/Donkijote/fall/pull/153), [#157](https://github.com/Donkijote/fall/pull/157)).
- Adopted landscape-first layouts, dark-only appearance, shared deck/settings controls, and improved Tavern overlays and score display ([#121](https://github.com/Donkijote/fall/pull/121), [#145](https://github.com/Donkijote/fall/pull/145), [#162](https://github.com/Donkijote/fall/pull/162)).
- Polished GSAP screen transitions and reduced-motion match presentation ([#135](https://github.com/Donkijote/fall/pull/135), [#160](https://github.com/Donkijote/fall/pull/160)).
- Moved hosting from GitHub Pages to Cloudflare, separated previews from tagged production releases, and automated PR preview updates/cleanup ([#96](https://github.com/Donkijote/fall/pull/96), [#97](https://github.com/Donkijote/fall/pull/97), [#133](https://github.com/Donkijote/fall/pull/133)).

### Fixed

- Corrected Sing scoring and capture accounting ([#114](https://github.com/Donkijote/fall/pull/114)).
- Prevented background-tab gameplay stalls and desynchronized card animations/audio on resume ([#158](https://github.com/Donkijote/fall/pull/158)).
- Restored the Cloudflare preview cleanup trigger and corrected release-checkout authentication ([#163](https://github.com/Donkijote/fall/pull/163), [#166](https://github.com/Donkijote/fall/pull/166)).

## [0.2.0]

### Added

- Animated collection of captured cards from the table ([#67](https://github.com/Donkijote/fall/pull/67)).

### Changed

- Refactored the player layout ([#71](https://github.com/Donkijote/fall/pull/71)).
- Made release sync wait for the main PR to merge before updating its branch ([#66](https://github.com/Donkijote/fall/pull/66)).

### Fixed

- Corrected the game-over message ([#70](https://github.com/Donkijote/fall/pull/70)).

## [0.1.5]

### Changed

- Updated release-sync PR permissions, enabled auto-merge for the main sync PR, and added the sync-branch reset step ([#59](https://github.com/Donkijote/fall/pull/59), [#60](https://github.com/Donkijote/fall/pull/60), [#62](https://github.com/Donkijote/fall/pull/62)).

## [0.1.4]

This version is recorded in [main sync PR #63](https://github.com/Donkijote/fall/pull/63); its tag and published GitHub release are not currently available. The changes below are reconstructed from main's history between `v0.1.3` and that sync commit.

### Changed

- Updated workspace version-bump invocation and package-version reading in release sync, and labeled the generated main PR as internal ([#58](https://github.com/Donkijote/fall/pull/58)).

## [0.1.3]

### Added

- Sings sheet and Rules screen ([#44](https://github.com/Donkijote/fall/pull/44), [#45](https://github.com/Donkijote/fall/pull/45)).
- Interactive dealer selection and card-to-table play animation ([#50](https://github.com/Donkijote/fall/pull/50), [#54](https://github.com/Donkijote/fall/pull/54)).
- GitHub issue-to-PR helper command ([#47](https://github.com/Donkijote/fall/pull/47)).

## [0.1.2]

### Changed

- Reworked label-driven release versioning, GPG tag-signing configuration, and release-to-main/develop synchronization ([#38](https://github.com/Donkijote/fall/pull/38), [#39](https://github.com/Donkijote/fall/pull/39), [#40](https://github.com/Donkijote/fall/pull/40), [#41](https://github.com/Donkijote/fall/pull/41)).

## [0.1.1]

### Changed

- Set the browser page title to The Fall ([#35](https://github.com/Donkijote/fall/pull/35)).

### Fixed

- Configured the Vite asset base and router basename for GitHub Pages hosting, and adjusted build-report trigger scope ([#35](https://github.com/Donkijote/fall/pull/35)).

## [0.1.0]

### Added

- [Setup Project #1](https://github.com/Donkijote/fall/pull/2)
- [Setup Domain #3](https://github.com/Donkijote/fall/pull/6)
- [Cards Designs #4](https://github.com/Donkijote/fall/pull/7)
- [Table Designs #8](https://github.com/Donkijote/fall/pull/10)
- [Setup Layout #5](https://github.com/Donkijote/fall/pull/12)
- [Welcome Modal and User Details #16](https://github.com/Donkijote/fall/pull/18)
- [Setup Bots #13](https://github.com/Donkijote/fall/pull/19)
- [Players Avatars #17](https://github.com/Donkijote/fall/pull/20)
- [Improve Responsiveness #11](https://github.com/Donkijote/fall/pull/21)
- [Add Finish Game Modal #22](https://github.com/Donkijote/fall/pull/23)
- [Improve Clean Table Rule #25](https://github.com/Donkijote/fall/pull/26)
- [Last Cards on Table #24](https://github.com/Donkijote/fall/pull/27)

### Fixed

- [Fix build-report workflow #9](https://github.com/Donkijote/fall/pull/15)
