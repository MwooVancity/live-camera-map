// Facts for the /layers/ pages. Run: node ops/importers/layers.mjs   Writes data/conditions/layers.json (one request per part).
// Each part stands alone: an error, a web page, an empty list or a closed licence keeps that part's old rows and old time; the page hides a part that is too old.
// Beats Argos by: each event carries the number of public road cameras near it, with no account.
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import { writeJsonAtomic, readJsonOrNull } from './lib/registry.mjs';
import { UA } from './lib/conditions.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';
import { enrich } from '../../site/src/lib/places-assign.mjs';
import { MAX_AGE_H } from '../../site/src/lib/layer-pages.mjs';
import { geometryOf } from '../../gev/src/data/adminBoundaries.js';
// 12-12: a country the WMO member list lacks is placed at the engine's own Natural Earth label point (25 of 218 travel advisories were dropped)
let NE_LABELS = null;
export const csvText = (buf) => { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('latin1').decode(buf); } };
export const countryLabel = (name) => { if (!NE_LABELS) { NE_LABELS = new Map(); const ne = JSON.parse(readFileSync(join(ROOT, 'gev', 'src', 'data', 'local_data', 'natural_earth', 'countries.json'), 'utf8')); for (const f of ne.features) { const l = geometryOf({ feature: f, decimals: ne.meta.decimals }).label; for (const n of [f.name, f.country, ...(f.alt || [])]) if (n) NE_LABELS.set(String(n).toLowerCase(), { lat: +l.lat.toFixed(3), lng: +l.lon.toFixed(3) }); } } return NE_LABELS.get(String(name).toLowerCase()) || null; };
// every fetch in this file: a host that answered 429/403 is not asked again this run (P9; never retry 429/403)
// and one request at a time per host (6 parts run at once, some share a host), spaced by the host's published
// limit in data/host-limits.json (60000/perMinute ms; T15, test tests/conditions/host-limits.test.mjs)
const LANE = new Map(), LAST = new Map();
const LIMITS = JSON.parse(readFileSync(new URL('../../data/host-limits.json', import.meta.url), 'utf8')).hosts;
export const gapMs = (host) => (LIMITS[host]?.perMinute > 0 ? Math.ceil(60000 / LIMITS[host].perMinute) : 0);
export const fetch = (u, o) => { const host = new URL(String(u)).host; const go = (LANE.get(host) || Promise.resolve()).catch(() => {}).then(async () => { if (REFUSED.has(host)) throw new Error('host refused earlier this run, not asked again'); const wait = (LAST.get(host) || 0) + gapMs(host) - Date.now(); if (wait > 0) await new Promise((r) => setTimeout(r, wait)); LAST.set(host, Date.now()); const r = await globalThis.fetch(u, o); if (r.status === 429 || r.status === 403) REFUSED.add(host); return r; }); LANE.set(host, go); return go; };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MAP = 'https://live.godsatlas.com/api/'; // the engine's own API on our map server (live.godsatlas.com); the static copy at worldtrafficcameras-map froze 12-16 when no job built it
const LOCAL = join(ROOT, 'gev', 'src', 'data', 'local_data');
const s = (v, n = 120) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) : '');
const num = (v) => (Number.isFinite(v) ? v : null);
const iso = (v) => { const t = typeof v === 'number' ? v : Date.parse(v); return Number.isFinite(t) && t > 0 ? new Date(t).toISOString() : null; };
const list = (x, what) => { if (!Array.isArray(x)) throw new Error(`${what}: not a list`); return x; };
// outer outline of each polygon as flat [lon, lat, ...], every k-th point so a ring stays under 80 points
const rings = (polys) => (Array.isArray(polys) ? polys : []).map((poly) => poly?.[0]).filter((r) => Array.isArray(r) && r.length > 2).map((r) => { const k = Math.ceil(r.length / 80); const pts = r.filter((_, i) => i % k === 0).concat([r[r.length - 1]]); return pts.flatMap((q) => [+(+q[0]).toFixed(3), +(+q[1]).toFixed(3)]).filter(Number.isFinite); }).filter((r) => r.length >= 6).slice(0, 4);
const centre = (polys) => { const p = polys?.[0]?.[0]; if (!Array.isArray(p) || !p.length) return null; const lon = p.reduce((a, q) => a + q[0], 0) / p.length, lat = p.reduce((a, q) => a + q[1], 0) / p.length; return Number.isFinite(lat) && Number.isFinite(lon) ? { lat: +lat.toFixed(3), lon: +lon.toFixed(3) } : null; };
const firstPt = (g) => { let c = g?.coordinates; while (Array.isArray(c?.[0])) c = c[0]; return c; };
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n);
const tally = (rows, key) => { const m = new Map(); for (const r of rows) { const k = key(r); if (k) m.set(k, (m.get(k) || 0) + 1); } return m; };

