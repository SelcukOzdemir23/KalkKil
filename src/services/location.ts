import {NativeModules} from 'react-native';
import {
  checkMultiple,
  requestMultiple,
  PERMISSIONS,
} from 'react-native-permissions';
import {District} from '../data/districts';
import {resolveDistrict} from '../domain/district-search';
import {DistrictSuggestion, locateDistrict} from '../domain/district-locate';
import {
  LocationPermission,
  resolveLocationPermission,
} from '../domain/location-permission';
import {LOCATION_MESSAGES} from '../i18n/tr';
import {
  getLocation,
  saveLocation,
  getTravelDismissed,
  getTravelLastCheckAt,
  setTravelLastCheckAt,
} from './storage';

/**
 * Projeye ait Kotlin modülü (com.kalkkil.location). Yalnızca Android'in kendi
 * LocationManager'ını kullanır; Google Play Services yok.
 * Sözleşme: specs/001-privacy-proof/contracts/platform-location.md
 */
type LocationFix = {
  latitude: number;
  longitude: number;
  accuracy: number;
  provider: 'gps' | 'network' | 'fused' | 'cached';
  time: number;
};

type PlatformLocationModule = {
  getCurrentPosition(options: {
    accuracy: 'precise' | 'coarse';
    timeout: number;
    maximumAge: number;
  }): Promise<LocationFix>;
};

const PlatformLocation: PlatformLocationModule | undefined =
  NativeModules.PlatformLocation;

/**
 * Onboarding ve yolculuk kontrolü için son 5 dakikadaki konum yeterli.
 * Ayarlar › Yenile her zaman yeni konum ister (maximumAge 0, FR-004).
 */
const MAXIMUM_AGE_MS = 300000;

export type LocationResult =
  | {
      success: true;
      latitude: number;
      longitude: number;
      /** Metre; sağlayıcı vermediyse null. */
      accuracy: number | null;
      permission: 'precise' | 'approximate';
    }
  | {success: false; error: string};

export interface LocationOptions {
  /** Kabul edilen en eski konum (ms). 0: her zaman yeni konum. */
  maximumAge?: number;
  /** İzin yoksa istensin mi (varsayılan evet). Yolculuk kontrolü istemez. */
  ask?: boolean;
}

const LOCATION_PERMISSIONS = [
  PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
  PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
] as const;

async function readPermission(ask: boolean): Promise<LocationPermission> {
  // Android 12+ "Yaklaşık" seçeneğini ancak ikisi birlikte istenirse gösterir.
  const statuses = ask
    ? await requestMultiple([...LOCATION_PERMISSIONS])
    : await checkMultiple([...LOCATION_PERMISSIONS]);
  return resolveLocationPermission(
    statuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION],
    statuses[PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION],
  );
}

export async function checkLocationPermission(): Promise<boolean> {
  try {
    return (await readPermission(false)) !== 'denied';
  } catch {
    return false;
  }
}

export async function requestLocationPermission(): Promise<boolean> {
  try {
    return (await readPermission(true)) !== 'denied';
  } catch {
    return false;
  }
}

function getPosition(
  accuracy: 'precise' | 'coarse',
  timeout: number,
  maximumAge: number,
): Promise<LocationFix> {
  if (!PlatformLocation) {
    return Promise.reject(new Error('PlatformLocation modülü yok'));
  }
  return PlatformLocation.getCurrentPosition({accuracy, timeout, maximumAge});
}

/**
 * Birden çok konum isteğinden **ilk başarılı** olanı döndürür.
 *
 * Sırayla denemek yanlış: ağ tabanlı konum kapalıysa (uçak modu, ağ konumu
 * izni yok) ilk deneme zaman aşımına kadar boş bekliyor. Paralel yarışta
 * hangi yöntem önce cevap verirse o kullanılır; ikisi de başarısız olursa
 * hata döner.
 */
function firstFulfilled<T>(attempts: Array<Promise<T>>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let pending = attempts.length;
    for (const attempt of attempts) {
      attempt.then(resolve, () => {
        pending -= 1;
        if (pending === 0) {
          reject(new Error('konum alınamadı'));
        }
      });
    }
  });
}

export async function getCurrentLocation(
  options: LocationOptions = {},
): Promise<LocationResult> {
  const maximumAge = options.maximumAge ?? MAXIMUM_AGE_MS;
  const ask = options.ask ?? true;
  let permission: LocationPermission;
  try {
    permission = await readPermission(false);
    if (permission === 'denied' && ask) {
      permission = await readPermission(true);
    }
  } catch {
    permission = 'denied';
  }
  if (permission === 'denied') {
    return {success: false, error: LOCATION_MESSAGES.permissionDenied};
  }

  try {
    // Kaba (ağ/fused) ve GPS istekleri aynı anda başlar; ilk cevap yeterli.
    // İlçe eşleştirmesi için sokak hassasiyeti gerekmiyor. Yalnızca yaklaşık
    // izin varsa Android 12+ GPS sonucunu kendisi kabalaştırır; daha eski
    // sürümlerde native modül GPS denemesini hemen reddeder.
    const fix = await firstFulfilled([
      getPosition('coarse', 6000, maximumAge),
      getPosition('precise', 15000, maximumAge),
    ]);
    return {
      success: true,
      latitude: fix.latitude,
      longitude: fix.longitude,
      accuracy: fix.accuracy > 0 ? fix.accuracy : null,
      permission,
    };
  } catch {
    return {success: false, error: LOCATION_MESSAGES.unavailable};
  }
}

