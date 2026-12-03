// One place for the site name and address (CLAUDE.md "Naming"). Moved 2026-11-28 to godseyeview.ca (owner bought it; old domain dropped, no redirects).
export const SITE_NAME = "God's Eye View"; // owner 2026-11-28: keep this name; footer says not the official GEV (godseyeview.ai/brand)
export const CONTACT_EMAIL = 'contact@godseyeview.ca';
// Google Analytics 4 (owner 2026-12-03). The only outside script on our pages; its host is named on /privacy/ and allowed in the tests.
export const GA_ID = 'G-BWG2QY8MM1';
export const GA_HOST = 'www.googletagmanager.com';
export const SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://godseyeview.ca').replace(/\/$/, '');
// Launch switch: PUBLIC_NOINDEX=1 hides EVERY page from search (noindex meta, robots.txt Disallow, empty sitemap).
// The production workflow sets it until the owner sets the repository variable LAUNCH=live.
export const NOINDEX_ALL = process.env.PUBLIC_NOINDEX === '1';
export const MIN_CAMERAS = 3; // pages below this are noindex and not in the sitemap
