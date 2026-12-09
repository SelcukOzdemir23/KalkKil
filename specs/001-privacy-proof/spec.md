# Feature Specification: Privacy Proof and Free Dependencies

**Feature Branch**: `001-privacy-proof`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Privacy proof and free dependencies. Make KalkKıl's privacy and
free-software claims verifiable, per constitution Principle I and Technical Constraints. The
release APK must not declare the INTERNET permission; the app must not depend on Google Play
Services or any proprietary library while location suggestion keeps working on phones with and
without Google services; remove the unused iOS project; README shows how to verify the claim.
Out of scope: F-Droid submission, reproducible builds, any UI redesign."

## Clarifications

### Session 2026-12-09

- Q: When do the privacy checks (no internet permission, no Google component) run
  automatically? → A: Always in the release pipeline; on pull requests only when Android
  native files or the dependency manifests change; and locally with one command.
- Q: On Android 12+, if the user grants only approximate location, does the app still suggest a
  district? → A: Yes. Precise location is requested but not required; an approximate grant is
  accepted and still produces a suggestion the user can confirm or change.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Anyone can verify the app cannot go online (Priority: P1)

A privacy-conscious user (or a reviewer) downloads the KalkKıl release APK. Before installing,
they inspect the permissions it declares and see that it cannot access the internet at all.
The README tells them exactly how to check this in one command.

**Why this priority**: "Reklamsız, çevrimdışı, konum cihazdan çıkmaz" is the app's headline
promise. Today the release declares internet access, so the promise rests on trust. This story
turns it into evidence and is valuable even if nothing else ships.

**Independent Test**: Build the release APK, list its declared permissions, and confirm that
internet access is absent; then use every screen of the installed app and confirm nothing is
broken.

**Acceptance Scenarios**:

1. **Given** a release APK built from this repository, **When** its declared permissions are
   listed with the command in the README, **Then** internet access does not appear.
2. **Given** the release APK installed on a phone, **When** the user goes through onboarding,
   the home screen, qibla, settings, notifications and the widget, **Then** everything works
   exactly as before.
3. **Given** a change that re-introduces internet access into the release build, **When** the
   release pipeline runs, **Then** it fails and names the reason.
4. **Given** a development (debug) build, **When** a developer runs it against the local
   bundler, **Then** it still loads, since debug builds may keep internet access.

---

### User Story 2 - Location suggestion works on phones without Google services (Priority: P2)

A user with a phone that has no Google services (a de-Googled ROM, a Huawei device, or a
privacy-focused setup) opens KalkKıl for the first time. The app suggests their district from
the phone's location just like it does on any other phone. Users with Google services see no
difference either.

**Why this priority**: free-software users are a core audience (constitution Principle I), and
a proprietary location library both excludes them and blocks a later F-Droid listing. It ranks
below P1 because manual district selection already works for everyone today.

**Independent Test**: On one phone with Google services and one without (or an emulator image
without Google APIs), run onboarding and Settings → "Yenile" and confirm a district is
suggested; then inspect the release build's dependencies and confirm no Google Play Services or
Firebase component is included.

**Acceptance Scenarios**:

1. **Given** a phone without Google services and location permission granted, **When** the
   user opens onboarding, **Then** the nearest district is suggested.
2. **Given** a phone with Google services, **When** the user taps "Yenile" in Settings,
   **Then** the nearest district is suggested, no slower than today.
3. **Given** location services are off, permission is denied, or no fix arrives, **When** the
   app tries to suggest a district, **Then** the user sees the same message as today and can
   choose a district by hand without waiting.
4. **Given** a change that adds a Google Play Services or Firebase component to the release
   build, **When** the release pipeline runs, **Then** it fails and names the component.
5. **Given** Android 12+ and the user picks "Yaklaşık" (approximate) in the permission dialog,
   **When** the app tries to suggest a district, **Then** a district is suggested and no
   "permission denied" message appears.

---

### User Story 3 - The repository is honestly Android-only (Priority: P3)

A contributor clones the repository and finds only what the app actually ships: no unused iOS
project that suggests a second platform the app does not support.

**Why this priority**: housekeeping that removes confusion and matches the constitution's
Technical Constraints; no user-visible effect.

**Independent Test**: Clone the repository, confirm there is no iOS project or iOS-only
configuration, and confirm install, tests and the Android build still succeed.

**Acceptance Scenarios**:

1. **Given** a fresh clone, **When** a contributor follows the README setup, **Then** install,
   typecheck, lint, tests and the Android build succeed with no iOS project present.
