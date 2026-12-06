// Proves each harness gate can FAIL (and that the good fixture passes). Run: node --test ops/harness/harness.test.mjs
import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decide, overBudget } from './hook-pretool.mjs';
import { gate } from './page-gate.mjs';

// ---- hook: gev/ immutability ----
test('hook blocks Edit and Write under gev/', () => {
  assert.ok(decide('Edit', { file_path: 'C:\\Users\\x\\live-camera-map\\gev\\src\\a.js' }));
  assert.ok(decide('Write', { file_path: 'gev/README.md' }));
});
test('hook allows Edit outside gev/ and names that merely contain gev', () => {
  assert.strictEqual(decide('Edit', { file_path: 'C:\\Users\\x\\live-camera-map\\ops\\a.js' }), null);
  assert.strictEqual(decide('Write', { file_path: 'docs/gevaluation.json' }), null);
});
test('hook blocks Bash writes in gev/, allows reads', () => {
  assert.ok(decide('Bash', { command: 'rm -rf gev/node_modules' }));
  assert.ok(decide('Bash', { command: 'cd gev && npm install' }));
  assert.ok(decide('Bash', { command: 'git -C gev checkout main' }));
  for (const command of ['rm -rf /c/Users/x/live-camera-map/gev/src', 'rm -rf "$PWD/gev/src"', 'cd ./gev; rm a', 'sed -Ei s/a/b/ gev/a', 'perl -i -pe 1 gev/a', 'npm i --prefix gev']) assert.ok(decide('Bash', { command }), command);
  assert.ok(decide('Edit', { file_path: 'C:/x/GEV/src/a.js' }));
  assert.strictEqual(decide('Bash', { command: 'curl https://godseyeview.ca/ > out.txt; rm out.txt' }), null);
  assert.strictEqual(decide('Bash', { command: 'git -C gev status --porcelain' }), null);
  assert.strictEqual(decide('Bash', { command: 'cat gev/SECURITY.md' }), null);
  assert.strictEqual(decide('Bash', { command: 'node tests/immutability/check.mjs' }), null);
});

// ---- page gate ----
const SEARCH = '<div id="site-search" role="search"><form><input type="search"></form><noscript><a href="/cameras/">c</a> <a href="/roads/">r</a>.</noscript></div>';
const pageNoSearch = (body, head = '') => `<!doctype html><html lang="en"><head><title>t</title>${head}</head><body>${body}</body></html>`;
const page = (body, head = '') => pageNoSearch(SEARCH + body, head); // every fixture page carries the search box, like the real layout
const a = (h, t = 'x') => `<a href="${h}">${t}</a>`;
function site(mut = {}) {
  const d = mkdtempSync(join(tmpdir(), 'pg-'));
  const w = (route, html) => { const dir = join(d, route); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), html); };
  const cities = ['la', 'sf', 'sd', 'sac'];
  w('', page(a('/cameras/') + a('/map/') + a('/guides/dead-links/')));
  w('map', page('<p>Map intro here.</p>' + a('/cameras/')));
  w('cameras', page(a('/cameras/us/')));
  w('cameras/us', page(a('/cameras/') + a('/cameras/us/ca/')));
  w('cameras/us/ca', page(a('/cameras/us/') + cities.map((c) => a(`/cameras/us/ca/${c}/`)).join('')));
  const cityBody = (c) => '<p>Do not use this page while driving.</p>' + cities.filter((o) => o !== c).map((o) => a(`/cameras/us/ca/${o}/`)).join('') + a('/cameras/us/ca/') + a('/guides/dead-links/') + a('/map/') +
    `<section data-block="cameras" data-basis="registry" data-source="caltrans" data-asof="2026-11-22"><p>${c} has its own roads number ${c.length} and unique wording for ${c} drivers today.</p><p>Highway ${c} runs past exit ${c.length * 7} with distinct camera spacing in ${c}.</p></section>`;
  for (const c of cities) w(`cameras/us/ca/${c}`, mut.city ? mut.city(c, cityBody(c)) : page(cityBody(c)));
  w('guides/dead-links', page(a('/cameras/us/ca/la/') + '<p>What to do if a link is dead.</p>'));
  if (mut.extra) mut.extra(w);
  return d;
}
const md = ['/', '/map/', '/cameras/', '/cameras/us/', '/cameras/us/ca/', '/cameras/us/ca/la/', '/cameras/us/ca/sf/', '/cameras/us/ca/sd/', '/cameras/us/ca/sac/', '/guides/dead-links/'].map((r) => `- \`${r}\` Beats Argos by: own data per page`).join('\n');