export type DistrictDetection =
  | {success: true; suggestion: DistrictSuggestion}
  | {success: false; error: string};

/**
 * Konumdan ilçe önerisi: içinde bulunulan ilçe, emin olup olmadığı ve
 * emin değilken seçenekler (research.md Karar 3).
 *
 * Koordinat hiçbir sunucuya gönderilmez: eşleştirme cihazdaki ilçe
 * sınırlarıyla yapılır. GPS yalnızca öneri üretir; vakitler seçilen ilçenin
 * koordinatından hesaplanır.
 *
 * `fresh`: Ayarlar › Yenile; önbellekteki konum kullanılmaz (FR-004).
 */
export async function detectDistrict(
  options: {fresh?: boolean} = {},
): Promise<DistrictDetection> {
  const position = await getCurrentLocation({
    maximumAge: options.fresh ? 0 : MAXIMUM_AGE_MS,
  });
  if (!position.success) {
    return position;
  }

  const suggestion = locateDistrict(
    {latitude: position.latitude, longitude: position.longitude},
    position.accuracy,
    position.permission,
  );
  if (!suggestion) {
    return {success: false, error: LOCATION_MESSAGES.noDistrictNearby};
  }
  return {success: true, suggestion};
}

/** Kayıtlı il/ilçe adlarına karşılık gelen kayıt; bulunamazsa undefined. */
export function selectedDistrict(): District | undefined {
  const stored = getLocation();
  if (!stored?.city) {
    return undefined;
  }
  return resolveDistrict(stored.city, stored.district ?? stored.city);
}

/**
 * Kayıtlı ilçenin koordinatını güncel veriyle eşitler (research.md Karar 6).
 *
 * Vakitler kayıtlı koordinattan hesaplanır. 002 öncesinde Kadıköy gibi
 * hesaplanan ilçeler il merkezinin koordinatıyla kaydedildi; bu olmadan o
 * kullanıcılar yeni koordinata hiç geçmezdi. Açılışta, zamanlamadan önce
 * çağrılır. Değiştiyse true.
 */
export function reconcileStoredDistrict(): boolean {
  const stored = getLocation();
  const district = selectedDistrict();
  if (!stored || !district) {
    return false;
  }
  // Kopya bir yazımla kaydedildiyse ("ADIYAMAN/MERKEZ") ad da asıl kayda taşınır.
  const sameName =
    stored.city === district.province && (stored.district ?? stored.city) === district.name;
  if (
    sameName &&
    stored.latitude === district.latitude &&
    stored.longitude === district.longitude
  ) {
    return false;
  }
  saveLocation(district.latitude, district.longitude, district.province, district.name);
  return true;
}

/** Yolculuk kontrolü en sık bu aralıkla yapılır. */
const TRAVEL_CHECK_INTERVAL_MS = 15 * 60 * 1000;

export function districtKey(district: {province: string; name: string}): string {
  return `${district.province}/${district.name}`;
}

/** Yerel tarihe göre YYYY-MM-DD. */
function today(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function travelDismissKey(district: District, now = new Date()): string {
  return `${districtKey(district)}@${today(now)}`;
}

/**
 * Uygulama açılınca: kullanıcı başka bir ilçedeyse o ilçeyi döndürür
 * (research.md Karar 7, FR-004a).
 *
 * İzin istemez, arka planda çalışmaz, ilçeyi kendisi değiştirmez. Yalnızca
 * emin olunan ve seçili olandan farklı bir ilçe için sonuç verir; bugün
 * kapatılmış ilçe için vermez. Her hata sessizce null'dur: bu kontrol
 * kullanıcının işini hiçbir zaman bölmemeli.
 */
export async function checkTravel(now = new Date()): Promise<District | null> {
  const stored = getLocation();
  if (!stored?.city) {
    return null;
  }
  const selectedKey = `${stored.city}/${stored.district ?? stored.city}`;

  const last = getTravelLastCheckAt();
  if (last !== undefined && now.getTime() - last < TRAVEL_CHECK_INTERVAL_MS) {
    return null;
  }

  try {
    if ((await readPermission(false)) === 'denied') {
      return null;
    }
    setTravelLastCheckAt(now.getTime());
    const position = await getCurrentLocation({ask: false});
    if (!position.success) {
      return null;
    }
    // Yaklaşık izinde de il değiştirmek gibi büyük yolculuklar bellidir:
    // kesinlik yalnızca konumun hata payına göre ölçülür (hata payı sınıra
    // uzaklıktan küçükse emin). Yaklaşık konumun hata payı zaten km düzeyinde.
    const suggestion = locateDistrict(
      {latitude: position.latitude, longitude: position.longitude},
      position.accuracy,
      'precise',
    );
    if (!suggestion || !suggestion.certain) {
      return null;
    }
    const found = suggestion.district;
    if (districtKey(found) === selectedKey) {
      return null;
    }
    if (getTravelDismissed() === travelDismissKey(found, now)) {
      return null;
    }
    return found;
  } catch {
    return null;
  }
}
