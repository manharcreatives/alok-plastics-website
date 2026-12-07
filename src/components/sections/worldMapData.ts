/* World map geometry for the Pan Bharat section (PanIndiaMap).
 *
 * Base image: /images/backgrounds/world-map-burgundy.webp, 3200 x 1262, plain equirectangular,
 * latitude 84 N to 58 S, longitude 180 W to 180 E. Built from the Natural Earth 1:50m shaded-relief
 * raster and land polygons (public domain), colour-graded to the brand burgundy ramp
 * (see docs/credits.md). The image carries land and relief only: no borders, no names.
 *
 * Everything here is computed once at module load: arcs are great circles sampled along the sphere,
 * then lifted slightly in screen space so short hops read as arcs as well. */

export const MAP_W = 1600;
export const MAP_H = 631; // 1600 x 1262 / 3200
export const LAT_TOP = 84;
export const LAT_BOT = -58;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** lon / lat (degrees) -> svg user units */
export const project = (lon: number, lat: number) => ({
  x: ((lon + 180) / 360) * MAP_W,
  y: ((LAT_TOP - lat) / (LAT_TOP - LAT_BOT)) * MAP_H,
});

export interface Arc { d: string; end: { x: number; y: number }; len: number }

/** Arc from `from` to `to`: a quadratic curve whose bow (a fraction of the chord, capped) always rises.
 *  Equirectangular maps turn true great circles into spikes near the poles (India to the Americas runs
 *  almost over the pole), so the arcs are drawn the way route maps draw them: a clean bowed curve. */
export function arc(from: [number, number], to: [number, number], lift: number, cap: number): Arc {
  const a = project(from[0], from[1]);
  const b = project(to[0], to[1]);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const h = Math.min(len * lift, cap);
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2 - h * 2; // control point; the curve itself peaks at h above the chord midpoint
  return { d: `M${r1(a.x)} ${r1(a.y)}Q${r1(cx)} ${r1(cy)} ${r1(b.x)} ${r1(b.y)}`, end: b, len };
}

/** Chandigarh (verified base used across the site). */
export const ORIGIN_LL: [number, number] = [76.78, 30.73];
export const ORIGIN = project(ORIGIN_LL[0], ORIGIN_LL[1]);

/** Generic points inside India: no city is claimed. */
export const DOMESTIC_LL: [number, number][] = [
  [73.5, 23.5], [75.5, 15.5], [77.6, 11.8], [80.2, 13.4], [79.0, 21.0], [82.5, 17.5],
  [85.8, 20.5], [88.3, 22.6], [91.7, 26.2], [94.2, 25.6], [84.5, 25.6], [78.2, 26.8],
  [74.2, 27.2], [70.8, 22.6],
];

/** Outward points: continental interiors, not ports or cities. Illustrative direction of ambition only:
 *  no country, city or shipping claim is made (see the caption and the legend). */
export const WORLD_LL: [number, number][] = [
  [45, 25],    // west Asia
  [12, 49],    // Europe
  [22, 4],     // Africa
  [112, 36],   // east Asia
  [110, 5],    // south-east Asia
  [134, -25],  // Oceania
  [-60, -12],  // South America
  [-98, 39],   // North America
  [30, -22],   // southern Africa
];

export const domestic = DOMESTIC_LL.map(ll => arc(ORIGIN_LL, ll, 0.30, 16));
export const world = WORLD_LL.map(ll => arc(ORIGIN_LL, ll, 0.17, 78));

/** Graticule every 30 degrees, plus the equator picked out. */
export const GRATICULE = (() => {
  const d: string[] = [];
  for (let lon = -150; lon <= 150; lon += 30) d.push(`M${r1(project(lon, 0).x)} 0V${MAP_H}`);
  for (let lat = -30; lat <= 60; lat += 30) if (lat !== 0) d.push(`M0 ${r1(project(0, lat).y)}H${MAP_W}`);
  return d.join('');
})();
export const EQUATOR = `M0 ${r1(project(0, 0).y)}H${MAP_W}`;

export const LON_TICKS = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map(lon => ({
  x: r1(project(lon, 0).x),
  t: lon === 0 ? '0°' : `${Math.abs(lon)}°${lon < 0 ? 'W' : 'E'}`,
}));
export const LAT_TICKS = [60, 30, 0, -30].map(lat => ({
  y: r1(project(0, lat).y),
  t: lat === 0 ? '0°' : `${Math.abs(lat)}°${lat < 0 ? 'S' : 'N'}`,
}));
