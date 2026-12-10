# Research: Prayer Times in the Notification Panel

## Decision 1: A normal notification, re-posted by the widget's transition alarm

- **Decision:** a native `PanelNotifier.update(context)` posts or cancels the entry. It is
  called from `PrayerWidgetProvider.refreshAll`, which already runs:
  - at every prayer transition (exact alarm `ACTION_ADVANCE`);
  - after boot (`BootReceiver`);
  - whenever JS writes the 7-day plan (`syncSchedule`, on app open and location change).
- **Rationale:** constitution III forbids a foreground service. The widget already solved
  "advance at each prayer with the app closed" with one exact alarm. Reusing it gives FR-003
  and FR-006 for free: a swiped entry is re-posted at the next transition.
- **Alternatives:** notifee `asForegroundService` (forbidden); a second alarm for the panel
  (duplicate of the widget's).

## Decision 2: Countdown with a `Chronometer` in a custom view

- **Decision:** `NotificationCompat.DecoratedCustomViewStyle` with a small layout: prayer name
  and time on the left, a `Chronometer` counting down on the right (same base trick as the
  widget). The expanded layout adds a row of the day's six times; the next one is bold.
- **Rationale:** the header chronometer of a standard notification is small and grey. The
  custom view keeps the system header and theme (system text appearances, so dark mode works).
- **Alternatives:** `setUsesChronometer` + `setChronometerCountDown` (works, but tiny).

## Decision 3: Silent, low importance

- **Decision:** channel `prayer-panel`, `IMPORTANCE_LOW`, no sound, no vibration, no badge;
  `setOngoing(true)`, `setOnlyAlertOnce(true)`, `setSilent(true)`, `setShowWhen(false)`.
  Channel name from `strings.xml` ("Vakit paneli").
- **Rationale:** `IMPORTANCE_MIN` hides the status-bar icon, but Android 12+ then collapses the
  entry to its title and the countdown disappears (seen on API 34). The owner chose the
  countdown. `IMPORTANCE_LOW` never peeks or sounds.

## Decision 4: The setting lives with the widget plan

- **Decision:** boolean `panel_enabled` in `KalkKilWidgetPrefs` (default `true`). JS mirrors it in
  storage key `settings.panelNotification` and calls `PrayerWidgetBridge.setPanelEnabled`.
- **Rationale:** the native side must read it at boot and on alarms without JS.

## Decision 5: Which day's six times

- **Decision:** the six entries whose local date equals the next prayer's date. After Yatsı the
  expanded view shows tomorrow's times, with İmsak marked as next.
- **Rationale:** the plan is a flat list over 7 days; no native calculation is added.
