import { KokoroTTS } from 'kokoro-js';
import { writeFileSync } from 'node:fs';
const L = { u1: 'The blue dots are public road and river cameras.', u2: 'Crossing Donner Pass? The camera links, west to east.', u3: 'Long road trip? Follow one road through three states.', u4: 'Heading into Los Angeles? Look before you leave.', u5: 'Or wander up to Norway.', u6: 'Free, no account. Gods eye view dot c a. Not while driving.' };
const t = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' }), D = {};
for (const [k, s] of Object.entries(L)) { const a = await t.generate(s.replace('I-80', 'I eighty'), { voice: 'af_heart', speed: 1.04 }); a.save('out/' + k + '.wav'); D[k] = +(a.audio.length / a.sampling_rate).toFixed(2); }
writeFileSync('out/duru.json', JSON.stringify({ D, L })); console.log(D);
