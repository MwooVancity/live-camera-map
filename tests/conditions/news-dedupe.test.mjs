// 12-13 audit: the live news layer showed the same headline twice (two outlets). One row per normalised headline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS } from '../../ops/importers/layers.mjs';

test('news keeps one row per headline, ignoring case and punctuation', () => {
  const report = (url, title) => ({ geo: { mappable: true, precision: 'city', lat: 44.8, lon: 20.5, place: 'Belgrade' }, url, titled: 'page', title, publishedAt: '2026-12-13T10:00:00Z' });
  const r = PARTS.news.read({ reports: [report('https://a.example/1', 'Death toll rises to 13'), report('https://b.example/2', 'Death toll rises to 13!'), report('https://c.example/3', 'Another different story today')] });
  assert.deepEqual(r.rows.map((x) => x.headline), ['Death toll rises to 13', 'Another different story today']);
});
