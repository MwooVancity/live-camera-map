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

const reported = (t, now) => (recent(t, now, 24) ? when(t) : Number.isNaN(t) ? 'date unknown' : whenOld(t));

// One row of the road feed. The agency's own words are quoted, never translated or ranked: five reviews (12-26) broke every try at that.
// Only the colour is ours: 'closed' if the code, the ban or the words say so, 'ok' only for a plain "Easily passable" with nothing attached.
function report(r, now) {
  if (!r || !recent(Date.parse(r.DagsKeyrtUt), now, 3)) return { level: 'none' };
  const words = r.AstandLysingEn || r.AstandLysing || 'See the official map', notes = [r.FrkvLysingEn || r.FrkvLysing, r.AsthungiLysingEn || r.AsthungiLysing].filter(Boolean);
  const closed = /^(LOKAD|OFAERT)/.test(r.AstandYfirbord) || r.AstandVidbotaruppl === 'ALLUR_AKSTUR_BANN' || /closed|impassable/i.test([words, ...notes].join(' '));
  if (!closed && (!recent(Date.parse(r.DagsSkrad), now, 24) || ['OTHEKKT', 'EKKI_I_THJONUSTU'].includes(r.AstandYfirbord))) return { level: 'none' }; // an old closure stays, with its date
  const plain = r.AstandYfirbord === 'GREIDFAERT' && !r.AstandVidbotaruppl && words === 'Easily passable' && !notes.length;
  const said = words === 'Easily passable' && !plain ? `${words}, with a warning on the official map` : words;
  return { level: closed ? 'closed' : plain ? 'ok' : 'care', words: said, text: `${[said, ...notes].join('. ')} (reported ${reported(Date.parse(r.DagsSkrad), now)})` };
}
const unique = (list) => [...new Set(list)];

// weather, roads: the feeds as parsed, or null when one did not answer. Old readings are dropped, never shown as today's.
export function readings(weather, roads, now) {
  const stops = STOPS.map((s) => {
    const w = weather?.find((x) => x?.Nr === s.wx), at = stationTime(w?.Dags), fresh = recent(at, now, 3);
    // every row of every direction; a direction with no report is said, not hidden
    const got = s.road.flatMap((id) => { const rows = (roads ?? []).filter((x) => x?.IdButur === id); return (rows.length ? rows : [null]).map((r) => report(r, now)); });
    const level = ['closed', 'care', 'none', 'ok'].find((l) => got.some((g) => g.level === l)), silent = got.every((g) => g.level === 'none');
    const [air, surface, speed, gust] = [num(w?.Hiti, -60, 40), num(w?.Veghiti, -60, 70), num(w?.Vindhradi, 0, 100), num(w?.Vindhvida, 0, 100)].map((v) => (fresh ? v : null));
    const parts = [air !== null && `Air ${degrees(air)}`, surface !== null && `road surface ${degrees(surface)}`, speed !== null && `wind ${Math.round(speed)} m/s`, gust !== null && `gusts ${wind(gust)}`].filter(Boolean);
    return { ...s, gust, surface, level,
      words: silent ? null : unique(got.map((g) => g.words ?? NO_ROAD)).join(' / '), road: silent ? NO_ROAD : unique(got.map((g) => g.text ?? NO_ROAD)).join(' / other direction: '),
      weather: parts.length ? `${parts.join(', ')} at ${when(at).slice(-5)}` : NO_WX };
  });
  // These stops only, and never that the road is open or that nothing is closed: any list of the whole Ring Road had holes. Do not add one.
  const said = stops.filter((s) => s.words), closed = stops.filter((s) => s.level === 'closed'), silent = stops.length - said.length;
  const counts = unique(said.map((s) => s.words)).map((w) => ({ w, n: said.filter((s) => s.words === w).length })).sort((x, y) => y.n - x.n);
  const top = (k, sign) => stops.filter((s) => s[k] !== null).sort((a, b) => sign * (a[k] - b[k]))[0];
  const windiest = top('gust', -1), coldest = top('surface', 1);
  const summary = [
    closed.length && `Marked closed or impassable: ${closed.map((s) => s.name).join(', ')}.`,
    said.length && `Road agency reports at our ${stops.length} stops: ${counts.map((c) => `${c.w} (${c.n})`).join(', ')}${silent ? `, no report (${silent})` : ''}.`,
    !said.length && (windiest || coldest) && 'Road reports are not loading.',
    windiest && `Strongest gusts: ${windiest.name}, ${wind(windiest.gust)}.`,
    coldest && `Coldest road surface: ${coldest.name}, ${degrees(coldest.surface)}.`,
  ].filter(Boolean).join(' ') || null;
  const published = Math.max(...(roads ?? []).map((r) => Date.parse(r?.DagsKeyrtUt)).filter((t) => recent(t, now, 3)));
  return { stops, summary, checked: `Checked ${when(now)} Iceland time${Number.isFinite(published) ? ` (road reports published ${when(published).slice(-5)})` : ''}.` };
}
