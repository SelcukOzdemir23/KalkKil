import {describe, expect, it} from '@jest/globals';

import {DISTRICT_BOUNDARIES} from '../../src/data/boundaries';
import {DISTRICTS} from '../../src/data/districts';
import {locateDistrict} from '../../src/domain/district-locate';
import {decodeRing, distanceToRingsMeters, pointInRings} from '../../src/domain/geo';
import {KNOWN_PLACES} from '../fixtures/known-places';

const keyOf = (d: {province: string; name: string}) => `${d.province}/${d.name}`;

describe('locateDistrict — bilinen yerler (SC-001, SC-002)', () => {
  it('Üsküdar → ÜSKÜDAR, emin', () => {
    const s = locateDistrict({latitude: 41.0255, longitude: 29.028}, 20, 'precise');
    expect(s).not.toBeNull();
    expect(keyOf(s!.district)).toBe('İSTANBUL/ÜSKÜDAR');
    expect(s!.certain).toBe(true);
    expect(s!.candidates).toEqual([]);
  });

  it('bilinen yerlerin ≥ %98\'inde ilk aday doğru, %100\'ünde adaylar arasında', () => {
    let firstCorrect = 0;
    const misses: string[] = [];
    for (const place of KNOWN_PLACES) {
      const s = locateDistrict(place, 20, 'precise')!;
      const expected = keyOf(place);
      const offered = s.certain ? [s.district] : s.candidates;
      if (keyOf(s.district) === expected) {
        firstCorrect++;
      } else {
        misses.push(`${place.label}: ${keyOf(s.district)}`);
      }
      expect(offered.map(keyOf)).toContain(expected);
    }
    expect(misses).toEqual([]);
    expect(firstCorrect / KNOWN_PLACES.length).toBeGreaterThanOrEqual(0.98);
  });

  it('her ilçenin OSM merkezi kendi ilçesine düşer (81 il, ~970 nokta)', () => {
    const wrong: string[] = [];
    for (const b of DISTRICT_BOUNDARIES) {
      const s = locateDistrict({latitude: b.c[0], longitude: b.c[1]}, 20, 'precise')!;
      const offered = [s.district, ...s.candidates].map(keyOf);
      if (!offered.includes(b.k)) {
        wrong.push(`${b.k} → ${keyOf(s.district)}`);
      }
    }
    expect(wrong).toEqual([]);
    const provinces = new Set(DISTRICT_BOUNDARIES.map(b => b.k.split('/')[0]));
    expect(provinces.size).toBe(81);
  });
});

