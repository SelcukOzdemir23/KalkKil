# Contract: KalkKıl mark

## Geometry (108 × 108 dp adaptive canvas)

Coordinates are in dp; the origin is top-left. Everything sits inside the 66 dp safe circle
(centre 54, 54, radius 33).

| Element | Geometry |
|---|---|
| Rule | rectangle x 55.5–58.5, y 30–78 (3 wide, 48 tall) |
| Ticks | 6 rectangles, 2 tall, right edge at x 54, at y = 32, 40.8, 49.6, 58.4, 67.2, 76 (centre); long ticks (1, 3, 5) 12 wide (x 42–54), short ticks (2, 4, 6) 7 wide (x 47–54) |
| Node | filled square 10 × 10 centred on the rule at tick 5: x 52–62, y 62.2–72.2 |

The node is wider than the rule, so it reads as "a point on the scale". Tick 5 is Akşam, the
prayer the day turns on. The vertical centre of the whole group is the canvas centre. The group
sits a little left of centre, so the node and the rule balance the ticks optically; the final
offset is chosen when drawing and kept in `assets/brand/mark.svg`.

## Notification (24 × 24 dp, white, alpha only)

| Element | Geometry |
|---|---|
| Rule | x 13–15, y 3–21 |
| Ticks | 1.5 tall at y 3.75, 7.05, 10.35, 13.65, 16.95, 20.25 (centre, 3.3 apart); long 6 wide (x 7–13), short 3.5 wide (x 9.5–13) |
| Node | 6 × 6 at x 11–17, y 13.95–19.95 (centred on tick 5) |

## Colours

| Variant | Ground | Rule / ticks | Node |
|---|---|---|---|
| Light (launcher, splash light, legacy) | `#E6E8E1` | `#101C19` | `#186A5E` |
| Dark (splash dark, widget dark) | `#0B1211` | `#E3E6DD` | `#55B9A7` |
| Monochrome (themed icon) | system | system colour | system colour (shape only) |
| Notification | none | `#FFFFFF` | `#FFFFFF` |

The launcher uses the light variant. A launcher icon cannot follow the sun, and the light
stone-green ground is the brand ground.

## Android resource map

| Resource | Content |
|---|---|
| `values/colors.xml` | `kk_ground_light`, `kk_ink_light`, `kk_accent_light`, `kk_ground_dark`, `kk_ink_dark`, `kk_accent_dark`, `ic_launcher_background = kk_ground_light` |
| `values-night/colors.xml` | `kk_splash_ground = kk_ground_dark` (fallback for API 31–32) |
| `drawable/mark_foreground.xml` | 108 dp vector, light variant, no ground |
| `drawable/mark_monochrome.xml` | 108 dp vector, one colour |
| `drawable/mark_splash.xml` | splash icon vector with no icon background: the same paths on a 288 dp canvas, kept inside the 192 dp circle (Android 12 sizing without `windowSplashScreenIconBackgroundColor`) |
| `drawable/mark_splash_dark.xml` | the dark variant of `mark_splash` |
| `drawable/splash_background.xml` / `_dark.xml` | layer-list: ground colour + centred `mark_splash(_dark)` (API < 31) |
| `drawable/ic_notification.xml` | 24 dp white silhouette |
| `mipmap-anydpi-v26/ic_launcher.xml`, `ic_launcher_round.xml` | `<adaptive-icon>` background `@color/ic_launcher_background`, foreground `@drawable/mark_foreground`, monochrome `@drawable/mark_monochrome` |
| `mipmap-anydpi/ic_launcher.xml`, `ic_launcher_round.xml` | layer-list: ground square / circle + `mark_foreground` (API 24–25) |
| `values/styles.xml` | `AppTheme.Light`, `AppTheme.Dark` (windowBackground = splash_background(_dark)) |
| `values-v31/styles.xml` | the same themes with `windowSplashScreenBackground` and `windowSplashScreenAnimatedIcon` |

## Acceptance

- No PNG launcher icons remain. `assets/images/` and `res/icon_temp.png` are deleted.
- The colours match the palette (a test compares the hex values in `colors.xml` with `palette.ts`).
- The mark is legible at 24 dp, 48 dp and 192 dp (emulator screenshots).
