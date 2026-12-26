// Iceland Ring Road page: the stops in driving order from Reykjavik (south coast first), and the pure code that turns the road
// agency's open feeds into words. Used by the page (static fallback), functions/iceland-ring-road (live values) and the tests.
// wx = weather station Nr, road = IdButur of the Ring Road section (both directions where they are split), cam = picture file. Matched by distance and section name 2026-12-26.
export const STOPS = [
  { name: 'Hellisheiði', where: 'mountain pass between Reykjavík and Hveragerði', wx: 1, road: [252090037, 902020037], cam: 'hellisheidi_1' },
  { name: 'Markarfljót', where: 'near Seljalandsfoss', wx: 74, road: [901220037], cam: 'markarfljot_3' },
  { name: 'Steinar', where: 'under Eyjafjöll, before Skógafoss', wx: 29, road: [901210037], cam: 'steinar_1' },
  { name: 'Reynisfjall', where: 'hill above Vík', wx: 79, road: [901040037], cam: 'reynisfjall_1' },
  { name: 'Mýrdalssandur', where: 'open sand east of Vík', wx: 6, road: [901030037], cam: 'myrdalssandur_3' },
  { name: 'Eldhraun', where: 'lava field before Kirkjubæjarklaustur', wx: 105, road: [901020037], cam: 'eldhraun_3' },
  { name: 'Gígjukvísl', where: 'Skeiðarársandur, before Skaftafell', wx: 106, road: [912090037], cam: 'gigjukvisl_4' },
  { name: 'Kvísker', where: 'between Skaftafell and Jökulsárlón', wx: 57, road: [912070037], cam: 'kvisker_1' },
  { name: 'Skógey', where: 'just west of Höfn', wx: 141, road: [812050037], cam: 'skogey_1' },
  { name: 'Hvalnesskriður', where: 'scree slopes east of Höfn', wx: 107, road: [912030037], cam: 'hvalnesskridur_3' },
  { name: 'Kambaskriður', where: 'coast road in the East Fjords', wx: 89, road: [911400037], cam: 'kambaskridur_3' },
  { name: 'Fagridalur', where: 'valley between Reyðarfjörður and Egilsstaðir', wx: 110, road: [911210037], cam: 'graefur_1' },
  { name: 'Möðrudalsöræfi', where: 'highland stretch between Egilsstaðir and Mývatn', wx: 52, road: [911000037], cam: 'modrudalsoraefi_1' },
  { name: 'Mývatnsöræfi', where: 'desert east of Mývatn', wx: 40, road: [910040037], cam: 'myvatnsoraefi_1' },
  { name: 'Fljótsheiði', where: 'hill beside Goðafoss', wx: 99, road: [910010037], cam: 'fljotsheidi_1' },
  { name: 'Öxnadalsheiði', where: 'mountain pass west of Akureyri', wx: 4, road: [909010037], cam: 'oxnadalsheidi_1' },
  { name: 'Vatnsskarð', where: 'pass between Varmahlíð and Blönduós', wx: 24, road: [908020037], cam: 'vatnsskard_1' },
  { name: 'Gauksmýri', where: 'near Hvammstangi', wx: 64, road: [907160037], cam: 'gauksmyri_1' },
  { name: 'Holtavörðuheiði', where: 'mountain pass between north and west Iceland', wx: 3, road: [904060037], cam: 'holtavorduheidi_3' },
  { name: 'Hafnarfjall', where: 'below the mountain by Borgarnes', wx: 12, road: [804020037], cam: 'hafnarfjall_1' },
  { name: 'Blikdalsá', where: 'Kjalarnes, the last stretch back to Reykjavík', wx: 94, road: [903030037], cam: 'blikdalsa_1' },
];
export const NO_ROAD = 'No road report', NO_WX = 'No weather reading right now';

const HOUR = 3600000;
const num = (v, min, max) => (typeof v === 'number' && v >= min && v <= max ? v : null); // a broken sensor's -999 is not a reading
const degrees = (v) => `${Math.round(v) || 0}°C`; // || 0: never "-0"
const wind = (v) => `${Math.round(v)} m/s (${Math.round(v * 2.237)} mph)`;
const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }); // Iceland keeps UTC all year
const stationTime = (s) => { const m = /^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/.exec(s ?? ''); return m ? Date.UTC(+m[3], m[2] - 1, +m[1], +m[4], +m[5]) : NaN; };
const whenOld = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const recent = (t, now, hours) => now - t < hours * HOUR && t - now < HOUR / 2; // false for a missing, old or future time

