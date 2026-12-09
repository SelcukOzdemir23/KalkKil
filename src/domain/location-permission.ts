/**
 * Konum izninin ne kadarının verildiği (specs/001-privacy-proof/data-model.md →
 * LocationPermission).
 *
 * Android 12+ kullanıcıya "Hassas" ve "Yaklaşık" seçeneği sunar. Yaklaşık izin
 * de izindir: ilçe önerisi yine yapılır, yalnızca hassas (GPS) denemesi atlanır.
 */
export type LocationPermission = 'precise' | 'approximate' | 'denied';

/** `react-native-permissions` RESULTS değerleri; domain onu import etmez. */
export type PermissionStatus =
  | 'unavailable'
  | 'denied'
  | 'limited'
  | 'granted'
  | 'blocked';

function isGranted(status: PermissionStatus): boolean {
  return status === 'granted' || status === 'limited';
}

export function resolveLocationPermission(
  fine: PermissionStatus,
  coarse: PermissionStatus,
): LocationPermission {
  if (isGranted(fine)) {
    return 'precise';
  }
  if (isGranted(coarse)) {
    return 'approximate';
  }
  return 'denied';
}
