# Contract: `Readiness` native module (Kotlin)

`android/app/src/main/java/com/kalkkil/readiness/ReadinessModule.kt`, registered as
`ReadinessPackage` in `MainApplication.kt`. JS wrapper: `src/services/readiness.ts`.

| Method | Returns | Behaviour |
|---|---|---|
| `getConstants()` | `{manufacturer: string, brand: string}` | `Build.MANUFACTURER`, `Build.BRAND` |
| `requestBatteryExemption()` | `Promise<'request' \| 'list' \| 'appDetails'>` | Tries the three screens below in order and resolves with the one that opened |
| `openMakerSettings(family)` | `Promise<string>` | Tries the family's component list in order and resolves with the component that opened. Otherwise opens app details and resolves `'appDetails'`. |
| `openAppDetails()` | `Promise<void>` | `ACTION_APPLICATION_DETAILS_SETTINGS` for the package |

`requestBatteryExemption()` tries these in order:
1. `ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` with `package:com.kalkkil`;
2. `ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS`;
3. app details.

Rules:
- Every `startActivity` call uses `FLAG_ACTIVITY_NEW_TASK` and catches
  `ActivityNotFoundException` and `SecurityException`. A method never rejects for a missing
  screen; only the fallback is reported.
- No reads of other apps, no `<queries>`, no network.
- The manifest adds `android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` only.

Maker component lists (ordered, best effort):

| Family | Components |
|---|---|
| xiaomi | `com.miui.securitycenter/com.miui.permcenter.autostart.AutoStartManagementActivity`, `com.miui.powerkeeper/.ui.HiddenAppsConfigActivity` |
| samsung | `com.samsung.android.lool/com.samsung.android.sm.battery.ui.BatteryActivity`, `com.samsung.android.lool/com.samsung.android.sm.ui.battery.BatteryActivity` |
| huawei | `com.huawei.systemmanager/.startupmgr.ui.StartupNormalAppListActivity`, `com.huawei.systemmanager/.optimize.process.ProtectActivity` |
| oppo | `com.coloros.safecenter/.permission.startup.StartupAppListActivity`, `com.oplus.safecenter/.permission.startup.StartupAppListActivity`, `com.coloros.safecenter/.startupapp.StartupAppListActivity` |
| vivo | `com.vivo.permissionmanager/.activity.BgStartUpManagerActivity`, `com.iqoo.secure/.ui.phoneoptimize.BgStartUpManager` |
| oneplus | `com.oneplus.security/.chainlaunch.view.ChainLaunchAppListActivity` |

`src/services/readiness.ts` exposes:
- `readReadiness(): Promise<ReadinessInput>`, which combines notifee and this module;
- `applyFix(fix)`;
- `sendTestNow()`;
- `scheduleTest(): Promise<Date>`;
- `pendingTest(): Date | null`.
