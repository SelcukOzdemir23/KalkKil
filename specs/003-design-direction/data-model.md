# Data Model: Design Direction (003)

No persisted data changes. The entities below are design artefacts and pure helpers.

## Mark

The KalkKıl symbol. Its geometry is defined once in [contracts/mark.md](./contracts/mark.md).

| Field | Value / rule |
|---|---|
| `canvas` | 108 × 108 dp (adaptive), 24 × 24 dp (notification) |
| `safeZone` | circle Ø 66 dp centred; all strokes inside |
| `rule` | vertical ink line, 1 |
| `ticks` | 6, left of the rule, alternating long/short, evenly spaced |
| `node` | 1 filled square on the rule at tick 5 (Akşam), accent colour |
| `variants` | `onLight` (ground `#E6E8E1`, ink `#101C19`, node `#186A5E`), `onDark` (ground `#0B1211`, ink `#E3E6DD`, node `#55B9A7`), `monochrome` (single colour, alpha only) |
| `uses` | launcher adaptive and legacy, themed icon, splash (light/dark), notification small icon, widget |

**Validation**:
- Colours come only from the palette (FR-002).
- The node is the only accent element.
- There is no text in the mark.

## Glyph

A small icon from the project's own set ([contracts/glyphs.md](./contracts/glyphs.md)).

| Field | Rule |
|---|---|
| `name` | `'success' \| 'info' \| 'warning' \| 'location' \| 'qibla' \| 'reminder' \| 'night' \| 'chevron' \| 'locate'` |
| `size` | 16, 20 or 24 dp (default 24) |
| `tone` | `'ink' \| 'muted' \| 'accent'` → palette colour; no raw colours |
| geometry | 24 grid, stroke 1.5, square caps, miter joins, square nodes |

## AlertKind

`'success' | 'info' | 'warning'` is a prop of `AlertModal` and selects the glyph of the same
name. The default is `info`. A success alert never uses `warning` (FR-004).

## ThemeClock (native)

Decides light or dark for the splash and the widget ([contracts/native-theme.md](./contracts/native-theme.md)).

| Input | Source |
|---|---|
| `names`, `timestamps` | `KalkKilWidgetPrefs.all_times` / `all_timestamps` (written by `syncWidget`) |
| `now` | system clock |

| Output | Rule |
|---|---|
| `isNight` | last Güneş/Akşam transition before `now` is Akşam → true; Güneş → false; if none, next transition is Güneş → true; no transition within a day → false |

The rule mirrors `isNightAt` in `src/theme/sun.ts`.

## LocationLabel

`locationLabel(district: {name: string; province: string}): string`

- `name === province` → `displayName(province)` (e.g. "İstanbul")
- otherwise → `` `${displayName(name)}, ${displayName(province)}` `` (e.g. "Kadıköy, İstanbul")

All screens and alerts use it (FR-007).

## A11yText

Screen-reader strings built in `src/i18n/tr.ts` (`A11Y_MESSAGES`):

| Builder | Example |
|---|---|
| `prayerRow(name, time, state)` | "Akşam, 17.42, sıradaki vakit" |
| `countdown(name, h, m)` | "Akşam vaktine 1 saat 12 dakika kaldı" |
| `qiblaReading(bearing, turn)` | "Kıble 151 derece. Sağa 12 derece dön." |
| `tab(name, selected)` | "Vakitler sekmesi, seçili" |

**Validation**:
- Hours and minutes are written as words with numbers ("1 saat 12 dakika"), never "01:12".
- `turn` is omitted when aligned.

## Tokens (additions)

| Token | Value | Note |
|---|---|---|
| `touchTarget` | 48 | minimum interactive size (FR-010) |
| `typography.label.textTransform` | removed | replaced by `upperTr` in `ui/Text` |
| `fontScaleCap` | `{numeric: 1.5, measure: 1.5}` | research decision 9 |
