#!/usr/bin/env node
/**
 * İlçe sınırlarını OpenStreetMap'ten üretir (spec 002).
 *
 * Ne yapar:
 *  1. Overpass API'den Türkiye'nin il (admin_level=4) ve ilçe (admin_level=6)
 *     sınırlarını il il indirir; yanıtlar /tmp/osm-cache/ altında saklanır.
 *  2. Yolları halkalara birleştirir, her ilçeyi bir ile bağlar, adını
 *     src/data/districts.ts'teki kayıtla eşleştirir.
 *  3. Halkaları sadeleştirir (Douglas–Peucker) ve polyline olarak kodlar:
 *     src/data/boundaries.ts (ODbL).
 *  4. Diyanet'in yayımlamadığı ilçelere kendi konumlarından bir koordinat
 *     verir (research.md Karar 5), yöntemi yayımlanan 868 ilçe üzerinde ölçer
 *     ve src/data/districts.ts'te yalnızca o satırları yeniden yazar.
 *  5. docs/data/boundaries-report.md'ye rapor yazar.
 *
 * Çalıştırma: node tools/build-boundaries.mjs [--offline]
 *
 * Bu bir geliştirme aracıdır; CI'da ve uygulamada çalışmaz. Uygulama ağa
 * çıkmaz, bu araç çıkar.
 */

import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';

process.env.TZ = 'Europe/Istanbul';

const require = createRequire(import.meta.url);
const {PrayerTimes, CalculationMethod, Coordinates} = require('adhan');

const OFFLINE = process.argv.includes('--offline');
const OVERPASS = 'https://overpass-api.de/api/interpreter';
const USER_AGENT = 'kalkkil-build-boundaries/1.0 (open-source data build tool)';
const CACHE_DIR = '/tmp/osm-cache';
const DISTRICTS_FILE = 'src/data/districts.ts';
const BOUNDARIES_FILE = 'src/data/boundaries.ts';
const REPORT_FILE = 'docs/data/boundaries-report.md';
const MAX_BYTES = 2 * 1024 * 1024;
const PRECISION = 1e4; // 1e-4° ≈ 11 m
const GLOBAL_LAT_BIAS = 0.24; // Karar 5 yedeği; districts.ts başlığındaki ölçüm

/** 30 büyükşehir: il adıyla kayıtlı "il merkezi"nin kendi ilçe alanı yok. */
const METROPOLITAN = new Set([
  'ADANA', 'ANKARA', 'ANTALYA', 'AYDIN', 'BALIKESİR', 'BURSA', 'DENİZLİ',
  'DİYARBAKIR', 'ERZURUM', 'ESKİŞEHİR', 'GAZİANTEP', 'HATAY', 'İSTANBUL',
  'İZMİR', 'KAHRAMANMARAŞ', 'KAYSERİ', 'KOCAELİ', 'KONYA', 'MALATYA',
  'MANİSA', 'MARDİN', 'MERSİN', 'MUĞLA', 'ORDU', 'SAKARYA', 'SAMSUN',
  'ŞANLIURFA', 'TEKİRDAĞ', 'TRABZON', 'VAN',
]);

/**
 * OSM adı → districts.ts adı, eşleştirme anahtarı biçiminde (`matchKey`: katlanmış,
 * boşluksuz). Yalnızca raporda eşleşmeyen ve elle doğrulanan gerçek ad farkları
 * buraya girer; tahmin yok. Boşluk ve "(A)" gibi ayırt edici ek farkları
 * `matchKey` ile zaten giderilir.
 */
const ALIASES = {
  // OSM "Doğubayazıt" → Diyanet'in yayımladığı "Doğubeyazıt" kaydı.
  'AGRI/DOGUBAYAZIT': 'DOGUBEYAZIT',
  // Diyanet "Balışeyh"; OSM name:tr yazımı farklı olabilir.
  'KIRIKKALE/BALISIH': 'BALISEYH',
  // Diyanet "Nazimiye", OSM "Nazımiye"/"Nazmiye".
  'TUNCELI/NAZMIYE': 'NAZIMIYE',
  // Diyanet kısaltması "M.Ereğlisi".
  'TEKIRDAG/MARMARAEREGLISI': 'MEREGLISI',
  // Diyanet "Karadeniz Ereğli", OSM "Ereğli" (Zonguldak).
  'ZONGULDAK/EREGLI': 'KARADENIZEREGLI',
};

