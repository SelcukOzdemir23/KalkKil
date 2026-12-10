# Quickstart: Onboarding That Earns Trust

Prerequisites: as in `AGENTS.md`. API 34 emulator `kalkkil_test`, release APK. The owner's
direction applies: keep checks short, and leave maker behaviour and the locked test to the
owner's phone.

## Checks

```bash
npm run typecheck && npm run lint -- --quiet && npm test
(cd android && ./gradlew assembleRelease)
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

## Emulator smoke

| # | Do | Expect |
|---|---|---|
| 1 | Fresh install, deny location and notifications | Explanation sentences visible; the search list opens; Home with times, no error dialog |
| 2 | Settings › Hatırlatmalar hazır mı? | Notifications not ready; the fix opens the dialog or the app's notification settings |
| 3 | Allow notifications in system settings, press back | The item turns ready without a refresh |
| 4 | `adb shell cmd appops set com.kalkkil SCHEDULE_EXACT_ALARM deny`, reopen the view | Exact alarm not ready; the fix opens "Alarms & reminders" for KalkKıl |
| 5 | Battery fix | The system exemption dialog appears |
| 6 | Home with an item not ready, dismiss the notice, reopen | Hidden. With the clock moved +8 days, it is back. |
| 7 | "1 dakika sonra", lock the screen | The notification arrives in ≤ 75 s |

## Phone (owner)

- The maker item shows the right brand and its fix opens the brand screen.
- With the app closed from recents and the screen locked, the one-minute test arrives.
