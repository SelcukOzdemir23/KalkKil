/**
 * İlçe sınırları için küçük geometri yardımcıları.
 *
 * Ölçek bir ilçe: düzlem yaklaşımı (enlem kosinüsüyle ölçeklenmiş boylam)
 * birkaç metre içinde doğru, küresel hesaba gerek yok.
 */

/** [enlem, boylam] çiftleri; ilk ve son nokta aynı. */
export type Ring = Array<[number, number]>;

const PRECISION = 1e4;
const METERS_PER_DEGREE = 111320;

/** Polyline kodlu halkayı açar (1e-4° hassasiyet, tools/build-boundaries.mjs ile aynı). */
export function decodeRing(encoded: string): Ring {
  const ring: Ring = [];
  let index = 0;
  let lat = 0;
  let lon = 0;

  const next = (): number => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    lat += next();
    lon += next();
    ring.push([lat / PRECISION, lon / PRECISION]);
  }
  return ring;
}

/** Çift-tek kuralı: dış halkalar ve delikler birlikte verilir. */
export function pointInRings(lat: number, lon: number, rings: Ring[]): boolean {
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

/** Noktanın halkaların en yakın kenarına uzaklığı, metre. */
export function distanceToRingsMeters(lat: number, lon: number, rings: Ring[]): number {
  const scale = Math.cos((lat * Math.PI) / 180);
  let best = Infinity;
  for (const ring of rings) {
    for (let i = 0; i + 1 < ring.length; i++) {
      const ax = (ring[i][1] - lon) * scale;
      const ay = ring[i][0] - lat;
      const bx = (ring[i + 1][1] - lon) * scale;
      const by = ring[i + 1][0] - lat;
      const dx = bx - ax;
      const dy = by - ay;
      const len2 = dx * dx + dy * dy;
      let t = len2 > 0 ? -(ax * dx + ay * dy) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      const ex = ax + t * dx;
      const ey = ay + t * dy;
      const d2 = ex * ex + ey * ey;
      if (d2 < best) {
        best = d2;
      }
    }
  }
  return Math.sqrt(best) * METERS_PER_DEGREE;
}

/** İki nokta arası düzlem yaklaşımıyla uzaklık, metre. */
export function distanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const scale = Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  const dx = (lon2 - lon1) * scale;
  const dy = lat2 - lat1;
  return Math.sqrt(dx * dx + dy * dy) * METERS_PER_DEGREE;
}