/**
 * Aynı ilçenin iki kaydı: yaklaşık işaretli resmi ad → Diyanet'in yayımladığı yazım.
 * Sınır yayımlanan kayda verilir (kapsama tek sonuç döner); yaklaşık kopya, aynı
 * ilçe olduğu için yayımlanan kaydın çözülmüş koordinatını alır. Büyükşehir olmayan
 * illerin "MERKEZ" kaydı da aynı şekilde il adıyla yayımlanan kaydın kopyasıdır
 * (`duplicateOf`).
 */
const DUPLICATES = {
  'AĞRI/DOĞUBAYAZIT': 'AĞRI/DOĞUBEYAZIT',
  'TEKİRDAĞ/MARMARAEREĞLİSİ': 'TEKİRDAĞ/M.EREĞLİSİ',
  'ZONGULDAK/EREĞLİ': 'ZONGULDAK/KARADENİZ EREĞLİ',
};

mkdirSync(CACHE_DIR, {recursive: true});
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ─── Ağ ───

async function overpass(query, cacheKey) {
  const cachePath = `${CACHE_DIR}/${cacheKey}.json`;
  if (existsSync(cachePath)) {
    return JSON.parse(readFileSync(cachePath, 'utf8'));
  }
  if (OFFLINE) {
    throw new Error(`--offline: önbellekte yok: ${cachePath}`);
  }
  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await fetch(OVERPASS, {
      method: 'POST',
      headers: {
        'User-Agent': USER_AGENT,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'data=' + encodeURIComponent(query),
      signal: AbortSignal.timeout(240000),
    }).catch(error => ({ok: false, status: error.name, text: async () => ''}));
    const text = await response.text();
    if (response.ok && text.startsWith('{')) {
      const data = JSON.parse(text);
      if (data.remark && /runtime error/i.test(data.remark)) {
        console.warn(`  ${cacheKey}: ${data.remark.slice(0, 120)}`);
      } else {
        writeFileSync(cachePath, text, 'utf8');
        return data;
      }
    } else {
      console.warn(`  ${cacheKey}: HTTP ${response.status}, tekrar denenecek`);
    }
    await sleep(15000 * (attempt + 1));
  }
  throw new Error(`Overpass yanıt vermedi: ${cacheKey}`);
}

// ─── Adlar ───

const FOLD = {Ç: 'C', Ğ: 'G', Ö: 'O', Ş: 'S', Ü: 'U', Â: 'A', Î: 'I', Û: 'U'};

/**
 * Eşleştirme anahtarı: katlanmış, sondaki "(A)" gibi ayırt edici ek atılmış,
 * boşluksuz. "BÜYÜK ORHAN" = "Büyükorhan", "YENİPAZAR (A)" = "Yenipazar".
 */
function matchKey(value) {
  return fold(value.replace(/\s*\(\s*\p{L}\s*\)\s*$/u, '')).replace(/ /g, '');
}

