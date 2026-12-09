# Contract: District location (domain + service)

## Domain — `src/domain/district-locate.ts` (pure, no React / native imports)

```ts
type Permission = 'precise' | 'approximate';

interface Point { latitude: number; longitude: number }

/** Decision 3. Never throws; returns null only if the boundary table is empty. */
function locateDistrict(
  point: Point,
  accuracyMeters: number | null,   // null/−1 → treated as 1000 m
  permission: Permission,
  boundaries?: DistrictBoundary[], // defaults to src/data/boundaries.ts; injectable for tests
): DistrictSuggestion | null;
```

Guarantees:
- `certain === true` ⇒ `candidates.length === 0` and `reason === null`.
- `certain === false` ⇒ `candidates[0] === district`, `candidates.length ≤ 5`.
- Does not decode a ring whose bounding box (expanded by the search radius) excludes the
  point.

## Service — `src/services/location.ts`

```ts
// Existing, extended:
function getCurrentLocation(opts?: {maximumAge?: number}): Promise<LocationResult>;
// LocationResult gains: accuracy: number | null; permission: 'precise' | 'approximate'

function detectDistrict(opts?: {fresh?: boolean}): Promise<DistrictDetection>;
// DistrictDetection.success now carries `suggestion: DistrictSuggestion`
// (replaces the single `district`); `fresh: true` ⇒ maximumAge 0 (Settings › Yenile).

// New:
function checkTravel(selected: {province: string; name: string}): Promise<District | null>;
// Returns the other district only when permission is already granted, the 15-minute
// throttle allows, the suggestion is certain, it differs from `selected`, and it is not
// dismissed today. Never requests permission; resolves null on any failure.

function reconcileStoredDistrict(): boolean; // true if the stored coordinate was rewritten
```

Error behaviour unchanged: permission denied / unavailable messages from `LOCATION_MESSAGES`.
