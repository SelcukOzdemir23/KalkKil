# Feature Specification: Design Direction

**Feature Branch**: `003-design-direction`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Design direction: a design language of its own. No AI-slop design;
fit the privacy and open-source ecosystem; understandable and appealing to everyone;
a design language that sets KalkKıl apart. App icon and logo, project glyphs instead of stock
icons, DESIGN.md revision, screen-by-screen polish, accessibility pass. Known gaps: Turkish
casing of uppercase labels, hard-coded strings, warning icon on success alerts, 'İSTANBUL,
İSTANBUL' duplication, hard-coded version label, 44dp→48dp rule. Out of scope: onboarding
permission flow (004), notification panel (005), release page (006)."

## Context

KalkKıl already has a written design language (`docs/DESIGN.md`, "ölçü aleti": cold stone-green
ground, ink text, one tile-green accent, grotesk headings, mono numerals, sharp corners, the
vertical Day Timeline as the signature component). It is applied inside the screens, but not
around them. Findings from code review and emulator runs (2026-12-09):

- **App icon** is navy with gold vertical bars: outside the palette and close to the
  "gold ornament" look the constitution forbids. Launcher, splash, notification icon and
  widget do not share one mark.
- **Stock icons** (lucide: warning triangle, compass, map pin, bell, moon, chevron, navigation)
  are the only non-instrument elements; the alert dialog shows a warning triangle even for
  success ("Konum güncellendi").
- **Turkish casing**: uppercase labels are produced by the platform without the Turkish
  locale, so "Yenile" becomes "YENILE", "Bildirimler" "BILDIRIMLER".
- **Copy**: about 20 user-facing strings are still written inside screens, not in
  `src/i18n/tr.ts`.
- **Screens**: in landscape the qibla dial is clipped; on onboarding every time row looks
  muted; on Home the province is repeated when the province centre is selected in some places.
- **Accessibility**: DESIGN.md asks for 44dp targets while the constitution asks for 48dp;
  large system fonts, TalkBack labels and reduced motion are not verified.

## Clarifications

### Session 2026-12-09

- Q: Which concept should the KalkKıl mark build on? → A: The Day Timeline — a vertical scale
  with ticks and one tile-green square node.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - I recognise KalkKıl at a glance (Priority: P1)

On the home screen of the phone, in the app switcher, on the splash screen, in a notification
and on the widget, the user sees the same KalkKıl mark in the app's own colours. Someone who
has seen the app once recognises a screenshot of it without the name.

**Why this priority**: the icon is the first and most frequent contact with the app, and the
current one contradicts the design language and the constitution.

**Independent Test**: Install the build; the launcher icon (normal and themed/monochrome),
splash, notification small icon and widget all show the new mark; compare against the
design-language rules in DESIGN.md.

**Acceptance Scenarios**:

1. **Given** the app is installed, **When** the user looks at the launcher, **Then** the icon
   uses only palette colours and the KalkKıl mark, with no gold, crescent, mosque silhouette
   or other generic prayer-app ornament.
2. **Given** Android 13+ themed icons are on, **When** the launcher shows KalkKıl, **Then** a
   monochrome version of the same mark is used.
3. **Given** a prayer notification arrives, **When** the user sees the status bar, **Then** the
   small icon is the same mark.
4. **Given** the app starts, **When** the splash is visible, **Then** it shows the mark on the
   app background colour, without a flash of a different colour in light or dark theme.

---

### User Story 2 - Every screen looks finished and speaks one language (Priority: P2)

Every screen and state (home, qibla, settings, onboarding, empty, loading, error, alerts)
follows DESIGN.md: one accent, project glyphs instead of stock icons, correct Turkish casing,
all text from one place, no duplicated or developer-only information, correct layout in
portrait and landscape.

**Why this priority**: polish is what makes the design language visible; the known gaps are
small but each one reads as "unfinished".

**Independent Test**: Walk through every screen and state in light and dark theme; the
DESIGN.md pre-ship checklist passes for each; no string outside `src/i18n/tr.ts`; no stock
icon import remains.

**Acceptance Scenarios**:

1. **Given** any uppercase label, **When** it is shown, **Then** Turkish letters are correct
   ("YENİLE", "BİLDİRİMLER", "KIBLE").
2. **Given** a success, information or error alert, **When** it opens, **Then** its glyph
   matches its kind; a success never shows a warning sign.
3. **Given** the province centre is selected, **When** any screen shows the location,
   **Then** the province name appears once.
4. **Given** the qibla screen in landscape, **When** it is shown, **Then** the dial and the
   reading are fully visible.
5. **Given** the onboarding times list, **When** a district is selected, **Then** past,
   next and later times are visually distinct as on the home screen.
6. **Given** the settings "Hakkında" section, **When** it is shown, **Then** the version is
   read from the build, never typed by hand.

---

### User Story 3 - Usable with large text, a screen reader and less motion (Priority: P3)

A grandparent with the largest system font, a blind user with TalkBack, and a user who turned
animations off can all read the next prayer time, change the district and use the qibla.

