// Checks that the Telex, VNI and Windows-Vietnamese engines can produce every
// Vietnamese word used in the game. Usage: node typing/tools/test_vn.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(import.meta.url);
const VN = new Function(fs.readFileSync(path.join(here, '../js/vn.js'), 'utf8') + '; return VN;')();
const T = require(path.join(here, '../js/content.js'));

const words = new Set();
for (const l of T.LESSONS) for (const x of l.lines) {
  const t = typeof x === 'string' ? x : x.t;
  if ((x.lang || l.lang) === 'vi') t.split(' ').forEach(w => words.add(w));
}
T.SPEED_WORDS.vi.forEach(w => words.add(w));
Object.values(T.BALLOON_WORDS.vi).flat().forEach(p => p.split(' ').forEach(w => words.add(w)));

let bad = 0;
for (const scheme of ['telex', 'vni', 'vnwin']) for (const w of words) {
  const keys = VN.keysFor(w, scheme);
  const states = VN.type(keys, scheme);
  const out = states[states.length - 1].normalize('NFC');
  if (out !== w.normalize('NFC')) { bad++; console.log(`✗ ${scheme}: ${w} → ${out} (${keys.join('')})`); }
  if (VN.progress(w, keys, scheme) !== keys.length) { bad++; console.log(`✗ progress ${scheme}: ${w}`); }
}
const check = (name, ok) => { if (!ok) { bad++; console.log('✗', name); } };
check('tone placement styles match', VN.sameWord('hoà', 'hòa'));
check('NFD equals NFC', VN.sameWord('việt'.normalize('NFD'), 'việt'));
check('wrong word needs backspace', VN.progress('vx', VN.keysFor('việt', 'telex'), 'telex') === -1);
console.log(`${words.size} words × 3 schemes, ${bad} problems`);
process.exit(bad ? 1 : 0);
