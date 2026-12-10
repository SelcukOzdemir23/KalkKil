# Feature Specification: Onboarding That Earns Trust

**Feature Branch**: `004-trusted-onboarding`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Onboarding that earns trust (roadmap 004). A prayer-time app is only
useful if its reminders actually arrive. Explain each permission before asking, never block on a
denial, show in one place whether reminders will arrive (notification permission, muted channel,
exact alarms, battery optimisation, manufacturer background killers) with a one-tap fix for each,
refresh on return from system settings, and let the user send a real test notification now and
one through the real reminder path about a minute later."

## Context

Today first launch is one screen (`docs/DECISIONS.md`, onboarding decision):
- a district suggestion;
- today's times as proof;
- a "Vakitten önce bildir" switch;
- "Başla".

Two gaps remain against constitution VI:

1. **Permissions without a reason.** The notification permission dialog appears without a
   word of explanation. The location dialog also opens before the user is told why.
2. **Silent failure.** Nothing tells the user that reminders will not fire. On many phones
   they fail silently:
   - Xiaomi, Huawei and Samsung battery saving stops background work;
   - exact alarms can be revoked;
   - the notification channel can be muted.

   Settings has a "Test bildirimi gönder" row, but it only proves that an immediate
   notification can be shown. It does not prove that a scheduled one arrives.

Constitution III says reminders must work without opening the app. Constitution VI says the
app must show when they cannot, and how to fix it, including manufacturer-specific guidance.

## Clarifications

### Session 2026-12-10

- Q: Where does the readiness check appear in first launch? → A: Onboarding stays one screen;
  a Home notice after "Başla" opens the readiness view when something is not ready.
- Q: Can the Home "may not arrive" notice be dismissed? → A: Yes, for 7 days; it returns if an
  item is still not ready.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - I know why I'm asked before I'm asked (Priority: P1)

On first launch, each permission is explained in one short, warm Turkish sentence before the
system dialog opens. The sentence says what the permission is for and that the data stays on
the phone. Saying no never stops the user: the district can be picked by hand, and times are
shown without notifications.

**Why this priority**: Explained permissions are granted more often. A denial that blocks the
app breaks constitution VI.

**Independent Test**: Fresh install, then deny every permission. The user still reaches Home with
a hand-picked district and today's times. Before each system dialog, its explanation was visible.

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** onboarding opens, **Then** the location explanation is
   visible before or with the system location dialog, and choosing a district by hand is
   available at the same moment.
2. **Given** onboarding with the notification switch on, **When** the user taps "Başla",
   **Then** the notification explanation has been on screen next to the switch, and the system
   dialog does not hold the move to Home.
3. **Given** location denied, **When** onboarding continues, **Then** the search list opens with
   a one-line note, and no error dialog appears.
4. **Given** notifications denied, **When** the user reaches Home, **Then** times are shown and
   the app does not ask again on its own.

---

### User Story 2 - I can see whether my reminders will arrive, and fix it in one tap (Priority: P1)

A readiness view lists the conditions a reminder needs, each marked ready or not:
- notifications allowed;
- the prayer channel not muted;
- exact alarms allowed;
- battery optimisation off for KalkKıl;
- on phones known to kill background apps, the maker's extra setting (for example Xiaomi
  autostart or Samsung "never sleeping apps").

Each item that is not ready has one action:
- it opens the exact system screen where Android offers one;
- otherwise it shows two or three short steps for the user's phone brand.

The view rechecks when the user comes back from system settings.

**Why this priority**: This is the core of the feature. A reminder that silently fails is
worse than no reminder (constitution VI).

**Independent Test**: On the API 34 emulator:
1. Turn notifications off for the app in system settings, open the readiness view, and see
   the item marked not ready.
2. Tap its fix and land on the app's notification settings.
3. Turn notifications on, press back, and see the item ready without reopening the app.

**Acceptance Scenarios**:

1. **Given** every condition met, **When** the readiness view opens, **Then** every item reads
   ready and a one-line summary says reminders will arrive.
2. **Given** exact alarms denied, **When** the view opens, **Then** that item is not ready, its
   fix opens the exact-alarm setting for KalkKıl, and the item updates after the user returns.
