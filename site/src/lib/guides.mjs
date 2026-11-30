import { NEAR_KM, RADIUS_KM } from './live.mjs';
import { MAX_AGE_MIN } from '../../../ops/importers/lib/conditions.mjs';
import { MAX_CHECK_AGE_H } from '../../../ops/health/lib/age.mjs';
// Guide text. Short, factual, about how THIS site works. Numbers come in through ctx (from the registry), never typed here.
// ctx: { total, districts: ['10',...], failed: [...], dropped: {notInService, dupLocation}, date }
// Agency sentences copied word for word from the linked page. READ is the day they were read; footage.test fails when they are over 180 days old.
export const FOOTAGE_READ = '2026-11-29';
export const FOOTAGE = [
  ['New Jersey', 'NJDOT', 'Yes, 7 days', 'Video images recorded by the cameras are retained for seven (7) calendar days.', 'https://www.nj.gov/transportation/business/videolog/faq.shtm', ['Video request form', 'https://www.nj.gov/transportation/business/videolog/request.shtm']],
  ['Iowa', 'Iowa DOT', 'Yes, 7 days, not every camera', 'Video is recorded and retained at Iowa DOT for seven days.', 'https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests', ['Request page', 'https://iowadot.gov/travel-tools/iowa-511/traffic-camera-video-requests']],
  ['California', 'Caltrans', 'No', 'Caltrans traffic camera video footage and still images are neither retained nor archived.', 'https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm', null],
  ['Connecticut', 'CTDOT', 'No', 'traffic cameras are used for live monitoring of traffic and do not record.', 'https://portal.ct.gov/dot/knowledge-base/articles/faqs/do-any-of-the-ctdot-cameras-record', null],
  ['Georgia', 'GDOT (511GA)', 'No', 'No, our cameras do not record. Any video footage from these cameras is not available.', 'https://511ga.org/about/faq', null],
  ['Missouri', 'MoDOT', 'No', 'The video from these cameras is live, not recorded', 'https://modot.org/closed-circuit-cameras', null],
  ['North Carolina', 'NCDOT', 'No', 'NCDOT traffic cameras do not record. For traffic camera footage NCDOT recommends reaching out to the local municipality.', 'https://www.ncdot.gov/news/public-records/Pages/public-records-request.aspx', null],
  ['Oregon', 'ODOT (TripCheck)', 'No', 'ODOT does not save camera images.', 'https://tripcheck.com/Pages/Frequently-Asked-Questions', null],
  ['Texas', 'TxDOT', 'No', 'TxDOT camera footage is not recorded. Traffic cameras are for real-time monitoring only.', 'https://www.txdot.gov/discover/live-traffic-cameras.html', null],
  ['Washington', 'WSDOT', 'No', 'We do not retain or record video footage of the roadway from our network of intersection and freeway cameras.', 'https://wsdot.wa.gov/about/transportation-data/roadway-data/state-route-imagery-collection', null],
];
export const GUIDE_BODY = {
  'traffic-camera-footage': () => [
    { h: 'The short answer', p: [
      'Most state highway cameras we checked keep nothing, so there is no footage to ask for. Where a state does record, it is kept for days: in New Jersey and Iowa, seven. Ask today, and save your own dashcam video first, because many dashcams record over themselves.',
      `We read the agency's own page for these ${FOOTAGE.length} states on ${FOOTAGE_READ}. A state that is not listed is one whose rule we could not find on its own site, which is not a no.`,
    ], footage: true },
    { h: 'What to have ready where they record', p: [
      'New Jersey says a request must be made within seven days of the event, weekends and holidays included. Before you open a form, write down the road, the direction, the nearest exit or milepost, and the exact time. Use our road or city page to find the name of the camera.',
    ] },
    { h: 'Your state is not in the table', p: [
      'Ask the state transport department\'s public records office in writing, the same day. Words you can use: "Please keep, and send me a copy of, any recorded traffic camera video of [road, direction, nearest exit or milepost] on [date] between [time] and [time]. If no recording exists, please say so and tell me how long recordings are kept." Most departments have a public records page; search the department\'s own site, not a paid service.',
    ] },
    { h: 'Your crash may be on a different camera', p: [
      'A highway camera shows traffic. A camera at a junction can belong to a city, and Connecticut says its traffic signal cameras record nothing either. A red-light or speed camera is a separate enforcement system with its own rules. A plate reader such as a Flock camera is run for the police or a property owner; it is not in our lists and a highway agency cannot give you its pictures.',
      'So also ask the city that owns the signal, the police department that took the report, and any shop or house whose own camera faces the road. They may overwrite in days too.',
    ] },
    { h: 'What we cannot do', p: [
      'We store no pictures. We cannot find a car, a person or a crash for you. This is not legal advice; a lawyer or your insurer can send a formal request to keep evidence.',
    ] },
  ],
  'how-to-read-last-checked-status': (x) => [
    { h: 'Four statuses', p: [
      'Each camera gets one of four statuses from our own checker: reachable, stale, unavailable or unknown.',
      'Reachable means the official link answered with an image (or a video playlist for video feeds) of a plausible size. Stale means it answered, but the last-modified time for the picture is older than 6 hours; when a server gives no last-modified time we cannot tell, and it stays reachable. Unavailable means the link failed, or answered with a web page, an error text or a file that is not a picture. Unknown means this check could not be completed, for example because the source told us to slow down or our run ran out of time, so we do not guess.',
    ] },
    { h: 'Why a 200 answer is not enough', p: [
      'A server can say "OK" and still hand back an error page. We read the content type of the answer, the size and the first bytes of the file type, and treat an HTML or JSON page, a tiny file or a wrong file type as a failure. Some agencies answer with a fixed "unavailable" sign; where we know the size of that sign, a match counts as unavailable. A match by size alone can now and then be wrong. We do not download or keep the pictures.',
    ] },
    { h: '"Last checked" and "last changed" are different', p: [
      'Last checked is when our checker last asked. Last changed is when the picture last looked different, judged only from the ETag, last-modified time or file size compared with our previous run. A quiet road at night can give an identical picture for hours, so an unchanged picture alone is not proof of a dead camera. That is why stale is its own status and not the same as unavailable.',
      `A run has a fixed time and request budget shared fairly between sources, so it checks the cameras that were checked longest ago first and keeps the earlier result for the others. Each camera therefore says how long ago it was last checked (for example "last checked 5 h ago"). If our own last check of a camera is more than ${MAX_CHECK_AGE_H} hours old, its status is shown as unknown, not as the old result.`,
    ] },
    { h: 'Today', p: [
      x.healthAsof
        ? `The checker last ran at ${x.healthAsof.slice(0, 16).replace('T', ' ')} UTC and covers ${x.healthTotal} cameras. The statuses on a city page come from that run only. If the last run is more than 24 hours old when the site is built, the page shows no statuses at all. The camera list itself was imported on ${x.date}.`
        : `The checker has not produced a usable result for this build, so every page says "not checked yet". We would rather say that than show a guess. The camera list itself was imported on ${x.date} and none of its ${x.total} links has been tested by us.`,
    ] },
  ],
  'cameras-along-your-route': () => [
    { h: 'Start from the road, not the city', p: [
      'Type the road into the search box, for example I-5 or SR-520. If we have a page for that road, it lists its cameras in estimated driving order, one list for each direction the agency records. Road pages exist for California, Oregon and Washington. Elsewhere, search for each city on your way instead.',
      'Plan this before you leave. Do not use the page while driving.',
    ] },
    { h: 'Narrow the list', p: [
      'Use the direction filter to keep only your direction. Many agencies do not record one, so also look in the group called "Direction not recorded": a camera there may still face your way. The status filter keeps only links that answered in our last check, when we have one.',
      'The filters are kept in the page address, so you can save or share the narrowed list.',
    ] },
    { h: 'Read the gaps', p: [
      'A road page states the largest distance between two neighbouring cameras. Nothing on our site tells you what is happening inside that gap. Check the closures and alerts above the list too: a camera shows one spot, a closure notice covers a stretch.',
    ] },
  ],
  'cameras-near-you': () => [
    { h: 'Search by name first', p: [
      'Type your city, region or road into the search box. A city page lists every camera we file under that place, with buttons for each road. If the city has no page of its own, its region page still lists every camera we have there.',
    ] },
    { h: 'Use the Cameras near me button', p: [
      'The button on the home page asks your browser for your position only after you press it. The position is used in your browser and is not sent to us. It suggests the nearest areas that hold cameras, at most 300 km away: a city page where there is one, otherwise that spot on the map. The distance is to the middle of the area, not to one camera.',
    ] },
    { h: 'No camera in the list?', p: [
      'It does not prove that no camera exists. We list only sources whose terms we have read and can use, and some agencies publish no open list. The sources page shows which agencies we cover.',
    ] },
  ],
  'camera-black-or-frozen': () => [
    { h: 'What our status can and cannot see', p: [
      'Reachable means the official link answered with a picture. It does not say the picture is recent, clear or pointing at the road. A black picture, a covered lens or a frozen scene can all be reachable.',
      'Stale means the server itself says the picture is more than 6 hours old. Many servers send no such time, and then we cannot tell.',
    ] },
    { h: 'What to check, in order', p: [
      'Look for a time printed on the picture. Reload once after a minute and compare. If the time does not move, treat the picture as old, whatever our status says.',
      'If the picture is black, compare another camera on the same road at the same moment. If that one is fine, the first camera has its own problem. If both are dark, it may simply be night or bad weather there.',
      'If the link is marked unavailable, use the alternative cameras shown beside it when there are any.',
    ] },
    { h: 'What we cannot tell you', p: [
      'We do not know why a given camera stopped: we have no maintenance records from the agencies. Only the agency that owns the camera can say, and the link leads to it.',
    ] },
  ],
  'check-roads-before-you-drive': () => [
    { h: 'Read the notices before the pictures', p: [
      'On a road or city page, the conditions come above the cameras because a notice covers a whole stretch and a camera shows one spot. Read closures, chain controls and weather alerts first, where the page has them. Each block shows its source and its time, and is left out when the data is too old.',
      'A page with no conditions block does not mean the road is clear. It can mean we have no usable feed for that place.',
    ] },
    { h: 'Then look at the cameras that matter', p: [
      'Pick the camera nearest to the notice. On road pages each listed closure, chain control and sign names its nearest cameras. Check the time on the picture before you trust it.',
    ] },
    { h: 'Finish with the agency', p: [
      'Our lists are copied on a schedule, so the agency can know something we do not. For a decision that matters, such as a mountain pass in snow, open the agency page and follow what it says. We never tell you that a road is safe or open.',
    ] },
  ],
  'mountain-pass-snow-cameras': () => [
    { h: 'Official rules first', p: [
      'A camera shows snow. It does not show whether chains are required. Where we have the California feed, chain controls in effect are listed above the cameras on road and city pages, with the level as Caltrans states it. For other states and countries, open the agency page for that pass.',
    ] },
    { h: 'Read a pass camera', p: [
      'Check the time on the picture first: an old picture of a dry road is worse than none. Then look at the wheel tracks and the edges, because a plowed lane can look clear while the shoulders are deep in snow. A white or blurred picture may be fog, snow on the lens or darkness, and it tells you nothing about the surface.',
      'Look at cameras on both sides of the summit. Search for the road and follow the cameras in order; one clear camera in a valley says nothing about the top.',
    ] },
    { h: 'What we do not say', p: [
      'We do not rate a pass as safe, open or free of ice. A picture cannot show thin ice. Conditions change between our copies of the agency data, so read the agency page again just before you leave, and do not use this site while driving.',
    ] },
  ],
  'is-the-road-really-closed': () => [
    { h: 'The notice decides', p: [
      'If an agency lists a closure, treat the road as closed there, even when a camera shows traffic. The camera may stand before the closed part, face another direction or show an old picture. A closure can also cover one lane, one ramp or only some hours, so read the whole notice.',
    ] },
    { h: 'No notice is not proof', p: [
      'A page with no closure listed does not mean the road is open. We may have no usable feed for that road, the feed may have been too old to show, or the agency may not have posted it yet.',
    ] },
    { h: 'How to compare them', p: [
      'On California road pages each listed closure names its nearest cameras. Open one, check the time on the picture and its direction, then compare with the place in the notice. An empty road in the picture can mean a closure, a quiet hour or a frozen image.',
      'When they disagree, use the agency page or its phone line. We copy the notices on a schedule and cannot confirm them.',
    ] },
  ],
  'use-the-3d-globe': () => [
    { h: 'What you see', p: [
      'The map page shows camera positions on a globe built with the open-source God\'s Eye View project. A numbered circle is a group of cameras. Press it to fly closer and split the group; keep going until you see single cameras, then press one to open its card. The card links to the official source and shows no picture from us.',
    ] },
    { h: 'After you press a group', p: [
      'The map may open the card of the camera nearest the middle of the new view. You did not choose that one: close it with the cross, or press the camera you want.',
    ] },
    { h: 'When the lists are better', p: [
      'The globe is a large download, so on a slow connection or an old phone use the search box and the city and road pages instead. They list the same cameras as plain text links and need no globe. A few cameras without a secure link are in the lists only.',
      'Some layers of the original project need a server that we do not run, and they do not load here.',
    ] },
  ],
  'traffic-or-river-camera': () => [
    { h: 'Why both are here', p: [
      'Some agencies publish cameras that watch rivers, drains and dams rather than roads. We list those from Japan and Taiwan because they can show flooding near a road, and we count them apart from traffic cameras in our totals.',
    ] },
    { h: 'How to tell them apart', p: [
      'On our pages, look at the source named on the region page: the Japanese and Taiwanese river services are named as river cameras there. A river camera usually names a river, a bank or a kilometre along the river, not a road number.',
    ] },
    { h: 'How to use a river camera', p: [
      'It shows the water at one spot at the time of the picture. It does not measure the level and it does not say whether a road is flooded. For warnings, use the official flood or weather service of that country.',
    ] },
  ],
  'can-traffic-cameras-identify-you': () => [
    { h: 'It depends on the agency', p: [
      'There is no single answer. These are three agencies whose own pages we read on 2026-11-28. They can change, so check the agency that runs the camera you care about.',
      'Washington State (wsdot.wa.gov, State route imagery collection): says it neither keeps nor records video from its intersection and freeway cameras, so it cannot supply footage of a crash.',
      'Oregon (tripcheck.com, Frequently Asked Questions): says each picture is overwritten by the next and is not archived, partly for privacy. It keeps one last-daylight picture for a while after sunset.',
      'Iowa (iowadot.gov, Request a Traffic Camera Video Recording): records video and keeps it for seven days, and has a form to ask for a copy. Not every camera there records.',
    ] },
    { h: 'A speed camera is a different thing', p: [
      'A public traffic camera shows the road to drivers. A speed camera is built to photograph a vehicle and its plate. Washington runs both: its work zone speed cameras take the plate of a vehicle over the limit (wsdot.wa.gov, Work Zone Speed Camera Program). Speed cameras are not in our lists.',
    ] },
    { h: 'What we do and do not do', p: [
      'We store no pictures and have no recordings, so we cannot help find a car, a person or a crash. If you need footage, ask the agency that owns the camera as soon as you can, because some keep it for days and some never keep it.',
      'We offer no tool to read plates or recognise faces, and we will not add one.',
    ] },
  ],
  'what-link-out-only-means': (x) => [
    { h: 'The short version', p: [
      'Every camera on this site is a link to the official source. We show the name, road, direction and place. We do not show the picture, a thumbnail or the video.',
    ] },
    { h: 'Why', p: [
      'A source decides whether others may show or copy its pictures. For every source we use, those permissions are still marked "unverified" in our records, and we do not assume they are allowed. Until a permission is confirmed by reading the source\'s own terms, we link and nothing more.',
    ] },
    { h: 'What you get', p: [
      `You see ${x.total} camera locations, the roads they cover and when our list was updated, then one click takes you to the owner of the camera. The picture you see there is theirs, at their update speed, under their terms.`,
    ] },
    { h: 'What we do not do', p: [
      'We do not store camera images, we do not proxy them through our servers and we do not embed them. The page code has a test that fails the build if a camera picture address appears in an image tag.',
    ] },
  ],
  'how-caltrans-cameras-work': (x) => [
    { h: 'Who runs them', p: [
      'These cameras belong to Caltrans, the California Department of Transportation. Caltrans publishes a list of its cameras, grouped by its twelve districts, with a name, road, direction, position and an address for the picture or video.',
    ] },
    { h: 'What we took from the list', p: [
      `Our last import loaded districts ${x.districts.join(', ')}.${x.failed.length ? ` Districts ${x.failed.join(', ')} returned a server error, so California is only partly covered and we say so on the region page.` : ''} After cleaning, the Caltrans registry holds ${x.caltransTotal ?? x.total} cameras.`,
      `We left out ${x.dropped.notInService ?? 0} cameras that Caltrans marks as not in service and ${x.dropped.dupLocation ?? 0} entries that repeated another camera's position, road and direction.`,
    ] },
    { h: 'What the "city" means', p: [
      'The city on our pages comes from the "nearby place" field Caltrans fills in for each camera. It is a nearby town, not an official boundary, and some cameras leave it blank. Those cameras count in the region total but in no city total.',
    ] },
    { h: 'What we have not measured', p: [
      'How often each camera refreshes its picture is set by Caltrans and we have not measured it. Licence terms for reuse are not confirmed, which is one more reason we link out.',
    ] },
  ],
  'what-live-road-conditions-mean': () => [
    { h: 'Where the numbers come from', p: [
      'The road blocks on a city page come from public Caltrans feeds, and the weather blocks come from the National Weather Service. Each block names its source, links the feed page and shows the time we fetched it.',
    ] },
    { h: 'Lane closures', p: [
      'Caltrans says its lane closure system reports all approved closures planned for the next 7 days, plus current lane, ramp and road closures from maintenance, construction and special events. We show only closures whose start has passed and whose end has not, so a closure planned for next week is left out.',
    ] },
    { h: 'Chain controls', p: [
      'A chain control row shows the status code Caltrans reports and the description Caltrans attaches to it, word for word. We do not reword it. A city with no chain control near it shows no such list.',
    ] },
    { h: 'Message signs', p: [
      'These are the words on a Caltrans changeable message sign. Caltrans describes the sign feed as updating about once a minute in some districts and every five minutes in others, but a sign can keep the same message for days, so read the time beside each message. We leave out signs that are blank.',
    ] },
    { h: 'Road weather stations', p: [
      'Caltrans runs about 150 weather and visibility sensing units on the highway system, mostly in rural places, mountain passes, central valley fog areas and desert high-wind areas. Most cities have none nearby, and then the block is not shown. Caltrans names each reading by its number in the NTCIP 1204 standard, which gives the units: we show them as degrees, wind speed and distance. Some visibility sensors stop at 2 km, so that reading says "2 km or more".',
    ] },
    { h: 'Forecast and alerts', p: [
      'The forecast and the alerts come from the National Weather Service for the point at the middle of the city, not for each road. An alert block appears only when the Weather Service lists an active alert for that point.',
    ] },
    { h: 'Why a block can be missing', p: [
      `A block is left out when its licence record is not enabled, when nothing is near the city, or when the data is older than its limit when the site is built: ${MAX_AGE_MIN.lcs} minutes for closures, chain controls and signs, ${MAX_AGE_MIN.rwis} minutes for road weather and ${MAX_AGE_MIN['nws-forecast']} minutes for the forecast and alerts. We would rather show nothing than old data presented as current.`,
      'These feeds come with no accuracy guarantee from Caltrans, and the times Caltrans gives for signs and chain controls have no time zone, which we read as Pacific time. For a closure that affects your trip, check the official source before you drive.',
    ] },
  ],
  'how-to-read-a-road-page': () => [
    { h: 'What a road page is', p: [
      'A road page lists every camera on one road, grouped by direction, then the lane closures, chain controls and message signs on that road, each with the cameras closest to it. Each camera name is a link to the official source (Caltrans, ODOT or WSDOT). We do not show the picture.',
    ] },
    { h: 'Why the order is by position, not by milepost', p: [
      'Cameras are listed in driving order: northbound and eastbound run from the start of the road, southbound and westbound run the other way. We work the order out from where each camera is. We draw the straight line of best fit through the cameras of the road and sort each direction by position along it.',
      'We did not sort by the numbers in the Caltrans file. The postmile starts again at zero at every county line, and the milepost is not one scale across districts: on Interstate 5 northbound, a camera in Orange County carries a lower milepost than one in Los Angeles County that is further south. A sort on either number would put cameras in the wrong order.',
      'The cost is that a winding stretch, or a road that doubles back, can come out in a slightly wrong order. Treat the order as a guide and use the distances in the coverage section for the real spacing.',
    ] },
    { h: 'Nearest cameras', p: [
      `Next to each closure, chain control or sign we list up to three cameras of the same road, with the straight-line distance in kilometres. We only list an item when at least one camera of that road is within ${NEAR_KM} km of it; any others are counted at the bottom of the block, not hidden.`,
      'Nearest means closest on the map, not closest by road. A camera 2 km away may be on the other side of a hill or a junction, so check the camera name before you rely on it.',
    ] },
    { h: 'Coverage gaps', p: [
      'The largest gap is the longest straight-line distance between two neighbouring cameras in one direction. A big gap means that stretch has no camera to look at, so a closure there will not have one close by.',
    ] },
  ],
  // x.bc = { total, named, places, dropped, modified, licence } from the BC registry rows and import report.
  'how-drivebc-cameras-work': (x) => [
    { h: 'Who runs them', p: [
      `These cameras belong to the Government of British Columbia and are shown on DriveBC. Our camera list comes from the BC Data Catalogue dataset "DriveBC HighwayCams", published under the ${x.bc.licence}. Our last import held ${x.bc.total} cameras (dataset last modified ${x.bc.modified}).`,
    ] },
    { h: 'What we took from the list', p: [
      'Each camera has an id, a name, a highway, the way the camera looks, a position and the address of its picture. We keep the picture address only as the link you click. We do not fetch, store or show the picture: the licence covers the list, and it does not say whether it covers the pictures.',
      `We left out ${x.bc.dropped.dupLocation ?? 0} entries that repeated another camera's position, road and direction${Object.entries(x.bc.dropped).filter(([k]) => k !== 'dupLocation').map(([k, v]) => `, and ${v} dropped for ${k}`).join('')}.`,
    ] },
    { h: 'What "facing" and "place" mean', p: [
      'DriveBC gives the direction a camera looks, not the direction of traffic, so our pages say "Facing North", never "northbound".',
      `DriveBC has no city field. A place on our pages is the name inside the camera's own name, kept only when DriveBC's caption for that camera also names it as a location (for example "in Elkford" or "south of Campbell River") and the name does not read as a road, junction or numbered location. ${x.bc.named} of the ${x.bc.total} cameras have such a place, in ${x.bc.places} places. A town whose cameras are captioned only by road has no place, so it has no city page here. These are named places, not municipal boundaries.`,
    ] },
    { h: 'Road events', p: [
      `The road events block comes from the DriveBC Open511 feed, under the same licence. It lists events in effect now within ${RADIUS_KM} km of the middle of a place's cameras, each with its road, DriveBC's own text, the start and end time in UTC and the time DriveBC last updated it. The block is left out when the data is older than ${MAX_AGE_MIN['bc-events']} minutes when the site is built, or when nothing is near.`,
      'We show no weather forecast for British Columbia: we have not read the licence of a Canadian weather source, so we use none.',
    ] },
    { h: 'What we have not measured', p: [
      'How often each picture refreshes is set by DriveBC and we have not measured it. On the three picture addresses we checked, the server sent no last-modified time, so our checker can say a picture link answered with a JPEG (reachable) or did not (unavailable), but it cannot call a picture stale. Reachable does not mean the picture is recent.',
    ] },
  ],
  'what-caltrans-chain-controls-mean': () => [
    { h: 'The control levels, in the words of Caltrans', p: [
      'Caltrans publishes a Chain Control Status Chart (cwwp2.dot.ca.gov/documentation/cc/cc-chart.htm). These are its definitions, quoted from that chart.',
      'R-0: "No chain controls are in effect at this time."',
      'R-1: "Chains, traction devices or snow tires are required on the drive axle of all vehicles except four wheel or all wheel drive vehicles."',
      'R-1 MODIFIED: "Trucks and vehicles pulling trailers require chains, traction devices or snow tires on the drive axle of all vehicles except four wheel or all wheel drive vehicles."',
      'R-2: "Chains or traction devices are required on all vehicles except four wheel / all wheel drive vehicles with snow treaded tires on all wheels."',
      'R-3: "Chains or traction devices are required on all vehicles, no exceptions."',
    ] },
    { h: 'What that means before you leave', p: [
      'The levels go up in strictness: R-1 is the lightest and R-3 allows no exceptions. A control can change while you drive, so check the source for your road again before you set off.',
      'Four-wheel and all-wheel drive vehicles are excluded at R-1. At R-2 they are excluded only with snow-treaded tires on all wheels. At R-3 nobody is excluded.',
    ] },
    { h: 'Where this site shows them', p: [
      'On a city or road page that has a chain control nearby, the row shows the status code Caltrans reports and the description Caltrans attaches to it, word for word, with the time we read it. A page with no chain control nearby shows no such row.',
      'The chart lists "W" as "No Restrictions - Watch for snow on pavement". That is a separate code from R-0. These are Caltrans definitions and are not legal advice. For what the law requires on a given road, use the official Caltrans source.',
    ] },
  ],
  'what-caltrans-lane-closures-mean': () => [
    { h: 'What a closure row says', p: [
      'Caltrans publishes lane closures through its Lane Closure System feed. Its field descriptions (cwwp2.dot.ca.gov/documentation/lcs/lcs-field-description.htm) define each value. The type of closure is one of "Lane / Full / One-way / Alternating", described as the "Type of closure being performed". We show the type as Caltrans reports it.',
      'The lanes closed field is described as "Lanes of the roadway to be closed", for example "2, RShoulder" for lane 2 and the right shoulder.',
    ] },
    { h: 'How long a closure lasts', p: [
      'Caltrans groups closure duration as "Standard" (lanes closed and reopened at the same times on each day of the closure period), "Long Term" (closed continuously, 24 hours a day) or "Intermittent" (source: cwwp2.dot.ca.gov/documentation/lcs/lcs-facility-tow-charts.htm).',
      'Closure start and end times are given "in PST or PDT". When a closure has no known end, Caltrans sets the end date to 2999-12-31 at 23:59:00, so a date that far away means "no end announced", not a real date.',
    ] },
    { h: 'What to do with it', p: [
      'A closure row on a city or road page lists up to three cameras of the same road nearby, so you can open the official camera link and look. Closures change during the day. For a trip, check the official Caltrans source again just before you go, and do not use any page while driving.',
    ] },
  ],
  'camera-link-is-dead': (x) => [
    { h: 'First, check what you actually got', p: [
      'A blank page, an error message or a picture that never changes can each mean something different. If the page itself loads but the picture is old, the camera may be offline; if the address fails to load, the source may have moved the file.',
    ] },
    { h: 'Things to try, in order', p: [
      'Reload once. Cameras and their servers drop requests now and then, and a second try often works.',
      'Try another camera on the same road, listed on the same city page. If those work, one camera is down and the source is fine.',
      'Come back later. Cameras are taken out of service for maintenance and for road work.',
    ] },
    { h: 'What we do about it', p: [
      `We drop cameras the source itself marks as out of service (${x.dropped.notInService ?? 0} in our last import). Our own checker marks every link reachable, stale, unavailable or unknown, so you can often see a bad link before you click.`,
      'If the source has removed a camera, it will disappear from our list the next time we re-import its camera list.',
    ] },
  ],
};
