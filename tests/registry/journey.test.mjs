// The visitor-journey check must be red for what a visitor would call broken and quiet for what we explained (owner 12-20, SPEC S43).
import assert from 'node:assert/strict';
import { judge, KNOWN } from '../../ops/deploy/journey-rules.mjs';
const row = (id, o = {}) => ({ id, en: true, count: 5, error: null, unavailable: false, ...o });
const off = [{ id: 'gev-voice-button', width: 0 }, { id: 'gev-chat-button', width: 0 }];
assert.deepEqual(judge([row('flights'), row('cctv')], off), { red: [], warn: [] }, 'healthy layers are quiet');
assert.equal(judge([row('flights')], [{ id: 'gev-voice-button', width: 40 }, off[1]]).red.length, 1, 'a visible mic button is red');
assert.equal(judge([row('new-layer', { error: 'HTTP 500' })], off).red.length, 1, 'a new layer with an error is red');
assert.equal(judge([row('new-layer', { unavailable: true })], off).red.length, 1, 'a new layer with no source is red');
assert.deepEqual(judge([row('new-layer', { count: 0 })], off), { red: [], warn: ['new-layer: empty'] }, 'an empty layer is a warning only');
assert.equal(judge([row('military', { unavailable: true, count: 0 })], off).red.length, 0, 'the military layer is explained');
assert.equal(judge([row('flights', { en: false, error: 'x' })], off).red.length, 0, 'a layer that is off is not red');
assert.deepEqual(judge([row('flights', { en: false })], off).warn, ['flights: would not turn on'], 'a layer that would not turn on is named');
assert.match(judge([row('a', { error: new Error('boom') })], off).red[0], /boom/, 'an Error object shows its message');
assert.ok(KNOWN.every(([, why]) => why.length > 10), 'every explained layer says why');
console.log('journey rules OK');

// a new layer needs a visitor job before it ships (CLAUDE.md rule 11, owner 12-20)
import { readFileSync } from 'node:fs';
const slugs = [...readFileSync(new URL('../../site/src/lib/layers.mjs', import.meta.url), 'utf8').matchAll(/slug: '([a-z0-9-]+)'/g)].map((m) => m[1]);
const { jobs } = JSON.parse(readFileSync(new URL('../../data/layer-jobs.json', import.meta.url), 'utf8'));
assert.ok(slugs.length >= 26, 'the layer list could not be read');
assert.deepEqual(slugs.filter((s) => !(jobs[s] && jobs[s].length > 25)), [], 'layers without a visitor job in data/layer-jobs.json');
assert.deepEqual(Object.keys(jobs).filter((s) => !slugs.includes(s)), [], 'jobs for layers that no longer exist');
console.log('layer jobs OK');
