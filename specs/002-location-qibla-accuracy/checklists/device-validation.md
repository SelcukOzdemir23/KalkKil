# Device Validation: 002 Location and Qibla Accuracy

**Feature**: [spec.md](../spec.md) · scenarios from [quickstart.md](../quickstart.md) §2 and §3

Emulator: API 34 `google_apis` x86_64 (`kalkkil_test`), release APK signed with the debug key,
location fed with `adb emu geo fix <lon> <lat>`. Rows marked **phone** need a physical device
before release (constitution VIII).

## Emulator

| # | Device | Scenario | Expected | Result | Date | Notes |
|---|---|---|---|---|---|---|
| 1 | emulator | Fresh install, Üsküdar (29.0280 41.0255), Konumu kullan | ÜSKÜDAR, İSTANBUL; calculated note | | | |
| 2 | emulator | Pick KARTAL | No note | | | |
| 3 | emulator | Approximate permission only, same point | Uncertain, candidates, one tap selects | | | |
| 4 | emulator | KADIKÖY selected, Çankaya (32.8597 39.9208), reopen | Travel banner ≤ 10 s | | | |
| 5 | emulator | Dismiss banner, reopen | No banner same day | | | |
| 6 | emulator | Settings › Yenile after moving | New district, no cached result | | | |
| 7 | emulator | Upgrade from 0.2.0 with KADIKÖY | Coordinate migrated on first start | | | |
| 8 | emulator | Qibla with virtual sensors, portrait and landscape | North on top when top points north | ✅ emulator | 2026-12-09 | Kartal, flat, field 0/26/−40 µT: K at top, dial ~5° left (declination). Top east (−26/0/−40): K left, D top. 0/80/−90 µT (120 µT): needle muted, "Yön güvenilir değil" + calibration hint. Landscape (ROTATION_90): K right, as expected. Finding for 003: in landscape the dial is clipped at the top |
| 9 | emulator | Settings › Hakkında | OSM attribution | ✅ emulator | 2026-12-09 | "Harita verisi · © OpenStreetMap katkıcıları" |
| 10 | emulator | Suggestion timing, warm path, 10 runs | Median ≤ 126 ms | | | |

## Phone

| # | Device | Scenario | Expected | Result | Date | Notes |
|---|---|---|---|---|---|---|
| P1 | phone | Qibla vs known bearing, flat and ~30° tilt, away from metal | Within 5° (SC-005) | | | |
| P2 | phone | Compass near magnet / speaker | Calibration hint | | | |
| P3 | phone | Walk across a district border | Uncertain marking near the border | | | |
