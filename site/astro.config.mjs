import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

// PUBLIC_SITE_URL is the real domain once Mike picks one; until then canonicals use a placeholder.
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://nearbycams.example',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // every outside link nofollow (owner 2026-12-07); see src/lib/nofollow.mjs and tests/nofollow.test.mjs
  integrations: [{ name: 'nofollow-external', hooks: { 'astro:build:done': async ({ dir }) => { const { nofollowDir } = await import('./src/lib/nofollow.mjs'); nofollowDir(fileURLToPath(dir)); } } }],
});
