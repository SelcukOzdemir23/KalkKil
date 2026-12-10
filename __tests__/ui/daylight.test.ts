import {describe, expect, it} from '@jest/globals';

import {PRAYER_KEYS, type PrayerEntry} from '../../src/domain/prayer/types';
import {daylightLayout} from '../../src/features/prayer-times/daylight';

const HOURS = [5.5, 7, 13, 16.5, 19, 20.5];
const at = (h: number) => new Date(2026, 5, 10, Math.floor(h), Math.round((h % 1) * 60));
const entries: PrayerEntry[] = PRAYER_KEYS.map((key, i) => ({
  key,
  time: at(HOURS[i]),
  isPassed: false,
}));
const ROW = 48;

describe('daylightLayout', () => {
  it('places six evenly spaced rows', () => {
    const l = daylightLayout(entries, at(12), ROW);
    expect(l.rowCenters).toEqual([24, 72, 120, 168, 216, 264]);
    expect(l.height).toBe(288);
  });

  it('covers the band without gaps: night, twilight, day, dusk, night', () => {
    const l = daylightLayout(entries, at(12), ROW);
    expect(l.segments.map(s => s.tone)).toEqual([
      'night', 'twilight', 'day', 'day', 'day', 'twilight', 'twilight', 'night',
    ]);
    let y = 0;
    for (const s of l.segments) {
      expect(s.top).toBe(y);
      y += s.height;
    }
    expect(y).toBe(l.height);
  });

  it('puts now between the rows it falls between', () => {
    // 10:00 is halfway between Güneş (07:00) and Öğle (13:00).
    expect(daylightLayout(entries, at(10), ROW).nowY).toBe(96);
    expect(daylightLayout(entries, at(13), ROW).nowY).toBe(120);
  });

  it('keeps now inside the band before İmsak and after Yatsı', () => {
    expect(daylightLayout(entries, at(0), ROW).nowY).toBe(0);
    const late = daylightLayout(entries, at(23.99), ROW).nowY;
    expect(late).toBeGreaterThan(264);
    expect(late).toBeLessThanOrEqual(288);
    // Yarının vakitleri gösterilirken bugünün akşamı: şeridin tepesinde.
    expect(daylightLayout(entries, new Date(2026, 5, 9, 22), ROW).nowY).toBe(0);
  });
});
