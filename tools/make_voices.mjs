// Records the spoken instructions and lesson lines of Gõ Phím Vui with Microsoft
// neural voices (edge-tts) into typing/assets/voice and writes typing/data/voices.js.
// Usage (from the repo root):
//   python3 -m venv tools/.venv && tools/.venv/bin/pip install edge-tts
//   node typing/tools/make_voices.mjs
// Only new or changed lines are recorded. Without these files the game uses the browser's voice.
import { createRequire } from 'module';
import { execFile } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const here = path.dirname(new URL(import.meta.url).pathname);
const game = path.resolve(here, '..');
const T = require(path.join(game, 'js/content.js'));

const VOICES = { vi: ['vi-VN-HoaiMyNeural', '-5%'], en: ['en-GB-SoniaNeural', '-10%'] };
const tts = [path.resolve(game, '../tools/.venv/bin/edge-tts'), path.join(game, 'tools/.venv/bin/edge-tts')].find(f => fs.existsSync(f)) || 'edge-tts';

const lines = new Map();
const add = (lang, t) => lines.set(lang + '|' + t.normalize('NFC'), [lang, t.normalize('NFC')]);
Object.values(T.SAY).forEach(t => add('vi', t));
for (const l of T.LESSONS) {
  add('vi', l.tip);
  for (const x of l.lines) { const t = typeof x === 'string' ? x : x.t; add((x.lang || l.lang), t); }
}

const outDir = path.join(game, 'assets/voice');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(game, 'data'), { recursive: true });
const manifest = {};
const todo = [];
for (const [key, [lang, text]] of lines) {
  const file = crypto.createHash('sha1').update(key).digest('hex').slice(0, 16) + '.mp3';
  manifest[key] = file;
  const fp = path.join(outDir, file);
  if (!fs.existsSync(fp) || fs.statSync(fp).size < 500) todo.push([lang, text, file]);
}
console.log(`${lines.size} lines, ${todo.length} to record`);

const run = ([lang, text, file]) => new Promise(res => {
  const [voice, rate] = VOICES[lang];
  const attempt = n => execFile(tts, ['--voice', voice, `--rate=${rate}`, '--text', text, '--write-media', path.join(outDir, file)], err => {
    if (err && n < 3) return setTimeout(() => attempt(n + 1), 1500);
    if (err) { console.error('FAILED', lang, text); delete manifest[lang + '|' + text]; }
    res();
  });
  attempt(1);
});
await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await run(todo.shift()); }));

const keep = new Set(Object.values(manifest));
for (const f of fs.readdirSync(outDir)) if (!keep.has(f)) fs.unlinkSync(path.join(outDir, f));
fs.writeFileSync(path.join(game, 'data/voices.js'), 'window.VOICE_FILES = ' + JSON.stringify(manifest) + ';\n');
console.log('done');
