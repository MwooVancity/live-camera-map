// External vite config for the live map build (docker-compose.preview.yml): GEV's own config; the one addition sends the files packed at image build (packed-files.mjs). Run with cwd = the GEV checkout:
//   npx vite build --config <this file>      (GEV_DIR = absolute path of that checkout)
// Owner 12-21: no layer is stubbed or left out. Non-commercial data is in the build only while the site has no ads or revenue
// (data/owner-approvals.json); rebrand-dist.mjs fails the build on data that stays closed.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { packedFilesPlugin } from './packed-files.mjs';

export default async (env) => {
  const gev = process.env.GEV_DIR || process.cwd();
  const base = (await import(pathToFileURL(join(gev, 'server/standalone/vite.config.js')).href)).default;
  const config = typeof base === 'function' ? await base(env) : base;
  return { ...config, plugins: [...config.plugins, packedFilesPlugin()] };
};
