// The /layers/ silo: one hub, six topic pages. Every row comes from data/conditions/layers.json (ops/importers/layers.mjs); a part older than its limit shows no rows.
// Beats Argos by: the events themselves in plain HTML with the number of road cameras near each, plus the globe with that layer on, no account.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { distKm } from './geo.mjs';
import { mapUrl } from './search-index.mjs';

export const SILOS = [
  { slug: 'weather', name: 'Weather', title: 'Weather layers: US alerts, wind and air quality', h1: 'Weather on the map', lead: 'Weather alerts in force across the United States, forecast wind and Canadian air quality, with the cameras to look at.', parts: ['alerts', 'aqhi', 'wind'], layers: ['weather-radar', 'weather-satellite', 'weather-lightning', 'wind'], not: 'Rain radar covers the contiguous United States only; a gap is not proof of dry weather. Lightning is a density picture, not single strikes: never use it to decide you are safe outdoors.' },
  { slug: 'hazards', name: 'Earthquakes and fires', title: 'Earthquake and wildfire map with nearby road cameras', h1: 'Earthquakes and wildfires', lead: 'Earthquakes of the past day and mapped US wildfires, each with the number of public road cameras near it.', parts: ['quakes', 'fires', 'heat'], layers: ['earthquakes', 'local-firms'], not: 'Follow your local emergency service, not this page.' },
  { slug: 'space', noindex: true, name: 'Satellites and launches', title: 'Satellite map and recent rocket launches', h1: 'Satellites and rocket launches', lead: 'Space station objects with their orbits, and the rocket launches of the past weeks.', parts: ['stations', 'launches'], layers: ['satellites', 'rocket-launches'], not: 'Satellite positions on the globe are calculated from published orbits; they are not tracked by us.' },
  { slug: 'airspace', noindex: true, name: 'Airspace', title: 'US prohibited and restricted airspace map', h1: 'Prohibited and restricted US airspace', lead: 'Prohibited US airspace with heights and times, and how many restricted areas each state has.', parts: ['airspace'], layers: ['drone-airspace'], not: 'Not for flight planning: temporary restrictions are not here. Flights do not run on our copy.' },
  { slug: 'infrastructure', noindex: true, name: 'Data centers, dams, bases', title: 'Data center map and dam map by operator', h1: 'Data centers, dams and military sites', lead: 'Data centers and dams mapped in OpenStreetMap, counted by the operator named on them, and military sites as mapped there.', parts: ['datacenters', 'dams'], layers: ['local-datacenters', 'local-dams', 'military-installations'], not: 'OpenStreetMap is made by volunteers: these are mapped sites, not all sites. Submarine cables are not shown: their data may not be reused.' },
  // not offered to search (ChatGPT 2026-11-30: no purpose as one page); the layers stay reachable
  { slug: 'sea-and-outdoors', noindex: true, name: 'Sea, ski and street', title: 'Shipwreck map, sea marks, ski pistes and street photos', h1: 'Shipwrecks, sea marks, ski runs and street photos', lead: 'Recorded shipwrecks, harbour sea marks, ski runs and the streets that have photos.', parts: ['wrecks'], layers: ['shipwrecks', 'sea-marks', 'ski-pistes', 'street-level'], not: 'Not for navigation. Ships do not run on our copy.' },
];
// hours after which a part's rows are not shown (null = a fixed snapshot)
export const MAX_AGE_H = { alerts: 6, aqhi: 12, wind: 24, quakes: 24, fires: 24, heat: 24, stations: 96, launches: 72, airspace: 168, wrecks: 720, dams: null, datacenters: null };
export const loadLayers = (file = process.env.LAYERS_FILE || resolve('..', 'data', 'conditions', 'layers.json')) => { try { return JSON.parse(readFileSync(file, 'utf8')).parts || {}; } catch { return {}; } };
// the older of the data's own time and the fetch, so a re-fetch of an old file does not look new
export function freshPart(parts, id, now = new Date()) {
  const p = parts[id], max = MAX_AGE_H[id];
  if (!p || !Array.isArray(p.rows)) return null;
  if (max === null) return p;
  const t = Date.parse(p.asof || p.fetchedAt);
  return max !== undefined && Number.isFinite(t) && now - t <= max * 36e5 && t - now <= 36e5 ? p : null;
}
const when = (t) => (t ? t.slice(0, 16).replace('T', ' ') + ' UTC' : '');
const n = (x) => x.toLocaleString('en-US');
const STATES = { CA: ['california', 'California'], WA: ['washington-state', 'Washington'], OR: ['oregon', 'Oregon'], GA: ['georgia', 'Georgia'], IA: ['iowa', 'Iowa'], MD: ['maryland', 'Maryland'], DE: ['delaware', 'Delaware'], LA: ['louisiana', 'Louisiana'], TX: ['texas-highways', 'Texas'] };
// the 50 states and DC; every other two-letter code in the feed is a sea area or a territory
const US = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
export function near(cams, p, km) { let k = 0; const d = km / 111 + 0.05; for (const c of cams) if (Math.abs(c.lat - p.lat) <= d && distKm(c.lat, c.lon, p.lat, p.lon) <= km) k++; return k; }
const camCell = (cams, p, km) => { const k = near(cams, p, km); return k ? { text: `${n(k)} within ${km} km`, href: mapUrl(p.lat, p.lon) } : 'none listed'; };

