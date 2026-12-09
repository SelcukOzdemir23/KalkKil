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

// ─── İlçe önerisi ve vakit kaynağı (spec 002) ───

/** "ÇANKAYA" → "Çankaya": Türkçe büyük/küçük harf kuralıyla. */
export function displayName(upper: string): string {
  return upper
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .map(word => word.charAt(0).toLocaleUpperCase('tr-TR') + word.slice(1))
    .join(' ');
}

/** Bulunma eki: Ankara'da, Kadıköy'de, Beşiktaş'ta, Ataşehir'de. */
export function locative(word: string): string {
  const lower = word.toLocaleLowerCase('tr-TR');
  const vowels = lower.match(/[aıoueiöü]/g);
  const lastVowel = vowels ? vowels[vowels.length - 1] : 'e';
  const back = 'aıou'.includes(lastVowel);
  const hard = 'fstkçşhp'.includes(lower.charAt(lower.length - 1));
  return `${word}'${hard ? 't' : 'd'}${back ? 'a' : 'e'}`;
}

export const DISTRICT_MESSAGES = {
  uncertain: 'Emin değiliz',
  uncertainBorder: 'İlçe sınırına yakınsınız. Doğru ilçeyi seçin:',
  uncertainApproximate:
    'Yaklaşık konum izniyle ilçe kesin bilinemiyor; hassas konuma izin verirseniz daha emin oluruz. Doğru ilçeyi seçin:',
  uncertainOutside: 'Bulunduğunuz yer bir ilçenin içinde görünmüyor. En yakın ilçeler:',
  calculatedNote:
    'Diyanet bu ilçe için ayrı vakit yayımlamıyor. Vakitler ilçenin kendi konumundan hesaplandı; Diyanet uygulamasından 1–2 dk farklı olabilir.',
  provinceCentre: 'İl merkezi',
  travelSeen: (district: {province: string; name: string}) =>
    district.name === district.province
      ? `${locative(displayName(district.province))} görünüyorsunuz`
      : `${displayName(district.name)}, ${locative(displayName(district.province))} görünüyorsunuz`,
  travelChange: 'Değiştir',
  travelDismiss: 'Kapat',
} as const;

export const ONBOARDING_MESSAGES = {
  intro:
    'Vakitler cihazınızda, Diyanet yöntemiyle hesaplanır. Konumunuz cihazınızdan çıkmaz.',
} as const;

export const ATTRIBUTION = {
  mapDataLabel: 'Harita verisi',
  mapDataValue: '© OpenStreetMap katkıcıları',
} as const;
