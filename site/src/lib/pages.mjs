// Pure helpers (no Astro): page list, noindex gate, sitemap. Tested with fixtures in tests/gate.test.mjs.
import { countsBy, roadSlug, countryOf, REGION_COUNTRY } from '../../../ops/importers/lib/registry.mjs';
import { CONFIG } from '../../../ops/health/check.mjs';
import { MIN_CAMERAS } from '../config.mjs';
import { QC_REGIONS } from '../../../ops/importers/lib/quebec.mjs';
import { TOR_REGION } from '../../../ops/importers/lib/toronto.mjs';
import { CGY_REGION } from '../../../ops/importers/lib/calgary.mjs';
import { HK_REGION } from '../../../ops/importers/lib/hongkong.mjs';
import { IS_REGION } from '../../../ops/importers/lib/iceland.mjs';
import { TX_REGION } from '../../../ops/importers/lib/austin.mjs';
import { LN_REGION } from '../../../ops/importers/lib/tfl.mjs';
import { NSW_REGION } from '../../../ops/importers/lib/nsw.mjs';
import { TW_REGION } from '../../../ops/importers/lib/taiwan.mjs';
import { IA_REGION } from '../../../ops/importers/lib/iowa.mjs';
import { GA_REGION } from '../../../ops/importers/lib/georgia.mjs';
import { A22_REGION } from '../../../ops/importers/lib/a22.mjs';
import { SG_REGION } from '../../../ops/importers/lib/singapore.mjs';
import { LA_REGION } from '../../../ops/importers/lib/brla.mjs';
import { MADRID_REGION } from '../../../ops/importers/lib/madrid.mjs';
import { MD_REGION } from '../../../ops/importers/lib/mdchart.mjs';
import { LU_REGION } from '../../../ops/importers/lib/citalu.mjs';
import { MEDELLIN_REGION } from '../../../ops/importers/lib/medellin.mjs';
import { TWRA_REGION } from '../../../ops/importers/lib/taiwanwra.mjs';
import { GEV_REGIONS } from '../../../ops/importers/lib/gevpacks.mjs';
import { CITY_FROM_PLACES, ASSIGN_KM } from './places-assign.mjs';

// NFKD splits an accented letter into the letter plus a combining mark; the marks are removed first, otherwise "Hämeenlinna" became "ha-meenlinna".
export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// The ONE place a camera-page address is built: /cameras/<country>/<region>/<city>/. A region with no country row has no address (null).
export const countryRoute = (countrySlug) => `/cameras/${countrySlug}/`;
export const regionRoute = (region) => { const c = countryOf(region); return c ? `/cameras/${c.countrySlug}/${region}/` : null; };
export const cityRoute = (region, city) => { const r = regionRoute(region); return r ? `${r}${slugify(city)}/` : null; };
// 12-12 R7: one anchor per camera on its city page, so a globe card can link to the camera's own picture there
export const camAnchor = (id) => 'cam-' + String(id).replace(/[^A-Za-z0-9_-]/g, '-');

// The one noindex rule.
export const isIndexable = (count) => count >= MIN_CAMERAS;
// Owner 2026-12-06 "less pages but the same traffic"; ChatGPT + Gemini (docs/chatgpt-prompts/2026-12-06-no-traffic-lost.md): ~110 indexable pages.
// Indexed cities: the 15 biggest metros by our camera count (a judgment until keyword demand is measured); every other city page stays
// built and reachable from its region but is noindex and out of the sitemap, so it can come back with one line.
export const INDEXED_CITIES = new Set(['georgia/Atlanta', 'oregon/Portland', 'washington-state/Seattle', 'california/San Diego', 'california/Los Angeles',
  'california/Sacramento', 'california/San Jose', 'california/Oakland', 'california/Anaheim', 'iowa/Des Moines', 'iowa/Cedar Rapids',
  'washington-state/Tacoma', 'washington-state/Spokane', 'washington-state/Everett', 'georgia/Savannah']);
export const cityIndexed = (region, city) => INDEXED_CITIES.has(`${region}/${city}`);
// Road pages with under 25 cameras are noindex (both reviews: keep the strong roads, ~20).
export const ROAD_INDEX_MIN = 25;

import { PASSES, passCams } from './passes.mjs';
import { loadHealth, tally } from './health.mjs';

// Index gate for a city page (ChatGPT debate 2026-12-02, docs/chatgpt-prompts/2026-12-02-index-everything.md; its 5 lowered to our own 3 by Claude, owner wants reach): at least 3 distinct
// per-camera links (575 TxDOT and 367 DelDOT cameras all open one map homepage), and when our checker reads the source, at least 3
// working links and either half of the checked ones or 20 (Los Angeles: 22 of 51 work, the rest send Caltrans's placeholder).
export const CITY_MIN_LINKS = 3, CITY_MIN_WORKING = 3, CITY_ENOUGH_WORKING = 20;
export function cityQuality(list, health = loadHealth()) {
  const distinct = new Set(list.map((c) => c.officialUrl)).size;
  if (distinct < CITY_MIN_LINKS) return { indexable: false, why: `${distinct} distinct camera links` };
  if (!health) return { indexable: false, why: 'no link check file' };
  const n = tally(list, health), checked = list.length - n.unknown;
  if (!checked) return { indexable: false, why: 'not checked by us' };
  const ok = n.reachable >= CITY_MIN_WORKING && (n.reachable / checked >= 0.5 || n.reachable >= CITY_ENOUGH_WORKING);
  return { indexable: ok, why: `${n.reachable} of ${checked} checked links work` };
}
import { GUIDES } from './guides.mjs';

