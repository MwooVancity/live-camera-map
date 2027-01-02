// owner 12-29: "build a button for all the layers maybe". One button: each tap drops the visitor into the next layer where it looks best.
// It only uses doors the engine already has: share links (#v=2...&l=<layer codes>), the search box and the card's own ride button.
(() => {
  if (typeof Cesium === 'undefined') return;
  const link = (lat, lon, alt, layers) => `v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&map=esri-imagery&l=${layers}&sc=0`;
  // [what the visitor is told, link, what to find in the search box and ride, what is said until the ride has really begun]
  const STOPS = [
    ['You are on the Space Station', link(14, 48, 13500000, 's'), () => ({ name: 'ISS (ZARYA)' }), 'Taking you to the Space Station...'],
    ['Fires seen from space today', link(7, 22, 2000000, 'w')], // above 2,500 km the map fades fires into a heat picture nobody can tap (owner 12-30)
    ['You are on a real flight', null, plane, 'Finding a flight...'],
    ['Ships off Singapore', link(1.22, 103.85, 60000, 'a')],
    ['Earthquakes in the last 24 hours', link(15, 160, 13500000, 'e')],
    ['Wind right now', link(38, -38, 9000000, 'k')],
    ['Shipwrecks in the English Channel', link(50.3, -0.5, 420000, '01')],
    ['Street cameras in London', link(51.507, -0.12, 9000, 'c')],
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (find, ms, mine) => { for (let t = 0; t < ms && mine(); t += 200) { const x = find(); if (x) return x; await wait(200); } return null; };
  const shown = (e) => e.getClientRects().length > 0;
  let at = -1, run = 0, riding = false, ours = false, place = '', owed = ''; // place: the stop whose ride is on; owed: its address, still to be written once that ride has ended

  // An airline flight in daylight, low enough to see the ground. Never a private plane: an airline callsign is three letters, then a number. Faster than 90 m/s: a helicopter can have such a callsign too and just hangs there (seen live 12-29, 19 knots).
  async function plane() {
    const { states = [], time } = await (await fetch('/api/flights', { signal: AbortSignal.timeout(8000) })).json();
    const now = Date.now() / 1000, hour = (lon) => (((now / 3600) % 24) + lon / 15 + 24) % 24;
    const ok = states.filter((s) => s[5] != null && s[6] != null && !s[8] && /^[A-Z]{3}\d+[A-Z]?$/.test((s[1] || '').trim()) && s[7] > 900 && s[7] < 4500 && s[9] > 90 && (time || now) - s[4] < 90 && // the shared list can be minutes old: a plane's age is counted from when the list was made
       hour(s[5]) > 8.5 && hour(s[5]) < 15.5);
    const s = ok[Math.floor(Math.random() * ok.length)];
    return s ? { name: s[1].trim(), hash: link(s[6].toFixed(3), s[5].toFixed(3), 60000, 'f') } : null;
  }

  async function ride(name, mine) {
    const box = document.querySelector('#gev-omnibar input');
    if (!box) return false;
    const type = (text) => { box.value = text; box.dispatchEvent(new Event('input', { bubbles: true })); };
    // Our own words must not stay in the search box: its open list hides this button. What the visitor typed is never touched.
    const tidy = () => { if (box.value === name) { type(''); if (mine()) box.blur(); } return false; };
    box.focus(); type(name);
    const row = await until(() => [...document.querySelectorAll('#gev-omnibar [role=option]')].find((e) => shown(e) && ` ${e.innerText.toUpperCase().replace(/\s+/g, ' ')} `.includes(` ${name} `) && !/location_on/.test(e.textContent)), 15000, mine); // a place row carries this icon name in every language: never open a town instead
    if (!row) return tidy();
    row.click(); box.blur();
    const enter = await until(() => [...document.querySelectorAll('[data-entity-cockpit-entry]')].find((e) => shown(e) && !e.disabled), 12000, mine);
    if (!enter) return tidy();
    enter.click();
    if (!await until(() => document.body.classList.contains('cockpit-mode'), 10000, mine)) return false;
    // the station's data panel covers the window on a phone: fold it (the visitor can open it again)
    until(() => document.querySelector('[aria-controls="cockpit-orbital-details"][aria-expanded="true"]'), name.startsWith('ISS') ? 6000 : 0, mine).then((e) => e?.click());
    return true;
  }

  const leaveRide = () => { const inside = document.body.classList.contains('cockpit-mode'); if (inside) document.getElementById('map-view-switch')?.click(); return inside; };
  const say = document.createElement('div'), button = document.createElement('button');
  async function next() {
    const me = ++run, mine = () => me === run;
    at = (at + 1) % STOPS.length;
    if (!at && document.body.classList.contains('cockpit-orbit')) at = 1; // already in a station by himself: on to the fires
    const [words, hash, find, meanwhile] = STOPS[at];
    const back = me === 1 && /[#&]l=[^&]/.test(location.hash) ? ". Your browser's Back button brings your layers back" : ''; // 12-31: a stop shows only its own layer, and the first tap switched off the ones the visitor had on (the l= of the address) without a word
    riding = !!find; say.textContent = meanwhile || words; button.textContent = 'Next \u25B6'; button.setAttribute('aria-label', 'Next');
    const left = leaveRide();
    if (left) owed = place;
    if (left || owed) await wait(600); // a second quick tap finds the ride ended but its address not yet written
    let target = null;
    if (find) { try { target = await find(); } catch { /* no flights just now */ } }
    if (!mine()) return;
    if (owed) history.replaceState(history.state, '', '#' + owed); // inside a ride the engine keeps writing where it flies into the address: Back would open that spot of empty ocean, not the stop
    owed = '';
    if (find && !target) { next(); return; }
    ours = true; location.hash = place = hash || target.hash;
    if (!target) { place = ''; return; }
    await wait(2500);
    const rode = mine() && await ride(target.name, mine);
    if (!mine()) return;
    riding = false;
    say.textContent = rode ? words + back : 'That ride has not loaded yet. Tap Next.';
  }

  function start() {
    for (const e of [button, say]) e.setAttribute('data-world-overlay-occluder', ''); // the engine's own mark for "no map label under this": Next lay on earthquake labels (12-31)
    say.id = 'ga-tour-say'; say.setAttribute('role', 'status');
    button.id = 'ga-tour'; button.type = 'button'; button.setAttribute('aria-label', 'Show me something'); button.textContent = location.hash ? '\u25B6' : '\u25B6 Show me something'; /* a link opened its own place: only the small dot there */ button.addEventListener('click', next);
    const dock = document.createElement('div'); dock.id = 'ga-tour-dock'; dock.dir = 'ltr'; dock.lang = 'en'; dock.append(button, say); document.body.append(dock);
    // a ride can also end by itself (the flight lands): then its words are no longer true
    let inside = false;
    new MutationObserver(() => { const now = document.body.classList.contains('cockpit-mode'); if (inside && !now) { place = ''; if (!riding && STOPS[at]?.[2]) say.textContent = ''; } inside = now; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  // A visitor who touches or types anywhere else has moved on: drop the words, shrink an unused button to its icon (owner 12-30: distracting), and never take over their search or card.
  const letGo = (e) => { if (e.isTrusted && !e.target?.closest?.('#ga-tour-dock')) { if (riding) { run++; riding = false; } say.textContent = ''; if (at < 0 && shown(button)) button.textContent = '\u25B6'; } };
  for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, letGo, true);
  // The browser's Back button brings the last place and its layers back: our words are about another one then, and no ride may start there.
  // Out of the ride first, before the engine reads the address: a ride that ends later stops the camera on its way, and it stayed over empty ocean (12-31).
  addEventListener('popstate', leaveRide, true);
  addEventListener('hashchange', () => { if (!ours) { place = owed = ''; letGo({ isTrusted: true }); } ours = false; });
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
