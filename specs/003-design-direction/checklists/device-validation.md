# Device validation: Design Direction (003)

**Purpose**: Each row is a behaviour that only a device or emulator can show (constitution VIII).
Fill in the result, the device or API level and the screenshot path. ✅ means it was seen working;
❌ means it was seen failing, with a note.

| # | Check | Device / API | Result | Evidence / note |
|---|---|---|---|---|
| 1 | Launcher icon shows the mark on the stone-green ground (normal and round) | API 34 | ✅ | 2026-12-09, Pixel launcher (round mask); the mint ring is the launcher's hotseat prediction ring |
| 2 | Themed icon (Android 13+) shows the monochrome mark | phone | | The emulator image has no Themed icons setting; check on the owner's phone |
| 3 | Legacy launcher icon (`mipmap-anydpi`) shows the same mark | API 25 | — | Not run: owner decision 2026-12-09, verify on one device (API 34). The resource builds and links. |
| 4 | Splash at noon: light ground, mark, no flash before the app | API 34 | ✅ | 2026-12-10 12:00 (emulator clock): the first cold start showed the saved dark splash, as designed; the next start was light from the first frame |
| 5 | Splash after Akşam (second cold start): dark ground, no flash | API 34 | ✅ | 2026-12-09 22:30: window dark from the first frame, nav bar dark; first run after install showed a light system splash (saved theme from the previous launch, as designed) |
| 6 | Splash light/dark through `windowBackground` | API 26 or 28 | — | Not run: owner decision 2026-12-09, verify on one device (API 34) |
| 7 | API 31–32 residual: the first splash frame follows system night mode (known, research decision 4) | API 31/32 | — | Not run: owner decision 2026-12-09 |
| 8 | Notification small icon is the mark silhouette, not a white square | API 34 | ✅ | 2026-12-09, test notification: status bar and shade |
| 9 | Widget on a light wallpaper: palette colours, mark, readable | API 34 | ✅ | 2026-12-10 12:00: light ground, ink text, mono countdown, mark top-left |
| 10 | Widget on a dark wallpaper: readable | API 34 | ✅ | 2026-12-09 22:38: dark ground with hairline, readable on the dark part of the wallpaper |
| 11 | Widget switches theme at Güneş and at Akşam | API 34 | ✅ | 22:38 dark → clock set to 12:00 → light after the widget re-rendered. The switch at the exact transition relies on the existing transition alarm |
| 12 | Theme switch at sunrise/sunset while a screen is open: no wrong-colour flash | API 34 | | |
| 13 | Landscape qibla: dial and reading fully visible | API 34 | | |
| 14 | Font scale 200%, 360 dp wide: Vakitler, Kıble, Ayarlar, onboarding without clipping | API 34 | | |
| 15 | `tools/check-touch-targets.mjs` reports nothing on every screen | API 34 | | |
| 16 | Animations off: no modal scale, compass follows directly | API 34 | | |
| 17 | TalkBack: read the next prayer and its countdown, change the district (SC-006) | phone | | owner |
| 18 | Five people unfamiliar with the app: ≥ 4 do not call it "like every other prayer app" (SC-007) | — | | owner |
