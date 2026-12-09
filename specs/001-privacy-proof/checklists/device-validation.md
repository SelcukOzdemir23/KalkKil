# Device Validation: 001 Privacy Proof

**Feature**: [spec.md](../spec.md) · scenarios from [quickstart.md](../quickstart.md) §4

Record each run. "Emulator" rows are a stand-in; rows marked **phone** still need a physical
device before release (constitution VIII).

## SC-004 baseline (T015a, before the change)

Measured inside `detectDistrict()` (permission granted beforehand, cold start, location
from `adb emu geo fix 29.0280 41.0255`, so a last-known fix exists — the warm path users hit
most). Release build of the old location code, signed with the debug key, no `INTERNET`.

| Run | Device | Build | Time to suggestion | Notes |
|---|---|---|---|---|
| 1 | Emulator API 34 `google_apis` | old location code | 27 ms | |
| 2 | Emulator API 34 `google_apis` | old location code | 23 ms | |
| 3 | Emulator API 34 `google_apis` | old location code | 33 ms | |
| 4 | Emulator API 34 `google_apis` | old location code | 49 ms | |
| 5 | Emulator API 34 `google_apis` | old location code | 40 ms | |

Median: **33 ms** (emulator, warm). A cold GPS fix on a physical phone is still to be timed
(phone).

Side finding for 002: at 41.0255, 29.0280 (Üsküdar) the suggestion is "İSTANBUL · İl
merkezi", not Üsküdar.

## Scenarios

| # | Phone | Scenario | Expected | Result | Date | Notes |
|---|---|---|---|---|---|---|
| 1 | with Google | fresh install, onboarding, "Hassas" | district suggested, ≤ baseline + 1 s | | | |
| 2 | with Google | Settings → Yenile | district suggested | | | |
| 3 | either, Android 12+ | onboarding, choose "Yaklaşık" | district suggested, no "izin reddedildi" | | | |
| 4 | without Google | onboarding outdoors, 10 tries | ≥ 9 suggestions within 15 s | | | |
| 5 | either | location off in quick settings | existing message at once; manual pick works | | | |
| 6 | either | deny permission | existing message; manual pick works | | | |
| 7 | either | airplane mode, GPS on, outdoors | suggestion from GPS alone | | | |
| 8 | either | release APK: home, qibla, settings, notification, widget | all work as before | | | |
