// Austin cameras showed nowhere (12-23): the engine reads data.austintexas.gov .../rows.json, which the portal now answers 410
// "feature deprecated". The same dataset is open as /resource/b4k4-adkb.json (data/source-permissions.json austin-traffic-cameras).
// At image build: read it, shape it as the old answer, let the ENGINE'S OWN loader turn it into cameras, and write them after our
// Romania camera into the camera file (CCTV_SOURCES_FILE in gev-exclusion.env), inside the image at <engine>/config: NOT under /ga,
// where the preview compose mounts the repo over whatever the build wrote. A failure keeps the Romania camera and never stops the build.
// Usage: node austin-cameras.mjs <engine folder>
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const AUSTIN_URL = 'https://data.austintexas.gov/resource/b4k4-adkb.json?$limit=5000';
export const oldShape = (rows) => {
  const names = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return { meta: { view: { columns: names.map((fieldName) => ({ fieldName })) } }, data: rows.map((r) => names.map((n) => (n === 'location' && r[n]?.coordinates ? `POINT (${r[n].coordinates.join(' ')})` : r[n] ?? null))) };
};

export async function cameraFile(engine, get = fetch) {
  const base = JSON.parse(readFileSync(join(engine, 'config/cctv_sources.romania.json'), 'utf8'));
  try {
    const answer = await get(AUSTIN_URL, { signal: AbortSignal.timeout(60_000) });
    if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
    const shaped = oldShape(await answer.json());
    const { loadAustinSourcesFromOpenData } = await import(pathToFileURL(resolve(engine, 'server/providers/cctv/sources.js')));
    const real = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify(shaped));
    try { return [...base, ...await loadAustinSourcesFromOpenData()]; } finally { globalThis.fetch = real; }
  } catch (error) {
    console.warn(`austin-cameras: no Austin cameras in this build: ${error.message}`);
    return base;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const list = await cameraFile(process.argv[2]);
  writeFileSync(join(process.argv[2], 'config/cctv_sources.ga.json'), JSON.stringify(list));
  console.log(`austin-cameras: ${list.length} cameras in the camera file`);
}
