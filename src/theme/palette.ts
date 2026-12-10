/**
 * İki tema, tek yapı.
 *
 * Yön: **ölçü aleti**. Uygulamanın işi günü ölçmek; arayüz de bir alet gibi
 * davranıyor — soğuk taş zemin, beyaz yüzeyler, mürekkep metin, tek çini
 * firuzesi vurgu (spec 006; önceki çini yeşili #186A5E).
 *
 * Neden bu palet: sıcak krem + serif + kiremit kırmızısı, mobil uygulamalarda
 * en sık görülen varsayılan ve uygulamayı jenerik gösteriyordu. Zemin bilinçli
 * olarak **soğuk** (yeşile çalan taş), vurgu **çini** (İznik/çini geleneği):
 * kültürel olarak yerli, ama turuncu-kiremit ailesinden değil.
 *
 * Kural: ekranlarda ham renk kullanılmaz. Yeni bir renk gerekiyorsa buraya
 * eklenir, böylece iki tema birden tutarlı kalır.
 */

export interface Palette {
  background: string;
  surface: string;
  surfaceMuted: string;

  ink: string;
  inkMuted: string;
  inkSubtle: string;

  hairline: string;
  hairlineStrong: string;

  accent: string;
  accentSoft: string;
  /** Kerahat gibi "dikkat ama bağırma" bölgeleri için bir tık daha belirgin. */
  accentFaint: string;
  accentMuted: string;

  success: string;
  successSoft: string;

  /** Kıble pusulası — kuzey/güney uçları ve kıble iğnesi. */
  compassNorth: string;
  compassSouth: string;
  needle: string;

  overlay: string;

  /** Gün ışığı şeridi (spec 006): gece, alacakaranlık (şafak/akşam), gündüz. */
  skyNight: string;
  skyTwilight: string;
  skyDay: string;
}

export const lightPalette: Palette = {
  background: '#ECEFEA',
  surface: '#FFFFFF',
  surfaceMuted: '#E1E5DF',

  ink: '#0F1C1D',
  inkMuted: 'rgba(15, 28, 29, 0.72)',
  inkSubtle: 'rgba(15, 28, 29, 0.56)',

  hairline: 'rgba(15, 28, 29, 0.10)',
  hairlineStrong: 'rgba(15, 28, 29, 0.26)',

  accent: '#0B6E78',
  accentSoft: 'rgba(11, 110, 120, 0.12)',
  accentFaint: 'rgba(11, 110, 120, 0.22)',
  accentMuted: 'rgba(11, 110, 120, 0.62)',

  success: '#2F6B45',
  successSoft: 'rgba(47, 107, 69, 0.12)',

  compassNorth: '#0B6E78',
  compassSouth: '#86816C',
  needle: '#0B6E78',

  overlay: 'rgba(15, 28, 29, 0.55)',

  skyNight: '#2B3A55',
  skyTwilight: '#E8A066',
  skyDay: '#F2D27A',
};

export const darkPalette: Palette = {
  background: '#0A1314',
  surface: '#132022',
  surfaceMuted: '#070E0F',

  ink: '#E4EAE7',
  inkMuted: 'rgba(228, 234, 231, 0.72)',
  inkSubtle: 'rgba(228, 234, 231, 0.52)',

  hairline: 'rgba(228, 234, 231, 0.12)',
  hairlineStrong: 'rgba(228, 234, 231, 0.26)',

  accent: '#4FC3C8',
  accentSoft: 'rgba(79, 195, 200, 0.14)',
  accentFaint: 'rgba(79, 195, 200, 0.24)',
  accentMuted: 'rgba(79, 195, 200, 0.66)',

  success: '#7FBF98',
  successSoft: 'rgba(127, 191, 152, 0.14)',

  compassNorth: '#4FC3C8',
  compassSouth: '#9A957F',
  needle: '#4FC3C8',

  overlay: 'rgba(0, 0, 0, 0.62)',

  skyNight: '#33476B',
  skyTwilight: '#D98A55',
  skyDay: '#C9A94F',
};
