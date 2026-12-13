// Every layer must be drawn by the real 3D engine (owner 2026-12-11: "B like GEV", "I want you to prompt yourself").
// Tested by tests/registry/layer-looks.test.mjs. No hand-made dot globe counts as done.

// data job -> engine layer that draws THE SAME data, and that the site can open in one click (an id in LAYERS, layers.mjs).
// Removed 12-10 after the ChatGPT review (docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md):
//   heat -> local-firms: heat holds counts per satellite, not the fire detections the engine draws.
//   news, bikes: engine routes closed on a public host (news 403 "Proxied requests are not accepted" 12-13; bikes unlicensed operators).
export const ENGINE = {
  quakes: 'earthquakes', wind: 'wind', cyclones: 'weather-cyclones',
  stations: 'satellites', launches: 'rocket-launches', radio: 'radio', flights: 'flights', cityplanes: 'flights',
  airspace: 'drone-airspace', dams: 'local-dams', datacenters: 'local-datacenters', wrecks: 'shipwrecks',
  trains: 'rail', trainsus: 'rail', transitus: 'transit', // 12-13: engine MBTA 381 vehicles vs our 305; engine token j (gev/src/data/layerState.js:778)
  // 12-13 audit: same feeds, answered on live.godsatlas.com (military 200, fire-perimeters 200, acartia 200); engine adds InciWeb, FIRMS, whale filter
  milair: 'military', fires: 'fire-perimeters', whales: 'wildlife-sightings',
};

// HARD rule 12-12 (CLAUDE.md): data job -> the ENGINE's own library entry for the same source (gev/src/library/entries); the globe draws
// the engine's entry, not our ga- copy. gvp counted 12-12: engine 1209 = ours 1209.
export const ENGINE_LIB = { alerts: 'nws-active-alerts', eonet: 'nasa-eonet-events', gvp: 'gvp-holocene-volcanoes' };

// Layers not drawn by the engine. May only go DOWN (the test fails if the count differs): new layers arrive engine-drawn.
// 12-10: was 6, a miscount (it counted wrong mappings and licence-less entries as done). True count after the fix: 18.
export const NOT_IN_ENGINE_MAX = 1;

// Layers over the engine's 20,000-per-file limit (gev/docs/DATA-LIBRARY.md line 108). Each keeps its spread entry for
// the world view and gets a second "all, zoom in" entry: one GeoParquet file the engine reads view-bounded (source.view,
// DATA-LIBRARY.md line 110), so below ZOOM_ALL_ALT_M every item in view draws (owner 12-12, option A).
export const ZOOM_ALL = ['mines', 'parks', 'peaks', 'powerplants', 'viewpoints'];
export const ZOOM_ALL_ALT_M = 50000; // the engine's highest allowed view altitude (manifest.js MAX_VIEW_ALTITUDE_M)
