# Roadmap

v1.5 is the first public release of the product described in the
[constitution](../.specify/memory/constitution.md). It ships as a series of spec-driven
features, each one going spec → plan → tasks → implement → PR → merge.

## Starting point (before Spec Kit)

Built without specs, on `main`, versions 0.1.0–0.2.0 in `CHANGELOG.md` (never released):
on-device Diyanet-parity times, 1076 districts, one-screen onboarding, Day Timeline, prayer
notifications (7-day window), `Chronometer` widget, qibla, kerahat, sun-driven theme,
84 tests, CI and a signed-release workflow.

Known gaps against the constitution (2026-12-09):

| Gap | Principle |
|---|---|
| `lucide-react-native` stock icons | V |
| `docs/DESIGN.md` sets touch targets at 44dp; constitution requires 48dp | VII |
| No permission explanations or "can reminders fire?" status | VI |
| Hard-coded user-facing strings outside `src/i18n/tr.ts` (alert titles, test notification) | VII |
| Uppercase labels lose Turkish casing ("YENILE", "BILDIRIMLER") | VII |

## v1.5 (first public release, owner decision 2026-12-09)

| # | Feature | Status |
|---|---|---|
| 000 | Spec Kit, constitution, `AGENTS.md`, this roadmap (`chore/spec-kit`) | Merged (PR #1) |
| 001 | Privacy proof and free dependencies: no `INTERNET` in release (CI check), location without Play Services, approximate location accepted, remove `ios/` | Merged (PR #2); phone rows 4 and 7 open (`specs/001-privacy-proof/checklists/device-validation.md`) |
| 002 | Location and qibla accuracy: containing district from OSM boundaries, uncertainty and candidates, fresh "Yenile", travel banner; own-location times for the 208 districts Diyanet does not publish (constitution v1.1.0); tilt-compensated true-north qibla | Implemented on `002-location-qibla-accuracy`; phone rows open (`specs/002-location-qibla-accuracy/checklists/device-validation.md`) |
| 003 | Design direction: a design language of its own — app icon and logo, project glyphs instead of stock icons, `DESIGN.md` revision, screen-by-screen polish, accessibility pass | Implemented on `003-design-direction`; TalkBack and the 5-person test are for the owner's phone |
| 004 | Onboarding that earns trust: permission explanations, readiness status with manufacturer guidance, test notification | Done |
| 005 | Prayer times in the notification panel: optional ongoing notification with a live countdown and the day's times, no foreground service | Done |
| 006 | Design polish: firuze palette, sentence-case labels, surface cards, daylight strip timeline, floating tab bar with glyphs, segmented control in Settings | Implemented on `006-design-polish` |
| 007 | Release v1.5.0: README, Astro landing page on GitHub Pages (built locally, no Actions), local signing key in `~/.config/kalkkil/`, `tools/release.sh`, GitHub Release with signed APK | Implemented on `007-release-site`; device checks accepted by the owner (2026-12-10) |

001 comes first because it is small and changes native dependencies that later features
build on. 002 follows because accuracy is the product's core promise (owner, 2026-12-09:
"Kişinin nerede olduğu ve namaz vakti çok doğru olmalı"). 003 comes before 004 and 005 so
that both are designed in the new language.

## Release gate

v1.5 is **not released** until 001–006 have landed and their device-validation checklists
have been run on a physical phone.

## v2 (not in v1.5, not in the code)

- prayer tracking: a tracking screen where each prayer can be marked as
  prayed ("kılındı") and the record kept on the device (owner, 2026-12-10)
- notification sounds: choice of sounds for reminders, e.g. bird song and
  similar calm options, besides adhan (owner, 2026-12-10)
- Hijri date
- English UI
- F-Droid distribution
