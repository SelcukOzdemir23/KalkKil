# Implementation Plan: Design Direction

**Branch**: `003-design-direction` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-design-direction/spec.md`

## Summary

Extend the existing "ölçü aleti" design language from inside the screens to everything around
them, and make it hold for every user:

- **Mark (P1)**: one vector mark, the Day Timeline reduced to a scale with six ticks and one
  tile-green square node. It is drawn once ([contracts/mark.md](./contracts/mark.md)) and used
  for the adaptive, legacy and themed launcher icon, the splash, the notification small icon
  and the widget. The splash and the widget follow the app's sun-based theme, so neither
  flashes the wrong colour.
- **Polish (P2)**: replace lucide with a small project glyph set drawn with `react-native-svg`
  ([contracts/glyphs.md](./contracts/glyphs.md)). Add Turkish uppercasing, move every string
  into `src/i18n/tr.ts` and enforce it with a source-scan test, use one location-label
  formatter, read the version from the build, and fix the landscape qibla and the onboarding
  time rows.
- **Accessibility (P3)**: 48 dp touch-target primitives, screen-reader labels from i18n,
  `useReducedMotion`, font-scale rules, and a palette contrast test.

The `docs/DESIGN.md` revision comes first (FR-013, constitution V).

Work is split in two because 002 rewrites the same screens:

- **Phase A** does not touch 002's files: DESIGN.md, the mark and all Android resources,
  splash, widget, notification icon, glyph component, casing helper, contrast test, version,
  and the clean-up of stale assets.
- **Phase B** starts after 002 is merged and 003 is rebased on `main`: screen polish, strings,
  accessibility labels, and replacing glyphs in the screens.

## Technical Context

**Language/Version**: TypeScript 5.0 (strict), React Native 0.76.9 (Hermes), Kotlin (Android
native), Android vector drawable XML

**Primary Dependencies**:

- Existing: `react-native-svg` 15 (MIT) for the glyphs, `@notifee/react-native` for the
  notification small icon, and the platform `AccessibilityInfo`.
- Removed: `lucide-react-native`.
- Added: none. The splash is built from theme attributes, without `androidx.core:core-splashscreen`.

**Storage**: none new. The splash and widget theme are derived from the prayer schedule that
`KalkKilWidgetPrefs` already holds (Güneş and Akşam timestamps).

**Testing**:

- Jest with `TZ=Europe/Istanbul`. New unit tests cover casing, location labels, palette
  contrast and accessibility labels, plus a source scan for string literals, stock icons and
  raw `Pressable`.
- `tools/check-touch-targets.mjs` checks touch targets on an emulator from a `uiautomator dump`.
- Emulator screenshots cover the walk-throughs at 200% font scale and in landscape.

**Target Platform**: Android, minSdk 24 (7.0) to targetSdk 34, compileSdk 36. Themed icons on
13+, the system splash API on 12+, and `setSplashScreenTheme` on 13+.

**Project Type**: mobile app (React Native bare, Android only)

**Performance Goals**:

- The splash must not visibly delay cold start: theme attributes only, no extra activity.
- Glyphs render as static SVG with no runtime path computation.

**Constraints**:

- Offline. No new dependency, network permission or icon-generator service. Vector artwork
  lives in the repo.
- Palette colours only.
- Font scaling capped only for the two oversized numeric variants (research decision 9).

**Scale/Scope**:

- 1 mark in about 10 Android resource files, and 9 glyphs.
- 3 tab screens plus onboarding, alert, empty and loading states.
- About 20 strings to move into i18n.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|---|---|---|
| I. Private by proof | No new dependency, permission or network call. Removing lucide shrinks the dependency set. `verify:privacy` runs because `android/` changes. | ✅ |
| II. Same minute | No change to calculation, district data or the time domain. The location-label formatter only formats. The parity test still runs in `npm test`. | ✅ |
| III. Reliable without opening | The widget keeps `Chronometer` and AlarmManager-driven renders. Its theme switches at the Güneş and Akşam transitions it already renders at. No service. | ✅ |
| IV. Fewer, finished | No new feature, only polish and completion of states. Widget content stays the same (no new location line). | ✅ |
| V. Own design language | The mark comes from the Day Timeline. The stock icon library is removed. DESIGN.md is revised first. Tokens only. | ✅ This feature enforces it. |
| VI. Onboarding | Only visual polish of the time rows. The permission flow is 004. | ✅ |
| VII. Clear for everyone | Turkish casing, i18n, 48 dp, screen-reader labels, font scale, contrast. This is the P3 story. | ✅ This feature enforces it. |
| VIII. Tested quality | Pure helpers (casing, labels, contrast, a11y text) carry unit tests. Widget, splash and icon are checked on a device using `checklists/device-validation.md`. | ✅ |

There are no violations, so the Complexity Tracking table is empty.

**Post-design re-check** (after Phase 1): still ✅.

- The theme for the splash and the widget comes from data already on the device, so no new
  storage key is needed.
- The `ui/` primitives own every touch target.
- The string scan reads source files only and does not change the build.

## Project Structure

### Documentation (this feature)

```text
specs/003-design-direction/
├── plan.md              # This file
├── research.md          # Phase 0: decisions 1–12
├── data-model.md        # Phase 1: Mark, Glyph, ThemeClock, LocationLabel, A11yText
├── quickstart.md        # Phase 1: validation guide
├── contracts/
│   ├── mark.md          # geometry, colours, Android resource map
│   ├── glyphs.md        # glyph grid, stroke rules, the set, component API
│   └── native-theme.md  # how splash and widget decide light/dark
├── checklists/
│   ├── requirements.md
│   └── device-validation.md   # created by tasks
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
docs/DESIGN.md                       # revised first: mark, glyphs, a11y, 48 dp, checklist
assets/brand/mark.svg                # single source drawing of the mark (documentation, review)

