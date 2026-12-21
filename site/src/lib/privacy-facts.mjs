// The outside hosts a visitor's BROWSER contacts when the /map/ page embeds the map engine (GEV, a separate host).
// One list, used by the privacy page and pinned by site/tests/privacy.test.mjs against the engine's own files (when gev/ is present).
// Measured 2026-12-20: 27 layers opened on live.godsatlas.com in a real browser; trains, buses, weather, flights, ships, news and cameras go through our server, and no service worker is installed.
// Evidence: fonts: gev/index.html lines 22-29; osm: gev/src/maps/globeEngine.js:28; esri: gev/src/maps/globeEngine.js:26 and a real-browser measurement (plan item 25: 35 requests per load even with our OSM share hash); terrain: gev/src/maps/keylessTerrain.js:9 and plan item 25.
export const MAP_BROWSER_HOSTS = [
  { host: 'fonts.googleapis.com', what: 'fonts and icons for the map engine\'s own screen (loaded on every map load)', file: 'index.html' },
  { host: 'fonts.gstatic.com', what: 'the font files themselves', file: 'index.html' },
  { host: 'tile.openstreetmap.org', what: 'OpenStreetMap map pictures, if you pick that map style', file: 'src/render/cesium/mapImagery.js' },
  { host: 'terrain.reearth.land', what: 'terrain height data', file: 'src/maps/keylessTerrain.js' },
  { host: 'services.arcgisonline.com', what: 'Esri satellite pictures (measured on a normal map load and offered as a map style the visitor can pick)', file: 'src/render/cesium/mapImagery.js' },
];
// Hosts the engine contacts only when a visitor turns the layer on, each named on /privacy/. permId = the enabled row in data/source-permissions.json.
export const MAP_LAYER_HOSTS = [
  { host: 'photon.komoot.io', what: 'place search in the map: the words a visitor types into the map search box are sent to Photon (komoot), only while searching', permId: 'photon-komoot' },
  { host: 'www.youtube-nocookie.com', what: 'NASA ISS live video players, loaded only when a visitor presses Play (YouTube privacy-enhanced embed)', permId: 'nasa-iss-live-streams-on-youtube-youtube-nocookie-com-embed-robouhfpuru-m3hklzjv' },
  { host: 'www.youtube.com', what: 'the YouTube player script for those NASA live videos, loaded with the player', permId: 'nasa-iss-live-streams-on-youtube-youtube-nocookie-com-embed-robouhfpuru-m3hklzjv' },
  { host: 'earthquake.usgs.gov', what: 'the Earthquakes layer (US Geological Survey)', permId: 'usgs' },
  { host: 'api.weather.gov', what: 'the US weather alerts dataset (National Weather Service)', permId: 'nws-alerts' },
  { host: 'eonet.gsfc.nasa.gov', what: 'the open natural events dataset (NASA EONET)', permId: 'nasa-eonet-open-natural-events-nasa-eonet-events-eonet-gsfc-nasa-gov' },
  { host: 'www.gdacs.org', what: 'the disaster alerts dataset (GDACS)', permId: 'disaster-alerts-gdacs-gdacs-disaster-alerts-www-gdacs-org' },
  ...['api.kartaview.org', 'cdn.kartaview.org', '*.openstreetcam.org'].map((host) => ({ host, what: 'KartaView street-level photos (Street Level layer)', permId: 'kartaview-api-kartaview-org-coverage-tiles-and-photo-api-cdn-kartaview-org-image' })),
  ...['api.panoramax.xyz', 'panoramax.openstreetmap.fr', 'panoramax.ign.fr'].map((host) => ({ host, what: 'Panoramax street-level photos (Street Level layer)', permId: 'panoramax-api-panoramax-xyz-meta-catalogue-vector-tiles-and-stac-search-pictures' })),
  ...['tiles.mapillary.com', 'graph.mapillary.com', '*.xx.fbcdn.net'].map((host) => ({ host, what: 'Mapillary street-level photos (Street Level layer)', permId: 'mapillary-vector-tiles-graph-api-mapillaryjs' })),
  // owner 12-21, non-commercial sources (only while the site has no ads or revenue)
  { host: 'api.gbif.org', what: 'the biodiversity records layer (GBIF)', permId: 'biodiversity-records-gbif-gbif-occurrence-density-api-gbif-org' },
  { host: 'inaturalist-open-data.s3.amazonaws.com', what: 'wildlife sighting photos (iNaturalist)', permId: 'inaturalist-api-api-inaturalist-org-v2-observations-v1-grid-z-x-y-grid-json' },
  ...['platform.twitter.com', 'connect.facebook.net', 'www.facebook.com', 'i.ytimg.com'].map((host) => ({ host, what: 'a witness post embedded in the Bhote Koshi flood layer, loaded when you open it', permId: 'bhote-koshi-event-pack-vantor-imagery-crops-geopera-river-centerline' })),
  { host: 'tiles.openfreemap.org', what: 'map shapes and place outlines, such as the Military bases layer (OpenFreeMap)', permId: 'openfreemap-openmaptiles' },
  { host: 'api.planespotters.net', what: 'one photo of an aircraft you select (Planespotters.net)', permId: 'planespotters-net-api-planespotters-net-pub-photos-hex-hex' },
  { host: 'www.wikidata.org', what: 'finding a photo of a ship you select', permId: 'wikimedia-commons-wikidata-vessel-photos' },
  { host: 'commons.wikimedia.org', what: 'the photo of that ship (Wikimedia Commons)', permId: 'wikimedia-commons-wikidata-vessel-photos' },
  ...['upload.wikimedia.org', 'thumb.wikimedia.org'].map((host) => ({ host, what: 'the picture file of that ship', permId: 'wikimedia-commons-wikidata-vessel-photos' })),
  { host: '*.plnspttrs.net', what: 'the picture file of that aircraft', permId: 'planespotters-net-api-planespotters-net-pub-photos-hex-hex' },
  { host: 'tiles.dontgetflocked.com', what: 'the plate-reader camera layer (OpenStreetMap data)', permId: 'openstreetmap' },
  { host: 'tiles.openseamap.org', what: 'the Sea Marks layer (OpenSeaMap)', permId: 'openseamap-tiles-openseamap-org' },
  ...['earth-search.aws.element84.com', 'sentinel-cogs.s3.us-west-2.amazonaws.com'].map((host) => ({ host, what: 'the Recent Imagery layer (Sentinel-2)', permId: 'element84-earth-search-sentinel-2-l2a-cogs' })),
  { host: 'www.opensnowmap.org', what: 'the Ski Pistes layer (OpenSnowMap)', permId: 'opensnowmap-www-opensnowmap-org' },
  ...['gibs-a', 'gibs-b', 'gibs-c', 'wvs', 'cmr'].map((h) => ({ host: `${h}.earthdata.nasa.gov`, what: 'the Recent Imagery layer (NASA)', permId: 'nasa-gibs-wmts-tiles-worldview-snapshots-and-nasa-cmr-granule-catalog' })),
];

