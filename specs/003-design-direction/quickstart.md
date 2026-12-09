# Quickstart: validating Design Direction (003)

## Prerequisites

- JDK 17, `ANDROID_HOME=~/Android/Sdk`, and emulators for API 34 (`kalkkil_test`), API 26 or
  28 (pre-12 splash), and API 25 (legacy launcher icon).
- `npm ci`.

## Automated checks

```bash
npm run typecheck
npm run lint -- --quiet
npm test        # includes casing, location label, a11y text, contrast, ui-rules scan
(cd android && ./gradlew assembleDebug assembleRelease)
npm run verify:privacy
```

Expected:

- `ui-rules.test.ts` reports 0 lucide imports, 0 JSX string literals and 0 raw `Pressable`
  outside `src/ui/` (SC-001, SC-002).
- `contrast.test.ts` passes 4.5:1 for text and 3:1 for graphics in both themes (FR-014).

## Mark (US1)

1. Install the release APK on API 34. Check the launcher icon, the app switcher and the themed
   icon (Settings → Wallpaper & style → Themed icons).
2. Send a test notification (Settings → Bildirimler → Test) and look at the status bar small
   icon.
3. Cold-start the app at noon and after Akşam. Use `adb shell date` or the emulator clock and
   reopen the app twice so the splash theme is saved. The splash background matches the app
   background, with no flash.
4. Add the widget on a light and a dark wallpaper.
5. Repeat 1, 3 and 4 on API 26 or 28 (`windowBackground` splash, adaptive icon), and check
   the launcher icon on API 25 (legacy `mipmap-anydpi` icon).

Record screenshots in `checklists/device-validation.md` (SC-003).

## Screens (US2)

- Walk through Vakitler, Kıble, Ayarlar, onboarding and every alert in both themes.
- Rotate to landscape on Kıble.
- Check that uppercase labels read "YENİLE", "BİLDİRİMLER" and "KIBLE".
- Select the province centre and check the location label.
- Check that Settings → Hakkında → Sürüm equals `versionName` (`adb shell dumpsys package com.kalkkil | grep versionName`).

## Accessibility (US3)

```bash
adb shell settings put system font_scale 2.0
adb shell wm size 1080x2400 && adb shell wm density 480   # 360 dp wide
adb shell settings put global animator_duration_scale 0
node tools/check-touch-targets.mjs        # dumps the current screen, lists clickables < 48 dp
```

- Screenshot every screen at 200% (SC-004).
- Run `check-touch-targets` on each screen and expect an empty report (SC-005).
- Turn on TalkBack and read the next prayer, then change the district (SC-006, on a phone).
- Reset afterwards with `font_scale 1.0`, `wm size reset`, `wm density reset` and
  `animator_duration_scale 1`.