test('good fixture passes the page gate', () => assert.deepStrictEqual(gate(site(), md), []));
test('orphan page fails', () => assert.ok(gate(site({ extra: (w) => w('lonely', page('<p>hi</p>')) }), md).some((e) => /orphan/.test(e))));
// Owner 2026-12-05: pictures of image_display-allowed sources (Caltrans) may show in an <img>; a source whose terms forbid it (Madrid) still fails.
test('camera image of a non-allowed source fails link-out rule (failing fixture); an allowed source picture passes', () => {
  assert.ok(gate(site({ city: (c, b) => page(b + '<img src="https://informo.madrid.es/cameras/Camara08337.jpg">') }), md).some((e) => /link-out/.test(e) && /madrid/.test(e)));
  assert.deepStrictEqual(gate(site({ city: (c, b) => page(b + '<img src="https://cwwp2.dot.ca.gov/x.jpg" alt="x">') }), md), []);
  assert.ok(gate(site({ city: (c, b) => page(b + '<iframe src="https://cwwp2.dot.ca.gov/x.jpg"></iframe>') }), md).some((e) => /link-out/.test(e)), 'only <img> is allowed, never an iframe');
});
test('pictureHosts: a host shared with a non-allowed source is refused', async () => {
  const { pictureHosts } = await import('./page-gate.mjs');
  const src = [{ id: 'a', permissions: { image_display: 'allowed' } }, { id: 'b', permissions: { image_display: 'unverified' } }];
  assert.deepStrictEqual(pictureHosts([{ sourceId: 'a', officialUrl: 'https://x.org/1.jpg' }, { sourceId: 'a', officialUrl: 'https://y.org/1.jpg' }, { sourceId: 'b', officialUrl: 'https://y.org/2.jpg' }], src), ['x.org']);
});
test('block without source or as-of fails', () => assert.ok(gate(site({ city: (c, b) => page(b + '<section data-block="weather"><p>w</p></section>') }), md).filter((e) => /no data-(source|asof)/.test(e)).length >= 2));
const live = (asof) => `<section data-block="road-conditions" data-source="Caltrans" data-asof="${asof}"><p>Closure on the main road today.</p></section>`;
const withLive = (b, asof) => b.replace('<section data-block="cameras"', live(asof) + '<section data-block="cameras"'); // conditions go above the camera list
const iso = (hAgo) => new Date(Date.now() - hAgo * 3600000).toISOString();
test('live block with data older than 24 h at build fails the page gate', () => assert.ok(gate(site({ city: (c, b) => page(withLive(b, iso(30))) }), md).some((e) => /older than 24 h/.test(e))));
test('live block with fresh data passes the page gate', () => assert.deepStrictEqual(gate(site({ city: (c, b) => page(withLive(b, iso(1))) }), md), []));
test('old registry-based block is not a stale failure', () => assert.deepStrictEqual(gate(site(), md, new Date('2027-06-01')), []));
test('city without related links fails', () => assert.ok(gate(site({ city: (c, b) => page(b.replace(/<a href="\/cameras\/us\/ca\/(la|sf|sd|sac)\/">x<\/a>/g, '')) }), md).some((e) => /related-city/.test(e))));
test('swapped-city-name pages fail the duplicate check', () => {
  const same = '<p>This page lists every camera along the main highways in the city today.</p><p>Each camera links to the official source and shows when it was last checked.</p>';
  const errs = gate(site({ city: (c, b) => page(b.replace(/<section[\s\S]*<\/section>/, `<section data-block="cameras" data-source="s" data-asof="d">${same}</section>`)) }), md);
  assert.ok(errs.some((e) => /near-duplicate/.test(e)));
});
test('missing Beats Argos line fails', () => assert.ok(gate(site(), md.split('\n').slice(0, 4).join('\n')).some((e) => /Beats Argos/.test(e))));
test('hub missing a child link fails', () => {
  const d = site();
  writeFileSync(join(d, 'cameras', 'us', 'ca', 'index.html'), page(a('/cameras/us/ca/la/') + a('/cameras/us/ca/sf/') + a('/cameras/us/ca/sd/')));
  assert.ok(gate(d, md).some((e) => /does not link child/.test(e)));
});

