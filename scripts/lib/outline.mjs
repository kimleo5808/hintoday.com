// Shared GeoJSON -> normalised inline SVG outline builder.
// Used by fetch-worldle.mjs (the outline IS the puzzle) and fetch-flagle.mjs
// (the outline is a bonus "shape round" panel). Projects lng/lat with a simple
// equirectangular projection, corrects for latitude, handles antimeridian, keeps
// only the largest bodies, and simplifies to keep the path small. No deps.

/**
 * @param {object|null} geometry GeoJSON geometry (Polygon or MultiPolygon).
 * @returns {{path:string, viewBox:string}|null}
 */
export function buildOutline(geometry) {
  if (!geometry) return null;
  let polys =
    geometry.type === 'MultiPolygon'
      ? geometry.coordinates.map((p) => p[0])
      : [geometry.coordinates[0]];
  polys = polys.filter(Boolean).sort((a, b) => b.length - a.length).slice(0, 6); // largest bodies only
  if (!polys.length) return null;
  // antimeridian: if raw lng span > 180, wrap negatives into 0..360
  let mn = Infinity, mx = -Infinity;
  for (const r of polys) for (const [lng] of r) { if (lng < mn) mn = lng; if (lng > mx) mx = lng; }
  const crosses = mx - mn > 180;
  const wrap = (lng) => (crosses && lng < 0 ? lng + 360 : lng);
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const r of polys) for (const [lng, lat] of r) { const L = wrap(lng); if (L < minLng) minLng = L; if (L > maxLng) maxLng = L; if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat; }
  const midLat = (minLat + maxLat) / 2, kx = Math.cos((midLat * Math.PI) / 180), H = 100;
  const lngRange = (maxLng - minLng) * kx || 1e-6, latRange = maxLat - minLat || 1e-6;
  const W = +((H * lngRange) / latRange).toFixed(1);
  const project = ([lng, lat]) => [+(((wrap(lng) - minLng) * kx) / lngRange * W).toFixed(1), +(((maxLat - lat) / latRange) * H).toFixed(1)];
  const MAX = 120, simplify = (r) => (r.length <= MAX ? r : r.filter((_, i) => i % Math.ceil(r.length / MAX) === 0));
  const d = polys.map((r) => 'M' + simplify(r).map(project).map((p) => p.join(',')).join('L') + 'Z').join('');
  return { path: d, viewBox: `0 0 ${W} ${H}` };
}
