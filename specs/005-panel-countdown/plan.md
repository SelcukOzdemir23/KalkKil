# Implementation Plan: Prayer Times in the Notification Panel

**Branch**: `005-panel-countdown` | **Date**: 2026-12-10 | **Spec**: [spec.md](spec.md)

## Summary

An ongoing, silent notification shows the next prayer with a live `Chronometer` countdown and,
when expanded, the day's six times. It is posted and re-posted by the widget's existing
transition path (`PrayerWidgetProvider.refreshAll`), so there is no foreground service and no
new alarm. A Settings switch, on by default, turns it off.

## Technical Context

- **Language:** TypeScript (RN 0.76, old architecture), Kotlin.
- **Dependencies:** none new (`androidx.core` NotificationCompat is already present).
- **Storage:** `KalkKilWidgetPrefs.panel_enabled` (native), `settings.panelNotification` (JS).
- **Testing:** unit test for the "day of the next prayer" selection is native; kept simple and
  checked on the emulator. No new JS domain logic beyond a storage getter.
- **Target:** Android, minSdk 24, targetSdk 34.

## Constitution Check

- **III (no foreground service, works closed):** a normal notification re-posted by the
  existing exact alarm. ✅
- **Privacy:** no network, no new permission (POST_NOTIFICATIONS already declared). ✅
- **Texts:** JS texts in `src/i18n/tr.ts`; native channel name in `strings.xml`. Prayer names
  arrive from JS in the plan. ✅

## Files

- `android/.../panel/PanelNotifier.kt` (new): channel, build, post or cancel.
- `android/app/src/main/res/layout/notification_panel.xml`, `notification_panel_big.xml` (new).
- `android/app/src/main/res/values/strings.xml`: `panel_channel`.
- `PrayerWidgetProvider.refreshAll`: call `PanelNotifier.update`.
- `WidgetBridgeModule`: `setPanelEnabled(enabled)`.
- `src/services/widget.ts`: `setPanelEnabled`; `src/services/storage.ts`: getter/setter.
- `src/screens/SettingsScreen.tsx`: the switch. `src/i18n/tr.ts`: label and hint.
- `App` start: push the stored choice to native once (so default and native agree).
