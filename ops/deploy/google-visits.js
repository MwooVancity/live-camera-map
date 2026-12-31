// Google Analytics 4 (Mike 12-30), on the map and the text pages: one count per page opening, then it is switched off, so Google's own extra
// events (address changes, clicks, forms) never run: the map writes the visitor's position into its address all the time.
(() => {
  const ID = 'G-JHTDLK1698';
  // Only our two public addresses: never localhost, a spare host, an embed, our own robots, or a browser that asks not to be tracked.
  if (!['godsatlas.com', 'live.godsatlas.com'].includes(location.hostname) || window.top !== window || /[?&]embed=1(&|$)/.test(location.search)
    || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  // 12-31: Europe (EEA, UK, Switzerland) never loads Google Analytics, so no visit reaches it unasked; Cloudflare counts those visits. Only a time zone clearly
  // outside Europe goes on: anything else (Europe/, Atlantic/ with Iceland and the Canaries, UTC, none) counts as Europe, and so do the EU's far regions, Cyprus and Ceuta.
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* unsure */ }
  if (!/^(America|Asia|Africa|Australia|Pacific|Indian)\//.test(zone) || /\/(Nicosia|Famagusta|Ceuta|Cayenne|Guadeloupe|Martinique|Marigot|St_Barthelemy|Reunion|Mayotte)$/.test(zone)) return;
  const bare = (address) => address.split(/[?#]/)[0];
  const count = () => {
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    const off = () => { window['ga-disable-' + ID] = true; };
    const ads = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
    // For a European whose clock is set elsewhere: EU (with its outermost regions, which have their own codes), Iceland, Liechtenstein, Norway, UK, Switzerland: no cookie.
    gtag('consent', 'default', { ...ads, analytics_storage: 'denied', region: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE AX GF GP MQ MF RE YT IS LI NO GB CH'.split(' ') });
    gtag('consent', 'default', { ...ads, analytics_storage: 'granted' });
    // 'set', not 'config': Google's script counts by itself before it reads our config line, with the full address (run in a test page 12-30).
    gtag('set', { send_page_view: false, page_location: bare(location.href), page_referrer: bare(document.referrer), allow_google_signals: false, allow_ad_personalization_signals: false });
    gtag('js', new Date());
    gtag('config', ID);
    gtag('event', 'page_view', { send_to: ID, event_callback: off });
    const script = document.createElement('script');
    script.async = true;
    script.onload = () => setTimeout(off, 10000); // if Google never calls back
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(script);
  };
  // On the map: not before the first globe is on screen (or 30 s, if it never comes).
  let waited = 0;
  const wait = () => {
    const loading = document.getElementById('loading-screen');
    if (loading && !loading.classList.contains('hidden') && ++waited <= 30) setTimeout(wait, 1000); else count();
  };
  if (document.readyState === 'complete') wait(); else addEventListener('load', wait);
})();
