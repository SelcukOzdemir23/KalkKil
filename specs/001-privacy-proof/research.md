# Research: Privacy Proof and Free Dependencies

Measured on 2026-12-09 on `001-privacy-proof` with JDK 17 and Android SDK 36
(`./gradlew :app:dependencies --configuration releaseRuntimeClasspath`,
`./gradlew :app:processReleaseMainManifest`, manifest-merger report).

## Findings

| Item | Source | Notes |
|---|---|---|
| `INTERNET` | `app/src/main/AndroidManifest.xml` **and** `app.notifee:core` | Removing our line is not enough |
| `ACCESS_NETWORK_STATE`, `WAKE_LOCK`, `FOREGROUND_SERVICE` | `androidx.work:work-runtime` (via notifee) | Read-only / scheduling; no data transfer |
| `play-services-location`, `-base`, `-basement`, `-tasks` | `@react-native-community/geolocation` only | Unconditional `implementation` in its `build.gradle` |
| `index.android.bundle` (3.6 MB, 2026-10-19) | committed under `android/app/src/main/assets/` | Stale; predates the NativeWind removal |
| iOS | `ios/`, `Gemfile`, `.bundle/config`, `Platform.OS === 'ios'` in `location.ts`, `ios` npm script, `@react-native-community/cli-platform-ios` | Unused |

## Decision 1: Strip `INTERNET` with a release-only manifest

- **Decision**: Delete `INTERNET` from `src/main/AndroidManifest.xml`; add it to
  `src/debug/AndroidManifest.xml` (Metro); add `src/release/AndroidManifest.xml` with
  `<uses-permission android:name="android.permission.INTERNET" tools:node="remove" />`.
- **Rationale**: Build-type manifests have the highest merge priority, so the `remove` marker
  also strips the copy notifee contributes, and any future library's copy. Debug keeps Metro.
- **Alternatives considered**: Removing only our line (notifee re-adds it — rejected);
  `tools:node="remove"` in `main` plus re-adding in `debug` (relies on subtle merge-order rules
  between a marker and a higher-priority declaration — rejected as fragile).

## Decision 2: Keep `ACCESS_NETWORK_STATE`

- **Decision**: Keep it.
- **Rationale**: WorkManager (bundled by notifee) registers a connectivity callback that throws
  `SecurityException` without it. It only reads whether a network exists; without `INTERNET`
  the app still cannot open a socket. Spec FR-001 was refined to say so.
- **Alternatives considered**: Removing it (crash risk in notifee's scheduling path for no
  privacy gain — rejected).
- **Follow-up (not this feature)**: `FOREGROUND_SERVICE` is declared by notifee/WorkManager
  although the app runs none (Principle III). Revisit in 005 (notification panel), which owns
  the notification stack.

## Decision 3: Replace the location library with a project-owned Kotlin module

- **Decision**: Remove `@react-native-community/geolocation`. Add `PlatformLocationModule`
  (Kotlin, `com.kalkkil.location`) using only `android.location.LocationManager`:
  - one-shot fix: `getCurrentLocation()` on API 30+, `requestSingleUpdate()` on API 24–29
  - provider per request: precise → `GPS_PROVIDER`; coarse → `FUSED_PROVIDER` (API 31+, when
    present) else `NETWORK_PROVIDER`
  - `maxAge`: freshest `getLastKnownLocation()` across enabled providers, used if young enough
  - fails fast (`PROVIDER_UNAVAILABLE`) when the provider is absent or disabled, so the JS race
    does not wait for a timeout (spec edge case)
  - with only coarse permission, never asks `GPS_PROVIDER` (throws `SecurityException` before
    Android 12)
- **Rationale**: ~150 lines, no dependency, works on AOSP / de-Googled ROMs / Huawei. On phones
  with Google services, `NETWORK_PROVIDER` and the platform `FUSED_PROVIDER` are backed by
  Google's location service anyway, so speed is unchanged (SC-004). The JS race logic in
  `src/services/location.ts` stays as it is; only `getPosition()` changes. The project already
  has a native bridge (`WidgetBridgeModule`) to follow.
- **Alternatives considered**:
  - Keep the library and set `locationProvider: 'android'`: Play Services is still linked
    (dependency is unconditional) — fails FR-004.
  - Gradle `exclude` of `play-services-location`: the library's Kotlin code references GMS
    classes, so it would fail to compile or crash at runtime.
  - `react-native-geolocation-service`: also built on Play Services.
  - Other small community forks: single-maintainer, and the logic is small enough to own.

## Decision 4: Accept approximate location

- **Decision**: Request `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION` together
  (`requestMultiple`); permission is "given" if either is granted. Both attempts always run;
  with only coarse on Android 12+ the OS coarsens the GPS fix, before 12 the native module
  rejects the GPS attempt at once. (Revised during implementation: coarse-only providers gave
  no fix on an emulator without a network provider, which is also the de-Googled case.)
- **Rationale**: On targetSdk ≥ 31 Android requires both in one request for the "Yaklaşık"
  choice to appear; today only FINE is checked, so an approximate grant reads as denied
  (FR-007a). The interpretation is a pure function, unit-tested.
- **Alternatives considered**: Coarse only (less precise suggestions in dense cities; the owner
  prioritises accuracy — rejected).

## Decision 5: One verification script, three callers

- **Decision**: `tools/verify-privacy.sh` (`npm run verify:privacy`):
  1. `./gradlew :app:processReleaseMainManifest` and fail if the merged release manifest has
     `android.permission.INTERNET`
  2. `./gradlew :app:dependencies --configuration releaseRuntimeClasspath` and fail on any
     `com.google.android.gms`, `com.google.firebase` or `com.google.android.play` artifact,
     printing the dependency path
  3. optional `--apk <path>`: `aapt2 dump permissions` on the built APK (the user-facing check)
  Callers: local; new workflow `.github/workflows/privacy.yml` on pull requests filtered to
  `android/**`, `package.json`, `package-lock.json`; and `release.yml` with `--apk` after
  `assembleRelease`.
- **Rationale**: One source of truth; the PR check needs no signing secrets or full release
  build; release checks the real artifact (SC-001). Path filter keeps the free CI quota
  (clarification Q1).
- **Alternatives considered**: Adding Gradle to `ci.yml` on every PR (quota — rejected by owner);
  a Gradle plugin/task (more code, harder to run alone).

## Decision 6: Remove iOS and the stale bundle

- **Decision**: Delete `ios/`, `Gemfile`, `.bundle/`, the `ios` npm script,
  `@react-native-community/cli-platform-ios`, the iOS branch in `location.ts`, Xcode entries in
  `.gitignore`, and `android/app/src/main/assets/index.android.bundle` (add the path to
  `.gitignore`).
- **Rationale**: Constitution Technical Constraints; the stale bundle could ship old code in an
  APK built without Metro (FR-009a).
- **Alternatives considered**: Keeping `ios/` "unsupported" — owner chose removal (2026-12-09).
