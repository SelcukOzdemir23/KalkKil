# Feature Specification: Location and Qibla Accuracy

**Feature Branch**: `002-location-qibla-accuracy`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Location and qibla accuracy. Owner priority: 'Kişinin nerede
olduğu ve namaz vakti çok doğru olmalı' and the qibla 'doğru ölçmüyor'. 1) The district
suggestion must be the district the user stands in, also near borders and in dense cities,
offline, and say when it is uncertain; 'Yenile' must take a fresh position. 2) Districts whose
times come from the province centre must be honest about it and where possible more precise;
Diyanet parity must keep passing. 3) The qibla compass must point to the Kaaba correctly when
the phone is held naturally, say when the sensor is unreliable, and be verifiable. Out of
scope: redesign (003), notification panel (005), prayer tracking, Hijri date."

## Context

Findings that motivate this feature (code review and 001 emulator validation, 2026-12-09):

- The suggestion picks the district whose **reference point** is nearest. 208 of 1076
  districts (21 of 40 in İstanbul, e.g. Üsküdar, Kadıköy, Beşiktaş, Fatih) have no published
  Diyanet times and share their province centre's point, so they can never be suggested: at
  Üsküdar the app says "İSTANBUL · İl merkezi".
- For those districts Diyanet itself publishes only the province's times. "Which district am I
  in" and "which times apply" are two different questions.
- "Yenile" reuses a position up to 5 minutes old.
- The qibla heading ignores phone tilt and magnetic declination (about 5–6° in Turkey), and
  on the emulator's default orientation the dial shows north on the left (a 90° error).

## Clarifications

### Session 2026-12-09

