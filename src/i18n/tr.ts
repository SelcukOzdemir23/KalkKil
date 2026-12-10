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
  /** Kadrandaki kardinal harfler: kuzey, doğu, güney, batı. */
  cardinals: ['K', 'D', 'G', 'B'],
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

// ─── Ekran metinleri (spec 003, FR-006) ───

/** "Kadıköy, İstanbul"; il merkezinde yalnızca "İstanbul" (FR-007). */
export function locationLabel(district: {name: string; province: string}): string {
  return district.name === district.province
    ? displayName(district.province)
    : `${displayName(district.name)}, ${displayName(district.province)}`;
}

export const COMMON = {
  ok: 'Tamam',
  footer: 'Reklamsız · Konum cihazınızda kalır',
  noLocation: 'Konum seçilmedi',
} as const;

export const TAB_LABELS: Record<string, string> = {
  Vakitler: 'Vakitler',
  Kible: 'Kıble',
  Ayarlar: 'Ayarlar',
};

export const HOME_MESSAGES = {
  emptyTitle: 'Konum gerekli',
  emptyBody:
    'Vakitler seçtiğiniz yere göre hesaplanır. Konum seçtiğinizde bugünün vakitleri burada görünecek.',
  emptyAction: 'Ayarlara git',
  loading: 'Vakitler hazırlanıyor',
  tomorrow: 'Yarın',
  tomorrowPreparing: 'Yeni günün vakitleri hazırlanıyor.',
  nextPrayer: 'Sıradaki vakit',
  remaining: 'kaldı',
  kerahat: (reason: string) => `Kerâhet vakti — ${reason}`,
  prayerStarted: (prayer: string) => `${prayer} vakti girdi`,
  prayerStartedBody: (prayer: string, time: string) =>
    `Saat ${time} itibarıyla ${prayer} vakti başladı.`,
  prayerModeBody: (prayer: string, time: string) =>
    `Namazdayım modu aktif. Bildirimler 15 dakika susturuldu.\n\n${prayer} - ${time}`,
} as const;

export const SETTINGS_MESSAGES = {
  title: 'Ayarlar',
  sectionLocation: 'Konum',
  sectionNotifications: 'Bildirimler',
  sectionAbout: 'Hakkında',
  locationActive: 'Vakitler bu konuma göre hesaplanıyor',
  refresh: 'Yenile',
  locationUpdated: 'Konum güncellendi',
  locationUpdatedBody: (label: string) => `Vakitler ${label} için yeniden hesaplandı.`,
  locationFailed: 'Konum alınamadı',
  notifications: 'Vakit bildirimleri',
  notificationsHint: 'Ezan öncesi veya tam vaktinde hatırlatma',
  leadQuestion: 'Ne kadar önce?',
  leadOptions: [
    {label: 'Tam vaktinde', value: 0},
    {label: '5 dk önce', value: 5},
    {label: '15 dk önce', value: 15},
    {label: '30 dk önce', value: 30},
  ],
  permissionNeeded: 'Bildirim izni gerekli',
  permissionNeededBody: 'Vakit bildirimleri için izin vermeniz gerekiyor.',
  panel: 'Bildirim panelinde vakitler',
  panelHint: 'Sıradaki vakit ve geri sayım, sessizce',
  prayerMode: 'Namazdayım modu',
  prayerModeHint: 'Vakit girdiğinde bildirimleri 15 dk susturur',
  version: 'Sürüm',
  method: 'Hesaplama yöntemi',
  methodValue: 'Diyanet',
} as const;

export const ONBOARDING_TEXT = {
  brand: 'KalkKıl',
  question: 'Nerede namaz kılıyorsunuz?',
  detecting: 'Konumunuz bulunuyor…',
  chooseMyself: 'İlçeyi kendim seçeceğim',
  change: 'Değiştir',
  notFound: 'Konum bulunamadı — ilçenizi arayarak seçin.',
  searchPlaceholder: 'İlçe ara (ör. Kadıköy)',
  notify: 'Vakitten önce bildir',
  start: 'Başla',
} as const;

