import {DISTRICT_ALIASES, DISTRICTS, District, searchDistricts} from '../data/districts';

/**
 * Kopya kayıtlar (DECISIONS §11): Diyanet'in yayımladığı bir ilçenin ikinci yazımı
 * listeden çıkarıldı. Eski bir kayıtlı seçim ya da o yazımla yapılan arama asıl
 * kayda gider ("ADIYAMAN/MERKEZ" → "ADIYAMAN/ADIYAMAN").
 */

const BY_KEY = new Map(DISTRICTS.map(d => [`${d.province}/${d.name}`, d]));

export function resolveDistrict(province: string, name: string): District | undefined {
  const key = `${province}/${name}`;
  return BY_KEY.get(key) ?? BY_KEY.get(DISTRICT_ALIASES[key] ?? '');
}

const FOLD: Record<string, string> = {Ç: 'C', Ğ: 'G', Ö: 'O', Ş: 'S', Ü: 'U', İ: 'I'};

function fold(value: string): string {
  return value
    .toLocaleUpperCase('tr-TR')
    .replace(/[ÇĞÖŞÜİ]/g, c => FOLD[c] ?? c);
}

/** `searchDistricts` ve ardından adı eşleşen kopyaların asıl kayıtları; tekrarsız. */
export function searchDistrictsWithAliases(query: string, limit = 20): District[] {
  const results = searchDistricts(query, limit);
  const needle = fold(query.trim());
  if (needle.length === 0 || results.length >= limit) {
    return results;
  }
  const seen = new Set(results);
  for (const [alias, target] of Object.entries(DISTRICT_ALIASES)) {
    const name = alias.slice(alias.indexOf('/') + 1);
    const district = BY_KEY.get(target);
    if (district && !seen.has(district) && fold(name).includes(needle)) {
      seen.add(district);
      results.push(district);
      if (results.length >= limit) {
        break;
      }
    }
  }
  return results;
}
