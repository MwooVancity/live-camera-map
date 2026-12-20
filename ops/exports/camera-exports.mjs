// The licence gate for the saved camera list: which rows ops/deploy/ga-cameras.mjs may put on the globe.
// A row passes only when eligibility() passes AND its source has a licence label and an attribution.
import { eligibility } from '../importers/lib/eligibility.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';

// A registry source whose own row says 'unverified' may still be enabled by the licence gate under another id (Caltrans: the owner approved the doc row 2026-11-24): only those listed here, and only while that gate row is enabled.
export const GATE_FALLBACK = { caltrans: 'caltrans-cwwp2-dot-ca-gov' };

// Registry source id -> its hand-read licence row (P0-4). A mapped row must pass the gate's metadata rule or its cameras are not exported; a source with no row here is judged by its own licence label as before.
export const PERMISSION_ROW = { 'iem-webcams': 'iem-webcams-mesonet-agron-iastate-edu', caltrans: 'caltrans-cwwp2-dot-ca-gov', digitraffic: 'digitraffic-weathercam', 'quebec-mtmd': 'quebec-cameras', 'toronto-traffic': 'toronto-traffic-cameras', 'calgary-traffic': 'calgary-traffic-cameras', 'hongkong-traffic': 'hongkong-traffic-cameras', 'iceland-vegagerdin': 'iceland-road-cameras', 'austin-traffic': 'austin-traffic-cameras', drivebc: 'drivebc-cameras', 'tfl-jamcams': 'tfl-jamcam-cameras', 'nsw-live-traffic': 'nsw-live-traffic-cameras', 'taiwan-thb': 'taiwan-thb-cameras', 'iowa-dot': 'iowa-dot-cameras', 'a22-brennero': 'a22-brennero-cameras', 'singapore-lta': 'singapore-lta-cameras', 'brla-dotd': 'brla-dotd-cameras', 'madrid-camaras': 'madrid-camaras-cameras' };

// now = the clock for the 180-day licence expiry.
export function buildRows(cams, sources, perms = [], now = new Date(), alsoOpen = new Set()) {
  const src = new Map(sources.map((s) => [s.id, s]));
  for (const [sid, pid] of Object.entries(GATE_FALLBACK)) {
    const s = src.get(sid), p = perms.find((x) => x.id === pid);
    // Go-live review 2026-12-03: an owner approval is not a source licence, so it opens the map (alsoOpen) but never the downloads.
    if (s && (!s.license || s.license === 'unverified') && p && p.enabled === true && p.licence && p.attribution && (alsoOpen.size > 0 || p.commercialStatus !== 'allowed_per_owner')) src.set(sid, { ...s, license: `${p.licence} (licence gate row ${pid}: ${p.commercialStatus})`, attribution: p.attribution });
  }
  const rows = [], skipped = { notEligible: 0, noLicence: 0, noMetadata: 0 };
  const metaClosed = new Set([...src.keys()].filter((sid) => { const p = perms.find((x) => x.id === (PERMISSION_ROW[sid] || sid)); return !alsoOpen.has(sid) && !isEnabled(p, now); })); // no row, expired, restricted, mustNotShip or no metadata permission = closed (A5)
  for (const c of cams) {
    const e = eligibility(c); if (!e.directory_eligible) { skipped.notEligible++; continue; }
    if (metaClosed.has(c.sourceId)) { skipped.noMetadata++; continue; }
    const s = src.get(c.sourceId);
    const licence = s && s.license && s.license !== 'unverified' ? s.license : '';
    if (!licence || (alsoOpen.size === 0 && /^no licen[cs]e/i.test(licence)) || !s.attribution) // "No licence or terms found" is a label, not a licence (downloads only; the map passes alsoOpen and keeps owner-approved link-only sources)
      { skipped.noLicence++; continue; }
    rows.push({ camera_id: c.id, name: c.name, region: c.regionName, city: c.city || '', lat: c.lat, lon: c.lon, source_id: c.sourceId, source_name: s.name, official_url: c.officialUrl, licence, attribution: s.attribution });
  }
  return { rows, skipped };
}
