// Picture-layer legends from NASA GIBS's own colour maps (audit 12-13: no2 and seaice had no legend; the engine
// draws display.legend, gev/docs/DATA-LIBRARY.md:120 "Take the colours from the provider's own legend or colour map").
// Run: node ops/deploy/gibs-legend.mjs <colormap.xml> <unit> -> five evenly spaced steps, written by hand into GIBS_LEGENDS.
import { readFileSync } from 'node:fs';
export function legendSteps(xml, unit, n = 5) {
  const e = [...xml.matchAll(/<LegendEntry rgb="(\d+),(\d+),(\d+)" tooltip="([^"]*)"/g)].filter((m) => !/No Data|&lt;/.test(m[4]));
  const hex = (m) => '#' + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('');
  return Array.from({ length: n }, (_, i) => e[Math.round((i * (e.length - 1)) / (n - 1))]).map((m) => ({ label: `${m[4].split(/\s*–\s*/)[0].replace(/&gt;\s*/, '')} ${unit}`.trim(), color: hex(m) }));
}
if (process.argv[2]) console.log(JSON.stringify(legendSteps(readFileSync(process.argv[2], 'utf8'), process.argv[3] || '')));
