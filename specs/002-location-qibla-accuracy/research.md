# Research: Location and Qibla Accuracy

Decisions for [plan.md](plan.md). Each: decision, rationale, alternatives.

## Findings from the code (2026-12-09)

- `src/data/districts.ts` holds 1076 entries with the coordinate Diyanet's times were solved
  from (least squares, `tools/build-districts.mjs`). These reference points sit about 0.24°
  south of the real centres (Diyanet's precaution margin shows up as a latitude shift), so
  `nearestDistrict()` shifts the GPS point by `REFERENCE_LAT_BIAS` before comparing.
- 208 entries are `approximate`: Diyanet publishes no times for them and they copy the
  province entry's coordinate. Ties prefer the province entry, so they are never suggested.
- `saveLocation()` stores latitude, longitude, province and district names. Times are computed
  from the stored coordinate, so changing the data alone would not move existing users.
- `QiblaScreen` reads the magnetometer through `react-native-sensors` and uses
  `atan2(y, x)`: no tilt compensation, no declination, and the wrong axes (north appears 90°
  off). The app does not lock orientation, so landscape changes the axes again.
  `react-native-sensors` does not expose sensor accuracy.

## Decision 1: Boundary source and extraction

**Decision**: A dev-time tool `tools/build-boundaries.mjs` downloads Turkey's
`boundary=administrative` relations at `admin_level=4` (provinces) and `admin_level=6`
(districts) from the Overpass API with `out geom`, caches responses under
`/tmp/osm-cache/` (as `build-districts.mjs` does) and writes generated files. It records the
OSM data timestamp (`osm_base`) in the output header.

**Rationale**: Owner chose OpenStreetMap (spec Clarifications). Overpass returns assembled
geometries without a GIS toolchain; the tool runs on a developer machine only, never in the
app or CI, matching how `build-districts.mjs` already works.

**Alternatives**: Geofabrik `.osm.pbf` + osmium (needs native tooling, 500 MB download);
geoBoundaries (older data, CC BY; owner chose OSM); GADM (non-commercial license, rejected).

## Decision 2: On-phone format

**Decision**: `src/data/boundaries.ts` (generated, ODbL) with, per district, an index into
`DISTRICTS`, a bounding box as plain numbers, and its outer and inner rings as polyline-
encoded strings at 1e-4° precision (~11 m), simplified with Douglas–Peucker at 0.0003°
(~30 m). Rings are decoded lazily, only for districts whose box contains the point or lies
within the search radius. If the file exceeds 2 MB, the tolerance rises to 0.0005° and the
build report says so.

**Rationale**: Text that Metro/Hermes bundles without new native code or asset plumbing;
bounding boxes make a lookup decode only 1–6 polygons, keeping the warm path inside
SC-007's +100 ms. 30 m simplification is well under GPS accuracy and the 500 m border
points of SC-001.

**Alternatives**: Android asset read from Kotlin (fast, but the lookup would leave the
testable TS domain); GeoJSON in the bundle (~10× larger); grid/raster lookup (border
precision tied to cell size, larger for the same accuracy).

## Decision 3: Containment, certainty and candidates

**Decision**: Pure function `locateDistrict(point, accuracyMeters, permission)` in
`src/domain/district-locate.ts`:

1. Prefilter by bounding box (expanded by the search radius).
2. Ray casting decides the containing district (holes respected).
3. Distance from the point to the nearest border of the containing district, in metres
   (equirectangular is enough at this scale).
4. **Certain** when: contained, permission is precise, and border distance ≥
   max(accuracy, 100 m). Otherwise **uncertain** with candidates: every district whose
   polygon lies within max(accuracy, 1 km) of the point, containing district first, then by
   distance, at most 5.
5. Not contained in any polygon (sea, abroad, data gap): nearest polygon first, uncertain.

`REFERENCE_LAT_BIAS` and the province-centre tie-break disappear from the suggestion path.

**Rationale**: FR-001–FR-003; the Bosphorus and the border cases in Edge Cases are handled by
step 5.

## Decision 4: Matching OSM districts to the 1076 entries

**Decision**: Match on (province, normalized name) using the existing Turkish normalization
(`İ/ı`, diacritics). The province comes from the admin_level=4 polygon that contains the
district's centre point. A central district tagged "Merkez" / "<İl> Merkez" maps to the entry
whose name equals the province. In the 30 metropolitan provinces the province entry
(e.g. `İSTANBUL/İSTANBUL`) has no polygon of its own; it is never a containing result but
stays selectable from search. Unmatched names on either side are listed in the build report
and fixed through a small explicit alias table in the tool, never by guessing.

## Decision 5: Coordinates for the 208 calculated districts

**Decision**: Take the district's OSM `admin_centre` node (else the label node, else a point
inside the polygon) and express it in the same frame as Diyanet's reference points:

