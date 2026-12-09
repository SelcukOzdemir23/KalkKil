# Device Validation: 001 Privacy Proof

**Feature**: [spec.md](../spec.md) · scenarios from [quickstart.md](../quickstart.md) §4

Record each run. "Emulator" rows are a stand-in; rows marked **phone** still need a physical
device before release (constitution VIII).

## SC-004 baseline (T015a, before the change)

| Run | Device | Build | Time to suggestion | Notes |
|---|---|---|---|---|
| | | `main` | | |

Median:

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
