// Google Analytics, only after Accept. One file for the text pages and the map (copied there by ops/deploy/rebrand-dist.mjs).
// Before Accept: no request to any Google host and no cookie. The choice stays in this browser's local storage.
// Change it: any [data-ga-choice] link, or ?analytics=ask on the address.
(() => {
  const ID = 'G-JHTDLK1698', KEY = 'ga:consent';
  if (window.top !== window) return; // framed on someone else's page: never ask, never count
  const ask = /[?&]analytics=ask/.test(location.search);
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    // the address is sent without its query or #: a map link carries the place being looked at
    // the previous page's address too: cut to its site, or a map link's place would leak through it
    let from = '';
    try { if (document.referrer) from = new URL(document.referrer).origin + '/'; } catch {}
    // a share link's code is the view itself (latitude and longitude): send only "/share"
    const path = location.pathname.startsWith('/share/') ? '/share' : location.pathname;
    gtag('set', { page_location: location.origin + path, page_referrer: from });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  };
  const forget = () => {
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) continue;
      for (const domain of ['', '; domain=' + location.hostname, '; domain=' + location.hostname.split('.').slice(-2).join('.')]) document.cookie = name + '=; max-age=0; path=/' + domain;
    }
  };
  const choose = (yes) => {
    try { localStorage.setItem(KEY, yes ? 'yes' : 'no'); } catch {}
    document.getElementById('ga-consent')?.remove();
    if (yes) return load();
    window['ga-disable-' + ID] = true;
    forget();
    if (loaded) location.reload();
  };
  const show = () => {
    if (document.getElementById('ga-consent')) return;
    const style = document.createElement('style');
    style.textContent = '#ga-consent{position:fixed;z-index:2100;left:50%;transform:translateX(-50%);bottom:12px;box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px);display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;justify-content:center;padding:6px;border-radius:12px;border:1px solid #fff5;background:#000e;color:#fff;font:13px/17px sans-serif;text-align:center}'
      // on the map: desktop top centre (the search bar and timeline own the bottom); phone between the Close button and the right-hand buttons.
      // While a phone panel is open (the first-visit layer list) the bar waits: sideways there is no free room at all.
      + 'body:has(#gev-omnibar) #ga-consent{top:84px;bottom:auto;max-width:360px}'
      + 'body.mobile-shell:has(#gev-omnibar) #ga-consent{top:calc(env(safe-area-inset-top) + 66px);left:112px;right:60px;transform:none;width:auto;max-width:none}'
      + '@media (max-height:500px){body.mobile-shell:has(#gev-omnibar) #ga-consent{right:88px;font-size:12px}}'
      + 'body.mobile-shell[data-mobile-sheet] #ga-consent,body.cockpit-mode #ga-consent{display:none}'
      + '#ga-consent button{min-height:40px;margin:0;padding:0 12px;border-radius:20px;border:1px solid #fff8;background:#222;color:#fff;font:600 14px/18px sans-serif;cursor:pointer}';
    const bar = document.createElement('div');
    bar.id = 'ga-consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Analytics choice');
    const text = document.createElement('span');
    text.textContent = 'Count your visit with Google Analytics (cookies)?';
    const button = (label, yes) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', () => choose(yes)); return b; };
    bar.append(style, text, button('Accept', true), button('No thanks', false));
    document.body.appendChild(bar);
  };
  const stored = read();
  if (stored === 'yes' && !ask) load();
  const start = () => {
    if (ask || (stored !== 'yes' && stored !== 'no')) show();
    document.addEventListener('click', (e) => { if (e.target.closest?.('[data-ga-choice]')) { e.preventDefault(); show(); } });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
