// Every layer must be drawn by the real 3D engine (owner 2026-12-11: "B like GEV", "I want you to prompt yourself").
// Tested by tests/registry/layer-looks.test.mjs. No hand-made dot globe counts as done.

// data job -> engine layer id (gev/src/data/layerState.js) that already draws this data on our hosted engine
export const ENGINE = {
  quakes: 'earthquakes', heat: 'local-firms', fires: 'fire-perimeters', wind: 'wind', cyclones: 'weather-cyclones',
  stations: 'satellites', launches: 'rocket-launches', radio: 'radio', news: 'news', flights: 'flights', cityplanes: 'flights',
  airspace: 'drone-airspace', dams: 'local-dams', datacenters: 'local-datacenters', wrecks: 'shipwrecks', bikes: 'bikeshare',
  trains: 'rail', trainsus: 'rail', transitus: 'transit',
};

// Not drawn by the engine yet. The engine's own way to add one is a Data Library entry
// (gev/src/library/entries/<id>.json + one import line + a ledger token), which needs the owner to allow additive gev
// changes. This number may only go DOWN (test fails if it rises): every new layer must arrive engine-drawn.
export const NOT_IN_ENGINE_MAX = 59;
