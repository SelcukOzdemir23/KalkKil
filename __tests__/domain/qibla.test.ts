import {describe, expect, it} from '@jest/globals';

import {
  bearingToCardinalName,
  calculateQiblaBearing,
  compassReliability,
  smoothCompass,
  tiltCompensatedAzimuth,
  trueHeading,
  Vec3,
} from '../../src/domain/qibla';

describe('calculateQiblaBearing', () => {
  it('İstanbul için güneydoğuya bakar', () => {
    // İstanbul'dan Kâbe yaklaşık 152° (güneydoğu).
    const bearing = calculateQiblaBearing(41.0082, 28.9784);
    expect(bearing).toBeGreaterThan(145);
    expect(bearing).toBeLessThan(160);
  });

  it('Londra için daha doğuya bakar', () => {
    const london = calculateQiblaBearing(51.5074, -0.1278);
    expect(london).toBeGreaterThan(115);
    expect(london).toBeLessThan(125);
  });

  it('her zaman 0-360 aralığında döner', () => {
    for (const [lat, lng] of [
      [0, 0],
      [-33.9, 151.2],
      [64.1, -21.9],
      [-54.8, -68.3],
    ]) {
      const bearing = calculateQiblaBearing(lat, lng);
      expect(bearing).toBeGreaterThanOrEqual(0);
      expect(bearing).toBeLessThan(360);
    }
  });
});

describe('bearingToCardinalName', () => {
  it('sekiz yönü de adlandırır', () => {
    expect(bearingToCardinalName(0)).toBe('Kuzey');
    expect(bearingToCardinalName(45)).toBe('Kuzeydoğu');
    expect(bearingToCardinalName(90)).toBe('Doğu');
    expect(bearingToCardinalName(152)).toBe('Güneydoğu');
    expect(bearingToCardinalName(180)).toBe('Güney');
    expect(bearingToCardinalName(225)).toBe('Güneybatı');
    expect(bearingToCardinalName(270)).toBe('Batı');
    expect(bearingToCardinalName(315)).toBe('Kuzeybatı');
  });

  it('360° kuzeye döner (taşma yok)', () => {
    expect(bearingToCardinalName(359)).toBe('Kuzey');
  });
});

describe('smoothCompass', () => {
  it('360° sınırını kısa yoldan geçer', () => {
    // 359° → 1° geçişi geriye sarmamalı: yarım adım 0°'ye (kuzeye) düşer.
    expect(smoothCompass(1, 359, 0.5)).toBe(0);
  });
});

// ─── Pusula: benzetilmiş sensör verisi ───
//
// Dünya ekseni: x doğu, y kuzey, z yukarı. Türkiye'de manyetik alan ≈ 26 µT
// yatay (kuzeye), 40 µT düşey (aşağı). Telefon ekseni Android'deki gibi:
// x sağ, y üst kenar, z ekrandan dışarı. İvmeölçer durgunken "yukarı"yı
// +9.81 olarak okur.

const G = 9.81;
const WORLD_UP: Vec3 = [0, 0, G];
const WORLD_FIELD: Vec3 = [0, 26, -40];
const rad = (d: number) => (d * Math.PI) / 180;

type Mat = number[][];
const mul = (a: Mat, b: Mat): Mat =>
  a.map(row => b[0].map((_, j) => row.reduce((s, v, k) => s + v * b[k][j], 0)));
const rotZ = (t: number): Mat => [
  [Math.cos(t), -Math.sin(t), 0],
  [Math.sin(t), Math.cos(t), 0],
  [0, 0, 1],
];
const rotX = (t: number): Mat => [
  [1, 0, 0],
  [0, Math.cos(t), -Math.sin(t)],
  [0, Math.sin(t), Math.cos(t)],
];
const rotY = (t: number): Mat => [
  [Math.cos(t), 0, Math.sin(t)],
  [0, 1, 0],
  [-Math.sin(t), 0, Math.cos(t)],
];
/** Dünya vektörünü telefon eksenine çevirir: Rᵀ·v. */
const toDevice = (r: Mat, v: Vec3): Vec3 =>
  [0, 1, 2].map(i => r[0][i] * v[0] + r[1][i] * v[1] + r[2][i] * v[2]) as Vec3;