3. **Given** battery optimisation on for KalkKıl, **When** the user taps its fix, **Then** the
   system asks to exempt KalkKıl, or the relevant system screen opens.
4. **Given** a Xiaomi phone, **When** the view opens, **Then** an extra "Otomatik başlatma"
   item appears with short MIUI/HyperOS steps and an action that tries to open the maker's
   screen. If that screen cannot be opened, the app's own system details page opens instead.
5. **Given** notifications turned off in onboarding, **When** the readiness view opens,
   **Then** it does not show not-ready warnings. It shows one line saying reminders are off,
   with a way to turn them on.
6. **Given** a condition not ready, **When** the user is on Home, **Then** a quiet one-line
   notice says reminders may not arrive and opens the readiness view.
7. **Given** the Home notice dismissed, **When** the user opens the app within 7 days,
   **Then** the notice is hidden. After 7 days it returns if an item is still not ready.

---

### User Story 3 - I can see a real reminder arrive (Priority: P2)

From the readiness view, the user can test the two paths:
- **Now:** a real notification is shown immediately.
- **In 1 minute:** a notification is scheduled through the same timed-alarm path that prayer
  reminders use. If it arrives with the screen off and the app closed, reminders work on this
  phone.

**Why this priority**: The readiness view can only check settings. A scheduled test proves the
behaviour on the user's own phone. That matters most on phones with maker-specific restrictions
that cannot be detected.

**Independent Test**: Tap "1 dakika sonra", lock the phone, close the app from recents. One
minute later the test notification arrives and says so.

**Acceptance Scenarios**:

1. **Given** notifications allowed, **When** the user taps "Şimdi", **Then** a test notification
   appears within 2 seconds.
2. **Given** notifications and exact alarms allowed, **When** the user taps "1 dakika sonra"
   and locks the phone, **Then** a notification arrives within 60–75 seconds through the same
   path as prayer reminders.
3. **Given** a scheduled test pending, **When** the user looks at the view, **Then** it shows
   the expected time. If the time passes while the app is open and nothing arrived, a line
   suggests the remaining fixes.
4. **Given** notifications not allowed, **When** the user taps a test, **Then** no test is sent
   and the notification item's fix is offered instead.

---

### Edge Cases

- **Android 12 (API 31–32):** exact alarms are granted by default but can be revoked. Android 13
  and later declare both alarm permissions. The check reports what the system says, whatever
  the version.
- **Android 7–12:** there is no runtime notification permission, only the app-level and channel
  switches. These count as the notification item.
- **Unknown maker:** no maker item is shown. A small note says a one-minute test is the surest
  check.
- **Repeated test taps:** a second "1 dakika sonra" replaces the pending test and does not add
  another.
- **Test while a prayer time is due:** prayer reminders are not changed or cancelled by tests.
- **Muted channel:** if the user muted only the prayer channel, the item says so and opens that
  channel's settings, not the app's.
- **Return from settings with nothing changed:** the item stays not ready, with no error dialog.
- **Notifications switched off in Settings:** Home shows no "not ready" notice. The off state
  is a choice, not a failure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Before the system location dialog, onboarding MUST show one Turkish sentence
  saying why location is used and that it stays on the device. The manual district choice MUST
  be available at the same moment.
- **FR-002**: The notification switch in onboarding MUST carry one Turkish sentence saying what
  the reminders are and that nothing leaves the device. The system dialog MUST NOT delay the move
  to Home. This keeps the current non-blocking behaviour.
- **FR-003**: Denying any permission MUST NOT block, loop or show an error dialog. The app MUST
  NOT ask for a denied permission again on its own. It is asked again only from a user action in
  the readiness view.
- **FR-004**: A readiness view MUST list these items, each with a state (ready / not ready /
  not applicable):
  - notifications allowed for the app;
  - prayer channel enabled;
  - exact alarms allowed;
  - battery optimisation off for the app;
  - on known makers, one maker-specific background item.
