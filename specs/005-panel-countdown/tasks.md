# Tasks: Prayer Times in the Notification Panel

**Tests**: no new pure logic worth a unit test; emulator smoke plus the owner's phone.

## Phase 1: Native (US1, US2)

- [ ] T001 [US1] Add `panel_channel` to `android/app/src/main/res/values/strings.xml` and the two
  layouts `notification_panel.xml` / `notification_panel_big.xml` (research Decision 2)
- [ ] T002 [US1] Write `android/app/src/main/java/com/kalkkil/panel/PanelNotifier.kt`: channel
  (Decision 3), `update(context)` that cancels when disabled, notifications blocked or no future
  prayer (FR-009), otherwise posts the entry with the countdown and the day's six times (Decision 5)
- [ ] T003 [US1] Call `PanelNotifier.update` from `PrayerWidgetProvider.refreshAll`
- [ ] T004 [US3] Add `setPanelEnabled(enabled)` to `WidgetBridgeModule.kt` (writes
  `panel_enabled`, then `PanelNotifier.update`)

## Phase 2: JS (US3)

- [ ] T005 [US3] Storage getter/setter `settings.panelNotification` (default true) in
  `src/services/storage.ts`; `setPanelEnabled` in `src/services/widget.ts`
- [ ] T006 [US3] Texts `panel`, `panelHint` in `SETTINGS_MESSAGES` (`src/i18n/tr.ts`)
- [ ] T007 [US3] Switch "Bildirim panelinde vakitler" in `src/screens/SettingsScreen.tsx`; push the
  stored value to native at startup next to the widget sync

## Phase 3: Polish

- [ ] T008 Typecheck, lint, test, `assembleRelease`, `verify:privacy`; emulator smoke: entry shows,
  counts down, expands, switch removes it, transition re-posts it
- [ ] T009 Docs: CHANGELOG, ROADMAP 005 row, DECISIONS §14 "Bildirim panelinde vakitler"
- [ ] T010 Commit, push, PR; merge after the owner's go
