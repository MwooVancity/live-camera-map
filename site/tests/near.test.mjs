// near() uses a 1-degree grid for speed; it must count exactly what a full scan counts, including across the date line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { near } from '../src/lib/layer-pages.mjs';
import { distKm } from '../src/lib/live.mjs';

const scan = (cams, p, km) => cams.filter((c) => distKm(c.lat, c.lon, p.lat, p.lon) <= km).length;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cams = Array.from({ length: 3000 }, () => ({ lat: rnd() * 170 - 85, lon: rnd() * 360 - 180 }));
cams.push({ lat: 51.5, lon: 179.9 }, { lat: 51.5, lon: -179.9 }, { lat: 84.9, lon: 10 }, { lat: NaN, lon: 1 });

test('grid near() equals a full scan for random points, the date line and the far north', () => {
  const pts = [...Array.from({ length: 300 }, () => ({ lat: rnd() * 170 - 85, lon: rnd() * 360 - 180 })), { lat: 51.5, lon: 180 }, { lat: 51.5, lon: -180 }, { lat: 84.5, lon: 0 }];
  for (const p of pts) for (const km of [5, 100, 400]) assert.equal(near(cams, p, km), scan(cams.filter((c) => Number.isFinite(c.lat)), p, km), `${p.lat},${p.lon} ${km} km`);
});