// Per-region facts. cityLimit = how many curated city pages the region gets (by real coverage, each with MIN_CAMERAS or more).
// One entry per source region: the agency named on its pages, its guide (or null), and the region's own wording about where its
// place, direction and links come from. ONE place for that text: region pages, city pages and the footer all read it from here, so a
// page never describes another source's habits. listAll = the region page lists every camera (a region with no city pages).
const sentence = (s) => s.replace(/\s+/g, ' ').trim();
const BC_NOTE = 'gives no city field and no traffic direction';
export const REGIONS = {
  california: { sourceId: 'caltrans', agency: 'Caltrans', cityLimit: 10 },
  'british-columbia': {
    sourceId: 'drivebc', agency: 'DriveBC', cityLimit: 5, list: 'HighwayCams list',
    placeText: (x) => sentence(`DriveBC gives no city field, so ${x.named} cameras have a named place (${x.places} places): taken from the camera's own name and caption, or, where those name none, the nearest place in British Columbia in the Natural Earth populated places list (public domain) within ${ASSIGN_KM} km; the other ${x.unnamed} are on the road list only.`),
    cityText: (city) => sentence(`DriveBC ${BC_NOTE}: ${city} is the place named in these cameras' own names and captions, or the nearest Natural Earth place within ${ASSIGN_KM} km for cameras whose names give none; not a municipal boundary, and "facing" is the way the camera looks.`),
    caveats: [],
  },
  finland: {
    sourceId: 'digitraffic', agency: 'Fintraffic', cityLimit: 8, credit: true, list: 'weather camera station list',
    placeText: (x) => sentence(`Fintraffic gives no city field, so only ${x.named} cameras have a named place (${x.places} places, the second part of the station's own name, for example Inkoo in kt51_Inkoo); the other ${x.unnamed} are on the road list and the map only.`),
    cityText: (city) => sentence(`Fintraffic gives no city field and no direction: ${city} is the place in the second part of these stations' own names, not a municipal boundary, road codes such as kt51 are the prefixes Fintraffic puts in its station names, and each link is one picture address on weathercam.digitraffic.fi that we never show.`),
    caveats: ['Each link goes to one picture address on weathercam.digitraffic.fi (the first view of the station; a station can have several views). It is a link only, never shown here. The Fintraffic licence sentence covers its open data; it does not say whether the pictures themselves are covered.'],
  },
  // Quebec: the ministry's feed names 14 administrative regions; each is a region here and has no city pages (the feed has no place field).
  ...Object.fromEntries(QC_REGIONS.map((r) => [r.slug, {
    sourceId: 'quebec-mtmd', agency: 'MTMD Québec', cityLimit: 0, credit: true, list: 'camera list', listAll: true,
    placeText: (x) => sentence(`The ministry's feed has no city field and its descriptions name no reliable place, so no camera here has a named place and there are no city pages; all ${x.total} cameras are listed below.`),
    cityText: () => '',
    caveats: ['Each link goes to a video page on quebec511.info. That site answers automated requests with a bot-check page, so we never request those links and every camera here shows the status unknown by design, not broken. Direction is the word in the ministry\'s own description (for example "westward"); the road is read from the description only when it agrees with the feed\'s route number. The licence covers the list; it does not say whether the video is covered.'],
  }])),
  // Toronto: one region from the City's open list; each row is an intersection of two streets and the feed has no place field, so no city pages.
  [TOR_REGION.slug]: {
    sourceId: 'toronto-traffic', agency: 'City of Toronto', cityLimit: 0, credit: true, list: 'traffic camera list', listAll: true,
    placeText: (x) => sentence(`The City's list has no neighbourhood or place field and names each camera as the meeting of two streets, so no camera here has a named place and there are no city pages; all ${x.total} cameras are listed below. A row names the compass views only when the City lists fewer than all four (north, east, south, west).`),
    cityText: () => '',
    caveats: ['Each link goes to one live picture address on opendata.toronto.ca, the main view of that intersection; it is a link only, never shown here. The City lists up to four compass views (north, east, south, west) for an intersection and we name the ones it lists. The licence covers the list; it does not say whether the picture files themselves are covered.'],
  },
  // Calgary: one region from the City's open list; each row is a place text "Road / Cross road" plus a quadrant word and the feed has no place field, so no city pages.
  [CGY_REGION.slug]: {
    sourceId: 'calgary-traffic', agency: 'City of Calgary', cityLimit: 0, credit: true, list: 'traffic camera list', listAll: true,
    placeText: (x) => sentence(`The City's list has no neighbourhood or place field: each camera is named by the roads it is at and a quadrant of the city (NW, NE, SW, SE), which is a part of the city and not a place name, so no camera here has a named place and there are no city pages; all ${x.total} cameras are listed below.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the City of Calgary and are not shown here. Each link goes to one live picture address on trafficcam.calgary.ca; it is a link only. The City says the cameras are for traffic monitoring, not enforcement, and footage is not recorded. The licence covers the list; it does not say whether the picture files themselves are covered.'],
  },
  // Hong Kong: one region from the Transport Department's own list; each row has a District (the Department's own word), kept as text, and the feed has no city field, so no city pages.
  [HK_REGION.slug]: {
    sourceId: 'hongkong-traffic', agency: 'Transport Department (Hong Kong)', cityLimit: 0, credit: true, list: 'traffic camera list', listAll: true,
    placeText: (x) => sentence(`The Department's list has no city field: each camera is named as the Department names it, ending in its camera key (for example [H429F]), and carries a District and an area (Hong Kong Island, Kowloon or New Territories), which are parts of Hong Kong and not city names, so there are no city pages; all ${x.total} cameras are listed below.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Government of the Hong Kong SAR and are not shown here. Each link goes to one still picture address on tdcctv.data.one.gov.hk; it is a link only. The DATA.GOV.HK terms cover the data; they do not separately say whether the picture files are covered.'],
  },
  // Iceland: one region from the Road and Coastal Administration's own list; one row per camera view, the station name kept as text, no place field, so no city pages.
  [IS_REGION.slug]: {
    sourceId: 'iceland-vegagerdin', agency: 'Icelandic Road and Coastal Administration (Vegagerðin)', cityLimit: 0, credit: true, list: 'road camera list', listAll: true,
    placeText: (x) => sentence(`The Administration's list has no place field: each camera view is named as the Administration names it, with the picture file name in brackets because several views share one text, and carries its road name and number where the Administration gives them, so there are no city pages; all ${x.total} views are listed below.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Icelandic Road and Coastal Administration and are not shown here. Each link goes to one still picture address on www.vegagerdin.is; it is a link only. The Administration publishes the data under CC BY 4.0 and says its road camera images are automatically generated real-time data provided as is; its terms do not separately say that the picture files are covered, and we do not suggest the Administration endorses this site.'],
  },
  // London: one region from TfL's own JamCam list; every row has the city London, so the region page lists them all and there are no city pages.
  [LN_REGION.slug]: {
    sourceId: 'tfl-jamcams', agency: 'Transport for London', cityLimit: 0, credit: true, list: 'JamCam list', listAll: true,
    placeText: (x) => sentence(`TfL's list has no borough or place field: each camera is named as TfL names it, usually the roads it is at, and every one is in London, so there are no city pages; all ${x.total} available cameras are listed below. Cameras TfL marks as not available are left out.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to Transport for London and are not shown here. Each link goes to one still picture address on s3-eu-west-1.amazonaws.com/jamcams.tfl.gov.uk; it is a link only. TfL\'s licence covers its data; it does not mention the picture files, and we do not suggest TfL endorses this site.'],
  },
  // New South Wales: one region from Transport for NSW's own Live Traffic list; each row carries the agency's view sentence and area code as text, and the feed has no place field, so no city pages.
  [NSW_REGION.slug]: {
    sourceId: 'nsw-live-traffic', agency: 'Transport for NSW', cityLimit: 0, credit: true, list: 'Live Traffic camera list', listAll: true,
    placeText: (x) => sentence(`Transport for NSW's list has no suburb or place field: each camera is named as the agency names it, usually a road and a suburb in brackets, and carries the agency's own sentence on where it looks and an agency area code (for example SYD_SOUTH), which is an area of the agency and not a place name, so there are no city pages; all ${x.total} cameras are listed below.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to Transport for NSW and are not shown here. Each link goes to one still picture address on webcams.transport.nsw.gov.au (one on data.livetraffic.com); it is a link only. That host answers automated requests with a placeholder page, so we never request the pictures and every camera here shows the status unknown by design, not broken. The Open Data Hub licence covers the data; it does not say whether the picture files themselves are covered, and we do not suggest Transport for NSW endorses this site.'],
  },
  // Taiwan: one region from the Highway Bureau's own provincial-road CCTV list; the Chinese description is the name, the road code and kilometre mark are kept as text, no place field, so no city pages.
  [TW_REGION.slug]: {
    sourceId: 'taiwan-thb', agency: 'Highway Bureau, Ministry of Transportation and Communications (Taiwan)', cityLimit: 0, credit: true, list: 'provincial road CCTV list', listAll: true,
    placeText: (x) => sentence(`The Bureau's list has no city or place field: each camera is named as the Bureau names it, in Chinese, usually a road and an interchange span or a kilometre mark with a direction letter, and carries the Bureau's own road code (for example 台9線) and kilometre mark as text, so there are no city pages; all ${x.total} cameras are listed below.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Highway Bureau and are not shown here. Each link goes to one still picture address on cctv-ss01 to cctv-ss08.thb.gov.tw; it is a link only. Live status is not checked: the picture host does not answer the usual status request, so every camera here shows the status unknown by design, not broken. The list covers the Bureau\'s provincial roads only, not the national freeways. The Bureau lets the public use its traffic data free of charge if the Bureau is named as the original source, and says the data is for reference only; its notice does not say whether the picture files are covered, and we do not suggest the Bureau endorses this site.'],
  },
  // Iowa: one region from the Iowa DOT's own camera list; the route (I-80, US 20) is the road, the DOT's type and function labels are kept as text, the layer has no place field, so no city pages.
  [IA_REGION.slug]: {
    sourceId: 'iowa-dot', agency: 'Iowa Department of Transportation', cityLimit: 0, credit: true, list: 'traffic camera list', listAll: true,
    placeText: (x) => sentence(`The Iowa DOT's list has no city or place field: each camera is named as the DOT names it, usually a route and a mile marker (for example I-80 @ MM 114.2), and carries the DOT's own type (Iowa DOT, RWIS road weather station or rest area) and function as text, so there are no city pages; all ${x.total} cameras are listed below. A weather station or rest area with several views has one link per view.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Iowa Department of Transportation and are not shown here. Each link goes to one still picture address on atmsqf.iowadot.gov; it is a link only, and the DOT\'s live video streams are not linked. The DOT licenses the camera list under Creative Commons Attribution 4.0 with credit to the DOT; that licence covers the data, and we do not suggest the DOT endorses this site.'],
  },
  // Georgia: one region from GDOT 511GA's camera list as copied by the Georgia Emergency Management Agency; the road is the road, GDOT's direction label is kept as text, no place field, so no city pages. No licence found: owner-approved link-out only.
  [GA_REGION.slug]: {
    sourceId: 'georgia-511', agency: 'Georgia Department of Transportation (511GA)', cityLimit: 0, credit: true, short: 'The publisher last edited this list in September 2025, and we found no licence or terms page for it.', list: '511GA camera list', listAll: true,
    placeText: (x) => sentence(`The list has no city or place field: each of the ${x.total} cameras is named as GDOT names it, usually a camera code, a road and a cross street with a county or city in brackets (for example BARR-0003: SR 211 at Horton St (Barrow)), and carries GDOT's own direction label as text, so there are no city pages. Cameras GDOT marks Disabled are left out.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Georgia Department of Transportation and are not shown here. Each link goes to one camera page on 511ga.org; it is a link only, and the live video streams are not linked. We found no licence or terms page for this camera list: it is a copy published by the Georgia Emergency Management Agency, and we show only names and links. If GDOT or the agency asks us to remove it, we remove it the same day. Our link check counts a camera as answering only when 511ga.org sends a date with it; a made-up number gets no date. The list was last edited by its publisher in September 2025, so a camera may have moved or been retired since. We do not suggest GDOT or the agency endorses this site.'],
  },
  // Idaho, Utah (IBI 511 developer API) and Ohio (OHGO API): one region each, no place field, so no city pages. No terms found (Ohio: anti-abuse terms only): owner-approved link-out only (2026-12-06).
  ...Object.fromEntries([
    ['idaho', 'idaho-511', 'Idaho Transportation Department (511 Idaho)', '511 Idaho camera list', '511.idaho.gov', 'We found no terms of use for this list'],
    ['utah', 'udot-traffic', 'Utah Department of Transportation (UDOT Traffic)', 'UDOT Traffic camera list', 'udottraffic.utah.gov', 'We found no terms of use for this list (UDOT says its traveler information is provided as a public service)'],
    ['arizona', 'az-511', 'Arizona Department of Transportation (AZ511)', 'AZ511 camera list', 'az511.com', 'We found no terms of use for this list'],
    ['wisconsin', 'wi-511', 'Wisconsin Department of Transportation (511WI)', '511WI camera list', '511wi.gov', 'We found no terms of use for this list'],
    ['alaska', 'ak-511', 'Alaska Department of Transportation and Public Facilities (511 Alaska)', '511 Alaska camera list', '511.alaska.gov', 'We found no terms of use for this list'],
    ['manitoba', 'mb-511', 'Manitoba Transportation and Infrastructure (Manitoba 511)', 'Manitoba 511 camera list', 'manitoba511.ca', 'We found no terms of use for this list (its developer page names the Manitoba OpenMB open data licence for its datasets)'],
    ['new-brunswick', 'nb-511', 'New Brunswick Department of Transportation and Infrastructure (511 New Brunswick)', '511 New Brunswick camera list', '511.gnb.ca', 'We found no terms of use for this list'],
    ['ohio', 'ohgo', 'Ohio Department of Transportation (OHGO)', 'OHGO camera list', 'an Ohio DOT picture address', 'The OHGO API terms only set rules against abuse and say nothing about reuse'],
  ].map(([slug, sourceId, agency, list, host, terms]) => [slug, {
    sourceId, agency, cityLimit: 0, credit: true, list, listAll: true,
    placeText: (x) => sentence(`The list has no city or place field: each of the ${x.total} cameras is named as the agency names it, with its road and direction as text, so there are no city pages. Camera views the agency marks disabled are left out.`),
    cityText: () => '',
    caveats: [`The camera pictures belong to the ${agency.replace(/ \(.*/, '')} and are not shown here. Each link goes to one camera view on ${host}; it is a link only. ${terms}, and we show only names and links. If the agency asks us to remove it, we remove it the same day.`],
  }])),
  // Singapore: one region from LTA's own data.gov.sg list; no road or city field, so no city pages; every row links LTA's OneMotoring camera page.
  [SG_REGION.slug]: {
    sourceId: 'singapore-lta', agency: 'Land Transport Authority (Singapore)', cityLimit: 0, credit: true, list: 'traffic camera list', listAll: true,
    placeText: (x) => sentence(`LTA's open list has no road or city field: each of the ${x.total} cameras is named as LTA's OneMotoring page names it (the Woodlands and Tuas checkpoints and Sentosa Gateway) and ends in its LTA camera number, so there are no city pages.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Land Transport Authority and are not shown here. The open feed gives a new picture address every minute, so every camera links to LTA\'s OneMotoring traffic camera page, which shows all of them; live status is not checked, so every camera shows the status unknown by design. LTA has published only these checkpoint and Sentosa cameras in its open feed since mid-2026. The Singapore Open Data Licence covers the data; LTA does not endorse this site.'],
  },
  // A22 Brenner motorway (Italy): one region from Autobrennero's own webcams as listed by the Open Data Hub; kilometre mark and carriageway side are kept as text, no city field, so no city pages.
  [A22_REGION.slug]: {
    sourceId: 'a22-brennero', agency: 'Autostrada del Brennero (A22), via the Open Data Hub', cityLimit: 0, credit: true, list: 'A22 webcam list', listAll: true,
    placeText: (x) => sentence(`The list has no city or place field: each of the ${x.total} cameras is named as Autobrennero names it (a toll station or junction on the A22 from Brennero to the A1 near Modena) and carries its kilometre mark and the side of the carriageway as text, so there are no city pages.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to Autostrada del Brennero and are not shown here. Each link goes to one still picture address on www.autobrennero.it; it is a link only. Live status is not checked: that host answers automated requests with a bot challenge, so every camera here shows the status unknown by design, not broken. The Open Data Hub tags the camera list CC0 but says that tag does not extend to the picture behind the link. Autostrada del Brennero S.p.A. does not endorse this site.'],
  },
  // Louisiana: one source, the LADOTD cameras in Greater Baton Rouge as listed by the City of Baton Rouge open data portal; the list has no name, road or city field, so the 511LA camera code is the name and there are no city pages.
  [LA_REGION.slug]: {
    sourceId: 'brla-dotd', agency: 'Louisiana DOTD, via City of Baton Rouge open data', cityLimit: 0, credit: true, list: 'DOTD camera list', listAll: true,
    placeText: (x) => sentence(`These are the Greater Baton Rouge cameras only, not a list for the whole state of Louisiana: the City of Baton Rouge's open list of Louisiana DOTD cameras has no name, road or city field, so each of the ${x.total} cameras is named by its 511LA camera code (for example b24--1) and there are no city pages.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Louisiana Department of Transportation and Development and are not shown here. Each link goes to one 511LA camera address on 511la.org; it is a link only. Our link check counts a camera as answering only when 511la.org sends a date with it. The City of Baton Rouge open data portal tags the list Public Domain and names LADOTD as the source; that is the city portal\'s tag on state-owned data, not a licence we read from LADOTD, and 511LA\'s own disclaimer is a warranty and liability notice that does not say whether the pictures may be reused. LADOTD does not endorse this site.'],
  },
  // Madrid: one source, the City of Madrid's own traffic camera list (357 fixed cameras); the list has no road or city field, so the City's uppercase description is the name, the camera number is kept as text, and there are no city pages. Not the DGT national feed (a separate source, not built).
  [MADRID_REGION.slug]: {
    sourceId: 'madrid-camaras', agency: 'Ayuntamiento de Madrid', cityLimit: 0, credit: true, list: 'Madrid camera list', listAll: true,
    placeText: (x) => sentence(`These are the City of Madrid's own fixed traffic cameras only, not a list for the whole Madrid region or for Spain: the City's list has no road or city field, so each of the ${x.total} cameras is named as the City names it (for example PLAZA DE CASTILLA (NORTE)) with its five-digit camera number kept as text, and there are no city pages.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Ayuntamiento de Madrid and are not shown here. Each link goes to one still picture address on informo.madrid.es; it is a link only. The City publishes the camera list under Creative Commons Attribution 4.0 with credit to the City, and its general reuse conditions allow commercial reuse; its legal notice says that reuse criterion does not apply to images, videos or other multimedia, so we do not show or copy any picture. The picture status is checked by one request per picture and shown as last checked. We do not suggest the Ayuntamiento de Madrid sponsors or supports this site.'],
  },
  // Texas: one source, the City of Austin's own list. Region page is Austin only (the registry has no other Texas source); the feed has no city field and lists cameras in the City's extra-territorial jurisdiction too, so no city is invented.
  [TX_REGION.slug]: {
    sourceId: 'austin-traffic', agency: 'City of Austin', cityLimit: 0, credit: true, list: 'traffic camera list', listAll: true,
    placeText: (x) => sentence(`These are the City of Austin's cameras only, not a list for the whole state of Texas: the City's list has no city field (it also covers cameras in the City's extra-territorial jurisdiction), so there are no city pages. Each of the ${x.total} cameras is one the City marks TURNED_ON, named as the City names it with its camera number in brackets, and carries its street and cross street where the City gives them; cameras the City marks DESIRED, VOID or REMOVED are left out.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the City of Austin and are not shown here. Each link goes to one still picture address on cctv.austinmobility.io; it is a link only. The City of Austin Open Data Terms of Use cover the data portal and put no controls on end use; they do not separately say whether the picture files are covered.'],
  },
  // Luxembourg: one region from CITA's own motorway webcam list (Ponts et Chaussees); the motorway (A1, A3, A4, A6, A7, A13) is the road, the list has no place field, so no city pages.
  [LU_REGION.slug]: {
    sourceId: 'cita-lu-cameras', agency: 'CITA motorway webcams (Ponts et Chaussees)', cityLimit: 0, credit: true, list: 'motorway webcam list', listAll: true,
    placeText: (x) => sentence(`CITA's list has no city or place field: each of the ${x.total} cameras is named as CITA names it (the motorway and a camera number, for example A6 - Camera 3) and has its own coordinates, so there are no city pages here.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to CITA and are not shown here. Each link goes to the camera\'s own page on www.cita.lu; it is a link only. The list is published as CC0 open data on data.public.lu and CITA states that its webcam information is available without restrictions, but the CITA site footer still says all rights reserved, so we do not copy, store or embed any picture. We have not checked whether each camera is live: the link is a web page, not a picture address, so the status reads unknown.'],
  },
  // Medellín: one region from the city's own SIMM CCTV point list (GeoMedellín, CC BY SA); the list names a place and a street corner, not a city, so no city pages.
  [MEDELLIN_REGION.slug]: {
    sourceId: 'medellin-simm-cameras', agency: 'Medellín SIMM CCTV cameras (GeoMedellín)', cityLimit: 0, credit: true, list: 'camera list', listAll: true,
    placeText: (x) => sentence(`The city's list names each of the ${x.total} cameras by a place (for example El Castillo) and a street corner, and gives its coordinates; it has no city field, so there are no city pages here.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Alcaldía de Medellín and are not shown here. Each link goes to the camera\'s own picture address on www.medellin.gov.co; it is a link only. The point list is published in the GeoMedellín catalogue as CC BY SA (Creative Commons Attribution-ShareAlike); we found no separate terms for the pictures, so we do not copy, store or embed any. We have not checked whether each camera is live, so the status reads unknown. The city\'s list has 81 points and 11 have no picture address, so they are not listed.'],
  },
  // Maryland: one source, the MDOT SHA CHART camera list on the State of Maryland open data portal (451 cameras); the list has a location text and a county but no road or city field, so the location text is the name, the county is kept as text and there are no city pages.
  [MD_REGION.slug]: {
    sourceId: 'maryland-chart-cameras', agency: 'Maryland DOT State Highway Administration (CHART)', cityLimit: 0, credit: true, list: 'CHART camera list', listAll: true,
    placeText: (x) => sentence(`These are the cameras of the Maryland DOT State Highway Administration CHART list only, not every camera in Maryland: the list has a location text and a county but no road or city field, so each of the ${x.total} cameras is named by the location text CHART gives (for example I-495 AT US-29) with its county kept as text, and there are no city pages.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Maryland Department of Transportation State Highway Administration (CHART) and are not shown here. Each link goes to one CHART viewer page on chart.maryland.gov; it is a link only. CHART blocks automated requests, so live status is not checked and every camera here shows the status unknown by design, not broken. The State of Maryland open data portal publishes the list with no licence or terms that we could find, so it is listed with names, positions and links only, and removed the same day if the agency objects. MDOT SHA does not endorse this site.'],
  },
  // Taiwan rivers: one region from the Water Resources Agency's own river CCTV list (Government Open Data License 1.0); county and district are kept as text, not as cities, so no city pages.
  [TWRA_REGION.slug]: {
    sourceId: 'taiwan-wra-cameras', agency: 'Water Resources Agency river cameras (Taiwan)', cityLimit: 0, credit: true, list: 'river camera list', listAll: true,
    placeText: (x) => sentence(`Each of the ${x.total} cameras is named as the Agency names it (a river site or bridge, in Chinese) and carries its river basin, tributary, county and district where the Agency gives them, plus its own coordinates; the list has no city field, so there are no city pages here. These are river cameras, separate from the Highway Bureau road cameras.`),
    cityText: () => '',
    caveats: ['The camera pictures belong to the Water Resources Agency and are not shown here. Each link goes to the camera\'s own picture address on fmg.wra.gov.tw; it is a link only. The list is published under the Government Open Data License 1.0, but the Agency\'s open-data site footer claims all text and pictures as its copyright, so we do not copy, store or embed any picture. We have not checked whether each camera is live, so the status reads unknown.'],
  },
  ...GEV_REGIONS, // the GEV camera packs: names and wording come from their table in ops/importers/lib/gevpacks.mjs
};
REGIONS[TX_REGION.slug].heading = 'City of Austin, Texas'; // the Austin list is not all of Texas: title and h1 say so (TxDOT highways are their own region)
// Lists with no city field: each camera is filed under the nearest Natural Earth place (lib/places-assign.mjs), so these regions get city pages.
// ponytail: the source sentence's "no city pages" clause is cut by pattern rather than rewriting six source texts.
for (const slug of CITY_FROM_PLACES) {
  const r = REGIONS[slug];
  if (!r) continue;
  const base = r.placeText;
  Object.assign(r, {
    cityLimit: 20, cityMin: 10, // 3-4 camera town pages of a list with no direction or live data were near-duplicates (page gate)
    placeText: (x) => sentence(`${base(x).replace(/,? (?:so|and) there are no city pages(?: here)?/, '')} For the city pages, each camera is filed under the nearest place in the same state in the Natural Earth populated places list (public domain) within ${ASSIGN_KM} km: ${x.named} cameras have such a place (${x.places} places) and ${x.unnamed} have none that close.`),
    cityText: (city) => sentence(`The ${r.agency} list names no city: ${city} is the nearest place in the same state in the Natural Earth populated places list (public domain) to each of these cameras, within ${ASSIGN_KM} km in a straight line, not a municipal boundary.`),
  });
}
// The credit sentence for a source that asks for one (its attribution line from sources.json, without a leading "Source:").
export const creditLine = (source) => `Credit: ${String(source.attribution).replace(/^Source:\s*/i, '').replace(/\.$/, '')}.`; // one full stop whether or not the licence's own statement ends with one
const UNCHECKED_NOTE = ' We have not checked whether each camera is live, so the status reads unknown.';
// The note comes off by itself once our checker covers the source.
for (const i of Object.values(REGIONS)) if (i.caveats && !CONFIG.perSource?.[i.sourceId]?.skip) i.caveats = i.caveats.map((c) => c.replace(UNCHECKED_NOTE, ''));
export const regionInfo = (slug) => REGIONS[slug] || { sourceId: null, agency: 'the official source', cityLimit: 5, list: 'camera list', placeText: () => '', cityText: () => '', caveats: [] };

// Curated places: [{ region, city, n }]. Counted PER REGION, so the same place name in two regions never merges into one count
// or one page. Bigger regions first; inside a region by camera count, ties A to Z. Provisional.
// A place gets a page when it has CITY_PAGE_MIN cameras or more (12-15: the old per-region top-N gave tiny towns pages and Vancouver none).
// 30 (46 pages on the 12-15 registry, was 69): at 20 the page gate flagged Burbank/Pasadena/Richmond as near-duplicates of LA/San Quentin. limit (tests/callers) = the old top-N per region instead.
export const CITY_PAGE_MIN = 30;
export function curatedPlaces(cams, limit) {
  const regions = Object.entries(countsBy(cams, 'region')).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([r]) => r).filter((r) => countryOf(r));
  const out = [];
  for (const region of regions) {
    if (!regionInfo(region).cityLimit) continue; // cityLimit 0 = a region with no city pages
    Object.entries(countsBy(cams.filter((c) => c.regionSlug === region), 'city')).filter(([, n]) => n >= (limit == null ? CITY_PAGE_MIN : (regionInfo(region).cityMin ?? MIN_CAMERAS)))
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit ?? Infinity)
      .forEach(([city, n]) => out.push({ region, city, n }));
  }
  return out;
}
// Names only (callers that already know the region). Two regions with one name appear twice: use curatedPlaces when that matters.
export const curatedCities = (cams, limit) => curatedPlaces(cams, limit).map((p) => p.city);

// Road pages: the ten California roads with the most cameras (each with at least MIN_CAMERAS), plus I-5 and every Washington route with
// at least MIN_CAMERAS. A road page holds that road's cameras in every ROAD_REGIONS region (so I-5 runs California, Oregon, Washington).
// Counted by roadSlug so two spellings of one road count once; returns the display spelling (most common). Iowa's I-80 etc. stay corridor pages.
export const ROAD_REGIONS = ['california', 'oregon', 'washington-state'];
export const roadCams = (cams) => cams.filter((c) => ROAD_REGIONS.includes(c.regionSlug));
// WA routes need WA_ROAD_MIN cameras: a 3-camera route page (no direction, no live data in WSDOT's list) is mostly template text and fails the near-duplicate gate.
export const WA_ROAD_MIN = 20;
// ranked by places, not views: two cameras on one pole must not push another road's page out
function topRoads(cams, region, limit, min = MIN_CAMERAS) {
  const by = new Map();
  for (const c of cams) {
    if (c.regionSlug !== region) continue;
    const k = roadSlug(c.road);
    if (!k) continue;
    const e = by.get(k) || { n: 0, spell: {}, at: new Set() };
    e.n++; e.at.add(`${c.lat.toFixed(4)},${c.lon.toFixed(4)},${c.direction}`); e.spell[c.road] = (e.spell[c.road] || 0) + 1;
    by.set(k, e);
  }
  return [...by.values()].filter((e) => e.n >= min)
    .map((e) => ({ n: e.n, places: e.at.size, road: Object.entries(e.spell).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0] }))
    .sort((a, b) => b.places - a.places || b.n - a.n || a.road.localeCompare(b.road)).slice(0, limit).map((e) => e.road);
}
export function curatedRoads(cams, limit = 10) {
  const all = roadCams(cams), out = new Map();
  const i5 = all.filter((c) => roadSlug(c.road) === 'i-5').length >= MIN_CAMERAS ? ['I-5'] : [];
  for (const r of [...topRoads(all, 'california', limit), ...i5, ...topRoads(all, 'washington-state', Infinity, WA_ROAD_MIN)]) if (!out.has(roadSlug(r))) out.set(roadSlug(r), r);
  return [...out.values()];
}

