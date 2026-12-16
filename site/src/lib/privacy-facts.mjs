// The outside hosts a visitor's BROWSER contacts when the /map/ page embeds the map engine (GEV, a separate host).
// One list, used by the privacy page and pinned by site/tests/privacy.test.mjs against the engine's own files (when gev/ is present).
// Evidence: fonts: gev/index.html lines 22-29; osm: gev/src/maps/globeEngine.js:28; esri: gev/src/maps/globeEngine.js:26 and a real-browser measurement (plan item 25: 35 requests per load even with our OSM share hash); terrain: gev/src/maps/keylessTerrain.js:9 and plan item 25.
export const MAP_BROWSER_HOSTS = [
  { host: 'fonts.googleapis.com', what: 'fonts and icons for the map engine\'s own screen (loaded on every map load)', file: 'index.html' },
  { host: 'fonts.gstatic.com', what: 'the font files themselves', file: 'index.html' },
  { host: 'tile.openstreetmap.org', what: 'the OpenStreetMap map pictures the map first draws', file: 'src/render/cesium/mapImagery.js' },
  { host: 'terrain.reearth.land', what: 'terrain height data', file: 'src/maps/keylessTerrain.js' },
  { host: 'services.arcgisonline.com', what: 'Esri satellite pictures (measured on a normal map load and offered as a map style the visitor can pick)', file: 'src/render/cesium/mapImagery.js' },
];
// Hosts the engine contacts only when a visitor turns the layer on. This same list opens them in the static map's content policy
// (ops/deploy/build-static-map.mjs), so a layer cannot be opened without being named on /privacy/. permId = the enabled row in data/source-permissions.json.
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
  { host: 'tiles.openseamap.org', what: 'the Sea Marks layer (OpenSeaMap)', permId: 'openseamap-tiles-openseamap-org' },
  { host: 'www.opensnowmap.org', what: 'the Ski Pistes layer (OpenSnowMap)', permId: 'opensnowmap-www-opensnowmap-org' },
  ...['gibs-a', 'gibs-b', 'gibs-c', 'wvs', 'cmr'].map((h) => ({ host: `${h}.earthdata.nasa.gov`, what: 'the Recent Imagery layer (NASA)', permId: 'nasa-gibs-wmts-tiles-worldview-snapshots-and-nasa-cmr-granule-catalog' })),
  { host: 'nowcoast.noaa.gov', what: 'rain radar, clouds and lightning (NOAA nowCOAST), when that layer is on', permId: 'noaa-nowcoast-observed-weather-nowcoast-noaa-gov-geoserver-observations-weather-', browserServer: true },
  // browserServer: GEV's own request code runs in the visitor's browser and asks the source directly (ops/deploy/map-sw)
  { host: 'gbfs.lyft.com', what: 'bike share stations near the view', permId: 'gbfs-lyft-bcycle-social-bicycles-pbsc', browserServer: true },
  { host: 'gbfs.bluebikes.com', what: 'bike share stations near the view', permId: 'gbfs-lyft-bcycle-social-bicycles-pbsc', browserServer: true },
  { host: 'gbfs.bcycle.com', what: 'bike share stations near the view', permId: 'gbfs-lyft-bcycle-social-bicycles-pbsc', browserServer: true },
  { host: 'gbfs.biketownpdx.com', what: 'bike share stations near the view', permId: 'gbfs-lyft-bcycle-social-bicycles-pbsc', browserServer: true },
  { host: '*.publicbikesystem.net', what: 'bike share stations near the view', permId: 'gbfs-lyft-bcycle-social-bicycles-pbsc', browserServer: true },
  { host: 'gbfs.urbansharing.com', what: 'bike share stations (Norway)', permId: 'oslo-bergen-trondheim-bysykkel-urban-sharing-gbfs-urbansharing-com', browserServer: true },
  { host: 'api.entur.io', what: 'buses, trains and bikes (Norway)', permId: 'kolumbus-farte-bysykkel-entur-mobility-api-entur-io-mobility-v2-gbfs', browserServer: true },
  { host: 'gbfs.nextbike.net', what: 'bike share stations (Barcelona)', permId: 'ambici-nextbike-gbfs-nextbike-net', browserServer: true },
  { host: 'api.cyclocity.fr', what: 'bike share stations (JCDecaux)', permId: 'jcdecaux-cyclocity-api-cyclocity-fr', browserServer: true },
  { host: 'rata.digitraffic.fi', what: 'live buses and trains near the view', permId: 'vr-finland-rata-digitraffic-fi', browserServer: true },
  { host: 'svc.metrotransit.org', what: 'live buses and trains near the view', permId: 'metro-light-rail-svc-metrotransit-org', browserServer: true },
  { host: 'api.data.gov.my', what: 'live buses and trains near the view', permId: 'ktmb-api-data-gov-my', browserServer: true },
  { host: 'gateway.carris.pt', what: 'live buses and trains near the view', permId: 'carris-lisbon-city-gateway-carris-pt', browserServer: true },
  { host: 'api.carrismetropolitana.pt', what: 'live buses and trains near the view', permId: 'carris-metropolitana-api-carrismetropolitana-pt', browserServer: true },
  { host: 'data.filbleu.fr', what: 'live buses and trains near the view', permId: 'tours-fil-bleu-data-filbleu-fr', browserServer: true },
  { host: 'www.mpkrzeszow.pl', what: 'live buses and trains near the view', permId: 'rzesz-w-city-transport-mpkrzeszow-pl', browserServer: true },
  { host: 'api.golemio.cz', what: 'live buses and trains near the view', permId: 'prague-pid-api-golemio-cz', browserServer: true },
  { host: 'api-public.odpt.org', what: 'live buses and trains near the view', permId: 'sendai-city-bus-api-public-odpt-org', browserServer: true },
  { host: 'www.zditm.szczecin.pl', what: 'live buses and trains near the view', permId: 'zditm-szczecin-zditm-szczecin-pl', browserServer: true },
  { host: 'valhalla1.openstreetmap.de', what: 'directions between two points you click (FOSSGIS Valhalla, Germany; engine moved here 12-15); it receives both points', permId: 'valhalla-on-the-fossgis-routing-server-valhalla1-openstreetmap-de', browserServer: true },
  { host: 'routing.openstreetmap.de', what: 'directions between two points you click (FOSSGIS, Germany); it receives both points', permId: 'osrm-on-the-fossgis-routing-servers-routing-openstreetmap-de', browserServer: true },
];

export const OWN_HOST_NOTE = 'godsatlas.com';