// tables for one topic page: { id, title, note, head, rows: [cell], more, asof, credit }; a cell is text or { text, href } or a list of them
export function tablesOf(silo, parts, cams, regionHref, now = new Date()) {
  const out = [];
  const add = (id, t) => { const p = freshPart(parts, id, now); if (p && (p.rows.length || id === 'fires')) out.push({ id, asof: p.asof || (MAX_AGE_H[id] === null ? null : p.fetchedAt), credit: p.credit, ...t(p) }); };
  for (const id of silo.parts) {
    if (id === 'alerts') add(id, (p) => ({ title: 'US weather alerts in force', note: `${n(p.total)} alerts at the time below. The National Weather Service decides; open its page for the text.`, head: ['Alert', 'How many', 'States'], rows: [...p.rows].sort((a, b) => b.areas.some((x) => US.includes(x)) - a.areas.some((x) => US.includes(x)) || b.n - a.n).map((r) => { const st = r.areas.filter((a) => US.includes(a)); return [r.event, n(r.n), st.length ? st.map((a) => (STATES[a] ? { text: STATES[a][1], href: regionHref(STATES[a][0]) } : a)) : 'sea areas only']; }), link: { text: 'National Weather Service alerts', href: 'https://www.weather.gov/alerts' } }));
    if (id === 'aqhi') add(id, (p) => ({ title: 'Air quality in Canada, highest first', note: 'Air Quality Health Index: 1 to 3 low risk, 4 to 6 moderate, 7 to 10 high, above 10 very high.', head: ['Place', 'Index', 'Observed'], rows: p.rows.slice(0, 30).map((r) => [r.place, r.aqhi.toFixed(1), when(r.time)]), more: Math.max(0, p.rows.length - 30) }));
    if (id === 'wind') add(id, (p) => ({ title: 'Wind forecast on the globe', note: 'Wind at 10 m above ground.', head: ['Model', 'Run', 'Valid for'], rows: p.rows.map((r) => [r.model, when(r.run), when(r.valid)]) }));
    if (id === 'quakes') add(id, (p) => ({ title: `Earthquakes of magnitude 2.5 and above in the past day (${p.rows.length})`, note: 'Those with road cameras within 100 km first, then by strength. Preliminary numbers can change.', head: ['Magnitude', 'Where', 'When', 'Road cameras'], rows: [...p.rows].sort((a, b) => (near(cams, b, 100) > 0) - (near(cams, a, 100) > 0) || b.mag - a.mag).slice(0, 40).map((r) => [{ text: r.mag.toFixed(1), href: r.url }, r.place, when(r.time), camCell(cams, r, 100)]), more: Math.max(0, p.rows.length - 40) }));
    if (id === 'fires') add(id, (p) => ({ title: `Mapped US wildfires, latest update first (${p.rows.length})`, note: p.rows.length ? 'Up to 60 fires, also those reported fully contained. Distance is measured from the middle of the mapped area.' : 'No mapped fire in the file. That does not mean there is no fire.', head: ['Fire', 'Where', 'Acres', 'Contained', 'Updated', 'Road cameras'], rows: p.rows.map((r) => [r.name, [r.county, r.state].filter(Boolean).join(', '), r.acres === null ? 'not reported' : n(r.acres), r.contained === null ? 'not reported' : r.contained + '%', when(r.updated), camCell(cams, r, 40)]), link: { text: 'InciWeb incident pages', href: 'https://inciweb.wildfire.gov/' } }));
    if (id === 'heat') add(id, (p) => ({ title: 'Satellite heat detections in the file', note: 'A detection is a hot spot seen from space: a fire, a gas flare or a factory. One fire is counted many times.', head: ['Satellite sensor', 'Detections'], rows: p.rows.map((r) => [r.source.replaceAll('_', ' ').replace(' NRT', ''), n(r.n)]) }));
    if (id === 'stations') add(id, (p) => ({ title: 'Objects in the space station list', note: 'The list names modules and visiting ships separately, so one station has many rows.', head: ['Object', 'Catalog number', 'Tilt of orbit', 'One orbit', 'Orbit data from'], rows: p.rows.map((r) => [r.name, r.id, r.tilt.toFixed(1) + '°', r.minutes ? r.minutes + ' min' : '', when(r.epoch)]) }));
    if (id === 'launches') add(id, (p) => ({ title: 'Recent rocket launches, newest first', note: 'Times and outcomes as Launch Library lists them.', head: ['Launch', 'Who', 'From', 'Time', 'Outcome'], rows: p.rows.map((r) => [r.name.replace(' | ', ': '), r.provider, r.pad, when(r.net), r.status.replace(/^Launch /, '')]) }));
    if (id === 'airspace') add(id, (p) => ({ title: `Prohibited areas, and ${n(p.total)} prohibited or restricted areas in all`, note: 'Most areas by state: ' + p.byState.filter((x) => US.includes(x[0])).slice(0, 8).map((x) => `${x[0]} ${x[1]}`).join(', ') + '.', head: ['Area', 'Place', 'State', 'From', 'To', 'Times'], rows: p.rows.filter((r) => US.includes(r.state)).map((r) => [r.name, r.place, r.state, r.low, r.high, r.times]), link: { text: 'FAA special use airspace', href: 'https://sua.faa.gov/' } }));
    if (id === 'wrecks') add(id, (p) => ({ title: `Most recent wrecks with an article, of ${n(p.total)} on the globe`, note: 'From Wikidata; European wrecks on the globe also come from EMODnet. The record is not complete.', head: ['Wreck', 'Kind', 'Year', 'Position'], rows: p.rows.map((r) => [{ text: r.name, href: r.url }, r.type || 'not stated', String(r.year), `${r.lat.toFixed(2)}, ${r.lon.toFixed(2)}`]) }));
    if (id === 'dams') add(id, (p) => ({ title: `Dams by named operator (${n(p.total)} dams)`, note: 'Hydro and other dam sites in the globe file. Sites with no operator tag are not counted below.', head: ['Operator', 'Dams'], rows: p.rows.map((r) => [r[0], n(r[1])]) }));
    if (id === 'datacenters') add(id, (p) => ({ title: `Data centers by named operator (${n(p.total)} mapped)`, note: 'Buildings and sites tagged as data centers. One campus can be several buildings.', head: ['Operator', 'Mapped'], rows: p.rows.map((r) => [r[0], n(r[1])]) }));
  }
  return out;
}
// the homepage strip: one line per fresh part, nothing when a part is old
export function nowRows(parts, now = new Date()) {
  const p = (id) => freshPart(parts, id, now), out = [], add = (id, f) => { const x = p(id); if (x?.rows.length) out.push({ asof: x.asof || x.fetchedAt, ...f(x) }); };
  add('alerts', (x) => ({ big: n(x.total), text: 'US weather alerts in force', href: '/layers/weather/#alerts' }));
  add('quakes', (x) => ({ big: 'M ' + x.rows[0].mag.toFixed(1), text: 'strongest quake of the past day: ' + x.rows[0].place, href: '/layers/hazards/#quakes' }));
  add('fires', (x) => ({ big: n(x.rows.filter((r) => r.contained !== 100).length), text: 'mapped US wildfires not reported fully contained', href: '/layers/hazards/#fires' }));
  add('launches', (x) => ({ big: x.rows[0].net.slice(5, 10), text: 'newest launch listed: ' + x.rows[0].name.replace(' | ', ': '), href: '/layers/space/#launches' }));
  return out;
}
