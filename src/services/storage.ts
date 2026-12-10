import AsyncStorage from '@react-native-async-storage/async-storage';
import {COMMON, locationLabel} from '../i18n/tr';

// In-memory cache for synchronous reads
const cache = new Map<string, string>();

const KEYS = {
  LATITUDE: 'location.latitude',
  LONGITUDE: 'location.longitude',
  CITY: 'location.city',
  DISTRICT: 'location.district',
  NOTIFICATIONS_ENABLED: 'settings.notifications',
  NOTIFICATION_TIMING: 'settings.notifTiming',
  PANEL_NOTIFICATION: 'settings.panelNotification',
  NOTIFICATION_FAJR: 'settings.notifFajr',
  NOTIFICATION_SUNRISE: 'settings.notifSunrise',
  NOTIFICATION_DHUHR: 'settings.notifDhuhr',
  NOTIFICATION_ASR: 'settings.notifAsr',
  NOTIFICATION_MAGHRIB: 'settings.notifMaghrib',
  NOTIFICATION_ISHA: 'settings.notifIsha',
  PRAYER_MODE: 'settings.prayerMode',
  CACHED_PRAYER_TIMES: 'cache.prayerTimes',
  LOCATION_PERMISSION: 'permissions.location',
  ONBOARDING_DONE: 'app.onboardingDone',
  TRAVEL_LAST_CHECK: 'travel.lastCheckAt',
  TRAVEL_DISMISSED: 'travel.dismissed',
  READINESS_MAKER_CONFIRMED: 'readiness.makerConfirmed',
  READINESS_NOTICE_DISMISSED_AT: 'readiness.noticeDismissedAt',
  READINESS_TEST_AT: 'readiness.testAt',
} as const;

/**
 * Must be called once at app startup before any storage reads.
 * Loads all persisted data into the in-memory cache.
 */
export async function initializeStorage(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    for (const key of keys) {
      const value = await AsyncStorage.getItem(key);
      if (value !== null) {
        cache.set(key, value);
      }
    }
  } catch {
    // Silently fail — cache stays empty, defaults will be used
  }
}

// ─── Sync readers (from in-memory cache) ───

export function getString(key: string): string | undefined {
  return cache.get(key);
}

export function getNumber(key: string): number | undefined {
  const val = cache.get(key);
  if (val === undefined) return undefined;
  const num = Number(val);
  return isNaN(num) ? undefined : num;
}

export function getBoolean(key: string): boolean | undefined {
  const val = cache.get(key);
  if (val === undefined) return undefined;
  return val === 'true';
}

// ─── Async writers (cache + persist) ───

export async function setValue(key: string, value: string | number | boolean): Promise<void> {
  const strVal = String(value);
  cache.set(key, strVal);
  try {
    await AsyncStorage.setItem(key, strVal);
  } catch {
    // Silently fail
  }
}

export async function removeValue(key: string): Promise<void> {
  cache.delete(key);
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}

// ─── App-specific helpers ───

export function saveLocation(lat: number, lng: number, city?: string, district?: string): void {
  cache.set(KEYS.LATITUDE, String(lat));
  cache.set(KEYS.LONGITUDE, String(lng));
  if (city) {
    cache.set(KEYS.CITY, city);
  }
  if (district) {
    cache.set(KEYS.DISTRICT, district);
  }
  // Fire-and-forget persist
  AsyncStorage.setItem(KEYS.LATITUDE, String(lat)).catch(() => {});
  AsyncStorage.setItem(KEYS.LONGITUDE, String(lng)).catch(() => {});
  if (city) {
    AsyncStorage.setItem(KEYS.CITY, city).catch(() => {});
  }
  if (district) {
    AsyncStorage.setItem(KEYS.DISTRICT, district).catch(() => {});
  }
}

export function getLocation(): {latitude: number; longitude: number; city?: string; district?: string} | null {
  const lat = getNumber(KEYS.LATITUDE);
  const lng = getNumber(KEYS.LONGITUDE);
  if (lat === undefined || lng === undefined) {
    return null;
  }
  return {
    latitude: lat,
    longitude: lng,
    city: getString(KEYS.CITY),
    district: getString(KEYS.DISTRICT),
  };
}

/** "Kadıköy, İstanbul" ya da il merkezinde "İstanbul" (FR-007). */
export function getLocationLabel(): string {
  const loc = getLocation();
  if (!loc?.city) {
    return COMMON.noLocation;
  }
  return locationLabel({province: loc.city, name: loc.district ?? loc.city});
}

// ─── Yolculuk kontrolü (spec 002, FR-004a) ───

/** Son yolculuk kontrolünün zamanı (epoch ms). */
export function getTravelLastCheckAt(): number | undefined {
  return getNumber(KEYS.TRAVEL_LAST_CHECK);
}

export function setTravelLastCheckAt(time: number): void {
  setValue(KEYS.TRAVEL_LAST_CHECK, time);
}

/** Kapatılan şerit: "İL/İLÇE@YYYY-MM-DD". */
export function getTravelDismissed(): string | undefined {
  return getString(KEYS.TRAVEL_DISMISSED);
}

export function setTravelDismissed(value: string): void {
  setValue(KEYS.TRAVEL_DISMISSED, value);
}

