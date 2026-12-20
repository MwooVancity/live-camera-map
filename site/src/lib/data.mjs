// The camera networks the engine's own camera layer shows on our map: name, licence, credit (Sources page and footer).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const sources = JSON.parse(readFileSync(resolve(process.cwd(), '../data/camera-registry/sources.json'), 'utf8'));
