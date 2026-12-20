// The camera networks the engine's own camera layer shows on our map: name, licence, credit (Sources page and footer).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const sources = JSON.parse(readFileSync(resolve(process.cwd(), '../data/camera-registry/sources.json'), 'utf8'));
// a credit line a licence asks us to link, from its one row in data/source-permissions.json ('Text (https://...)')
export const creditOf = (id) => { const r = JSON.parse(readFileSync(resolve(process.cwd(), '../data/source-permissions.json'), 'utf8')).sources.find((x) => x.id === id); const m = r?.attribution?.match(/^(.*?)\s*\((https:\/\/[^)\s]+)\)\s*$/); return m ? { text: m[1], url: m[2] } : null; };
