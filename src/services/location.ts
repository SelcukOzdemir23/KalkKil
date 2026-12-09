import {NativeModules} from 'react-native';
import {
  checkMultiple,
  requestMultiple,
  PERMISSIONS,
} from 'react-native-permissions';
import {District, nearestDistrict} from '../data/districts';
import {
  LocationPermission,
  resolveLocationPermission,
} from '../domain/location-permission';
import {LOCATION_MESSAGES} from '../i18n/tr';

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

/** Son 5 dakikadaki konum yeterli: ilçeler kilometrelerle ayrılır. */
const MAXIMUM_AGE_MS = 300000;

export type LocationResult =
  | {success: true; latitude: number; longitude: number}
  | {success: false; error: string};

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
): Promise<{latitude: number; longitude: number}> {
  if (!PlatformLocation) {
    return Promise.reject(new Error('PlatformLocation modülü yok'));
  }
  return PlatformLocation.getCurrentPosition({
    accuracy,
    timeout,
    maximumAge: MAXIMUM_AGE_MS,
  }).then(fix => ({latitude: fix.latitude, longitude: fix.longitude}));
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

export async function getCurrentLocation(): Promise<LocationResult> {
  let permission: LocationPermission;
  try {
    permission = await readPermission(false);
    if (permission === 'denied') {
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
    const result = await firstFulfilled([
      getPosition('coarse', 6000),
      getPosition('precise', 15000),
    ]);
    return {success: true, ...result};
  } catch {
    return {success: false, error: LOCATION_MESSAGES.unavailable};
  }
}

export type DistrictDetection =
  | {success: true; district: District}
  | {success: false; error: string};

/**
 * GPS'ten en yakın ilçeyi bulur.
 *
 * Koordinat hiçbir sunucuya gönderilmez: eşleştirme cihazdaki ilçe listesiyle
 * yapılır. GPS yalnızca öneri üretir — vakitler her zaman seçilen ilçenin
 * Diyanet referans noktasından hesaplanır.
 */
export async function detectDistrict(): Promise<DistrictDetection> {
  const position = await getCurrentLocation();
  if (!position.success) {
    return position;
  }

  const district = nearestDistrict(position.latitude, position.longitude);
  if (!district) {
    return {success: false, error: LOCATION_MESSAGES.noDistrictNearby};
  }

  return {success: true, district};
}
