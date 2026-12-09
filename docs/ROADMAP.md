# Roadmap

v1 is the first public release of the product described in the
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
| Release manifest declares `INTERNET` | I |
| `@react-native-community/geolocation` pulls in `play-services-location` | I |
| `lucide-react-native` stock icons | V |
| `docs/DESIGN.md` sets touch targets at 44dp; constitution requires 48dp | VII |
| No permission explanations or "can reminders fire?" status | VI |
| Unused `ios/` folder | Technical Constraints |

## v1

| # | Feature | Status |
|---|---|---|
| 000 | Spec Kit, constitution, `AGENTS.md`, this roadmap (`chore/spec-kit`) | In review |
| 001 | Privacy proof and free dependencies: no `INTERNET` in release (CI check), location without Play Services, remove `ios/` | Planned |
| 002 | Design direction: a design language of its own — app icon and logo, project glyphs instead of stock icons, `DESIGN.md` revision, screen-by-screen polish, accessibility pass | Planned |
| 003 | Onboarding that earns trust: permission explanations, readiness status with manufacturer guidance, test notification | Planned |
| 004 | Prayer times in the notification panel: optional ongoing notification with a live countdown and the day's times, no foreground service | Planned |
| 005 | Release: GitHub page (README, repo metadata, project site), screenshots, release notes, signed APK | Planned |

001 comes first because it is small and changes native dependencies that later features
build on. 002 comes before 003 and 004 so that both are designed in the new language.

## Release gate

v1 is **not released** until 001–004 have landed and their device-validation checklists
have been run on a physical phone. The version number is decided in 005.

## v2 (not in v1, not in the code)

- prayer tracking ("kılındı")
- Hijri date
- adhan sound
- English UI
- F-Droid distribution