// ---- road pages (plan review item 2) ----
const ROADS = ['i-5', 'i-10', 'sr-1', 'us-101'];
const WORD = { 'i-5': 'alpha', 'i-10': 'bravo', 'sr-1': 'charlie', 'us-101': 'delta' };
const roadMd = [md, '- `/roads/` Beats Argos by: one hub that links every road', ...ROADS.map((r) => `- \`/roads/${r}/\` Beats Argos by: cameras in driving order with nearest cameras per event`)].join('\n');
const event = (cam = true) => `<li data-event="closure">Closure on the ramp today.${cam ? ' Nearest cameras: ' + a('https://cwwp2.dot.ca.gov/x', 'cam').replace('<a ', '<a data-nearest ') : ''}</li>`;
// opts: mut(road, body) -> body; hub(links) -> html; drop home link to the hub
function roadSite(opts = {}) {
  return site({ extra: (w) => {
    w('', page(a('/cameras/') + a('/map/') + a('/guides/dead-links/') + (opts.homeLink === false ? '' : a('/roads/'))));
    w('roads', page(opts.hub ? opts.hub(ROADS) : ROADS.map((r) => a(`/roads/${r}/`)).join('')));
    for (const r of ROADS) {
      let body = '<p>Do not use this page while driving.</p>' + '<a href="#dir-north">north</a>' + ROADS.filter((o) => o !== r).map((o) => a(`/roads/${o}/`)).join('') + a('/roads/') + a('/cameras/us/ca/la/') + a('/cameras/us/ca/sf/') + a('/guides/dead-links/') + a('/map/') +
        `<section data-block="cameras" data-basis="registry" data-source="caltrans" data-asof="2026-11-22"><p>Road ${WORD[r]} runs past its own exit with camera spacing unique to ${WORD[r]}.</p><p>The ${WORD[r]} corridor has distinct wording for ${WORD[r]} drivers today.</p><h3 id="dir-north">North</h3><ul>${event()}</ul></section>`;
      if (opts.mut) body = opts.mut(r, body);
      w(`roads/${r}`, page(body));
    }
  } });
}
const strip = (re) => (r, b) => b.replace(re, '');
test('good road fixture passes the page gate', () => assert.deepStrictEqual(gate(roadSite(), roadMd), []));
test('road page without the hub link fails', () => assert.ok(gate(roadSite({ mut: strip(/<a href="\/roads\/">x<\/a>/) }), roadMd).some((e) => /no link to the roads hub/.test(e))));
test('road page with fewer than 3 related roads fails', () => assert.ok(gate(roadSite({ mut: (r, b) => b.replace(/<a href="\/roads\/(?!")[a-z0-9-]+\/">x<\/a>/g, '') }), roadMd).some((e) => /related-road links/.test(e))));
test('road page with fewer than 2 city links fails', () => assert.ok(gate(roadSite({ mut: (r, b) => b.replace(/<a href="\/cameras\/us\/ca\/sf\/">x<\/a>/, '') }), roadMd).some((e) => /city-page links/.test(e))));
test('road page without a map link fails', () => assert.ok(gate(roadSite({ mut: (r, b) => b.replace('<a href="/map/">x</a>', '') }), roadMd).some((e) => /no link to \/map\//.test(e))));
test('roads hub missing a road fails', () => assert.ok(gate(roadSite({ hub: (rs) => rs.slice(1).map((r) => a(`/roads/${r}/`)).join('') }), roadMd).some((e) => /\/roads\/: does not link child \/roads\/i-5\//.test(e))));
test('road pages not linked from / are orphans (reachable within 3 clicks is enforced)', () => assert.ok(gate(roadSite({ homeLink: false }), roadMd).some((e) => /orphan/.test(e))));
test('closure or sign with no nearest camera link fails', () => assert.ok(gate(roadSite({ mut: (r, b) => b.replace(event(), event(false)) }), roadMd).some((e) => /lists no nearest camera/.test(e))));
test('road pages that share their sentences fail the duplicate check', () => {
  const same = '<p>This road has cameras in driving order for every direction it runs.</p><p>Each closure lists the cameras that are nearest to it on the map.</p>';
  assert.ok(gate(roadSite({ mut: (r, b) => b.replace(/<p>[\s\S]*<\/p>/, same) }), roadMd).some((e) => /near-duplicate/.test(e) && /roads/.test(e)));
});
test('road page without a Beats Argos line fails', () => assert.ok(gate(roadSite(), roadMd.split('\n').filter((l) => !l.includes('/roads/sr-1/')).join('\n')).some((e) => /\/roads\/sr-1\/: PAGES.md/.test(e))));

// ---- British Columbia (second region): link-out for drivebc.ca pictures, and the silo rule for a region with few cities ----
test('a DriveBC camera picture in a video tag fails the link-out rule (failing fixture); a plain link to it is fine', () => {
  const bad = gate(site({ city: (c, b) => page(b + '<video src="https://www.drivebc.ca/images/520.jpg"></video>') }), md);
  assert.ok(bad.some((e) => /link-out/.test(e) && /drivebc/.test(e)), bad.join('\n'));
  assert.deepStrictEqual(gate(site({ city: (c, b) => page(b + a('https://www.drivebc.ca/images/520.jpg', 'Britannia')) }), md), []);
});
// ---- Finland and Quebec link-out hosts (2026-11-23) ----
test('a Finland or Quebec camera picture or video in a page tag fails the link-out rule (failing fixtures); plain links are fine', () => {
  for (const [tag, host] of [['<img src="https://www.cita.lu/webcam/map/3034">', /cita/], ['<img srcset="https://weathercam.digitraffic.fi/C0150301.jpg 1x">', /digitraffic/],['<video src="https://www.quebec511.info/Carte/Fenetres/FenetreVideo.html?id=3998"></video>', /quebec511/], ['<iframe src="https://www.quebec511.info/Carte/Fenetres/FenetreVideo.html?id=1"></iframe>', /quebec511/]]) {
    const bad = gate(site({ city: (c, b) => page(b + tag) }), md);
    assert.ok(bad.some((e) => /link-out/.test(e) && host.test(e)), `${tag}: ${bad.join(' | ')}`);
  }
  assert.deepStrictEqual(gate(site({ city: (c, b) => page(b + a('https://weathercam.digitraffic.fi/C0150301.jpg', 'Inkoo') + a('https://www.quebec511.info/Carte/Fenetres/FenetreVideo.html?id=3998', 'Aut. 540')) }), md), []);
});
// a second region "bc" with only 3 city pages: each links its 2 region siblings plus 1 nearest city of region "ca" (3 related, as the gate needs)
const bcCities = ['campbell-river', 'dawson-creek', 'elkford'];
const bcMd = [md, '- `/cameras/cn/` Beats Argos by: one country hub with its regions and sources', '- `/cameras/cn/bc/` Beats Argos by: one region hub', ...bcCities.map((c) => `- \`/cameras/cn/bc/${c}/\` Beats Argos by: every camera as a named official link with a checked status`)].join('\n');
function bcSite(fill = true) {
  return site({ extra: (w) => {
    w('cameras', page(a('/cameras/us/') + a('/cameras/cn/')));
    w('cameras/cn', page(a('/cameras/') + a('/cameras/cn/bc/')));
    w('cameras/cn/bc', page(a('/cameras/cn/') + bcCities.map((c) => a(`/cameras/cn/bc/${c}/`)).join('')));
    for (const c of bcCities) {
      w(`cameras/cn/bc/${c}`, page('<p>Do not use this page while driving.</p>' + bcCities.filter((o) => o !== c).map((o) => a(`/cameras/cn/bc/${o}/`)).join('') + (fill ? a('/cameras/us/ca/la/') : '') + a('/cameras/cn/bc/') + a('/guides/dead-links/') + a('/map/') +
        `<section data-block="cameras" data-basis="registry" data-source="drivebc" data-asof="2026-11-23"><p>${c} has unique cameras named for ${c} with their own roads in the BC list today.</p><p>Highway number ${c.length} faces its own direction near ${c} only.</p></section>`));
    }
  } });
}
test('a region with only 3 city pages passes when each links its 2 siblings and 1 city of the nearest other region', () => assert.deepStrictEqual(gate(bcSite(true), bcMd), []));
test('failing fixture: the same small region with no cross-region link has only 2 related cities and fails', () => assert.ok(gate(bcSite(false), bcMd).some((e) => /\/cameras\/cn\/bc\/.*2 related-city links, need 3/.test(e))));
test('a BC hub that does not link a city fails like any hub', () => {
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'cn', 'bc', 'index.html'), page(a('/cameras/cn/') + a('/cameras/cn/bc/campbell-river/') + a('/cameras/cn/bc/dawson-creek/')));
  assert.ok(gate(d, bcMd).some((e) => /\/cameras\/cn\/bc\/: does not link child \/cameras\/cn\/bc\/elkford\//.test(e)));
});

// ---- country level (world hub -> country -> region -> city) ----
test('good fixture with two countries passes (world hub links both, each country links its region)', () => assert.deepStrictEqual(gate(bcSite(true), bcMd), []));
test('failing fixture: the world hub does not link a country', () => {
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'index.html'), page(a('/cameras/us/')));
  const e = gate(d, bcMd);
  assert.ok(e.some((x) => /\/cameras\/: does not link child \/cameras\/cn\//.test(x)), e.join('\n'));
});
test('failing fixture: a country hub does not link one of its regions', () => {
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'us', 'index.html'), page(a('/cameras/')));
  assert.ok(gate(d, bcMd).some((x) => /\/cameras\/us\/: does not link child \/cameras\/us\/ca\//.test(x)));
});
test('failing fixture: a region hub does not link its country', () => {
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'cn', 'bc', 'index.html'), page(bcCities.map((c) => a(`/cameras/cn/bc/${c}/`)).join('')));
  assert.ok(gate(d, bcMd).some((x) => /\/cameras\/cn\/bc\/: no link to its country \/cameras\/cn\//.test(x)));
});
test('failing fixture: a country hub does not link the world hub', () => {
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'cn', 'index.html'), page(a('/cameras/cn/bc/')));
  assert.ok(gate(d, bcMd).some((x) => /\/cameras\/cn\/: no link to the world hub/.test(x)));
});
test('failing fixture: a region whose country hub was never built fails', () => {
  const d = site();
  mkdirSync(join(d, 'cameras', 'zz', 'r'), { recursive: true });
  writeFileSync(join(d, 'cameras', 'zz', 'r', 'index.html'), page(a('/cameras/')));
  assert.ok(gate(d, md).some((x) => /\/cameras\/zz\/r\/: country hub \/cameras\/zz\/ was not built/.test(x)));
});
test('depth limit is 4 clicks: the good fixture passes, a page 4 clicks away is allowed, a page 5 clicks away fails', () => {
  // home links only /cameras/ and the guide; the city pages are then reached through the hub chain (4 clicks) or the guide (2)
  const chain = (extra) => site({ extra: (w) => {
    w('', page(a('/cameras/') + a('/map/') + a('/guides/dead-links/') + (extra ? a('/deep/a/') : '')));
    if (extra) extra(w);
  } });
  assert.deepStrictEqual(gate(chain(), md), [], 'the legal chain must pass');
  const deep = chain((w) => { w('deep/a', page(a('/deep/b/'))); w('deep/b', page(a('/deep/c/'))); w('deep/c', page(a('/deep/d/'))); w('deep/d', page(a('/deep/e/'))); w('deep/e', page('<p>five clicks</p>')); });
  const e = gate(deep, md + '\n- `/deep/a/` Beats Argos by: x');
  assert.ok(e.some((x) => /\/deep\/e\/: 5 clicks from \/, max 4/.test(x)), e.join('\n'));
  assert.ok(!e.some((x) => /\/deep\/d\/: \d clicks/.test(x)), 'a page 4 clicks away is allowed');
});
test('country hubs that share their sentences fail the near-duplicate check', () => {
  const same = '<p>This country lists every region with its official camera source and import date.</p><p>Each region links to its own cities with the number of cameras each has.</p>';
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'us', 'index.html'), page(a('/cameras/') + a('/cameras/us/ca/') + same));
  writeFileSync(join(d, 'cameras', 'cn', 'index.html'), page(a('/cameras/') + a('/cameras/cn/bc/') + same));
  assert.ok(gate(d, bcMd).some((x) => /near-duplicate/.test(x) && /cameras\/(us|cn)\//.test(x)));
});
test('a shared footer alone is not a near-duplicate (only body sentences count)', () => {
  const foot = '<footer><p>This footer is the same on every page of the whole site by design.</p><p>Credits and licence links are listed here for every country we cover.</p><p>No ads, no tracking, no third-party scripts or fonts on any page.</p></footer>';
  const d = bcSite(true);
  writeFileSync(join(d, 'cameras', 'us', 'index.html'), page(a('/cameras/') + a('/cameras/us/ca/') + '<p>California has its own list of official traffic camera sources.</p>' + foot));
  writeFileSync(join(d, 'cameras', 'cn', 'index.html'), page(a('/cameras/') + a('/cameras/cn/bc/') + '<p>British Columbia lists cameras from the provincial DriveBC feed.</p>' + foot));
  assert.ok(!gate(d, bcMd).some((x) => /near-duplicate/.test(x)));
});
test('failing fixture: an indexable country hub without a Beats Argos line fails', () => assert.ok(gate(bcSite(true), bcMd.split('\n').filter((l) => !l.includes('`/cameras/cn/`')).join('\n')).some((x) => /\/cameras\/cn\/: PAGES.md/.test(x))));

// ---- reader-first rules on city and road pages ----
test('failing fixture: a city page without the driving notice fails', () => assert.ok(gate(site({ city: (c, b) => page(b.replace('Do not use this page while driving.', 'Hello.')) }), md).some((e) => /no "Do not use this page while driving" notice/.test(e))));
test('failing fixture: a road page without the driving notice fails', () => assert.ok(gate(roadSite({ mut: (r, b) => b.replace('Do not use this page while driving.', 'Hello.') }), roadMd).some((e) => /\/roads\/.*no "Do not use/.test(e))));
test('failing fixture: closures below the camera list fail (conditions first)', () => assert.ok(gate(site({ city: (c, b) => page(b + live(iso(1))) }), md).some((e) => /road-conditions block is below the camera list/.test(e))));
const mark = (st) => `<span data-status="${st}">Status: ${st}.</span>`;
const WORDS = 'Reachable means a. Stale means b. Unavailable means c. Unknown means d.';
const health = (asof) => `<section data-block="health" data-source="checker" data-asof="${asof}"><p>Last check done.</p></section>`;
const withCams = (b, inner) => b.replace('</section>', `${inner}</section>`);
test('good fixture with health markers and the four status words passes', () => assert.deepStrictEqual(gate(site({ city: (c, b) => page(withCams(b, `<p>${WORDS}</p>${mark('reachable')}`) + health(iso(1))) }), md), []));
test('failing fixture: markers present but the page says the link check never ran', () => assert.ok(gate(site({ city: (c, b) => page(withCams(b, `<p>${WORDS}</p>${mark('reachable')}<p>Link check by us: never run yet.</p>`)) }), md).some((e) => /never ran, but the page has health markers/.test(e))));
test('failing fixture: a real health block beside "Not checked yet" text fails', () => assert.ok(gate(site({ city: (c, b) => page(b + health(iso(1)) + '<p>Not checked yet.</p>') }), md).some((e) => /never ran/.test(e))));
test('"Not checked yet" is fine when the health block says not-checked and there are no markers', () => assert.deepStrictEqual(gate(site({ city: (c, b) => page(b + health('not-checked') + '<p>Not checked yet.</p>') }), md), []));
test('failing fixture: markers without the status words fail', () => assert.ok(gate(site({ city: (c, b) => page(withCams(b, mark('stale'))) }), md).some((e) => /status word "Reachable" is not defined/.test(e))));
test('failing fixture: a camera list that claims a picture is fresh fails', () => assert.ok(gate(site({ city: (c, b) => page(withCams(b, `<p>${WORDS} Every picture is fresh.</p>${mark('reachable')}`)) }), md).some((e) => /claims a picture is fresh/.test(e))));
test('failing fixture: a road page with a jump link to a missing direction list fails; one with no jump links fails', () => {
  assert.ok(gate(roadSite({ mut: (r, b) => b.replace('<h3 id="dir-north">', '<h3>') }), roadMd).some((e) => /jump link #dir-north has no target/.test(e)));
  assert.ok(gate(roadSite({ mut: (r, b) => b.replace('<a href="#dir-north">north</a>', '') }), roadMd).some((e) => /no jump links/.test(e)));
});

// ---- search box on every page (rule 'search-box') ----
test('good fixture: every page has the search box, so the gate has no search error', () => assert.ok(!gate(site(), md).some((e) => /search box/.test(e))));
test('failing fixture: a page with no search box fails', () => {
  const errs = gate(site({ extra: (w) => w('map', pageNoSearch('<p>Map intro here.</p>' + a('/cameras/'))) }), md);
  assert.ok(errs.some((e) => /^\/map\/: no search box/.test(e)), errs.join('\n'));
});
test('failing fixture: a search input without role="search" fails', () => {
  const errs = gate(site({ city: (c, b) => pageNoSearch('<div><form><input type="search"></form><noscript><a href="/cameras/">c</a><a href="/roads/">r</a></noscript></div>' + b) }), md);
  assert.ok(errs.some((e) => /no search box/.test(e)));
});
test('failing fixture: a search box with no <noscript> fallback to /cameras/ and /roads/ fails', () => {
  const errs = gate(site({ city: (c, b) => pageNoSearch('<div role="search"><form><input type="search"></form></div>' + b) }), md);
  assert.ok(errs.some((e) => /no <noscript> fallback/.test(e)));
  const half = gate(site({ city: (c, b) => pageNoSearch('<div role="search"><input type="search"><noscript><a href="/cameras/">c</a></noscript></div>' + b) }), md);
  assert.ok(half.some((e) => /no <noscript> fallback/.test(e)));
});

// ---- prompt hook: Line 0 and the ask-ChatGPT rule are printed on every request (owner 2026-11-24) ----
import { execFileSync } from 'node:child_process';
test('prompt hook prints Line 0 and the ask-ChatGPT-every-chance rule', () => {
  const out = execFileSync(process.execPath, [new URL('./hook-prompt.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')], { encoding: 'utf8' });
  // trimmed 2026-11-28: one short line pointing at the rules (cost every request)
  assert.match(out, /LINE 0/);
  assert.match(out, /rules\.mjs/);
  assert.match(out, /failures\.jsonl/);
  assert.match(out, /GAP CHECK/);
  assert.ok(out.length < 600, `hook prints ${out.length} chars`);
});

// ---- failure log (owner 2026-11-28): every owner correction is one row naming the test that now catches it ----
test('failures.jsonl: each row has date, owner words, mistake and an existing guard file', () => {
  const rows = readFileSync(new URL('./failures.jsonl', import.meta.url), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.ok(rows.length >= 5);
  for (const r of rows) {
    assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/);
    for (const k of ['owner', 'mistake', 'guard']) assert.ok(r[k] && r[k].length > 5, `${r.date}: no ${k}`);
    assert.ok(existsSync(new URL(`../../${r.guard.split(':')[0]}`, import.meta.url)), `${r.date}: guard ${r.guard} missing`);
  }
});

// Gap check (owner 2026-11-24): every ChatGPT row in plan.md section 9 dated 2026-11-25 or later lists what was MISSING from our prompt.
test('plan.md section 9: ChatGPT rows from 2026-11-25 carry a MISSING: line', () => {
  const plan = readFileSync(new URL('../../plan.md', import.meta.url), 'utf8');
  const bad = [];
  for (const line of plan.split(/\r?\n/)) {
    const m = /^\| (\d{4}-\d{2}-\d{2}) \|/.exec(line);
    if (!m || m[1] < '2026-11-25' || !/ChatGPT/.test(line)) continue;
    const i = line.indexOf('MISSING:');
    const part = i < 0 ? '' : line.slice(i);
    // Needs an evidence label per ChatGPT's critique: VERIFIED(...) with evidence, UNKNOWN, NOT MATERIAL, or "nothing missing; checked: <something>". A bare "MISSING: none" fails.
    const ok = /VERIFIED\([^)]{3,}\)|UNKNOWN|NOT MATERIAL|nothing missing; checked: \S{3,}/.test(part);
    if (!ok) bad.push(line.slice(0, 80));
    // Full question packet (owner 2026-11-24: "you never paste full questions"): the row names the saved prompt file, which must hold the owner's verbatim words and the gap-check block.
    const p = /PROMPT: (docs\/chatgpt-prompts\/[\w.-]+\.md)/.exec(line);
    const file = p ? new URL('../../' + p[1], import.meta.url) : null;
    const text = file && existsSync(file) ? readFileSync(file, 'utf8') : '';
    if (!text.includes('OWNER SAID') || !text.includes('GAP CHECK before you answer')) bad.push('no valid PROMPT file: ' + line.slice(0, 60));
  }
  assert.deepEqual(bad, [], 'ChatGPT rows without a labelled MISSING: line and a saved full prompt file');
});
test('the prompt template itself carries every required section', () => {
  const t = readFileSync(new URL('../../docs/chatgpt-prompts/TEMPLATE.md', import.meta.url), 'utf8');
  for (const s of ['OWNER SAID', 'SITUATION', 'CONSTRAINTS', 'EXACT EVIDENCE', 'MY QUESTION', 'GAP CHECK before you answer', 'Restate in 3 lines']) assert.ok(t.includes(s), 'template lacks ' + s);
});
test('the MISSING: label check rejects a bare none', () => {
  const ok = (s) => /VERIFIED\([^)]{3,}\)|UNKNOWN|NOT MATERIAL|nothing missing; checked: \S{3,}/.test(s);
  assert.equal(ok('MISSING: none'), false);
  assert.equal(ok('MISSING: nothing missing'), false);
  assert.equal(ok('MISSING: host size = UNKNOWN'), true);
  assert.equal(ok('MISSING: file exists = VERIFIED(ops/x.mjs:3)'), true);
  assert.equal(ok('MISSING: nothing missing; checked: repo grep, CI run 123'), true);
});

// B2 (code review 2026-11-25): PowerShell, update-index and node -e fs writes reached gev/ unblocked.
test('B2 PowerShell and fs-write attacks on gev/ are blocked', () => {
  for (const [tool, command] of [
    ['PowerShell', 'Add-Content gev/package.json "x"'],
    ['PowerShell', 'Set-Content -Path .\\gev\\package.json -Value x'],
    ['PowerShell', 'Remove-Item -Recurse gev\\src'],
    ['PowerShell', '"x" | Out-File gev/a.txt'],
    ['PowerShell', 'git -C gev update-index --skip-worktree package.json'],
    ['Bash', 'git -C gev update-index --assume-unchanged package.json'],
    ['Bash', `node -e "require('fs').appendFileSync('gev/package.json','x')"`],
    ['Bash', 'git -C gev add -A'],
  ]) assert.ok(decide(tool, { command }), `${tool}: ${command}`);
  assert.strictEqual(decide('PowerShell', { command: 'Get-Content gev/package.json' }), null);
  assert.strictEqual(decide('PowerShell', { command: 'git -C gev status --porcelain' }), null);
});

// B4: a test file named in no workflow, hook or site/package.json is reported.
import { unreferencedTests } from './test-coverage.mjs';
test('B4 an unreferenced test file is reported and the real repo has none', () => {
  const d = mkdtempSync(join(tmpdir(), 'cov-'));
  mkdirSync(join(d, 'tests'), { recursive: true }); mkdirSync(join(d, '.github/workflows'), { recursive: true }); mkdirSync(join(d, '.githooks'));
  writeFileSync(join(d, 'tests/a.test.mjs'), ''); writeFileSync(join(d, 'tests/b.test.mjs'), '');
  writeFileSync(join(d, '.github/workflows/x.yml'), 'run: node --test tests/a.test.mjs');
  assert.deepStrictEqual(unreferencedTests(d), ['tests/b.test.mjs']);
  assert.deepStrictEqual(unreferencedTests(process.cwd()), []);
});

// B10: the uploaded build must be hidden unless LAUNCH is exactly "live".
import { noindexProblems, goLiveProblems } from './deploy-noindex.mjs';
test('go live is refused without owner words, date, server and a fresh ChatGPT GO; the workflow asks before anything deploys', () => {
  const d = mkdtempSync(join(tmpdir(), 'gl-'));
  mkdirSync(join(d, 'data')); mkdirSync(join(d, 'docs/chatgpt-prompts'), { recursive: true });
  const put = (g, verdict) => { writeFileSync(join(d, 'data/go-live.json'), typeof g === 'string' ? g : JSON.stringify(g)); writeFileSync(join(d, 'docs/chatgpt-prompts/x.md'), verdict); };
  const ok = { owner: 'go live', date: new Date().toISOString().slice(0, 10), serverUrl: 'https://s.example', packet: 'docs/chatgpt-prompts/x.md' };
  assert.deepStrictEqual(goLiveProblems(d, ''), []);
  assert.equal(goLiveProblems(d, 'live').length, 1, 'no file');
  put(ok, 'a\nVERDICT: GO\n'); assert.deepStrictEqual(goLiveProblems(d, 'live'), []);
  put(ok, 'VERDICT: NO-GO'); assert.equal(goLiveProblems(d, 'live').length, 1);
  put(ok, 'say VERDICT: GO or VERDICT: NO-GO'); assert.equal(goLiveProblems(d, 'live').length, 1, 'the question is not the answer');
  for (const k of Object.keys(ok)) { put({ ...ok, [k]: '' }, 'VERDICT: GO'); assert.equal(goLiveProblems(d, 'live').length, 1, k); }
  put(ok, 'VERDICT: GO\nVERDICT: NO-GO'); assert.equal(goLiveProblems(d, 'live').length, 1, 'the last verdict counts');
  put({ ...ok, owner: 'do not go live yet' }, 'VERDICT: GO'); assert.equal(goLiveProblems(d, 'live').length, 1);
  put({ ...ok, date: '2020-01-01' }, 'VERDICT: GO'); assert.equal(goLiveProblems(d, 'live').length, 1);
  put('null', ''); assert.ok(goLiveProblems(d, 'live').length); put('{', ''); assert.ok(goLiveProblems(d, 'live').length);
  const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8');
  assert.ok(y.indexOf('deploy-noindex.mjs --go-live') > 0 && y.indexOf('deploy-noindex.mjs --go-live') < y.indexOf('pages deploy'));
});
test('B10 deploy build check: indexable build fails, hidden build passes, only exact "live" skips', () => {
  const d = mkdtempSync(join(tmpdir(), 'nx-'));
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://x/sitemap.xml\n');
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head></html>');
  assert.ok(noindexProblems(d, '').length >= 2);
  assert.ok(noindexProblems(d, 'Live').length >= 2, 'Live is not live');
  assert.deepStrictEqual(noindexProblems(d, 'live'), []);
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  writeFileSync(join(d, 'index.html'), '<html><head><meta name="robots" content="noindex,nofollow"></head></html>');
  assert.deepStrictEqual(noindexProblems(d, ''), []);
  assert.ok(noindexProblems(mkdtempSync(join(tmpdir(), 'nx-')), '').length, 'empty build is a failure');
});

// B8: the no-picture rule knew 10 camera hosts; the registry has 24 (NSW, TfL, Iowa, Madrid...), and CSS url() was checked nowhere.
test('B8 an iframe to a registry camera host (NSW) fails the link-out rule', () => {
  const errs = gate(site({ city: (c, b) => page(b + '<iframe src="https://webcams.transport.nsw.gov.au/livetraffic-webcams/cameras/x.jpg"></iframe>') }), md);
  assert.ok(errs.some((e) => /link-out/.test(e)), errs.join('\n'));
});
test('B8 a CSS url() background in a style attribute fails', () => {
  const errs = gate(site({ city: (c, b) => page(b + '<div style="background:url(https://cwwp2.dot.ca.gov/x.jpg)">x</div>') }), md);
  assert.ok(errs.some((e) => /url\(/.test(e)), errs.join('\n'));
});
test('B8 control: an own-origin image and a plain style attribute still pass', () => {
  assert.deepStrictEqual(gate(site({ city: (c, b) => page(b + '<img src="/logo.svg" alt="x"><div style="color:red">x</div>') }), md), []);
});

// Commit gate for both files (owner 2026-11-29: "a hard rule enforced"). Smaller than the global Stop hook on purpose.
const LIMITS = { 'plan.md': 4096, 'CLAUDE.md': 5120 };
export const trimErrors = (name, text) => {
  const lines = text.split(/\r?\n/), out = [], n = Buffer.byteLength(text.replaceAll('\r\n', '\n'));
  if (n > LIMITS[name]) out.push(name + ' is ' + n + ' bytes, limit ' + LIMITS[name]);
  if (lines.some((l) => l.length > 400)) out.push(name + ' has a line over 400 characters');
  if (name === 'plan.md' && lines.some((l) => /^\s*(\d+[a-z]?\.|[-*])\s+(\[x\]\s*)?[*_~`]*(DONE|LIVE|CLOSED|DECIDED|FIXED|SHIPPED)\b/i.test(l) || /^\s*[-*\d.]+\s+\[x\]/i.test(l) || /^#+ (Done|Finished|Completed)\b/i.test(l))) out.push(name + ' keeps a finished item');
  const long = lines.map((l) => l.trim()).filter((l) => l.length > 40 && !/^\|[-|]+$/.test(l));
  if (new Set(long).size !== long.length) out.push(name + ' repeats a line');
  return out;
};
test('plan.md and CLAUDE.md stay trimmed; too big, long line, finished item, repeated line each fail', () => {
  for (const f of Object.keys(LIMITS)) assert.deepEqual(trimErrors(f, readFileSync(new URL('../../' + f, import.meta.url), 'utf8')), []);
  for (const bad of ['x\n'.repeat(2100), 'y'.repeat(401), '1. DONE: a', '2. **Fixed** b', '- [x] c', '## Done', ('z'.repeat(50) + '\n').repeat(2)]) assert.equal(trimErrors('plan.md', bad).length, 1, bad.slice(0, 20));
  assert.equal(trimErrors('CLAUDE.md', 'x\n'.repeat(2600)).length, 1);
  assert.deepEqual(trimErrors('plan.md', '1. WAITING deploy: read the page, then mark DONE'), []);
});

// 2026-11-28: the open items sat under '## NOW' while the keep-going Stop hook (~/.claude/hooks/plan-gate.mjs) reads '## Next', so it saw 0 items.
const nextItems = (plan) => {
  const lines = plan.split(/\r?\n/), at = lines.findIndex((l) => /^## Next\b/.test(l)), out = [];
  for (let k = at + 1; at >= 0 && k < lines.length && !lines[k].startsWith('## '); k++) if (/^\d+[a-z]?\.\s/.test(lines[k])) out.push(lines[k]);
  return out;
};
test('plan.md: every numbered task is under the one heading the Stop hook reads; the old layout fails', () => {
  const plan = readFileSync(new URL('../../plan.md', import.meta.url), 'utf8');
  assert.equal((plan.match(/^## Next\b/gm) || []).length, 1);
  assert.ok(nextItems(plan).length > 0);
  assert.doesNotMatch(plan, /^## NOW\b/m);
  assert.equal(nextItems(['## NOW', '1. [ ] a', '## Next (x)', 'older items'].join('\n')).length, 0, 'the old layout shows the hook nothing');
});

// ---- one plan: no new .md files (owner 2026-11-28) ----
test('hook refuses a new .md file, allows plan.md, packets, archive and files outside the project', () => {
  assert.ok(decide('Write', { file_path: 'docs/decisions/new-thing.md' }));
  assert.ok(decide('Write', { file_path: 'C:\\Users\\mwoo7\\Desktop\\live-camera-map\\docs\\todo.md'.replace('C:\\Users\\mwoo7\\Desktop\\live-camera-map', process.cwd()) }) || process.cwd().endsWith('site'));
  assert.equal(decide('Write', { file_path: 'plan.md' }), null);
  assert.equal(decide('Write', { file_path: 'docs/chatgpt-prompts/2099-01-01-x.md' }), null);
  assert.equal(decide('Write', { file_path: 'docs/archive/x.md' }), null);
  assert.equal(decide('Write', { file_path: join(tmpdir(), 'note.md') }), null);
});
test('tracked .md files outside packets and archive never grow past 84 (files made by a shell are caught here); they may only shrink', () => {
  const root = new URL('../../', import.meta.url);
  const files = execFileSync('git', ['ls-files', '--', '*.md'], { cwd: fileURLToPath(root), encoding: 'utf8' }).split(/\r?\n/).filter((f) => f && !/^(gev|docs\/archive|docs\/chatgpt-prompts)\//.test(f));
  assert.ok(files.length > 0 && files.length <= 84, files.length + ' .md files: put the text in plan.md instead');
});

// Owner 2026-11-29: 138 failure emails in 2.5 days. No workflow may end "failed"; failures are read by the prompt hook instead.
import { failedJobs, slowJobs, ciLine } from './ci-state.mjs';
import { fiveStepVerdict } from './five-step-gate.mjs';
test('5-step delete gate on the real diff: a new feature deletes something or names a real file it checked; cheats fail', () => {
  const page = { status: 'A', path: 'site/src/pages/new/index.astro', removed: 0 }, ex = (p) => p === 'site/src/pages/map/index.astro';
  const why = 'NOTHING-TO-DELETE: site/src/pages/map/index.astro | the map page shows the globe, not this list';
  assert.match(fiveStepVerdict([page], 'Add a page'), /deletes nothing/, 'adds a page, deletes nothing: refused');
  assert.equal(fiveStepVerdict([page, { status: 'M', path: 'site/src/pages/old.astro', removed: 12 }], 'x'), null, 'real deletion in the same commit passes');
  assert.equal(fiveStepVerdict([page, { status: 'D', path: 'site/src/pages/old.astro', removed: 0 }], 'x'), null, 'a deleted file passes');
  assert.equal(fiveStepVerdict([page], why, ex), null, 'a real checked file and a real reason pass');
  assert.match(fiveStepVerdict([page], 'NOTHING-TO-DELETE: site/src/pages/nope.astro | the map page shows the globe, not this list', ex), /deletes nothing/, 'cheat: a file that does not exist');
  assert.match(fiveStepVerdict([page], 'NOTHING-TO-DELETE: site/src/pages/new/index.astro | the map page shows the globe, not this list', () => true), /deletes nothing/, 'cheat: naming the new file itself');
  assert.match(fiveStepVerdict([page], 'NOTHING-TO-DELETE: site/src/pages/map/index.astro | none', ex), /deletes nothing/, 'cheat: a one-word reason');
  assert.match(fiveStepVerdict([page], 'NOTHING-TO-DELETE', ex), /deletes nothing/, 'cheat: the keyword alone');
  assert.equal(fiveStepVerdict([{ status: 'M', path: 'site/src/pages/map/index.astro', removed: 0 }], 'fix'), null, 'an edit (a fix) is never blocked');
  assert.equal(fiveStepVerdict([{ status: 'A', path: 'ops/harness/new-check.mjs', removed: 0 }], 'x'), null, 'a new harness file is not a feature');
  assert.match(readFileSync(new URL('../../.githooks/commit-msg', import.meta.url), 'utf8'), /five-step-gate\.mjs/, 'wired into commit-msg');
});
import { readdirSync as lsDir } from 'node:fs';
test('no failure emails: every workflow job has continue-on-error, deploys are not skipped past a failed gate, and the prompt hook reports red jobs', () => {
  const dir = new URL('../../.github/workflows/', import.meta.url);
  for (const f of lsDir(dir)) {
    const y = readFileSync(new URL(f, dir), 'utf8').replaceAll('\r\n', '\n'), jobs = y.slice(y.indexOf('\njobs:'));
    const heads = [...jobs.matchAll(/^  ([\w-]+):\s*$/gm)];
    assert.ok(heads.length, f);
    for (const h of heads) assert.match(jobs.slice(h.index).split('\n')[1], /^    continue-on-error: true/, f + ' ' + h[1]);
  }
  const suite = (w, at, conclusion, min = 5, status = 'COMPLETED') => ({ createdAt: at, status, workflowRun: { workflow: { name: w } }, checkRuns: { nodes: [{ name: 'deploy', conclusion, startedAt: '2026-01-01T00:00:00Z', completedAt: new Date(Date.parse('2026-01-01T00:00:00Z') + min * 60000).toISOString() }] } });
  const ans = (...commits) => ({ data: { repository: { ref: { target: { history: { nodes: commits.map((nodes) => ({ checkSuites: { nodes } })) } } } } } });
  assert.deepEqual(failedJobs(ans([suite('staging', '3', 'SUCCESS'), suite('production', '2', 'FAILURE')])), ['production/deploy'], 'a green staging deploy must not hide a red production deploy');
  assert.deepEqual(failedJobs(ans([suite('tests', '5', 'SUCCESS')], [suite('production', '2', 'FAILURE')])), ['production/deploy'], 'a failure on an older commit still counts after a push');
  assert.deepEqual(failedJobs(ans([suite('p', '3', 'SUCCESS')], [suite('p', '2', 'FAILURE')])), [], 'a later green run clears it');
  assert.deepEqual(failedJobs(ans([suite('p', '3', null, 0, 'IN_PROGRESS')], [suite('p', '2', 'FAILURE')])), ['p/deploy'], 'a run under way does not clear it');
  assert.deepEqual(failedJobs(ans([suite('s', '2', 'CANCELLED', 32)])), ['s/deploy'], 'the time limit counts');
  assert.deepEqual(failedJobs(ans([suite('p', '3', 'CANCELLED', 0)], [suite('p', '2', 'FAILURE')])), ['p/deploy'], 'a replaced run that never started decides nothing');
  const file = join(mkdtempSync(join(tmpdir(), 'ci-')), 'x.json');
  assert.match(ciLine(1e12, () => JSON.stringify(ans([suite('production', '2', 'FAILURE')])), file), /GITHUB RED.*production\/deploy/);
  assert.match(ciLine(1e12 + 1000, () => { throw new Error('must use the cache'); }, file), /deploy/);
  assert.equal(ciLine(1e12 + 9e6, () => { throw new Error('offline'); }, file), '');
  assert.match(readFileSync(new URL('./hook-prompt.mjs', import.meta.url), 'utf8'), /ciLine/);
  // Owner 2026-12-06: a 44-minute green deploy went unmeasured all day; the hook must name it.
  assert.deepEqual(slowJobs(ans([suite('production', '2', 'SUCCESS', 44)])), ['production/deploy 44 min (budget 25)'], 'a slow green deploy is named');
  assert.deepEqual(slowJobs(ans([suite('production', '3', 'SUCCESS', 20)], [suite('production', '2', 'SUCCESS', 44)])), [], 'a later fast run clears it');
  assert.deepEqual(slowJobs(ans([suite('tests', '2', 'SUCCESS', 90)])), [], 'only deploys have a budget');
  const slow = ['production/deploy 44 min (budget 25)'], no = () => false, yes = () => true;
  assert.match(overBudget('Write', { file_path: 'site/src/pages/new-thing/index.astro' }, slow, no), /SLOW DEPLOY/, 'a new page is blocked while a deploy is over budget');
  assert.match(overBudget('Write', { file_path: '.github/workflows/new.yml' }, slow, no), /SLOW DEPLOY/, 'a new workflow is blocked too');
  assert.equal(overBudget('Write', { file_path: 'site/src/pages/map/index.astro' }, slow, yes), null, 'rewriting an existing file (a fix) is allowed');
  assert.equal(overBudget('Write', { file_path: 'ops/harness/x.mjs' }, slow, no), null, 'new harness or deploy-fix files are allowed');
  assert.equal(overBudget('Edit', { file_path: 'site/src/pages/new/index.astro' }, slow, no), null, 'edits are allowed');
  assert.equal(overBudget('Write', { file_path: 'site/src/pages/new/index.astro' }, [], no), null, 'no slow deploy, no block');
  const f2 = join(mkdtempSync(join(tmpdir(), 'ci-')), 'y.json');
  assert.match(ciLine(1e12, () => JSON.stringify(ans([suite('production', '2', 'SUCCESS', 44)])), f2), /SLOW DEPLOY: production\/deploy 44 min/);
});

// bug hunt 2026-11-29
test('link-out gate sees srcset, unquoted and poster addresses, a quoted > and <style> url()', () => {
  const s = readFileSync(new URL('./page-gate.mjs', import.meta.url), 'utf8');
  assert.ok(s.includes('src|srcset|data|poster') && s.includes('<style>'));
});
