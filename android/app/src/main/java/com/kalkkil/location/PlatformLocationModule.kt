package com.kalkkil.location

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Tek seferlik konum, yalnızca Android'in kendi `LocationManager`'ı ile.
 *
 * Google Play Services kullanılmaz: uygulama Google servisi olmayan telefonlarda
 * da çalışmalı ve kapalı kaynak kod içermemeli (constitution I). Google servisli
 * telefonlarda `network`/`fused` sağlayıcıları zaten Google tarafından beslenir,
 * hız değişmez.
 *
 * Sözleşme: specs/001-privacy-proof/contracts/platform-location.md
 *  - İzin diyaloğu göstermez; izin JS tarafında istenir.
 *  - Sağlayıcı yoksa veya kapalıysa hemen reddeder (zaman aşımını beklemez).
 *  - Her çağrı kendi isteğini sonlandırır; arka planda hiçbir şey kalmaz.
 */
class PlatformLocationModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "PlatformLocation"

    private val mainHandler = Handler(Looper.getMainLooper())

    @ReactMethod
    fun getCurrentPosition(options: ReadableMap, promise: Promise) {
        val context = reactApplicationContext
        val manager = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (manager == null) {
            promise.reject(UNKNOWN, "LocationManager yok")
            return
        }

        val precise = options.getString("accuracy") == "precise"
        val timeout = if (options.hasKey("timeout")) options.getDouble("timeout").toLong() else 15000L
        val maximumAge = if (options.hasKey("maximumAge")) options.getDouble("maximumAge").toLong() else 0L

        val fine = hasPermission(context, Manifest.permission.ACCESS_FINE_LOCATION)
        val coarse = hasPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION)
        if (!fine && !coarse) {
            promise.reject(PERMISSION_DENIED, "Konum izni yok")
            return
        }
        // Android 12+ yalnızca yaklaşık izinle de GPS'e izin verir ve sonucu
        // kendisi kabalaştırır; daha eskilerde GPS hassas izin ister.
        val gpsAllowed = fine || Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
        if (precise && !gpsAllowed) {
            promise.reject(PERMISSION_DENIED, "Hassas konum izni yok")
            return
        }

        try {
            if (maximumAge > 0) {
                val cached = freshestLastKnown(manager, gpsAllowed, maximumAge)
                if (cached != null) {
                    promise.resolve(toMap(cached, "cached"))
                    return
                }
            }

            val provider = chooseProvider(manager, precise)
            if (provider == null) {
                promise.reject(PROVIDER_UNAVAILABLE, "Konum sağlayıcısı yok veya kapalı")
                return
            }
            requestOnce(manager, provider, timeout, promise)
        } catch (e: SecurityException) {
            promise.reject(PERMISSION_DENIED, e.message, e)
        } catch (e: Exception) {
            promise.reject(UNKNOWN, e.message, e)
        }
    }

    private fun hasPermission(context: Context, permission: String): Boolean =
        ContextCompat.checkSelfPermission(context, permission) == PackageManager.PERMISSION_GRANTED

    /** Hassas → GPS. Kaba → (API 31+) platform fused, yoksa network. */
    private fun chooseProvider(manager: LocationManager, precise: Boolean): String? {
        val candidates = if (precise) {
            listOf(LocationManager.GPS_PROVIDER)
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            listOf(LocationManager.FUSED_PROVIDER, LocationManager.NETWORK_PROVIDER)
        } else {
            listOf(LocationManager.NETWORK_PROVIDER)
        }
        val available = manager.allProviders
        return candidates.firstOrNull { it in available && manager.isProviderEnabled(it) }
    }

    /**
     * En taze son bilinen konum, `maximumAge`'den gençse.
     * Android 12 öncesinde yalnızca kaba izin varken GPS sağlayıcısı sorulmaz (hata verir).
     */
    @SuppressLint("MissingPermission")
    private fun freshestLastKnown(manager: LocationManager, gpsAllowed: Boolean, maximumAge: Long): Location? {
        val now = System.currentTimeMillis()
        return manager.getProviders(true)
            .filter { gpsAllowed || it != LocationManager.GPS_PROVIDER }
            .mapNotNull { provider ->
                try {
                    manager.getLastKnownLocation(provider)
                } catch (e: SecurityException) {
                    null
                }
            }
            .filter { now - it.time in 0..maximumAge }
            .maxByOrNull { it.time }
    }

    @SuppressLint("MissingPermission")
    private fun requestOnce(manager: LocationManager, provider: String, timeout: Long, promise: Promise) {
        val settled = AtomicBoolean(false)
        var cancel: () -> Unit = {}

        val timeoutTask = Runnable {
            if (settled.compareAndSet(false, true)) {
                cancel()
                promise.reject(TIMEOUT, "Konum $timeout ms içinde gelmedi ($provider)")
            }
        }

        fun deliver(location: Location?) {
            if (!settled.compareAndSet(false, true)) return
            mainHandler.removeCallbacks(timeoutTask)
            cancel()
            if (location != null) {
                promise.resolve(toMap(location, providerName(provider)))
            } else {
                promise.reject(TIMEOUT, "Konum alınamadı ($provider)")
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val signal = CancellationSignal()
            cancel = { signal.cancel() }
            manager.getCurrentLocation(provider, signal, ContextCompat.getMainExecutor(reactApplicationContext)) {
                deliver(it)
            }
        } else {
            val listener = object : LocationListener {
                override fun onLocationChanged(location: Location) = deliver(location)
                override fun onProviderEnabled(provider: String) {}
                override fun onProviderDisabled(provider: String) = deliver(null)
                @Deprecated("API 29 ve öncesi için gerekli")
                override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
            }
            cancel = { manager.removeUpdates(listener) }
            @Suppress("DEPRECATION")
            manager.requestSingleUpdate(provider, listener, Looper.getMainLooper())
        }

        mainHandler.postDelayed(timeoutTask, timeout)
    }

    private fun providerName(provider: String): String = when (provider) {
        LocationManager.GPS_PROVIDER -> "gps"
        LocationManager.NETWORK_PROVIDER -> "network"
        else -> "fused"
    }

    /** data-model.md → LocationFix */
    private fun toMap(location: Location, provider: String) = Arguments.createMap().apply {
        putDouble("latitude", location.latitude)
        putDouble("longitude", location.longitude)
        putDouble("accuracy", if (location.hasAccuracy()) location.accuracy.toDouble() else -1.0)
        putString("provider", provider)
        putDouble("time", location.time.toDouble())
    }

    companion object {
        // data-model.md → LocationError
        const val PERMISSION_DENIED = "PERMISSION_DENIED"
        const val PROVIDER_UNAVAILABLE = "PROVIDER_UNAVAILABLE"
        const val TIMEOUT = "TIMEOUT"
        const val UNKNOWN = "UNKNOWN"
    }
}
