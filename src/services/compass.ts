import {NativeEventEmitter, NativeModules} from 'react-native';

import {
  CompassReliability,
  compassReliability,
  ScreenRotation,
  smoothCompass,
  tiltCompensatedAzimuth,
  trueHeading,
  Vec3,
} from '../domain/qibla';

/**
 * Yerel `Compass` modülünün tipli sarmalayıcısı.
 * Sözleşme: specs/002-location-qibla-accuracy/contracts/compass-native.md
 */
interface CompassNative {
  isAvailable(): Promise<boolean>;
  start(intervalMs: number): void;
  stop(): void;
  getDeclination(lat: number, lon: number, altitudeMeters: number, timeMs: number): Promise<number>;
}

interface CompassEvent {
  gravity: Vec3;
  magnetic: Vec3;
  accuracy: number;
  rotation: ScreenRotation;
}

export interface HeadingReading {
  /** Ekranın üst kenarının gerçek kuzeye göre açısı; dik tutulunca null. */
  trueHeading: number | null;
  reliability: CompassReliability;
}

const native = NativeModules.Compass as CompassNative | undefined;
const INTERVAL_MS = 60;
const SMOOTHING = 0.2;

export async function isCompassAvailable(): Promise<boolean> {
  if (!native) {
    return false;
  }
  return native.isAvailable();
}

/**
 * Yön okumalarını dinler. Sapma konuma göre bir kez alınır.
 * Dönen fonksiyon aboneliği bitirir ve sensörü durdurur.
 */
export function subscribeHeading(
  latitude: number,
  longitude: number,
  onReading: (reading: HeadingReading) => void,
): () => void {
  if (!native) {
    onReading({trueHeading: null, reliability: 'noSensor'});
    return () => {};
  }
  const compass = native;

  let declination = 0;
  let smoothed: number | null = null;
  let active = true;

  compass
    .getDeclination(latitude, longitude, 0, Date.now())
    .then(value => {
      declination = value;
    })
    .catch(() => {
      // Sapma okunamazsa manyetik yön gösterilir; Türkiye'de fark ≈ 5–6°.
      declination = 0;
    });

  const emitter = new NativeEventEmitter(NativeModules.Compass);
  const subscription = emitter.addListener('compass', (event: CompassEvent) => {
    if (!active) {
      return;
    }
    const reliability = compassReliability(event.accuracy, event.magnetic, event.gravity);
    const azimuth = tiltCompensatedAzimuth(event.gravity, event.magnetic, event.rotation);
    if (azimuth === null) {
      onReading({trueHeading: null, reliability: 'tooSteep'});
      return;
    }
    const heading = trueHeading(azimuth, declination);
    smoothed = smoothed === null ? heading : smoothCompass(heading, smoothed, SMOOTHING);
    onReading({trueHeading: smoothed, reliability});
  });

  compass.start(INTERVAL_MS);

  return () => {
    active = false;
    subscription.remove();
    compass.stop();
  };
}