src/
├── i18n/
│   ├── tr.ts                        # + A11Y_MESSAGES, alert/empty/settings copy, locationLabel
│   └── casing.ts                    # upperTr(): Turkish uppercasing
├── ui/
│   ├── Glyph.tsx                    # project glyph set (react-native-svg)
│   ├── Text.tsx                     # label variant → upperTr, maxFontSizeMultiplier rule
│   ├── Button.tsx, Chip.tsx         # minHeight 48
│   ├── Touchable.tsx                # the only Pressable wrapper (48 dp, a11y role/label)
│   └── EmptyState.tsx               # glyph prop instead of lucide
├── hooks/useReducedMotion.ts
├── theme/tokens.ts                  # label: no textTransform; touchTarget: 48
├── components/AlertModal.tsx        # kind: 'success' | 'info' | 'warning'; reduced motion
└── screens/*, features/*            # Phase B polish

android/app/src/main/
├── res/drawable/
│   ├── mark_foreground.xml          # adaptive foreground (108 dp canvas)
│   ├── mark_monochrome.xml          # themed icon layer
│   ├── mark_splash.xml              # splash icon
│   ├── ic_notification.xml          # status-bar silhouette (24 dp)
│   ├── splash_background.xml        # pre-31 window background (ground + mark)
│   └── widget_background_{light,dark}.xml
├── res/mipmap-anydpi-v26/ic_launcher(.xml|_round.xml)   # + <monochrome>
├── res/mipmap-anydpi/ic_launcher(.xml|_round.xml)       # legacy vector icon (API 24–25)
├── res/values/{colors,styles,strings}.xml               # ground/ink/accent, AppTheme.Light/Dark, widget strings
├── res/values-night/colors.xml                          # system-night fallback (API 31–32 splash)
├── res/values-v31/styles.xml                            # windowSplashScreen* attributes
├── res/layout/widget_prayer_times.xml                   # palette colours, mark, mono numerals
└── java/com/kalkkil/
    ├── theme/ThemeClock.kt          # isNight(context, now) from widget schedule
    ├── MainActivity.kt              # setTheme before super.onCreate; setSplashScreenTheme (33+)
    ├── widget/PrayerWidgetProvider.kt  # colours from ThemeClock
    └── bridge/WidgetBridgeModule.kt # getConstants: appVersion (BuildConfig.VERSION_NAME)

android/app/build.gradle             # versionName default read from package.json

tools/check-touch-targets.mjs        # uiautomator dump → clickable bounds < 48 dp report

__tests__/
├── i18n/casing.test.ts
├── i18n/location-label.test.ts
├── i18n/a11y.test.ts
├── theme/contrast.test.ts
└── source/ui-rules.test.ts          # no lucide, no JSX string literals, no raw Pressable outside ui/

# removed: assets/images/ (old iOS + Android icon sets), res/icon_temp.png,
#          res/font/alegreya_*.ttf, mipmap-*/ic_launcher*.png,
#          res/drawable-*/node_modules_* (bundler output committed by mistake)
```

**Structure Decision**: the existing single-app layout is kept:

- New UI primitives go in `src/ui/`.
- Text helpers go in `src/i18n/`.
- Native theme logic goes in a small `com.kalkkil.theme` package used by `MainActivity` and the
  widget.
- No domain code changes.

## Complexity Tracking

No constitution violations.