// Regions that get a hub: only with enough cameras (an empty hub is never generated).
export function regionsWithPages(cams) {
  return Object.entries(countsBy(cams, 'region')).filter(([slug, n]) => n >= MIN_CAMERAS && countryOf(slug)).map(([slug]) => slug);
}

// Countries that get a hub: only with enough cameras across their regions.
export function countriesWithPages(cams) {
  return Object.entries(countsBy(cams, 'country')).filter(([, n]) => n >= MIN_CAMERAS).map(([slug]) => slug);
}
export const countryName = (slug) => Object.values(REGION_COUNTRY).find((c) => c.countrySlug === slug)?.countryName;
// A region of a source our checker never requests (every status unknown by design) needs MIN_UNCHECKED cameras to be indexable
// (code review 2026-11-25 C5): a 3-camera Quebec page with only "unknown" statuses and a shared caveat is thin.
export const MIN_UNCHECKED = 10;
export const regionIsIndexable = (cams, slug) => {
  const n = countsBy(cams, 'region')[slug] || 0;
  if (!isIndexable(n) || (CONFIG.perSource?.[regionInfo(slug).sourceId]?.skip && n < MIN_UNCHECKED)) return false;
  // 12-17 launch audit: the only region of a country whose page is indexed repeats that page (same title and count): keep one.
  const country = countryOf(slug)?.countrySlug;
  return !(regionsOfCountry(cams, country).length === 1 && countryIsIndexable(cams, country));
};
export const regionsOfCountry = (cams, countrySlug) => regionsWithPages(cams).filter((r) => countryOf(r).countrySlug === countrySlug);
// C4: a country with one region and no city page repeats that region's page, so it stays out of the index.
export const countryIsIndexable = (cams, country) => {
  const total = countsBy(cams, 'country')[country];
  const regions = regionsOfCountry(cams, country);
  return isIndexable(total) && !(regions.length === 1 && !curatedPlaces(cams).some((p) => regions.includes(p.region)));
};

