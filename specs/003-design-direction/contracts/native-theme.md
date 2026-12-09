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
- Looks at the nearest `Güneş`/`Akşam` transition. If the last transition before `now` is
  Akşam, it is night; if it is Güneş, it is day. If there is no earlier transition (after Yatsı
  the schedule starts tomorrow), it is night when the next transition is Güneş. Transitions
  more than a day away are ignored.
- Returns false when there is no usable schedule. This matches JS: light while the times are
  unknown.
- JS uses the same instants: `usePrayerTimes` passes Güneş and **Akşam** (not astronomical
  sunset) to `isNightAt`, so the app, the splash and the widget switch together.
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

The manifest theme is `AppTheme.Launch`, a child of `AppTheme.Light`. On API 31+ its splash
background is `kk_splash_ground`, which follows system night mode. The system uses it before
`onCreate` on API 31–32 and on the very first launch. `AppTheme.Light` and `AppTheme.Dark`
carry fixed grounds, so `setSplashScreenTheme` on API 33+ stores a sun-based splash.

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
