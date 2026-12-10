# Tasks: Onboarding That Earns Trust

**Input**: `specs/004-trusted-onboarding/` (plan.md, spec.md, research.md, data-model.md,
contracts/readiness-native.md, quickstart.md)

**Tests**: unit tests for the pure rules only. The owner asked to keep device testing light:
an emulator smoke run, plus phone checks done by the owner.

## Phase 1: Setup

- [x] T001 Add `android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` to `android/app/src/main/AndroidManifest.xml` (research.md Decision 2)

## Phase 2: Foundational

- [x] T002 [P] Implement `src/domain/readiness.ts`, following data-model.md:
  - `makerFamily`, `evaluateReadiness`, `readinessSummary`, `shouldShowHomeNotice`;
  - the types `ReadinessItem.id`, `ReadinessItem.state`, `ReadinessItem.fix`, `ReadinessInput`, `MakerFamily`.
- [x] T003 [P] Write `__tests__/domain/readiness.test.ts` covering:
  - every maker alias;
  - each item rule, including channel `notApplicable` while notifications are not ready, and `requestNotifications` vs `openNotificationSettings`;
  - the summary states;
  - the Home-notice rule at 6 days 23 hours vs 7 days, and with notifications off.
- [x] T004 [P] Add the `readiness.makerConfirmed`, `readiness.noticeDismissedAt` and `readiness.testAt` getters/setters to `src/services/storage.ts` (data-model.md "Stored keys")
- [x] T005 [P] Add `PERMISSION_MESSAGES` (location, notifications) and `READINESS_MESSAGES` to `src/i18n/tr.ts`. `READINESS_MESSAGES` holds:
  - item titles and not-ready reasons;
  - summary lines;
  - the notice text;
  - test labels;
  - the scheduled-test text;
  - two or three Turkish steps per maker family (FR-007).
- [x] T006 Write the Kotlin `ReadinessModule.kt` and `ReadinessPackage.kt` in `android/app/src/main/java/com/kalkkil/readiness/` per contracts/readiness-native.md, and register the package in `MainApplication.kt`
- [x] T007 Implement `src/services/readiness.ts` with `readReadiness`, `applyFix`, `sendTestNow`, `scheduleTest` and `pendingTest`:
  - read device state with notifee `getNotificationSettings`, `isChannelBlocked` and `isBatteryOptimizationEnabled`, plus the `Readiness` module;
  - the scheduled test uses the same trigger as `schedulePrayerNotifications`, with id `readiness-test` (research.md Decision 6);
  - export `CHANNEL_ID` from `src/services/notifications.ts` for reuse.
- [x] T008 Implement `src/hooks/useReadiness.ts`: read on mount and on `AppState` → `active`, and expose `items`, `summary`, `refresh` and `confirmMaker`

## Phase 3: User Story 1 - Explained permissions (P1)

**Independent Test**: fresh install, deny everything, reach Home with times, and see the explanations.

- [x] T009 [US1] In `src/features/onboarding/OnboardingScreen.tsx`:
  - show `PERMISSION_MESSAGES.location` in the detecting block;
  - make `PERMISSION_MESSAGES.notifications` the switch caption;
  - keep the non-blocking start (FR-001–FR-003).

## Phase 4: User Story 2 - Readiness view (P1)

**Independent Test**: quickstart rows 2–6.

- [x] T010 [US2] Build `src/features/readiness/ReadinessScreen.tsx`, a full-screen `Modal`:
  - **Header:** title and summary line.
  - **Notifications off:** when the app setting is off, show only the "Bildirimler kapalı" line with a turn-on action (FR-011).
  - **Item rows:** each has a glyph state, a reason and a fix `Touchable`.
  - **Maker item:** shows its steps and a "Yaptım" action.
  - **Accessibility:** screen-reader label "Bildirim izni, hazır değil".
- [x] T011 [US2] Build `src/features/readiness/ReadinessNotice.tsx` and show it in `src/screens/HomeScreen.tsx` using `shouldShowHomeNotice`:
  - tapping it opens the readiness screen;
  - "Kapat" stores `noticeDismissedAt`.
- [x] T012 [US2] In `src/screens/SettingsScreen.tsx`, replace "Test bildirimi gönder" with the "Hatırlatmalar hazır mı?" row. The row shows the summary and opens the readiness screen (FR-014).

## Phase 5: User Story 3 - Real test (P2)

**Independent Test**: quickstart row 7, plus the owner's phone.

- [x] T013 [US3] Add the test block to `ReadinessScreen.tsx`:
  - "Şimdi" and "1 dakika sonra" buttons;
  - the pending time;
  - a missed-test hint once the time has passed;
  - when notifications are not allowed, offer the fix instead of sending.

## Phase 6: Polish

- [x] T014 Run typecheck, lint, `npm test` (the `ui-rules` allowlist stays empty), `assembleRelease` and `verify:privacy`. Then run a short emulator smoke from quickstart.md rows 1–5.
- [x] T015 [P] Update the docs:
  - `CHANGELOG.md`;
  - the `docs/ROADMAP.md` 004 row;
  - `docs/DECISIONS.md` "## 13. Hatırlatma hazırlığı": the battery request in an APK-only app, and why the maker item is "check".
- [ ] T016 Commit, push and open the PR. Merge after the owner's go.

## Dependencies

- T001 comes before T006.
- T002, T004, T005 and T006 come before T007.
- T007 comes before T008.
- T008 comes before T010–T013.
- T009 depends only on T005.
- The stories can then go in order: US1, US2, US3.