// The agency's state codes (all that its feed used on 2026-12-26). A code not listed here is never called open.
const LEVEL = { GREIDFAERT: 'ok', HALKUBLETTIR: 'icy', HALKA: 'icy', FLUGHALT: 'icy', SNJOTHEKJA: 'icy', LOKAD: 'closed', OFAERT_VEDUR: 'closed', OFAERT_ANNAD: 'closed', OTHEKKT: 'none', EKKI_I_THJONUSTU: 'none' };
const EXTRA = [null, undefined, '', 'SKAFRENNINGUR', 'THOKA', 'ELJAGANGUR', 'OTHEKKT']; // blowing snow, fog, snow showers, unknown
const WORST = ['closed', 'odd', 'icy', 'none', 'ok']; // unknown beats fine: one good direction never speaks for the other
function sectionLevel(r, now) {
  if (!r || !recent(Date.parse(r.DagsKeyrtUt), now, 3)) return 'none';
  if (r.AstandVidbotaruppl === 'ALLUR_AKSTUR_BANN' || LEVEL[r.AstandYfirbord] === 'closed') return 'closed'; // stays closed however long ago it was reported
  if (!recent(Date.parse(r.DagsSkrad), now, 24)) return 'none';
  return Object.hasOwn(LEVEL, r.AstandYfirbord) && EXTRA.includes(r.AstandVidbotaruppl) ? LEVEL[r.AstandYfirbord] : 'odd';
}
// Ring Road sections the agency names without "Hringvegur": the Hvalfjordur tunnel (both ways), Ljosavatnsskard, Myvatnsheidi, Vik,
// Egilsstadir town (by its name and place in the list; not checked on a map, and one closure too many is the safe side)
const ALSO = [904690037, 814700037, 909060037, 910020037, 801100037, 911040037];
const onRingRoad = (r) => /^Hringvegur(?!\s+-)/.test(r?.FulltNafnButs) || ALSO.includes(r?.IdButur) || STOPS.some((s) => s.road.includes(r?.IdButur)); // "Hringvegur - Hvítá" is a side road
const sectionName = (r) => r.FulltNafnButs.replace(/^Hringvegur\s*[.:]*\s*(um\s+)?/, '');

const reported = (t, now) => (recent(t, now, 24) ? when(t) : Number.isNaN(t) ? 'date unknown' : whenOld(t));

// weather, roads: the feeds as parsed, or null when one did not answer. Old readings are dropped, never shown as today's.
export function readings(weather, roads, now) {
  const stops = STOPS.map((s) => {
    const w = weather?.find((x) => x?.Nr === s.wx), at = stationTime(w?.Dags), fresh = recent(at, now, 3);
    const got = s.road.map((id) => { const r = roads?.find((x) => x?.IdButur === id); return { r, level: sectionLevel(r, now) }; });
    // where the two directions are split, the worse one is shown
    const { r, level } = got.sort((a, b) => WORST.indexOf(a.level) - WORST.indexOf(b.level))[0];
    const [air, surface, speed, gust] = [num(w?.Hiti, -60, 40), num(w?.Veghiti, -60, 70), num(w?.Vindhradi, 0, 100), num(w?.Vindhvida, 0, 100)].map((v) => (fresh ? v : null));
    const parts = [air !== null && `Air ${degrees(air)}`, surface !== null && `road surface ${degrees(surface)}`, speed !== null && `wind ${Math.round(speed)} m/s`, gust !== null && `gusts ${wind(gust)}`].filter(Boolean);
    return { ...s, gust, surface, level,
      road: level === 'none' ? NO_ROAD : `${r.AstandLysingEn || r.AstandLysing || 'See the official map'} (reported ${reported(Date.parse(r.DagsSkrad), now)})${r.FrkvLysingEn ? `. Roadworks: ${r.FrkvLysingEn}` : ''}`,
      weather: parts.length ? `${parts.join(', ')} at ${when(at).slice(-5)}` : NO_WX };
  });
  // Closures are looked for on every section we know, not only at the stops. The page names what it finds and never says the road is
  // open or that nothing is closed: two reviews (12-26) found ways such a sentence goes wrong. Do not add one.
  const sections = (roads ?? []).filter(onRingRoad).map((r) => ({ name: sectionName(r), level: sectionLevel(r, now) }));
  const of = (l) => sections.filter((x) => x.level === l), names = (l) => [...new Set(of(l).map((x) => x.name))].join('; ');
  const icy = of('icy').length, known = icy + of('ok').length;
  const top = (k, sign) => stops.filter((s) => s[k] !== null).sort((a, b) => sign * (a[k] - b[k]))[0];
  const windiest = top('gust', -1), coldest = top('surface', 1);
  const summary = [
    names('closed') && `Marked closed or impassable: ${names('closed')}.`,
    names('odd') && `Unusual report, see the official map: ${names('odd')}.`,
    known && `Ice, snow or slippery road on ${icy} of ${known} Ring Road sections reported in the last 24 hours.`,
    !sections.some((x) => x.level !== 'none') && (windiest || coldest) && 'Road reports are not loading: check the official map for closures.',
    windiest && `Strongest gusts at our stops: ${windiest.name}, ${wind(windiest.gust)}.`,
    coldest && `Coldest road surface: ${coldest.name}, ${degrees(coldest.surface)}.`,
  ].filter(Boolean).join(' ') || null;
  return { stops, summary, checked: `Checked ${when(now)} Iceland time.` };
}
