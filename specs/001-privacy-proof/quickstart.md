# Quickstart: validating 001 Privacy Proof

## Prerequisites

- Node 18+, JDK 17 (`JAVA_HOME`), `ANDROID_HOME` with SDK 36 and build-tools (for `aapt2`)
- One physical phone **with** Google services; one phone or emulator image **without**
  (AOSP / "Google APIs"-free system image)

## 1. Automated checks

```bash
npm ci
npm run typecheck && npm run lint -- --quiet && npm test   # includes location-permission tests
npm run verify:privacy                                     # expect OK, OK
(cd android && ./gradlew assembleDebug)
```

## 2. The user-facing claim (SC-001)

```bash
(cd android && ./gradlew assembleRelease)
tools/verify-privacy.sh --apk android/app/build/outputs/apk/release/app-release.apk
aapt2 dump permissions android/app/build/outputs/apk/release/app-release.apk | grep INTERNET
# expect: no output
```

## 3. The checks really fail (SC-005)

On a throwaway branch:

1. Add `<uses-permission android:name="android.permission.INTERNET" />` to
   `android/app/src/release/AndroidManifest.xml` without `tools:node="remove"` →
   `npm run verify:privacy` fails and names the permission.
2. Add `implementation 'com.google.android.gms:play-services-location:21.0.1'` to
   `android/app/build.gradle` → fails and names the artifact.
3. Open a PR with either change → the `Privacy` workflow fails. A PR touching only `src/`
   does not start the workflow.

## 4. Device validation (SC-003, SC-004, US2)

Record results in `checklists/device-validation.md` (created by `/speckit-tasks`).

| # | Phone | Scenario | Expect |
|---|---|---|---|
| 1 | with Google | fresh install, onboarding, "Hassas" | district suggested, ≈ as fast as before (≤ +1 s) |
| 2 | with Google | Settings → Yenile | district suggested |
| 3 | either, Android 12+ | onboarding, choose "Yaklaşık" | district suggested, no "izin reddedildi" |
| 4 | without Google | onboarding outdoors, 10 tries | ≥ 9 suggestions within 15 s |
| 5 | either | location off in quick settings | existing message at once; manual pick works |
| 6 | either | deny permission | existing message; manual pick works |
| 7 | either | airplane mode, GPS on, outdoors | suggestion from GPS alone |
| 8 | either | release APK: home, qibla, settings, notification, widget | all work as before |
