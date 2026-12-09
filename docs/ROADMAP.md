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
| 001 | Privacy proof and free dependencies: no `INTERNET` in release (CI check), location without Play Services, approximate location accepted, remove `ios/` | Implemented on `001-privacy-proof`; emulator rows pass, phone rows 4 and 7 open (`specs/001-privacy-proof/checklists/device-validation.md`) |
| 002 | Location and qibla accuracy: where the user is and their prayer times must be right; a correct qibla | Planned |
| 003 | Design direction: a design language of its own — app icon and logo, project glyphs instead of stock icons, `DESIGN.md` revision, screen-by-screen polish, accessibility pass | Planned |
| 004 | Onboarding that earns trust: permission explanations, readiness status with manufacturer guidance, test notification | Planned |
| 005 | Prayer times in the notification panel: optional ongoing notification with a live countdown and the day's times, no foreground service | Planned |
| 006 | Release v1.5: GitHub page (README, repo metadata, project site), screenshots, release notes, signed APK | Planned |

001 comes first because it is small and changes native dependencies that later features
build on. 002 follows because accuracy is the product's core promise (owner, 2026-12-09:
"Kişinin nerede olduğu ve namaz vakti çok doğru olmalı"). 003 comes before 004 and 005 so
that both are designed in the new language.

### 002 starting notes (from code review, 2026-12-09; to be confirmed in the spec)

- **District suggestion** picks the nearest district *reference point*, not the district the
  user is inside. Near a border, or where reference points are far from where people live,
  the wrong district can be suggested. Candidates: district boundary polygons (free data,
  on-device point-in-polygon), showing distance/confidence, asking for precise location.
- **Qibla** heading is `atan2(y, x)` on the raw magnetometer (`src/domain/qibla.ts`):
  - no tilt compensation (wrong unless the phone is perfectly flat)
  - no magnetic declination: compass points to magnetic north, qibla bearing is from true
    north (about 5–6° east across Turkey)
  - axis convention needs checking against Android's device frame
  - no calibration prompt or accuracy indicator
  Candidate: Android's rotation-vector sensor plus `GeomagneticField` declination, with an
  accuracy/calibration state, verified against a known bearing on a physical phone.
- Emulator evidence (001 validation): at Üsküdar the suggestion is "İstanbul · İl merkezi";
  the qibla dial shows north on the left in the default orientation (90° axis error);
  "Yenile" reuses a 5-minute-old fix instead of a fresh one.

## Release gate

v1.5 is **not released** until 001–005 have landed and their device-validation checklists
have been run on a physical phone.

## v2 (not in v1.5, not in the code)

- prayer tracking ("kılındı")
- Hijri date
- adhan sound
- English UI
- F-Droid distribution
