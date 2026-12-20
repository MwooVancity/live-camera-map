// The saved camera list (data/camera-registry): "cameras near" counts on the layer pages, and the sources page.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (f) => JSON.parse(readFileSync(resolve(process.env.REGISTRY_DIR || resolve(process.cwd(), '../data/camera-registry'), f), 'utf8'));
export const cameras = read('cameras.json');
export const sources = read('sources.json');
export const registryDate = cameras.map((c) => c.lastSeen).filter(Boolean).sort().at(-1)?.slice(0, 10) ?? null;
export const sourceOf = (id) => sources.find((s) => s.id === id);
