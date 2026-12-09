package com.kalkkil.compass

import android.content.Context
import android.hardware.GeomagneticField
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import android.view.Surface
import android.view.WindowManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * Kıble pusulası için ham sensör verisi.
 *
 * Yön hesabı JS'de (src/domain/qibla.ts) yapılır ve test edilir; bu modül
 * yalnızca yerçekimi ve manyetik alan vektörlerini, manyetometrenin doğruluk
 * durumunu ve ekranın dönüşünü gönderir. Manyetik sapma Android'in kendi
 * çevrimdışı modelinden (GeomagneticField, WMM) okunur.
 *
 * Sözleşme: specs/002-location-qibla-accuracy/contracts/compass-native.md
 *  - İzin gerekmez, hiçbir şey saklanmaz ya da gönderilmez.
 *  - Uygulama arka plana geçince dinleyiciler bırakılır; foreground servis yok.
 */
class CompassModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), SensorEventListener, LifecycleEventListener {

    override fun getName(): String = "Compass"

    private val sensorManager =
        reactContext.getSystemService(Context.SENSOR_SERVICE) as? SensorManager

    private val gravity = FloatArray(3)
    private val magnetic = FloatArray(3)
    private var hasGravity = false
    private var hasMagnetic = false
    private var usesGravitySensor = false
    private var accuracy = SensorManager.SENSOR_STATUS_UNRELIABLE
    private var started = false
    private var listening = false
    private var intervalMs = 60
    private var lastEmit = 0L

    init {
        reactContext.addLifecycleEventListener(this)
    }

    @ReactMethod
    fun isAvailable(promise: Promise) {
        promise.resolve(sensorManager?.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD) != null)
    }

    @ReactMethod
    fun start(intervalMs: Double) {
        this.intervalMs = intervalMs.toInt().coerceAtLeast(16)
        started = true
        register()
    }

    @ReactMethod
    fun stop() {
        started = false
        unregister()
    }

    @ReactMethod
    fun getDeclination(lat: Double, lon: Double, altitudeMeters: Double, timeMs: Double, promise: Promise) {
        val field = GeomagneticField(lat.toFloat(), lon.toFloat(), altitudeMeters.toFloat(), timeMs.toLong())
        promise.resolve(field.declination.toDouble())
    }

    // RN NativeEventEmitter için gerekli; dinleyici sayısını JS tutar.
    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Double) {}

    private fun register() {
        val manager = sensorManager ?: return
        if (listening) return
        val magnetometer = manager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD) ?: return
        val gravitySensor = manager.getDefaultSensor(Sensor.TYPE_GRAVITY)
        val accelerometer = manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        val source = gravitySensor ?: accelerometer ?: return
        usesGravitySensor = gravitySensor != null
        hasGravity = false
        hasMagnetic = false
        val delay = SensorManager.SENSOR_DELAY_GAME
        manager.registerListener(this, magnetometer, delay)
        manager.registerListener(this, source, delay)
        listening = true
    }

    private fun unregister() {
        if (!listening) return
        sensorManager?.unregisterListener(this)
        listening = false
    }

    override fun onSensorChanged(event: SensorEvent) {
        when (event.sensor.type) {
            Sensor.TYPE_MAGNETIC_FIELD -> {
                System.arraycopy(event.values, 0, magnetic, 0, 3)
                hasMagnetic = true
            }
            Sensor.TYPE_GRAVITY -> {
                System.arraycopy(event.values, 0, gravity, 0, 3)
                hasGravity = true
            }
            Sensor.TYPE_ACCELEROMETER -> {
                if (usesGravitySensor) return
                if (!hasGravity) {
                    System.arraycopy(event.values, 0, gravity, 0, 3)
                } else {
                    for (i in 0..2) {
                        gravity[i] = ALPHA * gravity[i] + (1 - ALPHA) * event.values[i]
                    }
                }
                hasGravity = true
            }
        }
        emitIfDue()
    }

    override fun onAccuracyChanged(sensor: Sensor, accuracy: Int) {
        if (sensor.type == Sensor.TYPE_MAGNETIC_FIELD) {
            this.accuracy = accuracy
        }
    }

    private fun emitIfDue() {
        if (!hasGravity || !hasMagnetic) return
        val now = System.currentTimeMillis()
        if (now - lastEmit < intervalMs) return
        lastEmit = now

        val context = reactApplicationContext
        if (!context.hasActiveReactInstance()) return
        val payload = Arguments.createMap().apply {
            putArray("gravity", Arguments.fromArray(gravity.map { it.toDouble() }.toDoubleArray()))
            putArray("magnetic", Arguments.fromArray(magnetic.map { it.toDouble() }.toDoubleArray()))
            putInt("accuracy", accuracy)
            putInt("rotation", displayRotation())
        }
        context
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(EVENT, payload)
    }

    @Suppress("DEPRECATION")
    private fun displayRotation(): Int {
        val context = reactApplicationContext
        val display = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            context.currentActivity?.display
        } else {
            (context.getSystemService(Context.WINDOW_SERVICE) as? WindowManager)?.defaultDisplay
        }
        return display?.rotation ?: Surface.ROTATION_0
    }

    override fun onHostResume() {
        if (started) register()
    }

    override fun onHostPause() {
        unregister()
    }

    override fun onHostDestroy() {
        started = false
        unregister()
    }

    override fun invalidate() {
        started = false
        unregister()
        reactApplicationContext.removeLifecycleEventListener(this)
        super.invalidate()
    }

    companion object {
        private const val EVENT = "compass"
        private const val ALPHA = 0.8f
    }
}
