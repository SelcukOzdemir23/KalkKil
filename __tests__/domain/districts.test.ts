import {describe, expect, it} from '@jest/globals';

import {DISTRICTS, searchDistricts} from '../../src/data/districts';
import {locateDistrict} from '../../src/domain/district-locate';
import {calculateDailyTimes, PrayerKey} from '../../src/domain/prayer';

/**
 * Gönderilen ilçe verisinin Diyanet ile uyumu.
 *
 * Koordinatlar tools/build-districts.mjs ile Diyanet'in kendi yayınladığı
 * saatlerden çözüldü; bu test o çözümün bozulmadığını doğrular. Hesap
 * parametrelerine dokunan her değişiklik burada patlar.
 */
const TOLERANCE_MINUTES = 2;

interface Fixture {
  province: string;
  name: string;
  latitude: number;
  longitude: number;
  days: Record<string, Record<PrayerKey, string>>;
}

const FIXTURES: Fixture[] = [
  {
    province: 'İSTANBUL',
    name: 'KÜÇÜKÇEKMECE',
    latitude: 40.63,
    longitude: 28.8159,
    days: {
      '2026-11-17': {'fajr':'06:19', 'sunrise':'07:47', 'dhuhr':'12:55', 'asr':'15:29', 'maghrib':'17:52', 'isha':'19:15'},
    },
  },
  {
    province: 'İSTANBUL',
    name: 'KÜÇÜKÇEKMECE',
    latitude: 40.63,
    longitude: 28.8159,
    days: {
      '2026-11-28': {'fajr':'06:29', 'sunrise':'08:00', 'dhuhr':'12:58', 'asr':'15:24', 'maghrib':'17:46', 'isha':'19:10'},
    },
  },
  {
    province: 'ANKARA',
    name: 'GÜDÜL',
    latitude: 40.09,
    longitude: 32.2378,
    days: {
      '2026-11-17': {'fajr':'06:04', 'sunrise':'07:32', 'dhuhr':'12:41', 'asr':'15:17', 'maghrib':'17:40', 'isha':'19:02'},
    },
  },
  {
    province: 'ANKARA',
    name: 'GÜDÜL',
    latitude: 40.09,
    longitude: 32.2378,
    days: {
      '2026-11-28': {'fajr':'06:15', 'sunrise':'07:44', 'dhuhr':'12:44', 'asr':'15:12', 'maghrib':'17:34', 'isha':'18:58'},
    },
  },
  {
    province: 'İZMİR',
    name: 'KINIK',
    latitude: 38.9,
    longitude: 27.4097,
    days: {
      '2026-11-17': {'fajr':'06:23', 'sunrise':'07:48', 'dhuhr':'13:00', 'asr':'15:39', 'maghrib':'18:02', 'isha':'19:23'},
    },
  },
  {
    province: 'İZMİR',
    name: 'KINIK',
    latitude: 38.9,
    longitude: 27.4097,
    days: {
      '2026-11-28': {'fajr':'06:33', 'sunrise':'08:00', 'dhuhr':'13:03', 'asr':'15:34', 'maghrib':'17:56', 'isha':'19:18'},
    },
  },
  {
    province: 'ANTALYA',
    name: 'GÜNDOĞMUŞ',
    latitude: 36.74,
    longitude: 32.0078,
    days: {
      '2026-11-17': {'fajr':'06:02', 'sunrise':'07:25', 'dhuhr':'12:42', 'asr':'15:26', 'maghrib':'17:49', 'isha':'19:07'},
    },
  },
  {
    province: 'ANTALYA',
    name: 'GÜNDOĞMUŞ',
    latitude: 36.74,
    longitude: 32.0078,
    days: {
      '2026-11-28': {'fajr':'06:12', 'sunrise':'07:36', 'dhuhr':'12:45', 'asr':'15:22', 'maghrib':'17:44', 'isha':'19:03'},
    },
  },
  {
    province: 'KARS',
    name: 'KAĞIZMAN',
    latitude: 40.01,
    longitude: 43.1362,
    days: {
      '2026-11-17': {'fajr':'05:21', 'sunrise':'06:48', 'dhuhr':'11:57', 'asr':'14:33', 'maghrib':'16:57', 'isha':'18:19'},
    },
  },
  {
    province: 'KARS',
    name: 'KAĞIZMAN',
    latitude: 40.01,
    longitude: 43.1362,
    days: {
      '2026-11-28': {'fajr':'05:31', 'sunrise':'07:00', 'dhuhr':'12:00', 'asr':'14:29', 'maghrib':'16:51', 'isha':'18:14'},
    },
  },
  {
    province: 'TRABZON',
    name: 'HAYRAT',
    latitude: 40.7,
    longitude: 40.3862,
    days: {
      '2026-11-17': {'fajr':'05:32', 'sunrise':'07:01', 'dhuhr':'12:08', 'asr':'14:43', 'maghrib':'17:06', 'isha':'18:29'},
    },
  },
  {
    province: 'TRABZON',
    name: 'HAYRAT',
    latitude: 40.7,
    longitude: 40.3862,
    days: {
      '2026-11-28': {'fajr':'05:43', 'sunrise':'07:13', 'dhuhr':'12:11', 'asr':'14:38', 'maghrib':'17:00', 'isha':'18:24'},
    },
  },
  {
    province: 'HAKKARİ',
    name: 'ŞEMDİNLİ',
    latitude: 37.06,
    longitude: 44.605,
    days: {
      '2026-11-17': {'fajr':'05:12', 'sunrise':'06:36', 'dhuhr':'11:52', 'asr':'14:34', 'maghrib':'16:58', 'isha':'18:16'},
    },
  },
  {
    province: 'HAKKARİ',
    name: 'ŞEMDİNLİ',
    latitude: 37.06,
    longitude: 44.605,
    days: {
      '2026-11-28': {'fajr':'05:22', 'sunrise':'06:47', 'dhuhr':'11:54', 'asr':'14:30', 'maghrib':'16:52', 'isha':'18:12'},
    },
  },
  {
    province: 'EDİRNE',
    name: 'LALAPAŞA',
    latitude: 41.7,
    longitude: 26.73,
    days: {
      '2026-11-17': {'fajr':'06:28', 'sunrise':'07:58', 'dhuhr':'13:03', 'asr':'15:35', 'maghrib':'17:58', 'isha':'19:23'},
    },
  },
  {
    province: 'EDİRNE',
    name: 'LALAPAŞA',
    latitude: 41.7,
    longitude: 26.73,
    days: {
      '2026-11-28': {'fajr':'06:39', 'sunrise':'08:10', 'dhuhr':'13:06', 'asr':'15:29', 'maghrib':'17:51', 'isha':'19:18'},
    },
  },
];

