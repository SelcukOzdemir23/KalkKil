# Device Validation: 002 Location and Qibla Accuracy

**Feature**: [spec.md](../spec.md) · scenarios from [quickstart.md](../quickstart.md) §2 and §3

Emulator: API 34 `google_apis` x86_64 (`kalkkil_test`), release APK signed with the debug key,
location fed with `adb emu geo fix <lon> <lat>`. Rows marked **phone** need a physical device
before release (constitution VIII).

## Emulator

| # | Device | Scenario | Expected | Result | Date | Notes |
|---|---|---|---|---|---|---|
| 1 | emulator | Fresh install, Üsküdar (29.0280 41.0255), Konumu kullan | ÜSKÜDAR, İSTANBUL; calculated note | ✅ emulator | 2026-12-10 | "ÜSKÜDAR / İSTANBUL" with the calculated-district note (before 002: "İstanbul · İl merkezi") |
| 2 | emulator | Pick KARTAL | No note | ✅ emulator | 2026-12-10 | KARTAL reached via Settings › Yenile at 40.8890, 29.1880 (row 6); no note in Settings or on the times screen |
| 3 | emulator | Approximate permission only, same point | Uncertain, candidates, one tap selects | ✅ emulator | 2026-12-10 | "EMİN DEĞİLİZ" + approximate-permission text, candidates Çankaya / Mamak; one tap on Mamak selected MAMAK. The coarse fix was Ankara, not Üsküdar: Android keeps the last coarse location for ~10 min, and only the GPS test provider had moved. Platform behaviour, not app |
| 4 | emulator | KADIKÖY selected, Çankaya (32.8597 39.9208), reopen | Travel banner ≤ 10 s | ✅ emulator | 2026-12-10 | "Çankaya, Ankara'da görünüyorsunuz" 6.5 s after `am start` (cold start, measured with uiautomator polling). `adb emu geo fix` did not move the API 34 GPS; location fed with `cmd location providers set-test-provider-location gps` (shell uid, mock_location allowed) |
| 5 | emulator | Dismiss banner, reopen | No banner same day | ✅ emulator | 2026-12-10 | Kapat stored `ANKARA/ÇANKAYA@2026-12-10`; with the 15-min throttle cleared the check ran again (lastCheckAt updated), no banner. Kapat hit area 100×37 px → 003 T046 |
| 6 | emulator | Settings › Yenile after moving | New district, no cached result | ✅ emulator | 2026-12-10 | Moved Çankaya → Kartal ~10 s before; Yenile gave "Vakitler Kartal, İstanbul için yeniden hesaplandı", not the ~4-min-old Çankaya fix. Success dialog shows the warning icon → 003 T033 |
| 7 | emulator | Upgrade from 0.2.0 with KADIKÖY | Coordinate migrated on first start | ✅ emulator | 2026-12-10 | Stored 40.77/28.98 (province centre, as 0.2.0 saved it) → 40.7549/29.0287 on first start of 002; İmsak 06:39 → 06:38, note shown. The "0.2.0" install was the 003 design build (main + 003, same storage keys) |
| 8 | emulator | Qibla with virtual sensors, portrait and landscape | North on top when top points north | ✅ emulator | 2026-12-09 | Kartal, flat, field 0/26/−40 µT: K at top, dial ~5° left (declination). Top east (−26/0/−40): K left, D top. 0/80/−90 µT (120 µT): needle muted, "Yön güvenilir değil" + calibration hint. Landscape (ROTATION_90): K right, as expected. Finding for 003: in landscape the dial is clipped at the top |
| 9 | emulator | Settings › Hakkında | OSM attribution | ✅ emulator | 2026-12-09 | "Harita verisi · © OpenStreetMap katkıcıları" |
| 10 | emulator | Suggestion timing, warm path, 10 runs | Median ≤ 126 ms | ✅ emulator | 2026-12-10 | Temporary log in `detectDistrict()` (removed after). Cold start, permission pre-granted, storage cleared, fix from GPS test provider: 83, 100, 103, 105, 115, 118, 125, 126, 132, 146 ms → **median 116.5 ms**. Split: position ~85 ms (code unchanged since 001; test provider slower than 001's `geo fix`), `locateDistrict` first call ~25 ms, warm call ~6 ms. With a reinstall before every run the median was 138.5 ms (post-install dexopt load) |

## Phone

| # | Device | Scenario | Expected | Result | Date | Notes |
|---|---|---|---|---|---|---|
| P1 | phone | Qibla vs known bearing, flat and ~30° tilt, away from metal | Within 5° (SC-005) | | | |
| P2 | phone | Compass near magnet / speaker | Calibration hint | | | |
| P3 | phone | Walk across a district border | Uncertain marking near the border | | | |
