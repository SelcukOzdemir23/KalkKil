# Tasks: Prayer Times in the Notification Panel

**Tests**: no new pure logic worth a unit test; emulator smoke plus the owner's phone.

## Phase 1: Native (US1, US2)

- [x] T001 [US1] Add `panel_channel` to `android/app/src/main/res/values/strings.xml` and the two
  layouts `notification_panel.xml` / `notification_panel_big.xml` (research Decision 2)
- [x] T002 [US1] Write `android/app/src/main/java/com/kalkkil/panel/PanelNotifier.kt`: channel
  (Decision 3), `update(context)` that cancels when disabled, notifications blocked or no future
  prayer (FR-009), otherwise posts the entry with the countdown and the day's six times (Decision 5)
- [x] T003 [US1] Call `PanelNotifier.update` from `PrayerWidgetProvider.refreshAll`
- [x] T004 [US3] Add `setPanelEnabled(enabled)` to `WidgetBridgeModule.kt` (writes
  `panel_enabled`, then `PanelNotifier.update`)

## Phase 2: JS (US3)

- [x] T005 [US3] Storage getter/setter `settings.panelNotification` (default true) in
  `src/services/storage.ts`; `setPanelEnabled` in `src/services/widget.ts`
- [x] T006 [US3] Texts `panel`, `panelHint` in `SETTINGS_MESSAGES` (`src/i18n/tr.ts`)
- [x] T007 [US3] Switch "Bildirim panelinde vakitler" in `src/screens/SettingsScreen.tsx`; native default
  (`true`) matches JS, so no startup push is needed

## Phase 3: Polish

- [x] T008 Typecheck, lint, test, `assembleRelease`, `verify:privacy`; emulator smoke: entry shows,
  counts down, expands, switch removes it, transition re-posts it
- [x] T009 Docs: CHANGELOG, ROADMAP 005 row, DECISIONS §14 "Bildirim panelinde vakitler"
- [ ] T010 Commit, push, PR; merge after the owner's go
