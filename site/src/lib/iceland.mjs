// Iceland Ring Road page: pick a drive, see what the road agency and the weather office say about every section of it.
// Pure code, used by functions/iceland-ring-road (live values), the page's own script (the picked drive) and the tests.
// The whole of road 1: every VEGNR 1 line in the agency's faerdferlar2017_1, checked 2026-12-28: each section touches the next, no gap.
export const TOWNS = ['Reykjavík', 'Selfoss', 'Hvolsvöllur', 'Vík', 'Kirkjubæjarklaustur', 'Skaftafell', 'Jökulsárlón', 'Höfn', 'Djúpivogur', 'Egilsstaðir', 'Mývatn', 'Akureyri', 'Varmahlíð', 'Blönduós', 'Staðarskáli', 'Borgarnes'];
export const AT = [[64.14, -21.9], [63.94, -21], [63.75, -20.23], [63.42, -19.01], [63.79, -18.05], [64.02, -16.97], [64.05, -16.18], [64.25, -15.2], [64.66, -14.28], [65.26, -14.4], [65.64, -16.91], [65.68, -18.09], [65.55, -19.45], [65.66, -20.28], [65.15, -21.08], [64.54, -21.92]];
export const KM = [55, 50, 80, 75, 70, 55, 65, 105, 150, 165, 85, 95, 50, 80, 95, 75]; // by road 1, to 5 km: the agency's lines, checked against OSRM 2026-12-28 (which takes the Öxi pass from Djúpivogur; road 1 does not)
// [leg, name, ids]. 902340037 (Þrengsli) is left out: 3 km of road 1, but its report speaks for road 39.
export const SECTIONS = [
  [0, 'Reykjavík to Geirland', [914020037, 1410010037, 903010037]], [0, 'Sandskeið', [253020037, 902010037]], [0, 'Hellisheiði pass', [252090037, 902020037]], [0, 'Hveragerði to Selfoss', [902030037]],
  [1, 'Selfoss to Þjórsá', [902040037]], [1, 'Þjórsá to Hella', [901130037]], [1, 'Hella to Hvolsvöllur', [901230037]],
  [2, 'Hvolsvöllur to Markarfljót', [901220037]], [2, 'Seljalandsfoss area to Steinar', [901210037]], [2, 'Skógafoss area to Dyrhólaey turn', [901050037]], [2, 'Reynisfjall, hill above Vík', [901040037]],
  [3, 'Vík', [801100037]], [3, 'Mýrdalssandur sands', [901030037]], [3, 'Skálm to Skaftártunga turn', [801040037]], [3, 'Eldhraun lava field', [901020037]],
  [4, 'Kirkjubæjarklaustur to Núpsstaður', [901010037]], [4, 'Skeiðarársandur sands', [912090037]],
  [5, 'Freysnes to Fagurhólsmýri', [812090037]], [5, 'Fagurhólsmýri to Kvísker', [912080037]], [5, 'Breiðamerkursandur to Jökulsárlón', [912070037]],
  [6, 'Jökulsárlón to Hólmur', [912060037]], [6, 'Hornafjarðarfljót to Höfn turn', [812050037]],
  [7, 'Höfn turn to Hvalnes', [912040037]], [7, 'Hvalnes and Þvottá slopes', [912030037]], [7, 'Þvottá to Djúpivogur', [912020037]],
  [8, 'Djúpivogur to Streiti', [912010037]], [8, 'Streiti to Breiðdalsvík', [911080037]], [8, 'Breiðdalsvík to Stöðvarfjörður', [911400037]], [8, 'Stöðvarfjörður to Fáskrúðsfjörður', [911270037]], [8, 'Fáskrúðsfjörður to south tunnel mouth', [911440037]], [8, 'Fáskrúðsfjörður tunnel', [911260037]], [8, 'North tunnel mouth to Reyðarfjörður', [911430037]], [8, 'Fagridalur valley', [911210037]],
  [9, 'Egilsstaðir and Fellabær', [911040037]], [9, 'Fellabær to Hlíðarvegur', [911030037]], [9, 'Jökuldalur valley', [911020037]], [9, 'Highland road, south part', [911010037]], [9, 'Highland road, north part', [911000037]], [9, 'Biskupsháls ridge', [910460037]], [9, 'Mývatnsöræfi desert', [910040037]], [9, 'Nature baths to Reykjahlíð', [810040037]],
  [10, 'Lake Mývatn', [910030037]], [10, 'Mývatnsheiði moor', [910020037]], [10, 'Fljótsheiði, by Goðafoss', [910010037]], [10, 'Ljósavatnsskarð pass', [909060037]], [10, 'Vaðlaheiði tunnel', [909000037]], [10, 'Vaðlaheiði tunnel to Akureyri', [909350037]],
  [11, 'Akureyri', [909360037]], [11, 'Akureyri to Ólafsfjörður turn', [909030037]], [11, 'Öxnadalur valley', [909020037]], [11, 'Öxnadalsheiði pass', [909010037]], [11, 'Fremri-Kot to Kjálkavegur', [908040037]], [11, 'Kjálkavegur to Varmahlíð', [908030037]],
  [12, 'Vatnsskarð pass', [908020037]], [12, 'Langidalur valley', [908010037]],
  [13, 'Blönduós to Gljúfurá', [907210037]], [13, 'Gljúfurá to Víðigerði', [770040037]], [13, 'Víðigerði to Hvammstangi turn', [907160037]], [13, 'Hvammstangi turn to Staðarskáli', [907150037]],
  [14, 'Holtavörðuheiði pass', [904060037]], [14, 'Norðurárdalur valley', [904050037]], [14, 'Baulan to Borgarnes', [904040037]],
  [15, 'Hafnarfjall', [804020037]], [15, 'Melasveit to Grundartangi', [904010037]], [15, 'Grundartangi to Hvalfjörður tunnel', [904000037]], [15, 'Hvalfjörður tunnel', [904690037, 814700037]], [15, 'Kjalarnes', [903030037]], [15, 'Mosfellsbær to Reykjavík', [903020037]],
].map(([leg, name, ids]) => ({ leg, name, ids }));
// road camera pictures we pass on, by section id
export const CAMS = { 902020037: 'hellisheidi_1', 901220037: 'markarfljot_3', 901210037: 'steinar_1', 901040037: 'reynisfjall_1', 901030037: 'myrdalssandur_3', 901020037: 'eldhraun_3', 912090037: 'gigjukvisl_4', 912070037: 'kvisker_1', 812050037: 'skogey_1', 912030037: 'hvalnesskridur_3', 911400037: 'kambaskridur_3', 911210037: 'graefur_1', 911000037: 'modrudalsoraefi_1', 910040037: 'myvatnsoraefi_1', 910010037: 'fljotsheidi_1', 909010037: 'oxnadalsheidi_1', 908020037: 'vatnsskard_1', 907160037: 'gauksmyri_1', 904060037: 'holtavorduheidi_3', 804020037: 'hafnarfjall_1', 903030037: 'blikdalsa_1' };
// weather stations the feed ties to no section, matched by distance 2026-12-26: station number to section id
const STATION = { 1: 902020037, 74: 901220037, 29: 901210037, 79: 901040037, 6: 901030037, 105: 901020037, 106: 912090037, 57: 912070037, 141: 812050037, 107: 912030037, 89: 911400037, 110: 911210037, 52: 911000037, 40: 910040037, 99: 910010037, 4: 909010037, 24: 908020037, 64: 907160037, 3: 904060037, 12: 804020037, 94: 903030037 };
// Gust spots on road 1: agency list vindhvidustadir_2026_1, read 2026-12-28. Directions are the agency's; the English is our short translation. [section id, place, lat, lon, directions, note]
export const SPOTS = [
  [902030037, 'Ingólfsfjall', 63.956, -21.053, 'N', 'Hard gusts off the mountain, usually straight across the road.'],
  [901210037, 'Heimaland', 63.593, -19.965, 'E ENE', 'Gusts drop through gaps in the cliffs.'],
  [901210037, 'Hvammur', 63.573, -19.879, 'E ESE', 'Very gusty on a short stretch, and it can hit from either side. No place measures gusty weather more often.'],
  [901210037, 'Steinar', 63.543, -19.673, 'E ENE', 'A long stretch, worst in autumn and winter. The wind meter here can read too low in north-easterlies.'],
  [901050037, 'Drangshlíðarmúli', 63.523, -19.579, 'E', 'Strong gusts west of the headland.'],
  [901050037, 'Skógar', 63.522, -19.532, 'E', 'Cars have been blown off the road here, just west of Skógafoss.'],
  [901050037, 'Steigaroddar', 63.446, -19.202, 'E', 'Fierce, steady wind almost straight across the road.'],
  [901040037, 'Reynisfjall', 63.453, -19.039, 'SW', 'Gusts fall off the mountain across about 500 m of road. Not common, mostly in winter. Snow showers can blind you, and ice adds to the risk.'],
  [901040037, 'Grafarhóll', 63.438, -19.029, 'E WSW', 'Swirling gusts on the hill down to Vík. Worse for tall vehicles.'],
  [901010037, 'Hótel Núpar', 63.931, -17.707, 'NNW', 'Wind has torn asphalt off the road here.'],
  [901010037, 'Lómagnúpur', 63.957, -17.527, 'N ENE', 'Gusts burst down from a gap in the cliff.'],
  [812090037, 'Svínafell', 63.986, -16.881, 'NE', 'Air pours down between two glacier tongues.'],
  [812090037, 'Sandfell to Hof', 63.912, -16.74, 'E ENE', 'A major storm stretch, with gusts mostly straight across the road.'],
  [912070037, 'Kvísker', 63.968, -16.422, 'WNW', 'Extremely hard gusts off the Öræfajökull glacier.'],
  [912060037, 'Hali', 64.13, -16.061, 'NNW', 'Cars have been blown off the road here.'],
  [912060037, 'Borgarhöfn', 64.183, -15.82, 'N NW NNW', 'Cars have been blown away here, by gusts straight across the road.'],
  [912040037, 'Dynjandi', 64.29, -15.084, 'N NNE NE', 'About 4 km where gusts can come from any side.'],
  [912040037, 'Þorgeirsstaðir', 64.357, -14.924, 'W WNW NW', '3 to 4 km of gusts at an angle to the road. Eddies can also come along it from the south-west or south.'],
  [912040037, 'Reyðará', 64.418, -14.744, 'NW', 'Rare, but violent in the worst storms.'],
  [912040037, 'Svínhólar', 64.437, -14.667, 'N', 'Wind funnels out of a valley straight across the road.'],
  [912030037, 'Hvalnes and Þvottá slopes', 64.47, -14.5, 'N S SSW SW NW NNW', 'A long stretch with a high risk of being blown off, even when it is calm elsewhere. Flying sand and stones in south-westerlies.'],
  [912020037, 'Hofsdalur', 64.552, -14.613, 'N NW NNW', 'A short stretch in the bend just east of the Hofsá bridge.'],
  [912020037, 'Blábjörg', 64.593, -14.513, 'N NW NNW', 'About 3 km. Wind has torn asphalt off the bend at Hólsnes. Gusts can also hit from the south-west or south.'],
  [912020037, 'Hamarsfjörður', 64.657, -14.458, 'N NW', 'About 4 km. Cars have often been blown off the road. Gusts can also come from the sea or the south-west.'],
  [912010037, 'Urðarteigur', 64.72, -14.401, 'N NNW', 'About 1 km of gusts over a small rise.'],
  [912010037, 'Streiti', 64.72, -14.037, 'N NW NNW', 'A 7 km stretch with wind almost straight across the road.'],
  [911400037, 'Stöðvarfjörður', 64.838, -13.958, 'SE', 'Wind has torn the surface off. Risky in the bend by the Stöðvará bridge.'],
  [911270037, 'Fáskrúðsfjörður', 64.899, -13.866, 'S', '3 to 4 km of gusts off the mountains, straight across the road.'],
  [911210037, 'Græfur, Fagridalur', 65.184, -14.34, 'NW', 'Cars have been blown off along a 2 to 3 km stretch.'],
  [911020037, 'Hvanná', 65.361, -14.886, 'NW', '4 to 5 km, straight across the road. Worst with ice and drifting snow.'],
  [903030037, 'Kjalarnes', 64.215, -21.78, 'N NNE', 'One of the worst gust spots in Iceland. Vehicles are often blown off.'],
  [903030037, 'Blikdalsá', 64.255, -21.83, 'E ESE SE', 'Cars have been blown off in several places.'],
  [804020037, 'Hafnarfjall', 64.488, -21.949, 'NE ENE E ESE SE', 'Cars and trailers are often blown off, at any time of year.'],
  [770040037, 'Enniskot', 65.457, -20.552, 'ESE SE SSE', 'Cars have been blown off. Wind hits straight across on the rise.'],
  [908010037, 'Breiðavaðsbrekka', 65.667, -20.239, 'NE', 'Cars have often been blown off, mostly in winter, sometimes with ice.'],
  [909030037, 'Moldhaugnaháls', 65.719, -18.175, 'SW', 'Sudden gusts along about 5 km. Vehicles often get into trouble.'],
  [909060037, 'Ljósavatnsskarð', 65.715, -17.75, 'SW WSW W', 'Very gusty between high mountains.'],
].map(([id, name, lat, lon, dirs, note]) => ({ id, name, at: [lat, lon], dirs: dirs.split(' '), note }));
const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const STRONG = 15, STORM = 20; // m/s, both ours. 15 from a spot's bad direction, or 20 from anywhere, is flagged
const FROZEN = 1; // hours: every feed here is rewritten within 10 minutes, so an hour behind is a feed that stopped
export const NO_ROAD = 'No road report';

