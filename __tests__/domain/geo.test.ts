import {describe, expect, it} from '@jest/globals';

import {
  decodeRing,
  distanceToRingsMeters,
  pointInRings,
  Ring,
} from '../../src/domain/geo';

const square = (lat: number, lon: number, size: number): Ring => [
  [lat, lon],
  [lat, lon + size],
  [lat + size, lon + size],
  [lat + size, lon],
  [lat, lon],
];

describe('decodeRing', () => {
  it('decodes polyline at 1e-4 precision', () => {
    // Google'ın örnek dizisi; 1e-5 yerine 1e-4 ile okununca değerler 10 kat büyür.
    const ring = decodeRing('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
    expect(ring).toHaveLength(3);
    expect(ring[0][0]).toBeCloseTo(385, 6);
    expect(ring[0][1]).toBeCloseTo(-1202, 6);
    expect(ring[1][0]).toBeCloseTo(407, 6);
    expect(ring[1][1]).toBeCloseTo(-1209.5, 6);
    expect(ring[2][0]).toBeCloseTo(432.52, 6);
    expect(ring[2][1]).toBeCloseTo(-1264.53, 6);
  });
});

describe('pointInRings', () => {
  const outer = square(40, 29, 1);
  const hole = square(40.4, 29.4, 0.2);
  const island = square(42, 29, 0.5);

  it('finds points inside a simple ring', () => {
    expect(pointInRings(40.5, 29.1, [outer])).toBe(true);
    expect(pointInRings(41.5, 29.5, [outer])).toBe(false);
  });

  it('excludes holes (even-odd)', () => {
    expect(pointInRings(40.5, 29.5, [outer, hole])).toBe(false);
    expect(pointInRings(40.1, 29.1, [outer, hole])).toBe(true);
  });

  it('handles multipolygons', () => {
    expect(pointInRings(42.2, 29.2, [outer, island])).toBe(true);
    expect(pointInRings(41.7, 29.2, [outer, island])).toBe(false);
  });
});

describe('distanceToRingsMeters', () => {
  const outer = square(40, 29, 1);

  it('measures to the nearest edge', () => {
    // 0.001° enlem ≈ 111 m
    expect(distanceToRingsMeters(40.001, 29.5, [outer])).toBeGreaterThan(105);
    expect(distanceToRingsMeters(40.001, 29.5, [outer])).toBeLessThan(118);
  });

  it('works from outside too', () => {
    const d = distanceToRingsMeters(39.99, 29.5, [outer]);
    expect(d).toBeGreaterThan(1050);
    expect(d).toBeLessThan(1180);
  });

  it('scales longitude by latitude', () => {
    // 0.01° boylam 40° enlemde ≈ 852 m
    const d = distanceToRingsMeters(40.5, 28.99, [outer]);
    expect(d).toBeGreaterThan(820);
    expect(d).toBeLessThan(880);
  });
});