// busy airports near our cameras: civil flights and air quality are fetched around these
const HUBS = [{ name: 'Seattle', lat: 47.45, lon: -122.31 }, { name: 'Los Angeles', lat: 33.94, lon: -118.41 }, { name: 'Atlanta', lat: 33.64, lon: -84.43 }, { name: 'Helsinki', lat: 60.32, lon: 24.96 }, { name: 'London', lat: 51.47, lon: -0.45 }];
// OpenAQ v3, worldwide (owner 12-12: "5 stations live" was useless). Docs read 12-12: /v3/parameters/2/latest = latest PM2.5
// per sensor everywhere; /v3/locations?parameters_id=2 = names, provider, licence; limit up to 1000 a page; 60/min, 2000/h per key.
// Key only from the OPENAQ_API_KEY secret. Pages are fetched one after another through the polite host lane.
export const INAT_PAGES = 35; // ponytail: 35 x 200 = 7,000 (5,417 listed 12-12); coverage.json shows when it falls short
export const OPENAQ_MAX_PAGES = 40; // ponytail: 40 x 1000 per list (~80 calls a run); raise if meta.found grows past it
export async function loadOpenAq(key = process.env.OPENAQ_API_KEY, now = Date.now()) {
  if (!key) throw new Error('no OPENAQ_API_KEY, skipped');
  const page = async (q, n) => { const r = await fetch(`https://api.openaq.org/v3/${q}&limit=1000&page=${n}`, { headers: { 'X-API-Key': key, Accept: 'application/json', 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); return { rows: list(j.results, 'airquality'), found: Number(j.meta?.found) }; };
  const all = async (q) => { const out = []; for (let n = 1; n <= OPENAQ_MAX_PAGES; n++) { const { rows, found } = await page(q, n); out.push(...rows); if (rows.length < 1000 || out.length >= found) return out; } console.log(`airquality: stopped at ${OPENAQ_MAX_PAGES} pages for ${q}`); return out; };
  const since = new Date(now - 864e5).toISOString();
  const latest = await all(`parameters/2/latest?datetime_min=${since}`);
  const locs = new Map((await all('locations?parameters_id=2&mobile=false')).map((l) => [l.id, l]));
  const best = new Map(); // one reading per station: the newest
  for (const v of latest) {
    const t = Date.parse(v.datetime?.utc), lat = num(v.coordinates?.latitude), lon = num(v.coordinates?.longitude);
    if (!(now - t < 864e5) || !Number.isFinite(v.value) || v.value < 0 || v.value > 1000 || lat === null || lon === null) continue;
    const old = best.get(v.locationsId);
    if (!old || t > Date.parse(old.datetime.utc)) best.set(v.locationsId, v);
  }
  const out = [...best.values()].map((v) => { const l = locs.get(v.locationsId) || {}; return { station: s(l.name, 80) || 'OpenAQ station ' + v.locationsId, city: s(l.locality, 60) || s(l.country?.name, 60), pm25: v.value, time: iso(v.datetime.utc), lat: num(v.coordinates.latitude), lon: num(v.coordinates.longitude), provider: s(l.provider?.name, 80), licence: s((l.licenses || []).map((x) => x.name).filter(Boolean).join(', '), 120) }; });
  if (!out.length) throw new Error(`empty: ${latest.length} pm25 readings since ${since}, ${locs.size} stations listed, 0 with a fresh value and a position`);
  return out;
}

// part -> { source row ids, what to fetch, how to read it }. read(raw) returns { asof, rows } and throws on a wrong shape.
export function auroraRows(d) {
  const pts = list(d?.coordinates, 'aurora');
  const hemi = (north) => { const p = pts.filter((q) => (north ? q[1] > 0 : q[1] < 0)); return { hemisphere: north ? 'North' : 'South', peak: Math.max(0, ...p.map((q) => q[2])), cells50: p.filter((q) => q[2] >= 50).length, southmost: p.filter((q) => q[2] >= 10).reduce((m, q) => (north ? Math.min(m, q[1]) : Math.max(m, q[1])), north ? 90 : -90) }; };
  const at = iso(d['Forecast Time']); if (!at || pts.length < 1000) throw new Error('aurora: no forecast');
  return { asof: iso(d['Observation Time']), rows: [hemi(true), hemi(false)].map((r) => ({ ...r, forecastFor: at })) };
}
// EMSC felt reports (CC BY 4.0, written yes 2026-12-07): quakes people reported feeling, past 7 days, most reports first.
export function emscRows(d, now = new Date()) {
  const cut = now.getTime() - 7 * 864e5;
  const rows = list(d, 'emscfelt').map((e) => ({ id: num(e.ev_id), mag: num(e.ev_mag_value), place: s(e.ev_region), time: iso(String(e.ev_event_time || '').replace(' UTC', 'Z')), felt: num(e.ev_nbtestimonies), lat: num(e.ev_latitude), lon: num(e.ev_longitude) }))
    .filter((r) => r.id !== null && r.time && Date.parse(r.time) >= cut && r.lat !== null && r.lon !== null).sort((a, b) => b.felt - a.felt);
  // 12-14: a rolling 7-day list whose counts keep growing; dated by our fetch (asof null), not its newest quake (a quiet day hid all 28 rows)
  return { asof: null, rows };
}
// US Drought Monitor (written yes 2026-12-07): weekly share of area in each class; columns are cumulative (D1 = D1 or worse).
export function droughtRows(t) {
  if (/^\s*</.test(t)) throw new Error('drought: a web page');
  const [h, ...l] = t.trim().split(/\r?\n/), k = h.split(',');
  if (k[0] !== 'MapDate' || !k.includes('D4')) throw new Error('drought: not the statistics table');
  const rows = l.map((x) => Object.fromEntries(x.split(',').map((v, i) => [k[i], v]))).filter((r) => r.AreaOfInterest === 'CONUS' || r.AreaOfInterest === 'Total')
    .map((r) => ({ area: r.AreaOfInterest === 'CONUS' ? 'Lower 48 states' : 'All US', week: iso(r.ValidStart), d0: num(+r.D0), d1: num(+r.D1), d2: num(+r.D2), d3: num(+r.D3), d4: num(+r.D4) }))
    .filter((r) => r.week && r.d4 !== null).sort((a, b) => (a.week < b.week ? 1 : -1) || (a.area < b.area ? -1 : 1));
  return { asof: rows[0]?.week ?? null, rows: rows.slice(0, 6) };
}
const usd = (d) => `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${d.getUTCFullYear()}`;
export const PARTS = {
  quakes: { perm: ['usgs'], url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson', read: (d) => ({ asof: iso(d.metadata?.generated), rows: list(d.features, 'quakes').map((f) => ({ mag: num(f.properties?.mag), place: s(f.properties?.place), time: iso(f.properties?.time), url: s(f.properties?.url, 200), lon: num(f.geometry?.coordinates?.[0]), lat: num(f.geometry?.coordinates?.[1]), depth: num(f.geometry?.coordinates?.[2]), felt: num(f.properties?.felt) })).filter((q) => q.mag !== null && q.time && q.lat !== null && q.lon !== null && q.url.startsWith('https://earthquake.usgs.gov/')).sort((a, b) => b.mag - a.mag) }) },
  alerts: {
    perm: ['nws-alerts'], url: 'https://api.weather.gov/alerts/active?status=actual',
    read: (d) => {
      const feats = list(d.features, 'alerts').filter((f) => f?.properties?.event && f.properties.messageType !== 'Cancel'), rows = feats.map((f) => f.properties), by = new Map();
      // one globe point per alert: mean of its counties' centres (Census gazetteer); marine alerts use their marine zones' centres (ops/importers/nws-marine-centres.mjs)
      const C = JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'us-county-centres.json'), 'utf8')).centres;
      const mf = join(ROOT, 'data', 'reference', 'nws-marine-centres.json'), M = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')).centres : {};
      const pts = feats.map((f) => { const p = f.properties, rings = areaRings(f.geometry); let cs = (p.geocode?.SAME || []).map((x) => C[String(x).slice(1)]).filter(Boolean); if (!cs.length) cs = (p.geocode?.UGC || []).map((u) => M[u]).filter(Boolean); if (!cs.length) return null; return { event: s(p.event, 60), severity: s(p.severity, 20), area: s(p.areaDesc, 160), ends: iso(p.ends || p.expires), lat: +(cs.reduce((t, c) => t + c[0], 0) / cs.length).toFixed(3), lon: +(cs.reduce((t, c) => t + c[1], 0) / cs.length).toFixed(3), ...(rings.length ? { rings } : {}) }; }).filter(Boolean);
      for (const p of rows) {
        const k = s(p.event, 60);
        if (!by.has(k)) by.set(k, { event: k, n: 0, severity: s(p.severity, 20), areas: new Set() });
        const e = by.get(k); e.n++;
        for (const u of p.geocode?.UGC || []) if (/^[A-Z]{2}[CZ]\d{3}$/.test(u)) e.areas.add(u.slice(0, 2));
      }
      return { asof: iso(d.updated), total: rows.length, pts, rows: [...by.values()].map((e) => ({ ...e, areas: [...e.areas].sort() })).sort((a, b) => b.n - a.n) };
    },
  },
  aqhi: {
    // 12-12: the feed's latest=true flag stayed on the previous evening's readings (121 rows at 23:00Z while 13:00Z existed), so
    // every row was older than MAX_AGE_H and the layer showed 0. Now: every reading of the last 3 h, newest per station (118 on 12-12).
    perm: ['environment-and-climate-change-canada-msc-geomet-ogc-api'], get url() { return 'https://api.weather.gc.ca/collections/aqhi-observations-realtime/items?f=json&limit=1000&datetime=' + new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 19) + 'Z/..'; },
    read: (d) => {
      const newest = new Map();
      for (const f of list(d.features, 'aqhi')) { const k = f.properties?.location_id || f.properties?.location_name_en, t = f.properties?.observation_datetime; if (k && !(newest.has(k) && newest.get(k).properties.observation_datetime >= t)) newest.set(k, f); }
      const rows = [...newest.values()].map((f) => ({ place: s(f.properties?.location_name_en), aqhi: num(f.properties?.aqhi), time: iso(f.properties?.observation_datetime), lon: num(f.geometry?.coordinates?.[0]), lat: num(f.geometry?.coordinates?.[1]) })).filter((r) => r.place && r.aqhi !== null && r.time).sort((a, b) => b.aqhi - a.aqhi);
      return { asof: rows.map((r) => r.time).sort().at(-1) ?? null, rows };
    },
  },
  // NOAA OVATION aurora: probability 0-100 on a 1-degree grid, ~30-90 min ahead (Forecast Time); Kp from the planetary index feed.
  emscfelt: { perm: ['emsc-seismicportal-eu'], url: 'https://www.seismicportal.eu/testimonies-ws/api/search?minnbtestimonies=10&limit=100&format=json', read: (d) => emscRows(d) },
  drought: { perm: ['us-drought-monitor-unl-edu'], text: true, get url() { const t = new Date(); return 'https://usdmdataservices.unl.edu/api/USStatistics/GetDroughtSeverityStatisticsByAreaPercent?aoi=us&statisticsType=1&startdate=' + usd(new Date(t - 28 * 864e5)) + '&enddate=' + usd(t); }, read: droughtRows },
  aurora: { perm: ['noaa-swpc-ovation-aurora-services-swpc-noaa-gov'], url: 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json', read: auroraRows },
  wind: { perm: ['noaa-gfs-wind-noaa-gfs-bdp-pds-s3-amazonaws-com'], url: MAP + 'wind/manifest', read: (d) => { if (d.unavailable || !d.cycle?.validIso) throw new Error('wind: unavailable'); return { asof: iso(d.fetchedAt), rows: [{ model: s(d.model).toUpperCase(), run: iso(d.cycle.runIso), valid: iso(d.cycle.validIso) }] }; } },
  fires: { perm: ['nifc-wfigs-wildland-fire-interagency-geospatial-services-arcgis-feature-service'], url: MAP + 'fire-perimeters', mayBeEmpty: true, read: (d) => ({ asof: iso(d.fetchedAt), rows: list(d.rows, 'fires').map((r) => ({ name: s(r.name), state: s(r.state).replace('US-', ''), county: s(r.county), acres: num(r.acres), contained: num(r.containedPct), updated: iso(r.updatedTime), rings: rings(r.polygons), ...centre(r.polygons) })).filter((r) => r.name && r.updated && r.lat !== undefined).sort((a, b) => b.updated.localeCompare(a.updated)) }) },
  heat: { perm: ['nasa-firms-active-fires'], url: MAP + 'firms', read: (d) => ({ asof: iso(d.fetchedAt), rows: list(d.sources, 'heat').filter((x) => x.ok).map((x) => ({ source: s(x.source, 40), n: num(x.count) })) }) },
  launches: { perm: ['the-space-devs-launch-library-2-v2-3'], url: MAP + 'launches', read: (d) => ({ asof: null, rows: list(d.results, 'launches').map((r) => ({ name: s(r.name), status: s(r.status?.name, 60), net: iso(r.net), provider: s(r.launch_service_provider?.name, 80), pad: s(r.pad?.location?.name, 100), lat: num(+r.pad?.latitude), lon: num(+r.pad?.longitude), landing: (r.rocket?.launcher_stage || []).map((x) => x.landing).filter((l) => l && l.attempt !== false).map((l) => (l.success === true ? 'Landed on ' : l.success === false ? 'Landing failed at ' : 'Landing planned at ') + (l.landing_location?.name || 'an unnamed site')).map((x) => s(x, 120)).join('; ') || null })).filter((r) => r.name && r.net).sort((a, b) => b.net.localeCompare(a.net)) }) },
  stations: {
    perm: ['celestrak'], url: MAP + 'celestrak/stations', text: true,
    read: (t) => {
      if (/^\s*</.test(t)) throw new Error('stations: a web page');
      // 12-17: the engine's /api/celestrak/stations answers CelesTrak OMM JSON; the old static copy served three-line text (kept below).
      if (/^\s*\[/.test(t)) {
        const rows = list(JSON.parse(t), 'stations').map((o) => ({ name: s(o.OBJECT_NAME), id: String(o.NORAD_CAT_ID ?? ''), tilt: num(+o.INCLINATION), minutes: +o.MEAN_MOTION > 0 ? Math.round(1440 / +o.MEAN_MOTION) : null, epoch: iso(Date.parse(o.EPOCH + 'Z')), ...(o.NORAD_CAT_ID === 25544 ? { omm: JSON.stringify(o) } : {}) }));
        return { asof: rows.map((r) => r.epoch).filter(Boolean).sort().at(-1) ?? null, rows };
      }
      const l = t.split(/\r?\n/).filter((x) => x.trim()), rows = [];
      for (let i = 0; i + 2 < l.length; i += 3) {
        if (!l[i + 1].startsWith('1 ') || !l[i + 2].startsWith('2 ')) throw new Error('stations: not orbit lines');
        const day = +l[i + 1].slice(18, 32), mm = +l[i + 2].slice(52, 63);
        rows.push({ name: s(l[i]), id: l[i + 1].slice(2, 7).trim(), tilt: num(+l[i + 2].slice(8, 16)), minutes: mm > 0 ? Math.round(1440 / mm) : null, epoch: iso(Date.UTC(2000 + Math.floor(day / 1000), 0, 1) + (day % 1000 - 1) * 864e5), ...(l[i + 1].slice(2, 7).trim() === '25544' ? { l1: l[i + 1].trim(), l2: l[i + 2].trim() } : {}) });
      }
      return { asof: rows.map((r) => r.epoch).filter(Boolean).sort().at(-1) ?? null, rows };
    },
  },
  airspace: {
    perm: ['faa-special-use-airspace-services6-arcgis-com-featureserver-special-use-airspace'], url: MAP + 'drone-airspace',
    read: (d) => {
      const all = list(d.rows, 'airspace');
      return { asof: iso(d.fetchedAt), total: all.length, byState: top(tally(all, (r) => s(r.state, 2)), 60), rows: all.filter((r) => r.typeCode === 'P').map((r) => ({ name: s(r.name, 40), place: s(r.city, 80), state: s(r.state, 2), low: s(r.lowerAltitude, 30), high: s(r.upperAltitude, 30), times: s(r.timesOfUse, 80) })).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })) };
    },
  },
  wrecks: {
    perm: ['emodnet-human-activities-ship-wrecks-ows-emodnet-humanactivities-eu-wfs-layer-em', 'wikidata-shipwrecks-query-wikidata-org-sparql'], url: MAP + 'shipwrecks',
    read: (d) => {
      const all = list(d.records, 'wrecks');
      return { asof: iso(d.fetchedAt), total: all.length, rows: all.map((r) => ({ name: s(r.name) || 'Shipwreck, name unknown', type: s(r.vesselType, 60), year: Number.isInteger(r.year) ? r.year : null, lat: num(r.lat), lon: num(r.lon), url: /^https:\/\/en\.wikipedia\.org\//.test(r.url || '') ? s(r.url, 200) : '' })).filter((r) => r.lat !== null && r.lon !== null).sort((a, b) => (b.year ?? -1e9) - (a.year ?? -1e9)) }; // 12-12: every wreck with a position (EMODnet + Wikidata, 7,979 listed; no name = "name unknown"), not only the 311 with an English article and a year
    },
  },
  cyclones: {
    perm: ['noaa-nhc-cphc-advisories-www-nhc-noaa-gov-currentstorms-json-the-mapservices-wea', 'joint-typhoon-warning-center-jtwc-warnings-www-metoc-navy-mil-jtwc-rss-jtwc-rss-'], url: MAP + 'cyclones', mayBeEmpty: true,
    read: (d) => { if (d.unavailable) throw new Error('cyclones: unavailable'); return { asof: iso(d.fetchedAt), rows: list(d.storms, 'cyclones').map((r) => ({ name: s(r.name, 60), kind: s(r.classification, 10), basin: s(r.basin, 10), agency: s(r.agency, 10).toUpperCase(), wind: num(r.windKt), pressure: num(r.pressureHpa), at: iso(r.positionAt), lat: num(r.position?.latitude), lon: num(r.position?.longitude), url: /^https:\/\//.test(r.advisoryUrl || '') ? s(r.advisoryUrl, 200) : '' })).filter((r) => r.name && r.at && r.lat !== null && r.lon !== null).sort((a, b) => (b.wind ?? 0) - (a.wind ?? 0)) }; },
  },
  // GDELT event records via GEV's news proxy: the publisher's headline verbatim with its link; GDELT's computer-coded type is not used (wrong too often).
  news: {
    perm: ['gdelt-2-0-events-and-gkg-data-gdeltproject-org-gdeltv2-no-key-used-only-without-'], url: MAP + 'news/feed',
    read: (d) => {
      const rows = list(d.reports, 'news').filter((r) => r.geo?.mappable && r.geo.precision === 'city' && /^https:\/\//.test(r.url || '') && r.titled === 'page').map((r) => ({ headline: s(r.title, 300), place: s(r.geo.place, 80), publisher: s(r.publisher, 60), url: s(r.url, 300), time: iso(r.publishedAt), mentions: num(r.mentions), lat: num(r.geo.lat), lon: num(r.geo.lon) })).filter((r) => r.headline.length > 15 && r.place && r.time && r.lat !== null && r.lon !== null).sort((a, b) => (b.mentions ?? 0) - (a.mentions ?? 0));
      // 12-13 audit: the same story came twice (two outlets, same headline); keep the first of each normalised headline
      const seen = new Set(), uniq = rows.filter((r) => { const k = r.headline.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); return !seen.has(k) && seen.add(k); });
      return { asof: uniq.map((r) => r.time).sort().at(-1) ?? null, rows: uniq };
    },
  },
  // Acartia whale and dolphin sightings, Salish Sea (CC BY 4.0, provider credited). Engine way (ARCHITECTURE.md rule 1): read our copy of the engine's
  // /api/acartia/sightings (the live map server's own route); the engine fetches, caches, backs off, coarsens positions and drops unknown species and old rows.
  whales: {
    perm: ['acartia-acartia-io-api-v1-sightings-current'], url: MAP + 'acartia/sightings', mayBeEmpty: true,
    read: (d) => {
      const rows = list(d.rows, 'whales').map((r) => ({ kind: s(r.commonName, 40), n: null, time: iso(r.observedAt), by: s(r.provider?.entity || r.provider?.name, 60), lat: num(r.lat), lon: num(r.lon) })).filter((r) => r.kind && r.time && r.lat !== null && r.lon !== null).sort((a, b) => b.time.localeCompare(a.time));
      return { asof: iso(d.fetchedAt), rows };
    },
  },
  radio: {
    perm: ['radio-browser'], url: MAP + 'radio/stations',
    read: (d) => { const all = list(d.stations, 'radio').filter((r) => r.name && r.country); return { asof: null, total: all.length, rows: top(tally(all, (r) => s(r.country, 60)), 60), langs: top(tally(all.flatMap((r) => (r.languages || []).slice(0, 1).map((l) => ({ l }))), (x) => s(x.l, 30)), 15), pts: all.filter((r) => /^https:\/\/[^\s"<>]+$/.test(r.streamUrl || '') && num(r.lat) !== null && num(r.lon) !== null).map((r) => ({ name: s(r.name, 80), country: s(r.country, 60), lang: s((r.languages || [])[0], 30), tags: (r.tags || []).slice(0, 3).map((t) => s(t, 30)).join(', '), codec: s(r.codec, 10), kbps: num(r.bitrate), stream: r.streamUrl, home: /^https?:\/\//.test(r.homepage || '') ? s(r.homepage, 200) : null, lat: num(r.lat), lon: num(r.lon) })) }; },
  },
  ships: {
    perm: ['digitraffic-marine-ais'], urls: ['https://meri.digitraffic.fi/api/ais/v1/locations', 'https://meri.digitraffic.fi/api/ais/v1/vessels'], headers: { 'Digitraffic-User': 'godsatlas.com' },
    read: ([loc, ves]) => {
      const meta = new Map(list(ves, 'ships').map((v) => [v.mmsi, v]));
      const kind = (t) => (t >= 60 && t < 70 ? 'Passenger' : t >= 70 && t < 80 ? 'Cargo' : t >= 80 && t < 90 ? 'Tanker' : t === 30 ? 'Fishing' : t === 52 ? 'Tug' : t === 36 || t === 37 ? 'Sailing or pleasure' : 'Other');
      const all = list(loc.features, 'ships').map((f) => { const m = meta.get(f.mmsi) || {}; return { name: s(m.name, 40), kind: kind(m.shipType), knots: num(f.properties?.sog), to: s(m.destination, 40), lon: num(f.geometry?.coordinates?.[0]), lat: num(f.geometry?.coordinates?.[1]), at: iso(f.properties?.timestampExternal) }; }).filter((r) => r.lat !== null && r.lon !== null && r.at);
      const moving = all.filter((r) => r.name && r.knots !== null && r.knots >= 1 && r.knots < 60);
      return { asof: iso(loc.dataUpdatedTime) || all.map((r) => r.at).sort().at(-1), total: all.length, byKind: top(tally(all, (r) => r.kind), 10), rows: moving.sort((a, b) => b.knots - a.knots) };
    },
  },
  flights: {
    serial: true,
    perm: ['adsb-lol', 'adsb-lol-point-api'], urls: HUBS.map((h) => `https://api.adsb.lol/v2/lat/${h.lat}/lon/${h.lon}/dist/40`),
    read: (all) => {
      const seen = new Set(), rows = [];
      all.forEach((d, i) => { for (const a of list(d.ac, 'flights')) { if (seen.has(a.hex) || (a.dbFlags & 1) || !Number.isFinite(a.alt_baro) || !s(a.flight, 10)) continue; seen.add(a.hex); rows.push({ flight: s(a.flight, 10), type: s(a.t, 8), feet: a.alt_baro, knots: num(a.gs), hub: HUBS[i].name, lat: num(a.lat), lon: num(a.lon) }); } });
      return { asof: iso(Math.min(...all.map((d) => d.now))), rows: rows.filter((r) => r.lat !== null && r.lon !== null).sort((a, b) => a.feet - b.feet) };
    },
  },
  airquality: { perm: ['openaq-api-openaq-org-v3'], load: () => loadOpenAq(), read: (rows) => ({ asof: rows.map((r) => r.time).sort().at(-1) ?? null, rows: rows.sort((a, b) => b.pm25 - a.pm25) }) },
  // live planes over each indexed city (centre = mean of its cameras); the list is read from pages.mjs so it never drifts
  cityplanes: {
    serial: true,
    perm: ['adsb-lol', 'adsb-lol-point-api'],
    get cities() {
      const keys = [...readFileSync(join(ROOT, 'site', 'src', 'lib', 'pages.mjs'), 'utf8').match(/INDEXED_CITIES = new Set\(\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
      const cams = JSON.parse(readFileSync(join(ROOT, 'data', 'camera-registry', 'cameras.json'), 'utf8'));
      const all = enrich(Array.isArray(cams) ? cams : cams.cameras, JSON.parse(readFileSync(join(ROOT, 'data', 'places.json'), 'utf8')).places);
      return keys.map((k) => { const [region, city] = k.split('/'); const c = all.filter((x) => x.regionSlug === region && x.city === city && Number.isFinite(x.lat)); return c.length ? { key: k, lat: +(c.reduce((a, x) => a + x.lat, 0) / c.length).toFixed(3), lon: +(c.reduce((a, x) => a + x.lon, 0) / c.length).toFixed(3) } : null; }).filter(Boolean);
    },
    get urls() { return this.cities.map((c) => `https://api.adsb.lol/v2/lat/${c.lat}/lon/${c.lon}/dist/15`); },
    read(all) {
      const cities = this.cities, rows = [];
      all.forEach((d, i) => { const ac = list(d.ac, 'cityplanes').filter((a) => !(a.dbFlags & 1) && Number.isFinite(a.alt_baro) && s(a.flight, 10)); rows.push({ key: cities[i].key, n: ac.length, top: ac.sort((a, b) => a.alt_baro - b.alt_baro).slice(0, 5).map((a) => ({ flight: s(a.flight, 10), type: s(a.t, 8), feet: a.alt_baro })) }); });
      return { asof: new Date(Math.max(...all.map((d) => num(d.now) || 0))).toISOString(), rows };
    },
  },
  caalerts: {
    perm: ['environment-and-climate-change-canada-msc-geomet-ogc-api'], url: 'https://api.weather.gc.ca/collections/weather-alerts/items?f=json&lang=en&limit=1000', mayBeEmpty: true,
    read: (d) => { const rows = list(d.features, 'caalerts').map((f) => ({ alert: s(f.properties?.alert_short_name_en || f.properties?.alert_name_en, 60), type: s(f.properties?.alert_type, 20), area: s(f.properties?.feature_name_en, 100), prov: s(f.properties?.province, 4), colour: s(f.properties?.risk_colour_en, 12), ends: iso(f.properties?.event_end_datetime || f.properties?.expiration_datetime), pub: iso(f.properties?.publication_datetime), ...centre(f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry?.coordinates]) })).filter((r) => r.alert && r.area && r.lat !== undefined); return { asof: rows.map((r) => r.pub).filter(Boolean).sort().at(-1) ?? null, rows: rows.sort((a, b) => (a.type === 'warning' ? 0 : 1) - (b.type === 'warning' ? 0 : 1) || a.prov.localeCompare(b.prov)) }; },
  },
  trains: {
    perm: ['vr-finland-rata-digitraffic-fi'], url: 'https://rata.digitraffic.fi/api/v1/train-locations/latest/', headers: { 'Digitraffic-User': 'godsatlas.com' },
    read: (d) => { const rows = list(d, 'trains').map((t) => ({ train: num(t.trainNumber), kmh: num(t.speed), lon: num(t.location?.coordinates?.[0]), lat: num(t.location?.coordinates?.[1]), at: iso(t.timestamp) })).filter((r) => r.train !== null && r.lat !== null && r.lon !== null && r.at); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows: rows.sort((a, b) => (b.kmh ?? 0) - (a.kmh ?? 0)) }; },
  },
  // US trains: MBTA commuter rail and subway, SEPTA Regional Rail; one row per moving train
  trainsus: {
    perm: ['mbta-rail-cdn-mbta-com', 'septa-regional-rail-www3-septa-org-github-com'], urls: ['https://cdn.mbta.com/realtime/VehiclePositions_enhanced.json', 'https://www3.septa.org/api/TrainView/index.php'],
    read: ([m, p]) => {
      const mb = list(m?.entity, 'mbta').map((e) => e.vehicle).filter((v) => /^(CR-|Red|Orange|Blue|Mattapan|Green)/.test(v?.trip?.route_id || '')).map((v) => ({ city: 'Boston', train: s(v.vehicle?.label, 20), line: s(v.trip.route_id.replace(/^CR-/, '') + (v.trip.route_id.startsWith('CR-') ? ' Line' : ' Line'), 40), kmh: v.position?.speed == null ? null : Math.round(v.position.speed * 3.6), lat: num(v.position?.latitude), lon: num(v.position?.longitude), at: iso((v.timestamp || 0) * 1000) }));
      const se = list(p, 'septa').map((t) => ({ city: 'Philadelphia', train: s(t.trainno, 20), line: s(t.line, 40), to: s(t.dest, 60), late: num(t.late), kmh: null, lat: num(+t.lat), lon: num(+t.lon), at: null }));
      const rows = [...mb, ...se].filter((r) => r.train && r.lat !== null && r.lon !== null);
      return { asof: mb.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows };
    },
  },
  // Boston buses (MBTA) and Philadelphia trolleys (SEPTA trolley routes only)
  transitus: {
    perm: ['mbta-massdot-cdn-mbta-com', 'septa-trolleys-www3-septa-org-github-com'], urls: ['https://cdn.mbta.com/realtime/VehiclePositions_enhanced.json', 'https://www3.septa.org/api/TransitViewAll/index.php'],
    read: ([m, p]) => {
      const bus = list(m?.entity, 'mbta').map((e) => e.vehicle).filter((v) => v?.trip?.route_id && !/^(CR-|Red|Orange|Blue|Mattapan|Green)/.test(v.trip.route_id)).map((v) => ({ city: 'Boston', kind: 'Bus', route: s(v.trip.route_id, 20), id: s(v.vehicle?.label, 20), lat: num(v.position?.latitude), lon: num(v.position?.longitude), at: iso((v.timestamp || 0) * 1000) }));
      const TROLLEY = /^(10|11|13|34|36|101|102|D1|D2|T1|T2|T3|T4|T5)$/;
      const trol = (Array.isArray(p?.routes) ? p.routes : []).flatMap((o) => Object.entries(o || {})).filter(([r]) => TROLLEY.test(r)).flatMap(([r, vs]) => (Array.isArray(vs) ? vs : []).map((v) => ({ city: 'Philadelphia', kind: 'Trolley', route: s(r, 20), id: s(v.label, 20), to: s(v.destination, 60), late: num(v.late), lat: num(+v.lat), lon: num(+v.lng), at: null })));
      const rows = [...bus, ...trol].filter((r) => r.id && r.lat !== null && r.lon !== null);
      return { asof: bus.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows };
    },
  },
  // city bike stations: bikes and free docks now (Oslo, Bergen, Trondheim; Urban Sharing GBFS, NLOD 2.0)
  bikes: {
    perm: ['oslo-bergen-trondheim-bysykkel-urban-sharing-gbfs-urbansharing-com', 'bicing-barcelona-publicbikesystem-net', 'bicimad-madrid-publicbikesystem-net'], headers: { 'Client-Identifier': 'godsatlas-bikes' },
    urls: ["https://gbfs.urbansharing.com/oslobysykkel.no/station_information.json","https://gbfs.urbansharing.com/oslobysykkel.no/station_status.json","https://gbfs.urbansharing.com/bergenbysykkel.no/station_information.json","https://gbfs.urbansharing.com/bergenbysykkel.no/station_status.json","https://gbfs.urbansharing.com/trondheimbysykkel.no/station_information.json","https://gbfs.urbansharing.com/trondheimbysykkel.no/station_status.json","https://barcelona.publicbikesystem.net/customer/gbfs/v2/en/station_information","https://barcelona.publicbikesystem.net/customer/gbfs/v2/en/station_status","https://madrid.publicbikesystem.net/customer/gbfs/v2/en/station_information","https://madrid.publicbikesystem.net/customer/gbfs/v2/en/station_status"],
    read: (all) => {
      const CITY = ['Oslo', 'Bergen', 'Trondheim', 'Barcelona', 'Madrid'], rows = [];
      for (let i = 0; i < CITY.length; i++) {
        const info = list(all[2 * i]?.data?.stations, 'bikes'), stat = new Map(list(all[2 * i + 1]?.data?.stations, 'bikes').map((x) => [x.station_id, x]));
        for (const x of info) { const st = stat.get(x.station_id); if (!st || st.is_installed === false) continue; rows.push({ city: CITY[i], name: s(x.name, 80), bikes: num(st.num_bikes_available), docks: num(st.num_docks_available), lat: num(x.lat), lon: num(x.lon), at: iso((st.last_reported || 0) * 1000) }); }
      }
      const ok = rows.filter((r) => r.name && r.lat !== null && r.lon !== null);
      return { asof: ok.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows: ok };
    },
  },
  // NASA EONET: natural events still open, latest position of each
  eonet: {
    perm: ['nasa-eonet-open-natural-events-nasa-eonet-events-eonet-gsfc-nasa-gov'], url: 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=30',
    read: (d) => { const rows = list(d?.events, 'eonet').map((e) => { const g = (e.geometry || []).filter((x) => x.type === 'Point').at(-1); return { title: s(e.title, 120), kind: s(e.categories?.[0]?.title, 40), size: g?.magnitudeValue == null ? null : s(g.magnitudeValue + ' ' + (g.magnitudeUnit || ''), 30), at: iso(g?.date), lon: num(g?.coordinates?.[0]), lat: num(g?.coordinates?.[1]), url: s(e.sources?.[0]?.url, 300) }; }).filter((r) => r.title && r.at && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows }; },
  },
  // US volcanoes above normal (USGS HANS): alert level, colour code, latest notice; position from each volcano's own record
  volcanoes: {
    perm: ['usgs-volcano-alerts-hans'], url: 'https://volcanoes.usgs.gov/hans-public/api/volcano/getElevatedVolcanoes',
    load: async () => { const H = 'https://volcanoes.usgs.gov/hans-public/api/volcano/'; const get = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }; const el = await get(H + 'getElevatedVolcanoes'); const out = []; for (const v of list(el, 'volcanoes')) { const d = await get(H + 'getVolcano/' + encodeURIComponent(v.vnum)); out.push({ ...v, latitude: d.latitude, longitude: d.longitude, region: d.region, elev: d.elevation_meters, threat: d.nvews_threat, img: d.volcano_image_url }); } return out; },
    read: (all) => { const rows = all.map((v) => ({ name: s(v.volcano_name, 80), level: s(v.alert_level, 20), colour: s(v.color_code, 20), observatory: s(v.obs_fullname, 80), region: s(v.region, 60), at: iso(Date.parse(String(v.sent_utc).replace(' ', 'T') + 'Z')), url: s(v.notice_url, 300), elev: num(+v.elev), threat: s(v.threat, 30), img: /^https:\/\/volcanoes\.usgs\.gov\/\S+\.(jpe?g|png)$/i.test(v.img || '') ? v.img : null, lat: num(v.latitude), lon: num(v.longitude) })).filter((r) => r.name && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows }; },
  },
  // tides: every NOAA tidal water-level station with its next high and low tide (one predictions request per station, 4 at a time)
  tides: {
    perm: ['us-tide-stations-noaa-co-ops-noaa-tide-stations-api-tidesandcurrents-noaa-gov'],
    load: async () => {
      const get = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
      const st = list((await get('https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=waterlevels')).stations, 'tides').filter((x) => x.tidal);
      const d0 = new Date(), ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, ''), end = new Date(Date.now() + 2 * 864e5), out = [];
      for (let i = 0; i < st.length; i += 4) await Promise.all(st.slice(i, i + 4).map(async (x) => { try { const p = list((await get(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&station=${x.id}&begin_date=${ymd(d0)}&end_date=${ymd(end)}&datum=MLLW&time_zone=gmt&units=metric&interval=hilo&format=json&application=godsatlas`)).predictions, 'tides'); out.push({ x, p }); } catch {} }));
      return out;
    },
    read: (all) => { const now = Date.now(); const rows = all.map(({ x, p }) => { const nx = (k) => p.map((q) => ({ t: Date.parse(q.t.replace(' ', 'T') + 'Z'), m: num(+q.v), k: q.type })).find((q) => q.k === k && q.t > now); const h = nx('H'), l = nx('L'); return { id: s(x.id, 12), name: s(x.name, 80), state: s(x.state, 4), lat: num(x.lat), lon: num(x.lng), high: h ? iso(h.t) : null, highM: h ? h.m : null, low: l ? iso(l.t) : null, lowM: l ? l.m : null }; }).filter((r) => r.name && r.lat !== null && r.lon !== null && (r.high || r.low)); return { asof: new Date(now).toISOString(), rows }; },
  },
  // every volcano active in the last ~11,700 years (Smithsonian GVP Volcanoes of the World, CC0)
  gvp: {
    perm: ['holocene-volcanoes-smithsonian-gvp-gvp-holocene-volcanoes-webservices-volcano-si'], url: 'https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=GVP-VOTW:Smithsonian_VOTW_Holocene_Volcanoes&outputFormat=application/json',
    read: (d) => ({ asof: null, rows: list(d?.features, 'gvp').map((f) => ({ vn: num(f.properties?.Volcano_Number), name: s(f.properties?.Volcano_Name, 80), type: s(f.properties?.Primary_Volcano_Type, 60), country: s(f.properties?.Country, 60), last: num(f.properties?.Last_Eruption_Year), photo: (() => { const p = f.properties || {}, u = String(p.Primary_Photo_Link || ''), cr = String(p.Primary_Photo_Credit || ''); return /^https:\/\/volcano\.si\.edu\/gallery\/photos\/[\w-]+\.jpe?g$/i.test(u) && /U\.\s?S\.\s?Geological Survey|\bUSGS\b|\bNASA\b|\bNOAA\b/.test(cr) ? { url: u, by: s(cr, 140) } : null; })(), lon: num(f.geometry?.coordinates?.[0]), lat: num(f.geometry?.coordinates?.[1]) })).filter((r) => r.name && r.vn !== null && r.lat !== null && r.lon !== null) }),
  },
  // tsunami messages from both US warning centres (warning, advisory, watch, information), last 30 days
  tsunami: {
    perm: ['nws-tsunami-warning-centers'], urls: ['https://www.tsunami.gov/events/xml/PAAQAtom.xml', 'https://www.tsunami.gov/events/xml/PHEBAtom.xml'], text: true,
    read: (feeds) => {
      const tag = (e, t) => (e.match(new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>')) || [])[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || '';
      const field = (e, k) => (tag(e, 'summary').match(new RegExp(k + ':\\s*([^*]+?)(?=\\s+(Bulletin|Preliminary|Lat/Lon|Affected|Note|Definition)|$)')) || [])[1]?.trim() || '';
      const rows = feeds.flatMap((t, i) => String(t).split('<entry>').slice(1).map((e) => ({ centre: i ? 'Pacific Tsunami Warning Center' : 'National Tsunami Warning Center', place: s(tag(e, 'title'), 120), category: s(field(e, 'Category'), 40), mag: s(field(e, 'Preliminary Magnitude'), 20), note: s((tag(e, 'summary').match(/Note:\s*\*?\s*([^.]*\.)/) || [])[1], 160), at: iso(tag(e, 'updated')), lat: num(+tag(e, 'geo:lat')), lon: num(+tag(e, 'geo:long')), url: s((e.match(/rel="alternate"[^>]*href="([^"]+)"/) || [])[1], 300) })))
        .filter((r) => r.place && r.at && r.lat !== null && r.lon !== null && Date.now() - Date.parse(r.at) < 30 * 864e5);
      return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows };
    },
  },
  // England flood alerts and warnings in force (Environment Agency), placed at each flood area's centre
  floodeng: {
    perm: ['ea-flood-monitoring-england'],
    load: async () => { const get = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }; const fl = list((await get('https://environment.data.gov.uk/flood-monitoring/id/floods')).items, 'floodeng'); const out = []; for (const f of fl) { try { const a = (await get('https://environment.data.gov.uk/flood-monitoring/id/floodAreas/' + encodeURIComponent(f.floodAreaID))).items; let g = null; try { g = (await get(String(f.floodArea?.polygon || '').replace(/^http:/, 'https:'))).features?.[0]?.geometry; } catch {} out.push({ ...f, lat: a?.lat, long: a?.long, geometry: g }); } catch {} } return out; },
    read: (all) => { const rows = all.filter((f) => f.severityLevel && f.severityLevel <= 3).map((f) => ({ area: s(f.description, 120), county: s(f.floodArea?.county, 120), severity: s(f.severity, 40), level: num(f.severityLevel), message: s(f.message, 300), at: iso(f.timeMessageChanged || f.timeRaised), id: s(f.floodAreaID, 40), lat: num(f.lat), lon: num(f.long), rings: areaRings(f.geometry) })).filter((r) => r.area && r.lat !== null && r.lon !== null); return { asof: new Date().toISOString(), rows }; },
  },
  // large and medium airports worldwide (OurAirports, public domain)
  airports: {
    perm: ['ourairports-data'], url: 'https://davidmegginson.github.io/ourairports-data/airports.csv', text: true,
    read: (t) => {
      const row = (l) => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
      const L = String(t).split(/\r?\n/).filter(Boolean), h = row(L[0]), ix = (k) => h.indexOf(k);
      if (ix('type') < 0 || ix('latitude_deg') < 0) throw new Error('airports: unexpected columns');
      const rows = L.slice(1).map(row).filter((c) => c[ix('type')] === 'large_airport' || c[ix('type')] === 'medium_airport').map((c) => ({ name: s(c[ix('name')], 100), big: c[ix('type')] === 'large_airport', iata: s(c[ix('iata_code')], 4), icao: s(c[ix('icao_code')], 5), city: s(c[ix('municipality')], 60), country: s(c[ix('iso_country')], 3), scheduled: c[ix('scheduled_service')] === 'yes', lat: num(+c[ix('latitude_deg')]), lon: num(+c[ix('longitude_deg')]) })).filter((r) => r.name && r.lat !== null && r.lon !== null);
      return { asof: null, rows };
    },
  },
  // fixed citizen radiation sensors that reported in the last 48 h, latest reading each (Safecast device list, CC0); counts per minute as reported, not converted
  // (the measurements API returns the oldest 1,000 rows first and cannot sort, so it only covered ~90 min of mobile logs, 2026-12-08)
  safecast: {
    perm: ['safecast-measurements'], url: 'https://tt.safecast.org/devices',
    read: (d) => { const rows = list(d, 'safecast').map((x) => { const k = Object.keys(x).find((key) => /^lnd_/.test(key) && Number.isFinite(x[key])); return k && { cpm: num(x[k]), place: s([x.loc_name, x.loc_country].filter(Boolean).join(', '), 80), at: iso(x.when_captured), lat: num(x.loc_lat), lon: num(x.loc_lon) }; }).filter((r) => r && r.at && Date.now() - Date.parse(r.at) < 2 * 864e5 && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows }; },
  },
  // German river gauges: level now and its state against the gauge's usual low/high water (PEGELONLINE)
  pegel: {
    perm: ['pegelonline-wsv'], url: 'https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations.json?includeTimeseries=true&includeCurrentMeasurement=true&timeseries=W',
    read: (d) => { const rows = list(d, 'pegel').map((x) => { const m = x.timeseries?.[0]?.currentMeasurement; return m && { name: s(x.longname, 60), river: s(x.water?.longname, 60), cm: num(m.value), state: s(m.stateMnwMhw, 20), at: iso(m.timestamp), lat: num(x.latitude), lon: num(x.longitude), id: s(x.number, 20) }; }).filter((r) => r && r.name && r.at && r.lat !== null && r.lon !== null && Date.now() - Date.parse(r.at) < 864e5); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows }; },
  },
  // weather balloons heard in the last 3 hours, latest position each (SondeHub, CC BY-SA 2.0)
  sondes: {
    perm: ['sondehub-radiosondes'], url: 'https://api.v2.sondehub.org/sondes?last=10800',
    read: (d) => { const rows = Object.values(d && typeof d === 'object' ? d : {}).map((x) => ({ serial: s(x.serial, 20), type: s([x.manufacturer, x.subtype || x.type].filter(Boolean).join(' '), 40), m: num(Math.round(x.alt)), up: num(x.vel_v), tempC: num(x.temp), at: iso(x.datetime), lat: num(x.lat), lon: num(x.lon) })).filter((r) => r.serial && r.at && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows }; },
  },
  // military aircraft broadcasting their position now (adsb.lol /v2/mil)
  milair: {
    perm: ['adsb-lol', 'plane-alert-db'], url: MAP + 'military', // engine way: the live map server's own /api/military
    read: (d) => { const PA = JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'plane-alert.json'), 'utf8')).rows; const rows = list(d?.ac, 'milair').map((a) => ({ pa: PA[String(a.hex || '').toLowerCase()] || null, flight: s(String(a.flight || '').trim(), 12), reg: s(a.r, 16), type: s(a.t, 12), feet: typeof a.alt_baro === 'number' ? a.alt_baro : null, knots: num(a.gs == null ? null : Math.round(a.gs)), squawk: s(a.squawk, 6), lat: num(a.lat), lon: num(a.lon) })).filter((r) => r.lat !== null && r.lon !== null); return { asof: iso(d?.now), rows }; },
  },
  // Germany weather warnings in force, one per county and warning, at the county's centre (DWD, CC BY 4.0)
  dwdwarn: {
    perm: ['dwd-warnings-geoserver'], url: 'https://maps.dwd.de/geoserver/dwd/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=dwd:Warnungen_Landkreise&outputFormat=application/json',
    read: (d) => { const ring = (g) => (g?.type === 'Polygon' ? g.coordinates[0] : g?.type === 'MultiPolygon' ? g.coordinates.flatMap((p) => p[0]) : []); const rows = list(d?.features, 'dwdwarn').map((f) => { const p = f.properties || {}, pts = ring(f.geometry); return { event: s(p.EVENT, 60), headline: s(p.HEADLINE, 160), area: s(p.AREADESC, 100), severity: s(p.SEVERITY, 20), ends: iso(p.EXPIRES), lat: pts.length ? +(pts.reduce((t, q) => t + q[1], 0) / pts.length).toFixed(3) : null, lon: pts.length ? +(pts.reduce((t, q) => t + q[0], 0) / pts.length).toFixed(3) : null, rings: outerRings(f.geometry) }; }).filter((r) => r.event && r.lat !== null && r.lon !== null); return { asof: new Date().toISOString(), rows }; },
  },
  // UNESCO World Heritage sites (Wikidata heritage designation Q9259), one dot per site (Wikidata, CC0)
  heritage: {
    perm: ['wikidata-sparql'], url: "https://query.wikidata.org/sparql?format=json&query=SELECT%20%3Fs%20%3FsLabel%20%3Fcoord%20%3FcLabel%20WHERE%20%7B%20%3Fs%20wdt%3AP1435%20wd%3AQ9259%3B%20wdt%3AP625%20%3Fcoord.%20OPTIONAL%20%7B%20%3Fs%20wdt%3AP17%20%3Fc%20%7D%20SERVICE%20wikibase%3Alabel%20%7B%20bd%3AserviceParam%20wikibase%3Alanguage%20%22en%2Cmul%2Cfr%2Ces%2Cde%2Cit%2Cpt%2Cru%2Czh%2Cja%2Car%22.%20%7D%20%7D", headers: { Accept: 'application/sparql-results+json' },
    read: (d) => { const by = new Map(); for (const b of list(d?.results?.bindings, 'heritage')) { const id = String(b.s?.value || '').split('/').pop(), m = String(b.coord?.value || '').match(/Point\(([-\d.]+) ([-\d.]+)\)/); if (!id || !m || by.has(id)) continue; by.set(id, { id: s(id, 16), name: s(b.sLabel?.value, 100), country: s(b.cLabel?.value, 60), lon: num(+(+m[1]).toFixed(3)), lat: num(+(+m[2]).toFixed(3)) }); } const rows = [...by.values()].filter((r) => r.name && !/^Q\d+$/.test(r.name) && r.lat !== null && r.lon !== null); return { asof: null, rows }; },
  },
  // nuclear power plants from Wikidata (CC0): name, country, status, capacity; duplicates from several statuses are merged
  nuclear: {
    perm: ['wikidata-sparql'], url: 'https://query.wikidata.org/sparql?format=json&query=SELECT%20%3Fp%20%3FpLabel%20%3Fc%20%3FcountryLabel%20%3Fcap%20%3FstatusLabel%20WHERE%20%7B%20%3Fp%20wdt%3AP31%2Fwdt%3AP279*%20wd%3AQ134447%3B%20wdt%3AP625%20%3Fc.%20OPTIONAL%7B%3Fp%20wdt%3AP17%20%3Fcountry%7D%20OPTIONAL%7B%3Fp%20wdt%3AP2109%20%3Fcap%7D%20OPTIONAL%7B%3Fp%20wdt%3AP5817%20%3Fstatus%7D%20SERVICE%20wikibase%3Alabel%20%7B%20bd%3AserviceParam%20wikibase%3Alanguage%20%22en%2Cmul%2Cfr%2Ces%2Cde%2Cit%2Cpt%2Cru%2Czh%2Cja%2Car%22.%20%7D%20%7D',
    read: (d) => { const by = new Map(); for (const b of list(d?.results?.bindings, 'nuclear')) { const id = String(b.p?.value || '').split('/').pop(), m = String(b.c?.value || '').match(/Point\(([-\d.]+) ([-\d.]+)\)/); if (!/^Q\d+$/.test(id) || !m) continue; const e = by.get(id) || { id, name: s(b.pLabel?.value, 100), country: s(b.countryLabel?.value, 60), mw: null, status: [], lat: Math.round(+m[2] * 1000) / 1000, lon: Math.round(+m[1] * 1000) / 1000 }; const cap = num(+b.cap?.value); if (cap && (!e.mw || cap > e.mw)) e.mw = Math.round(cap); const st = s(b.statusLabel?.value, 50); if (st && !e.status.includes(st)) e.status.push(st); by.set(id, e); } const rows = [...by.values()].filter((r) => r.name && !/^Q\d+$/.test(r.name)).map((r) => ({ ...r, status: r.status.join(', ') })); return { asof: null, rows }; },
  },
  // France: the 1,500 cheapest stations for diesel now, with petrol prices (prix-carburants, Licence Ouverte 2.0); the full list is ~9,800 stations
  fuelfr: {
    perm: ['prix-carburants-france'], url: 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/exports/json?select=id,latitude,longitude,ville,adresse,gazole_prix,gazole_maj,sp95_prix,e10_prix,sp98_prix',
    read: (d) => { const all = list(d, 'fuelfr').filter((x) => Number.isFinite(x.gazole_prix) && x.gazole_maj && Date.now() - Date.parse(x.gazole_maj) < 7 * 864e5).map((x) => ({ id: s(String(x.id), 12), town: s(x.ville, 60), address: s(x.adresse, 100), diesel: num(x.gazole_prix), e10: num(x.e10_prix), sp95: num(x.sp95_prix), sp98: num(x.sp98_prix), at: iso(x.gazole_maj), lat: num(+x.latitude / 1e5), lon: num(+x.longitude / 1e5) })).filter((r) => r.lat !== null && r.lon !== null && Math.abs(r.lat) <= 90); const med = [...all].sort((a, b) => a.diesel - b.diesel)[all.length >> 1]?.diesel ?? null; const rows = [...all].sort((a, b) => a.diesel - b.diesel); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, total: all.length, median: med, rows }; },
  },
  // bright meteors (peak magnitude -1 or brighter) seen by the Global Meteor Network yesterday; columns read by header name
  meteors: {
    perm: ['gmn-trajectories'], url: 'https://globalmeteornetwork.org/data/traj_summary_data/daily/traj_summary_yesterday.txt', text: true,
    read: (t) => {
      const L = String(t).split(/\r?\n/), h1 = (L[1] || '').split(';').map((x) => x.trim()), h2 = (L[2] || '').split(';').map((x) => x.trim()), col = (a, b) => h1.findIndex((x, i) => x === a && (!b || h2[i] === b));
      const c = { time: col('Beginning', 'UTC Time'), code: col('IAU', 'code'), lat: col('LatBeg'), lon: col('LonBeg'), ht: col('HtBeg'), mag: col('Peak', 'AbsMag'), dur: col('Duration'), st: col('Num', 'stat') };
      if (Object.values(c).some((i) => i < 0)) throw new Error('meteors: unexpected columns');
      const rows = L.filter((l) => l && !l.startsWith('#')).map((l) => l.split(';').map((x) => x.trim())).filter((r) => r.length > c.st).map((r) => ({ at: iso(r[c.time].replace(' ', 'T') + 'Z'), shower: r[c.code] && r[c.code] !== '...' ? s(r[c.code], 6) : null, mag: num(+r[c.mag]), km: num(Math.round(+r[c.ht])), sec: num(+(+r[c.dur]).toFixed(1)), stations: num(+r[c.st]), lat: num(+(+r[c.lat]).toFixed(2)), lon: num(+(+r[c.lon]).toFixed(2)) })).filter((r) => r.at && r.mag !== null && r.mag <= -1 && r.lat !== null && r.lon !== null);
      return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows };
    },
  },
  // world weather warnings by country (WMO SWIC): count, main event types and the issuing service; US, Canada and Germany have their own detailed layers
  wmowarn: {
    perm: ['wmo-swic'], urls: ['https://severeweather.wmo.int/json/wmo_all.json', 'https://severeweather.wmo.int/json/wmo_member.json'],
    read: ([w, m]) => {
      const mem = new Map(); for (const ra of list(m, 'wmowarn')) for (const x of ra.members || []) mem.set(String(x.mid), x);
      const by = new Map(); for (const a of list(w?.items || w, 'wmowarn')) { const x = mem.get(String(a.mid)); if (!x || /^(United States|Canada|Germany)/i.test(x.name || '')) continue; const e = by.get(a.mid) || { name: s(x.name, 60), dept: s(x.dept, 100), lat: num(x.lat), lon: num(x.lng), n: 0, ev: {}, last: '' }; e.n++; const k = s(a.event, 60); if (k) e.ev[k] = (e.ev[k] || 0) + 1; const t = iso(String(a.sent || '').replace(' ', 'T') + 'Z'); if (t && t > e.last) e.last = t; by.set(a.mid, e); }
      const rows = [...by.values()].filter((r) => r.lat !== null && r.lon !== null).map((r) => ({ name: r.name, dept: r.dept, n: r.n, top: Object.entries(r.ev).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + (v > 1 ? ' (' + v + ')' : '')).join(', '), at: r.last || null, lat: r.lat, lon: r.lon }));
      return { asof: new Date().toISOString(), rows };
    },
  },
  // US river gauges at action stage or above now (NWS): reading, flood stages and status
  rivflood: {
    perm: ['nws-river-gauges'], mayBeEmpty: true, url: "https://mapservices.weather.noaa.gov/eventdriven/rest/services/water/riv_gauges/MapServer/0/query?where=status%20in%20('action','minor','moderate','major')&outFields=gaugelid,status,location,waterbody,state,obstime,units,action,flood,moderate,major,observed,latitude,longitude&returnGeometry=false&f=json",
    read: (d) => { const rows = list(d?.features, 'rivflood').map((f) => f.attributes || {}).map((a) => ({ id: s(a.gaugelid, 12), status: s(a.status, 12), name: s(a.location, 80), river: s(a.waterbody, 80), state: s(a.state, 4), at: iso(String(a.obstime || '').replace(' ', 'T') + 'Z'), units: s(a.units, 6), obs: num(+a.observed), flood: +a.flood > 0 ? num(+a.flood) : null, moderate: +a.moderate > 0 ? num(+a.moderate) : null, major: +a.major > 0 ? num(+a.major) : null, lat: num(a.latitude), lon: num(a.longitude) })).filter((r) => r.id && r.status && r.at && Date.now() - Date.parse(r.at) < 12 * 36e5 && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? new Date().toISOString(), rows }; },
  },
  // coral reef heat stress at NOAA Coral Reef Watch virtual stations: alert level 0-7, degree heating weeks, sea temperature anomaly
  coral: {
    perm: ['noaa-coral-reef-watch'], url: 'https://coralreefwatch.noaa.gov/product/vs/vs_polygons.json',
    read: (d) => { const rows = list(d?.features, 'coral').filter((f) => f.geometry?.type === 'Point').map((f) => { const p = f.properties || {}; return { name: s(p.name, 80), level: num(+p.alert), dhw: num(+p.dhw), anom: num(+p.ssta), sst: num(+p.sst), date: s(p.date, 10), page: s(p.gauge_page, 80), lat: num(f.geometry.coordinates[1]), lon: num(f.geometry.coordinates[0]) }; }).filter((r) => r.name && r.level !== null && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.date).sort().at(-1) ? rows.map((r) => r.date).sort().at(-1) + 'T12:00:00Z' : null, rows }; },
  },
  // space weather now (NOAA SWPC): latest Kp, solar wind, today's NOAA scales and flare odds; a table, no places
  spacewx: {
    perm: ['noaa-swpc-ovation-aurora-services-swpc-noaa-gov'], urls: ['https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', 'https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json', 'https://services.swpc.noaa.gov/products/noaa-scales.json', 'https://services.swpc.noaa.gov/json/solar_probabilities.json'],
    read: ([kp, wind, sc, pr]) => {
      const k = list(kp, 'spacewx').filter((x) => x && Number.isFinite(+x.Kp)).at(-1), w = list(wind, 'spacewx')[0], now = sc?.['0'], p = [...list(pr, 'spacewx')].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
      const rows = [];
      if (k) rows.push({ what: 'Kp index (geomagnetic activity, 0 to 9; 5 or more is a storm)', now: String(+k.Kp), at: iso(k.time_tag + 'Z') });
      if (w && Number.isFinite(+w.proton_speed)) rows.push({ what: 'Solar wind speed', now: +w.proton_speed + ' km/s', at: iso(w.time_tag) });
      if (now) for (const [x, name] of [['R', 'Radio blackout (R1 to R5)'], ['S', 'Solar radiation storm (S1 to S5)'], ['G', 'Geomagnetic storm (G1 to G5)']]) rows.push({ what: name, now: now[x]?.Scale && now[x].Scale !== '0' ? x + now[x].Scale + ' (' + s(now[x].Text, 20) + ')' : 'None', at: iso(now.DateStamp + 'T' + now.TimeStamp + 'Z') });
      if (p) rows.push({ what: 'Chance of an M-class flare today', now: num(+p.m_class_1_day) + '%', at: iso(p.date + 'Z') }, { what: 'Chance of an X-class flare today', now: num(+p.x_class_1_day) + '%', at: iso(p.date + 'Z') });
      return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows };
    },
  },
  // public EV charging in Germany per district: stations, charge points, fast (50 kW+) stations; register is monthly, the CSV name carries its date
  // 12-14: the register is UTF-8 now; read as latin1 every umlaut broke (OberallgÃ¤u, Gemini review). UTF-8 first, latin1 only if not valid UTF-8.
  evde: {
    perm: ['bnetza-ladesaeulenregister'],
    load: async () => { const get = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }; const page = await (await get('https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/E-Mobilitaet/Ladesaeulenkarte/start.html')).text(); const u = page.match(/https:\/\/data\.bundesnetzagentur\.de\/[^"]+Ladesaeulenregister[^"]*\.csv/)?.[0]; if (!u) throw new Error('no CSV link on the page'); return { csv: csvText(await (await get(u)).arrayBuffer()), asof: u.match(/(\d{4}-\d{2}-\d{2})\.csv$/)?.[1] }; },
    read: ({ csv, asof }) => { const by = new Map(); for (const line of csv.split(/\r?\n/)) { const c = line.split(';'); if (c.length < 17 || c[3] !== 'In Betrieb') continue; const lat = +c[15].replace(',', '.'), lon = +c[16].replace(',', '.'), kw = +c[6].replace(',', '.'), k = c[13].trim(); if (!k || !Number.isFinite(lat) || !Number.isFinite(lon) || lat < 47 || lat > 55.2 || lon < 5.5 || lon > 15.5) continue; const e = by.get(k) || { name: s(k, 80), state: s(c[14], 40), n: 0, pts: 0, fast: 0, la: 0, lo: 0 }; e.n++; e.pts += +c[5] || 0; if (kw >= 50) e.fast++; e.la += lat; e.lo += lon; by.set(k, e); } const rows = [...by.values()].map((e) => ({ name: e.name, state: e.state, n: e.n, pts: e.pts, fast: e.fast, lat: Math.round(e.la / e.n * 100) / 100, lon: Math.round(e.lo / e.n * 100) / 100 })).sort((a, b) => b.n - a.n); return { asof: asof ? asof + 'T00:00:00Z' : null, total: rows.reduce((t, r) => t + r.n, 0), rows }; },
  },
  // France: every public charging station in the national IRVE file (data.gouv.fr, Licence Ouverte 2.0), grouped by departement;
  // the dot sits at the middle of the departement's stations and is named after the commune with the most of them
  evfr: {
    perm: ['irve-france'],
    load: async () => { const get = async (u) => { const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(240000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }; const meta = await (await get('https://www.data.gouv.fr/api/1/datasets/5448d3e0c751df01f85d0572/')).json(); const res = (meta.resources || []).find((x) => /^Consolidation de la derni/.test(x.title || '') && x.format === 'csv'); if (!res?.url?.startsWith('https://static.data.gouv.fr/')) throw new Error('no consolidated CSV'); return { csv: await (await get(res.url)).text(), asof: res.last_modified || null }; },
    read: ({ csv, asof }) => {
      const cells = (line) => { const out = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
      const lines = csv.split(/\r?\n/), h = cells(lines[0]), ix = (n) => { const i = h.indexOf(n); if (i < 0) throw new Error('evfr: no column ' + n); return i; };
      const I = { st: ix('id_station_itinerance'), op: ix('nom_operateur'), kw: ix('puissance_nominale'), free: ix('gratuit'), insee: ix('code_insee_commune'), cp: ix('consolidated_code_postal'), town: ix('consolidated_commune'), lon: ix('consolidated_longitude'), lat: ix('consolidated_latitude') };
      const st = new Map();
      for (let k = 1; k < lines.length; k++) { if (!lines[k]) continue; const c = cells(lines[k]); const id = c[I.st]; const lat = +c[I.lat], lon = +c[I.lon]; if (!id || !Number.isFinite(lat) || !Number.isFinite(lon) || lat < -22 || lat > 51.2 || lon < -62 || lon > 56) continue; /* France and overseas; the file own coordinate flag is False on half the rows, good ones included (12-08) */ const code = String(c[I.insee] || c[I.cp] || ''); const dep = /^97/.test(code) ? code.slice(0, 3) : code.slice(0, 2); if (!/^(\d{2,3}|2[AB])$/.test(dep)) continue; const e = st.get(id) || { dep, town: c[I.town], op: c[I.op], lat, lon, pdc: 0, kw: 0, free: false }; e.pdc++; e.kw = Math.max(e.kw, +c[I.kw] || 0); if (c[I.free] === 'true') e.free = true; st.set(id, e); }
      const by = new Map(); for (const e of st.values()) { const d = by.get(e.dep) || { code: e.dep, n: 0, pts: 0, fast: 0, free: 0, la: 0, lo: 0, towns: new Map(), ops: new Map() }; d.n++; d.pts += e.pdc; if (e.kw >= 50) d.fast++; if (e.free) d.free++; d.la += e.lat; d.lo += e.lon; if (e.town) d.towns.set(e.town, (d.towns.get(e.town) || 0) + 1); if (e.op) d.ops.set(e.op, (d.ops.get(e.op) || 0) + 1); by.set(e.dep, d); }
      const best = (m, k) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([x]) => s(x, 50));
      const rows = [...by.values()].filter((d) => d.n >= 3).map((d) => ({ code: d.code, town: best(d.towns, 1)[0] || null, ops: best(d.ops, 3), n: d.n, pts: d.pts, fast: d.fast, free: d.free, lat: Math.round(d.la / d.n * 1000) / 1000, lon: Math.round(d.lo / d.n * 1000) / 1000 })).sort((a, b) => b.n - a.n);
      if (rows.length < 80) throw new Error('evfr: only ' + rows.length + ' departements');
      return { asof, stations: st.size, rows };
    },
  },
  // the Sun now: NASA SDO's three latest pictures (time read from each file's Last-Modified); the dot is the point on Earth under the Sun
  sun: {
    perm: ['nasa-sdo-sun'],
    load: async () => { const V = [['0193', 'Corona and hot flare plasma (19.3 nm)'], ['0171', 'Quiet corona and loops (17.1 nm)'], ['HMIIC', 'Visible surface and sunspots']]; const out = []; for (const [w, what] of V) { const u = 'https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_' + w + '.jpg'; const r = await fetch(u, { method: 'HEAD', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) }); if (!r.ok || !/image\/jpeg/.test(r.headers.get('content-type') || '')) throw new Error('SDO ' + w + ' HTTP ' + r.status); out.push({ u, what, at: new Date(r.headers.get('last-modified') || Date.now()).toISOString() }); } return out; },
    read: (pics) => { const at = pics.map((p) => p.at).sort().at(-1), t = new Date(at), doy = (t - Date.UTC(t.getUTCFullYear(), 0, 0)) / 864e5, lat = -23.44 * Math.cos(2 * Math.PI / 365 * (doy + 10)), lon = ((-(t.getUTCHours() + t.getUTCMinutes() / 60 - 12) * 15) + 540) % 360 - 180; return { asof: at, rows: [{ at, pics, lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 }] }; },
  },
  // PhenoCam nature cameras (CC BY 4.0): cameras whose last picture is at most 3 days old; the card shows the latest picture
  phenocam: {
    perm: ['phenocam'], url: 'https://phenocam.nau.edu/api/cameras/?format=json&limit=2000',
    read: (d) => { const cut = Date.now() - 3 * 864e5; const V = { DB: 'deciduous broadleaf forest', EN: 'evergreen needleleaf forest', EB: 'evergreen broadleaf forest', DN: 'deciduous needleleaf forest', GR: 'grassland', SH: 'shrubland', AG: 'farmland', WL: 'wetland', TN: 'tundra', UN: 'understory', NV: 'no vegetation', MX: 'mixed vegetation', XX: 'other' }; const rows = list(d?.results, 'phenocam').filter((x) => x.active && /^[a-z0-9]+$/i.test(x.Sitename || '') && Date.parse(x.date_last) >= cut).map((x) => { const m = x.sitemetadata || {}; return { site: x.Sitename, what: s(m.site_description, 120), veg: V[m.primary_veg_type] || null, species: s(m.dominant_species, 100), facing: s(m.camera_orientation, 4), elev: num(+x.Elev), last: s(x.date_last, 10), lat: num(+x.Lat), lon: num(+x.Lon) }; }).filter((r) => r.lat !== null && r.lon !== null); if (rows.length < 50) throw new Error('phenocam: only ' + rows.length + ' active cameras'); return { asof: rows.map((r) => r.last).sort().at(-1) + 'T00:00:00Z', rows }; },
  },
  // USGS river cameras (HIVIS): cameras the app shows, with a picture in the last 2 days; the card loads the newest picture from USGS
  rivercams: {
    perm: ['usgs-hivis'], url: 'https://api.waterdata.usgs.gov/nims/v0/cameras?format=json',
    read: (d) => { const cut = Date.now() - 2 * 864e5; const rows = list(d, 'rivercams').filter((x) => !x.hideCam && /^[A-Za-z0-9_-]+$/.test(x.camId || '') && Date.parse(x.newestImageDT) >= cut && /^https:\/\/usgs-nims-images\.s3\.amazonaws\.com\/720\//.test(x.smallDir || '')).map((x) => ({ id: x.camId, name: s(x.camDesc || x.camName, 100), site: /^\d{8,15}$/.test(x.nwisId || '') ? x.nwisId : null, at: iso(x.newestImageDT), img: x.smallDir + x.camId + '_newest.jpg', lat: num(+x.lat), lon: num(+x.lng) })).filter((r) => r.lat !== null && r.lon !== null); if (rows.length < 200) throw new Error('rivercams: only ' + rows.length); return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows }; },
  },
  // every named power plant with a known output from OpenStreetMap (ODbL): snapshot in data/reference/osm-power-plants.json, refreshed by hand (one Overpass query)
  powerplants: {
    perm: ['openstreetmap'], load: async () => JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'osm-power-plants.json'), 'utf8')),
    read: (d) => ({ asof: null, rows: list(d?.rows, 'powerplants').filter((r) => r.name && Number.isFinite(r.lat) && Number.isFinite(r.lon)) }),
  },
  // mining areas (Maus et al. 2022, CC BY-SA 4.0): every mapped mine footprint as a point (centre of its outline box); data/reference/mining-areas.json
  mines: {
    perm: ['maus-mining-polygons'], load: async () => JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'mining-areas.json'), 'utf8')),
    read: (d) => ({ asof: null, rows: list(d?.rows, 'mines').filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon)) }),
  },
  // named viewpoints from OpenStreetMap (ODbL), filtered from the planet file with osmium on our own server: data/reference/osm-viewpoints.json
  viewpoints: {
    perm: ['openstreetmap'], load: async () => JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'osm-viewpoints.json'), 'utf8')),
    read: (d) => ({ asof: null, rows: list(d?.rows, 'viewpoints').filter((r) => r.name && Number.isFinite(r.lat) && Number.isFinite(r.lon)) }),
  },
  // parks and national parks with coordinates from Wikidata (CC0): data/reference/wikidata-parks.json, refreshed by hand (two SPARQL queries)
  parks: {
    perm: ['wikidata-sparql'], load: async () => JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'wikidata-parks.json'), 'utf8')),
    read: (d) => ({ asof: null, rows: list(d?.rows, 'parks').filter((r) => r.name && Number.isFinite(r.lat) && Number.isFinite(r.lon)) }),
  },
  // mountains with a height from Wikidata (CC0), heights in metres (normalized): data/reference/wikidata-peaks.json, refreshed by hand (SPARQL in height bands)
  peaks: {
    perm: ['wikidata-sparql'], load: async () => JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'wikidata-peaks.json'), 'utf8')),
    read: (d) => ({ asof: null, rows: list(d?.rows, 'peaks').filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon) && r.ele > 0) }),
  },
  // Icelandic Met Office webcams: the newest photo named on each camera page; positions are the places' Wikidata coordinates (Q ids below)
  imocams: {
    perm: ['imo-iceland-webcams'],
    load: async () => { const C = [['reykjavik', 'Reykjavik', 64.1475, -21.935], ['hveravellir', 'Hveravellir', 64.8653, -19.5567], ['hofn', 'Hofn', 64.25, -15.2167], ['manarbakki', 'Manarbakki', 66.1996, -17.1036], ['myvatn', 'Lake Myvatn', 65.6, -17], ['surtsey', 'Surtsey', 63.304, -20.6047]]; const out = []; for (const [slug, name, lat, lon] of C) { try { const page = 'https://en.vedur.is/weather/observations/webcams/' + slug + '/'; const r = await fetch(page, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) }); if (!r.ok) continue; const m = [...(await r.text()).matchAll(/'(\/photos\/[A-Za-z0-9_]+\/(\d{8})_(\d{4})\.jpg)'/g)].at(-1); if (!m) continue; out.push({ name, page, img: 'https://en.vedur.is' + m[1], at: m[2].slice(0, 4) + '-' + m[2].slice(4, 6) + '-' + m[2].slice(6) + 'T' + m[3].slice(0, 2) + ':' + m[3].slice(2) + ':00Z', lat, lon }); } catch { /* one camera page down: skip it */ } } return out; },
    read: (rows) => { if (rows.length < 3) throw new Error('imocams: only ' + rows.length); return { asof: rows.map((r) => r.at).sort().at(-1), rows }; },
  },
  // Japan warnings and advisories in force per forecast area (JMA); code table from JMA's own warning page script, read 2026-12-08
  // EV chargers worldwide, Open Charge Map open data only (opendata=true; CC BY 4.0 user data, some rows CC BY-SA 4.0; key OCM_KEY).
  // Load on them stays small: one full fetch the first time, then only rows modified since our last fetch, merged by id.
  evocm: {
    perm: ['open-charge-map'],
    load: async () => {
      const key = process.env.OCM_KEY; if (!key) throw new Error('no OCM_KEY');
      let prev = null; try { prev = JSON.parse(readFileSync(join(ROOT, 'data', 'conditions', 'layers.json'), 'utf8')).parts?.evocm; } catch { /* first run */ }
      const since = prev?.fetchedAt && prev.rows?.length > 1000 ? '&modifiedsince=' + encodeURIComponent(prev.fetchedAt.slice(0, 19)) : '';
      const r = await fetch('https://api.openchargemap.io/v3/poi/?output=json&opendata=true&compact=true&verbose=false&maxresults=500000' + since, { headers: { 'User-Agent': UA, 'X-API-Key': key }, signal: AbortSignal.timeout(300000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return { fresh: await r.json(), prev: since ? prev.rows : [] };
    },
    read: (d) => {
      const byId = new Map((d?.prev || []).map((r) => [r.id, r]));
      for (const p of list(d?.fresh, 'evocm')) {
        const a = p.AddressInfo || {}; const kw = Math.max(0, ...(p.Connections || []).map((c) => +c.PowerKW || 0));
        const row = { id: num(+p.ID), name: s(a.Title, 80), lat: num(+a.Latitude), lon: num(+a.Longitude), kw: kw || null, points: num(+p.NumberOfPoints) || (p.Connections || []).length || null, town: s(a.Town, 60) };
        if (row.id && row.lat !== null && row.lon !== null) byId.set(row.id, row);
      }
      const rows = [...byId.values()];
      if (rows.length < 1000) throw new Error('evocm: only ' + rows.length);
      return { asof: null, rows };
    },
  },
  // US nuclear plants out of service today (EIA API v2, US federal = public domain; key EIA_KEY). Two requests per run.
  nukeout: {
    perm: ['eia-api'],
    load: async () => {
      const key = process.env.EIA_KEY; if (!key) throw new Error('no EIA_KEY');
      const get = async (u) => { const r = await fetch(u + '&api_key=' + key, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
      const out = await get('https://api.eia.gov/v2/nuclear-outages/facility-nuclear-outages/data/?frequency=daily&data%5B%5D=capacity&data%5B%5D=outage&data%5B%5D=percentOutage&sort%5B0%5D%5Bcolumn%5D=period&sort%5B0%5D%5Bdirection%5D=desc&length=200');
      const pos = await get('https://api.eia.gov/v2/electricity/operating-generator-capacity/data/?frequency=monthly&data%5B%5D=latitude&data%5B%5D=longitude&facets%5Benergy_source_code%5D%5B%5D=NUC&sort%5B0%5D%5Bcolumn%5D=period&sort%5B0%5D%5Bdirection%5D=desc&length=300');
      return { out: out?.response?.data, pos: pos?.response?.data };
    },
    read: (d) => {
      const rows = list(d?.out, 'nukeout'); const day = rows.map((r) => r.period).filter(Boolean).sort().at(-1);
      const at = new Map(); for (const p of list(d?.pos, 'nukeout')) { const k = String(p.plantid); if (!at.has(k) && Number.isFinite(+p.latitude) && Number.isFinite(+p.longitude)) at.set(k, [num(+p.latitude), num(+p.longitude)]); }
      const outRows = rows.filter((r) => r.period === day).map((r) => { const ll = at.get(String(r.facility)) || []; return { id: s(String(r.facility), 10), name: s(r.facilityName, 80), cap: num(+r.capacity), out: num(+r.outage), pct: num(+r.percentOutage), day, lat: ll[0] ?? null, lon: ll[1] ?? null }; }).filter((r) => r.lat !== null && r.lon !== null);
      if (outRows.length < 20) throw new Error('nukeout: only ' + outRows.length + ' plants with a position');
      console.log('nukeout: EIA newest day ' + day + ', ' + outRows.length + ' plants'); /* 12-14: page hid it as older than 72 h; this line shows EIA's lag at each rebuild */
      return { asof: day + 'T00:00:00Z', rows: outRows };
    },
  },
  // JMA volcano monitoring cameras (Public Data License 1.0): positions from JMA's own map file, one request per run. Pictures are not stored: JMA replaces each picture with a placeholder after about an hour, so the card links to the camera page (newest picture every 2 minutes).
  jmacams: {
    perm: ['jma-volcano-cams'], url: 'https://www.data.jma.go.jp/vois/data/obs/volcam/param/geojson/camicon.geojson',
    read: (d) => { const rows = list(d?.features, 'jmacams').map((f) => ({ code: /^\d{4,6}$/.test(f.properties?.code || '') ? f.properties.code : null, name: s(f.properties?.name, 60), lon: num(+f.geometry?.coordinates?.[0]), lat: num(+f.geometry?.coordinates?.[1]) })).filter((r) => r.code && r.lat !== null && r.lon !== null); if (rows.length < 30) throw new Error('jmacams: only ' + rows.length); return { asof: null, rows }; },
  },
  jmawarn: {
    perm: ['jma-bosai-warnings'], urls: ['https://www.jma.go.jp/bosai/warning/data/r8/map.json', 'https://www.jma.go.jp/bosai/common/const/geojson/class10s.json'],
    read: ([m, g]) => {
      const C = {"10":["Heavy rain",20],"12":["Heavy snow",20],"13":["Snowstorm",20],"14":["Thunderstorm",20],"15":["Strong wind",20],"16":["High waves",20],"17":["Snowmelt",20],"19":["Storm surge",20],"20":["Dense fog",20],"21":["Dry air",20],"22":["Avalanche",20],"23":["Low temperature",20],"24":["Frost",20],"25":["Icing",20],"26":["Snow accretion",20],"29":["Landslide",20],"32":["Snowstorm",50],"33":["Heavy rain",50],"35":["Storm wind",50],"36":["Heavy snow",50],"37":["High waves",50],"38":["Storm surge",50],"39":["Landslide",50],"43":["Heavy rain",40],"48":["Storm surge",40],"49":["Landslide",40],"02":["Snowstorm",30],"03":["Heavy rain",30],"05":["Storm wind",30],"06":["Heavy snow",30],"07":["High waves",30],"08":["Storm surge",30],"09":["Landslide",30]};
      const ctr = new Map(); for (const f of list(g?.features, 'jmawarn')) { let la = 0, lo = 0, k = 0; for (const poly of f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.coordinates || []) for (const [x, y] of poly[0] || []) { lo += x; la += y; k++; } if (k) ctr.set(f.properties.code, { name: s(f.properties.enName || f.properties.name, 60), lat: Math.round(la / k * 100) / 100, lon: Math.round(lo / k * 100) / 100, rings: areaRings(f.geometry) }); }
      const by = new Map(); let last = '';
      for (const rep of list(m, 'jmawarn')) { const t = iso(rep.reportDatetime); if (t && t > last) last = t; for (const it of rep.warning?.class10Items || []) { const c = ctr.get(it.areaCode); if (!c) continue; for (const k of it.kinds || []) { const def = C[k.code]; if (!def || k.status === '解除') continue; const e = by.get(it.areaCode) || { ...c, top: 0, kinds: new Set(), at: t }; e.kinds.add(def[0] + (def[1] >= 50 ? ' special warning' : def[1] >= 40 ? ' danger warning' : def[1] >= 30 ? ' warning' : ' advisory')); e.top = Math.max(e.top, def[1]); by.set(it.areaCode, e); } } }
      const rows = [...by.values()].map((e) => ({ name: e.name, top: e.top, kinds: [...e.kinds].sort().join(', '), at: e.at, lat: e.lat, lon: e.lon, rings: e.rings }));
      return { asof: last || null, rows };
    },
  },
  // US land border wait times now (CBP), at BTS port coordinates; crossings whose port code is not in the BTS list are left out
  borderwait: {
    perm: ['cbp-border-wait-times', 'bts-border-crossing-ports'], urls: ['https://bwt.cbp.gov/api/bwtnew', 'https://data.bts.gov/resource/keg4-3bc2.json?$select=port_code,port_name,latitude,longitude&$group=port_code,port_name,latitude,longitude&$limit=1000'],
    read: ([w, b]) => {
      const pos = new Map(list(b, 'borderwait').map((x) => [String(x.port_code), { lat: num(+x.latitude), lon: num(+x.longitude) }]));
      // 12-12: CBP and BTS number some ports differently (Detroit, Brownsville: 9 of 85 lost); the port name finds them
      const byName = new Map(list(b, 'borderwait').map((x) => [String(x.port_name || '').toLowerCase().replace(/[^a-z]/g, ''), { lat: num(+x.latitude), lon: num(+x.longitude) }]));
      const lane = (l) => (l && l.operational_status !== 'Update Pending' && l.operational_status !== 'N/A' && l.delay_minutes !== '' ? { min: num(+l.delay_minutes), open: num(+l.lanes_open), status: s(l.operational_status, 30) } : null);
      const rows = list(w, 'borderwait').map((x) => { const p = pos.get(String(x.port_number).slice(0, 4)) || byName.get(String(x.port_name || '').toLowerCase().replace(/[^a-z]/g, '')) || (/paso del norte/i.test(x.port_name) && byName.get('elpaso')) || null; const t = (() => { const [m, d, y] = String(x.date).split('/'); const v = Date.parse(y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0') + 'T' + String(x.time).padStart(8, '0')); return Number.isFinite(v) ? new Date(v).toISOString() : null; })(); return p && { port: s(x.port_name, 60), crossing: s(x.crossing_name, 80), border: s(x.border, 30), status: s(x.port_status, 20), car: lane(x.passenger_vehicle_lanes?.standard_lanes), truck: lane(x.commercial_vehicle_lanes?.standard_lanes), walk: lane(x.pedestrian_lanes?.standard_lanes), postedLocal: s(x.date + ' ' + x.time, 30), lat: p.lat, lon: p.lon }; }).filter((r) => r && r.lat !== null && r.lon !== null);
      return { asof: new Date().toISOString(), rows };
    },
  },
  // ponytail: positions come from the airports part of the last run (OurAirports); FAA airport status now: every listed airport with its delay type and the FAA's own fields; closures limited to a kind of traffic ("CLSD TO ...") are left out; positions from OurAirports
  faastatus: {
    perm: ['faa-nas-airport-status', 'ourairports-data'], text: true, mayBeEmpty: true, url: 'https://nasstatus.faa.gov/api/airport-status-information',
    read: (xml) => {
      const ap = new Map(); for (const r of JSON.parse(readFileSync(join(ROOT, 'data', 'conditions', 'layers.json'), 'utf8')).parts.airports?.rows || []) if (r.iata && r.country === 'US') ap.set(r.iata, r);
      const by = new Map();
      for (const blk of String(xml).split('<Delay_type>').slice(1)) { const type = s(blk.match(/<Name>([^<]*)<\/Name>/)?.[1], 40); for (const m of blk.matchAll(/<ARPT>(\w{3,4})<\/ARPT>((?:<(\w+)>[^<]*<\/\3>)*)/g)) { const f = Object.fromEntries([...m[2].matchAll(/<(\w+)>([^<]*)<\/\1>/g)].map((x) => [x[1], x[2].trim()])); if (/clos/i.test(type) && / CLSD TO /.test(f.Reason || '')) continue; const a = ap.get(m[1]); if (!a) continue; const e = by.get(m[1]) || { code: m[1], name: s(a.name, 80), items: [], lat: a.lat, lon: a.lon }; e.items.push(s(type + ': ' + Object.entries(f).map(([k, v]) => k.replaceAll('_', ' ') + ' ' + v).join('; '), 300)); by.set(m[1], e); } }
      return { asof: iso(String(xml).match(/<Update_Time>([^<]*)<\/Update_Time>/)?.[1]) || new Date().toISOString(), rows: [...by.values()] };
    },
  },
  // US State Department travel advisory level per country; dot at the WMO member position for that country (names matched, a few aliased); places with no WMO entry are left out
  travel: {
    perm: ['state-dept-travel-advisories', 'wmo-swic'], urls: ['https://cadataapi.state.gov/api/TravelAdvisories', 'https://severeweather.wmo.int/json/wmo_member.json'],
    read: ([t, m]) => {
      const A = {"iran":"iran (islamic republic of)","syria":"syrian arab republic","tanzania":"united republic of tanzania","united kingdom":"united kingdom of great britain and northern ireland","hong kong":"hong kong, china","macau":"macao, china","libya":"libya (state of)","bolivia":"bolivia (plurinational state of)","netherlands":"netherlands (kingdom of the)","the bahamas":"bahamas","laos":"lao people's democratic republic","federated states of micronesia":"micronesia (federated states of)","moldova":"republic of moldova","venezuela":"venezuela, bolivarian republic of","vietnam":"viet nam","turkey":"türkiye","burma":"myanmar","côte d’ivoire":"côte d'ivoire","the kyrgyz republic":"kyrgyzstan","the gambia":"gambia (the)","russia":"russian federation","south korea":"republic of korea","north korea":"democratic people's republic of korea","republic of congo":"congo","brunei":"brunei darussalam","são tomé and príncipe":"sao tome and principe","naoero":"nauru"};
      const pos = new Map(); for (const ra of list(m, 'travel')) for (const x of ra.members || []) pos.set(String(x.name).toLowerCase(), x);
      const rows = list(t, 'travel').map((a) => { const name = String(a.Title || '').split(' - ')[0].replace(/\s+Travel Advisory$/i, '').trim(); const lv = +(String(a.Title).match(/Level (\d)/)?.[1]); const p = pos.get(A[name.toLowerCase()] || name.toLowerCase()) || countryLabel(name); return p && lv >= 1 && lv <= 4 && { name: s(name, 60), level: lv, text: s(String(a.Title).split(': ').slice(1).join(': '), 60), at: iso(a.Updated), url: /^https:\/\/travel\.state\.gov\//.test(a.Link) ? a.Link : 'https://travel.state.gov/', lat: num(p.lat), lon: num(p.lng) }; }).filter((r) => r && r.lat !== null && r.lon !== null);
      return { asof: null, rows }; // 12-14: advisories stand until changed; dating the list by its newest change (12-11) hid all 209 after 72 h. null = checked-at time
    },
  },
  // fireballs (bolides) seen by the GOES lightning mappers, published by NASA's bolide team, last 90 days
  bolides: {
    perm: ['nasa-glm-bolides'], url: 'https://neo-bolide.ndc.nasa.gov/service/event/public',
    read: (d) => { const cut = Date.now() - 90 * 864e5; const rows = list(d?.data, 'bolides').filter((x) => x.status === 'PUBLISHED' && +x.datetime > cut).map((x) => ({ at: new Date(+x.datetime).toISOString(), by: s(x.detectedBy, 40), lat: num(x.latitude), lon: num(x.longitude) })).filter((r) => r.lat !== null && r.lon !== null).sort((a, b) => b.at.localeCompare(a.at)); return { asof: rows[0]?.at ?? null, rows }; },
  },
  // US wind projects: turbines, total capacity and year per project (US Wind Turbine Database, updated quarterly)
  wind_us: {
    perm: ['usgs-uswtdb'], url: 'https://energy.usgs.gov/api/uswtdb/v1/turbines?select=p_name,p_year,t_state,t_cap,xlong,ylat',
    read: (d) => { const by = new Map(); for (const x of list(d, 'wind_us')) { const k = (x.p_name || 'unnamed') + '|' + x.t_state; const e = by.get(k) || { name: s(x.p_name, 80), state: s(x.t_state, 4), year: num(x.p_year), n: 0, kw: 0, la: 0, lo: 0 }; if (!Number.isFinite(+x.ylat) || !Number.isFinite(+x.xlong)) continue; e.n++; e.kw += +x.t_cap > 0 ? +x.t_cap : 0; e.la += +x.ylat; e.lo += +x.xlong; by.set(k, e); } const rows = [...by.values()].filter((e) => e.n).map((e) => ({ name: e.name, state: e.state, year: e.year, n: e.n, mw: Math.round(e.kw / 100) / 10, lat: Math.round(e.la / e.n * 1000) / 1000, lon: Math.round(e.lo / e.n * 1000) / 1000 })); return { asof: null, total: rows.reduce((t, r) => t + r.n, 0), rows }; },
  },
  // Argo ocean floats: latest surfacing this week per float (each dives to ~2 km and measures temperature and salt on the way up)
  argo: {
    perm: ['argo-gdac'], text: true, url: 'https://data-argo.ifremer.fr/ar_index_this_week_prof.txt',
    read: (t) => { const by = new Map(); for (const line of String(t).split(/\r?\n/)) { if (!line || line[0] === '#' || line.startsWith('file,')) continue; const c = line.split(','); const id = c[0].split('/')[1], d = c[1]; if (!/^\d{14}$/.test(d || '') || !/^\d{7}$/.test(id || '')) continue; const lat = +c[2], lon = +c[3]; if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90) continue; const at = d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) + 'T' + d.slice(8, 10) + ':' + d.slice(10, 12) + ':' + d.slice(12, 14) + 'Z'; const e = by.get(id); if (!e || at > e.at) by.set(id, { id, at, ocean: { A: 'Atlantic', P: 'Pacific', I: 'Indian' }[c[4]] || 'Unknown', lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000 }); } const rows = [...by.values()]; return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows }; },
  },
  // NOAA buoy cameras: buoys with a working camera now (picture name present), linked to NDBC's own buoycam page; no picture is fetched or shown
  buoycams: {
    perm: ['ndbc-buoycams'], url: 'https://www.ndbc.noaa.gov/buoycams.php',
    read: (d) => { const rows = list(d, 'buoycams').filter((x) => /^[A-Z0-9]{5}$/i.test(String(x.id)) && x.img).map((x) => { const m = String(x.img).match(/_(\d{4})_(\d{2})_(\d{2})_(\d{2})(\d{2})\.jpg$/); return { id: s(String(x.id), 8), name: s(x.name, 80), img: /^[A-Z0-9]{3,5}_\d{4}_\d{2}_\d{2}_\d{4}\.jpg$/.test(String(x.img)) ? String(x.img) : null, at: m ? m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':00Z' : null, lat: num(x.lat), lon: num(x.lng) }; }).filter((r) => r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? new Date().toISOString(), rows }; },
  },
  // whole-Earth photos from DSCOVR EPIC, latest day (about a dozen, each centred on the point below the spacecraft)
  epic: {
    perm: ['nasa-epic'], url: 'https://epic.gsfc.nasa.gov/api/natural',
    read: (d) => { const rows = list(d, 'epic').map((x) => ({ image: s(x.image, 40), at: iso(String(x.date || '').replace(' ', 'T') + 'Z'), lat: num(x.centroid_coordinates?.lat), lon: num(x.centroid_coordinates?.lon) })).filter((r) => /^epic_1b_\d{14}$/.test(r.image) && r.at && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).sort().at(-1) ?? null, rows }; },
  },
  // NO2 pollution picture: latest day NASA GIBS has for the TROPOMI tropospheric NO2 layer (read from its capabilities file); the globe loads the picture from GIBS
  no2: {
    perm: ['nasa-gibs-wmts-tiles-worldview-snapshots-and-nasa-cmr-granule-catalog', 'copernicus-sentinel-5p-tropomi'], text: true, url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?SERVICE=WMTS&REQUEST=GetCapabilities',
    read: (xml) => { const s = String(xml), i = s.indexOf('<ows:Identifier>TROPOMI_L2_Nitrogen_Dioxide_Tropospheric_Column<'); if (i < 0) throw new Error('NO2 layer not in GIBS capabilities'); const blk = s.slice(i, s.indexOf('</Layer>', i)); const ends = [...blk.matchAll(/<Value>[^<]*?\/(\d{4}-\d{2}-\d{2})\/P1D<\/Value>/g)].map((m) => m[1]).sort(); const day = ends.at(-1); if (!day) throw new Error('no NO2 dates'); return { asof: day + 'T12:00:00Z', rows: [{ day }] }; },
  },
  // sea ice picture: latest day NASA GIBS has for GHRSST MUR25 sea ice concentration (capabilities file); the globe shows where ice is, not how much
  seaice: {
    perm: ['nasa-gibs-wmts-tiles-worldview-snapshots-and-nasa-cmr-granule-catalog'], text: true, url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?SERVICE=WMTS&REQUEST=GetCapabilities',
    read: (xml) => { const s = String(xml), i = s.indexOf('<ows:Identifier>GHRSST_L4_MUR25_Sea_Ice_Concentration<'); if (i < 0) throw new Error('sea ice layer not in GIBS capabilities'); const blk = s.slice(i, s.indexOf('</Layer>', i)); const day = [...blk.matchAll(/<Value>[^<]*?\/(\d{4}-\d{2}-\d{2})\/P1D<\/Value>/g)].map((m) => m[1]).sort().at(-1); if (!day) throw new Error('no sea ice dates'); return { asof: day + 'T12:00:00Z', rows: [{ day }] }; },
  },
  // world ports from the NGA World Port Index snapshot (data/reference/wpi-ports.json; MSI site blocks scripts, refresh by re-running the snapshot)
  ports: {
    perm: ['nga-world-port-index'], load: async () => JSON.parse(readFileSync(join(ROOT, 'data', 'reference', 'wpi-ports.json'), 'utf8')),
    read: (d) => ({ asof: d.asof, rows: list(d.rows, 'ports') }),
  },
  // GBIF all-species density picture: only the total record count is fetched here (for the caption); the globe loads the two world tiles from GBIF
  gbif: {
    perm: ['gbif-maps-api'], url: 'https://api.gbif.org/v1/occurrence/search?limit=0',
    read: (d) => { const n = num(d?.count); if (!n) throw new Error('no GBIF count'); return { asof: new Date().toISOString(), rows: [{ count: n }] }; },
  },
  // US snow depth at stations from the NOHRSC daily 06 UTC report (today's, else yesterday's); stations with snow only
  snowdepth: {
    perm: ['nohrsc-snow-depth'],
    load: async () => { for (const back of [0, 1]) { const d = new Date(Date.now() - back * 864e5), y = d.getUTCFullYear(), m = String(d.getUTCMonth() + 1).padStart(2, '0'), dd = String(d.getUTCDate()).padStart(2, '0'); const r = await fetch(`https://www.nohrsc.noaa.gov/nsa/discussions_text/National/snowdepth/${y}${m}/snowdepth_${y}${m}${dd}06_e.txt`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(90000) }); if (r.ok) { const t = await r.text(); if (t.includes('Station_Id|')) return t; } } throw new Error('no snow depth report today or yesterday'); },
    read: (t) => { const rows = String(t).split(/\r?\n/).map((l) => l.split('|')).filter((c) => c.length >= 9 && c[5] === 'snowdepth' && c[8] === 'in').map((c) => ({ id: s(c[0], 20), name: s(c[1], 60), lat: num(+c[2]), lon: num(+c[3]), elev: s(c[4], 20), at: iso(c[6].replace(' ', 'T') + ':00:00Z'), inch: num(+c[7]) })).filter((r) => r.inch !== null && r.inch > 0 && r.inch < 600 && r.lat !== null && r.lon !== null); return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows }; },
  },
  // National Park Service webcams: active cams with a position, linked to the NPS page (key NPS_API_KEY from env; never written)
  npscams: {
    perm: ['nps-webcams-api'],
    load: async () => { const key = process.env.NPS_API_KEY; if (!key) throw new Error('no NPS_API_KEY'); const r = await fetch('https://developer.nps.gov/api/v1/webcams?limit=1000', { headers: { 'X-Api-Key': key, 'User-Agent': UA }, signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); },
    read: (d) => { const rows = list(d?.data, 'npscams').filter((x) => x.status === 'Active' && /^https:\/\/www\.nps\.gov\//.test(x.url || '')).map((x) => ({ title: s(x.title, 80), park: s(x.relatedParks?.[0]?.fullName, 80), state: s(x.relatedParks?.[0]?.states, 20), url: s(x.url, 200), live: !!x.isStreaming, img: (() => { const u = String(x.images?.[0]?.url || '').replace(/^https:\/\/www\.nps\.gov(?=https:\/\/)/, ''); return /^https:\/\/www\.nps\.gov\/\S+\.(jpe?g|png)$/i.test(u) ? u : null; })(), imgAlt: s(x.images?.[0]?.altText, 120), lat: num(+x.latitude), lon: num(+x.longitude) })).filter((r) => r.title && r.lat !== null && r.lon !== null && !(r.lat === 0 && r.lon === 0)); return { asof: new Date().toISOString(), rows }; },
  },
  // every research-grade iNaturalist sighting of the last 2 days whose licence allows commercial reuse (CC0, CC BY, CC BY-SA).
  // 12-12 coverage audit: one page of 200 was 3.7% of the 5,417 the source listed (total_results). Now up to INAT_PAGES pages,
  // spaced by the host lane (60/min, 10k/day in data/host-limits.json); an empty page past the end costs one call.
  inat: {
    perm: ['inaturalist-observations'], get urls() { const d1 = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10); return Array.from({ length: INAT_PAGES }, (_, i) => 'https://api.inaturalist.org/v1/observations?license=cc0,cc-by,cc-by-sa&photo_license=cc0,cc-by,cc-by-sa&quality_grade=research&geo=true&per_page=200&order_by=id&order=desc&page=' + (i + 1) + '&d1=' + d1); },
    read: (all) => { const rows = [].concat(...[].concat(all).map((d) => list(d?.results, 'inat'))).map((x) => { const [la, lo] = String(x.location || '').split(',').map(Number); return { id: num(x.id), name: s(x.taxon?.preferred_common_name || x.taxon?.name, 80), sci: s(x.taxon?.name, 80), lic: s(x.license_code, 12), by: s(x.user?.name || x.user?.login, 60), place: s(x.place_guess, 80), photo: (() => { const p = x.photos?.[0]; return p && /^cc0$|^cc-by$|^cc-by-sa$/.test(p.license_code || '') && /^https:\/\/inaturalist-open-data\.s3\.amazonaws\.com\/photos\/\d+\/square\.(jpe?g|png)$/.test(p.url || '') ? { url: p.url.replace('/square.', '/medium.'), by: s(p.attribution, 120) } : null; })(), at: iso(x.time_observed_at || x.observed_on), lat: num(la), lon: num(lo) }; }).filter((r, i, all) => r.id && r.name && /^cc0$|^cc-by$|^cc-by-sa$/.test(r.lic) && r.lat !== null && r.lon !== null && all.findIndex((x) => x.id === r.id) === i); return { asof: rows.map((r) => r.at).filter(Boolean).sort().at(-1) ?? null, rows }; },
  },
  dams: { perm: ['dams-706'], file: join(LOCAL, 'dams', 'dams.geojsonl'), read: (all) => ({ asof: null, total: all.length, rows: top(tally(all, (f) => s(f.properties?.tags?.operator, 80)), 25), pts: all.map((f) => ({ lat: num(firstPt(f.geometry)?.[1]), lon: num(firstPt(f.geometry)?.[0]), name: s(f.properties?.tags?.name || f.properties?.name, 80), operator: s(f.properties?.tags?.operator, 80) })).filter((p) => p.lat !== null && p.lon !== null) }) },
  datacenters: { perm: ['datacenters-4-352'], file: join(LOCAL, 'datacenters', 'datacenters.geojsonl'), read: (all) => ({ asof: null, total: all.length, rows: top(tally(all, (f) => s(f.properties?.tags?.operator, 80)), 25), pts: all.map((f) => ({ lat: num(firstPt(f.geometry)?.[1]), lon: num(firstPt(f.geometry)?.[0]), name: s(f.properties?.tags?.name || f.properties?.name, 80), operator: s(f.properties?.tags?.operator, 80) })).filter((p) => p.lat !== null && p.lon !== null) }) },
};
// Source totals read from the SAME response the rows came from (scoreboard coverage). Only whole, unpaged feeds;
// a feed with no published total stays unknown. Guard: tests/conditions/layers-total.test.mjs.
const len = (a) => (Array.isArray(a) ? a.length : undefined);
for (const [id, total] of Object.entries({
  jmacams: (d) => len(d?.features), dwdwarn: (d) => d?.numberMatched ?? d?.totalFeatures, caalerts: (d) => d?.numberMatched,
  pegel: len, trains: len, launches: (d) => d?.count ?? len(d?.results), travel: ([t]) => len(t),
  heritage: (d) => new Set((d?.results?.bindings || []).map((b) => b.s?.value)).size, nuclear: (d) => new Set((d?.results?.bindings || []).map((b) => b.p?.value)).size, sondes: (d) => (d && typeof d === 'object' ? Object.keys(d).length : undefined),
  coral: (d) => len(d?.features?.filter((f) => f.geometry?.type === 'Point')),
  gvp: (d) => d?.numberMatched ?? d?.totalFeatures ?? len(d?.features), epic: len, fires: (d) => len(d?.rows), whales: (d) => len(d?.rows),
})) PARTS[id].total = total;
export const sourceTotal = (p, d) => { try { const n = p.total?.(d); return Number.isFinite(n) ? n : null; } catch { return null; } };
// one fetch per URL per run: trainsus and transitus share MBTA's file, and a refusal (429/403) is never asked again (P9)
const SEEN = new Map(), REFUSED = new Set(); // REFUSED: hosts that answered 429/403 this run; not asked again
const getOne = (url, p) => { const k = url + (p.text ? '|t' : ''); if (!SEEN.has(k)) SEEN.set(k, fetchOne(url, p)); return SEEN.get(k); };
const fetchOne = async (url, p) => { const r = await fetch(url, { headers: { 'User-Agent': UA, ...p.headers }, signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error('HTTP ' + r.status); const t = await r.text(); return p.text ? t : JSON.parse(t); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// serial parts: one request at a time, 6 s apart (adsb.lol answered 429 after about 10 quick requests, 2026-12-06)
// outer rings of a (Multi)Polygon as flat [lon,lat,...] arrays, thinned to at most 80 points, 3 decimals (hard rule R4b)
export const outerRings = (g) => (g?.type === 'Polygon' ? [g.coordinates[0]] : g?.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : [])
  .filter((r) => Array.isArray(r) && r.length >= 4)
  .map((r) => { const step = Math.max(1, Math.ceil(r.length / 80)); const pts = r.filter((_, i) => i % step === 0); if ((r.length - 1) % step) pts.push(r.at(-1)); return pts.flatMap((q) => [+q[0].toFixed(3), +q[1].toFixed(3)]); });
// R4c: at most 8 outer rings per warning area (ponytail: most points first, small islands past 8 dropped; raise k if a feed needs more)
export const areaRings = (g, k = 8) => outerRings(g).sort((a, b) => b.length - a.length).slice(0, k);
// Hard rule R5: one gate for every job. Drops rows off the globe or at 0,0 (no real place) and exact duplicate rows;
// logs what it dropped. Guard: tests/registry/data-quality.test.mjs.
const okPos = (r) => !('lat' in r || 'lon' in r) || r.lat == null || r.lon == null || (Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180 && !(r.lat === 0 && r.lon === 0));
// longitudes past the date line (bolides: -187) are real places: wrap into -180..180
const wrapLon = (r) => (r && typeof r === 'object' && Number.isFinite(r.lon) && Math.abs(r.lon) > 180 && Math.abs(r.lon) < 540 ? { ...r, lon: ((r.lon + 540) % 360) - 180 } : r);
const dedupe = (list) => { const seen = new Set(); return list.filter((r) => { if (!r || typeof r !== 'object' || Array.isArray(r)) return true; const k = JSON.stringify(r); return seen.has(k) ? false : (seen.add(k), true); }); };
// S19 12-12: physical limits per number field (generous). Outside = blanked to null and logged; the row stays.
export const RANGES = { mag: [-25, 10], // quakes -3..10; meteor brightness to about -20 (12-12 data had -55: bad row)
  knots: [0, 2000], feet: [-2000, 80000], kmh: [0, 600], acres: [0, 2e7], contained: [0, 100],
  pressure: [850, 1100], wind: [0, 250], tempC: [-100, 60], pct: [0, 100], aqhi: [0, 30], cpm: [0, 1e6], elev: [-500, 9000],
  ele: [-500, 9000], mw: [0, 25000], d0: [0, 100], d1: [0, 100], d2: [0, 100], d3: [0, 100], d4: [0, 100], dhw: [0, 50] };
const inRange = (id, rows, log) => {
  let n = 0; const fields = new Set();
  const out = rows.map((r) => { if (!r || typeof r !== 'object' || Array.isArray(r)) return r; let o = r;
    for (const [f, [lo, hi]] of Object.entries(RANGES)) if (typeof r[f] === 'number' && (r[f] < lo || r[f] > hi)) { o = o === r ? { ...r } : o; o[f] = null; n++; fields.add(f); }
    return o; });
  if (n) log(`layers ${id}: blanked ${n} value${n > 1 ? 's' : ''} out of range (${[...fields].join(', ')})`);
  return out;
};
export function clean(id, x, log = console.log) {
  const out = { ...x };
  for (const key of ['rows', 'pts']) {
    if (!Array.isArray(x[key])) continue;
    const kept = dedupe(inRange(id, x[key], log).map(wrapLon).filter((r) => !r || typeof r !== 'object' || Array.isArray(r) || okPos(r)));
    if (kept.length < x[key].length) log(`layers ${id}: dropped ${x[key].length - kept.length} ${key} (off the globe, 0,0 or duplicate)`);
    out[key] = kept;
  }
  return out;
}
const getUrl = async (p) => { if (!p.urls) return getOne(p.url, p); if (!p.serial) return Promise.all(p.urls.map((u) => getOne(u, p))); const out = []; for (const u of p.urls) { out.push(await getOne(u, p)); await sleep(6000); } return out; };
const getFile = (p) => { if (!existsSync(p.file)) throw new Error('no upstream folder'); return readFileSync(p.file, 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x)); };

// 12-12: the live deploy (48969015408) lost aqhi, caalerts, sun, eonet, epic, bolides to one-off 'fetch failed' network errors
// and fell back to the 12-10 copy, too old to show: the layers went blank. A network error (never a 429/403 answer) gets
// ONE more try after retryMs; the polite lane still spaces it.
export const NETWORK_ERROR = /fetch failed|timeout|aborted|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket/i;
export async function run({ get, outFile = join(ROOT, 'data', 'conditions', 'layers.json'), now = new Date(), perms, log = console.log, retryMs = 15000 } = {}) {
  perms ??= JSON.parse(readFileSync(join(ROOT, 'data', 'source-permissions.json'), 'utf8')).sources;
  get ??= async (p) => (p.load ? p.load() : p.file ? getFile(p) : getUrl(p));
  SEEN.clear(); REFUSED.clear(); LANE.clear();
  const prev = readJsonOrNull(outFile)?.parts || {}, parts = {};
  let fresh = 0, fetched = 0; // fetched: a new answer arrived (old data included); only then is the file rewritten
  // 6 parts at once (each part is its own server; one request each, so no host sees more load). One after another,
  // ~80 parts x up to 90 s each hit run-all's 300 s cap and nothing was written (deploy 48916067647, 2026-12-12).
  const queue = Object.entries(PARTS), got = {};
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) { const [id, p] = queue.shift(); got[id] = await one(id, p); } }));
  for (const id of Object.keys(PARTS)) if (got[id]) { parts[id] = got[id].part; fresh += got[id].fresh; fetched += got[id].fetched ? 1 : 0; }
  async function one(id, p) {
    const rows = p.perm.map((x) => perms.find((q) => q.id === x));
    if (!rows.every((r) => isEnabled(r, now))) { log(`layers ${id}: licence closed, not fetched, not kept`); return null; }
    try {
      let d;
      try { d = await get(p, id); } catch (e) {
        if (!NETWORK_ERROR.test(e.message)) throw e;
        log(`layers ${id}: ${e.message}, one more try in ${retryMs / 1000} s`);
        for (const u of [p.url, ...(p.urls || [])].filter(Boolean)) { SEEN.delete(u); SEEN.delete(u + '|t'); }
        await sleep(retryMs);
        d = await get(p, id);
      }
      const x = clean(id, p.read(d), log);
      if (!x.rows.length && !p.mayBeEmpty) throw new Error('empty');
      if (x.asof && Date.parse(x.asof) > now.getTime() + 36e5) throw new Error('time in the future');
      const part = { ...x, sourceTotal: sourceTotal(p, d), fetchedAt: now.toISOString(), credit: rows.map((r) => r.attribution.replace(/["“”]/g, '')).join('; ') };
      // 12-17: a fetch that works but serves old data (static copy frozen 12-16) was counted fresh. Same age limit the pages use.
      const max = MAX_AGE_H[id];
      if (max && x.asof && now.getTime() - Date.parse(x.asof) > max * 36e5) { log(`layers ${id}: source time ${x.asof} is older than its ${max} h limit (kept, not fresh)`); return { fresh: 0, fetched: 1, part }; }
      return { fresh: 1, fetched: 1, part };
    } catch (e) { log(`layers ${id}: kept the old rows: ${e.message}`); return prev[id] ? { fresh: 0, part: prev[id] } : null; }
  }
  if (!fetched) return { written: false };
  writeJsonAtomic(outFile, { feed: 'layers', generatedAt: now.toISOString(), parts });
  log(`layers: ${fresh} of ${Object.keys(PARTS).length} parts fresh`);
  return { written: true };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit((await run()).written ? 0 : 1);
