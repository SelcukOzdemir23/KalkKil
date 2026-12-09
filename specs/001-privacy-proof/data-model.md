# Data Model: Privacy Proof and Free Dependencies

No stored data changes. The feature introduces two in-memory value types at the boundary
between the native location module and `src/services/location.ts`.

## LocationFix

A single position reported by the platform.

| Field | Type | Rule |
|---|---|---|
| `latitude` | number | −90 … 90 |
| `longitude` | number | −180 … 180 |
| `accuracy` | number | metres, ≥ 0 (horizontal accuracy as reported); −1 only when the platform reports none |
| `provider` | `'gps' \| 'network' \| 'fused' \| 'cached'` | which source produced it |
| `time` | number | epoch ms of the fix |

Only `latitude` and `longitude` are used today (nearest district). `accuracy` and `provider`
are carried for 002 (location accuracy) and for device validation logs; they are never shown
to the user and never leave the device.

## LocationError

| Code | When | JS outcome (unchanged messages) |
|---|---|---|
| `PERMISSION_DENIED` | neither fine nor coarse granted | "Konum izni reddedildi" |
| `PROVIDER_UNAVAILABLE` | requested provider absent or disabled | attempt rejects at once; race continues with the other attempt |
| `TIMEOUT` | no fix within `timeout` | attempt rejects; race continues |
| `UNKNOWN` | any other platform error (message attached) | attempt rejects |

If every attempt rejects, the user sees the existing
"Konum alınamadı. GPS sinyali zayıf veya kapalı olabilir." message.

## LocationPermission (derived)

| Value | From (fine, coarse) | Attempts run |
|---|---|---|
| `precise` | fine granted | coarse + precise, raced |
| `approximate` | fine denied, coarse granted | coarse + precise, raced; on Android 12+ the OS coarsens the GPS result, before 12 the precise attempt rejects `PERMISSION_DENIED` at once |
| `denied` | neither | none |

Derived by a pure function (`src/domain/location-permission.ts`), unit-tested.
