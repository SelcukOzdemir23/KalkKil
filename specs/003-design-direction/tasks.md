---

description: "Task list for 003 Design Direction"
---

# Tasks: Design Direction

**Input**: Design documents from `specs/003-design-direction/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included. The spec asks for automatic checks (SC-001, SC-002, SC-005, FR-014), and
constitution VIII asks for unit tests on pure helpers.

**Organization**: tasks are grouped by user story. Two terms are used throughout:

- **Phase A** (no B tag) touches no file that 002 changes, so it can be done now.
- **Phase B** tasks carry **(B)**. They start only after T030 (002 merged and 003 rebased on
  `main`), because 002 rewrites the same screens and `src/i18n/tr.ts`.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Create `specs/003-design-direction/checklists/device-validation.md` with rows for:
  - launcher, themed icon, legacy icon (API 26/28)
  - splash light/dark, API 34 and API 26/28; note the API 31–32 residual from
    research decision 4
  - notification small icon
  - widget on light and on dark wallpaper, theme switch at Güneş/Akşam
  - landscape qibla
  - theme switch at sunrise/sunset while a screen is open, with no wrong-colour flash
  - font scale 200% on each screen
  - TalkBack walk-through; reduced motion
- [X] T002 [P] Remove stale assets and confirm nothing references them (`grep` in `android/` and
  `src/`), as listed in research.md "Code findings":
  - `assets/images/`
  - `android/app/src/main/res/icon_temp.png`
  - `android/app/src/main/res/font/alegreya_*.ttf`
  - `android/app/src/main/res/mipmap-*/ic_launcher*.png`
  - `android/app/src/main/res/drawable-*/node_modules_*`

  Add `android/app/src/main/res/drawable-*/node_modules_*` to `.gitignore`. Then run
  `cd android && ./gradlew assembleRelease`, install the APK, and confirm that the bundler
  still generates the assets: a navigation back arrow, if one is shown, still appears.

## Phase 2: Foundational (blocks all stories)

- [X] T003 Revise `docs/DESIGN.md` first (FR-013):
  - new "İşaret" section (geometry and colours from contracts/mark.md; do/don't list: no gold,
    crescent, mosque silhouette, arabesque, gradient, generic AI style)
  - "Glifler" section replacing the lucide line (rules from contracts/glyphs.md)
  - "Erişilebilirlik" section: 48 dp, font scale with the numeric/measure cap of 1.5 (research
    decision 9), screen-reader label rules, reduced motion
  - label casing via `upperTr`
  - widget and splash follow the sun
  - pre-ship checklist item 7 → 48 dp, plus items for screen reader, 200% font and reduced
    motion
  - update "Bilinen eksikler"
- [X] T004 [P] Add `touchTarget: 48` and `fontScaleCap` (`data-model.md` Tokens) to
  `src/theme/tokens.ts`. Remove `textTransform: 'uppercase'` from the `label` variant.
- [X] T005 [P] Write `__tests__/i18n/casing.test.ts` with these cases:
  - "Yenile"→"YENİLE"
  - "Bildirimler"→"BİLDİRİMLER"
  - "Kıble"→"KIBLE"
  - "ışık"→"IŞIK"
  - non-Turkish letters unchanged

  Then implement `upperTr` in `src/i18n/casing.ts` (research decision 7).
- [X] T006 Apply `upperTr` to string children of the `label` variant in `src/ui/Text.tsx`. Apply
  `maxFontSizeMultiplier` from `fontScaleCap` for the `numeric` and `measure` variants.
- [X] T007 [P] Write `__tests__/theme/contrast.test.ts`. It composites rgba palette colours over
  `background` and `surface`, then asserts:
  - ≥4.5:1 for `ink`, `inkMuted` and `accent` as text
  - ≥3:1 for `inkSubtle` and `hairlineStrong` as graphics

  Run it in light and dark (FR-014). If a pair fails, adjust `src/theme/palette.ts` and the
  table in `docs/DESIGN.md`.

**Checkpoint**: tokens, casing and the DESIGN.md rules are in place.

## Phase 3: User Story 1 - I recognise KalkKıl at a glance (P1) 🎯 MVP

**Goal**: one mark on the launcher, themed icon, splash, notification and widget.

**Independent Test**: quickstart.md "Mark (US1)" on API 34 and API 26/28.

- [X] T008 [P] [US1] Draw `assets/brand/mark.svg` from contracts/mark.md (Mark.rule,
  Mark.ticks, Mark.node, Mark.safeZone in data-model.md). Include a light and a dark artboard,
  and keep the final optical offset noted in the file.
- [X] T009 [P] [US1] Add the palette colours `kk_ground_*`, `kk_ink_*` and `kk_accent_*` to
  `android/app/src/main/res/values/colors.xml`, and set `ic_launcher_background` to the light
  ground. Delete `values/ic_launcher_background.xml`. Add `values-night/colors.xml` with
  `kk_splash_ground` (contracts/mark.md "Colours").
- [X] T010 [P] [US1] Write `__tests__/theme/native-colors.test.ts`: it parses
  `android/app/src/main/res/values/colors.xml` and asserts the hex values equal
  `lightPalette`/`darkPalette` `background`, `ink` and `accent` in `src/theme/palette.ts`.
- [X] T011 [US1] Create the vector drawables in `android/app/src/main/res/drawable/` per the
  contracts/mark.md resource map:
  - `mark_foreground.xml`, `mark_monochrome.xml`
  - `mark_splash.xml`, `mark_splash_dark.xml`
  - `splash_background.xml`, `splash_background_dark.xml`
- [X] T012 [US1] Rewrite the adaptive icons with a `<monochrome>` layer:
  `android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml` and `ic_launcher_round.xml`.
  Add the legacy vector icons `android/app/src/main/res/mipmap-anydpi/ic_launcher.xml` and
  `ic_launcher_round.xml` for API 24–25.
- [X] T013 [P] [US1] Rewrite `android/app/src/main/res/drawable/ic_notification.xml` as the
  24 dp white silhouette (contracts/mark.md "Notification"). Set `smallIcon: 'ic_notification'`
  in every `android` block in `src/services/notifications.ts` (research decision 5).
- [X] T014 [US1] Define `AppTheme.Light` and `AppTheme.Dark` in
  `android/app/src/main/res/values/styles.xml`, with `windowBackground` set to
  `splash_background(_dark)`. Add `values-v31/styles.xml` with `windowSplashScreenBackground`
  and `windowSplashScreenAnimatedIcon`. Point the manifest theme to `AppTheme.Light` in
  `android/app/src/main/AndroidManifest.xml`.
- [X] T015 [US1] Implement `ThemeClock.isNight` in
  `android/app/src/main/java/com/kalkkil/theme/ThemeClock.kt`, per contracts/native-theme.md
  and data-model.md ThemeClock.isNight. It never throws; with no schedule it returns false.
- [X] T016 [P] [US1] Write `__tests__/theme/native-labels.test.ts`: assert `PRAYER_LABELS` in
  `src/i18n/tr.ts` contains "Güneş" and "Akşam" (among the six labels), the constants
  `ThemeClock.kt` matches
  (contracts/native-theme.md).
- [X] T017 [US1] Call `setTheme(...)` from `ThemeClock` before `super.onCreate` in
  `android/app/src/main/java/com/kalkkil/MainActivity.kt`. On API 33+ also call
  `splashScreen.setSplashScreenTheme(...)`.
- [X] T018 [US1] Redesign the widget per the contracts/native-theme.md "Widget" table:
  - layout `android/app/src/main/res/layout/widget_prayer_times.xml`: palette colours, a 16 dp
    mark, a `monospace` countdown, `@string/widget_remaining`
  - backgrounds `drawable/widget_background_light.xml` and `widget_background_dark.xml`
  - string `widget_remaining` in `values/strings.xml`
  - delete `widget_background.xml`
- [X] T019 [US1] In `android/app/src/main/java/com/kalkkil/widget/PrayerWidgetProvider.kt`
  `render`, choose the background, text colours and mark variant from `ThemeClock.isNight`.
- [X] T020 [US1] Build both variants (`cd android && ./gradlew assembleDebug assembleRelease`),
  then run quickstart.md "Mark (US1)" on API 34, on API 26 or 28 (pre-12 splash, adaptive
  icon) and on API 25 (legacy `mipmap-anydpi` icon). Fill the US1 rows of
  `checklists/device-validation.md` with screenshots (SC-003).
  *Owner decision 2026-12-09: verify on one device (API 34) only. The API 25 and 26/28 rows are
  recorded as not run, and the themed icon is checked on the owner's phone.*

**Checkpoint**: the mark is everywhere outside the screens, and the MVP can be shown.

## Phase 4: User Story 2 - Every screen looks finished and speaks one language (P2)

**Goal**: project glyphs, Turkish casing, one source for text, no duplicated province, the
version from the build, landscape qibla, distinct onboarding rows.

**Independent Test**: quickstart.md "Screens (US2)" plus `__tests__/source/ui-rules.test.ts`.

### Phase A part

- [X] T021 [P] [US2] Implement `src/ui/Glyph.tsx` with the 9 glyphs per contracts/glyphs.md
  (data-model.md Glyph.name, Glyph.size, Glyph.tone). Glyphs are decorative by default.
- [X] T022 [P] [US2] Write `__tests__/ui/glyph.test.tsx`. With react-test-renderer it renders
  each `GlyphName` at sizes 16, 20 and 24 in both themes, and asserts the stroke colours are
  palette values and every path uses square caps.
- [X] T023 [US2] Change `src/components/AlertModal.tsx`:
  - add a `kind` prop (data-model.md AlertKind, default `info`) that shows the matching glyph
  - replace the lucide `AlertTriangle`
  - keep the optional `icon` prop working, because `HomeScreen` and 002's screens still pass
    it; T033 removes it
- [X] T024 [P] [US2] Set `versionName` in `android/app/build.gradle` to default to
  `package.json` `version` via `JsonSlurper`; `ANDROID_VERSION_NAME` still overrides it.
  Expose `appVersion` from `BuildConfig.VERSION_NAME` in `getConstants()` of
  `android/app/src/main/java/com/kalkkil/bridge/WidgetBridgeModule.kt`. Add `getAppVersion()`
  in `src/services/widget.ts`, with a `package.json` fallback for Jest (research decision 12).
- [X] T025 [US2] Write `__tests__/source/ui-rules.test.ts`, which parses `src/**/*.tsx` and
  `App.tsx` with the TypeScript compiler API (research decision 8). It fails on:
  - lucide imports
  - `JsxText` that contains a letter
  - letter-bearing string literals in the listed props
  - `Pressable`/`Touchable*` imports outside `src/ui/`

  Start with an explicit allowlist of the current violations, each with a task ID, so the test
  passes now. The allowlist must be empty by T037.

### Phase B part (after T030)

- [X] T030 [US2] **Gate (B):**
  1. Wait for the 002 PR to merge into `main`.
  2. Rebase `003-design-direction` on `main`.
  3. Run `npm ci && npm run typecheck && npm test` green.
  4. Re-read 002's screens: `DistrictCandidates`, the travel banner and the qibla hints.
- [X] T031 [US2] (B) Add `locationLabel` (data-model.md LocationLabel) to `src/i18n/tr.ts` with
  `__tests__/i18n/location-label.test.ts` covering:
  - the İstanbul centre → "İstanbul"
  - Kadıköy → "Kadıköy, İstanbul"
  - Turkish title case

  Use it in `src/services/storage.ts` `getLocationLabel`, in `src/screens/SettingsScreen.tsx`
  alerts and in `src/features/onboarding/OnboardingScreen.tsx` (FR-007).
- [X] T032 [US2] (B) Move every user-facing literal in the files below into `src/i18n/tr.ts`
  (FR-006):
  - `App.tsx` (tab labels)
  - `src/screens/HomeScreen.tsx`, `src/screens/QiblaScreen.tsx`,
    `src/screens/SettingsScreen.tsx`
  - `src/features/onboarding/OnboardingScreen.tsx`
  - `src/features/location/DistrictCandidates.tsx`
  - `src/components/AlertModal.tsx` ("Tamam")
  - `src/components/ErrorBoundary.tsx`
  - `src/features/prayer-times/NextPrayerHero.tsx`
  - `src/services/notifications.ts` (test notification text)

  Remove those entries from the T025 allowlist.
- [X] T033 [US2] (B) Replace lucide in the screens with `Glyph` and remove the matching
  allowlist entries:
  - `src/ui/EmptyState.tsx`: `location` (a glyph prop instead of a node)
  - `src/screens/QiblaScreen.tsx`: `qibla`
  - `src/screens/HomeScreen.tsx`: `night` and `reminder`
  - `src/screens/SettingsScreen.tsx`: `chevron`
  - `src/features/onboarding/OnboardingScreen.tsx`: `locate`

  Pass `kind="success"` to the success alerts in `src/screens/SettingsScreen.tsx`. Remove
  the `icon` prop from `src/components/AlertModal.tsx` and from its callers, including the
  `alertState.icon` in `src/screens/HomeScreen.tsx`.
  Then `npm uninstall lucide-react-native`.
- [X] T034 [US2] (B) Show the version from `getAppVersion()` in
  `src/screens/SettingsScreen.tsx` (FR-008).
- [X] T035 [US2] (B) Lay out `src/screens/QiblaScreen.tsx` with `useWindowDimensions`. In
  landscape the dial sits on the left and the reading and hints on the right; the dial size is
  `min(width, height)` minus insets. Wrap the screen in a ScrollView (FR-009).
- [X] T036 [US2] (B) Style the onboarding time rows in
  `src/features/onboarding/OnboardingScreen.tsx` like the Home rows:
  - past: muted
  - next: accent and headline
  - later: ink

  Use the same state helper Home uses.
- [X] T037 [US2] (B) Confirm the T025 allowlist is empty and `ui-rules.test.ts` passes. Walk
  through quickstart.md "Screens (US2)" in light, dark and landscape. While a screen is open,
  cross Güneş or Akşam using the emulator clock and check that the theme switches without a
  wrong-colour flash. Fill in
  `checklists/device-validation.md`.

**Checkpoint**: every screen passes the DESIGN.md pre-ship checklist.

## Phase 5: User Story 3 - Large text, screen reader, less motion (P3)

**Goal**: 48 dp targets, Turkish screen-reader labels, reduced motion, 200% font scale.

**Independent Test**: quickstart.md "Accessibility (US3)".

### Phase A part

- [X] T040 [P] [US3] Implement `src/ui/Touchable.tsx`, the only `Pressable` wrapper:
  - minHeight and minWidth from `touchTarget`; `hitSlop` for small visuals
  - required `accessibilityRole` and `accessibilityLabel`

  Rebuild `src/ui/Button.tsx` and `src/ui/Chip.tsx` on it.
- [X] T041 [P] [US3] Implement `src/hooks/useReducedMotion.ts` with
  `AccessibilityInfo.isReduceMotionEnabled` and the `reduceMotionChanged` listener. Add
  `__tests__/hooks/useReducedMotion.test.tsx` with a mocked `AccessibilityInfo`.
- [X] T042 [US3] Use `useReducedMotion` in `src/components/AlertModal.tsx`:
  - replace the scale spring with a 180 ms opacity fade
  - no animation when motion is reduced (FR-012)
- [X] T043 [P] [US3] Write `tools/check-touch-targets.mjs`. It runs
  `adb shell uiautomator dump`, reads density from `adb shell wm density`, and lists clickable
  nodes under 48 dp. It exits with 1 if any are found (SC-005).

### Phase B part (after T030)

- [X] T044 [US3] (B) Add `A11Y_MESSAGES` (data-model.md A11yText: prayerRow, countdown,
  qiblaReading, tab) to `src/i18n/tr.ts`, with `__tests__/i18n/a11y.test.ts`. The tests check
  that hours and minutes are read as words ("1 saat 12 dakika") and that `turn` is omitted when
  aligned.
- [X] T045 [US3] (B) Apply labels and accessible groups (FR-011):
  - `src/features/prayer-times/DayTimeline.tsx` and `NextPrayerHero.tsx`: time rows; the
    countdown label updates once a minute
  - `src/screens/QiblaScreen.tsx`: the reading
  - `App.tsx`: the tab bar
- [X] T046 [US3] (B) Move every remaining `Pressable` to `src/ui/Touchable.tsx` and remove the
  last allowlist entries:
  - `App.tsx` (tab bar)
  - `src/screens/SettingsScreen.tsx` (rows)
  - `src/features/onboarding/OnboardingScreen.tsx`
  - `src/features/location/DistrictCandidates.tsx`
  - `src/components/AlertModal.tsx`
- [X] T047 [US3] (B) Set the compass needle directly in `src/screens/QiblaScreen.tsx`, with no
  spring or timing animation (FR-012).
- [X] T048 [US3] (B) Fix any clipping at 200% font scale on 360 dp. Use `minHeight` instead of
  `height`, wrap rows, and use ScrollView on Home, Settings and Onboarding (FR-009, SC-004).
- [X] T049 [US3] (B) Run quickstart.md "Accessibility (US3)": screenshots at 200%,
  `check-touch-targets` on every screen with an empty report, and reduced motion. Fill in
  `checklists/device-validation.md`. SC-006 (TalkBack) and SC-007 (5 people) are left for the
  owner on a phone.

**Checkpoint**: all three stories are complete.

## Phase 6: Polish & cross-cutting

- [X] T050 [P] Update the `README.md` screenshots and icon reference to the new mark, and the
  palette table in `docs/DESIGN.md` if T007 changed a colour.
- [X] T051 [P] Add `docs/DECISIONS.md` "## 12. İşaret ve splash teması", covering:
  - vector-only icons
  - sun-based splash and widget via `ThemeClock`
  - the API 31–32 residual
- [X] T052 [P] Update `CHANGELOG.md` (Eklendi/Değişti/Kaldırıldı: lucide, old icons) and the
  003 row in `docs/ROADMAP.md`.
- [X] T053 Run the merge checks: `npm ci`, `npm run typecheck`, `npm run lint -- --quiet`,
  `npm test`, `./gradlew assembleDebug`, `npm run verify:privacy`. Record the release APK size
  before and after.
  2026-12-10: all green; release APK 50 522 473 → 49 186 530 bytes (−1.34 MB).
- [ ] T054 Push the branch, open a PR, and get the owner's approval before merging to `main`.

## Dependencies & Execution Order

- Phase 1 → Phase 2 → stories.
- US1 (T008–T020) depends only on Phase 2. It is entirely Phase A.
- The US2 and US3 Phase A parts (T021–T025, T040–T043) depend only on Phase 2.
- T030 (002 merged) blocks every (B) task: T031–T037 and T044–T049.
- T023 → T042 (same file). T025 → T032/T033/T046/T037 (allowlist). T040 → T046. T031 → T032.
- Polish after all stories.

```mermaid
graph TD
  P1["Setup T001-T002"] --> P2["Foundational T003-T007"]
  P2 --> US1["US1 mark T008-T020"]
  P2 --> US2A["US2 A T021-T025"]
  P2 --> US3A["US3 A T040-T043"]
  G["T030 002 merged"] --> US2B["US2 B T031-T037"]
  G --> US3B["US3 B T044-T049"]
  US2A --> US2B
  US3A --> US3B
  US1 --> POL["Polish T050-T054"]
  US2B --> POL
  US3B --> POL
```

## Parallel Examples

- Phase 2: T004, T005 and T007 together (different files).
- US1: T008, T009, T010, T013 and T016 together; then T011 → T012 → T014 → T017; then T018 → T019.
- US2 A: T021 + T022 + T024 together; then T023 and T025.
- US3 A: T040, T041 and T043 together; then T042 after T023.

## Implementation Strategy

1. **MVP** is Phases 1–3 (US1). The new mark is installable and visible, independent of 002.
2. Then the US2 and US3 Phase A parts, while 002 finishes.
3. After the 002 merge (T030), do the (B) tasks of US2, then US3, then the polish and the PR.

The task IDs jump from T025 to T030 and from T037 to T040 on purpose. This keeps the Phase B
gate easy to see.
