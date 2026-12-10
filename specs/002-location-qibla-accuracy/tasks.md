---

description: "Task list for 002 Location and Qibla Accuracy"
---

# Tasks: Location and Qibla Accuracy

**Input**: Design documents from `specs/002-location-qibla-accuracy/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Constitution VIII requires unit tests for pure logic. Domain tests are written
before the code they cover. Native and UI behaviour is covered by the device-validation
checklist.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested
on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

## Path Conventions

Single React Native project: `src/`, `__tests__/`, `android/app/src/`, `tools/`, `docs/` at
the repository root.

---

## Phase 1: Setup

**Purpose**: Validation material the feature reports into

- [X] T001 [P] Create `specs/002-location-qibla-accuracy/checklists/device-validation.md` from quickstart.md §2 and §3 (columns: #, device, scenario, expected, result, date, notes; results empty)
- [X] T002 [P] Create `__tests__/fixtures/known-places.ts` with ≥ 30 hand-picked real places and their expected district (province, name), independent of OSM: incl. Üsküdar 41.0255, 29.0280 → ÜSKÜDAR; Kadıköy iskele, Beşiktaş iskele, Taksim (BEYOĞLU), Sultanahmet (FATİH), Kızılay (ÇANKAYA), Konak meydanı (KONAK), Seyhan köprüsü (SEYHAN), one real place inside each of the 21 calculated İstanbul districts, one central district per 10 non-metropolitan provinces, and 20 points within 500 m of a border (SC-001). Done: border points are generated in `district-locate.test.ts` from the boundary data (300 m each side of shared edges), because hand-picked border truth from memory is not reliable

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: District boundaries on the phone; every story reads them

**⚠️ CRITICAL**: US1 and US2 cannot start until `src/data/boundaries.ts` exists

- [X] T003 Create `tools/build-boundaries.mjs` fetch stage per contracts/build-boundaries.md and research.md Decision 1: Overpass queries for Turkey `boundary=administrative` `admin_level=4` and `admin_level=6` with `out geom` and admin_centre/label members, one request per province area, cached under `/tmp/osm-cache/`, `--offline` flag, record `osm_base` timestamp
- [X] T004 Add ring assembly and province assignment to `tools/build-boundaries.mjs`: join way members into closed outer/inner rings, assign each district to the province polygon containing its centre, fail loudly on unclosed rings
- [X] T005 Add name matching to `tools/build-boundaries.mjs` per research.md Decision 4: reuse the Turkish normalization from `src/data/districts.ts`, map "Merkez"/"<İl> Merkez" to the province entry, explicit alias table, list unmatched names both ways in the report; exit 1 if any non-metropolitan-centre entry of `DISTRICTS` is unmatched
- [X] T006 Add simplification and encoding to `tools/build-boundaries.mjs` per research.md Decision 2 and data-model.md `DistrictBoundary.k`, `DistrictBoundary.b`, `DistrictBoundary.r`, `DistrictBoundary.c`: Douglas–Peucker 0.0003°, polyline encoding at 1e-4°, bounding boxes, centre must be inside its polygon (else nearest interior point, reported); write `src/data/boundaries.ts` with header (OSM timestamp, tolerance, ODbL notice) only when all checks pass; raise tolerance to 0.0005° if the file exceeds 2 MB
- [X] T007 [P] Create `src/data/BOUNDARIES-LICENSE.md` (ODbL 1.0 notice, "© OpenStreetMap katkıcıları", source and how to rebuild)
- [X] T008 Write the report section of `tools/build-boundaries.mjs` to `docs/data/boundaries-report.md` (matched/unmatched, aliases, file size, centres moved inside) and run the tool; commit `src/data/boundaries.ts` and the report
- [X] T009 Add a polygon decoder and point-in-polygon helpers (`decodeRing`, `pointInRings`, `distanceToRingsMeters`) as pure functions in `src/domain/geo.ts` with tests in `__tests__/domain/geo.test.ts` written first (square, hole, multipolygon, antimeridian-free equirectangular distance)

**Checkpoint**: `src/data/boundaries.ts` exists, report shows no unmatched entries, `npm test` green

---

## Phase 3: User Story 1 - The app knows which district I am in (Priority: P1) 🎯 MVP

**Goal**: The suggestion is the containing district, uncertainty is shown with candidates, "Yenile" is fresh, and travel is noticed on open.

**Independent Test**: `district-locate.test.ts` passes (SC-001, SC-002); emulator rows 1, 3, 4, 5, 6, 10 of the device-validation checklist pass.

### Tests for User Story 1

- [X] T010 [P] [US1] Write `__tests__/domain/district-locate.test.ts` per contracts/district-locate.md: every entry of `__tests__/fixtures/known-places.ts` (first candidate correct ≥ 98%, contained in candidates 100%), Üsküdar → ÜSKÜDAR certain, every `DistrictBoundary.c` centre of data-model.md locates to its own district, approximate permission → uncertain with reason `approximate-permission`, a point 50 m from a border with accuracy 200 m → uncertain with both districts, a point in the Bosphorus and one in Greece → `outside` with nearest first, candidates ≤ 5, certain ⇒ no candidates

### Implementation for User Story 1

- [X] T011 [US1] Implement `locateDistrict` in `src/domain/district-locate.ts` per research.md Decision 3 and data-model.md `DistrictSuggestion.district`, `DistrictSuggestion.certain`, `DistrictSuggestion.reason`, `DistrictSuggestion.candidates`, using `src/domain/geo.ts`, lazy ring decoding with a per-district cache; make T010 pass
- [X] T012 [US1] Extend `src/services/location.ts` per contracts/district-locate.md: `getCurrentLocation({maximumAge})` passing it to both racing requests, `LocationResult` gains `accuracy` and `permission`, `detectDistrict({fresh})` returns `suggestion` from `locateDistrict` instead of `nearestDistrict`; keep existing error messages
- [X] T013 [US1] Remove `nearestDistrict` and `REFERENCE_LAT_BIAS` from `src/data/districts.ts` and from the template in `tools/build-districts.mjs` (no caller remains after T012)
- [X] T014 [P] [US1] Add US1 strings to `src/i18n/tr.ts`: uncertain label, approximate-permission hint, candidates heading, travel banner text with action "Değiştir" and dismiss label (Turkish casing helper for district names, e.g. "Çankaya, Ankara")
- [X] T015 [US1] Update `src/features/onboarding/OnboardingScreen.tsx`: show the suggestion, mark it uncertain when `certain` is false, list candidates as one-tap rows (48dp), show the approximate-permission hint, remove the " · yaklaşık" suffix in favour of the US2 note
- [X] T016 [US1] Update `src/screens/SettingsScreen.tsx` "Yenile": call `detectDistrict({fresh: true})`, show candidates when uncertain, keep the unavailable message when no fresh fix
- [X] T017 [P] [US1] Add `travel.lastCheckAt` and `travel.dismissed` getters/setters to `src/services/storage.ts` per data-model.md `TravelPromptState.travel.lastCheckAt` and `TravelPromptState.travel.dismissed`
- [X] T018 [US1] Implement `checkTravel` in `src/services/location.ts` per research.md Decision 7 (already-granted permission only, 15-minute throttle, certain and different district only, dismissed-today suppression, resolves null on any failure)
- [X] T019 [US1] Add the travel banner to `src/screens/HomeScreen.tsx`: run `checkTravel` on mount and on `AppState` → `active`, non-blocking; "Değiştir" saves the district (existing save + reschedule path), dismiss stores the key; theme tokens only
- [X] T020 [US1] Build a release APK and run device-validation rows 1, 3, 4, 5, 6 and 10 (timing, SC-007) on the emulator; record results in `specs/002-location-qibla-accuracy/checklists/device-validation.md`

**Checkpoint**: US1 works alone; calculated districts still carry their province coordinate at this point

---

## Phase 4: User Story 2 - Times for my own district, and I know where they come from (Priority: P2)

**Goal**: The 208 calculated districts get their own coordinate, existing selections migrate, and a note explains calculated times.

**Independent Test**: `diyanet.test.ts` and `districts.test.ts` pass (SC-003, SC-003a); device-validation rows 1, 2 and 7 pass.

### Tests for User Story 2

- [X] T021 [P] [US2] Extend `__tests__/domain/districts.test.ts` per data-model.md `District.source` and `District.approximate`: `source === 'osm'` ⇔ `approximate`; every non-province calculated entry differs from its province entry; published entries equal a snapshot of their pre-002 coordinates; for KADIKÖY, ÜSKÜDAR, BEŞİKTAŞ, FATİH, ŞİŞLİ, SEYHAN, YÜREĞİR, ÇUKUROVA, KONAK, ÇANKAYA the OSM centre `DistrictBoundary.c` lies inside the district's own polygon
- [X] T022 [P] [US2] Write `__tests__/services/reconcile.test.ts` for `reconcileStoredDistrict` (stored KADIKÖY with İstanbul coordinate → rewritten, returns true; published district unchanged → false; unknown names → false, nothing changed)

### Implementation for User Story 2

- [X] T023 [US2] Add the calculated-coordinate stage to `tools/build-boundaries.mjs` per research.md Decision 5: `ref(D) = ref(P) + (centre(D) − centre(P))`, validation on the 868 published districts with `adhan`, comparing times from the predicted coordinate with times from the solved coordinate (which match Diyanet within ±1 min, so no Diyanet download is needed) (median and max minute error into `docs/data/boundaries-report.md`), fallback to raw centre − 0.24° when the median exceeds 1 minute, exit 1 if neither passes
- [X] T024 [US2] Write calculated entries into `src/data/districts.ts` from `tools/build-boundaries.mjs` per data-model.md `District.source`, `District.latitude`, `District.longitude` (only `source: 'osm'` lines, plus `source` on the `District` interface and header note), make `tools/build-districts.mjs` keep existing `source: 'osm'` lines and emit `source: 'diyanet'`; re-run the tool and commit the regenerated files; make T021 pass
- [X] T025 [US2] Implement `reconcileStoredDistrict` in `src/services/location.ts` per research.md Decision 6 and data-model.md "Stored location" (`location.latitude`, `location.longitude`) and call it in `App.tsx` right after `initializeStorage()` resolves, before scheduling; make T022 pass
- [X] T026 [P] [US2] Add the calculated-district note to `src/i18n/tr.ts` ("Diyanet bu ilçe için ayrı vakit yayımlamıyor. Vakitler ilçenin kendi konumundan hesaplandı; Diyanet uygulamasından 1–2 dk farklı olabilir." or shorter after review)
- [X] T027 [US2] Show the note for `approximate` districts in `src/screens/HomeScreen.tsx`, `src/features/onboarding/OnboardingScreen.tsx` and `src/screens/SettingsScreen.tsx`; nothing for published districts
- [X] T028 [US2] Run `npm test` (diyanet parity must stay green), then device-validation rows 1, 2 and 7 (upgrade from a 0.2.0 install with KADIKÖY) on the emulator; record results

**Checkpoint**: US1 and US2 work together; parity green

---

## Phase 5: User Story 3 - The qibla compass points to the Kaaba (Priority: P3)

**Goal**: Tilt-compensated, declination-corrected, rotation-aware heading with reliability hints.

**Independent Test**: `qibla.test.ts` passes (SC-004); device-validation row 8 on the emulator, phone rows for SC-005.

### Tests for User Story 3

- [X] T029 [P] [US3] Extend `__tests__/domain/qibla.test.ts` per contracts/compass-native.md test obligations: simulated gravity/magnetic vectors for every 45° with tilt 0/15/30° in pitch and roll (within 2°), rotation 1 and 3 remap, `trueHeading` with +5.5° declination, reliability `unreliable` at 10 µT and 100 µT and at accuracy 0/1, `tooSteep` at 70° pitch, `tiltCompensatedAzimuth` returns null for a vertical phone; remove tests of `magnetometerToHeading`

### Implementation for User Story 3

- [X] T030 [US3] Implement `tiltCompensatedAzimuth` (with display rotation), `trueHeading`, `compassReliability` in `src/domain/qibla.ts` per research.md Decision 8 and data-model.md `HeadingReading.trueHeading`, `HeadingReading.reliability`; delete `magnetometerToHeading`; make T029 pass
- [X] T031 [P] [US3] Create `android/app/src/main/java/com/kalkkil/compass/CompassModule.kt` per contracts/compass-native.md (isAvailable, start, stop, getDeclination via `GeomagneticField`, `compass` events, gravity fallback, lifecycle pause/resume)
- [X] T032 [US3] Create `android/app/src/main/java/com/kalkkil/compass/CompassPackage.kt` and register it in `android/app/src/main/java/com/kalkkil/MainApplication.kt`
- [X] T033 [P] [US3] Create `src/services/compass.ts`: typed wrapper over `NativeModules.Compass` and `NativeEventEmitter`, `subscribeHeading(lat, lon, cb)` that fetches declination once and emits `HeadingReading` using the domain functions and `smoothCompass`
- [X] T034 [P] [US3] Add US3 strings to `src/i18n/tr.ts`: calibration hint (figure-8 motion, away from metal), unreliable marker, hold-flatter hint, no-sensor explanation with bearing
- [X] T035 [US3] Rewrite the sensor part of `src/screens/QiblaScreen.tsx` on `src/services/compass.ts`: dial uses `trueHeading`, alignment and vibration only when `reliable`, hints for `unreliable`/`tooSteep`, bearing in degrees plus explanation for `noSensor`; move existing hard-coded strings touched here to `src/i18n/tr.ts`
- [X] T036 [US3] Remove `react-native-sensors` from `package.json` and `package-lock.json` (`npm uninstall react-native-sensors`), confirm no import remains
- [X] T037 [US3] Build a release APK and run device-validation row 8 with emulator virtual sensors (portrait and landscape); record results

**Checkpoint**: All three stories work; phone rows (SC-005, magnet, border walk) wait for the owner

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T038 [P] Add "Harita verisi: © OpenStreetMap katkıcıları" to Settings › Hakkında in `src/screens/SettingsScreen.tsx` via `src/i18n/tr.ts` (FR-010; device-validation row 9)
- [X] T039 [P] Update `README.md`: "Diyanet'in yayımladığı ilçelerde aynı dakika", calculated districts explained, OSM attribution and ODbL note for `src/data/boundaries.ts`
- [X] T040 [P] Update `AGENTS.md`: same wording; `src/data/boundaries.ts` is generated by `tools/build-boundaries.mjs`; data ownership rule for `districts.ts`
- [X] T041 [P] Add "## 11. İlçe sınırları ve hesaplanan ilçeler (2026-12-09)" to `docs/DECISIONS.md` with the Decision 5 measurement from `docs/data/boundaries-report.md` and the constitution v1.1.0 reference
- [X] T042 [P] Update `CHANGELOG.md` `[Yayınlanmadı]` and `docs/ROADMAP.md` (001 merged PR #2; 002 status; remove the 002 starting notes that are now done)
- [X] T043 Run the merge checks from `AGENTS.md`: `npm ci`, `npm run typecheck`, `npm run lint -- --quiet`, `npm test`, `(cd android && ./gradlew assembleDebug)`, `npm run verify:privacy -- --apk <release apk>`; record APK size before/after (< 2 MB growth) in `docs/data/boundaries-report.md` — 2026-12-10: all green; +0.69 MB, recorded in `docs/DECISIONS.md` §11 because the report is regenerated by the tool
- [X] T044 Walk through quickstart.md end to end on the emulator, fix gaps, and mark remaining phone-only rows for the owner in `specs/002-location-qibla-accuracy/checklists/device-validation.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none
- **Foundational (Phase 2)**: T003 → T004 → T005 → T006 → T008; T007 and T009 in parallel
- **US1 (Phase 3)**: needs Phase 2
- **US2 (Phase 4)**: needs Phase 2 (T023 extends the same tool); independent of US1 except that T027 and T015 both touch `OnboardingScreen.tsx` (do T015 first if both are in flight)
- **US3 (Phase 5)**: needs nothing from Phase 2; can start any time
- **Polish (Phase 6)**: after the stories it documents

### Within Each User Story

- Tests first and failing, then implementation
- Domain before services, services before screens
- Emulator validation last

### Parallel Opportunities

- T001, T002 together; T007, T009 alongside the tool tasks
- US3 (T029–T036) entirely in parallel with Phases 2–4
- Within US1: T010, T014, T017 together
- Within US2: T021, T022, T026 together
- Within US3: T031, T033, T034 together after T030
- Polish T038–T042 together

## Parallel Example: User Story 3

```text
Task: "T031 CompassModule.kt per contracts/compass-native.md"
Task: "T033 src/services/compass.ts wrapper"
Task: "T034 US3 strings in src/i18n/tr.ts"
```

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 + Phase 2 (boundaries on the phone)
2. Phase 3: the right district, uncertainty, fresh Yenile, travel banner
3. Validate on the emulator; this alone fixes the Üsküdar finding

### Incremental Delivery

1. US1 → commit and validate
2. US2 → parity green, migration checked
3. US3 → compass math tested, emulator row 8
4. Polish → docs, merge checks, PR

Commit after each task or logical group (Conventional Commits, scope e.g. `feat(location)`,
`feat(qibla)`, `chore(data)`).
