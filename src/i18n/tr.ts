/**
 * Arayüz metinleri.
 *
 * v1 tek dil (Türkçe). Çoklu dil gerekirse değişecek tek dosya burasıdır:
 * domain katmanı yalnızca `PrayerKey` / `KerahatReason` gibi anahtarlar döner.
 */

import {KerahatReason, PrayerKey} from '../domain/prayer/types';

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: 'İmsak',
  sunrise: 'Güneş',
  dhuhr: 'Öğle',
  asr: 'İkindi',
  maghrib: 'Akşam',
  isha: 'Yatsı',
};

export const KERAHAT_LABELS: Record<KerahatReason, string> = {
  sunrise: 'Güneş doğarken',
  solarNoon: 'Güneş tepedeyken',
  sunset: 'Güneş batarken',
};

/** İlçe önerisi (GPS) başarısız olduğunda gösterilen mesajlar. */
export const LOCATION_MESSAGES = {
  permissionDenied: 'Konum izni reddedildi',
  unavailable: 'Konum alınamadı. GPS sinyali zayıf veya kapalı olabilir.',
  noDistrictNearby: 'Yakınınızda bir ilçe bulunamadı',
} as const;

/** Kıble ekranı. */
export const QIBLA_MESSAGES = {
  title: 'Kıble',
  locationNeededTitle: 'Konum gerekli',
  locationNeededBody:
    'Kıble yönü konumunuza göre hesaplanır. Konum seçtiğinizde pusula burada açılır.',
  noSensorTitle: 'Pusula yok',
  noSensorBody:
    'Telefonunuzda pusula sensörü yok. Kıble yönü aşağıda: kuzeyden saat yönünde derece.',
  aligned: 'Kıbleye dönüksünüz',
  turnSlowly: 'Telefonu düz tutun ve yavaşça döndürün',
  holdFlatter: 'Telefonu daha düz tutun',
  calibrate:
    'Pusula şaşmış olabilir. Telefonu havada 8 çizer gibi birkaç kez çevirin, metal ve mıknatıstan uzak durun.',
  unreliable: 'Yön güvenilir değil',
} as const;