// Every page: { route, kind, count, indexable, lastmod }. cities are passed in so tests can use fixtures.
// cities: names (one region) or curatedPlaces rows. dates: optional { regionSlug: 'YYYY-MM-DD' } so a region page carries ITS registry date.
export function pageList(cams, cities, registryDate, roads = [], dates = {}, corridors = []) {
  const byRegion = countsBy(cams, 'region');
  const dateOf = (r) => dates[r] || registryDate;
  const out = [
    { route: '/', kind: 'home', count: cams.length, indexable: true, lastmod: registryDate },
    { route: '/map/', kind: 'map', count: cams.length, indexable: true, lastmod: registryDate },
    { route: '/status/', kind: 'status', count: cams.length, indexable: true, lastmod: registryDate },
    { route: '/sources/', kind: 'sources', count: cams.length, indexable: true, lastmod: registryDate },
    { route: '/data/', kind: 'data', count: cams.length, indexable: true, lastmod: registryDate },
    { route: '/globe/', kind: 'explainer', count: null, indexable: true, lastmod: '2026-11-28' },
    { route: '/argos-atlas-alternative/', kind: 'explainer', count: null, indexable: true, lastmod: '2026-12-06' }, // owner 2026-12-06: indexed
    { route: '/near/', kind: 'near', count: null, indexable: false, lastmod: '2026-11-30' }, // 12-17 launch audit: JavaScript-only, content depends on the visitor's position; Google would see an empty page
    { route: '/layers/', kind: 'layers', count: null, indexable: true, lastmod: '2026-11-30' },
    ...['weather', 'hazards', 'space', 'airspace', 'infrastructure', 'sea-and-outdoors', 'cyclones', 'radio', 'news', 'ships', 'flights', 'air-quality', 'trains', 'bike-share', 'fuel-france'].map((x) => ({ route: `/layers/${x}/`, kind: 'layers', count: null, indexable: true, lastmod: '2026-11-30' })),
    { route: '/about/', kind: 'about', count: null, indexable: true, lastmod: '2026-11-26' },
    { route: '/privacy/', kind: 'privacy', count: null, indexable: true, lastmod: '2026-12-03' }, // facts checked on this date; a test (site/tests/privacy.test.mjs) fails when they change
    { route: '/observability/iceland/', kind: 'observability', count: cams.filter((c) => c.country === 'iceland').length, indexable: true, lastmod: registryDate },
    { route: '/cameras/', kind: 'hub', count: cams.length, indexable: isIndexable(cams.length), lastmod: registryDate },
  ];
  const byCountry = countsBy(cams, 'country');
  const countryDate = (c) => regionsOfCountry(cams, c).map(dateOf).filter(Boolean).sort().at(-1) || registryDate;
  for (const c of countriesWithPages(cams)) out.push({ route: countryRoute(c), kind: 'country', count: byCountry[c], indexable: countryIsIndexable(cams, c), lastmod: countryDate(c) });
  for (const r of regionsWithPages(cams)) out.push({ route: regionRoute(r), kind: 'region', count: byRegion[r], indexable: regionIsIndexable(cams, r), lastmod: dateOf(r) });
  for (const p of cities.map((x) => (typeof x === 'string' ? { city: x, region: null } : x))) {
    const sub = p.region ? cams.filter((c) => c.regionSlug === p.region) : cams;
    const rs = [...new Set(sub.filter((c) => c.city === p.city).map((c) => c.regionSlug))];
    if (rs.length !== 1 || !regionRoute(rs[0])) continue; // a bare name used in two regions is ambiguous, and a region with no country has no address: no page rather than a wrong one
    const n = countsBy(sub, 'city')[p.city] || 0;
    out.push({ route: cityRoute(rs[0], p.city), kind: 'city', count: n, indexable: isIndexable(n) && cityIndexed(rs[0], p.city) && cityQuality(sub.filter((c) => c.city === p.city)).indexable, lastmod: dateOf(rs[0]) });
  }
  if (roads.length) out.push({ route: '/roads/', kind: 'roads-hub', count: roads.length, indexable: true, lastmod: dateOf('california') });
  const byRoad = countsBy(roadCams(cams), 'road');
  for (const r of roads) out.push({ route: `/roads/${roadSlug(r)}/`, kind: 'road', count: byRoad[r] || 0, indexable: (byRoad[r] || 0) >= ROAD_INDEX_MIN, lastmod: dateOf('california') });
  for (const p of PASSES) { const n = passCams(p, cams).length; if (n >= 3) out.push({ route: `/passes/${p.slug}/`, kind: 'pass', count: n, indexable: isIndexable(n), lastmod: dateOf(p.region) }); }
  for (const c of corridors) out.push({ route: `/corridors/${c.slug}/`, kind: 'corridor', count: c.n, indexable: isIndexable(c.n), lastmod: dateOf(c.region) }); // plan item 36 P2-12: five corridor pages outside California
  if (GUIDES.length) out.push({ route: '/guides/', kind: 'guides-hub', count: null, indexable: true, lastmod: GUIDES.map((g) => g.date).sort().at(-1) });
  for (const g of GUIDES) out.push({ route: `/guides/${g.slug}/`, kind: 'guide', count: null, indexable: true, lastmod: g.date });
  return out;
}

