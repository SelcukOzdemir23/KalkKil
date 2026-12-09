# Contract: privacy verification command

`tools/verify-privacy.sh`, also `npm run verify:privacy`.

```text
tools/verify-privacy.sh [--apk <path-to-apk>]
```

Requires JDK 17 and `ANDROID_HOME`; run from the repository root.

| Step | Fails when | Output on failure |
|---|---|---|
| Merged release manifest | `android.permission.INTERNET` present | `FAIL: release manifest declares android.permission.INTERNET` + the merger-report lines naming the source |
| Release runtime classpath | any `com.google.android.gms:*`, `com.google.firebase:*`, `com.google.android.play:*` | `FAIL: proprietary dependency <group:name:version>` + the dependency path |
| APK (`--apk` only) | `aapt2 dump permissions` lists `android.permission.INTERNET` | `FAIL: APK declares android.permission.INTERNET` |

Exit code: `0` when every step passes (prints `OK` per step), `1` on the first failure class
found (all steps still run and report, so one run shows every problem).

## Callers

| Caller | Trigger | Arguments |
|---|---|---|
| Contributor | by hand | none |
| `.github/workflows/privacy.yml` | `pull_request` touching `android/**`, `package.json`, `package-lock.json`, `tools/verify-privacy.sh`, `.github/workflows/privacy.yml`; `workflow_dispatch` | none |
| `.github/workflows/release.yml` | before "Decode keystore" | none |
| `.github/workflows/release.yml` | after `assembleRelease`, before upload | `--apk android/app/build/outputs/apk/release/app-release.apk` |

## README contract (FR-010)

The README shows the user-facing check, runnable without the repository:

```bash
aapt2 dump permissions KalkKil-<version>.apk | grep INTERNET   # prints nothing
```
