import type {PrayerEntry, PrayerKey} from '../../domain/prayer/types';

/**
 * Gün ışığı şeridi (spec 006) için saf yerleşim hesabı.
 *
 * Altı vakit satırı eşit aralıklı durur; okunurluk orantılı eksenden önemli.
 * Satırların solundaki ince bant gökyüzünün o saatteki hâlini gösterir:
 * imsak–güneş alacakaranlık, güneş–ikindi gündüz, ikindi–akşam gündüzden
 * alacakaranlığa, akşam–yatsı alacakaranlık, iki uçta gece. "Şimdi" iki
 * satır arasında zamana göre yerleştirilir.
 *
 * Kerahat aralıkları şeritte gösterilmez: çoğu birkaç dakika, eşit aralıklı
 * satırlarda birkaç dp'lik kırıntıya dönüşüyordu. Etkin kerahat ana ekranda
 * şeridin altında yazıyla duruyor.
 */

export type SkyTone = 'night' | 'twilight' | 'day';

export interface BandSegment {
  top: number;
  height: number;
  tone: SkyTone;
}

export interface DaylightLayout {
  /** Her satırın dikey merkezi. */
  rowCenters: number[];
  height: number;
  segments: BandSegment[];
  /** "Şimdi" işaretinin merkezi; gün dışındaysa uca yapışır. */
  nowY: number;
}

/** Bir vakitten bir sonrakine kadar gökyüzü. `null`: yarısı gündüz, yarısı alacakaranlık. */
const SKY_AFTER: Record<PrayerKey, SkyTone | null> = {
  fajr: 'twilight',
  sunrise: 'day',
  dhuhr: 'day',
  asr: null,
  maghrib: 'twilight',
  isha: 'night',
};

const DAY_MS = 86_400_000;

export function daylightLayout(
  entries: PrayerEntry[],
  now: Date,
  row: number,
): DaylightLayout {
  const height = entries.length * row;
  const rowCenters = entries.map((_, i) => i * row + row / 2);
  if (entries.length === 0) {
    return {rowCenters, height, segments: [], nowY: 0};
  }

  const segments: BandSegment[] = [{top: 0, height: rowCenters[0], tone: 'night'}];
  for (let i = 0; i < entries.length - 1; i++) {
    const top = rowCenters[i];
    const tone = SKY_AFTER[entries[i].key];
    if (tone === null) {
      segments.push({top, height: row / 2, tone: 'day'});
      segments.push({top: top + row / 2, height: row / 2, tone: 'twilight'});
    } else {
      segments.push({top, height: row, tone});
    }
  }
  const lastCenter = rowCenters[rowCenters.length - 1];
  segments.push({top: lastCenter, height: height - lastCenter, tone: 'night'});

  return {rowCenters, height, segments, nowY: timeToY(entries, rowCenters, height, now)};
}

/**
 * Zamanı şerit üzerindeki konuma çevirir: iki vakit arasında doğrusal,
 * ilk vakitten önce gece yarısından, son vakitten sonra gece yarısına kadar.
 */
export function timeToY(
  entries: PrayerEntry[],
  rowCenters: number[],
  height: number,
  t: Date,
): number {
  const ms = t.getTime();
  const first = entries[0].time.getTime();
  const last = entries[entries.length - 1].time.getTime();

  if (ms <= first) {
    const midnight = new Date(first);
    midnight.setHours(0, 0, 0, 0);
    return rowCenters[0] * clamp01((ms - midnight.getTime()) / Math.max(first - midnight.getTime(), 1));
  }
  if (ms >= last) {
    const end = new Date(last);
    end.setHours(0, 0, 0, 0);
    const nextMidnight = end.getTime() + DAY_MS;
    const lastCenter = rowCenters[rowCenters.length - 1];
    return lastCenter + (height - lastCenter) * clamp01((ms - last) / Math.max(nextMidnight - last, 1));
  }
  for (let i = 0; i < entries.length - 1; i++) {
    const a = entries[i].time.getTime();
    const b = entries[i + 1].time.getTime();
    if (ms < b) {
      return rowCenters[i] + (rowCenters[i + 1] - rowCenters[i]) * ((ms - a) / Math.max(b - a, 1));
    }
  }
  return rowCenters[rowCenters.length - 1];
}

function clamp01(x: number): number {
  return Math.min(Math.max(x, 0), 1);
}