const HOUR = 3600000;
const num = (v, min, max) => (typeof v === 'number' && v >= min && v <= max ? v : null); // a broken sensor's -999 is not a reading
// own date words, not toLocaleString: that alone took over 20 ms and the free plan allows 10 (2026-12-28). Iceland keeps UTC all year
const two = (n) => String(n).padStart(2, '0'), clock = (t) => { const d = new Date(t); return `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`; };
const date = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]}`; };
const stationTime = (s) => { const m = /^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/.exec(s ?? ''); return m ? Date.UTC(+m[3], m[2] - 1, +m[1], +m[4], +m[5]) : NaN; };
const whenOld = (t) => `${date(t)} ${new Date(t).getUTCFullYear()}`;
const recent = (t, now, hours) => now - t < hours * HOUR && t - now < HOUR / 2; // false for a missing, old or future time

const reported = (t, now) => (recent(t, now, 24) ? (whenOld(t) === whenOld(now) ? `today ${clock(t)}` : `${date(t)}, ${clock(t)}`) : Number.isNaN(t) ? 'date unknown' : whenOld(t));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const unique = (list) => [...new Set(list)];
const km = (a, b) => Math.hypot((a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180), a[0] - b[0]) * 111.2;
const near = (dirs, dir) => dirs.some((d) => [0, 1, 15].includes((POINTS.indexOf(d) - POINTS.indexOf(dir) + 16) % 16));
// Rounded once, here: the limits judge the number the reader sees. A gust under the mean wind is a broken sensor: no reading, unless the mean wind alone is strong.
const gustOf = (g, mean) => (g !== null && g >= (mean ?? 0) ? Math.round(g) : mean >= STRONG ? Math.round(mean) : null);
const SHUT = /closed|closure|impassable|blocked|avalanche|washed|no traffic|loka[ðnr]|teppt|snjóflóð|lokuð|lokun|ófær/i;

// One row of the road feed. The agency's own words are quoted, never translated or ranked: five reviews (12-26) broke every try at that.
// Only the colour is ours: 'closed' if the code, the ban or the words say so, 'ok' only for a plain "Easily passable" with nothing attached.
export function report(r, now) {
  if (!r || !recent(Date.parse(r.DagsKeyrtUt), now, FROZEN)) return { level: 'none' };
  // its English can be milder than its own code: HALKA ("Hált", slippery) came as "Spots of ice/snowshowers" on 7 sections on 2026-12-28
  const harder = { HALKA: 'Slippery', FLUGHALT: 'Extremely slippery' }[r.AstandYfirbord], english = r.AstandLysingEn && harder && !r.AstandLysingEn.startsWith(harder) && !/^extremely/i.test(r.AstandLysingEn) ? [harder, ...r.AstandLysingEn.split('/').slice(1)].join('/') : r.AstandLysingEn;
  const words = english || harder || r.AstandLysing || 'See the official map', notes = [r.FrkvLysingEn || r.FrkvLysing, r.AsthungiLysingEn || r.AsthungiLysing].filter(Boolean);
  const closed = /^(LOKAD|OFAERT)/.test(r.AstandYfirbord) || r.AstandVidbotaruppl === 'ALLUR_AKSTUR_BANN' || SHUT.test([r.AstandLysing, r.AstandLysingEn, r.FrkvLysing, r.FrkvLysingEn, r.AsthungiLysing, r.AsthungiLysingEn].join(' '));
  const warned = notes.length > 0 || !!r.FrkvAudkenni || !!r.AsthungiAudkenni;
  const unknown = ['OTHEKKT', 'EKKI_I_THJONUSTU'].includes(r.AstandYfirbord);
  if (unknown && !closed && !warned) return { level: 'none' };
  const plain = r.AstandYfirbord === 'GREIDFAERT' && !r.AstandVidbotaruppl && words === 'Easily passable' && !warned;
  if (!closed && !recent(Date.parse(r.DagsSkrad), now, plain ? 24 : 72)) return { level: 'none' }; // good news expires in a day, bad news in three, a closure never: each shows its age
  const said = closed ? (unknown || words === 'Easily passable' ? 'Marked closed' : words)
    : unknown ? `${NO_ROAD}, with a warning on the official map` : plain ? words : words === 'Easily passable' ? 'Warning attached, see the official map' // never "passable" beside a warning: the note may say shut in words we do not know
    : warned && !notes.length ? `${words}, with a warning on the official map` : words;
  return { level: closed ? 'closed' : plain ? 'ok' : 'care', words: said, notes, text: `${[closed && !SHUT.test([said, ...notes].join(' ')) && 'Marked closed', said, ...notes].filter(Boolean).join('. ')} (${reported(Date.parse(r.DagsSkrad), now)})` };
}

// weather, roads, notices: the feeds as parsed, or null when one did not answer. Old readings are dropped, never shown as today's.
export function ring(weather, roads, feedNotices, now) {
  // a feed that stopped hours ago has not answered: its old closure must not vanish into "no notices"
  const notices = feedNotices?.length && !feedNotices.some((p) => recent(Date.parse(p?.DagsKeyrtUt), now, FROZEN)) ? null : feedNotices;
  const stations = (weather ?? []).filter((w) => w && recent(stationTime(w.Dags), now, FROZEN)).map((w) => ({ nr: w.Nr, name: w.Nafn, at: [w.Breidd, w.Lengd], ids: [w.IdButur1, w.IdButur2, STATION[w.Nr]],
    dir: POINTS.find((d) => d === String(w.VindattAscEng).trim()) ?? null, // the feed pads: "NW "
    gust: gustOf(num(w.Vindhvida, 0, 100), num(w.Vindhradi, 0, 100)),
    speed: num(w.Vindhradi, 0, 100), air: num(w.Hiti, -60, 40), surface: num(w.Veghiti, -60, 70), time: stationTime(w.Dags) })).filter((w) => w.gust !== null);
  const placed = stations.filter((x) => x.at.every(Number.isFinite)), byId = new Map();
  for (const r of roads ?? []) if (r) byId.set(r.IdButur, [...(byId.get(r.IdButur) ?? []), r]);
  return SECTIONS.map((s) => {
    // every row of every direction; a direction with no report is said, not hidden
    const rows = s.ids.flatMap((id) => byId.get(id) ?? [null]), got = rows.map((r) => report(r, now));
    const notes = !notices ? null : notices.filter((p) => p && s.ids.includes(p.IdButur) && (!p.DagsKeyrtUt || recent(Date.parse(p.DagsKeyrtUt), now, FROZEN))).map((p) => ({
      shut: /BANN|LOKAD|OFAERT/.test(p.Astand) || SHUT.test([p.Lysing, p.LysingEn, p.Aths, p.AthsEn].join(' ')), text: p.LysingEn || p.Lysing || 'See the official map', more: (p.AthsEn || p.Aths || '').replace(/\s+/g, ' ').trim(), lang: p.AthsEn ? 'en' : 'is', mild: /^(VEGAVINNA|HOLUR_I_VEGI|OSLETTUR_VEGUR|TONN_ALLS)$/.test(p.Astand) }));
    if (notes) for (const text of unique(got.flatMap((g) => g.notes ?? []))) notes.push({ shut: false, text, more: '', lang: 'en', mild: /^axle weight limit [\d.,]+ tons$/i.test(text.trim()) }); // "No travel weather" on a road row belongs at the top too
    const worst = ['closed', 'care', 'none', 'ok'].find((l) => got.some((g) => g.level === l)), level = notes?.some((n) => n.shut) ? 'closed' : worst !== 'ok' ? worst : !notes ? 'none' : notes.length ? 'care' : 'ok'; // a closure can exist as a notice alone: without them no section is good, and any notice takes the good colour away
    const times = rows.map((r) => Date.parse(r?.DagsSkrad)).filter(Number.isFinite);
    const said = unique(got.map((g) => g.text ?? NO_ROAD));
    const spots = SPOTS.filter((p) => s.ids.includes(p.id)).map((p) => {
      let w = null;
      for (const x of placed) { const d = km(p.at, x.at); if (d <= 6 && !(w?.km <= d)) w = { ...x, km: d }; }
      return { ...p, w, now: !!w && w.gust >= STRONG && (!w.dir || near(p.dirs, w.dir)) };
    });
    return { ...s, level, mute: worst === 'none' || (level !== 'closed' && rows.some((r) => now - Date.parse(r?.DagsSkrad) >= 24 * HOUR)), notes, // an old bad report keeps its words but is no report of today
      word: unique(got.map((g) => g.words).filter(Boolean)).join(' / ') || null, age: level === 'none' || !times.length ? null : Math.max(0, Math.floor((now - Math.min(...times)) / HOUR)),
      said: unique(said.map((t) => t.replace(/ \([^()]*\)$/, ''))).length === 1 ? said.slice(0, 1) : said,
      wx: stations.filter((w) => w.ids.some((i) => s.ids.includes(i)) || spots.some((p) => p.w?.nr === w.nr)) // a spot's own meter counts here too: 45 m/s beside the road once left the card calm (review, 2026-12-28)
       .sort((a, b) => b.gust - a.gust),
      spots };
  });
}
// The weather office's own warnings (CAP feed), with the sections each one covers. lines: per section, its points as [lat, lon]. null = the feed did not answer.
const inside = ([y, x], poly) => poly.reduce((c, [y1, x1], i) => { const [y2, x2] = poly[(i + 1) % poly.length]; return (y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !c : c; }, false);
export function warnings(feed, lines, now) {
  if (!Array.isArray(feed) || (feed.length && !feed.some((w) => w?.event_en && Date.parse(w.expires) > now))) return null; // a format we do not know is no answer, not "None"
  // every kind, not weather alone: an eruption or an avalanche warning closes roads too. In force longest first, whatever order the feed has
  return feed.filter((w) => w && w.msgtype !== 'Cancel' && !(Date.parse(w.expires) < now)).map((w) => {
    const polys = [w.polygon ?? []].flat().map((p) => String(p).trim().split(/\s+/).map((q) => q.split(',').map(Number))).filter((p) => p.length > 2 && p.every(([y, x]) => y > 60 && y < 70 && x > -30 && x < -8));
    return { title: String(w.event_en ?? 'Weather warning').replace(/^Weather Warning: /, ''), color: w.parameter?.Color?.[0] ?? (/extreme|severe/i.test(w.severity) ? 'Red' : ''), text: w.description_en ?? '', from: Date.parse(w.onset) || null, to: Date.parse(w.expires) || null,
      on: lines.flatMap((l, i) => (!polys.length || l.some((p) => polys.some((q) => inside(p, q))) ? [i] : [])) }; // no usable outline: shown on every drive, never dropped
  }).sort((a, b) => (a.from ?? 0) - (b.from ?? 0));
}
// Forecast points: EVERY road meter on the ring that the weather office forecasts for (2026-12-28). Never a chosen few: two reviews each found a gust spot missed that way. [leg, its station number, place, lat, lon]
// A gust spot uses a point within 10 km, not the 6 of a live meter: a forecast speaks for an area.
export const AHEAD = [
  [0, 31392, 'Hellisheiði', 64.019, -21.342],
  [0, 31399, 'Ingólfsfjall', 63.956, -21.049],
  [0, 6300, 'Selfoss', 63.935, -20.971],
  [0, 31488, 'Sandskeið', 64.062, -21.558],
  [1, 36308, 'Þjórsá', 63.931, -20.666],
  [2, 36127, 'Hvammur', 63.578, -19.902],
  [2, 36132, 'Steinar', 63.543, -19.691],
  [2, 36049, 'Reynisfjall', 63.452, -19.038],
  [2, 36122, 'Við Markarfljót', 63.622, -20.029],
  [3, 36156, 'Mýrdalssandur', 63.464, -18.610],
  [3, 36270, 'Eldhraun', 63.734, -18.198],
  [4, 36386, 'Lómagnúpur', 63.957, -17.550],
  [4, 6499, 'Skaftafell', 64.014, -16.972],
  [4, 36391, 'Gígjukvísl', 63.936, -17.350],
  [5, 35305, 'Sandfell', 63.939, -16.796],
  [5, 35315, 'Kvísker', 63.960, -16.424],
  [6, 35116, 'Borgarhöfn', 64.185, -15.815],
  [7, 5544, 'Höfn', 64.256, -15.209],
  [7, 35666, 'Hvalnes', 64.407, -14.539],
  [7, 35769, 'Hamarsfjörður', 64.656, -14.453],
  [8, 35880, 'Streiti', 64.720, -14.036],
  [8, 35985, 'Fáskrúðsfjörður', 64.896, -13.855],
  [8, 34073, 'Fagridalur', 65.127, -14.334],
  [8, 5885, 'Kambanes', 64.801, -13.842],
  [8, 35884, 'Kambaskriður', 64.798, -13.890],
  [9, 34238, 'Möðrudalsöræfi', 65.457, -15.586],
  [9, 34413, 'Mývatnsöræfi', 65.658, -16.500],
  [9, 34148, 'Jökuldalur', 65.302, -15.224],
  [9, 34326, 'Biskupsháls', 65.558, -16.011],
  [10, 33487, 'Fljótsheiði', 65.697, -17.503],
  [10, 33480, 'Kaldakinn', 65.743, -17.592],
  [10, 33394, 'Mývatnsheiði', 65.614, -17.217],
  [11, 3471, 'Akureyri', 65.696, -18.111],
  [11, 33357, 'Öxnadalsheiði', 65.468, -18.699],
  [12, 33431, 'Vatnsskarð', 65.509, -19.695],
  [12, 33419, 'Blönduós', 65.667, -20.238],
  [13, 33204, 'Gauksmýri', 65.344, -20.804],
  [14, 32097, 'Holtavörðuheiði', 64.990, -21.059],
  [14, 31882, 'Kolás', 64.696, -21.636],
  [15, 31674, 'Hafnarfjall', 64.476, -21.960],
  [15, 31579, 'Kjalarnes', 64.211, -21.767],
  [15, 1479, 'Korpa', 64.151, -21.751],
  [15, 1480, 'Geldinganes', 64.168, -21.804],
  [15, 31577, 'Blikdalsá', 64.266, -21.833],
  [15, 31578, 'Tíðaskarð', 64.287, -21.812],
].map(([leg, id, name, lat, lon]) => ({ leg, id, name, spots: SPOTS.filter((p) => km(p.at, [lat, lon]) <= 10) }));
export const HOURS = 48, BLOWS = 10; // BLOWS: mean wind in m/s, ours; gusts run well above the mean, so 10 from a spot's bad direction is worth a line
// The weather office's station forecast (XML), mean wind every 3 hours. Per point: its strongest hour, and the strongest from a bad direction. null = no answer, or an old one. One with a step missing keeps its strong hours (10 and up) and is counted as not whole.
// Checked 2026-12-28 at 7 road meters: 6 within 3.5 m/s. It has no gusts, so nothing here may ever say that a day is calm.
export function forecast(xml, now) {
  const out = AHEAD.map(({ leg, id, name, spots }) => {
    const from = String(xml ?? '').indexOf(`<station id="${id}"`), block = from < 0 ? '' : xml.slice(from, xml.indexOf('</station>', from)), issued = Date.parse(`${/<atime>([^<]+)</.exec(block)?.[1].replace(' ', 'T')}Z`);
    let top = null, last = now, whole = true; // whole: no step missing, a hole could hide the worst hour
    const worst = new Map(); // gust spot to its strongest hour from a bad direction
    if (recent(issued, now, 24)) for (const m of block.matchAll(/<ftime>([^<]+)<\/ftime><F>([^<]*)<\/F><D>([^<]*)<\/D>/g)) {
      const t = Date.parse(`${m[1].replace(' ', 'T')}Z`), v = m[2].trim() === '' ? null : num(Number(m[2]), 0, 100), f = v === null ? null : Math.round(v), d = POINTS.includes(m[3]) ? m[3] : null;
      if (t > now + HOURS * HOUR) break;
      if (!(t > now) || f === null) continue; // only what is still to come: the meters speak for now
      if (t - last > 3 * HOUR) whole = false;
      last = t;
      if (!top || f > top[1]) top = [t, f, d];
      if (f >= BLOWS) for (const p of spots) if ((!d || near(p.dirs, d)) && !(worst.get(p.name)?.[1] >= f)) worst.set(p.name, [t, f, d, p.name]);
    }
    const told = whole && now + HOURS * HOUR - last < 3 * HOUR;
    return { leg, name, near: spots.map((p) => p.name), issued, whole: told, top: told || top?.[1] >= BLOWS ? top : null, bad: [...worst.values()] };
  });
  return out.some((p) => p.top) ? out : null;
}
// What the browser needs of each section to answer for any drive.
export const slim = (s) => ({ leg: s.leg, name: s.name, level: s.level, mute: s.mute, word: s.word, age: s.age, notes: s.notes && s.notes.map((n) => [n.text + (n.more && !n.mild ? `: ${n.more.length > 160 ? `${n.more.slice(0, 157)}...` : n.more}` : ''), n.mild ? 0 : 1]), gusts: s.wx.map((w) => [w.name, w.gust, clock(w.time)]), spots: s.spots.map((p) => [p.name, p.now ? 1 : p.w ? 0 : -1]) });

// Legs driven from town a to town b, the shorter way round. a === b: the whole ring.
export function route(a, b, KM) {
  const n = KM.length, fwd = [], back = [];
  for (let i = a; ; i = (i + 1) % n) { fwd.push(i); if ((i + 1) % n === b) break; }
  if (a === b) return { legs: fwd, reverse: false };
  for (let i = (a + n - 1) % n; ; i = (i + n - 1) % n) { back.push(i); if (i === b) break; }
  const sum = (l) => l.reduce((t, i) => t + KM[i], 0);
  return sum(fwd) <= sum(back) ? { legs: fwd, reverse: false } : { legs: back, reverse: true };
}

const list = (l) => (l.length > 4 ? `${l.slice(0, 3).join(', ')} and ${l.length - 3} more` : l.join(', '));
const day = (t) => `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(t).getUTCDay()]} ${date(t)} ${clock(t)}`;
// 'A to B' driven the other way is 'B to A'
export const flip = (name) => name.split(' to ').reverse().join(' to ');
// Our live globe over a place, camera layer on. The engine's own share-link format, version 2.
export const globe = (lat, lon, alt, pitch) => `https://live.godsatlas.com/#v=2&amp;lat=${lat.toFixed(3)}&amp;lon=${lon.toFixed(3)}&amp;alt=${Math.round(alt)}&amp;heading=0&amp;pitch=${pitch}&amp;roll=0&amp;l=c`;
const HARSH = /extremely|heavy|difficult|blizzard|storm|flood|visibility|drift|blowing/i; // named in the headline, never folded into a count
const KINDS = ['bad', 'warn', 'note'];
const hours = (h) => (h >= 48 ? `${Math.floor(h / 24)} days` : `${h} hours`);
// The answer for one drive. sections: slim ones, in driving order. Every count names what did not answer, and nothing here says a road is safe.
export function answer(sections, alerts, end, now, ahead = null) {
  const passed = new Set(sections.flatMap((s) => s.spots.map((p) => p[0]))); // a point can serve a gust spot on the next leg
  const points = (ahead ?? []).filter((p) => sections.some((s) => s.leg === p.leg) || p.near.some((s) => passed.has(s))), told = points.filter((p) => p.top), full = points.filter((p) => p.whole).length, peak = [...told].sort((x, y) => y.top[1] - x.top[1])[0], blows = [...new Map(told.flatMap((p) => p.bad).filter((b) => passed.has(b[3])).sort((x, y) => x[1] - y[1]).map((b) => [b[3], b])).values()].sort((x, y) => x[0] - y[0]), hard = [...blows].sort((x, y) => y[1] - x[1])[0];
  const n = sections.length, by = (l) => sections.filter((s) => s.level === l), closed = by('closed'), deaf = sections.some((s) => s.notes === null), silent = sections.filter((s) => s.mute).length, mute = sections.every((s) => s.level === 'none' && s.mute);
  const gusts = sections.flatMap((s) => s.gusts).sort((x, y) => y[1] - x[1]), top = gusts[0], storm = gusts.filter((g) => g[1] >= STORM), quiet = sections.filter((s) => !s.gusts.length).length;
  const spots = sections.flatMap((s) => s.spots), bad = spots.filter((p) => p[1] === 1).map((p) => p[0]), blind = spots.filter((p) => p[1] === -1).length;
  const words = unique(sections.map((s) => s.word).filter(Boolean)).map((w) => [w, sections.filter((s) => s.word === w).length]).sort((x, y) => y[1] - x[1]), old = sections.filter((s) => s.age >= 6), oldest = Math.max(...old.map((s) => s.age)), oldestAll = Math.max(0, ...sections.map((s) => s.age ?? 0));
  const care = by('care').length, sheet = sections.filter((s) => s.level !== 'closed' && HARSH.test(s.word ?? '')), severe = (alerts ?? []).filter((a) => /red|orange/i.test(a.color)), notes = sections.flatMap((s) => s.notes ?? []); // the card has no good colour: every review found a way for it to be wrong
  const unread = [!top && 'wind', !alerts && 'official warnings', deaf && 'closure notices'].filter(Boolean);
  // Worst first, never the most common: "Easily passable on 9 of 11" once stood over two extremely slippery sections (review, 2026-12-28).
  const head = [
    mute && 'No road reports are reaching us.', closed.length > 0 && `Closed or impassable: ${list(closed.map((s) => s.name))}.`,
    alerts?.length > 0 && `${unique([...severe, ...alerts].map((a) => `${a.color ? `${a.color} warning` : 'Warning'}: ${a.title}`)).join(', ')}.`, ...unique(sheet.map((s) => s.word)).map((w) => `${w}: ${list(sheet.filter((s) => s.word === w).map((s) => s.name))}.`),
    storm.length ? `Very strong wind at ${list(unique(storm.map((g) => g[0])))}.` : bad.length > 0 && `Strong gusts at ${list(bad)}.`,
    ...sections.filter((s) => s.level !== 'closed' && s.notes?.some((x) => x[1])).slice(0, 3).map((s) => `Hazard notice: ${s.name}.`),
    !storm.length && !bad.length && top?.[1] >= STRONG && `Gusts of ${top[1]} m/s at ${top[0]}.`,
    care > 0 && `Ice, snow or a warning on ${care} of ${n} sections.`, silent > 0 && !mute && `No report in the last day from ${silent}.`,
    peak?.top[1] >= STRONG ? `Forecast: ${peak.top[1]} m/s average wind at ${peak.name}, ${day(peak.top[0])}.` : hard && `Forecast: ${hard[1]} m/s average wind from the bad direction at ${hard[3]}, ${day(hard[0])}.`,
    unread.length > 0 && !mute && `${unread.join(' and ').replace(/^./, (c) => c.toUpperCase())} not loading.`,
    // No good news in our words: five reviews each broke a "nothing reported" sentence (2026-12-28). A good day is the agency's own words and their age.
    sections.every((s) => s.level === 'ok') && `The road agency says "Easily passable", oldest report ${oldestAll < 1 ? 'under an hour' : hours(oldestAll).replace(/^1 hours/, '1 hour')} old. Check the official map before you go.`,
  ].filter(Boolean).join(' ');
  const [rise, set] = sun(end.at, now) ?? [], next = sun(end.at, now + 24 * HOUR)?.[0], mins = (t) => t.slice(0, 2) * 60 + +t.slice(3), m = mins(new Date(now).toISOString().slice(11, 16));
  const down = rise && (mins(set) < mins(rise) ? mins(set) + 1440 : mins(set)), late = rise && down > 1440 && m < down - 1440, left = late ? down - 1440 - m : down - m;
  const facts = [
    ['Closures', closed.length ? `${closed.length} closed` : silent === n || deaf ? 'Unknown' : silent ? `${silent} silent` : 'None listed', silent === n ? 'use the official map' : !closed.length && unread.includes('closure notices') ? 'closure notices not loading' : silent ? `${silent} of ${n} sections did not report in the last day` : `all ${n} sections reported`],
    ['Strongest gust', top ? `${Math.round(top[1])} m/s` : 'Unknown', top ? `${Math.round(top[1] * 2.237)} mph at ${top[0]}, ${top[2]}${quiet * 2 > n ? `. Only ${n - quiet} of ${n} sections measured` : ''}` : 'no wind reading'],
    ['Daylight', !rise ? 'Check locally' : m < mins(rise) && !late ? `Sun up ${rise}` : left > 0 ? `${Math.floor(left / 60)} h ${left % 60} min left` : 'Sun has set', !rise ? '' : m < mins(rise) && !late ? `down ${set} at ${end.name}` : left > 0 ? `sunset ${set} at ${end.name}` : `up ${next} tomorrow at ${end.name}`],
    ['Official warnings', !alerts ? 'Unknown' : alerts.length ? `${alerts.length} on this drive` : 'None', !alerts ? 'not loading, see vedur.is' : alerts.length ? (alerts[0].from ? `${alerts[0].from > now ? 'from' : 'since'} ${day(alerts[0].from)}` : 'see below') : 'on this drive now'],
  ];
  facts.push(['Strongest wind forecast, next 48 hours', peak ? `${Math.round(peak.top[1])} m/s${peak.top[2] ? ` ${peak.top[2]}` : ''}, ${day(peak.top[0])}` : 'Unknown', peak ? `${Math.round(peak.top[1] * 2.237)} mph average at ${peak.name}. Gusts run higher. Issued ${day(Math.min(...told.map((p) => p.issued)))}.${full < points.length ? ` Only ${full} of ${points.length} places have a full forecast.` : ''}` : 'forecast not loading, see vedur.is']);
  const watch = [
    ...(alerts ?? []).map((a) => [severe.includes(a) ? 'bad' : 'warn', `${a.color ? `${a.color} warning: ` : ''}${a.title}${a.from ? `, ${day(a.from)}` : ''}${a.to ? ` to ${day(a.to)}` : ''}`, a.text]),
    ...blows.map((b) => ['warn', `Forecast wind from the bad direction: ${b[3]}`, `${Math.round(b[1])} m/s${b[2] ? ` ${b[2]}` : ''} on average, ${day(b[0])}. Gusts run higher.`]),
    ...sections.flatMap((s) => [...(s.level === 'closed' ? [['bad', `Closed: ${s.name}`, s.word ?? '']] : []), ...(sheet.includes(s) ? [['bad', `${s.word}: ${s.name}`, '']] : []), ...s.spots.filter((p) => p[1] === 1).map((p) => ['bad', `Gusts from the bad direction: ${p[0]}`, s.name]), ...(s.gusts[0]?.[1] >= STRONG && !s.spots.some((p) => p[1] === 1) ? [['warn', `Gusts of ${s.gusts[0][1]} m/s at ${s.gusts[0][0]}`, s.name]] : []), ...unique((s.notes ?? []).filter((x) => x[1]).map((x) => x[0])).map((t) => ['bad', `Notice: ${t}`, s.name]), ...unique((s.notes ?? []).filter((x) => !x[1]).map((x) => x[0])).map((t) => ['note', t, s.name])]),
  ].sort((x, y) => KINDS.indexOf(x[0]) - KINDS.indexOf(y[0]));
  const fine = [
    words.length > 1 && `${words.map(([w, c]) => `${w} ${c}`).join(', ')}.`,
    old.length > 0 && `${old.length} of ${n} road reports are over 6 hours old, the oldest ${hours(oldest)}.`,
    quiet > 0 && top && `${quiet} of ${n} sections have no wind reading.`,
    spots.length > 0 && !bad.length && !storm.length && (blind === spots.length ? `${spots.length} known gust ${spots.length === 1 ? 'spot' : 'spots'}, none with a wind meter close by.` : `${spots.length} known gust ${spots.length === 1 ? 'spot' : 'spots'}. At the ${spots.length - blind} with a meter close by, no gusts of ${STRONG} m/s from the bad direction now. That can change fast.`),
    unread.length > 0 && `Not loading right now: ${unread.join(', ')}.`,
    top && 'Gusts of 15 m/s are about 34 mph. Tall vehicles, campers and trailers feel wind first.',
  ].filter(Boolean);
  return { level: closed.length || storm.length || severe.length ? 'closed' : mute ? 'none' : bad.length || care || alerts?.length || notes.length || blows.length || peak?.top[1] >= STRONG || top?.[1] >= STRONG ? 'care' : 'none', head, facts, watch, fine };
}
export const card = (a) => `<p class="head" data-level="${a.level}">${esc(a.head)}</p><ul class="facts">${a.facts.map((f) => `<li><small>${esc(f[0])}</small><b>${esc(f[1])}</b><span>${esc(f[2])}</span></li>`).join('')}</ul>`;
// How old the page itself is. Over an hour, or with a clock that makes no sense, the readings are taken down: a phone without signal kept "None marked" for 10 hours (review, 2026-12-28).
export const LATE = 15, DEAD = 60; // minutes
export const age = (now, then) => { const m = Math.max(0, Math.floor((now - then) / 60000)); return { minutes: m, late: m >= LATE, dead: m >= DEAD, text: `Read at ${clock(then)} Iceland time, ${day(then).slice(0, -6)}${m < 1 ? '' : `, ${m < 120 ? `${m} min` : `${Math.floor(m / 60)} hours`} ago`}` }; };
export const watch = (a) => (a.watch.length ? `<h2>Watch for</h2><ul class="watch">${a.watch.map(([k, t, more]) => `<li data-kind="${k}"><b>${esc(t)}</b>${more ? `<span>${esc(more)}</span>` : ''}</li>`).join('')}</ul>` : '') + `<p class="fine">${a.fine.map(esc).join(' ')}</p>`;

