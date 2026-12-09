# Contract: `PlatformLocation` native module

Kotlin module `com.kalkkil.location.PlatformLocationModule`, registered next to
`WidgetBridgePackage` in `MainApplication`. JS name: `PlatformLocation`.

## `getCurrentPosition(options): Promise<LocationFix>`

```ts
type Options = {
  accuracy: 'precise' | 'coarse';
  timeout: number;   // ms, > 0
  maximumAge: number; // ms, >= 0; 0 = never use a cached fix
};
```

Behavior:

1. If neither `ACCESS_FINE_LOCATION` nor `ACCESS_COARSE_LOCATION` is granted → reject
   `PERMISSION_DENIED`. The module never shows a permission dialog.
2. If `maximumAge > 0` and a last-known fix from any enabled provider (that the granted
   permission may read) is younger than `maximumAge` → resolve it with `provider: 'cached'`.
3. Choose the provider:
   - `precise`: `gps`. Requires fine permission before Android 12 (else reject
     `PERMISSION_DENIED`); on Android 12+ coarse is enough and the OS coarsens the result.
   - `coarse`: `fused` (API 31+, if present and enabled), else `network`.
4. If that provider does not exist or is disabled → reject `PROVIDER_UNAVAILABLE` immediately.
5. Request one fix (API 30+: `getCurrentLocation`; API 24–29: `requestSingleUpdate`).
   Resolve with the first fix. If none arrives within `timeout` → cancel the request and
   reject `TIMEOUT`.
6. Each call is independent and cancels its own request on settle; nothing keeps running
   after the promise settles. No background location, no listeners left registered.

Errors are rejected with `code` = one of `PERMISSION_DENIED`, `PROVIDER_UNAVAILABLE`,
`TIMEOUT`, `UNKNOWN`, and a developer message (never shown to users).

## JS wrapper (`src/services/location.ts`)

Public API is unchanged: `checkLocationPermission()`, `requestLocationPermission()`,
`getCurrentLocation()`, `detectDistrict()`. Callers (`OnboardingScreen`, `SettingsScreen`)
are not modified.
