# Research: Onboarding That Earns Trust

## Decision 1: Read readiness through notifee plus one small native module

- **Decision**: Use notifee (already a dependency, v9.1.8) for the three checks it already
  exposes. Add one Kotlin module, `Readiness`, for what notifee lacks.
  - **From notifee:**
    - `getNotificationSettings()`: `authorizationStatus` gives the notification permission;
      `android.alarm` gives exact alarms.
    - `isChannelBlocked(channelId)` for the channel.
    - `openNotificationSettings(channelId?)` and `openAlarmPermissionSettings()` as fixes.
    - `isBatteryOptimizationEnabled()` for the battery check.
  - **From the new `Readiness` module:**
    - device maker and brand;
    - a direct battery-exemption request;
    - best-effort opening of maker screens;
    - the app details page.
- **Rationale**:
  - The notifee checks are already used for scheduling, so a check and the reminders read the
    same state.
  - notifee's `getPowerManagerInfo` / `openPowerManagerSettings` use a list from 2021 that
    misses HyperOS, OriginOS and newer ColorOS screens. It also cannot ask for the exemption
    directly.
  - A local module with our own list is small and can be updated in one file.
- **Alternatives**:
  - A third-party "autostart" library. Rejected: unmaintained, licence varies, and the gain over
    a ~40-line list is small.
  - notifee only. Rejected because of the stale maker list and the missing direct battery request.

## Decision 2: Ask directly for the battery exemption

- **Decision**:
  - Declare `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`.
  - The battery fix fires `ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` for KalkKıl: a single
    system yes/no dialog.
  - If that intent fails, fall back to `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS` (the
    list), then to app details.
- **Rationale**: One tap instead of finding KalkKıl in a long list. The Play policy that
  restricts this permission does not apply: distribution is APK-only (DECISIONS §5,
  spec Assumptions).
- **Alternatives**: The settings list only. Rejected because users get lost in it.

## Decision 3: Maker detection and screens

- **Decision**:
  - **Detection.** `Build.MANUFACTURER` and `Build.BRAND`, lowercased, map to one of seven
    families: `xiaomi`, `samsung`, `huawei`, `oppo` (also realme), `vivo`, `oneplus`, `other`.
    Xiaomi/Redmi/POCO go to `xiaomi` and Honor to `huawei`.
  - **Screens.** The module holds, per family, an ordered list of explicit component intents:
    - Xiaomi: `com.miui.securitycenter` autostart;
    - Samsung: `com.samsung.android.lool` battery;
    - Huawei: `com.huawei.systemmanager` startup manager;
    - ColorOS: `com.coloros.safecenter` and `com.oplus.safecenter` startup;
    - Vivo: `com.vivo.permissionmanager` and `com.iqoo.secure` background;
    - OnePlus: `com.oneplus.security` chain launch.
  - **Opening.** `openMakerSettings()` tries each with `startActivity` inside try/catch and
    returns which one opened, or falls back to app details and returns `"appDetails"`.
  - **Steps text.** The short Turkish steps per family live in `src/i18n/tr.ts`.
- **Rationale**:
  - These settings cannot be read through any API. The item is therefore "check this", not a
    measured state: it shows steps and points to the one-minute test.
  - Trying explicit intents needs no `<queries>` entries and no package visibility.
- **Alternatives**: Querying each package first with `<queries>`. Rejected: more manifest
  surface and the same result.

## Decision 4: Maker item state

- **Decision**: The maker item has three states:
  - `notApplicable` for `other`;
  - `check` for known makers until the user marks it done;
  - `ready` after the user taps "Yaptım" in the item.

  Only `notReady` items, not `check`, trigger the Home notice. Each standard item is either
  `ready` or `notReady`.
- **Rationale**: The app cannot read maker settings (spec Assumptions). Calling the item "not
  ready" forever would make the Home notice permanent on every Xiaomi phone, and a "ready" it
  cannot verify would be a lie. "Kontrol edin" is honest, and the scheduled test is the real
  proof.
- **Alternatives**: Counting the maker item as not ready until a scheduled test arrives.
  Rejected: "arrived" cannot be confirmed without a notification-delivered event in the
  background, which needs more machinery than the gain.

## Decision 5: Re-check on return

- **Decision**: The readiness hook re-reads every item on mount and on `AppState` →
  `active`. Coming back from a system screen fires `active`.
- **Rationale**: No polling and no manual refresh (FR-006, SC-004).

## Decision 6: Scheduled test through the reminder path

- **Decision**: "1 dakika sonra" calls `notifee.createTriggerNotification` with:
  - the prayer channel;
  - `TriggerType.TIMESTAMP` and `AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE`, exactly as in
    `schedulePrayerNotifications`;
  - the fixed id `readiness-test`, so a new tap replaces the pending one;
  - fire time = now + 60 s.

  The pending time is stored under `readiness.testAt` and cleared once it has passed. "Şimdi"
  calls `displayNotification` with the id `readiness-test-now`.
- **Rationale**:
  - The same trigger type and channel prove the same path (FR-008).
  - The fixed id makes replacement automatic.
  - Prayer reminder ids are prefixed by prayer key, so they are never touched.

## Decision 7: Home notice and its dismissal

- **Decision**: Home shows the notice when both hold:
  - notifications are enabled in the app;
  - at least one standard item is `notReady`, and `readiness.noticeDismissedAt` is absent or
    older than 7 days.

  Dismiss stores the current time.
- **Rationale**: These are the owner's answers (spec Clarifications).

## Decision 8: Permission explanations in place, no extra step

- **Decision**:
  - **Location.** The detecting block shows `PERMISSION_MESSAGES.location` above "Konumunuz
    bulunuyor…". The system dialog opens over it, so the sentence is visible with the dialog.
  - **Notifications.** The switch's caption becomes `PERMISSION_MESSAGES.notifications`.
  - **No re-asking.** When the runtime notification permission is denied permanently, the
    readiness fix opens the app's notification settings, since Android no longer shows the
    dialog.
- **Rationale**:
  - Constitution VI asks for explanation "before asking" and forbids blocking. An inline
    sentence does both without a pre-permission modal.
  - First launch stays one screen (spec Clarifications).
- **Alternatives**: A pre-permission sheet. Rejected: it adds a tap before the proof and
  conflicts with "MUST NOT block".

## Decision 9: Remove the old test row

- **Decision**: Settings › Bildirimler shows "Hatırlatmalar hazır mı?", with a ready/n-issue
  summary, opening the readiness screen. "Test bildirimi gönder" moves into that screen
  (FR-014).
