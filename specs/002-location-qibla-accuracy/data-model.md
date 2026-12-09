# Data Model: Location and Qibla Accuracy

## Glossary

- **Calculated district**: a district Diyanet publishes no times for; in data the
  `approximate` flag (kept for compatibility). User-facing text says "hesaplanan", never
  "yaklaşık".
- **Approximate permission**: Android's coarse location grant. User-facing text:
  "yaklaşık konum izni". Unrelated to the flag above.

## District (`src/data/districts.ts`, generated)

| Field | Type | Rule |
|---|---|---|
| `province` | string | Upper-case Turkish, as today |
| `name` | string | Upper-case Turkish, as today; `name === province` is the province entry |
| `latitude`, `longitude` | number | Calculation coordinate. Published: solved from Diyanet's times (unchanged). Calculated: research Decision 5 |
| `approximate` | boolean? | `true` ⇔ Diyanet publishes no times for this district (208 entries, unchanged set) |
| `source` | `'diyanet' \| 'osm'` | `'osm'` exactly when `approximate`; documents where the coordinate came from |

Validation (in `__tests__/domain/districts.test.ts`):
- every `approximate` entry that is not a province entry has a coordinate different from its
  province entry (SC-003a);
- published entries' coordinates are byte-identical to before 002 (parity untouched).

## DistrictBoundary (`src/data/boundaries.ts`, generated, ODbL)

| Field | Type | Rule |
|---|---|---|
| `k` | string | `"<PROVINCE>/<NAME>"`, same spelling as `DISTRICTS` (robust to reordering) |
| `b` | `[minLat, minLon, maxLat, maxLon]` | Bounding box, degrees |
| `r` | string[] | Rings, polyline-encoded at 1e-4°; outer rings and holes together, read with the even-odd rule |
| `c` | `[lat, lon]` | OSM centre used for Decision 5 and SC-003a; must lie inside the polygon |

File header: OSM `osm_base` timestamp, tolerance used, ODbL notice. Metropolitan province
entries have no boundary.

## DistrictSuggestion (`src/domain/district-locate.ts`)

| Field | Type | Rule |
|---|---|---|
| `district` | District | Containing district, else nearest |
| `certain` | boolean | Decision 3, step 4 |
| `reason` | `'border' \| 'approximate-permission' \| 'outside' \| null` | Why uncertain; `null` when certain |
| `candidates` | District[] | `district` first, ≤ 5; empty when certain |

## HeadingReading (`src/domain/qibla.ts`)

| Field | Type | Rule |
|---|---|---|
| `trueHeading` | number | 0–360, top of the phone relative to true north |
| `reliability` | `'reliable' \| 'unreliable' \| 'tooSteep' \| 'noSensor'` | Decision 8 |

## TravelPromptState (`src/services/storage.ts`)

| Key | Type | Rule |
|---|---|---|
| `travel.lastCheckAt` | ms epoch | Check skipped if < 15 min ago |
| `travel.dismissed` | `"<province>/<name>@<YYYY-MM-DD>"` | Banner suppressed for that district on that day |

## Stored location (existing keys)

`location.latitude/longitude` are rewritten by `reconcileStoredDistrict()` when the stored
(province, district) entry's coordinate changed (Decision 6). No other key changes.