`ref(D) = ref(P) + (centre(D) − centre(P))`

where `P` is the province's published entry and `centre(P)` is the province relation's
`admin_centre`. The build tool validates the formula on the 868 published districts (predict
each from its province, compare predicted times with Diyanet's own) and writes the error
distribution to the report. If the median error is above 1 minute, the fallback is the raw
OSM centre shifted by the global 0.24° bias, chosen by the same measurement.

**Rationale**: Constitution II (v1.1.0) asks for the district's own location from a
documented source; computing in Diyanet's frame keeps Diyanet's precaution margin, so a
calculated district differs from its province only by real geography (typically under a
minute or two in metropolitan centres). The validation on published districts turns this
from an assumption into a measurement.

**Alternatives**: Raw OSM centre (drops Diyanet's margin, shifts times by minutes, rejected);
province coordinate (the old behaviour, rejected by the owner).

## Decision 6: Existing users

**Decision**: On start-up, `reconcileStoredDistrict()` looks up the stored (province,
district) names in `DISTRICTS`; if the entry's coordinate differs from the stored one, it
rewrites the stored coordinate, then the normal reschedule (notifications, widget) runs.

**Rationale**: Without it, a user who chose Kadıköy before 002 keeps the İstanbul
coordinate forever.

## Decision 7: Fresh position and the travel check

**Decision**: `getCurrentLocation({maximumAge})`: "Yenile" passes `0` (FR-004); onboarding
keeps 5 minutes; the travel check allows 5 minutes. The travel check runs when the app
becomes active (`AppState` → `active`), at most once every 15 minutes, only if
`checkLocationPermission()` already reports precise or approximate. It never requests
permission. A banner appears only for a **certain** result in another district; dismissing
it stores that district key so it is not shown again for the same district that day.

**Rationale**: FR-004a; no background location, no new permissions (Constitution I, III).

## Decision 8: Compass

**Decision**: Replace `react-native-sensors` with a project-owned Kotlin module `Compass`:

- Streams events (~60 ms) with the gravity vector (`TYPE_GRAVITY`, else low-passed
  `TYPE_ACCELEROMETER`), the calibrated magnetic vector (`TYPE_MAGNETIC_FIELD`, µT), the
  magnetic sensor's accuracy (`onAccuracyChanged`) and the current display rotation.
- `getDeclination(lat, lon, altitudeMeters, timeMs)` returns Android's built-in
  `GeomagneticField` declination (World Magnetic Model, offline).
- Starts on subscribe, stops on unsubscribe and when the app goes to background.

The heading math lives in `src/domain/qibla.ts` as pure functions:

- `tiltCompensatedAzimuth(gravity, magnetic)`: east = m × g, north = g × east, azimuth of the
  device's +Y axis = atan2(east·y, north·y) — the same construction as
  `SensorManager.getRotationMatrix`, so it is correct for any tilt where the phone is not
  vertical.
- Landscape: the same function takes the display rotation and measures the screen's top
  edge (device axis −x, −y or x) instead of +y, so tilt compensation holds in landscape.
- `trueHeading(magneticAzimuth, declination)`.
- `compassReliability(accuracy, fieldMicroTesla, gravity)`: `unreliable` when accuracy is
  unreliable/low or the field is outside 20–70 µT (Turkey ≈ 45–50 µT); `tooSteep` when the
  phone is tilted more than ~60° (show "telefonu daha düz tut"); else `reliable`.

**Rationale**: Tilt compensation, declination, axes and a calibration signal (FR-007,
FR-008) in testable TS (SC-004 with simulated vectors); `GeomagneticField` avoids embedding a
magnetic model; one fewer third-party dependency.

**Alternatives**: `TYPE_ROTATION_VECTOR` azimuth computed natively (smoother, but needs a
gyroscope on many phones and moves the math out of Jest's reach; can be added later as a
source of the same vectors); keep `react-native-sensors` and add accuracy natively (two
sensor paths).

## Decision 9: Qibla location

**Decision**: The qibla bearing keeps using the stored district coordinate. A district-sized
error (≤ 30 km, plus the 0.24° reference shift) moves the bearing by well under 1° in Turkey,
inside SC-005's 5°.

## Decision 10: User-facing text and attribution

**Decision**: New strings in `src/i18n/tr.ts`: calculated-district note, uncertainty label
and hint, travel banner, calibration / hold-flatter hints, no-sensor explanation, and
"Harita verisi: © OpenStreetMap katkıcıları" in Settings › Hakkında. README gains the same
attribution and the wording "Diyanet'in yayımladığı ilçelerde aynı dakika". Existing
components are reused; visual redesign is 003.
