# Implementation Plan: Design Polish (Direction A)

**Branch**: `006-design-polish` | **Spec**: [spec.md](spec.md)

## Approach

These are token-level changes first, so most screens update without edits. Then four
components are rewritten:
- `DayTimeline`, which becomes the daylight strip;
- the `NextPrayerHero` card;
- the `App` tab bar;
- the `SettingsScreen` groups and the new `ui/Segmented`.

## Decisions

1. **Label style:** `label` uses Archivo Medium 13/18 in sentence case, with no
   `letterSpacing`. `Text` stops calling `upperTr` for labels. `upperTr` stays for other
   callers and its tests.
2. **Palette (firuze):**

   | Token | Light | Dark |
   |---|---|---|
   | background | `#ECEFEA` | `#0A1314` |
   | surface | `#FFFFFF` | `#132022` |
   | ink | `#0F1C1D` | `#E4EAE7` |
   | inkMuted | `rgba(15,28,29,.72)` | `rgba(228,234,231,.72)` |
   | accent | `#0B6E78` | `#4FC3C8` |

   Daylight tokens:

   | Token | Light | Dark |
   |---|---|---|
   | `skyNight` | `#2B3A55` | `#33476B` |
   | `skyTwilight` | `#E8A066` | `#D98A55` |
   | `skyDay` | `#F2D27A` | `#C9A94F` |

3. **Daylight strip:** six evenly spaced rows of 48 dp, with a 6 dp band at the left.
   - **Band colour per segment:**
     - İmsak→Güneş: twilight;
     - Güneş→İkindi: day;
     - İkindi→Akşam: a day-to-twilight gradient drawn as two halves;
     - Akşam→Yatsı: twilight;
     - before İmsak and after Yatsı: night caps.
   - **"Now" dot:** placed between the two rows it falls between, by linear interpolation
     within that segment. It is a ring in the accent colour.
   - **Kerahat:** a short accent bracket beside the band, over the matching rows' segment.
   - The pure layout maths lives in `src/features/prayer-times/daylight.ts` and is
     unit-tested.
4. **Tab bar:** a floating surface bar with radius 22, a pill on the selected tab, and
   `Glyph` icons:
   - `reminder` for Vakitler;
   - `qibla` for Kıble;
   - a new `settings` glyph (three rulers with nodes, in the glyph language) for Ayarlar.
5. **Settings:** `Section` renders a surface card. `ui/Segmented` replaces the chip row.
   It is a radio group with 48 dp height.
6. **Native:** `colors.xml` gets the new `kk_*` values. The mark drawables reference those
   colours.

## Constitution check

There are no new dependencies, no network use and no new native modules. The Diyanet parity
test is untouched.