export function getPrayerMode(): boolean {
  return getBoolean(KEYS.PRAYER_MODE) ?? false;
}

export function setPrayerMode(enabled: boolean): void {
  setValue(KEYS.PRAYER_MODE, enabled);
}

export function getNotificationsEnabled(): boolean {
  const val = getBoolean(KEYS.NOTIFICATIONS_ENABLED);
  return val === undefined ? true : val;
}

export function setNotificationsEnabled(enabled: boolean): void {
  setValue(KEYS.NOTIFICATIONS_ENABLED, enabled);
}

/** Bildirim panelinde vakitler (spec 005); varsayılan açık. */
export function getPanelEnabled(): boolean {
  return getBoolean(KEYS.PANEL_NOTIFICATION) ?? true;
}

export function setPanelEnabledSetting(enabled: boolean): void {
  setValue(KEYS.PANEL_NOTIFICATION, enabled);
}

export function getNotificationTiming(): number {
  const raw = getString(KEYS.NOTIFICATION_TIMING);
  // Handles both old format ("5min") and new format ("5")
  if (raw !== undefined) {
    const num = parseInt(raw, 10);
    if (!isNaN(num) && num >= 0) return num;
  }
  return 5;
}

export function setNotificationTiming(minutes: number): void {
  setValue(KEYS.NOTIFICATION_TIMING, minutes);
}

const PRAYER_TOGGLE_KEYS: Record<string, string> = {
  fajr: KEYS.NOTIFICATION_FAJR,
  sunrise: KEYS.NOTIFICATION_SUNRISE,
  dhuhr: KEYS.NOTIFICATION_DHUHR,
  asr: KEYS.NOTIFICATION_ASR,
  maghrib: KEYS.NOTIFICATION_MAGHRIB,
  isha: KEYS.NOTIFICATION_ISHA,
};

export function getPrayerNotificationEnabled(prayerName: string): boolean {
  const key = PRAYER_TOGGLE_KEYS[prayerName];
  if (!key) return true;
  return getBoolean(key) ?? true;
}

export function setPrayerNotificationEnabled(prayerName: string, enabled: boolean): void {
  const key = PRAYER_TOGGLE_KEYS[prayerName];
  if (key) setValue(key, enabled);
}

export interface CachedPrayerTimes {
  /** Epoch ms cinsinden vakitler (bkz. domain/prayer serializeTimes). */
  times: Record<string, number>;
  /** YYYY-MM-DD */
  date: string;
  latitude: number;
  longitude: number;
}

/**
 * Günlük vakitleri önbelleğe yazar.
 *
 * Konum da saklanır: kullanıcı başka bir ilçeye geçtiğinde aynı günün eski
 * vakitleri gösterilmesin diye okuma tarafı konumu da karşılaştırır.
 */
export function saveCachedPrayerTimes(
  times: Record<string, number>,
  date: string,
  latitude: number,
  longitude: number,
): void {
  const payload: CachedPrayerTimes = {times, date, latitude, longitude};
  const raw = JSON.stringify(payload);
  cache.set(KEYS.CACHED_PRAYER_TIMES, raw);
  AsyncStorage.setItem(KEYS.CACHED_PRAYER_TIMES, raw).catch(() => {});
}

export function getCachedPrayerTimes(): CachedPrayerTimes | null {
  const raw = cache.get(KEYS.CACHED_PRAYER_TIMES);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<CachedPrayerTimes>;
    if (
      typeof parsed.date !== 'string' ||
      typeof parsed.latitude !== 'number' ||
      typeof parsed.longitude !== 'number' ||
      typeof parsed.times !== 'object' ||
      parsed.times === null
    ) {
      return null;
    }
    return parsed as CachedPrayerTimes;
  } catch {
    return null;
  }
}

export function setLocationPermissionGranted(granted: boolean): void {
  setValue(KEYS.LOCATION_PERMISSION, granted);
}


export function getOnboardingCompleted(): boolean {
  return getBoolean(KEYS.ONBOARDING_DONE) ?? false;
}

export function setOnboardingCompleted(): void {
  setValue(KEYS.ONBOARDING_DONE, true);
}

// ─── Hatırlatma hazırlığı (spec 004) ───

export function getMakerConfirmed(): boolean {
  return getBoolean(KEYS.READINESS_MAKER_CONFIRMED) === true;
}

export function setMakerConfirmed(): void {
  setValue(KEYS.READINESS_MAKER_CONFIRMED, true);
}

/** Ana ekran notunun kapatıldığı an (epoch ms). */
export function getNoticeDismissedAt(): number | undefined {
  return getNumber(KEYS.READINESS_NOTICE_DISMISSED_AT);
}

export function setNoticeDismissedAt(time: number): void {
  setValue(KEYS.READINESS_NOTICE_DISMISSED_AT, time);
}

/** Bekleyen zamanlı testin çalacağı an (epoch ms). */
export function getReadinessTestAt(): number | undefined {
  return getNumber(KEYS.READINESS_TEST_AT);
}

export function setReadinessTestAt(time: number | undefined): void {
  if (time === undefined) {
    removeValue(KEYS.READINESS_TEST_AT);
  } else {
    setValue(KEYS.READINESS_TEST_AT, time);
  }
}