const mph = (v) => Math.round(v * 2.237), deg = (v) => `${Math.round(v) || 0}°C`;
const row = (s, i) => {
  const cam = s.ids.map((id) => CAMS[id]).find(Boolean), hot = s.spots.filter((p) => p.now);
  return `<li class="sec" data-i="${i}" data-level="${s.level}"><details><summary><span class="what"><b>${esc(s.name)}</b><span>${s.said.map(esc).join('<br>Also: ')}${s.age >= 6 ? ` <em>${hours(s.age)} old</em>` : ''}</span>`
    + (hot.length ? `<span class="hot">Gusts from the bad direction: ${esc(hot.map((p) => p.name).join(', '))}</span>` : s.spots.length ? `<span class="gs">Gust spot: ${esc(s.spots.map((p) => p.name).join(', '))}</span>` : '')
    + (s.notes?.length ? `<span class="nt">Notice: ${esc(unique(s.notes.map((n) => n.text)).join(', '))}</span>` : '') + `</span><span class="num">${s.wx[0] ? `${Math.round(s.wx[0].gust)}<small> m/s</small>` : '<small>no reading</small>'}</span></summary><div class="more">`
    + (s.notes ?? []).filter((n) => n.more).map((n) => (n.lang === 'is' ? `<p>Agency notice, in Icelandic only: <span lang="is">${esc(n.more)}</span></p>` : `<p>Agency notice: ${esc(n.more)}</p>`)).join('')
    + (s.wx.length ? `<ul class="wx">${s.wx.map((w) => `<li><b>${esc(w.name)}</b>: ${w.dir ? `${w.dir} wind` : 'wind'}${w.speed !== null ? ` ${Math.round(w.speed)}` : ''}, gusts ${Math.round(w.gust)} m/s (${mph(w.gust)} mph)${w.air !== null ? `, air ${deg(w.air)}` : ''}${w.surface !== null ? `, road ${deg(w.surface)}` : ''}, at ${clock(w.time)}</li>`).join('')}</ul>` : '<p>No wind reading on this section.</p>')
    + s.spots.map((p) => `<div class="spot"><b>Gust spot: ${esc(p.name)}</b><p>${esc(p.note)}</p><p>Bad in wind from ${p.dirs.join(', ')}. ${p.w ? `Now: ${p.w.dir ?? 'direction not given'}, gusts ${Math.round(p.w.gust)} m/s at ${esc(p.w.name)}${p.w.km >= 1 ? `, ${Math.round(p.w.km)} km away` : ''}.` : 'No wind meter within 6 km.'} <a href="${globe(p.at[0] - 0.06, p.at[1], 3500, -22)}">See it on our 3D globe</a></p></div>`).join('')
    + (cam ? `<img loading="lazy" width="640" height="480" src="/iceland-ring-road/cam/${cam}.jpg" alt="Road camera picture, ${esc(s.name)}">` : '') + '</div></details></li>';
};
export const rows = (sections) => KM.map((d, l) => `<li class="leg" data-leg="${l}"><h3><span class="a">${TOWNS[l]}</span> to <span class="b">${TOWNS[(l + 1) % KM.length]}</span> <small>about ${d} km</small></h3><ol>${sections.map((s, i) => (s.leg === l ? row(s, i) : '')).join('')}</ol></li>`).join('');
// Sunrise and sunset in Iceland time (UTC). Standard sunrise equation, good to a few minutes at this latitude.
export function sun([lat, lon], now) {
  const rad = Math.PI / 180, day = Math.floor(now / 864e5) * 864e5, d = day / 864e5 - 10957 - lon / 360 + 0.0008 + 0; // days since 2000-01-01 noon, at this longitude's noon
  const M = (357.5291 + 0.98560028 * d) % 360, C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad), L = (M + C + 282.9372) % 360;
  const noon = d + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad), dec = Math.asin(Math.sin(L * rad) * Math.sin(23.44 * rad));
  const c = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  if (Math.abs(c) > 1) return null;
  const h = Math.acos(c) / rad / 360, t = (x) => new Date((x + 10957.5) * 864e5).toISOString().slice(11, 16);
  return [t(noon - h), t(noon + h)];
}
