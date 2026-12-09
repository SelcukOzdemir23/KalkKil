export const KAABA_COORDS = {
  latitude: 21.4225,
  longitude: 39.8262,
} as const;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Kullanıcının koordinatından Kâbe'ye olan açı.
 * 0° = Kuzey, 90° = Doğu, 180° = Güney, 270° = Batı.
 */
export function calculateQiblaBearing(
  latitude: number,
  longitude: number,
): number {
  const lat1 = toRad(latitude);
  const lng1 = toRad(longitude);
  const lat2 = toRad(KAABA_COORDS.latitude);
  const lng2 = toRad(KAABA_COORDS.longitude);

  const dLng = lng2 - lng1;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export type Vec3 = [number, number, number];

/** Display rotation (Surface.ROTATION_*): 0 dik, 1 sola yatık, 2 ters, 3 sağa yatık. */
export type ScreenRotation = 0 | 1 | 2 | 3;

export type CompassReliability = 'reliable' | 'unreliable' | 'tooSteep' | 'noSensor';

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec3): number => Math.sqrt(dot(a, a));

/** Ekranın üst kenarına karşılık gelen telefon ekseni. */
const SCREEN_UP: Record<ScreenRotation, Vec3> = {
  0: [0, 1, 0],
  1: [-1, 0, 0],
  2: [0, -1, 0],
  3: [1, 0, 0],
};

/**
 * Eğim telafili manyetik yön: ekranın üst kenarının manyetik kuzeye göre açısı.
 *
 * Android'in SensorManager.getRotationMatrix yöntemiyle aynı kurulum:
 * doğu = manyetik × yerçekimi, kuzey = yerçekimi × doğu. Telefon eksenleri
 * x sağ, y üst kenar, z ekrandan dışarı; yerçekimi vektörü durgun telefonda
 * "yukarı"yı gösterir (ivmeölçerin okuduğu gibi).
 *
 * Telefon dik tutulduğunda ya da alan yerçekimine paralelse null döner.
 */
export function tiltCompensatedAzimuth(
  gravity: Vec3,
  magnetic: Vec3,
  rotation: ScreenRotation = 0,
): number | null {
  const east = cross(magnetic, gravity);
  const eastLength = norm(east);
  const gravityLength = norm(gravity);
  if (eastLength < 1e-6 || gravityLength < 1e-6) {
    return null;
  }
  const e: Vec3 = [east[0] / eastLength, east[1] / eastLength, east[2] / eastLength];
  const up: Vec3 = [gravity[0] / gravityLength, gravity[1] / gravityLength, gravity[2] / gravityLength];
  const north = cross(up, e);

  const axis = SCREEN_UP[rotation];
  const x = dot(e, axis);
  const y = dot(north, axis);
  // Eksenin yatay izdüşümü çok kısaysa (eksen dik) yön anlamsız.
  if (Math.sqrt(x * x + y * y) < 0.1) {
    return null;
  }
  return (toDeg(Math.atan2(x, y)) + 360) % 360;
}

/** Manyetik yönü gerçek kuzeye çevirir (sapma doğuya pozitif). */
export function trueHeading(magneticAzimuth: number, declination: number): number {
  return (((magneticAzimuth + declination) % 360) + 360) % 360;
}

/** Türkiye'de alan ≈ 45–50 µT; bunun çok dışı yakında metal ya da mıknatıs demek. */
const FIELD_MIN_UT = 20;
const FIELD_MAX_UT = 70;
/** Bu açıdan dik tutulan telefonda pusula güvenilmez. */
const MAX_TILT_DEG = 60;
/** SensorManager.SENSOR_STATUS_LOW ve altı. */
const LOW_ACCURACY = 1;

/**
 * Pusulanın güvenilirliği. `accuracy` manyetometrenin SENSOR_STATUS_* değeri.
 */
export function compassReliability(
  accuracy: number,
  magnetic: Vec3,
  gravity: Vec3,
): Exclude<CompassReliability, 'noSensor'> {
  const field = norm(magnetic);
  if (accuracy <= LOW_ACCURACY || field < FIELD_MIN_UT || field > FIELD_MAX_UT) {
    return 'unreliable';
  }
  const g = norm(gravity);
  const tilt = g > 0 ? toDeg(Math.acos(Math.min(1, Math.abs(gravity[2]) / g))) : 90;
  if (tilt > MAX_TILT_DEG) {
    return 'tooSteep';
  }
  return 'reliable';
}

/**
 * Düşük geçiren filtre — pusula titremesini azaltır.
 * 360° ↔ 0° geçişini kısa yoldan ele alır.
 */
export function smoothCompass(
  rawHeading: number,
  previousHeading: number,
  alpha: number = 0.2,
): number {
  let diff = rawHeading - previousHeading;
  if (diff > 180) {
    diff -= 360;
  } else if (diff < -180) {
    diff += 360;
  }
  return (((previousHeading + alpha * diff) % 360) + 360) % 360;
}

/** Örn: "Kuzeydoğu" — kısaltma yerine okunur ad. */
export function bearingToCardinalName(degrees: number): string {
  const names = [
    'Kuzey',
    'Kuzeydoğu',
    'Doğu',
    'Güneydoğu',
    'Güney',
    'Güneybatı',
    'Batı',
    'Kuzeybatı',
  ];
  return names[Math.round(degrees / 45) % 8];
}

