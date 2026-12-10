# Quickstart: Validate Location and Qibla Accuracy

Prerequisites: as in `AGENTS.md` (JDK 17, Android SDK 36, AVD `kalkkil_test`). Emulator
location is set with `adb emu geo fix <lon> <lat>`. Use the release APK (Metro cannot serve
from a path containing "ı").

## 1. Automated checks

```bash
npm ci && npm run typecheck && npm run lint -- --quiet && npm test
(cd android && ./gradlew assembleRelease) && npm run verify:privacy -- --apk android/app/build/outputs/apk/release/app-release.apk
```

Expected:
- `diyanet.test.ts` green (SC-003).
- `district-locate.test.ts`: ≥ 100 positions, ≥ 98% first-candidate correct, 100% contained
  in candidates, Üsküdar → ÜSKÜDAR (SC-001, SC-002).
- `districts.test.ts`: calculated entries differ from their province, sample of 10 inside
  their polygon (SC-003a).
- `qibla.test.ts`: tilt/rotation/reliability cases within 2° (SC-004).
- `docs/data/boundaries-report.md`: size ≤ 2 MB, Decision 5 median ≤ 1 min.

## 2. Emulator

| # | Steps | Expected |
|---|---|---|
| 1 | Fresh install, `geo fix 29.0280 41.0255`, onboarding → Konumu kullan | "ÜSKÜDAR, İSTANBUL" suggested; note about calculated times visible |
| 2 | Pick KARTAL | No note |
| 3 | Approximate permission only, same point | Suggestion marked uncertain, candidates listed, one tap selects |
| 4 | Select KADIKÖY, `geo fix 32.8597 39.9208` (Çankaya), reopen app | Banner "ÇANKAYA, ANKARA'da görünüyorsun · Değiştir" within 10 s (SC-006a) |
| 5 | Dismiss banner, reopen | No banner the same day |
| 6 | Settings › Yenile after `geo fix` to another district | New district suggested, no cached result (SC-006) |
| 7 | Upgrade from a 0.2.0 install with KADIKÖY selected | Times change to Kadıköy's calculated coordinate on first start |
| 8 | Qibla screen, extended controls › virtual sensors, rotate device | North on top when the device's top points north; rotating to landscape keeps the dial correct |
| 9 | Settings › Hakkında | "Harita verisi: © OpenStreetMap katkıcıları" |
| 10 | Suggestion timing (warm path), 10 runs | Median ≤ 126 ms (SC-007) |

## 3. Physical phone (owner)

- Qibla against a known bearing (a straight street edge measured on a map), phone flat and
  tilted ~30°, away from metal: within 5° (SC-005).
- Hold near a magnet / speaker: calibration hint appears.
- Real walk across a district border: uncertain marking near the border.