**Why this priority**: "Clear for everyone" is a constitution principle; it ranks after P1/P2
because most of it is verification and small fixes on top of the polished screens.

**Independent Test**: With font scale 200%, TalkBack on and animations off, complete: read the
next prayer and its countdown, change the district, open the qibla.

**Acceptance Scenarios**:

1. **Given** system font scale 200%, **When** any screen is shown, **Then** no text is cut off
   or overlaps; the countdown stays on one line or wraps legibly.
2. **Given** TalkBack, **When** the user moves through home, **Then** each time row is read as
   "<vakit adı>, <saat>" and the countdown as remaining time, not as single digits.
3. **Given** Android "remove animations" is on, **When** screens change or the compass moves,
   **Then** there are no decorative transitions.
4. **Given** any interactive element, **When** measured, **Then** its touch target is at least
   48×48 dp.
5. **Given** light or dark theme, **When** text contrast is measured, **Then** body text meets
   4.5:1 and large text / graphics 3:1.

---

### Edge Cases

- Launchers without adaptive icon support (Android 7): the legacy round and square icons show
  the same mark.
- Very small screens (≈ 4.7", 360 dp wide) with large fonts: home and qibla still fit by
  scrolling, nothing is clipped horizontally.
- Dark theme switching at sunrise/sunset while a screen is open: no flash of the wrong
  background, splash included.
- Widget on a light and on a dark wallpaper: the mark and text stay readable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: KalkKıl MUST have one mark used for the launcher icon (adaptive, legacy and
  monochrome/themed), splash, notification small icon and widget. The mark is the Day
  Timeline reduced to its essence: a vertical scale with ticks and one tile-green square node
  (the next prayer), on the stone-green ground.
- **FR-002**: The mark and all icons MUST use only palette colours and MUST avoid gold,
  crescents, mosque silhouettes, arabesque ornament and generic AI-app styles.
- **FR-003**: Stock icon-library glyphs MUST be replaced by a small project glyph set drawn in
  the instrument language (hairline stroke, square nodes, ticks); the stock library is removed
  if nothing uses it.
- **FR-004**: Alert dialogs MUST show a glyph that matches their kind (success, information,
  warning/error).
- **FR-005**: Uppercase labels MUST be produced with Turkish casing rules.
- **FR-006**: Every user-facing string MUST come from `src/i18n/tr.ts`.
- **FR-007**: Location labels MUST show the province once when the province centre is
  selected, on every screen and the widget. The widget currently shows no location, so it
  meets this as long as none is added in a duplicated form.
- **FR-008**: The version shown in the app MUST come from the build configuration.
- **FR-009**: Every screen MUST lay out without clipping in portrait and landscape, from
  360 dp wide phones up, at font scales 100–200%.
- **FR-010**: Interactive elements MUST have touch targets of at least 48×48 dp; DESIGN.md
  MUST say 48 dp.
- **FR-011**: Time rows, the countdown, the qibla reading and every control MUST have
  meaningful screen-reader labels in Turkish.
- **FR-012**: When the system disables animations, decorative motion MUST be off; the compass
  MUST follow the heading without spring animation.
- **FR-013**: `docs/DESIGN.md` MUST be revised first: mark and glyph rules, icon do/don't
  list, accessibility rules (48 dp, font scale, screen reader, reduced motion), and the
  pre-ship checklist; screens follow the revised document.
- **FR-014**: Text and graphics MUST meet the palette's stated contrast (4.5:1 body, 3:1
  large text and graphics) in light and dark themes.

### Key Entities

- **Mark**: the KalkKıl symbol, its colour variants (on light, on dark, monochrome) and the
  sizes Android needs.
- **Glyph set**: the project's own small icons (alert kinds, location, qibla/empty states,
  notification, navigation affordances) with one stroke and grid rule.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 imports of a stock icon library remain in `src/`.
- **SC-002**: 0 user-facing string literals outside `src/i18n/tr.ts` (checked by a test or
  lint rule).
- **SC-003**: The launcher, themed icon, splash, notification icon and widget show the same
  mark on an Android 14 emulator and an Android 7–9 emulator.
- **SC-004**: At font scale 200% on a 360 dp wide screen, all screens pass a walk-through with
  no clipped or overlapping text (screenshots recorded).
- **SC-005**: Every interactive element measures ≥ 48 dp (Android layout inspector or
  automated check).
- **SC-006**: With TalkBack, a first-time user completes "read the next prayer time" and
  "change district" without sighted help (owner or a volunteer, on a phone).
- **SC-007**: Shown to 5 people who have not used the app, at least 4 do not describe the
  icon or screens as "like every other prayer app" (owner-run informal check).

## Assumptions

- The existing palette, typography and Day Timeline stay; this feature extends the language
  to the mark, glyphs and accessibility rather than replacing it.
- The mark is drawn in-house as vector artwork in the repository (no paid assets, no
  icon-generator services); fonts stay Archivo and IBM Plex Mono (SIL OFL).
- Screens touched by 002 (onboarding candidates, travel banner, qibla hints) are included in
  the polish once 002 is merged; 003 does not change their behaviour.
- English UI, new screens, and the onboarding permission flow are out of scope.