describe('locateDistrict — sınır noktaları', () => {
  /**
   * Komşu iki ilçenin ortak kenarından 300 m içeride noktalar üretir.
   * Gerçek doğruluk sınır verisinden geliyor; burada sınanan, aramanın
   * sınıra yakın noktada doğru ilçeyi ve belirsizliği vermesi.
   */
  function borderPoints(count: number) {
    const points: Array<{lat: number; lon: number; inside: string; other: string}> = [];
    const step = Math.max(1, Math.floor(DISTRICT_BOUNDARIES.length / (count * 3)));
    for (let i = 0; i < DISTRICT_BOUNDARIES.length && points.length < count; i += step) {
      const b = DISTRICT_BOUNDARIES[i];
      const ring = decodeRing(b.r[0]);
      const mid = Math.floor(ring.length / 2);
      const [lat1, lon1] = ring[mid];
      const [lat2, lon2] = ring[mid + 1] ?? ring[0];
      const scale = Math.cos((lat1 * Math.PI) / 180);
      const dx = (lon2 - lon1) * scale;
      const dy = lat2 - lat1;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len === 0) {
        continue;
      }
      const offset = 300 / 111320;
      const mLat = (lat1 + lat2) / 2;
      const mLon = (lon1 + lon2) / 2;
      // Kenara dik iki yön: biri içeride biri dışarıda.
      const a = {lat: mLat + (-dx / len) * offset, lon: mLon + (dy / len) * offset / scale};
      const c = {lat: mLat - (-dx / len) * offset, lon: mLon - (dy / len) * offset / scale};
      const rings = b.r.map(decodeRing);
      const [inner, outer] = pointInRings(a.lat, a.lon, rings) ? [a, c] : [c, a];
      // Kıvrımlı sınırlarda kenarın ortasından 300 m içeri giden nokta başka bir
      // kenara daha yakın olabilir; yalnızca gerçekten ~300 m içeride olanlar alınır.
      if (
        !pointInRings(inner.lat, inner.lon, rings) ||
        distanceToRingsMeters(inner.lat, inner.lon, rings) < 250
      ) {
        continue;
      }
      const neighbour = DISTRICT_BOUNDARIES.find(
        o => o.k !== b.k && pointInRings(outer.lat, outer.lon, o.r.map(decodeRing)),
      );
      if (!neighbour) {
        continue; // kıyı ya da ülke sınırı
      }
      points.push({lat: inner.lat, lon: inner.lon, inside: b.k, other: neighbour.k});
    }
    return points;
  }

  const points = borderPoints(20);

  it('en az 20 sınır noktası üretilir', () => {
    expect(points.length).toBeGreaterThanOrEqual(20);
  });

  it('500 m hata payıyla emin değildir ve iki ilçeyi de sunar', () => {
    for (const p of points) {
      const s = locateDistrict({latitude: p.lat, longitude: p.lon}, 500, 'precise')!;
      expect(keyOf(s.district)).toBe(p.inside);
      expect(s.certain).toBe(false);
      expect(s.reason).toBe('border');
      expect(s.candidates.map(keyOf)).toEqual(expect.arrayContaining([p.inside, p.other]));
    }
  });

  it('20 m hata payıyla 300 m içeride emindir', () => {
    for (const p of points) {
      const s = locateDistrict({latitude: p.lat, longitude: p.lon}, 20, 'precise')!;
      expect(keyOf(s.district)).toBe(p.inside);
      expect(s.certain).toBe(true);
    }
  });
});

describe('locateDistrict — belirsizlik', () => {
  it('yaklaşık izinle emin değildir', () => {
    const s = locateDistrict({latitude: 41.0255, longitude: 29.028}, 2000, 'approximate')!;
    expect(s.certain).toBe(false);
    expect(s.reason).toBe('approximate-permission');
    expect(keyOf(s.candidates[0])).toBe(keyOf(s.district));
    expect(s.candidates.length).toBeGreaterThan(1);
    expect(s.candidates.length).toBeLessThanOrEqual(5);
  });

  it('Boğaz\'ın ortasında en yakın kara ilçesini önerir, emin değildir', () => {
    const s = locateDistrict({latitude: 41.045, longitude: 29.035}, 20, 'precise')!;
    expect(s.certain).toBe(false);
    expect(s.reason).toBe('outside');
    expect(s.district.province).toBe('İSTANBUL');
  });

  it('yurt dışında (Selanik) en yakın ilçe, emin değil', () => {
    const s = locateDistrict({latitude: 40.6401, longitude: 22.9444}, 20, 'precise')!;
    expect(s.certain).toBe(false);
    expect(s.reason).toBe('outside');
    expect(s.candidates.length).toBeGreaterThanOrEqual(1);
  });

  it('hata payı bilinmiyorsa 1 km sayılır', () => {
    const s = locateDistrict({latitude: 41.0255, longitude: 29.028}, null, 'precise')!;
    expect(keyOf(s.district)).toBe('İSTANBUL/ÜSKÜDAR');
  });

  it('her önerilen ilçe listede vardır', () => {
    const keys = new Set(DISTRICTS.map(keyOf));
    for (const b of DISTRICT_BOUNDARIES) {
      expect(keys.has(b.k)).toBe(true);
    }
  });
});
