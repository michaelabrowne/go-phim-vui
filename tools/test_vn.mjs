// Checks the game's Vietnamese words and keyboard recipes.
// Usage: node typing/tools/test_vn.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(import.meta.url);
const source = ['vn', 'keyboard'].map(file => fs.readFileSync(path.join(here, '../js', file + '.js'), 'utf8')).join('\n');
const { VN, KB } = new Function(source + '\nreturn { VN, KB };')();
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
check('English rejects a tilde on the wrong letter', !VN.sameWord('pĩnata', 'piñata', 'en'));
check('English accepts canonically equivalent accents', VN.canonLine('a pin\u0303ata', 'en') === VN.canonLine('a piñata', 'en'));
check('wrong word needs backspace', VN.progress('vx', VN.keysFor('việt', 'telex'), 'telex') === -1);
for (const [scheme, earlyTone, lateHorn] of [['telex', 'hoj', 'wngf'], ['vni', 'ho5', '7ng2']]) {
  check(`${scheme} accepts an early tone`, VN.remainingKeys(VN.type(earlyTone, scheme).at(-1), 'học', scheme)?.join('') === 'c');
  check(`${scheme} allows applying one horn to both vowels`, VN.remainingKeys('truo', 'trường', scheme)?.join('') === lateHorn);
  check(`${scheme} rejects an unrelated prefix`, VN.remainingKeys('vo', 'việt', scheme) === null);
}
for (const os of ['mac', 'win']) {
  check(`${os} US International apostrophe ends with Space`, KB.englishSteps("'", os, 'intl').map(key => key.codes[0]).join(',') === 'Quote,Space');
}
check('Mac British @ is on Digit2', KB.find('@', 'uk', 'mac')?.code === 'Digit2');
check('Mac British double quote is on Quote', KB.find('"', 'uk', 'mac')?.code === 'Quote');
check('Mac British backslash is on Backslash', KB.find('\\', 'uk', 'mac')?.code === 'Backslash');
console.log(`${words.size} words × 3 schemes, ${bad} problems`);
process.exit(bad ? 1 : 0);
