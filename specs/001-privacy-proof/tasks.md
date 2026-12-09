---

description: "Task list for 001 Privacy Proof and Free Dependencies"
---

# Tasks: Privacy Proof and Free Dependencies

**Input**: Design documents from `specs/001-privacy-proof/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Constitution VIII requires unit tests for pure logic, so the permission logic gets a
test written first. Native behavior is covered by the device-validation checklist.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested
on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

## Path Conventions

Single React Native project: `src/`, `__tests__/`, `android/app/src/`, `tools/`,
`.github/workflows/` at the repository root.

---

## Phase 1: Setup

**Purpose**: Validation material the rest of the feature reports into

- [X] T001 [P] Create `specs/001-privacy-proof/checklists/device-validation.md` from the table in quickstart.md §4 (columns: #, phone, scenario, expected, result, date, notes; all results empty)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The verification command that both US1 and US2 are measured by

**⚠️ CRITICAL**: US1 and US2 cannot be checked until this phase is complete

- [X] T002 Create `tools/verify-privacy.sh` per contracts/verify-privacy.md: `set -u`, run from repo root, require `JAVA_HOME`/`ANDROID_HOME`; step 1 `./gradlew :app:processReleaseMainManifest` then grep `android.permission.INTERNET` in `android/app/build/intermediates/merged_manifests/release/processReleaseManifest/AndroidManifest.xml` and on failure print the matching lines of `android/app/build/outputs/logs/manifest-merger-release-report.txt`; step 2 `./gradlew -q :app:dependencies --configuration releaseRuntimeClasspath` and fail on `com.google.android.gms`, `com.google.firebase`, `com.google.android.play` with the artifact and its path; step 3 only with `--apk <path>`: `aapt2 dump permissions` (find `aapt2` under `$ANDROID_HOME/build-tools/*`) and fail on INTERNET; run every step, print `OK`/`FAIL` per step, exit 1 if any failed; make it executable
- [X] T003 Add `"verify:privacy": "sh tools/verify-privacy.sh"` to `scripts` in `package.json`

**Checkpoint**: `npm run verify:privacy` runs and currently reports FAIL for both the manifest and the classpath (today's state)

---

## Phase 3: User Story 1 - Anyone can verify the app cannot go online (Priority: P1) 🎯 MVP

**Goal**: The release APK declares no internet access; the claim is checked automatically and documented.

**Independent Test**: `npm run verify:privacy` reports OK for the manifest step; `aapt2 dump permissions` on a release APK prints no INTERNET; a debug build still loads from Metro.

- [X] T004 [US1] Remove the `android.permission.INTERNET` line from `android/app/src/main/AndroidManifest.xml`
- [X] T005 [P] [US1] Add `<uses-permission android:name="android.permission.INTERNET" />` to `android/app/src/debug/AndroidManifest.xml` (Metro bundler; FR-002)
- [X] T006 [P] [US1] Create `android/app/src/release/AndroidManifest.xml` with `xmlns:tools` and `<uses-permission android:name="android.permission.INTERNET" tools:node="remove" />`, with a short Turkish comment explaining that notifee also declares it (research.md Decision 1)
- [X] T007 [P] [US1] Create `.github/workflows/privacy.yml`: name `Privacy`; `on: pull_request` with `paths: ['android/**', 'package.json', 'package-lock.json', 'tools/verify-privacy.sh', '.github/workflows/privacy.yml']` and `workflow_dispatch`; concurrency like `ci.yml`; ubuntu-latest, timeout 20 min; checkout, setup-node 20 with npm cache, setup-java temurin 17, `gradle/actions/setup-gradle@v4`, `npm ci`, the same `sdkmanager` line as `release.yml`, then `npm run verify:privacy` (FR-012)
- [X] T008 [US1] In `.github/workflows/release.yml`, add two steps: `tools/verify-privacy.sh` (no `--apk`) right after the `sdkmanager` step and **before** "Decode keystore", so it reports even when signing secrets are missing (spec Edge Cases); and `tools/verify-privacy.sh --apk android/app/build/outputs/apk/release/app-release.apk` after "Assemble release APK" and before the upload (FR-003, FR-005)
- [X] T009 [P] [US1] Add a section to `README.md` after "Doğruluk": heading "İnternet izni yok", one sentence on why it matters, the `aapt2 dump permissions KalkKil-<sürüm>.apk | grep INTERNET   # hiçbir şey yazmaz` command, and a line saying contributors can run `npm run verify:privacy` (FR-010, FR-011)
- [X] T010 [US1] Run `npm run verify:privacy` and confirm the manifest step prints OK (classpath step still FAILs until US2); run `cd android && ./gradlew assembleDebug` and confirm it builds

**Checkpoint**: US1 delivers the headline claim even if US2 is not done.

---

## Phase 4: User Story 2 - Location suggestion works without Google services (Priority: P2)

**Goal**: District suggestion uses only Android's own location, accepts approximate permission, and the release has no proprietary component.

**Independent Test**: `npm run verify:privacy` reports OK for the classpath step; `npm test` passes the new permission tests; quickstart §4 rows 1–7 pass on device.

### Tests for User Story 2

- [X] T011 [P] [US2] Write `__tests__/domain/location-permission.test.ts` covering every row of data-model.md `LocationPermission` (fine granted → `precise`; fine denied + coarse granted → `approximate`; neither → `denied`; treat `limited` as granted; `blocked`/`unavailable` as not granted); it must fail before T012

### Implementation for User Story 2

- [X] T012 [P] [US2] Create `src/domain/location-permission.ts` per data-model.md `LocationPermission` (value set `precise | approximate | denied` and its fine/coarse mapping): export `type LocationPermission = 'precise' | 'approximate' | 'denied'` and a pure `resolveLocationPermission(fine: PermissionStatus, coarse: PermissionStatus)` using string status values (no `react-native-permissions` import, so the domain stays pure); re-export from nowhere else
- [X] T013 [P] [US2] Create `android/app/src/main/java/com/kalkkil/location/PlatformLocationModule.kt` per contracts/platform-location.md: JS name `PlatformLocation`; `@ReactMethod getCurrentPosition(options: ReadableMap, promise: Promise)`; resolve a map with data-model.md `LocationFix.latitude`, `LocationFix.longitude`, `LocationFix.accuracy`, `LocationFix.provider`, `LocationFix.time`; reject with data-model.md `LocationError` codes; permission check via `ContextCompat.checkSelfPermission`; `maximumAge` from freshest `getLastKnownLocation` over enabled providers allowed by the granted permission (`provider: 'cached'`); provider choice `precise` → `GPS_PROVIDER` (requires fine), `coarse` → `FUSED_PROVIDER` on API 31+ when present and enabled, else `NETWORK_PROVIDER`; missing/disabled → reject `PROVIDER_UNAVAILABLE` at once; API 30+ `getCurrentLocation` with a `CancellationSignal` and main executor, API 24–29 `requestSingleUpdate` on the main looper; a `Handler` timeout cancels and rejects `TIMEOUT`; settle exactly once; catch `SecurityException` → `PERMISSION_DENIED`, others → `UNKNOWN`; Turkish KDoc like `WidgetBridgeModule`
- [X] T014 [P] [US2] Create `android/app/src/main/java/com/kalkkil/location/PlatformLocationPackage.kt` following `bridge/WidgetBridgePackage.kt`
- [X] T015 [US2] Register `PlatformLocationPackage()` next to `WidgetBridgePackage()` in `android/app/src/main/java/com/kalkkil/MainApplication.kt`
- [X] T015a [US2] Before changing `location.ts`, on `main` and a phone with Google services, time onboarding from "Başla"-screen open to district suggestion 5 times (cold start) and record the median in `specs/001-privacy-proof/checklists/device-validation.md` as the SC-004 baseline (owner, on device)
- [X] T016 [US2] Rewrite the platform part of `src/services/location.ts`: drop the `@react-native-community/geolocation` import and `setRNConfiguration`; declare a typed `PlatformLocation` from `NativeModules` (no `any`); `checkLocationPermission`/`requestLocationPermission` use `checkMultiple`/`requestMultiple` on `ACCESS_FINE_LOCATION` + `ACCESS_COARSE_LOCATION` and `resolveLocationPermission`; `getCurrentLocation` runs `coarse` (timeout 6000) + `precise` (timeout 15000) through the existing `firstFulfilled` when `precise`, only `coarse` when `approximate`; `maximumAge` stays 300000; keep public signatures; move the three user-facing messages ("Konum izni reddedildi", "Konum alınamadı. GPS sinyali zayıf veya kapalı olabilir.", "Yakınınızda bir ilçe bulunamadı") into `src/i18n/tr.ts` with their wording unchanged and read them from there (Principle VII; FR-007, FR-007a, FR-008); remove the iOS branch
- [X] T017 [US2] Run `npm uninstall @react-native-community/geolocation` (updates `package.json` and `package-lock.json`); confirm no remaining import with `grep -rn geolocation src App.tsx`
- [X] T018 [US2] Run `npm test`, `npm run typecheck`, `npm run verify:privacy` (both steps OK) and `cd android && ./gradlew assembleDebug`

**Checkpoint**: US1 and US2 both pass; device rows 1–7 can be run.

---

## Phase 5: User Story 3 - The repository is honestly Android-only (Priority: P3)

**Goal**: No iOS project, iOS-only config, or stale build output in the repository.

**Independent Test**: Fresh clone → `npm ci`, typecheck, lint, test, `assembleDebug` succeed; `git ls-files | grep -iE 'ios/|podfile|gemfile|index.android.bundle'` prints nothing.

- [ ] T019 [P] [US3] Delete `ios/`, `Gemfile` and `.bundle/` with `git rm -r`
- [ ] T020 [P] [US3] Delete the stale `android/app/src/main/assets/index.android.bundle` with `git rm` (FR-009a); keep `android/app/src/main/assets/fonts/`
- [ ] T021 [US3] Run `npm uninstall @react-native-community/cli-platform-ios` and remove the `ios` script from `package.json`
- [ ] T022 [P] [US3] In `.gitignore`, remove the Xcode/CocoaPods-only entries (keep shared `build/`), and add `android/app/src/main/assets/index.android.bundle`
- [ ] T023 [US3] Search for leftover iOS paths (`grep -rn "ios\|IOS\|Platform.OS" src App.tsx README.md docs/*.md`) and remove iOS-only branches; keep Android guards that still have meaning (e.g. `notifications.ts` channel creation)

**Checkpoint**: All three stories are independently done.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T024 Run the full quickstart.md §1 and §2: `npm ci`, typecheck, lint, test, `npm run verify:privacy`, `assembleDebug`, `assembleRelease`, `tools/verify-privacy.sh --apk …`, `aapt2 … | grep INTERNET` prints nothing (SC-001, SC-002, SC-006)
- [ ] T025 Run quickstart.md §3 locally on a throwaway branch (re-add INTERNET; add play-services) and confirm the script fails and names each cause; discard the branch (SC-005)
- [ ] T026 [P] Add an `## [Unreleased]` section to `CHANGELOG.md` (Değişti / Düzeltildi / Kaldırıldı): no INTERNET in release, own location module without Google services, approximate location accepted, iOS and stale bundle removed
- [ ] T027 [P] Add decision "3. Konum Google servisleri olmadan, internet izni olmadan" to `docs/DECISIONS.md` (date, context, measurements from research.md Findings, outcome; note `ACCESS_NETWORK_STATE` kept and `FOREGROUND_SERVICE` left for 005)
- [ ] T028 [P] Update `AGENTS.md` merge checks (`npm run verify:privacy` when `android/` or dependencies change) and `docs/ROADMAP.md` (001 status; remove resolved rows from "Known gaps")
- [ ] T029 Owner runs `checklists/device-validation.md` on a physical phone with Google services and on a phone/emulator without, and records results (SC-003, SC-004)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none
- **Foundational (Phase 2)**: none; blocks the checks in US1 (T010) and US2 (T018)
- **US1 (Phase 3)**: after Phase 2
- **US2 (Phase 4)**: after Phase 2; independent of US1
- **US3 (Phase 5)**: independent; T023 touches `location.ts` only if US2 has not removed the iOS branch yet
- **Polish (Phase 6)**: after all stories

### Within stories

- US1: T004 → T010; T005, T006, T007, T009 parallel; T008 after T002
- US2: T011 before T012; T013 + T014 → T015; T015a (baseline) and T012 + T015 → T016 → T017 → T018
- US3: T019, T020, T022 parallel; T021 after T017 if both run (both edit `package.json`/lockfile)

### Parallel opportunities

```text
Phase 3: T005, T006, T007, T009 together
Phase 4: T011, T013, T014 together; then T012
Phase 5: T019, T020, T022 together
Phase 6: T026, T027, T028 together
```

## Implementation Strategy

### MVP (User Story 1 only)

Phases 1–3: the release APK has no INTERNET and the claim is checked and documented. This is
shippable on its own.

### Incremental delivery

1. Phases 1–2 → the check exists (and fails, as expected)
2. US1 → manifest step OK → commit
3. US2 → classpath step OK, tests green → commit
4. US3 → repository cleanup → commit
5. Polish → full quickstart, docs, PR; device checklist by the owner before merge

One commit per story (Conventional Commits, e.g. `feat(privacy): strip INTERNET from release`),
then a PR to `main`.