export const ERROR_MESSAGES = {
  title: 'Beklenmeyen bir hata oluştu',
  body: 'Uygulamayı yeniden başlatmayı deneyebilir veya aşağıdaki düğmeyle tekrar deneyebilirsiniz.',
  unknown: 'Bilinmeyen hata',
  retry: 'Tekrar dene',
} as const;

export const NOTIFICATION_MESSAGES = {
  channel: 'KalkKıl Vakitleri',
  started: (prayer: string) => `${prayer} vakti girdi`,
  before: (prayer: string, minutes: number) => `${prayer} vaktine ${minutes} dk kaldı`,
} as const;

// ─── Hatırlatma hazırlığı (spec 004) ───

/** Sistem izin diyaloğundan önce gösterilen tek cümle (FR-001). */
export const PERMISSION_MESSAGES = {
  location:
    'Konum yalnızca en yakın ilçeyi bulmak için istenir ve cihazınızdan çıkmaz. İzin vermezseniz ilçeyi kendiniz seçersiniz.',
  notifications:
    'Vakit hatırlatmaları için bildirim izni istenir. Her şey cihazınızda kurulur; izin vermeseniz de vakitleri görürsünüz.',
} as const;

export type ReadinessMessageId = 'notifications' | 'channel' | 'exactAlarm' | 'battery' | 'maker';
export type MakerMessageFamily = 'xiaomi' | 'samsung' | 'huawei' | 'oppo' | 'vivo' | 'oneplus';

