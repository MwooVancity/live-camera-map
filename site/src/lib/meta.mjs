// Search-result lengths, one place (Base.astro): descriptions <= 160. Titles pass through whole.
export const DESC_MAX = 160;
const fit = (s, n) => { if (s.length <= n) return s; const cut = s.slice(0, n - 1); const sp = cut.lastIndexOf(' '); return (sp > n / 2 ? cut.slice(0, sp) : cut).replace(/[\s,;:.|–-]+$/, '') + '…'; };
// ponytail: titles never cut (road titles carry states + counts; Google trims display). Shorten at the page if one matters.
export const fitTitle = (t) => t;
export const fitDesc = (d) => fit(d, DESC_MAX);
