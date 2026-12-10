import {NativeModules, Platform} from 'react-native';
import {DailyTimes, buildWidgetSchedule} from '../domain/prayer';
import {PRAYER_LABELS} from '../i18n/tr';
import {setPanelEnabledSetting} from './storage';
import {getUpcomingDays} from './upcoming-days';

const {PrayerWidgetBridge} = NativeModules;

/**
 * Yüklü derlemenin sürümü (`BuildConfig.VERSION_NAME`). Yerel modül yoksa
 * (Jest) package.json'daki sürüm; ikisi build.gradle'da aynı kaynaktan gelir.
 */
export function getAppVersion(): string {
  // Eski köprüde sabitler modülün alanıdır; yeni mimaride getConstants().
  const constants: unknown =
    PrayerWidgetBridge?.getConstants?.() ?? PrayerWidgetBridge;
  if (
    constants &&
    typeof constants === 'object' &&
    'appVersion' in constants &&
    typeof constants.appVersion === 'string'
  ) {
    return constants.appVersion;
  }
  const {version} = require('../../package.json') as {version: string};
  return version;
}

/** Widget'ın uygulama hiç açılmadan doğru kalacağı gün sayısı. */
export const WIDGET_DAYS = 7;

/**
 * Widget planını native tarafa yazar.
 *
 * Geri sayım native `Chronometer` ile aktığı için her saniye köprü çağrısı yok;
 * plan günde bir kez (veya konum değişince) yazılır. Hata widget'ı uygulamayı
 * engellememeli: sessizce yutulur, widget eski veriyle kalır.
 */
export function syncWidget(times: DailyTimes): void {
  if (Platform.OS !== 'android' || !PrayerWidgetBridge?.syncSchedule) {
    return;
  }

  try {
    const days = getUpcomingDays(times, WIDGET_DAYS);
    const schedule = buildWidgetSchedule(days, PRAYER_LABELS);
    PrayerWidgetBridge.syncSchedule(schedule.names, schedule.timestamps);
  } catch {
    // Widget güncellenemedi; uygulama akışını etkilemez.
  }
}

/**
 * Bildirim paneli (spec 005). Tercih yerel tarafta da tutulur, çünkü vakit
 * geçişinde ve açılışta bildirimi JS olmadan yerel taraf kurar.
 */
export function setPanelEnabled(enabled: boolean): void {
  setPanelEnabledSetting(enabled);
  if (Platform.OS === 'android' && PrayerWidgetBridge?.setPanelEnabled) {
    PrayerWidgetBridge.setPanelEnabled(enabled);
  }
}
