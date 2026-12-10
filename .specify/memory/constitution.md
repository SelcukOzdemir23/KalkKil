<!--
Sync Impact Report
- Version: 1.0.0 → 1.1.0 (MINOR: Principle II materially expanded)
- Changed: II. Same Minute as Diyanet — the ±1 min parity rule is unchanged for districts
  Diyanet publishes; the 208 `approximate` districts are now calculated from their own
  location (owner decision, spec 002) instead of the province centre, with a visible note.
- Follow-up: README and AGENTS claims, docs/DECISIONS.md entry (spec 002 implementation).
-->
# KalkKıl Constitution

KalkKıl is an open-source (MIT), ad-free, offline prayer-times app for Android, made for people
in Turkey who follow Diyanet's times. Its promise: the right minute, on the phone, without asking
for anything in return. It is made for everyone, from a teenager to a grandparent with large
system fonts. It treats the day as something to measure, and its interface behaves like a
measuring instrument. Voice: calm, short, never commanding.

## Core Principles

### I. Private by Proof, Free by Design

- The app MUST NOT make network requests. No analytics, crash reporting, ads, accounts, or
  remote config.
- Location MUST NOT leave the device. GPS only suggests a district; the district is stored
  on the phone.
- The release APK MUST NOT declare the `INTERNET` permission. Debug builds MAY keep it for
  the Metro bundler. Release verification MUST check the merged release manifest.
- Dependencies MUST be MIT or a compatible free license. Proprietary SDKs and Google Play
  Services / Firebase are forbidden, so the app can enter F-Droid and run on phones without
  Google services.
- The app MUST build from this repository alone with documented, free tools.

Rationale: "offline" is a claim; a manifest without `INTERNET` is evidence anyone can check.
Free software users choose apps they can verify, build and redistribute.

### II. Same Minute as Diyanet (NON-NEGOTIABLE)

- Prayer times MUST be calculated on the device (`adhan`, Diyanet parameters), anchored to
  the selected district's reference coordinate, not to raw GPS.
- `__tests__/domain/diyanet.test.ts` (every time within ±1 minute of Diyanet's published
  times) MUST pass on every change that touches calculation parameters, district data, or
  the time domain.
- Districts for which Diyanet publishes no times of its own MUST be marked `approximate`.
  Their times MUST be calculated from the district's own location, taken from a documented,
  freely licensed source; invented coordinates are forbidden. The app MUST tell the user that
  these times are calculated, not published by Diyanet, and MAY differ from the Diyanet app
  by a minute or two.

Rationale: a prayer-times app that is off by a minute has failed at its only job. Where
Diyanet publishes, we match it; where it does not, the closest honest answer is the
district's own sky, not the province centre's.

### III. Reliable Without Opening the App

- Prayer notifications MUST be scheduled as a 7-day rolling window and rescheduled after
  boot, app update, time change, and time zone change.
- The home-screen widget MUST stay correct for 7 days without the app being opened.
- The app MUST NOT run a foreground service. Live countdowns MUST use `Chronometer`
  (system-drawn); prayer transitions MUST be driven by `AlarmManager`.
- Any persistent or ongoing notification MUST follow the same model and MUST be something
  the user can turn off in Settings.

Rationale: users open a prayer app a few times a day; it has to be right the rest of the time,
without draining the battery.

### IV. Fewer, Finished Features

- Every feature MUST serve the core promise: the right time, reminded reliably, privately.
- A feature ships complete (empty, error and loading states, Turkish copy, accessibility) or
  not at all.
- Ideas outside the current version's scope are recorded in `docs/ROADMAP.md` under a later
  version and MUST NOT enter the code.

Rationale: a small app that is fully finished beats a large one that is half finished.

### V. A Design Language of Its Own, No AI Slop

- KalkKıl MUST be recognizable without its logo: the measuring-instrument language
  (hairlines, scale ticks, mono numerals, one tile-green accent, sharp corners) is defined
  in `docs/DESIGN.md`. It MUST NOT look like a template, a generic prayer app (mosque
  silhouettes, gold-on-green ornament, crescent clip art) or a generic AI-made app.
- UI work MUST follow `docs/DESIGN.md`; when a rule has to change, `docs/DESIGN.md` MUST be
  updated first.
- All colors, spacing, radii and typography MUST come from theme tokens. No hard-coded values
  in screens.
