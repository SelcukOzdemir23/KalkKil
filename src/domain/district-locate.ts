import {DISTRICT_BOUNDARIES, DistrictBoundary} from '../data/boundaries';
import {District, DISTRICTS} from '../data/districts';
import {decodeRing, distanceToRingsMeters, pointInRings, Ring} from './geo';

/**
 * "Hangi ilçenin içindeyim?" — OSM ilçe sınırlarıyla, tamamen cihazda.
 *
 * Sözleşme: specs/002-location-qibla-accuracy/contracts/district-locate.md
 * Karar: research.md Karar 3.
 */

export type LocatePermission = 'precise' | 'approximate';

export type UncertainReason = 'border' | 'approximate-permission' | 'outside';

export interface DistrictSuggestion {
  /** İçinde bulunulan ilçe; hiçbirinin içinde değilse en yakını. */
  district: District;
  certain: boolean;
  reason: UncertainReason | null;
  /** Emin değilken seçenekler: `district` başta, en fazla 5. Eminken boş. */
  candidates: District[];
}

export interface Point {
  latitude: number;
  longitude: number;
}

/** Konumun hata payı bilinmiyorsa varsayılan. */
const DEFAULT_ACCURACY_M = 1000;
/** Sınıra bundan yakınsa (ya da hata payı kadar) emin sayılmaz. */
const MIN_BORDER_MARGIN_M = 100;
/** Aday aranan en küçük yarıçap. */
const MIN_CANDIDATE_RADIUS_M = 1000;
const MAX_CANDIDATES = 5;
const METERS_PER_DEGREE = 111320;

const ringCache = new Map<string, Ring[]>();

function ringsOf(boundary: DistrictBoundary): Ring[] {
  const cached = ringCache.get(boundary.k);
  if (cached) {
    return cached;
  }
  const rings = boundary.r.map(decodeRing);
  ringCache.set(boundary.k, rings);
  return rings;
}

/** Noktanın sınır kutusuna uzaklığı (metre); içindeyse 0. */
function bboxDistanceMeters(point: Point, b: DistrictBoundary['b']): number {
  const scale = Math.cos((point.latitude * Math.PI) / 180);
  const dLat = Math.max(b[0] - point.latitude, 0, point.latitude - b[2]);
  const dLon = Math.max(b[1] - point.longitude, 0, point.longitude - b[3]) * scale;
  return Math.sqrt(dLat * dLat + dLon * dLon) * METERS_PER_DEGREE;
}

let districtIndex: Map<string, District> | null = null;
let indexSource: District[] | null = null;

function districtByKey(districts: District[], key: string): District | undefined {
  if (districtIndex === null || indexSource !== districts) {
    districtIndex = new Map(districts.map(d => [`${d.province}/${d.name}`, d]));
    indexSource = districts;
  }
  return districtIndex.get(key);
}

interface Hit {
  district: District;
  contained: boolean;
  /** Sınıra uzaklık (metre): içerideyse kenara, dışarıdaysa çokgene. */
  edge: number;
}

export function locateDistrict(
  point: Point,
  accuracyMeters: number | null,
  permission: LocatePermission,
  boundaries: DistrictBoundary[] = DISTRICT_BOUNDARIES,
  districts: District[] = DISTRICTS,
): DistrictSuggestion | null {
  if (boundaries.length === 0) {
    return null;
  }

  const accuracy =
    accuracyMeters === null || !(accuracyMeters > 0) ? DEFAULT_ACCURACY_M : accuracyMeters;
  const radius = Math.max(accuracy, MIN_CANDIDATE_RADIUS_M);

  const ordered = boundaries
    .map(boundary => ({boundary, lower: bboxDistanceMeters(point, boundary.b)}))
    .sort((a, b) => a.lower - b.lower);

  const hits: Hit[] = [];
  let nearest = Infinity;
  for (const {boundary, lower} of ordered) {
    // Kutuya uzaklık gerçek uzaklığın alt sınırı: yarıçapın ve bulunan en
    // yakının ötesindekiler sonucu değiştiremez.
    if (lower > Math.max(radius, nearest)) {
      break;
    }
    const district = districtByKey(districts, boundary.k);
    if (!district) {
      continue;
    }
    const rings = ringsOf(boundary);
    const contained = pointInRings(point.latitude, point.longitude, rings);
    const edge = distanceToRingsMeters(point.latitude, point.longitude, rings);
    const distance = contained ? 0 : edge;
    nearest = Math.min(nearest, distance);
    hits.push({district, contained, edge});
  }

  if (hits.length === 0) {
    return null;
  }

  hits.sort((a, b) => (a.contained ? 0 : a.edge) - (b.contained ? 0 : b.edge));
  const best = hits[0];

  let reason: UncertainReason | null = null;
  if (!best.contained) {
    reason = 'outside';
  } else if (permission !== 'precise') {
    reason = 'approximate-permission';
  } else if (best.edge < Math.max(accuracy, MIN_BORDER_MARGIN_M)) {
    reason = 'border';
  }

  if (reason === null) {
    return {district: best.district, certain: true, reason: null, candidates: []};
  }

  const candidates = hits
    .filter((hit, i) => i === 0 || hit.contained || hit.edge <= radius)
    .slice(0, MAX_CANDIDATES)
    .map(hit => hit.district);

  return {district: best.district, certain: false, reason, candidates};
}
