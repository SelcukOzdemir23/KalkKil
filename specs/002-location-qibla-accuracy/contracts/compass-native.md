# Contract: `Compass` native module (Kotlin)

Package `com.kalkkil.compass`, JS name `Compass`. Replaces `react-native-sensors`.

## Methods

```ts
isAvailable(): Promise<boolean>;            // magnetometer present
start(intervalMs: number): void;            // idempotent; begins emitting `compass`
stop(): void;                               // idempotent
getDeclination(lat: number, lon: number, altitudeMeters: number, timeMs: number): Promise<number>;
// degrees, east positive, from android.hardware.GeomagneticField
```

## Event `compass`

```ts
{
  gravity: [number, number, number];   // m/s², device axes (x right, y top, z out of screen)
  magnetic: [number, number, number];  // µT, calibrated TYPE_MAGNETIC_FIELD
  accuracy: 0 | 1 | 2 | 3;             // SensorManager.SENSOR_STATUS_* of the magnetometer
  rotation: 0 | 1 | 2 | 3;             // Display rotation (Surface.ROTATION_*)
}
```

Rules:
- Gravity from `TYPE_GRAVITY` when present, else `TYPE_ACCELEROMETER` low-passed
  (α = 0.8). Emits only after both vectors have arrived at least once.
- Listeners unregistered on `stop()` and in `onHostPause`; re-registered in `onHostResume` if
  started. No foreground service, no wake lock.
- No permission is needed; nothing is stored or sent.

## JS side — `src/domain/qibla.ts` (pure)

```ts
// Azimuth of the screen's top edge; the rotation picks the device axis (y, −x, −y, x), so
// landscape stays tilt-compensated. null if that axis is near vertical or input degenerate.
tiltCompensatedAzimuth(gravity: Vec3, magnetic: Vec3, rotation?: 0|1|2|3): number | null;
trueHeading(magneticAzimuth: number, declination: number): number;
compassReliability(accuracy: number, magnetic: Vec3, gravity: Vec3): HeadingReading['reliability'];
```

Test obligations (SC-004): simulated vectors for every 45° and tilts 0/15/30° in pitch and
roll give the expected azimuth within 2°; rotation 1/2/3 follow the screen's top edge (−90°/180°/+90° when flat); field 10 µT or
100 µT → `unreliable`; pitch 70° → `tooSteep`.
