# Implementation Plan: Privacy Proof and Free Dependencies

**Branch**: `001-privacy-proof` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-privacy-proof/spec.md`

## Summary

Make the privacy and free-software claims checkable. The release manifest strips `INTERNET`
(ours and notifee's) through a release-only manifest. The Play Services-based location library
is replaced by a small project-owned Kotlin module on `LocationManager`, which also accepts
approximate location. One script, `tools/verify-privacy.sh`, checks the merged manifest, the
release classpath and optionally the APK. It runs locally, on pull requests that touch native
files or dependencies, and in the release workflow. The unused iOS project and a stale
committed JS bundle are removed. Details and alternatives: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.0 (strict), Kotlin (Android Gradle Plugin from RN 0.76)

**Primary Dependencies**: React Native 0.76.9, `react-native-permissions` 5, `@notifee/react-native` 9; removed: `@react-native-community/geolocation`, `@react-native-community/cli-platform-ios`

**Storage**: N/A (no stored data changes)

**Testing**: Jest (`TZ=Europe/Istanbul`), `tools/verify-privacy.sh`, device-validation checklist

**Target Platform**: Android 7.0+ (minSdk 24), targetSdk 34, compileSdk 36

**Project Type**: mobile app (React Native bare, Android only)

**Performance Goals**: district suggestion ≤ +1 s versus today with Google services (SC-004); ≤ 15 s outdoors without (SC-003)

**Constraints**: no network, no proprietary deps, no foreground service, no background location; JDK 17; free CI quota (Gradle only on path-filtered PRs)

**Scale/Scope**: ~1 new Kotlin module (~150 lines), 1 script, 1 workflow, ~6 edited files, deletions (`ios/`, Ruby files, stale bundle)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Pre-design | Post-design |
|---|---|---|---|
| I. Private by Proof, Free by Design | No `INTERNET` in release; no GMS/Firebase; builds from repo | This feature's goal | Pass: Decisions 1, 3, 5 |
| II. Same Minute as Diyanet | Calculation untouched; `diyanet.test.ts` passes | Pass: no domain changes | Pass |
| III. Reliable Without Opening the App | No foreground service, no background work added | Pass | Pass: one-shot requests only; `FOREGROUND_SERVICE` from notifee noted for 005 |
| IV. Fewer, Finished Features | Error states for location kept; nothing beyond scope | Pass | Pass: messages unchanged; accuracy work left to 002 |
| V. Design language | No UI change | Pass | Pass |
| VI. Onboarding That Earns Trust | Usable with permissions denied; never blocks | Pass | Pass: fail-fast providers; approximate accepted |
| VII. Clear for Everyone | Turkish copy from i18n | Pass: existing strings reused | Pass |
| VIII. Tested Quality | Pure logic unit-tested; strict TS; device checklist | Pass | Pass: `location-permission` tests; checklist in quickstart |
| Technical Constraints | Android only | `ios/` present → fixed here | Pass: Decision 6 |
| Workflow | Spec Kit, branch, PR | Pass | Pass |

No violations; Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-privacy-proof/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── platform-location.md
│   └── verify-privacy.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
android/app/src/
├── main/AndroidManifest.xml              # − INTERNET
├── debug/AndroidManifest.xml             # + INTERNET (Metro)
├── release/AndroidManifest.xml           # new: INTERNET tools:node="remove"
├── main/assets/index.android.bundle      # deleted (stale)
└── main/java/com/kalkkil/
    ├── MainApplication.kt                # + PlatformLocationPackage
    └── location/                         # new
        ├── PlatformLocationModule.kt
        └── PlatformLocationPackage.kt

src/
├── domain/location-permission.ts         # new: (fine, coarse) → precise | approximate | denied
└── services/location.ts                  # native module instead of geolocation; requestMultiple

__tests__/domain/location-permission.test.ts   # new

tools/verify-privacy.sh                   # new
.github/workflows/
├── privacy.yml                           # new: path-filtered PR check
└── release.yml                           # + verify-privacy --apk

README.md                                 # + "Doğrulama: internet izni yok" section
package.json                              # − geolocation, − cli-platform-ios, − ios script, + verify:privacy
.gitignore                                # − Xcode block, + android assets bundle
ios/, Gemfile, .bundle/                   # deleted
```

**Structure Decision**: Existing single React Native project. Native code goes in a new
`com.kalkkil.location` package beside `bridge/`, `widget/`, `receiver/`. Pure permission logic
goes in `src/domain/` so it can be unit-tested without native mocks.

## Complexity Tracking

No constitution violations to justify.
