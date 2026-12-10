# Implementation Plan: Location and Qibla Accuracy

**Branch**: `002-location-qibla-accuracy` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-location-qibla-accuracy/spec.md`

## Summary

Answer "which district am I in" from OpenStreetMap district boundaries shipped with the app,
instead of the nearest Diyanet reference point. A dev-time tool builds a simplified, encoded
boundary table (ODbL) and gives the 208 districts Diyanet does not publish their own
coordinate, expressed in Diyanet's reference frame and validated on the 868 published ones. A
pure domain function returns the containing district, whether it is certain, and candidates.
"Yenile" always takes a fresh fix; opening the app quietly checks for travel and offers a
switch. Stored selections are migrated to the new coordinates. The qibla compass moves to a
small Kotlin module (gravity + magnetic vectors, accuracy, display rotation, Android's
`GeomagneticField` declination) with tilt-compensated heading math in tested TypeScript.
Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.0 (strict), Kotlin (AGP from RN 0.76), Node 20 for tools

**Primary Dependencies**: React Native 0.76.9, `adhan` (unchanged), `react-native-permissions` 5; removed: `react-native-sensors`

**Storage**: existing key-value storage; new keys `travel.lastCheckAt`, `travel.dismissed`; stored coordinate migrated (Decision 6)

**Testing**: Jest (`TZ=Europe/Istanbul`) for domain (locate, qibla math, districts data); emulator and phone checklist in [quickstart.md](quickstart.md)

**Target Platform**: Android 7.0+ (minSdk 24), targetSdk 34, compileSdk 36

**Project Type**: mobile app (React Native bare, Android only)

**Performance Goals**: suggestion warm path median ≤ 126 ms on the emulator (SC-007); travel banner ≤ 10 s after open (SC-006a); compass updates ~60 ms

**Constraints**: no network in the app; no background location; no new permissions; APK growth < 2 MB from boundaries; ODbL attribution; Diyanet parity for published districts

**Scale/Scope**: ~970 district polygons; 2 generated data files; 1 tool; 1 Kotlin module (~150 lines); 1 new domain module; ~8 edited files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Pre-design | Post-design |
|---|---|---|---|
| I. Private by Proof, Free by Design | No network in app; location stays on phone; free deps | Pass: OSM used only by a dev tool | Pass: boundaries bundled; ODbL is a free license; `react-native-sensors` removed (Decision 8) |
| II. Same Minute as Diyanet (v1.1.0) | Published districts ±1 min; calculated districts from own documented location, with a note | Pass: spec FR-005/005a/006 | Pass: published coordinates untouched; Decision 5 validated on published set; note via i18n |
| III. Reliable Without Opening the App | No foreground service / background work | Pass | Pass: travel check only in foreground; compass stops on pause |
| IV. Fewer, Finished Features | Only spec scope | Pass | Pass: banner, note, hints only; no redesign |
| V. Design language | Tokens only, DESIGN.md | Pass | Pass: existing components reused; visual work deferred to 003 |
| VI. Onboarding That Earns Trust | Works without permission; never blocks | Pass | Pass: candidates list and search remain; travel check never asks |
| VII. Clear for Everyone | Turkish from i18n, 48dp, contrast | Pass | Pass: Decision 10 strings in `tr.ts` |
| VIII. Tested Quality | Domain unit tests; strict TS | Pass | Pass: contracts list test obligations (SC-001–004) |
| Technical Constraints | Android only, MIT-compatible | Pass | Pass: ODbL limited to the derived data file |
| Workflow | Spec Kit, branch, PR | Pass | Pass |

No violations; Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/002-location-qibla-accuracy/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── district-locate.md
│   ├── compass-native.md
│   └── build-boundaries.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
tools/
├── build-boundaries.mjs                  # new: OSM → boundaries.ts, osm entries in districts.ts, report
└── build-districts.mjs                   # keeps osm lines; drops nearestDistrict template

src/data/
├── districts.ts                          # regenerated: source field, 208 own coordinates, no nearestDistrict
├── boundaries.ts                         # new, generated (ODbL)
└── BOUNDARIES-LICENSE.md                 # new

src/domain/
├── district-locate.ts                    # new: containment, certainty, candidates
└── qibla.ts                              # tilt-compensated azimuth, rotation, declination, reliability

src/services/
├── location.ts                           # fresh option, suggestion, checkTravel, reconcileStoredDistrict
├── compass.ts                            # new: typed wrapper around the Compass native module
└── storage.ts                            # travel keys

src/features/onboarding/OnboardingScreen.tsx  # uncertain marking, candidates, calculated note
src/screens/HomeScreen.tsx                    # travel banner, calculated note
src/screens/SettingsScreen.tsx                # fresh Yenile, candidates, note, OSM attribution
src/screens/QiblaScreen.tsx                   # Compass module, hints, no-sensor bearing
src/i18n/tr.ts                                # new strings
App.tsx (or start-up path)                    # reconcileStoredDistrict before scheduling

android/app/src/main/java/com/kalkkil/compass/
├── CompassModule.kt                      # new
└── CompassPackage.kt                     # new; registered in MainApplication.kt

__tests__/domain/
├── district-locate.test.ts               # new (SC-001, SC-002)
├── districts.test.ts                     # + calculated-entry checks (SC-003a)
├── qibla.test.ts                         # + tilt/rotation/reliability (SC-004)
└── diyanet.test.ts                       # unchanged, must pass

docs/
├── DECISIONS.md                          # + 11. İlçe sınırları ve hesaplanan ilçeler
├── data/boundaries-report.md             # new, generated
└── ROADMAP.md                            # 001 merged; 002 status
README.md, AGENTS.md, CHANGELOG.md        # wording, attribution, changes
```

**Structure Decision**: Existing layout. Pure logic in `src/domain/`, generated data in
`src/data/`, native code in its own package next to `location/`.

## Complexity Tracking

Empty: no constitution violations.
