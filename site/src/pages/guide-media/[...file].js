// Only the pictures and clips of guides that passed the gate are published (a refused guide's media must not be reachable either).
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { GUIDES } from '../../lib/guides.mjs';
import { mediaFiles } from '../../../../ops/harness/guide-gate.mjs';
const root = resolve(process.cwd(), '..'), TYPE = { webp: 'image/webp', png: 'image/png', webm: 'video/webm', mp4: 'video/mp4' };
export const getStaticPaths = () => GUIDES.flatMap((x) => mediaFiles(root, x.slug).map((n) => ({ params: { file: `${x.slug}/${n}` } })));
export const GET = ({ params }) => { const [slug, n] = params.file.split('/'); return new Response(readFileSync(join(root, 'site/guides', slug, 'media', n)), { headers: { 'content-type': TYPE[n.split('.').pop()] } }); };