- **FR-005**: Each not-ready item MUST offer one action:
  - open the most specific system screen available for that item, or ask directly where
    Android allows it;
  - when no screen can be opened, fall back to the app's system details page;
  - for maker items, also show two or three short, brand-specific Turkish steps.
- **FR-006**: The readiness view MUST re-check every item when the app returns to the
  foreground, with no manual refresh.
- **FR-007**: Maker guidance MUST cover:
  - Xiaomi/Redmi/POCO (MIUI, HyperOS);
  - Samsung (One UI);
  - Huawei/Honor (EMUI, MagicOS);
  - Oppo/Realme (ColorOS);
  - Vivo (Funtouch, OriginOS);
  - OnePlus (OxygenOS).

  The maker MUST be detected on the device.
- **FR-008**: The readiness view MUST offer two tests:
  - **Now:** an immediate notification;
  - **In 1 minute:** a notification scheduled through the same timed-alarm path as prayer
    reminders.

  A scheduled test MUST:
  - replace any earlier pending test;
  - never alter prayer reminders;
  - say in its text that it is a test.
- **FR-009**: The readiness view MUST be reachable from Settings. First launch stays one
  screen. If anything is not ready after "Başla", the Home notice (FR-010) leads to the view.
  No extra onboarding step is added.
- **FR-010**: When notifications are enabled in the app and any item is not ready, Home MUST
  show a one-line notice that opens the readiness view. The user can dismiss it. It then
  stays hidden for 7 days and reappears if an item is still not ready.
- **FR-011**: When notifications are switched off in the app, the readiness view MUST show a
  single "Bildirimler kapalı" line with a way to turn them on. Home MUST show no warning.
- **FR-012**: All texts MUST come from `src/i18n/tr.ts`, in Turkish casing. The view MUST use
  the 003 design language: project glyphs, 48 dp targets and screen-reader labels for every
  item and its state.
- **FR-013**: The feature MUST NOT add network access, Google Play Services, a foreground
  service, or a non-MIT-compatible dependency.
- **FR-014**: The existing "Test bildirimi gönder" row in Settings MUST be replaced by the
  entry to the readiness view. There MUST be one place to test, not two.

### Key Entities

- **Readiness item**: id, state (ready / notReady / notApplicable), Turkish title, one-line
  reason when not ready, and fix action (system screen, direct request, or guidance only).
- **Maker profile**: the detected brand family, its extra background item, and its short steps.
  Picked from the device's manufacturer and brand.
- **Notice dismissal**: the date the Home notice was dismissed; the notice is hidden for 7 days
  from it.
- **Scheduled test**: the pending time (at most one). It is kept so the view can show "expected
  at 14:31" and replace it.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user who denies every permission reaches Home with today's times in
  under 60 seconds, with no error dialog.
- **SC-002**: Every system permission dialog in first launch has its explanation visible on
  screen at the same moment (checked on screenshots).
- **SC-003**: For each of the four standard items (notifications, channel, exact alarms,
  battery), disabling it in system settings makes the view show it not ready, and its fix
  reaches the right screen in one tap (checked on the emulator).
- **SC-004**: After the user fixes an item in system settings and comes back, the view shows the
  new state within 1 second, with no manual refresh.
- **SC-005**: With the screen off and the app closed from recents, the one-minute test arrives
  within 75 seconds on the owner's phone.
- **SC-006**: Home never shows the "may not arrive" notice when all items are ready, and never
  shows it when notifications are turned off by choice.

## Assumptions

- Distribution is APK-only, outside the Play Store (DECISIONS §5). Asking directly for the
  battery-optimisation exemption is therefore acceptable. Store policy for that request does
  not apply.
- Maker detection uses only on-device information (manufacturer and brand). Maker screens are
  opened best-effort. When a maker screen cannot be opened, the app's system details page is the
  fallback. The app does not claim to detect maker settings it cannot read. Those items show
  guidance and rely on the one-minute test.
- The prayer channel is the existing notification channel. A separate test channel is not added.
- Verification follows the owner's direction: the API 34 emulator for the standard items, and
  the owner's phone for maker behaviour and the locked-screen test. No older-API emulators.
- Visual style is the current 003 language. A later change of visual direction will restyle
  this view like the others.