const minutesOfDay = (date: Date) => date.getHours() * 60 + date.getMinutes();
const parseMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

describe('ilçe verisi', () => {
  it('yüzlerce ilçe var ve hepsi Türkiye sınırında', () => {
    expect(DISTRICTS.length).toBeGreaterThan(800);
    for (const district of DISTRICTS) {
      expect(district.latitude).toBeGreaterThan(35);
      expect(district.latitude).toBeLessThan(43);
      expect(district.longitude).toBeGreaterThan(25);
      expect(district.longitude).toBeLessThan(45);
    }
  });

  it('büyük/küçük harf ve Türkçe karakter duyarsız arar', () => {
    const withDiacritics = searchDistricts('Kadıköy');
    const withoutDiacritics = searchDistricts('kadikoy');
    expect(withDiacritics.length).toBeGreaterThan(0);
    expect(withoutDiacritics.map(d => d.name)).toEqual(
      withDiacritics.map(d => d.name),
    );
  });

  it('il adıyla da arar', () => {
    expect(searchDistricts('istanbul').length).toBeGreaterThan(0);
  });

  const locate = (latitude: number, longitude: number) =>
    locateDistrict({latitude, longitude}, 20, 'precise')?.district;

  it('konumdan ilçeyi bulur', () => {
    expect(locate(41.0, 29.0)?.province).toBe('İSTANBUL');
  });

  /**
   * GPS önerisi, gerçek cihaz noktalarında doğru ili vermeli.
   *
   * 002 öncesi öneri en yakın Diyanet referans noktasıydı ve 0.24° kayma
   * düzeltmesine rağmen 12 noktanın 10'unu bulabiliyordu. Artık OSM ilçe
   * sınırlarıyla aranıyor (src/domain/district-locate.ts).
   */
  const GPS_POINTS: Array<[string, number, number]> = [
    ['İSTANBUL', 41.0186, 28.9395], // Fatih, tarihi yarımada
    ['İSTANBUL', 40.9903, 29.0303], // Kadıköy
    ['İSTANBUL', 41.0422, 29.0094], // Beşiktaş
    ['İSTANBUL', 41.0265, 29.015], // Üsküdar
    ['ANKARA', 39.9208, 32.8541], // Çankaya
    ['GAZİANTEP', 37.05, 37.32], // Şahinbey
    ['BURSA', 40.212, 28.94], // Nilüfer
    ['KAYSERİ', 38.73, 35.49], // Melikgazi
    ['ADANA', 36.99, 35.32], // Seyhan
    ['TRABZON', 41.002, 39.716], // Merkez
    ['ERZURUM', 39.905, 41.27], // Yakutiye
  ];

  for (const [province, latitude, longitude] of GPS_POINTS) {
    it('GPS ' + province + ' (' + latitude + ', ' + longitude + ') doğru ili verir', () => {
      expect(locate(latitude, longitude)?.province).toBe(province);
    });
  }
});

