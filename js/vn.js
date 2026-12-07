// Vietnamese text helpers: comparison that ignores tone placement style and
// Unicode form, plus small Telex / VNI engines used for key hints and for the
// optional in-game input method.
const VN = (() => {
  const TONE_OF = { '\u0301': 's', '\u0300': 'f', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j' };
  const TONE_MARK = { s: '\u0301', f: '\u0300', r: '\u0309', x: '\u0303', j: '\u0323' };
  const VOWELS = 'aăâeêioôơuưy';
  const SHAPED = 'ăâêôơư';

  const nfc = s => s.normalize('NFC');

  // Split a word into its toneless form and its tone letter (s f r x j or '').
  function splitTone(word) {
    let tone = '', out = '';
    for (const ch of word.normalize('NFD')) {
      if (TONE_OF[ch]) tone = TONE_OF[ch]; else out += ch;
    }
    return { base: nfc(out), tone };
  }

  // Vietnamese allows both tone-placement styles (hòa = hoà).
  function canon(word, lang = 'vi') {
    if (lang === 'en') return nfc(word);
    const { base, tone } = splitTone(word);
    return base + '|' + tone;
  }
  const sameWord = (a, b, lang) => canon(a, lang) === canon(b, lang);
  const canonLine = (line, lang) => line.trim().split(/\s+/).map(word => canon(word, lang)).join(' ');

  // Letters only: removes every accent, đ → d.
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

  const hasVietnamese = s => /[ăâđêôơưĂÂĐÊÔƠƯ]/.test(s) || /[\u0300\u0301\u0303\u0309\u0323]/.test(s.normalize('NFD'));

  const isVowel = ch => VOWELS.includes(ch.toLowerCase());

  // Find the vowel cluster of a toneless word: [start, end). qu- and gi- count as consonants.
  function cluster(base) {
    const s = [...base.toLowerCase()];
    let i = 0;
    while (i < s.length && !isVowel(s[i])) i++;
    if (i >= s.length) return null;
    if (i > 0 && s[i] === 'u' && s[i - 1] === 'q' && i + 1 < s.length && isVowel(s[i + 1])) i++;
    else if (i > 0 && s[i] === 'i' && s[i - 1] === 'g' && i + 1 < s.length && isVowel(s[i + 1])) i++;
    let j = i;
    while (j < s.length && isVowel(s[j])) j++;
    return { i, j, final: j < s.length, chars: s };
  }

  function placeTone(base, tone) {
    if (!tone) return base;
    const c = cluster(base);
    if (!c) return null;
    const { i, j, chars } = c;
    const part = chars.slice(i, j).join('');
    let k;
    const uo = part.indexOf('ươ');
    if (uo >= 0) k = i + uo + 1;
    else {
      k = -1;
      for (let p = i; p < j; p++) if (SHAPED.includes(chars[p])) k = p;
      if (k < 0) k = (j - i === 1) ? i : c.final ? j - 1 : (j - i === 3 ? i + 1 : i);
    }
    const arr = [...base];
    arr[k] = nfc(arr[k] + TONE_MARK[tone]);
    return arr.join('');
  }

  const keepCase = (orig, ch) => orig === orig.toLowerCase() ? ch : ch.toUpperCase();
  const CIRC = { a: 'â', e: 'ê', o: 'ô', 'ă': 'â', 'ơ': 'ô' };
  const UNCIRC = { 'â': 'a', 'ê': 'e', 'ô': 'o' };

  const TELEX = { s: { tone: 's' }, f: { tone: 'f' }, r: { tone: 'r' }, x: { tone: 'x' }, j: { tone: 'j' },
    z: { clear: 1 }, a: { circ: 'a' }, e: { circ: 'e' }, o: { circ: 'o' }, w: { horn: 'uoa' }, d: { dd: 1 } };
  const VNI = { 1: { tone: 's' }, 2: { tone: 'f' }, 3: { tone: 'r' }, 4: { tone: 'x' }, 5: { tone: 'j' },
    0: { clear: 1 }, 6: { circ: 'aeo' }, 7: { horn: 'uo' }, 8: { horn: 'a' }, 9: { dd: 1 } };

  // Apply one key press to the word being typed. Returns the new word, or null
  // if the key is just an ordinary letter to append.
  function apply(word, key, scheme) {
    if (scheme !== 'telex' && scheme !== 'vni') return null;
    const map = scheme === 'vni' ? VNI : TELEX;
    const act = map[key.toLowerCase()];
    if (!act) return null;
    const { base, tone } = splitTone(word);
    const arr = [...base];
    const finish = b => placeTone(b, tone) || b;

    if (act.tone) {
      if (!cluster(base)) return null;
      if (tone === act.tone) return base + key;          // pressing the same tone twice undoes it
      return placeTone(base, act.tone);
    }
    if (act.clear) return tone ? base : null;
    if (act.dd) {
      if (!arr.length) return null;
      const f = arr[0].toLowerCase();
      if (f === 'd') { arr[0] = keepCase(arr[0], 'đ'); return finish(arr.join('')); }
      if (f === 'đ') { arr[0] = keepCase(arr[0], 'd'); return finish(arr.join('') + key); }
      return null;
    }
    const c = cluster(base);
    if (act.circ) {
      if (!c) return null;
      const letters = scheme === 'vni' ? 'aeo' : act.circ;
      for (let p = c.j - 1; p >= c.i; p--) {
        const ch = c.chars[p], pl = plain(ch);
        if (!letters.includes(pl)) continue;
        if (UNCIRC[ch]) { arr[p] = keepCase(arr[p], UNCIRC[ch]); return finish(arr.join('') + key); }
        if (CIRC[ch]) { arr[p] = keepCase(arr[p], CIRC[ch]); return finish(arr.join('')); }
      }
      return null;
    }
    if (act.horn) {
      if (c) {
        const part = c.chars.slice(c.i, c.j).join('');
        const uo = part.indexOf('uo');
        if (act.horn.includes('u') && uo >= 0) {
          const p = c.i + uo;
          arr[p] = keepCase(arr[p], 'ư'); arr[p + 1] = keepCase(arr[p + 1], 'ơ');
          return finish(arr.join(''));
        }
        const back = { 'ư': 'u', 'ơ': 'o', 'ă': 'a' };
        const fwd = { u: 'ư', o: 'ơ', a: 'ă', 'ô': 'ơ', 'â': 'ă' };
        for (let p = c.j - 1; p >= c.i; p--) {
          const ch = c.chars[p];
          if (!act.horn.includes(plain(ch))) continue;
          if (back[ch]) { arr[p] = keepCase(arr[p], back[ch]); return finish(arr.join('') + key); }
          if (fwd[ch]) { arr[p] = keepCase(arr[p], fwd[ch]); return finish(arr.join('')); }
        }
      }
      if (scheme === 'telex' && (!c || c.final)) return finish(base + keepCase(key, 'ư'));
      return null;
    }
    return null;
  }

  function type(keys, scheme) {
    let w = '';
    const states = [w];
    for (const k of keys) { const r = apply(w, k, scheme); w = r === null ? w + k : r; states.push(w); }
    return states;
  }

  const SHAPE_KEY = {
    telex: { 'â': 'a', 'ê': 'e', 'ô': 'o', 'ă': 'w', 'ơ': 'w', 'ư': 'w', 'đ': 'd' },
    vni: { 'â': '6', 'ê': '6', 'ô': '6', 'ă': '8', 'ơ': '7', 'ư': '7', 'đ': '9' },
  };
  const TONE_KEY = { telex: { s: 's', f: 'f', r: 'r', x: 'x', j: 'j' }, vni: { s: '1', f: '2', r: '3', x: '4', j: '5' } };

  // The keys to press for a Vietnamese word: letters, a shape key straight after
  // each shaped letter, and the tone key after the last letter.
  function keysFor(word, scheme) {
    const keys = [];
    if (scheme === 'vnwin') {   // Windows Vietnamese layout: shaped letters on the number row, tone key after the vowel
      for (const ch of nfc(word)) { const { base, tone: t } = splitTone(ch); keys.push(base); if (t) keys.push(TONE_MARK[t]); }
      return keys;
    }
    let tone = '', lastLetter = -1;
    for (const ch of nfc(word)) {
      const { base, tone: t } = splitTone(ch);
      if (t) tone = t;
      const low = base.toLowerCase();
      const isUp = base !== low;
      const letter = plain(base);
      keys.push(letter);
      if (/\p{L}/u.test(base)) lastLetter = keys.length - 1;
      const sk = SHAPE_KEY[scheme][low];
      if (sk) { keys.push(sk); lastLetter = keys.length - 1; }
      if (isUp) keys[keys.length - (sk ? 2 : 1)] = letter.toUpperCase();
    }
    if (tone) keys.splice(lastLetter + 1, 0, TONE_KEY[scheme][tone]);
    return keys;
  }

  // Find how far the learner is along the displayed sequence.
  function progress(typed, keys, scheme) {
    const states = type(keys, scheme);
    const t = nfc(typed);
    for (let k = states.length - 1; k >= 0; k--) if (states[k] === t || sameWord(states[k], t)) return k;
    return -1;
  }

  // Find a route from a valid alternate spelling order, such as a tone typed
  // before the final consonant or a horn added after typing both vowels.
  function remainingKeys(typed, target, scheme) {
    const shapes = SHAPE_KEY[scheme];
    if (!shapes || !plain(target).startsWith(plain(typed))) return null;
    const { base, tone } = splitTone(target);
    const typedTone = splitTone(typed).tone;
    if (typedTone && typedTone !== tone) return null;

    let value = typed;
    const keys = [];
    const press = key => {
      value = apply(value, key, scheme) ?? value + key;
      keys.push(key);
    };
    const letterAt = index => [...splitTone(value).base][index];
    for (const [index, letter] of [...base].entries()) {
      if (letterAt(index) === undefined) press(plain(letter));
      const shape = shapes[letter.toLowerCase()];
      if (shape && letterAt(index) !== letter) press(shape);
      if (letterAt(index) !== letter) return null;
    }
    if (tone && !typedTone) press(TONE_KEY[scheme][tone]);
    return sameWord(value, target) ? keys : null;
  }

  return { splitTone, canon, sameWord, canonLine, plain, hasVietnamese, apply, type, keysFor, progress, remainingKeys, placeTone };
})();
