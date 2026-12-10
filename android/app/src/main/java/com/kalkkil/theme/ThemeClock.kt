package com.kalkkil.theme

import android.content.Context
import com.kalkkil.widget.PrayerWidgetProvider

/**
 * Splash ve widget için açık/koyu kararı.
 *
 * Uygulamanın kuralıyla aynı (src/theme/sun.ts `isNightAt`, src/hooks/usePrayerTimes.ts):
 * bugünün Güneş vaktinden önce veya Akşam vaktinden itibaren gece. Veri, widget için
 * zaten saklanan 7 günlük vakit planıdır; ayrı bir ayar tutulmaz.
 *
 * Plan yoksa veya bir gün içinde Güneş/Akşam geçişi bulunamazsa açık tema (JS de vakitler
 * bilinmezken açık kalır). Hiçbir durumda istisna fırlatmaz.
 */
object ThemeClock {

    /** src/i18n/tr.ts PRAYER_LABELS ile aynı olmalı (__tests__/theme/native-labels.test.ts). */
    const val LABEL_SUNRISE = "Güneş"
    const val LABEL_MAGHRIB = "Akşam"

    fun isNight(context: Context, now: Long = System.currentTimeMillis()): Boolean {
        return try {
            val prefs = context.getSharedPreferences(
                PrayerWidgetProvider.PREFS_NAME,
                Context.MODE_PRIVATE,
            )
            isNight(
                prefs.getString(PrayerWidgetProvider.KEY_ALL_TIMES, null),
                prefs.getString(PrayerWidgetProvider.KEY_ALL_TIMESTAMPS, null),
                now,
            )
        } catch (_: RuntimeException) {
            false
        }
    }

    /**
     * Plandaki en yakın Güneş/Akşam geçişine bakar: `now`'dan önceki son geçiş
     * Akşam ise gece, Güneş ise gündüz. Önceki geçiş yoksa (plan yarından
     * başlıyorsa) sıradaki geçiş Güneş ise gece. Böylece "bugünün" girdileri
     * plandan düşmüş olsa da sonuç `isNightAt` ile aynıdır.
     */
    fun isNight(names: String?, timestamps: String?, now: Long): Boolean {
        if (names.isNullOrBlank() || timestamps.isNullOrBlank()) return false
        val nameList = names.split("|").map { it.trim() }
        val timeList = timestamps.split("|").map { it.trim().toLongOrNull() }

        var lastLabel: String? = null
        var lastTs = Long.MIN_VALUE
        var nextLabel: String? = null
        var nextTs = Long.MAX_VALUE
        for (index in nameList.indices) {
            val label = nameList[index]
            if (label != LABEL_SUNRISE && label != LABEL_MAGHRIB) continue
            val ts = timeList.getOrNull(index) ?: continue
            if (ts <= now && ts > lastTs) {
                lastTs = ts
                lastLabel = label
            } else if (ts > now && ts < nextTs) {
                nextTs = ts
                nextLabel = label
            }
        }
        // Son geçiş bir günden eskiyse plan bayatlamıştır; sıradakine güvenilmez.
        if (lastLabel != null && now - lastTs < DAY_MS) return lastLabel == LABEL_MAGHRIB
        if (nextLabel != null && nextTs - now < DAY_MS) return nextLabel == LABEL_SUNRISE
        return false
    }

    private const val DAY_MS = 24L * 60 * 60 * 1000
}