function fold(value) {
  return value
    .toLocaleUpperCase('tr-TR')
    .replace(/[İI]/g, 'I')
    .replace(/[ÇĞÖŞÜÂÎÛ]/g, c => FOLD[c] ?? c)
    .replace(/[^A-Z ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── districts.ts ───

const LINE = /^ {2}\{province: '([^']+)', name: '([^']+)', latitude: ([-\d.]+), longitude: ([-\d.]+)(, approximate: true)?(, source: 'osm')?\},$/;

function readDistricts() {
  const lines = readFileSync(DISTRICTS_FILE, 'utf8').split('\n');
  const entries = [];
  lines.forEach((line, index) => {
    const m = LINE.exec(line);
    if (m) {
      entries.push({
        line: index,
        province: m[1],
        name: m[2],
        latitude: Number(m[3]),
        longitude: Number(m[4]),
        approximate: Boolean(m[5]),
      });
    }
  });
  // Önceki çalıştırmaların kopya → asıl tablosu (kopyalar silindiği için yeniden türetilemez).
  const aliases = {};
  let inAliases = false;
  for (const line of lines) {
    if (line.startsWith('export const DISTRICT_ALIASES')) {
      inAliases = true;
    } else if (inAliases && line.startsWith('};')) {
      inAliases = false;
    } else if (inAliases) {
      const m = /^ {2}'([^']+)': '([^']+)',$/.exec(line);
      if (m) {
        aliases[m[1]] = m[2];
      }
    }
  }
  return {lines, entries, aliases};
}

/**
 * Kopya kayıtları listeden çıkarır ve `DISTRICT_ALIASES` tablosunu yazar.
 * Kayıtlı bir seçim ya da arama kopyanın adıyla gelirse uygulama asıl kayda gider.
 */
function writeDistrictsWithoutDuplicates(lines, removeLines, aliases) {
  const kept = lines.filter((_, index) => !removeLines.has(index));
  const withoutBlock = [];
  let skipping = false;
  for (const line of kept) {
    if (line.startsWith('/** Kopya kayıt → asıl kayıt')) {
      skipping = true;
      if (withoutBlock[withoutBlock.length - 1] === '') {
        withoutBlock.pop();
      }
    }
    if (!skipping) {
      withoutBlock.push(line);
    }
    if (skipping && line.startsWith('};')) {
      skipping = false;
    }
  }
  const end = withoutBlock.indexOf('];');
  const block = [
    '',
    '/** Kopya kayıt → asıl kayıt ("İL/İLÇE"). tools/build-boundaries.mjs üretir; bkz. DECISIONS §11. */',
    'export const DISTRICT_ALIASES: Record<string, string> = {',
    ...Object.keys(aliases)
      .sort((a, b) => a.localeCompare(b, 'tr'))
      .map(k => `  '${k}': '${aliases[k]}',`),
    '};',
  ];
  withoutBlock.splice(end + 1, 0, ...block);
  const count = withoutBlock.filter(line => LINE.test(line)).length;
  return withoutBlock
    .join('\n')
    .replace(/ \* Toplam \d+ ilçe\./, ` * Toplam ${count} ilçe.`);
}

// ─── Geometri ───

const key = p => `${p[0]},${p[1]}`;

/** Üye yolları kapalı halkalara birleştirir. */
function assembleRings(ways) {
  const pool = ways.filter(w => w.length >= 2).map(w => w.slice());
  const rings = [];
  const open = [];
  while (pool.length > 0) {
    let ring = pool.pop();
    let guard = 0;
    while (key(ring[0]) !== key(ring[ring.length - 1]) && guard++ < 100000) {
      const end = key(ring[ring.length - 1]);
      const i = pool.findIndex(w => key(w[0]) === end || key(w[w.length - 1]) === end);
      if (i < 0) {
        break;
      }
      let next = pool.splice(i, 1)[0];
      if (key(next[0]) !== end) {
        next = next.reverse();
      }
      ring = ring.concat(next.slice(1));
    }
    if (key(ring[0]) === key(ring[ring.length - 1]) && ring.length >= 4) {
      rings.push(ring);
    } else {
      open.push(ring.length);
    }
  }
  return {rings, open};
}

/** Çift-tek kuralı: tüm halkalar (dış ve delik) birlikte. */
function pointInRings(lat, lon, rings) {
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [yi, xi] = ring[i];
      const [yj, xj] = ring[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
  }
  return inside;
}

function simplify(ring, tolerance) {
  const scale = Math.cos((ring[0][0] * Math.PI) / 180);
  const keep = new Uint8Array(ring.length);
  keep[0] = keep[ring.length - 1] = 1;
  const stack = [[0, ring.length - 1]];
  while (stack.length > 0) {
    const [a, b] = stack.pop();
    const [ay, ax] = ring[a];
    const [by, bx] = ring[b];
    const dx = (bx - ax) * scale;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let best = -1;
    let bestDist = tolerance * tolerance;
    for (let i = a + 1; i < b; i++) {
      const px = (ring[i][1] - ax) * scale;
      const py = ring[i][0] - ay;
      let t = len2 > 0 ? (px * dx + py * dy) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      const ex = px - t * dx;
      const ey = py - t * dy;
      const d2 = ex * ex + ey * ey;
      if (d2 > bestDist) {
        bestDist = d2;
        best = i;
      }
    }
    if (best >= 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  const out = ring.filter((_, i) => keep[i]);
  return out.length >= 4 ? out : null;
}

/** Google polyline algoritması, 1e-4° hassasiyet. */
function encodeRing(ring) {
  let lastLat = 0;
  let lastLon = 0;
  let out = '';
  const encodeValue = v => {
    let value = v < 0 ? ~(v << 1) : v << 1;
    let s = '';
    while (value >= 0x20) {
      s += String.fromCharCode((0x20 | (value & 0x1f)) + 63);
      value >>= 5;
    }
    return s + String.fromCharCode(value + 63);
  };
  for (const [lat, lon] of ring) {
    const ilat = Math.round(lat * PRECISION);
    const ilon = Math.round(lon * PRECISION);
    out += encodeValue(ilat - lastLat) + encodeValue(ilon - lastLon);
    lastLat = ilat;
    lastLon = ilon;
  }
  return out;
}

const quantize = ring => ring.map(([a, b]) => [Math.round(a * PRECISION) / PRECISION, Math.round(b * PRECISION) / PRECISION]);

/** Halkaların içinde kalan bir nokta: en geniş yatay kesitin ortası. */
function interiorPoint(rings, bbox) {
  let best = null;
  let bestWidth = -1;
  for (let k = 1; k < 20; k++) {
    const lat = bbox[0] + ((bbox[2] - bbox[0]) * k) / 20;
    const xs = [];
    for (const ring of rings) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [yi, xi] = ring[i];
        const [yj, xj] = ring[j];
        if (yi > lat !== yj > lat) {
          xs.push(((xj - xi) * (lat - yi)) / (yj - yi) + xi);
        }
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      if (xs[i + 1] - xs[i] > bestWidth) {
        bestWidth = xs[i + 1] - xs[i];
        best = [lat, (xs[i] + xs[i + 1]) / 2];
      }
    }
  }
  return best;
}

function bboxOf(rings) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const ring of rings) {
    for (const [lat, lon] of ring) {
      b[0] = Math.min(b[0], lat);
      b[1] = Math.min(b[1], lon);
      b[2] = Math.max(b[2], lat);
      b[3] = Math.max(b[3], lon);
    }
  }
  return b;
}

// ─── Vakit ───

const PARAMS = CalculationMethod.Turkey();
const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const SAMPLE_DATES = Array.from({length: 12}, (_, m) => new Date(2026, m, 15));

function minutes(lat, lon, date) {
  const t = new PrayerTimes(new Coordinates(lat, lon), date, PARAMS);
  return PRAYERS.map(p => t[p].getHours() * 60 + t[p].getMinutes());
}

function maxMinuteError(a, b) {
  let worst = 0;
  for (const date of SAMPLE_DATES) {
    const x = minutes(a[0], a[1], date);
    const y = minutes(b[0], b[1], date);
    for (let i = 0; i < x.length; i++) {
      worst = Math.max(worst, Math.abs(x[i] - y[i]));
    }
  }
  return worst;
}

const median = values => {
  const s = values.slice().sort((a, b) => a - b);
  return s.length === 0 ? NaN : s[Math.floor(s.length / 2)];
};
const round4 = v => Math.round(v * 1e4) / 1e4;

// ─── Ana akış ───

async function main() {
  const {lines, entries, aliases} = readDistricts();
  // build-districts.mjs 1076 kayıt üretir; önceki çalıştırma kopyaları çıkardıysa tablodadırlar.
  if (entries.length + Object.keys(aliases).length !== 1076) {
    throw new Error(`districts.ts okunamadı: ${entries.length} kayıt + ${Object.keys(aliases).length} takma ad`);
  }

  console.log('İller indiriliyor…');
  const provinceList = await overpass(
    '[out:json][timeout:120];area["ISO3166-1"="TR"][admin_level=2]->.tr;' +
      'rel(area.tr)["boundary"="administrative"]["admin_level"="4"]["ISO3166-2"~"^TR-"];out tags;',
    'provinces',
  );
  const osmBase = provinceList.osm3s.timestamp_osm_base;
  const provinces = provinceList.elements;
  console.log(`  ${provinces.length} il, OSM ${osmBase}`);

  const districtsById = new Map(); // id → {tags, ways, nodes, provinces:Set}
  const provinceCentre = new Map(); // il adı (katlanmış) → [lat, lon]

  // 1. Hafif sorgu: her ilin ilçe kimlikleri, üyeleri (geometrisiz) ve
  //    il içinde kalan merkez/etiket düğümleri. Ağır geometri ayrıca gelir;
  //    tek sorguda il il geometri istemek büyük illerde zaman aşımına düşüyor.
  for (const [index, province] of provinces.entries()) {
    const name = province.tags['name:tr'] ?? province.tags.name;
    process.stdout.write(`  [${index + 1}/${provinces.length}] ${name}\n`);
    const data = await overpass(
      `[out:json][timeout:180];rel(${province.id})->.prov;` +
        'node(r.prov:"admin_centre");out;' +
        // Hazır alan (area) tablosu map_to_area'dan çok daha ucuz.
        `area["ISO3166-2"="${province.tags['ISO3166-2']}"]->.p;` +
        'rel(area.p)["boundary"="administrative"]["admin_level"="6"]->.d;' +
        '.d out body;' +
        'node(r.d:"admin_centre")(area.p);out ids;' +
        'node(r.d:"label")(area.p);out ids;',
      `province-light-${province.id}`,
    );
    const inArea = new Set();
    for (const el of data.elements) {
      if (el.type === 'node' && el.lat === undefined) {
        inArea.add(el.id);
      } else if (el.type === 'node') {
        provinceCentre.set(fold(name), [el.lat, el.lon]);
      }
    }
    for (const el of data.elements) {
      if (el.type !== 'relation') {
        continue;
      }
      let d = districtsById.get(el.id);
      if (!d) {
        d = {id: el.id, tags: el.tags, members: null, provinces: new Map()};
        districtsById.set(el.id, d);
      }
      const anchor = el.members.find(
        m => m.type === 'node' && (m.role === 'admin_centre' || m.role === 'label') && inArea.has(m.ref),
      );
      d.provinces.set(fold(name), {name, anchored: Boolean(anchor)});
    }
  }

  // 2. Geometri: 20'şerlik gruplar halinde.
  const ids = [...districtsById.keys()].sort((a, b) => a - b);
  const BATCH = 20;
  for (let i = 0; i < ids.length; i += BATCH) {
    const batch = ids.slice(i, i + BATCH);
    process.stdout.write(`  geometri ${i + batch.length}/${ids.length}\n`);
    const data = await overpass(
      `[out:json][timeout:180];rel(id:${batch.join(',')});out geom;`,
      `geom-${batch[0]}-${batch[batch.length - 1]}`,
    );
    for (const el of data.elements) {
      if (el.type === 'relation' && districtsById.has(el.id)) {
        districtsById.get(el.id).members = el.members;
      }
    }
  }
  const missingGeometry = ids.filter(id => !districtsById.get(id).members);
  if (missingGeometry.length > 0) {
    throw new Error(`geometrisi gelmeyen ilçeler: ${missingGeometry.join(', ')}`);
  }

  // ─── İlçe → il ───
  const report = {open: [], noProvince: [], unmatchedOsm: [], unmatchedEntries: [], movedCentre: []};
  // Aynı anahtara düşen iki kayıttan yayımlanan (Diyanet) kazanır; yaklaşık olan kopyadır.
  const byEntryKey = new Map();
  for (const e of entries) {
    const k = `${fold(e.province)}/${matchKey(e.name)}`;
    const current = byEntryKey.get(k);
    if (!current || (current.approximate && !e.approximate)) {
      byEntryKey.set(k, e);
    }
  }
  // İlin referans kaydı: büyükşehirlerde il adıyla kayıt, diğerlerinde "MERKEZ" ilçesi.
  const isProvinceCentre = e => e.name === e.province || matchKey(e.name) === 'MERKEZ';
  const provinceEntry = new Map();
  for (const e of entries.filter(isProvinceCentre)) {
    if (!provinceEntry.has(fold(e.province)) || e.name === e.province) {
      provinceEntry.set(fold(e.province), e);
    }
  }
  const matched = new Map(); // entry key → district record

  for (const d of districtsById.values()) {
    const anchored = [...d.provinces].filter(([, v]) => v.anchored);
    let provinceFold;
    if (anchored.length === 1) {
      provinceFold = anchored[0][0];
    } else if (d.provinces.size === 1) {
      provinceFold = [...d.provinces.keys()][0];
    } else {
      report.noProvince.push(`${d.tags.name} (${[...d.provinces.keys()].join(', ')})`);
      continue;
    }
    // name ve name:tr ikisi de denenir: name:tr'de yazım hataları var
    // ("Panos", "Sarıkaya Deresi"), name çoğu zaman doğru.
    const names = [...new Set([d.tags.name, d.tags['name:tr']].filter(Boolean))];
    const osmName = names.join(' / ');
    let entryKey = null;
    for (const candidate of names) {
      let key = matchKey(candidate);
      key = ALIASES[`${provinceFold}/${key}`] ?? key;
      const keys =
        key === 'MERKEZ' || key === `${provinceFold.replace(/ /g, '')}MERKEZ`
          ? [`${provinceFold}/${provinceFold.replace(/ /g, '')}`, `${provinceFold}/MERKEZ`]
          : [`${provinceFold}/${key}`];
      entryKey = keys.find(k => byEntryKey.has(k)) ?? null;
      if (entryKey) {
        break;
      }
    }
    if (!entryKey) {
      report.unmatchedOsm.push(`${osmName} (${provinceFold}, rel ${d.id})`);
      continue;
    }
    if (matched.has(entryKey)) {
      report.unmatchedOsm.push(`${osmName} (${provinceFold}, rel ${d.id}) — ikinci eşleşme`);
      continue;
    }
    d.entry = byEntryKey.get(entryKey);
    matched.set(entryKey, d);
  }

  /** Yaklaşık kopyanın yayımlanan asıl kaydı (yoksa null). */
  const entryByName = new Map(entries.map(e => [`${e.province}/${e.name}`, e]));
  const duplicateOf = e => {
    if (!e.approximate) {
      return null;
    }
    const target =
      DUPLICATES[`${e.province}/${e.name}`] ??
      (e.name === 'MERKEZ' && !METROPOLITAN.has(e.province) ? `${e.province}/${e.province}` : null);
    // Aynı ilde aynı ad ("YENİPAZAR" ve "YENİPAZAR (A)", "BÜYÜKORHAN" ve "BÜYÜK ORHAN").
    const original = target
      ? entryByName.get(target)
      : byEntryKey.get(`${fold(e.province)}/${matchKey(e.name)}`);
    return original && original !== e && !original.approximate ? original : null;
  };
  report.duplicates = [];

  for (const e of entries) {
    const k = `${fold(e.province)}/${matchKey(e.name)}`;
    const original = duplicateOf(e);
    if (original) {
      report.duplicates.push(`${e.province}/${e.name} → ${original.province}/${original.name}`);
      continue;
    }
    if (!matched.has(k)) {
      const expected = e.name === e.province && METROPOLITAN.has(e.province);
      if (!expected) {
        report.unmatchedEntries.push(`${e.province}/${e.name}`);
      }
    }
  }

  // ─── Halkalar, merkez, kodlama ───
  const tolerances = [0.0003, 0.0005];
  let output = null;
  for (const tolerance of tolerances) {
    const rows = [];
    report.open = [];
    report.movedCentre = [];
    for (const [entryKey, d] of matched) {
      const ways = d.members
        .filter(m => m.type === 'way' && (m.role === 'outer' || m.role === 'inner' || m.role === '') && m.geometry)
        .map(m => m.geometry.map(p => [p.lat, p.lon]));
      const {rings: rawRings, open} = assembleRings(ways);
      if (open.length > 0) {
        report.open.push(`${entryKey}: ${open.length} kapanmayan parça`);
      }
      const rings = rawRings.map(r => simplify(quantize(r), tolerance)).filter(Boolean).map(quantize);
      if (rings.length === 0) {
        report.open.push(`${entryKey}: halka yok`);
        continue;
      }
      const bbox = bboxOf(rings);
      const centreNode =
        d.members.find(m => m.type === 'node' && m.role === 'admin_centre') ??
        d.members.find(m => m.type === 'node' && m.role === 'label');
      let centre = centreNode ? [centreNode.lat, centreNode.lon] : null;
      if (!centre || !pointInRings(centre[0], centre[1], rings)) {
        report.movedCentre.push(`${entryKey}${centre ? '' : ' (merkez düğümü yok)'}`);
        centre = interiorPoint(rings, bbox);
      }
      d.centre = centre;
      rows.push({
        k: `${d.entry.province}/${d.entry.name}`,
        b: bbox.map(round4),
        c: centre.map(round4),
        r: rings.map(encodeRing),
      });
    }
    rows.sort((a, b) => a.k.localeCompare(b.k, 'tr'));
    const body = rows
      .map(r => `  {k: ${JSON.stringify(r.k)}, b: [${r.b.join(', ')}], c: [${r.c.join(', ')}], r: [${r.r.map(s => JSON.stringify(s)).join(', ')}]},`)
      .join('\n');
    const file = `/* eslint-disable */
/**
 * İlçe sınırları — OpenStreetMap'ten türetildi.
 *
 * OTOMATİK ÜRETİLDİ — elle düzenlemeyin. Kaynak: tools/build-boundaries.mjs
 *
 * © OpenStreetMap katkıcıları. Bu dosya Open Database License (ODbL) 1.0
 * ile lisanslıdır: https://opendatacommons.org/licenses/odbl/1-0/
 * Ayrıntı: src/data/BOUNDARIES-LICENSE.md. Uygulamanın kodu MIT kalır.
 *
 * OSM verisi: ${osmBase}
 * Sadeleştirme: ${tolerance}°, kodlama: polyline 1e-4°.
 * Halkalar çift-tek kuralıyla okunur (dış halkalar ve delikler birlikte).
 * Toplam ${rows.length} ilçe.
 */

export interface DistrictBoundary {
  /** "İL/İLÇE", districts.ts ile aynı yazım. */
  k: string;
  /** [minLat, minLon, maxLat, maxLon] */
  b: [number, number, number, number];
  /** İlçenin OSM merkezi (admin_centre), sınırın içinde. */
  c: [number, number];
  /** Polyline kodlu halkalar. */
  r: string[];
}

export const OSM_TIMESTAMP = '${osmBase}';

export const DISTRICT_BOUNDARIES: DistrictBoundary[] = [
${body}
];
`;
    const bytes = Buffer.byteLength(file, 'utf8');
    console.log(`  tolerans ${tolerance}: ${(bytes / 1024 / 1024).toFixed(2)} MB`);
    output = {file, bytes, tolerance, count: rows.length};
    if (bytes <= MAX_BYTES) {
      break;
    }
  }

  // ─── Karar 5: hesaplanan ilçelerin koordinatı ───
  const frame = (entry, centre) => {
    const pFold = fold(entry.province);
    const pEntry = provinceEntry.get(pFold);
    const pCentre = provinceCentre.get(pFold);
    if (!pEntry || !pCentre || pEntry.approximate) {
      return null;
    }
    return [pEntry.latitude + (centre[0] - pCentre[0]), pEntry.longitude + (centre[1] - pCentre[1])];
  };
  const biased = centre => [centre[0] - GLOBAL_LAT_BIAS, centre[1]];

  const errorsFrame = [];
  const errorsBias = [];
  for (const d of matched.values()) {
    const e = d.entry;
    if (e.approximate || isProvinceCentre(e) || !d.centre) {
      continue;
    }
    const solved = [e.latitude, e.longitude];
    const predicted = frame(e, d.centre);
    if (predicted) {
      errorsFrame.push(maxMinuteError(predicted, solved));
    }
    errorsBias.push(maxMinuteError(biased(d.centre), solved));
  }
  const medFrame = median(errorsFrame);
  const medBias = median(errorsBias);
  const method = medFrame <= medBias ? 'frame' : 'bias';
  const chosenMedian = method === 'frame' ? medFrame : medBias;
  console.log(`  Karar 5: il çerçevesi medyan ${medFrame} dk (n=${errorsFrame.length}), sabit kayma medyan ${medBias} dk → ${method}`);

  const calculated = [];
  const missingCalc = [];
  const removeLines = new Set();
  for (const e of entries) {
    if (!e.approximate) {
      continue;
    }
    const original = duplicateOf(e);
    if (original) {
      aliases[`${e.province}/${e.name}`] = `${original.province}/${original.name}`;
      removeLines.add(e.line);
      continue;
    }
    const d = matched.get(`${fold(e.province)}/${matchKey(e.name)}`);
    if (!d || !d.centre) {
      missingCalc.push(`${e.province}/${e.name}`);
      continue;
    }
    const coord = (method === 'frame' ? frame(e, d.centre) : null) ?? biased(d.centre);
    calculated.push({e, lat: round4(coord[0]), lon: round4(coord[1])});
  }

  // ─── Kontroller ───
  const failures = [];
  if (report.unmatchedEntries.length > 0) {
    failures.push(`${report.unmatchedEntries.length} kayıt OSM'de eşleşmedi`);
  }
  if (output.bytes > MAX_BYTES) {
    failures.push(`boundaries.ts ${output.bytes} bayt > 2 MB`);
  }
  if (!(chosenMedian <= 1)) {
    failures.push(`Karar 5 medyan hata ${chosenMedian} dk > 1 dk`);
  }
  if (missingCalc.length > 0) {
    failures.push(`${missingCalc.length} hesaplanan ilçenin merkezi yok`);
  }

  // ─── Rapor ───
  const hist = values => {
    const h = {};
    for (const v of values) {
      h[v] = (h[v] ?? 0) + 1;
    }
    return Object.keys(h).sort((a, b) => a - b).map(k => `${k} dk: ${h[k]}`).join(', ');
  };
  const list = items => (items.length === 0 ? 'Yok.\n' : items.map(i => `- ${i}`).join('\n') + '\n');
  const reportText = `# İlçe sınırları raporu

Üreten: \`tools/build-boundaries.mjs\` · OSM verisi: ${osmBase} · Lisans: ODbL 1.0
(© OpenStreetMap katkıcıları)

## Özet

| | |
|---|---|
| OSM ilçe ilişkisi | ${districtsById.size} |
| Eşleşen kayıt | ${matched.size} / ${entries.length - removeLines.size} |
| Sınırı olmayan büyükşehir il merkezi kaydı | ${entries.filter(e => e.name === e.province && METROPOLITAN.has(e.province)).length} (beklenen) |
| \`boundaries.ts\` boyutu | ${(output.bytes / 1024).toFixed(0)} KB (sınır 2048 KB) |
| Sadeleştirme | ${output.tolerance}° |
| Hesaplanan ilçe koordinatı | ${calculated.length} / ${entries.filter(e => e.approximate).length - removeLines.size} |
| Kopya kayıt (takma ad) | ${Object.keys(aliases).length} |
| Durum | ${failures.length === 0 ? 'Geçti' : 'KALDI: ' + failures.join('; ')} |

## Karar 5 doğrulaması

Yöntem, Diyanet'in yayımladığı ilçelerin koordinatını il merkezinden tahmin edip tahmin
edilen koordinattan hesaplanan vakitleri, çözülmüş koordinattan (Diyanet ile ±1 dk tutan)
hesaplananlarla karşılaştırır. Her ilçe için 12 gün × 6 vakit içindeki en büyük fark.

| Yöntem | İlçe | Medyan | En kötü | Dağılım |
|---|---|---|---|---|
| İl çerçevesi: ref(il) + (merkez(ilçe) − merkez(il)) | ${errorsFrame.length} | ${medFrame} dk | ${Math.max(...errorsFrame)} dk | ${hist(errorsFrame)} |
| Sabit kayma: merkez(ilçe) − ${GLOBAL_LAT_BIAS}° enlem | ${errorsBias.length} | ${medBias} dk | ${Math.max(...errorsBias)} dk | ${hist(errorsBias)} |

Seçilen: **${method === 'frame' ? 'il çerçevesi' : 'sabit kayma'}**.

## Aynı ilçenin kopyaları (listeden çıkarıldı, \`DISTRICT_ALIASES\`)

${list(Object.keys(aliases).sort((a, b) => a.localeCompare(b, 'tr')).map(k => `${k} → ${aliases[k]}`))}
## Eşleşmeyen kayıtlar (districts.ts → OSM)

${list(report.unmatchedEntries)}
## Eşleşmeyen OSM ilçeleri

${list(report.unmatchedOsm)}
## İli belirlenemeyen OSM ilçeleri

${list(report.noProvince)}
## Kapanmayan halkalar

${list(report.open)}
## Merkezi sınırın dışında kalan ya da merkez düğümü olmayan ilçeler (iç noktaya taşındı)

${list(report.movedCentre)}
## Takma adlar

${list(Object.entries(ALIASES).map(([a, b]) => `${a} → ${b}`))}`;
  mkdirSync('docs/data', {recursive: true});
  writeFileSync(REPORT_FILE, reportText, 'utf8');
  console.log(`Rapor: ${REPORT_FILE}`);

  if (failures.length > 0) {
    console.error('KALDI:\n  ' + failures.join('\n  '));
    console.error('Üretilen dosyalar değiştirilmedi.');
    process.exit(1);
  }

  writeFileSync(BOUNDARIES_FILE, output.file, 'utf8');
  for (const {e, lat, lon} of calculated) {
    lines[e.line] = `  {province: '${e.province}', name: '${e.name}', latitude: ${lat}, longitude: ${lon}, approximate: true, source: 'osm'},`;
  }
  writeFileSync(DISTRICTS_FILE, writeDistrictsWithoutDuplicates(lines, removeLines, aliases), 'utf8');
  console.log(`Yazıldı: ${BOUNDARIES_FILE} (${output.count} ilçe), ${DISTRICTS_FILE} (${calculated.length} hesaplanan, ${removeLines.size} kopya çıkarıldı)`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
