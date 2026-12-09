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

Emulator: API 34 `google_apis` x86_64, release APK (debug key, no `INTERNET`), location fed with
`adb emu geo fix`. Emulator GPS only delivers a position when a fix is injected, so cold-fix
timing and "without Google" behavior need a physical phone.

| # | Phone | Scenario | Expected | Result | Date | Notes |
|---|---|---|---|---|---|---|
| 1 | with Google | fresh install, onboarding, "Hassas" | district suggested, ≤ baseline + 1 s | ✅ emulator | 2026-12-09 | 5 runs, median 26 ms (baseline 33 ms). **Phone**: cold GPS fix still to time |
| 2 | with Google | Settings → Yenile | district suggested | ✅ emulator | 2026-12-09 | "Konum güncellendi". Uses the 5-min cache like before: moving the emulator to Ankara still gave İstanbul (→ 002) |
| 3 | either, Android 12+ | onboarding, choose "Yaklaşık" | district suggested, no "izin reddedildi" | ✅ emulator | 2026-12-09 | Real dialog now offers Precise/Approximate; FINE denied, COARSE granted, suggestion shown; coordinates coarsened by the OS |
| 4 | without Google | onboarding outdoors, 10 tries | ≥ 9 suggestions within 15 s | ⏳ phone | | Needs a de-Googled phone or AOSP image outdoors |
| 5 | either | location off in quick settings | existing message at once; manual pick works | ✅ emulator | 2026-12-09 | Message after 14–15 ms, no timeout wait |
| 6 | either | deny permission | existing message; manual pick works | ✅ emulator | 2026-12-09 | "Konum bulunamadı — ilçenizi arayarak seçin", search "kadikoy" finds KADIKÖY |
| 7 | either | airplane mode, GPS on, outdoors | suggestion from GPS alone | ⏳ phone | | Emulator cannot simulate a real cold GPS fix |
| 8 | either | release APK: home, qibla, settings, notification, widget | all work as before | ✅ emulator (widget ⏳) | 2026-12-09 | Home, Kıble, Ayarlar open; test notification delivered without `INTERNET`. Widget not placed (code unchanged by 001) |

## Findings for later features

- **002**: at 41.0255, 29.0280 (Üsküdar) the suggestion is "İSTANBUL · İl merkezi".
- **002**: "Yenile" should force a fresh fix instead of the 5-minute cache.
- **002**: on the emulator's default orientation the qibla dial shows K (north) on the left and
  D (east) at the top — a 90° axis error consistent with `atan2(y, x)` in `src/domain/qibla.ts`.
- **003**: uppercase labels render "YENILE", "BILDIRIMLER" (should be "YENİLE", "BİLDİRİMLER");
  location-success alert uses a warning icon and says "İSTANBUL, İSTANBUL"; test notification
  and alert titles are hard-coded strings; version "0.2.0" shown in Settings.
