# Feature Specification: Design Polish (Direction A)

**Feature Branch**: `006-design-polish` | **Created**: 2026-12-10 | **Status**: Draft

**Input**: Owner review of the design (artifact "KalkKıl tasarım yönü", 2026-12-10). The
identity stays (mark, glyphs, a day-shaped timeline); the surface is tired. Owner's five
criteria:
1. It must not look machine-made.
2. It must look distinctive, with a logic of its own taken from prayer times.
3. Everything must be understandable and readable, not cluttered.
4. Colour and font must be readable and well placed.
5. Settings and the bottom tab bar must look modern.

## Clarifications

### Session 2026-12-10

- Q: Which direction? → A: A, "Gün Çizgisi, olgun". The mock-ups of the bottom bar and
  Settings in the artifact are approved as they are.
- Q: What replaces the day timeline, whose prayer-start markers look bad? → A: a **daylight
  strip**. A thin vertical band is coloured from the real times: night is dark, dawn and dusk
  are warm, day is light. The rows are evenly spaced. "Now" is a dot on the band, and the
  next prayer is highlighted.
- Q: Accent colour? → A: **Firuze** (turquoise). Light `#0B6E78`, dark `#4FC3C8`. The grounds
  are adjusted to match.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Home reads at a glance (Priority: P1)

The user opens the app and, without scrolling, sees:
- where they are and the date;
- the next prayer with its live countdown;
- all six times on a daylight strip that shows where the day stands.

**Independent Test**: Open Home on a 6.1" phone in light and dark themes.
- All six rows and the countdown are visible without scrolling.
- No hour numbers or square markers appear.
- "Now" sits on the strip between the right rows.

**Acceptance Scenarios**:

1. **Given** it is 15:50, **When** Home opens, **Then**:
   - İkindi and earlier rows read as passed;
   - Akşam is highlighted as next;
   - the dot sits between İkindi and Akşam.
2. **Given** a kerahat window is active, **When** Home opens, **Then** the strip marks it,
   and the existing kerahat line explains it in words.
3. **Given** a screen reader, **When** the user moves through the rows, **Then** each row
   reads as before (for example "Akşam, 17.43, sıradaki vakit").

### User Story 2 - Modern Settings and bottom bar (Priority: P1)

**Independent Test**: Open Settings and switch tabs. Check that:
- sections are grouped on white (dark: raised) surfaces;
- the lead time is a one-line segmented control;
- the bottom bar has glyph icons, labels, and a filled pill on the selected tab.

**Acceptance Scenarios**:

1. **Given** Settings, **When** the user picks "15 dk", **Then** the segmented control
   selects it in one line, with no wrapping at default font size.
2. **Given** any tab, **When** it is selected, **Then** its icon and label show in the
   accent colour on a soft pill. The others are muted.

### User Story 3 - Readable type and colour everywhere (Priority: P1)

**Acceptance Scenarios**:

1. **Given** any screen, **When** it is read, **Then** labels, buttons and tabs are in
   sentence case in the text face. There is no tracked uppercase monospace.
2. **Given** any screen, **When** it is read, **Then** numbers (times, countdown, degrees)
   are in the monospace face.
3. **Given** either theme, **When** muted text is checked, **Then** its contrast is at least
   4.5:1 on its surface.

### Edge Cases

- After Yatsı, Home shows tomorrow's times and the strip shows tomorrow's light.
- Large font: rows grow, and the screen scrolls rather than clipping.
- The polar-day/night-like short İmsak–Güneş gap in summer still shows dawn as a visible band.

## Requirements *(mandatory)*

- **FR-001**: The `label` text style MUST use the text face in sentence case. Uppercase
  transformation and letter-spacing are removed. Monospace stays only for numeric styles.
- **FR-002**: The palette MUST move to firuze:
  - light accent `#0B6E78` and dark accent `#4FC3C8`;
  - content sits on `surface` cards (light: white) over the ground;
  - muted ink contrast is ≥ 4.5:1.
- **FR-003**: Native colours MUST follow the same accent:
  - widget, notification accent and splash;
  - the launcher mark stays a vector drawn from the same colours.
- **FR-004**: Home MUST show the next prayer and the countdown in one card.
- **FR-005**: The day timeline MUST become a daylight strip:
  - evenly spaced rows;
  - band colours derived from the day's own times (night, dawn, day, dusk);
  - a "now" dot;
  - the next row highlighted;
  - kerahat marked on the strip;
  - no hour numbers or square markers.
- **FR-006**: The bottom bar MUST show a glyph and a label per tab, with a filled pill on the
  selected tab, on a raised surface. It needs a new `settings` glyph in the project glyph set.
- **FR-007**: Settings MUST:
  - group rows into surface cards with sentence-case section titles;
  - show the lead time as a single-line segmented control.
- **FR-008**: Onboarding, Qibla, readiness and dialogs MUST inherit FR-001 and FR-002
  without layout regressions.
- **FR-009**: The screen-reader labels and the 48 dp touch targets from 003 MUST be kept.

## Success Criteria *(mandatory)*

- **SC-001**: On a 1080×2400 screen at default font size, Home shows all six times and the
  countdown without scrolling.
- **SC-002**: No screen uses tracked uppercase monospace text (source scan in `ui-rules`).
- **SC-003**: Muted text contrast is ≥ 4.5:1 in both themes (unit test on palette values).
- **SC-004**: The owner judges the five criteria as met on their phone.

## Assumptions

- The daylight colours are three or four fixed tokens per theme (night, twilight, day), not
  a live sky gradient. The owner rejected direction B.
- The Day Timeline name stays in the docs; only its drawing changes.
