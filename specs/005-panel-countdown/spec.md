# Feature Specification: Prayer Times in the Notification Panel

**Feature Branch**: `005-panel-countdown`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Prayer times in the notification panel (roadmap 005): an
ongoing notification with a live countdown to the next prayer and the day's times, with no
foreground service."

## Context

The home-screen widget already shows the next prayer with a live countdown. It does this
without a foreground service: the countdown runs in a system clock view, and an exact alarm
moves the widget to the next prayer at each transition (`docs/DECISIONS.md` §2). Many users
do not add widgets, but every user pulls down the notification panel. The panel is the place
to glance at "how long until Öğle" without opening the app.

Constitution III forbids a foreground service. The panel entry must therefore be a normal
notification that is re-posted at each prayer transition by the same alarm the widget uses.

## Clarifications

### Session 2026-12-10

- Q: If the user swipes the panel entry away, what happens? → A: It comes back at the next
  prayer transition. Swiping hides it only until then.
- Q: Should the entry show an icon in the status bar? → A: First "no". On the emulator, Android
  shrank an icon-less (minimum-importance) entry to one line and hid the countdown. Asked again:
  the countdown wins. The entry is low-importance and silent; it shows a small status-bar icon
  unless the phone hides silent notifications there.
- Q: Is the feature on by default? → A: Yes, on from first launch when notifications are
  allowed. It can be turned off in Settings.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Next prayer in the panel (Priority: P1)

A user pulls down the notification panel and sees "Öğle · 01:12:30" counting down, without
opening KalkKıl.

**Why this priority**: This is the feature.

**Independent Test**: With the feature on, open the panel. The entry shows the next prayer's
name, its time, and a countdown that moves every second. At the prayer time, the entry
switches to the following prayer within a minute, with the app closed.

**Acceptance Scenarios**:

1. **Given** the feature is on and notifications are allowed, **When** the user opens the
   panel, **Then** they see the next prayer, its time and a live countdown.
2. **Given** the app is closed, **When** a prayer time passes, **Then** the entry switches to
   the following prayer without the app being opened.
3. **Given** the phone restarts, **When** it finishes booting, **Then** the entry is back with
   the correct countdown.
4. **Given** the user swipes the entry away, **When** the next prayer transition comes,
   **Then** the entry comes back.

### User Story 2 - The day's times (Priority: P2)

The user expands the entry and sees all six of today's times, so they do not need the app for
a quick look.

**Independent Test**: Expand the entry. The six times show, and the next one is marked.

**Acceptance Scenarios**:

1. **Given** the entry is shown, **When** the user expands it, **Then** they see İmsak,
   Güneş, Öğle, İkindi, Akşam and Yatsı with today's times.
2. **Given** the entry is shown, **When** the user taps it, **Then** KalkKıl opens.

### User Story 3 - Turn it off (Priority: P1)

A user who does not want a permanent entry turns it off in Settings, and it disappears at once
and stays away.

**Independent Test**: Turn the switch off. The entry disappears, and it does not return at the
next transition or after a reboot.

**Acceptance Scenarios**:

1. **Given** the feature is on, **When** the user turns off "Bildirim panelinde vakitler",
   **Then** the entry is removed immediately and does not come back.
2. **Given** the feature is off, **When** the user turns it on, **Then** the entry appears
   immediately.

### Edge Cases

- **No notification permission:** nothing is posted. The switch still saves the choice, and
  the entry appears once permission is granted.
- **Plan runs out:** after the stored days (7) without the app being opened, the entry is
  removed rather than showing a wrong countdown.
- **Exact alarms revoked:** the transition may be late by minutes. The readiness view (004)
  already reports this.
- **Prayer reminders turned off:** the panel entry is a separate choice and keeps working.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The panel entry MUST show the next prayer's name, its time, and a live
  countdown to it.
- **FR-002**: The countdown MUST run without a foreground service and without waking the app
  every second.
- **FR-003**: The entry MUST switch to the following prayer at each prayer time with the app
  closed, and MUST be restored after a reboot.
- **FR-004**: The expanded entry MUST show today's six times, with the next one marked.
- **FR-005**: The entry MUST be silent: no sound, no vibration, no heads-up, no badge. A small
  status-bar icon is accepted (Clarifications).
- **FR-006**: A swiped-away entry MUST come back at the next prayer transition.
- **FR-007**: Settings MUST have a switch "Bildirim panelinde vakitler", on by default. Turning
  it off MUST remove the entry at once and keep it away across transitions and reboots.
- **FR-008**: Tapping the entry MUST open KalkKıl.
- **FR-009**: When the stored plan has no future prayer, the entry MUST be removed.
- **FR-010**: All texts MUST come from the app's Turkish text file; native-only labels use
  Android string resources.

### Key Entities

- **Panel setting**: on or off. Read by the native side, so it lives where the widget's plan
  lives.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With the app closed and the screen off, the entry shows the correct next prayer
  within one minute after each prayer time.
- **SC-002**: The countdown matches the in-app countdown to the second.
- **SC-003**: Turning the switch off removes the entry within one second.
- **SC-004**: No foreground service and no new permission appear in the release manifest.

## Assumptions

- Android only; the app has no iOS target.
- The entry uses a separate, silent notification channel, so users can also hide it from
  system settings.
- The widget's 7-day plan is the single source of times; no new calculation on the native side.