2. **Given** the source code, **When** it is searched for iOS-only branches and configuration,
   **Then** none remain beyond what shared libraries require.

---

### Edge Cases

- A dependency added in the future declares internet access in its own manifest: the release
  build must still not declare it, and the pipeline check catches it if it does.
- A phone has location hardware but the network-based provider is unavailable (airplane mode):
  the satellite fix alone must still produce a suggestion, as today.
- A phone has neither satellite nor network location enabled: the app fails fast with the
  existing message instead of waiting for the full timeout.
- The user grants only approximate location: the suggestion is made from the approximate fix;
  in dense cities it may be a neighbouring district, which the user sees on screen and can
  change with one tap. Making the suggestion itself more precise is feature 002, not this one.
- A cached location (younger than 5 minutes) exists: it may be used, as today.
- The release pipeline runs on a tag without signing secrets: the privacy checks still run and
  report before or alongside the signing failure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The release build MUST NOT declare internet access, including internet access
  contributed by third-party libraries. Read-only connectivity-state access MAY remain when a
  bundled library needs it for scheduling; it does not let the app send or receive data.
- **FR-002**: Development (debug) builds MAY declare internet access so the local bundler works.
- **FR-003**: The release pipeline MUST fail if the final release permission list contains
  internet access, and MUST report which permission caused the failure.
- **FR-004**: The release build MUST NOT include any Google Play Services, Google Play or
  Firebase component. Any other new dependency is checked for a free license when it is added
  (constitution Principle I).
- **FR-005**: The release pipeline MUST fail if such a component is present, and MUST name it.
- **FR-006**: District suggestion from the phone's location MUST work on phones with and without
  Google services, using only the location features built into Android.
- **FR-007**: District suggestion MUST keep today's behavior: coarse and precise requests start
  together and the first answer wins; a fix up to 5 minutes old may be reused; it never blocks
  onboarding; it only suggests, and the user's chosen district remains the source of times.
- **FR-007a**: The app MUST request precise location but MUST accept an approximate-only grant
  (Android 12+) as permission given, and MUST still produce a district suggestion from it.
  Today an approximate-only grant is reported as "Konum izni reddedildi"; this feature fixes
  that defect.
- **FR-008**: When no location can be obtained (permission denied, location off, timeout), the
  app MUST show the same messages as today and keep manual selection available.
- **FR-009**: The repository MUST NOT contain an iOS project or iOS-only configuration and code
  paths.
- **FR-009a**: The repository MUST NOT contain stale build outputs that could end up in an APK
  (today a JS bundle from October 2026 is committed under the Android assets).
- **FR-010**: The README MUST include a short section showing how anyone can verify that the
  release APK does not declare internet access.
- **FR-011**: Every check in FR-003 and FR-005 MUST also be runnable locally by a contributor
  with one documented command.
- **FR-012**: The checks in FR-003 and FR-005 MUST run automatically in the release pipeline on
  every release, and on every pull request that changes Android native files or the dependency
  manifests or the check itself (`android/`, `package.json`, `package-lock.json`,
  `tools/verify-privacy.sh`, `.github/workflows/privacy.yml`). Pull requests that change none of
  these MUST NOT run them, to keep the free CI quota.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Listing the release APK's permissions with the README command prints no internet
  permission (0 matches).
- **SC-002**: The release build contains 0 Google Play Services, Google Play or Firebase
  components.
- **SC-003**: On a phone without Google services, district suggestion succeeds within 15 seconds
  outdoors with location on, in at least 9 of 10 attempts.
- **SC-004**: On a phone with Google services, the time to a district suggestion in onboarding
  is not more than 1 second slower than before this change (today: under ~2 seconds cold).
- **SC-005**: A deliberately re-introduced internet permission or Google component makes both
  the pull-request check and the release pipeline fail in 100% of runs.
- **SC-006**: All existing automated tests still pass, and no screen changes visually.

## Assumptions

- The app has no feature that needs the network; removing internet access breaks nothing for
  users. (README and `docs/DECISIONS.md` already state that times are computed on the device
  and reverse geocoding was removed.)
- "Proprietary" means any library not under a free license recognized by the FSF or OSI;
  Google Play Services and Firebase are the known cases.
- Device validation for location uses one physical phone with Google services and one
  environment without them (a phone or an emulator image without Google APIs).
- The iOS project is not used by anyone; removing it needs no migration.
- F-Droid submission and reproducible builds are later work (`docs/ROADMAP.md`, v2).
