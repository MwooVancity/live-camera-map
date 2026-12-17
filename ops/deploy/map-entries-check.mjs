// Which of our engine-entries.json ids are missing from a built map bundle.
// 12-17: the minifier writes ids in backticks (`ga-airports`); the old check looked only for "ga-airports" and
// reported all 61 missing on every run since the 12-16 engine pin (false alarm; the layers were live).
import { readFileSync } from 'node:fs';

export const missingIds = (bundle, ids) => ids.filter((id) => !['"', "'", '`'].some((q) => bundle.includes(q + id + q)));

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const ids = JSON.parse(readFileSync(new URL('./engine-entries.json', import.meta.url), 'utf8')).entries.map((x) => x.id);
  console.log(missingIds(readFileSync(process.argv[2], 'utf8'), ids).join(' '));
}
