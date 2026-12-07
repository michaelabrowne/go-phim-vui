// Keyboard layouts, the on-screen keyboard, finger guide and how-to-type recipes.
const KB = (() => {
  const ROWS = [
    ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
    ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
    ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
    ['ShiftLeft', 'IntlBackslash', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight'],
    ['ControlLeft', 'AltLeft', 'MetaLeft', 'Space', 'MetaRight', 'AltRight', 'ControlRight'],
  ];
  const WIDE = { Backspace: 2, Tab: 1.5, Backslash: 1.5, CapsLock: 1.8, Enter: 2.2, ShiftLeft: 2.3, ShiftRight: 2.7,
    ControlLeft: 1.4, AltLeft: 1.4, MetaLeft: 1.4, Space: 6.6, MetaRight: 1.4, AltRight: 1.4, ControlRight: 1.4 };

  const US = {
    Backquote: ['`', '~'], Digit1: ['1', '!'], Digit2: ['2', '@'], Digit3: ['3', '#'], Digit4: ['4', '$'], Digit5: ['5', '%'],
    Digit6: ['6', '^'], Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'], Minus: ['-', '_'], Equal: ['=', '+'],
    BracketLeft: ['[', '{'], BracketRight: [']', '}'], Backslash: ['\\', '|'], Semicolon: [';', ':'], Quote: ["'", '"'],
    Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '],
  };
  for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') US['Key' + c] = [c.toLowerCase(), c];

  const LAYOUTS = {
    us: { name: 'English (US)', vi: 'Tiếng Anh (Mỹ) – US', keys: US, noIso: true },
    uk: { name: 'English (UK)', vi: 'Tiếng Anh (Anh) – UK',
      keys: { ...US, Backquote: ['`', '¬'], Digit2: ['2', '"'], Digit3: ['3', '£'], Quote: ["'", '@'], Backslash: ['#', '~'], IntlBackslash: ['\\', '|'] } },
    intl: { name: 'US International', vi: 'Tiếng Anh – US International', keys: US, noIso: true, dead: ['Quote', 'Backquote', 'Digit6'] },
    vnwin: { name: 'Vietnamese', vi: 'Bàn phím Vietnamese (Windows)', noIso: true, viOnly: true,
      keys: { ...US, Digit1: ['ă', 'Ă'], Digit2: ['â', 'Â'], Digit3: ['ê', 'Ê'], Digit4: ['ô', 'Ô'],
        Digit5: ['\u0300', '%'], Digit6: ['\u0309', '^'], Digit7: ['\u0303', '&'], Digit8: ['\u0301', '*'], Digit9: ['\u0323', '('],
        Digit0: ['đ', 'Đ'], BracketLeft: ['ư', 'Ư'], BracketRight: ['ơ', 'Ơ'], Equal: ['₫', '+'] } },
  };

  const MAC_BRITISH = { ...LAYOUTS.uk, keys: { ...US, Digit3: ['3', '£'], IntlBackslash: ['§', '±'] } };
  const layout = (id, os) => id === 'uk' && os === 'mac' ? MAC_BRITISH : LAYOUTS[id] || LAYOUTS.us;

  const FINGER = {};
  const zone = (f, codes) => codes.split(' ').forEach(c => FINGER[c] = f);
  zone('lp', 'Backquote Digit1 Tab KeyQ CapsLock KeyA ShiftLeft IntlBackslash KeyZ ControlLeft');
  zone('lr', 'Digit2 KeyW KeyS KeyX');
  zone('lm', 'Digit3 KeyE KeyD KeyC');
  zone('li', 'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB');
  zone('ri', 'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM');
  zone('rm', 'Digit8 KeyI KeyK Comma');
  zone('rr', 'Digit9 KeyO KeyL Period');
  zone('rp', 'Digit0 Minus Equal Backspace KeyP BracketLeft BracketRight Backslash Semicolon Quote Enter Slash ShiftRight ControlRight');
  zone('th', 'Space AltLeft AltRight MetaLeft MetaRight');
  const FINGER_NAME = { lp: 'ngón út trái', lr: 'ngón áp út trái', lm: 'ngón giữa trái', li: 'ngón trỏ trái',
    ri: 'ngón trỏ phải', rm: 'ngón giữa phải', rr: 'ngón áp út phải', rp: 'ngón út phải', th: 'ngón cái' };

  function specialLabel(code, os) {
    const mac = os === 'mac';
    return { Backspace: '⌫ Xoá', Tab: 'Tab', CapsLock: 'Caps', Enter: 'Enter ↵', ShiftLeft: '⇧ Shift', ShiftRight: '⇧ Shift',
      ControlLeft: mac ? 'control' : 'Ctrl', ControlRight: mac ? 'control' : 'Ctrl',
      AltLeft: mac ? '⌥ option' : 'Alt', AltRight: mac ? '⌥ option' : 'AltGr',
      MetaLeft: mac ? '⌘' : '⊞', MetaRight: mac ? '⌘' : '⊞', Space: 'Phím cách · Space' }[code];
  }

  const show = ch => /^[\u0300-\u036f]$/.test(ch) ? ('a' + ch).normalize('NFC') : ch; // a tone key is shown on a sample vowel

  function render(container, layoutId, os) {
    const L = layout(layoutId, os);
    container.innerHTML = '';
    container.dataset.layout = layoutId;
    for (const row of ROWS) {
      const r = document.createElement('div');
      r.className = 'kb-row';
      for (const code of row) {
        if (code === 'IntlBackslash' && L.noIso) continue;
        if (code === 'ShiftLeft' && !L.noIso) { /* ISO: shorter left shift */ }
        const k = document.createElement('div');
        k.className = 'key f-' + (FINGER[code] || 'x');
        k.dataset.code = code;
        let w = WIDE[code] || 1;
        if (code === 'ShiftLeft' && !L.noIso) w = 1.3;
        if (code === 'Backslash' && !L.noIso) { w = 1; }
        if (code === 'Enter' && !L.noIso) w = 2.2;
        k.style.flexGrow = w;
        const sp = specialLabel(code, os);
        if (sp) { k.classList.add('mod'); k.innerHTML = `<span class="lab">${sp}</span>`; }
        else {
          const [lo, hi] = L.keys[code] || ['', ''];
          const letter = /^Key/.test(code);
          k.innerHTML = letter ? `<span class="main">${hi}</span>`
            : `<span class="hi">${show(hi)}</span><span class="lo">${show(lo)}</span>`;
          if (letter) k.classList.add('letter');
          if (L.dead && L.dead.includes(code)) k.classList.add('dead');
          if (code === 'KeyF' || code === 'KeyJ') k.classList.add('bump');
        }
        r.appendChild(k);
      }
      container.appendChild(r);
    }
  }

  // Which physical key (and Shift?) types this character on this layout.
  function find(ch, layoutId, os) {
    const L = layout(layoutId, os);
    for (const [code, [lo, hi]] of Object.entries(L.keys)) {
      if (lo === ch) return { code, shift: false };
      if (hi === ch && code !== 'Space') return { code, shift: true };
    }
    return null;
  }
  const shiftFor = code => (FINGER[code] || '').startsWith('l') ? 'ShiftRight' : 'ShiftLeft';

  // A step the child presses: a label and the physical keys to light up.
  function step(ch, layoutId, os) {
    if (ch === ' ') return { label: 'Space', codes: ['Space'] };
    const direct = find(ch, layoutId, os);
    const f = direct || find(ch.toLowerCase(), layoutId, os);
    if (!f) return { label: ch, codes: [] };
    const shift = direct ? f.shift : ch !== ch.toLowerCase();
    const label = show(ch.length === 1 && /[a-z]/i.test(ch) ? ch.toUpperCase() : ch);
    return shift ? { label: '⇧ ' + label, codes: [f.code, shiftFor(f.code)] } : { label, codes: [f.code] };
  }

  // Recipes for accented letters in English words.
  function accentSteps(ch, os, layoutId) {
    const base = VN.plain(ch);
    const up = ch !== ch.toLowerCase();
    const letter = step(up ? base.toUpperCase() : base, layoutId, os);
    const mark = ch.normalize('NFD').slice(1);
    if (os === 'mac') {
      const k = { '\u0301': ['E', 'KeyE'], '\u0300': ['`', 'Backquote'], '\u0308': ['U', 'KeyU'], '\u0303': ['N', 'KeyN'], '\u0302': ['I', 'KeyI'] }[mark];
      if (ch.toLowerCase() === 'ç') return [{ label: '⌥ C', codes: ['KeyC', 'AltLeft'] }];
      if (k) return [{ label: '⌥ ' + k[0], codes: [k[1], 'AltLeft'] }, letter];
    } else if (layoutId === 'intl') {
      const k = { '\u0301': "'", '\u0300': '`', '\u0308': '"', '\u0303': '~', '\u0302': '^' }[mark];
      if (ch.toLowerCase() === 'ç') return [step("'", layoutId, os), letter];
      if (k) return [step(k, layoutId, os), letter];
    } else if (layoutId === 'uk' && mark === '\u0301') {
      return [{ label: 'AltGr + ' + base.toUpperCase(), codes: ['AltRight', letter.codes[0]] }];
    }
    return [{ label: ch, codes: [], missing: true }];
  }

  function englishSteps(ch, os, layoutId) {
    if (/[^\x00-\x7f]/.test(ch)) return accentSteps(ch, os, layoutId);
    const key = step(ch, layoutId, os);
    return layoutId === 'intl' && "'\"`~^".includes(ch) ? [key, step(' ', layoutId, os)] : [key];
  }

  return { LAYOUTS, ROWS, FINGER, FINGER_NAME, render, find, step, englishSteps, show };
})();