export function buildSitemap(pages, siteUrl) {
  const rows = pages.filter((p) => p.indexable).map((p) => `<url><loc>${siteUrl}${p.route}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

// Hazards hub (DESIGN.md 4/5, order item 4): four live cards, each one fact from its own feed with the feed's own time, linking to its layer page.
// A feed that is too old shows its last good value with LAST GOOD and its time (owner 12-16, same as the home cards); UNAVAILABLE only when there was never a value. Never a zero, never an invented time.
import { freshPart } from './layer-pages.mjs';
import { LAYER_PAGES, layerPageRoute } from './layer-single.mjs';
const lp = (id) => layerPageRoute(LAYER_PAGES.find((p) => p.id === id));
export function hazardCards(parts, now) {
  const card = (id, name, href, what, fact) => {
    const fresh = freshPart(parts, id, now), p = fresh || parts?.[id]; // layers.json keeps a failed part's old rows: the raw part is the last good value
    const f = p?.rows?.length ? fact(p) : fresh && !fresh.stale && id === 'cyclones' ? 'No active storms with an advisory' : null; // "no storms" only from a fresh feed
    return { id, name, href, what, fact: f, asof: f ? (p.asof || p.fetchedAt || null) : null, state: !f ? 'unavailable' : fresh && !fresh.stale ? 'live' : 'stale' };
  };
  const k = (x) => x.toLocaleString('en-US');
  return [
    card('quakes', 'Earthquakes', lp('quakes'), 'Every earthquake of the past day, from the USGS.', (p) => { const q = p.rows.filter((r) => Number.isFinite(r.mag)).sort((a, b) => b.mag - a.mag)[0]; return q ? `M ${q.mag.toFixed(1)} strongest: ${q.place}` : null; } /* 12-18 review: a row with no magnitude never crashes or prints NaN */),
    card('fires', 'Wildfires', lp('fires'), 'Mapped US wildfires with size and containment.', (p) => `${k(p.rows.filter((r) => r.contained !== 100).length)} US wildfires not reported fully contained`),
    card('alerts', 'Weather alerts', '/layers/weather/', 'US weather alerts in force, from the National Weather Service.', (p) => `${k(p.total ?? p.rows.length)} US weather alerts in force`),
    card('cyclones', 'Hurricanes and cyclones', lp('cyclones'), 'Tropical storms with an official advisory.', (p) => `${k(p.rows.length)} active storm${p.rows.length === 1 ? '' : 's'}`),
  ];
}
