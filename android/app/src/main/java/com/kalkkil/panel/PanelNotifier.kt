package com.kalkkil.panel

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.os.Build
import android.os.SystemClock
import android.text.SpannableString
import android.text.Spanned
import android.text.style.StyleSpan
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.kalkkil.MainActivity
import com.kalkkil.R
import com.kalkkil.widget.PrayerWidgetProvider
import java.util.Calendar

/**
 * Bildirim panelinde sıradaki vakit ve canlı geri sayım (spec 005).
 *
 * Foreground servis değil, sıradan bir bildirim: sayaç `Chronometer` ile akar,
 * vakit geçişinde widget'ın alarmı (`refreshAll`) bildirimi yeniden kurar.
 * Kaydırılıp kapatılırsa bir sonraki geçişte geri gelir.
 */
object PanelNotifier {
    const val KEY_ENABLED = "panel_enabled"
    private const val CHANNEL_ID = "prayer-panel"
    private const val NOTIFICATION_ID = 5005
    private val DAY_CELLS = intArrayOf(
        R.id.panel_day_0, R.id.panel_day_1, R.id.panel_day_2,
        R.id.panel_day_3, R.id.panel_day_4, R.id.panel_day_5,
    )

    private data class Entry(val name: String, val timestamp: Long)

    fun isEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_ENABLED, true)

    fun setEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply()
        update(context)
    }

    private fun prefs(context: Context) =
        context.getSharedPreferences(PrayerWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)

    /** Bildirimi kurar ya da kaldırır. Her vakit geçişinde, açılışta ve plan yazılınca çağrılır. */
    fun update(context: Context) {
        val manager = NotificationManagerCompat.from(context)
        val entries = readPlan(context)
        val now = System.currentTimeMillis()
        val nextIndex = entries.indexOfFirst { it.timestamp > now }

        if (!isEnabled(context) || !manager.areNotificationsEnabled() || nextIndex < 0) {
            manager.cancel(NOTIFICATION_ID)
            return
        }

        ensureChannel(context)
        val next = entries[nextIndex]
        val title = "${next.name} · ${PrayerWidgetProvider.formatClock(next.timestamp)}"
        val base = SystemClock.elapsedRealtime() + (next.timestamp - now)

        val small = RemoteViews(context.packageName, R.layout.notification_panel)
        bindHeader(small, title, base)

        val big = RemoteViews(context.packageName, R.layout.notification_panel_big)
        bindHeader(big, title, base)
        val day = entries.filter { sameDay(it.timestamp, next.timestamp) }.take(DAY_CELLS.size)
        DAY_CELLS.forEachIndexed { i, cell ->
            val entry = day.getOrNull(i)
            big.setTextViewText(cell, entry?.let { cellText(it, it == next) } ?: "")
        }

        val open = PendingIntent.getActivity(
            context,
            0,
            Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setStyle(NotificationCompat.DecoratedCustomViewStyle())
            .setCustomContentView(small)
            .setCustomBigContentView(big)
            .setContentTitle(title)
            .setContentIntent(open)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setShowWhen(false)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()

        try {
            manager.notify(NOTIFICATION_ID, notification)
        } catch (_: SecurityException) {
            // İzin tam bu anda geri alındıysa: panel yok, uygulama etkilenmez.
        }
    }

    private fun bindHeader(views: RemoteViews, title: String, base: Long) {
        views.setTextViewText(R.id.panel_title, title)
        views.setChronometer(R.id.panel_countdown, base, "%s", true)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            views.setChronometerCountDown(R.id.panel_countdown, true)
        }
    }

    private fun cellText(entry: Entry, isNext: Boolean): CharSequence {
        val text = "${entry.name}\n${PrayerWidgetProvider.formatClock(entry.timestamp)}"
        if (!isNext) return text
        return SpannableString(text).apply {
            setSpan(StyleSpan(Typeface.BOLD), 0, length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        }
    }

    private fun readPlan(context: Context): List<Entry> {
        val p = prefs(context)
        val names = p.getString(PrayerWidgetProvider.KEY_ALL_TIMES, null)?.split("|") ?: return emptyList()
        val stamps = p.getString(PrayerWidgetProvider.KEY_ALL_TIMESTAMPS, null)?.split("|") ?: return emptyList()
        return stamps.mapIndexedNotNull { i, s ->
            val ts = s.toLongOrNull() ?: return@mapIndexedNotNull null
            names.getOrNull(i)?.let { Entry(it.trim(), ts) }
        }
    }

    private fun sameDay(a: Long, b: Long): Boolean {
        val ca = Calendar.getInstance().apply { timeInMillis = a }
        val cb = Calendar.getInstance().apply { timeInMillis = b }
        return ca.get(Calendar.YEAR) == cb.get(Calendar.YEAR) &&
            ca.get(Calendar.DAY_OF_YEAR) == cb.get(Calendar.DAY_OF_YEAR)
    }

    private fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            context.getString(R.string.panel_channel),
            NotificationManager.IMPORTANCE_LOW,
        ).apply {
            description = context.getString(R.string.panel_channel_description)
            setSound(null, null)
            enableVibration(false)
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
    }
}