- Forbidden patterns:
  - purple/blue gradients, any gradient used as decoration
  - glassmorphism, shadows and glow (separation is done with hairlines and space)
  - cards nested in cards; rounding beyond the radius scale
  - stock icon libraries used as-is (icons are the project's own glyphs)
  - decorative emoji
  - placeholder or filler copy
- Light and dark themes MUST both be supported.

Rationale: this is a portfolio piece. Generic, template-looking UI erases the point.

### VI. Onboarding That Earns Trust

- First launch MUST explain, briefly and warmly, what the app does and why each permission
  (location, notifications, exact alarms, battery optimization) is needed, before asking.
- The app MUST be fully usable with every permission denied: the district can be chosen by
  hand and times are shown without notifications.
- Onboarding MUST show proof before it asks for commitment: the chosen district's times for
  today appear as soon as a district is picked.
- Onboarding MUST NOT block: no waiting on GPS, no permission dialog that holds the next step.
- The app MUST show when reminders cannot fire (notifications off, exact alarms denied,
  aggressive battery saving) and how to fix it, including manufacturer-specific guidance.

Rationale: permissions explained up front are granted; a reminder that silently fails is worse
than no reminder.

### VII. Clear for Everyone

- Every screen MUST be understandable on first sight without a tutorial: one main job per
  screen, plain Turkish, no jargon, no developer data on screen.
- v1 is Turkish only. All user-facing strings MUST still come from i18n resources so other
  languages can be added without touching screens.
- Copy MUST follow Turkish casing rules (`İ/ı`, sentence case).
- The UI MUST provide:
  - screen-reader labels
  - scaling with system font size without clipping
  - WCAG AA contrast
  - touch targets of at least 48dp
- Accessibility is checked on every PR that touches UI.

Rationale: the app is used by people of every age, often older users with large system fonts.

### VIII. Tested Quality

- Business logic MUST live in the pure domain layer (`src/domain/`) and MUST have unit tests:
  calculation, schedules, notification and widget plans, kerahat, qibla.
- TypeScript MUST be strict. `any` is forbidden.
- Errors MUST be handled or propagated, never silently swallowed.
- Notification, widget, alarm and permission behavior MUST be verified on a physical Android
  device before a release, using the feature's device-validation checklist.

Rationale: the parts that cannot be seen (a notification at 04:51) are the parts that matter.

## Technical Constraints

- Platform: Android only. iOS is out of scope; the `ios/` folder is removed.
- Stack: React Native 0.76 (bare), TypeScript, Kotlin for widget, notification and other
  native code.
- Build: JDK 17, Android SDK as pinned in `android/build.gradle`. `minSdk` 24; `targetSdk`
  is kept current with Google's requirements.
- Distribution: signed APK on GitHub Releases; F-Droid is a target for a later version.
  No Play Store in v1. The signing key never enters the repository.

## Development Workflow

- Every feature goes through Spec Kit: `/speckit-specify` → `/speckit-clarify` →
  `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` → `/speckit-implement`.
- No direct commits to `main`. Spec work uses the `NNN-short-name` branch Spec Kit creates;
  other work uses `chore/…`, `fix/…`, `docs/…`.
- Commits follow Conventional Commits (`feat(scope): …`, `fix`, `refactor`, `test`, `chore`,
  `docs`).
- A branch is merged only through a PR the owner has approved; the branch is then deleted.
- Before merge: `npm run typecheck`, `npm run lint -- --quiet`, `npm test` MUST pass; native
  changes MUST also pass `./gradlew assembleDebug`.
- Decisions that are expensive to reverse are recorded in `docs/DECISIONS.md` with date,
  context, measurement and outcome.
- `CHANGELOG.md` follows Keep a Changelog; versions follow Semantic Versioning.

## Governance

- This constitution wins every conflict. Source order: constitution → `specs/<NNN>/` →
  `docs/DESIGN.md` → `AGENTS.md` (runtime guidance for agents).
- Amendments are made with `/speckit-constitution`, approved by the owner, and versioned:
  MAJOR for removing or redefining a principle, MINOR for a new principle or materially
  expanded rule, PATCH for wording.
- Every plan MUST pass the Constitution Check gate; every PR review checks compliance.
  A justified exception is written into the feature's `plan.md` (Complexity Tracking).

**Version**: 1.1.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
