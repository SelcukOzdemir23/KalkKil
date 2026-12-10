# Implementation Plan: Onboarding That Earns Trust

**Branch**: `004-trusted-onboarding` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-trusted-onboarding/spec.md`

## Summary

Explain each permission in place, then show in one readiness screen whether reminders will
arrive, with one-tap fixes and a real test through the reminder path. It covers
notifications, channel, exact alarms, battery, and a maker item.

Implementation:
- **Device facts.** notifee (already present) reads most of them. A small Kotlin module
  `Readiness` adds the maker, a direct battery-exemption request, and best-effort maker
  screens.
- **Pure logic** turns the facts into items, a summary and the Home-notice rule, in
  `src/domain/readiness.ts`, with tests.
- **Screens.** A new readiness screen is reached from Settings and from a dismissible
  Home notice (7 days). Onboarding stays one screen and gains two explanation sentences.

## Technical Context

**Language/Version**: TypeScript 5 (React Native 0.76, old architecture), Kotlin (Android)

**Primary Dependencies**: `@notifee/react-native` 9.1.8 (existing), React Navigation
(existing). No new packages.

**Storage**: AsyncStorage via `src/services/storage.ts`. Three new keys (data-model.md).

**Testing**: Jest (`__tests__/domain/readiness.test.ts`), `ui-rules` source scan, emulator
smoke (quickstart.md)

**Target Platform**: Android 7.0+ (minSdk 24), verified on API 34 emulator and the owner's phone

**Project Type**: mobile-app (bare React Native + Kotlin)

**Performance Goals**: The readiness state updates ≤ 1 s after returning from system settings
(SC-004). The scheduled test fires ≤ 75 s after the tap (SC-005).

**Constraints**:
- No network, no Google Play Services, no foreground service, no new dependency.
- Texts in `tr.ts`.
- 003 design rules (`ui-rules` allowlist stays empty).

**Scale/Scope**:
- One new screen and one Home notice.
- Two onboarding sentences.
- One Kotlin module (~120 lines).
- One domain file.

## Constitution Check

| Principle | Status |
|---|---|
| I. Private by proof | ✅ The only manifest addition is `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`. No network; `verify:privacy` still passes. |
| II. Same minute as Diyanet | ✅ Untouched. The test reminder does not change prayer schedules. |
| III. Reliable without opening the app | ✅ This is the purpose of the feature. No foreground service, and the test uses the same AlarmManager path. |
| IV. Fewer, finished features | ✅ Replaces the old test row instead of adding a second one (FR-014). |
| V. Own design language | ✅ Glyph, Touchable and tokens. |
| VI. Onboarding that earns trust | ✅ Explanation before asking, nothing blocks, readiness with maker guidance. |
| VII. Clear for everyone | ✅ 48 dp, screen-reader labels with item state, Turkish casing. |
| VIII. Tested quality | ✅ Pure rules unit-tested. Notification/alarm behaviour on the owner's phone (quickstart). |

No violations.

## Project Structure

### Documentation (this feature)

```text
specs/004-trusted-onboarding/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/readiness-native.md
└── tasks.md            # /speckit-tasks
```

### Source Code

```text
src/domain/readiness.ts                   # evaluateReadiness, summary, makerFamily, shouldShowHomeNotice
src/services/readiness.ts                 # readReadiness, applyFix, sendTestNow, scheduleTest, pendingTest
src/services/storage.ts                   # readiness.* keys
src/hooks/useReadiness.ts                 # read on mount and on AppState active
src/features/readiness/ReadinessScreen.tsx
src/features/readiness/ReadinessNotice.tsx  # Home one-liner
src/screens/SettingsScreen.tsx            # entry row replaces "Test bildirimi gönder"
src/screens/HomeScreen.tsx                # notice
src/features/onboarding/OnboardingScreen.tsx  # explanation sentences
src/i18n/tr.ts                            # PERMISSION_MESSAGES, READINESS_MESSAGES (+ maker steps)
android/app/src/main/java/com/kalkkil/readiness/ReadinessModule.kt
android/app/src/main/java/com/kalkkil/readiness/ReadinessPackage.kt
android/app/src/main/java/com/kalkkil/MainApplication.kt
android/app/src/main/AndroidManifest.xml  # REQUEST_IGNORE_BATTERY_OPTIMIZATIONS
__tests__/domain/readiness.test.ts
```

**Structure Decision**: Follow the existing split:
- rules in `src/domain/`;
- device access in `src/services/` and a Kotlin package next to `compass/` and `location/`;
- UI in `src/features/readiness/`.

**Navigation decision**: The app uses a bottom-tab navigator only. The readiness screen is
opened as a full-screen modal (a `Modal` with its own safe area) from Settings and Home. This
avoids adding a stack navigator. It closes with back.

## Complexity Tracking

None.