describe('Diyanet uyumu (gönderilen koordinatlarla)', () => {
  for (const fixture of FIXTURES) {
    it(fixture.province + ' / ' + fixture.name, () => {
      for (const [dateKey, expected] of Object.entries(fixture.days)) {
        const [year, month, day] = dateKey.split('-').map(Number);
        const times = calculateDailyTimes(
          fixture.latitude,
          fixture.longitude,
          new Date(year, month - 1, day),
        );

        for (const key of Object.keys(expected) as PrayerKey[]) {
          const diff = Math.abs(
            minutesOfDay(times[key]) - parseMinutes(expected[key]),
          );
          expect(
            diff <= TOLERANCE_MINUTES
              ? 'uyumlu'
              : fixture.name + ' ' + key + ' ' + diff + ' dk sapma',
          ).toBe('uyumlu');
        }
      }
    });
  }
});

describe('Hesaplanan ilçeler (spec 002, SC-003a)', () => {
  // Geç yükleme: sınır dosyası büyük, yalnızca bu blokta gerekiyor.
  const {DISTRICT_BOUNDARIES} = require('../../src/data/boundaries') as typeof import('../../src/data/boundaries');
  const {decodeRing, pointInRings} = require('../../src/domain/geo') as typeof import('../../src/domain/geo');
  const {PUBLISHED_COORDINATES} = require('../fixtures/published-coordinates') as typeof import('../fixtures/published-coordinates');

  const byKey = new Map(DISTRICTS.map(d => [`${d.province}/${d.name}`, d]));

  it('source: osm ⇔ approximate', () => {
    for (const d of DISTRICTS) {
      expect(d.source === 'osm').toBe(Boolean(d.approximate));
    }
    expect(DISTRICTS.filter(d => d.approximate)).toHaveLength(208);
  });

  it('il merkezi olmayan her hesaplanan ilçe ilinden farklı koordinatta', () => {
    // "MERKEZ" kaydı, il adıyla yayımlanan kaydın kopyasıdır (aynı ilçe) ve
    // bilerek onun koordinatını alır (tools/build-boundaries.mjs DUPLICATES).
    const same: string[] = [];
    for (const d of DISTRICTS) {
      if (!d.approximate || d.name === d.province || d.name === 'MERKEZ') {
        continue;
      }
      const centre = byKey.get(`${d.province}/${d.province}`)!;
      if (d.latitude === centre.latitude && d.longitude === centre.longitude) {
        same.push(`${d.province}/${d.name}`);
      }
    }
    expect(same).toEqual([]);
  });

  it('yayımlanan ilçelerin koordinatları 002 öncesiyle aynı (FR-006)', () => {
    expect(DISTRICTS.filter(d => !d.approximate)).toHaveLength(PUBLISHED_COORDINATES.length);
    for (const [province, name, latitude, longitude] of PUBLISHED_COORDINATES) {
      const d = byKey.get(`${province}/${name}`);
      expect(d).toBeDefined();
      expect([d!.latitude, d!.longitude]).toEqual([latitude, longitude]);
    }
  });

  it.each([
    'İSTANBUL/KADIKÖY',
    'İSTANBUL/ÜSKÜDAR',
    'İSTANBUL/BEŞİKTAŞ',
    'İSTANBUL/FATİH',
    'İSTANBUL/ŞİŞLİ',
    'ADANA/SEYHAN',
    'ADANA/YÜREĞİR',
    'ADANA/ÇUKUROVA',
    'İZMİR/KONAK',
    'ANKARA/ÇANKAYA',
  ])('%s: OSM merkezi kendi sınırının içinde ve kayıt hesaplanan', key => {
    expect(byKey.get(key)?.approximate).toBe(true);
    const boundary = DISTRICT_BOUNDARIES.find(b => b.k === key);
    expect(boundary).toBeDefined();
    const rings = boundary!.r.map(decodeRing);
    expect(pointInRings(boundary!.c[0], boundary!.c[1], rings)).toBe(true);
  });
});