export const READINESS_MESSAGES = {
  title: 'Hatırlatmalar hazır mı?',
  settingsRow: 'Hatırlatmalar hazır mı?',
  close: 'Kapat',
  summaryReady: 'Hatırlatmalar zamanında gelecek.',
  summaryCheck: 'Hazır görünüyor; telefonunuzun ayarını bir kez kontrol edin.',
  summaryNotReady: (count: number) =>
    count === 1 ? '1 ayar hatırlatmaları engelleyebilir.' : `${count} ayar hatırlatmaları engelleyebilir.`,
  disabledTitle: 'Bildirimler kapalı',
  disabledBody: 'Vakit hatırlatmaları kapalı. Açarsanız hazır olup olmadığını burada görürsünüz.',
  disabledAction: 'Bildirimleri aç',
  items: {
    notifications: {
      title: 'Bildirim izni',
      reason: 'İzin olmadan hiçbir hatırlatma görünmez.',
    },
    channel: {
      title: 'Vakit bildirimleri kanalı',
      reason: 'Vakit bildirimleri telefon ayarlarında kapatılmış.',
    },
    exactAlarm: {
      title: 'Tam zamanlı alarm',
      reason: 'İzin olmadan hatırlatma birkaç dakika gecikebilir.',
    },
    battery: {
      title: 'Pil optimizasyonu',
      reason: 'Telefon uyurken hatırlatma geç gelebilir veya hiç gelmeyebilir.',
    },
    maker: {
      title: 'Telefonun arka plan ayarı',
      reason: 'Bu marka uygulamaları arka planda kapatabilir.',
    },
  } satisfies Record<ReadinessMessageId, {title: string; reason: string}>,
  state: {
    ready: 'hazır',
    notReady: 'hazır değil',
    check: 'kontrol edin',
    notApplicable: 'gerekmiyor',
  },
  fix: {
    requestNotifications: 'İzin ver',
    openNotificationSettings: 'Ayarları aç',
    openChannelSettings: 'Ayarları aç',
    openAlarmSettings: 'İzin ver',
    requestBatteryExemption: 'Kısıtlamayı kaldır',
    openMakerSettings: 'Ayarı aç',
  },
  makerDone: 'Yaptım',
  makerSteps: {
    xiaomi: [
      'Açılan ekranda KalkKıl için "Otomatik başlat"ı açın.',
      'Pil tasarrufunda KalkKıl\'ı "Kısıtlama yok" yapın.',
      'Son uygulamalarda KalkKıl\'ı aşağı çekip kilitleyin.',
    ],
    samsung: [
      'Pil ekranında "Arka plan kullanım sınırları"nı açın.',
      'KalkKıl "Uyuyan uygulamalar" listesindeyse çıkarın.',
      'İsterseniz "Hiç uyumayan uygulamalar"a ekleyin.',
    ],
    huawei: [
      'Uygulama başlatma ekranında KalkKıl\'ı bulun.',
      'Otomatik yönetimi kapatın; otomatik başlatma ve arka planda çalışmayı açın.',
    ],
    oppo: [
      'Açılan ekranda KalkKıl için otomatik başlatmayı açın.',
      'Pil ayarlarında KalkKıl\'ın arka planda çalışmasına izin verin.',
    ],
    vivo: [
      'Arka planda başlatma listesinde KalkKıl\'ı açın.',
      'Pil ayarlarında "Yüksek arka plan güç tüketimi"ne izin verin.',
    ],
    oneplus: [
      'Açılan listede KalkKıl\'ın başlatılmasına izin verin.',
      'Pil optimizasyonunda KalkKıl\'ı "Optimize etme" yapın.',
    ],
  } satisfies Record<MakerMessageFamily, string[]>,
  notice: 'Hatırlatmalar gelmeyebilir. Bakmak için dokunun.',
  noticeClose: 'Notu kapat',
  testTitle: 'Deneyin',
  testBody: 'Gerçek bir bildirim gönderip telefonunuzda nasıl göründüğüne bakın.',
  testNow: 'Şimdi',
  testLater: '1 dakika sonra',
  testPending: (time: string) =>
    `Test bildirimi kuruldu, saat ${time}. Ekranı kapatıp bekleyebilirsiniz.`,
  testMissed: (time: string) =>
    `Saat ${time} testi geldiyse hatırlatmalar hazır. Gelmediyse yukarıdaki maddelere bakın.`,
  testNeedsPermission: 'Önce bildirim izni verin.',
  testNotificationTitle: 'KalkKıl deneme',
  testNotificationBody: 'Bu bildirimi görüyorsanız hatırlatmalar size ulaşıyor.',
  testScheduledBody: 'Zamanlı deneme: vakit hatırlatmaları da böyle gelecek.',
  a11yItem: (title: string, state: string) => `${title}, ${state}`,
} as const;

// ─── Ekran okuyucu (spec 003, FR-011) ───

/** "1 saat 12 dakika", "12 dakika", "1 saat". */
function duration(hours: number, minutes: number): string {
  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} saat`);
  }
  if (minutes > 0 || hours === 0) {
    parts.push(`${minutes} dakika`);
  }
  return parts.join(' ');
}

export type PrayerRowState = 'passed' | 'next' | 'later';

export const A11Y_MESSAGES = {
  prayerRow: (name: string, time: string, state: PrayerRowState) =>
    `${name}, ${time.replace(':', '.')}${
      state === 'next' ? ', sıradaki vakit' : state === 'passed' ? ', geçti' : ''
    }`,
  countdown: (name: string, hours: number, minutes: number) =>
    `${name} vaktine ${duration(hours, minutes)} kaldı`,
  /** turn: sağa pozitif, sola negatif derece; null ya da 0 ise yön söylenmez. */
  qiblaReading: (bearing: number, turn: number | null) => {
    const head = `Kıble ${Math.round(bearing)} derece.`;
    if (turn === null || Math.round(turn) === 0) {
      return head;
    }
    const side = turn > 0 ? 'Sağa' : 'Sola';
    return `${head} ${side} ${Math.abs(Math.round(turn))} derece dön.`;
  },
  tab: (name: string, selected: boolean) => `${name} sekmesi${selected ? ', seçili' : ''}`,
} as const;