- Q: For the 208 districts Diyanet does not publish separately, province times or the
  district's own location? → A: The district's own location (owner: "daha doğru olsun,
  çelişebiliriz"). Constitution amended to v1.1.0 (Principle II).
- Q: Should the app notice when the user is in another district (travel)? → A: Yes, on app
  open only: if permission is granted, read a position quietly and, if it falls in another
  district, show a banner offering the change. No background location, no automatic switch.
- Q: Which open data for district boundaries and district locations? → A: OpenStreetMap
  (ODbL). Attribution "© OpenStreetMap katkıcıları" in README and the app; the derived
  boundary file is shared under ODbL.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The app knows which district I am in (Priority: P1)

A user in Üsküdar opens KalkKıl for the first time. The app suggests "Üsküdar, İstanbul", not
"İstanbul · İl merkezi". A user standing a few hundred metres from a district border gets the
district they are actually in, and when the app cannot be sure (approximate permission, poor
signal, right on a border) it says so and offers the likely alternatives.

**Why this priority**: the district decides the prayer times the user lives by. A wrong or
generic suggestion that the user accepts without noticing is the most damaging error the app
can make, and it happens today in every dense city.

**Independent Test**: With a set of known positions (district centres, points near borders,
the 21 approximate İstanbul districts), the suggestion names the containing district; at
uncertain positions the user is offered alternatives.

**Acceptance Scenarios**:

1. **Given** the phone is at 41.0255, 29.0280 (Üsküdar), **When** onboarding suggests a
   district, **Then** it is "ÜSKÜDAR, İSTANBUL".
2. **Given** the phone is inside a district whose reference point is shared with the province
   centre, **When** a suggestion is made, **Then** the district itself is named, not the
   province centre.
3. **Given** the phone is within the position's accuracy radius of a district border,
   **When** a suggestion is made, **Then** the user sees the suggested district marked as
   uncertain and can pick a neighbouring district with one tap.
4. **Given** only approximate location permission, **When** a suggestion is made, **Then**
   it is marked uncertain and the user is told that precise location gives a surer answer.
5. **Given** the user taps "Yenile" in Settings after moving, **When** the position is read,
   **Then** a fresh position is used, never a cached one, and the new district is suggested.
6. **Given** location permission is granted and the selected district is Kadıköy, **When**
   the user opens the app in Çankaya, **Then** a banner says "Çankaya, Ankara'da
   görünüyorsun" with a "Değiştir" action; tapping it switches the district, dismissing it
   keeps Kadıköy. The district never changes without the user's tap.

---

### User Story 2 - Times for my own district, and I know where they come from (Priority: P2)

A user in Kadıköy gets times calculated for Kadıköy itself, not for the İstanbul province
centre, because Diyanet does not publish separate times for Kadıköy. Next to the district a
short note says these times are calculated for the district and may differ from the Diyanet
app by a minute or two. Users in districts with their own Diyanet times see nothing extra and
keep the same minute as Diyanet.

**Why this priority**: the right minute for the place the user actually is, told honestly.
It ranks after P1 because it only matters once the right district is chosen.

**Independent Test**: Choose Kadıköy and Kartal. Kadıköy's times come from Kadıköy's own
location and show the note; Kartal shows no note and still matches Diyanet within ±1 minute.

**Acceptance Scenarios**:

1. **Given** a district without its own Diyanet times is selected, **When** the user looks at
   home, onboarding or settings, **Then** a short note says the times are calculated for this
   district and may differ from the Diyanet app by a minute or two.
2. **Given** a district with its own Diyanet times, **When** the user looks at the same
   screens, **Then** no note is shown.
3. **Given** any change made by this feature, **When** the Diyanet parity tests run, **Then**
   every time of every district Diyanet publishes stays within ±1 minute of Diyanet's
   published times.
4. **Given** a district without its own Diyanet times, **When** times are calculated,
   **Then** they are calculated from that district's own location (its documented centre),
   not from the province centre.

---

### User Story 3 - The qibla compass points to the Kaaba (Priority: P3)

A user holds the phone in a natural, slightly tilted way and turns until the needle aligns.
The direction matches the true qibla within a few degrees. If the phone's compass is
disturbed (near metal, magnets, not calibrated), the screen says so and shows how to fix it
instead of showing a confident wrong direction.

**Why this priority**: a wrong qibla is a serious error, but users use it less often than the
times, and it does not affect the reminders.

**Independent Test**: Simulated sensor input for known orientations gives the expected heading;
on a physical phone, the compass agrees with a known reference bearing (e.g. a street or
building edge measured on a map) within the target tolerance.

**Acceptance Scenarios**:

1. **Given** the phone's top points to true north, **When** the qibla screen is open,
   **Then** the dial shows north at the top.
2. **Given** the phone is tilted up to 30° from flat, **When** it is turned, **Then** the
   shown heading changes by no more than the tolerance compared with holding it flat.
3. **Given** a location in Turkey, **When** the heading is computed, **Then** the difference
   between magnetic and true north for that location and date is accounted for.
4. **Given** the compass reports low accuracy or a disturbed field, **When** the screen is
   open, **Then** a calibration hint is shown and the direction is visibly marked unreliable.
5. **Given** the phone has no compass sensor, **When** the screen is opened, **Then** the
   qibla bearing in degrees is still shown with a short explanation.

---

### Edge Cases

- Position outside Turkey (border towns, travel abroad): no district contains it; the nearest
  district is suggested and marked uncertain, as today's fallback.
- Position at sea or on a bridge (Boğaziçi): the nearest district on land is suggested and
  marked uncertain.
- District boundaries that changed (new districts): the data records its source date;
  a position inside a district missing from the app's list falls back to nearest and is
  marked uncertain.
- Accuracy radius larger than the district (approximate permission in dense İstanbul): the
  suggestion lists the districts the radius touches, nearest first, at most 5.
- "Yenile" with location off or no fresh fix: the existing message appears; the cached
  position is not silently used.
- Travel check without permission, with location off, or without a fix within a few seconds:
  nothing is shown; the app never asks for permission on open.
- Travel check lands in an uncertain spot (border, accuracy radius crosses districts): no
  banner; only a certain result in a different district triggers it.
- User dismisses the travel banner: it is not shown again for that same district until the
  position moves to yet another district or the app is restarted next day.
- Compass near a strong magnet or inside a car: marked unreliable rather than guessing.
- Phone held vertically (screen facing the user): the heading still follows where the top of
  the phone points, or the screen asks the user to hold it flatter.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The district suggestion MUST name the district whose area contains the user's
  position, determined on the phone without any network access.
- **FR-002**: Every district that has its own area, including the 208 without their own
  Diyanet times, MUST be suggestible. The province entries of the 30 metropolitan provinces
  (e.g. "İSTANBUL"), which cover no district area of their own, stay selectable from search.
- **FR-003**: When the position's accuracy radius crosses a district border, when only
  approximate permission is granted, or when no district contains the position, the
  suggestion MUST be marked uncertain and the user MUST be offered the other candidate
  districts (nearest first) to choose with one tap.
- **FR-004**: "Yenile" in Settings MUST request a fresh position and MUST NOT use a cached one.
  The onboarding suggestion MAY use a recent position as today.
- **FR-004a**: When the app is opened and location permission is already granted, it MUST
  read a position in the foreground without blocking the screen; if the position certainly
  lies in a district other than the selected one, it MUST show a banner offering to switch.
  It MUST NOT switch on its own, request permission, or read location in the background.
- **FR-005**: For a district without its own Diyanet times, the app MUST show a short note
  that the times are calculated for this district and may differ from the Diyanet app by a
  minute or two, on the screens where the district is shown.
- **FR-005a**: Times for each of the 208 districts without their own Diyanet times MUST be
  calculated from that district's own location, taken from a documented, freely licensed
  source (no invented coordinates).
- **FR-006**: Diyanet parity (every published time within ±1 minute for every fixture of a
  district Diyanet publishes) MUST keep passing.
- **FR-007**: The qibla heading MUST account for phone tilt up to at least 30° from flat and
  for the local difference between magnetic and true north.
- **FR-008**: The qibla screen MUST show a calibration hint and mark the direction unreliable
  when the compass reports low accuracy or a disturbed field.
- **FR-009**: Without a compass sensor, the qibla screen MUST still show the bearing in
  degrees and a short explanation.
- **FR-010**: District areas and the location of the 208 calculated districts MUST come from
  OpenStreetMap (ODbL). The app MUST show "© OpenStreetMap katkıcıları" where it states its
  sources, README MUST carry the same attribution, the derived boundary file MUST be published
  in the repository under ODbL, and its OSM extract date MUST be recorded.
- **FR-011**: All new user-facing text MUST come from the Turkish i18n resources.

### Key Entities

- **District**: an administrative district (province, name) with its area, its location
  for calculation, and whether Diyanet publishes its times (published) or not (calculated).
- **District suggestion**: the containing district, whether it is certain, and the
  alternatives when it is not.
- **Heading reading**: the direction the phone's top points relative to true north, with a
  reliability state (reliable, needs calibration, no sensor).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For a test set of at least 100 positions spread over all 81 provinces, including
  all 21 approximate İstanbul districts and 20 points within 500 m of a border, the suggested
  district (or, at uncertain positions, the first candidate) is the containing district in at
  least 98% of cases, and the containing district is among the offered candidates in 100%.
- **SC-002**: At Üsküdar (41.0255, 29.0280) the suggestion is Üsküdar.
- **SC-003**: Diyanet parity: 100% of fixture times of published districts stay within
  ±1 minute.
- **SC-003a**: All 208 calculated districts have a location distinct from their province
  centre (unless the district is the province centre), with its source recorded; for a
  sample of 10 (incl. Kadıköy, Üsküdar, Beşiktaş) the location lies inside the district.
- **SC-004**: With simulated sensor data, the computed heading is within 2° of the true value
  for tilts up to 30° and for every 45° step around the circle.
- **SC-005**: On a physical phone away from metal, the qibla direction agrees with a known
  reference bearing within 5°.
- **SC-006**: After "Yenile" at a new place, the new district is suggested in 100% of tries
  (emulator and phone).
- **SC-006a**: With the selected district Kadıköy and the phone placed in Çankaya, the
  banner appears within 10 seconds of opening the app; with the phone in Kadıköy, it never
  appears.
- **SC-007**: The suggestion still appears no slower than after 001 (warm path median within
  +100 ms of 26 ms on the emulator).

## Assumptions

- OpenStreetMap's Turkish district boundaries (admin level 6) are complete enough for all
  districts in the app, and a simplified copy fits on the phone at a reasonable size (target:
  adds under 2 MB to the APK). Districts missing in OSM fall back to nearest and are
  listed in the data build report.
- ODbL applies to the derived boundary database only; the app's code stays MIT.
- Whether Diyanet publishes a district is the one already recorded in the district list
  (`approximate` flag); this feature does not collect new Diyanet data.
- The district location for the 208 calculated districts is the OSM administrative centre
  of that district (falling back to a point inside its boundary), so no second source is
  needed.
- Public claims ("Diyanet ile aynı dakika" in README/AGENTS) are reworded during this
  feature to say "where Diyanet publishes".
- Magnetic declination can be computed on the phone from a standard model without network.
- "Naturally held" means screen up, tilted up to about 30°; a vertical phone is handled by
  asking the user to hold it flatter rather than full 3D augmented-reality pointing.
- UI changes are limited to the notes, uncertainty marking and calibration hint required here,
  using the current design language; the visual redesign is 003.
