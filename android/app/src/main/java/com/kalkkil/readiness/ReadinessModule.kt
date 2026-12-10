package com.kalkkil.readiness

import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Hatırlatma hazırlığı (spec 004, contracts/readiness-native.md).
 *
 * notifee'nin vermediği üç şey: cihaz üreticisi, pil muafiyetini doğrudan
 * isteme ve üreticinin arka plan ekranını açma. Başka uygulamaların durumunu
 * okumaz; ekranlar en iyi çabayla denenir, açılmazsa uygulama ayrıntılarına
 * düşülür. Hiçbir yöntem eksik ekran yüzünden reddetmez.
 */
class ReadinessModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "Readiness"

    override fun getConstants(): Map<String, Any> =
        mapOf("manufacturer" to Build.MANUFACTURER, "brand" to Build.BRAND)

    private val pkg: String get() = reactApplicationContext.packageName

    private fun tryStart(intent: Intent): Boolean =
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
            true
        } catch (_: ActivityNotFoundException) {
            false
        } catch (_: SecurityException) {
            false
        }

    private fun appDetailsIntent() =
        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$pkg"))

    @ReactMethod
    fun requestBatteryExemption(promise: Promise) {
        val result = when {
            tryStart(
                Intent(
                    Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:$pkg"),
                ),
            ) -> "request"
            tryStart(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)) -> "list"
            else -> {
                tryStart(appDetailsIntent())
                "appDetails"
            }
        }
        promise.resolve(result)
    }

    @ReactMethod
    fun openMakerSettings(family: String, promise: Promise) {
        for (component in MAKER_SCREENS[family].orEmpty()) {
            val (packageName, className) = component.split('/')
            val cls = if (className.startsWith('.')) packageName + className else className
            if (tryStart(Intent().setComponent(ComponentName(packageName, cls)))) {
                promise.resolve(component)
                return
            }
        }
        tryStart(appDetailsIntent())
        promise.resolve("appDetails")
    }

    @ReactMethod
    fun openAppDetails(promise: Promise) {
        tryStart(appDetailsIntent())
        promise.resolve(null)
    }

    companion object {
        /** Sıralı, en iyi çaba; dontkillmyapp.com'daki bilinen ekranlar. */
        val MAKER_SCREENS: Map<String, List<String>> = mapOf(
            "xiaomi" to listOf(
                "com.miui.securitycenter/com.miui.permcenter.autostart.AutoStartManagementActivity",
                "com.miui.powerkeeper/.ui.HiddenAppsConfigActivity",
            ),
            "samsung" to listOf(
                "com.samsung.android.lool/com.samsung.android.sm.battery.ui.BatteryActivity",
                "com.samsung.android.lool/com.samsung.android.sm.ui.battery.BatteryActivity",
            ),
            "huawei" to listOf(
                "com.huawei.systemmanager/.startupmgr.ui.StartupNormalAppListActivity",
                "com.huawei.systemmanager/.optimize.process.ProtectActivity",
            ),
            "oppo" to listOf(
                "com.coloros.safecenter/.permission.startup.StartupAppListActivity",
                "com.oplus.safecenter/.permission.startup.StartupAppListActivity",
                "com.coloros.safecenter/.startupapp.StartupAppListActivity",
            ),
            "vivo" to listOf(
                "com.vivo.permissionmanager/.activity.BgStartUpManagerActivity",
                "com.iqoo.secure/.ui.phoneoptimize.BgStartUpManager",
            ),
            "oneplus" to listOf(
                "com.oneplus.security/.chainlaunch.view.ChainLaunchAppListActivity",
            ),
        )
    }
}
