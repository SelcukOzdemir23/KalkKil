# Contract: native theme (splash and widget)

## `ThemeClock` (Kotlin, `com.kalkkil.theme`)

```kotlin
object ThemeClock {
    /** Mirrors src/theme/sun.ts isNightAt: night before Güneş or at/after Akşam. */
    fun isNight(context: Context, now: Long = System.currentTimeMillis()): Boolean
}
```

- Reads `KalkKilWidgetPrefs.all_times` and `all_timestamps`, the parallel arrays written by
  `syncWidget`.
- Finds the `Güneş` and `Akşam` entries whose local date (Europe/Istanbul, the device zone) is
  today's date.
- Returns false when there is no schedule or no entries for today. This matches JS: light while
  the times are unknown.
- Never throws. A malformed preference counts as "no schedule".

The labels come from `PRAYER_LABELS` in `src/i18n/tr.ts` ("Güneş", "Akşam"). Kotlin keeps them
as constants with a comment that points to the TS source. A Jest test asserts that the TS labels
are the strings Kotlin expects.

## `MainActivity`

```text
onCreate:
  setTheme(if ThemeClock.isNight(this) AppTheme_Dark else AppTheme_Light)
  if API >= 33: splashScreen.setSplashScreenTheme(same theme)
  super.onCreate(null)
```

The manifest theme stays `AppTheme.Light`. It is what the system uses before `onCreate` on API
31–32 and on the very first launch.

## Widget

`PrayerWidgetProvider.render` chooses:

| Part | Light | Dark |
|---|---|---|
| background drawable | `widget_background_light` (ground `#E6E8E1`, 1 dp hairline) | `widget_background_dark` (ground `#0B1211`, 1 dp hairline) |
| prayer name | ink | ink |
| countdown (`Chronometer`, `monospace`) | ink | ink |
| "kaldı" label (`@string/widget_remaining`) | ink 66% | ink 64% |
| mark (small, 16 dp, top-left) | light variant | dark variant |

- The corner radius is 8 dp (`radius.xl`). On API 31+ it is
  `@android:dimen/system_app_widget_background_radius`, which the launcher clips to anyway.
- No gold, no fixed dark-only background.
- The theme changes when the widget re-renders at Güneş and Akşam. Those are prayer transitions
  the AlarmManager already wakes it for, so no new alarm is needed.

## JS side

There is no change to how JS chooses its theme. The bridge only adds `appVersion` to
`getConstants()` (research decision 12).
