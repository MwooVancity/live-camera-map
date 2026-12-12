// Layers whose source gives one reading for a whole region, not rows with positions (T09 12-12, actions.json M7).
// The 3D engine has no chart kind, so each reading is one card pinned where it applies; the card carries the numbers.
// Read by ops/deploy/engine-layers.mjs (entries) and site/src/pages/engine-data/[id].geojson.js (the file the engine reads).
const pct = (x) => (Number.isFinite(+x) ? (+x).toFixed(1) + '%' : 'Unknown');
const day = (t) => String(t || '').slice(0, 10) || 'Unknown';
const lvl = (s) => (s >= 0.5 ? 'high' : s >= 0.25 ? 'mid' : 'low');
const pt = (lat, lon, size, name, info, link) => ({
  type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] },
  properties: { name, level: lvl(size), rank: Math.round(size * 1000), ...Object.fromEntries(info.map((t, i) => ['info' + (i + 1), t])), link },
});

// Point under the Sun at time t (declination and hour angle, about 1 degree; ponytail: no equation of time).
export function subSolar(t) {
  const d = new Date(t), doy = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  const lat = -23.44 * Math.cos((2 * Math.PI / 365) * (doy + 10));
  const lon = ((-(d.getUTCHours() + d.getUTCMinutes() / 60 - 12) * 15 + 540) % 360) - 180;
  return [+lat.toFixed(2), +lon.toFixed(2)];
}

export const CHARTS = {
  // OVATION gives a chance per 1-degree cell; our job keeps one summary per hemisphere: the card sits on that pole.
  aurora: { name: 'Aurora forecast (northern and southern lights)', color: '#7cff9e', features: (p) => p.rows.filter((r) => /^(North|South)$/.test(r.hemisphere)).map((r) =>
    pt(r.hemisphere === 'North' ? 89.9 : -89.9, 0, (+r.peak || 0) / 100, `${r.hemisphere === 'North' ? 'Northern' : 'Southern'} lights: peak chance ${r.peak}%`,
      [Number.isFinite(+r.southmost) ? `Reaches ${Math.abs(r.southmost)}°${r.southmost < 0 ? 'S' : 'N'} at its edge` : 'Edge unknown', `${r.cells50} map cells at 50% or more`, `Forecast for ${String(r.forecastFor).slice(0, 16).replace('T', ' ')} UTC`],
      'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast')) },
  // Kp, solar wind and alerts are one reading for the whole planet: the card sits under the Sun at the reading time.
  spacewx: { name: 'Space weather now', color: '#ffd166', features: (p) => {
    if (!p.rows.length) return [];
    const kp = parseFloat(p.rows.find((r) => /^Kp/.test(r.what))?.now);
    const [lat, lon] = subSolar(p.asof);
    return [pt(lat, lon, Number.isFinite(kp) ? kp / 9 : 0, `Space weather: Kp ${Number.isFinite(kp) ? kp : 'Unknown'}`,
      p.rows.slice(0, 3).map((r) => `${String(r.what).split(' (')[0]}: ${r.now}`), 'https://www.swpc.noaa.gov/')];
  } },
  // US Drought Monitor area statistics: newest week for all of the US, pinned on the middle of the Lower 48; trend vs the week before.
  drought: { name: 'US drought (share of area)', color: '#d4a373', features: (p) => {
    const us = p.rows.filter((r) => r.area === 'All US').sort((a, b) => String(b.week).localeCompare(String(a.week)));
    const [now, before] = us;
    if (!now) return [];
    const trend = before ? `${(now.d1 - before.d1 >= 0 ? '+' : '')}${(now.d1 - before.d1).toFixed(1)} points vs week of ${day(before.week)}` : 'No earlier week';
    return [pt(39.5, -98.35, (+now.d1 || 0) / 100, `US drought: ${pct(now.d1)} of area moderate or worse`,
      [`Extreme or worse (D3+): ${pct(now.d3)}`, trend, `Week of ${day(now.week)}`], 'https://droughtmonitor.unl.edu/')];
  } },
};
