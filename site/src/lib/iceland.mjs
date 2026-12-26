// Iceland Ring Road page: the stops in driving order from Reykjavik (south coast first), and the pure code that turns the road
// agency's open feeds into words. Used by the page (static fallback), functions/iceland-ring-road (live values) and the tests.
// wx = weather station Nr, road = IdButur of the Ring Road section, cam = picture file. Matched by distance and section name 2026-12-26.
export const STOPS = [
  { name: 'Hellisheiði', where: 'mountain pass between Reykjavík and Hveragerði', wx: 1, road: 902020037, cam: 'hellisheidi_1' },
  { name: 'Markarfljót', where: 'near Seljalandsfoss', wx: 74, road: 901210037, cam: 'markarfljot_3' },
  { name: 'Steinar', where: 'under Eyjafjöll, before Skógafoss', wx: 29, road: 901210037, cam: 'steinar_1' },
  { name: 'Reynisfjall', where: 'hill above Vík', wx: 79, road: 901040037, cam: 'reynisfjall_1' },
  { name: 'Mýrdalssandur', where: 'open sand east of Vík', wx: 6, road: 901030037, cam: 'myrdalssandur_3' },
  { name: 'Eldhraun', where: 'lava field before Kirkjubæjarklaustur', wx: 105, road: 901020037, cam: 'eldhraun_3' },
  { name: 'Gígjukvísl', where: 'Skeiðarársandur, before Skaftafell', wx: 106, road: 912090037, cam: 'gigjukvisl_4' },
  { name: 'Kvísker', where: 'between Skaftafell and Jökulsárlón', wx: 57, road: 912070037, cam: 'kvisker_1' },
  { name: 'Skógey', where: 'just west of Höfn', wx: 141, road: 812050037, cam: 'skogey_1' },
  { name: 'Hvalnesskriður', where: 'scree slopes east of Höfn', wx: 107, road: 912030037, cam: 'hvalnesskridur_3' },
  { name: 'Kambaskriður', where: 'coast road in the East Fjords', wx: 89, road: 911400037, cam: 'kambaskridur_3' },
  { name: 'Fagridalur', where: 'valley between Reyðarfjörður and Egilsstaðir', wx: 110, road: 911210037, cam: 'graefur_1' },
  { name: 'Möðrudalsöræfi', where: 'highland stretch between Egilsstaðir and Mývatn', wx: 52, road: 911000037, cam: 'modrudalsoraefi_1' },
  { name: 'Mývatnsöræfi', where: 'desert east of Mývatn', wx: 40, road: 910040037, cam: 'myvatnsoraefi_1' },
  { name: 'Fljótsheiði', where: 'hill beside Goðafoss', wx: 99, road: 910010037, cam: 'fljotsheidi_1' },
  { name: 'Öxnadalsheiði', where: 'mountain pass west of Akureyri', wx: 4, road: 909010037, cam: 'oxnadalsheidi_1' },
  { name: 'Vatnsskarð', where: 'pass between Varmahlíð and Blönduós', wx: 24, road: 908020037, cam: 'vatnsskard_1' },
  { name: 'Gauksmýri', where: 'near Hvammstangi', wx: 64, road: 907160037, cam: 'gauksmyri_1' },
  { name: 'Holtavörðuheiði', where: 'mountain pass between north and west Iceland', wx: 3, road: 904060037, cam: 'holtavorduheidi_3' },
  { name: 'Hafnarfjall', where: 'below the mountain by Borgarnes', wx: 12, road: 804020037, cam: 'hafnarfjall_1' },
  { name: 'Blikdalsá', where: 'Kjalarnes, the last stretch back to Reykjavík', wx: 94, road: 903030037, cam: 'blikdalsa_1' },
];
export const NO_ROAD = 'No road report', NO_WX = 'No weather reading right now';

const HOUR = 3600000;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const degrees = (v) => `${Math.round(v) || 0}°C`; // || 0: never "-0"
const wind = (v) => `${Math.round(v)} m/s (${Math.round(v * 2.237)} mph)`;
const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }); // Iceland keeps UTC all year
const stationTime = (s) => { const m = /^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/.exec(s ?? ''); return m ? Date.UTC(+m[3], m[2] - 1, +m[1], +m[4], +m[5]) : NaN; };
const CLOSED = /closed|impassable/i, ICY = /slippery|ice|snow/i;

// weather, roads: the feeds as parsed, or null when one did not answer. Old readings are dropped, never shown as today's.
export function readings(weather, roads, now) {
  const stops = STOPS.map((s) => {
    const w = weather?.find((x) => x?.Nr === s.wx), r = roads?.find((x) => x?.IdButur === s.road);
    const freshWx = w && now - stationTime(w.Dags) < 3 * HOUR, freshRoad = r && now - Date.parse(r.DagsKeyrtUt) < 3 * HOUR;
    const state = freshRoad && r.AstandLysingEn && !/not known/i.test(r.AstandLysingEn) ? r.AstandLysingEn : null;
    const [air, surface, speed, gust] = [w?.Hiti, w?.Veghiti, w?.Vindhradi, w?.Vindhvida].map((v) => (freshWx ? num(v) : null));
    const parts = [air !== null && `Air ${degrees(air)}`, surface !== null && `road surface ${degrees(surface)}`, speed !== null && `wind ${Math.round(speed)} m/s`, gust !== null && `gusts ${wind(gust)}`].filter(Boolean);
    return { ...s, gust, surface, state, level: !state ? 'none' : CLOSED.test(state) ? 'closed' : ICY.test(state) ? 'icy' : 'ok',
      road: state ? `${state} (reported ${when(Date.parse(r.DagsSkrad))})` : NO_ROAD, weather: parts.length ? `${parts.join(', ')} at ${when(stationTime(w.Dags)).slice(-5)}` : NO_WX };
  });
  const known = stops.filter((s) => s.state).length, of = (l) => stops.filter((s) => s.level === l);
  const top = (k, sign) => stops.filter((s) => s[k] !== null).sort((a, b) => sign * (a[k] - b[k]))[0];
  const windiest = top('gust', -1), coldest = top('surface', 1), shut = of('closed');
  const summary = [
    known && (shut.length ? `Closed or impassable at: ${shut.map((s) => s.name).join(', ')}.` : `None of the ${known} stops with a report is marked closed.`),
    known && `Ice, snow or slippery road at ${of('icy').length} of ${known}.`,
    windiest && `Strongest gusts: ${windiest.name}, ${wind(windiest.gust)}.`,
    coldest && `Coldest road surface: ${coldest.name}, ${degrees(coldest.surface)}.`,
  ].filter(Boolean).join(' ') || null;
  return { stops, summary, checked: `Checked ${when(now)} Iceland time.` };
}