/** Üst kenarı `heading` yönüne bakan, `pitch` ve `roll` kadar eğik telefon. */
function simulate(heading: number, pitch = 0, roll = 0) {
  const r = mul(mul(rotZ(rad(-heading)), rotX(rad(pitch))), rotY(rad(roll)));
  return {gravity: toDevice(r, WORLD_UP), magnetic: toDevice(r, WORLD_FIELD)};
}

const angleDiff = (a: number, b: number) => {
  const d = Math.abs(((a - b) % 360) + 360) % 360;
  return Math.min(d, 360 - d);
};

describe('tiltCompensatedAzimuth', () => {
  it('düz telefonda üst kenar kuzeye bakınca 0° verir (eksen hatası yok)', () => {
    const {gravity, magnetic} = simulate(0);
    expect(angleDiff(tiltCompensatedAzimuth(gravity, magnetic)!, 0)).toBeLessThan(0.01);
  });

  it('her 45° adımda ve 30°a kadar eğimde 2° içinde kalır (SC-004)', () => {
    for (let heading = 0; heading < 360; heading += 45) {
      for (const tilt of [0, 15, 30]) {
        for (const [pitch, roll] of [
          [tilt, 0],
          [-tilt, 0],
          [0, tilt],
          [0, -tilt],
          [tilt, tilt],
        ]) {
          const {gravity, magnetic} = simulate(heading, pitch, roll);
          const azimuth = tiltCompensatedAzimuth(gravity, magnetic);
          expect(azimuth).not.toBeNull();
          expect(angleDiff(azimuth!, heading)).toBeLessThan(2);
        }
      }
    }
  });

  it('yatay ekranda ekranın üst kenarını izler', () => {
    // ROTATION_90: ekranın üstü telefonun −x ekseni → yön 90° geride.
    const {gravity, magnetic} = simulate(100);
    expect(angleDiff(tiltCompensatedAzimuth(gravity, magnetic, 1)!, 10)).toBeLessThan(0.5);
    expect(angleDiff(tiltCompensatedAzimuth(gravity, magnetic, 2)!, 280)).toBeLessThan(0.5);
    expect(angleDiff(tiltCompensatedAzimuth(gravity, magnetic, 3)!, 190)).toBeLessThan(0.5);
  });

  it('dik tutulan telefonda yön vermez', () => {
    const {gravity, magnetic} = simulate(0, 90);
    expect(tiltCompensatedAzimuth(gravity, magnetic)).toBeNull();
  });
});

describe('trueHeading', () => {
  it('doğu sapmasını ekler ve 0–360 içinde tutar', () => {
    expect(trueHeading(100, 5.5)).toBeCloseTo(105.5, 6);
    expect(trueHeading(357, 5.5)).toBeCloseTo(2.5, 6);
    expect(trueHeading(2, -5)).toBeCloseTo(357, 6);
  });
});

describe('compassReliability', () => {
  const flat = simulate(0);

  it('normal alan ve iyi doğrulukta güvenilir', () => {
    expect(compassReliability(3, flat.magnetic, flat.gravity)).toBe('reliable');
    expect(compassReliability(2, flat.magnetic, flat.gravity)).toBe('reliable');
  });

  it('düşük doğrulukta güvenilmez', () => {
    expect(compassReliability(0, flat.magnetic, flat.gravity)).toBe('unreliable');
    expect(compassReliability(1, flat.magnetic, flat.gravity)).toBe('unreliable');
  });

  it('bozulmuş alanda güvenilmez (10 µT, 100 µT)', () => {
    expect(compassReliability(3, [0, 10, 0], flat.gravity)).toBe('unreliable');
    expect(compassReliability(3, [0, 60, -80], flat.gravity)).toBe('unreliable');
  });

  it('70° eğik telefonda daha düz tutmayı ister', () => {
    const steep = simulate(0, 70);
    expect(compassReliability(3, steep.magnetic, steep.gravity)).toBe('tooSteep');
  });
});
