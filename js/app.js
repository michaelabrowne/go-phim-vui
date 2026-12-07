// Gõ Phím Vui – screens, lessons, word balloons, speed test and keyboard setup.
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const { SAY, LESSONS, SECTIONS } = TYPING;

  // ---------- saved state ----------
  const STORE = 'gophimvui.v1';
  const detectOS = () => /mac|iphone|ipad/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent) ? 'mac' : 'win';
  let DB; try { DB = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { DB = {}; }
  DB.s = Object.assign({ os: detectOS(), en: 'us', vi: 'telex', ime: 'os', sound: true, voice: true, osk: true }, DB.s || {});
  DB.lessons = DB.lessons || {}; DB.best = DB.best || {};
  const S = DB.s;
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(DB)); } catch (e) {} };
  SFX.enabled = S.sound; VOICE.enabled = S.voice;

  const say = key => VOICE.say(SAY[key] || key, 'vi');
  const viLayout = () => S.vi === 'vnwin' ? 'vnwin' : S.en;
  const gameIme = () => S.ime === 'game' && S.vi !== 'vnwin';
  const methodName = () => ({ telex: 'Telex', vni: 'VNI', vnwin: 'Vietnamese' }[S.vi]);
  const enName = () => KB.LAYOUTS[S.en].name;

  // ---------- top bar ----------
  function refreshBar() {
    $('#kbPill').innerHTML = `⌨️ ${S.os === 'mac' ? 'Mac' : 'Windows'} · ${esc(enName())} · ${methodName()}${gameIme() ? ' (trò chơi)' : ''}`;
    $('#soundBtn').textContent = S.sound ? '🔔' : '🔕';
    $('#voiceBtn').textContent = S.voice ? '💬' : '🤐';
    $('#voiceBtn').title = S.voice ? 'Tắt giọng đọc · Voice off' : 'Bật giọng đọc · Voice on';
    $('#soundBtn').title = S.sound ? 'Tắt âm thanh · Sound off' : 'Bật âm thanh · Sound on';
  }
  $('#soundBtn').onclick = () => { S.sound = !S.sound; SFX.enabled = S.sound; save(); refreshBar(); SFX.tick(); };
  $('#voiceBtn').onclick = () => { S.voice = !S.voice; VOICE.enabled = S.voice; save(); refreshBar(); };
  $('#kbPill').onclick = () => go('setup');

  // ---------- screens ----------
  let current = 'home', leave = null, screenSay = 'welcome';
  function go(id) {
    if (leave) { const f = leave; leave = null; f(); }
    VOICE.stop();
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    current = id;
    $('#back').classList.toggle('hidden', id === 'home');
    ({ home: () => { screenSay = 'welcome'; }, lessons: openLessons, balloons: openBalloons, speed: openSpeed, setup: openSetup })[id]?.();
  }
  $$('[data-go]').forEach(b => b.onclick = () => { SFX.tick(); go(b.dataset.go); });
  $('#back').onclick = () => go(current === 'play' ? 'lessons' : 'home');
  $('#replay').onclick = () => typeof screenSay === 'function' ? screenSay() : say(screenSay);

  // The welcome is spoken after the first click or key (browsers block sound before that).
  let greeted = false;
  const greet = () => {
    if (greeted) return; greeted = true; SFX.init();
    if (current === 'home') setTimeout(() => say('welcome'), 150);
  };
  addEventListener('pointerdown', greet, { once: false });
  addEventListener('keydown', greet);

  // Light up the physical key on every on-screen keyboard.
  addEventListener('keydown', e => {
    $$(`.osk .key[data-code="${e.code}"]`).forEach(k => { k.classList.add('press'); setTimeout(() => k.classList.remove('press'), 140); });
    if (e.key === 'Escape' && current === 'balloons') togglePause();
  });

  // ---------- in-game Telex / VNI ----------
  // accept(word, result) lets a screen refuse a change (e.g. an English balloon word).
  function attachIme(input, isVi, accept) {
    input.addEventListener('beforeinput', e => {
      if (!gameIme() || !isVi() || e.isComposing || e.inputType !== 'insertText' || !e.data) return;
      const v0 = input.value;
      if (input.selectionStart !== v0.length || input.selectionEnd !== v0.length) return;
      let v = v0, changed = false;
      for (const ch of e.data) {
        const word = /\s/.test(ch) ? null : v.match(/(\S*)$/)[1];
        let r = word === null ? null : VN.apply(word, ch, S.vi);
        if (r !== null && accept && !accept(word, r, ch, v)) r = null;
        if (r === null) v += ch; else { v = v.slice(0, v.length - word.length) + r; changed = true; }
      }
      if (!changed) return;
      e.preventDefault();
      input.value = v;
      input.dispatchEvent(new Event('input'));
    });
  }
  let composing = false;
  addEventListener('compositionstart', () => composing = true, true);
  addEventListener('compositionend', e => { composing = false; setTimeout(() => e.target.dispatchEvent(new Event('input')), 0); }, true);

  // =====================================================================
  // LESSON LIST
  // =====================================================================
  const starsHtml = n => '<span class="stars">' + [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('') + '</span>';
  function unlocked(L) {
    const list = LESSONS.filter(l => l.sec === L.sec);
    const i = list.indexOf(L);
    return i === 0 || (DB.lessons[list[i - 1].id]?.stars || 0) > 0;
  }
  function openLessons() {
    screenSay = 'lessons';
    const box = $('#lessonList');
    box.innerHTML = SECTIONS.map(sec => `
      <div class="sec"><h3>${sec.icon} ${sec.title} <small>${sec.en}</small></h3><div class="grid">
      ${LESSONS.filter(l => l.sec === sec.id).map((l, n) => {
        const r = DB.lessons[l.id], open = unlocked(l);
        return `<button class="card lesson ${open ? '' : 'locked'}" data-id="${l.id}" ${open ? '' : 'disabled'}>
          <span class="num">${n + 1}</span><b>${esc(l.title)}</b><small>${esc(l.en)}</small>
          ${open ? starsHtml(r?.stars || 0) : '<span class="lock">🔒</span>'}</button>`;
      }).join('')}</div></div>`).join('');
    box.querySelectorAll('.lesson:not(.locked)').forEach(b => b.onclick = () => startLesson(b.dataset.id));
  }

  // =====================================================================
  // LESSON PLAYER
  // =====================================================================
  const P = {};
  const pInput = $('#pInput');
  attachIme(pInput, () => P.lang === 'vi');
  const lineOf = (L, i) => { const x = L.lines[i]; return typeof x === 'string' ? { t: x, lang: L.lang } : { t: x.t, lang: x.lang || L.lang }; };

  function startLesson(id) {
    const L = LESSONS.find(l => l.id === id);
    Object.assign(P, { L, i: 0, errors: 0, chars: 0, words: 0, ms: 0, lastLang: null, warned: {} });
    go('play');
    $('#pTitle').textContent = L.title;
    $('#pSub').textContent = L.en;
    $('#pTip').textContent = L.tip;
    screenSay = () => VOICE.say(L.tip, 'vi');
    leave = () => { $('#modal').classList.add('hidden'); };
    loadLine();
    setTimeout(() => VOICE.say(L.tip, 'vi'), 250);
  }

  function loadLine() {
    const ln = lineOf(P.L, P.i);
    Object.assign(P, { target: ln.t.normalize('NFC'), lang: ln.lang, tw: ln.t.normalize('NFC').split(' '), wrong: new Set(), t0: 0, doneCount: 0, finished: false });
    $('#pDots').innerHTML = P.L.lines.map((_, i) => `<i class="${i < P.i ? 'done' : i === P.i ? 'now' : ''}"></i>`).join('');
    const vi = P.lang === 'vi';
    const changed = P.lastLang && P.lastLang !== P.lang;
    $('#pLangBar').innerHTML = `<span class="lang ${vi ? 'vi' : 'en'} ${changed ? 'flash' : ''}">${vi ? '🇻🇳 Tiếng Việt' : '🇬🇧 English'}</span>
      <span class="kbname">${vi ? (gameIme() ? `Bộ gõ ${methodName()} của trò chơi đang bật` : `Bật bàn phím tiếng Việt ${methodName()}`) : `Dùng bàn phím ${esc(enName())}`}
      <em>${vi ? '' : ''}${switchKeys()}</em></span>${vi ? legend() : ''}`;
    if (changed) setTimeout(() => say(vi ? 'switchVi' : 'switchEn'), 200);
    P.lastLang = P.lang;
    KB.render($('#pKb'), vi ? viLayout() : S.en, S.os);
    $('.osk-wrap').classList.toggle('collapsed', !S.osk);
    $('#pWarn').classList.add('hidden');
    pInput.value = '';
    pInput.disabled = false;
    pInput.lang = vi ? 'vi' : 'en';
    updateLine();
    pInput.focus();
  }

  const switchKeys = () => gameIme() ? '' : S.os === 'mac' ? ' · đổi bàn phím: <kbd>control</kbd>+<kbd>space</kbd>' : ' · đổi bàn phím: <kbd>⊞ Win</kbd>+<kbd>Space</kbd>';
  function legend() {
    const L = {
      telex: [['â', 'aa'], ['ă', 'aw'], ['ê', 'ee'], ['ô', 'oo'], ['ơ', 'ow'], ['ư', 'uw'], ['đ', 'dd'], ['sắc', 's'], ['huyền', 'f'], ['hỏi', 'r'], ['ngã', 'x'], ['nặng', 'j']],
      vni: [['â ê ô', '6'], ['ơ ư', '7'], ['ă', '8'], ['đ', '9'], ['sắc', '1'], ['huyền', '2'], ['hỏi', '3'], ['ngã', '4'], ['nặng', '5']],
      vnwin: [['ă', '1'], ['â', '2'], ['ê', '3'], ['ô', '4'], ['đ', '0'], ['ư', '['], ['ơ', ']'], ['huyền', '5'], ['hỏi', '6'], ['ngã', '7'], ['sắc', '8'], ['nặng', '9']],
    }[S.vi];
    return `<span class="legend">${L.map(([a, b]) => `<span><b>${a}</b> ${esc(b)}</span>`).join('')}</span>`;
  }

  // Colour each letter of the line by comparing with what is in the box.
  function renderTarget(v) {
    const typed = v.split(' ');
    const cur = typed.length - 1;
    const wrong = new Set();
    let html = '';
    P.tw.forEach((t, i) => {
      const u = typed[i];
      let cls = 'word';
      if (i === cur) cls += ' cur';
      let inner = '';
      const tc = [...t];
      if (u === undefined) inner = tc.map(c => `<span class="ch todo">${esc(c)}</span>`).join('');
      else if (VN.sameWord(u, t)) inner = tc.map(c => `<span class="ch ok">${esc(c)}</span>`).join('');
      else {
        const uc = [...u];
        tc.forEach((c, j) => {
          const d = uc[j];
          let s;
          if (d === undefined) s = i < cur ? 'bad' : 'todo';
          else if (d === c) s = 'ok';
          else if (VN.plain(d) === VN.plain(c)) s = i < cur ? 'bad' : 'near';
          else s = 'bad';
          if (s === 'bad') wrong.add(i + ':' + j);
          const caret = i === cur && j === uc.length ? ' caret' : '';
          inner += `<span class="ch ${s}${caret}">${esc(c)}</span>`;
        });
        uc.slice(tc.length).forEach((c, j) => { wrong.add(i + ':x' + j); inner += `<span class="ch extra">${esc(c)}</span>`; });
        if (i === cur && uc.length >= tc.length) inner += '<span class="ch caret end"></span>';
      }
      if (u === undefined && i === cur + 1 && VN.sameWord(typed[cur], P.tw[cur])) cls += ' next';
      html += `<span class="${cls}">${inner}</span>`;
      if (i < P.tw.length - 1) html += `<span class="space ${u !== undefined && i < cur ? 'ok' : ''}"> </span>`;
    });
    typed.slice(P.tw.length).forEach((u, k) => { if (u || k < typed.length - P.tw.length - 1) { wrong.add('w' + k); html += `<span class="ch extra">␣${esc(u)}</span>`; } });
    $('#pTarget').innerHTML = html;
    return { wrong, cur, typed };
  }

  // The keys still to press for the current word.
  function hintFor(typed) {
    const cur = typed.length - 1;
    if (cur >= P.tw.length) return { back: true };
    const u = typed[cur], t = P.tw[cur];
    if (VN.sameWord(u, t)) return cur < P.tw.length - 1 ? { groups: [[KB.step(' ', S.en)]], k: 0, space: true } : { done: true };
    if (P.lang === 'vi') {
      const keys = VN.keysFor(t, S.vi);
      const k = VN.progress(u, keys, S.vi);
      return { groups: keys.map(c => [KB.step(c, viLayout())]), k, keys };
    }
    const tc = [...t], uc = [...u];
    let k = 0;
    while (k < uc.length && uc[k] === tc[k]) k++;
    if (k < uc.length) k = -1;
    const winIntl = S.os === 'win' && S.en === 'intl';
    return { k, groups: tc.map(c => /[^\x00-\x7f]/.test(c) ? KB.accentSteps(c, S.os, S.en)
      : (winIntl && (c === "'" || c === '"')) ? [KB.step(c, S.en), { label: 'Space', codes: ['Space'] }] : [KB.step(c, S.en)]) };
  }

  function renderHint(hint) {
    const box = $('#pHint');
    $$('#pKb .key.next').forEach(k => k.classList.remove('next'));
    const light = codes => codes.forEach(c => $(`#pKb .key[data-code="${c}"]`)?.classList.add('next'));
    if (hint.done) { box.innerHTML = composing ? '<span class="cap now">Enter ↵</span>' : ''; return; }
    if (hint.back || hint.k < 0) {
      box.innerHTML = `<span class="cap now back">⌫</span><span class="finger">Có chữ sai – nhấn <b>Xoá lùi (Backspace)</b> để sửa · Press Backspace to fix</span>`;
      light(['Backspace']);
      return;
    }
    const caps = hint.groups.map((g, i) => {
      const st = i < hint.k ? 'done' : i === hint.k ? 'now' : '';
      return g.map(s => `<span class="cap ${st} ${s.missing ? 'missing' : ''}">${esc(s.label)}</span>`).join('<span class="then">→</span>');
    }).join('');
    const now = hint.groups[hint.k] || [];
    const first = now[0];
    let finger = '';
    if (first && first.codes.length) {
      const f = KB.FINGER[first.codes[first.codes.length > 1 && /Shift|Alt/.test(first.codes[1]) ? 0 : 0]];
      finger = `<span class="finger"><i class="dot f-${f}"></i>Dùng ${KB.FINGER_NAME[f] || ''}</span>`;
      light(first.codes);
    } else if (first && first.missing) {
      finger = `<span class="finger">Bàn phím ${esc(enName())} không gõ được chữ này dễ dàng – thử chọn <b>US International</b> trong Cài bàn phím.</span>`;
    }
    box.innerHTML = `<span class="caps">${hint.space ? '' : '<small>Gõ · Type:</small>'}${caps}</span>${finger}`;
  }

  function warn(key, text) {
    if (P.warned[key]) return;
    P.warned[key] = true;
    const w = $('#pWarn');
    w.innerHTML = text;
    w.classList.remove('hidden');
    say(key);
  }

  function updateLine() {
    if (P.finished) return;
    const v = pInput.value.normalize('NFC');
    if (v && !P.t0) P.t0 = performance.now();
    const { wrong, cur, typed } = renderTarget(v);
    let fresh = 0;
    wrong.forEach(w => { if (!P.wrong.has(w)) fresh++; });
    if (fresh) { P.errors += fresh; SFX.error(); }
    P.wrong = wrong;
    // a word was just finished correctly
    const doneWords = typed.slice(0, cur).filter((u, i) => VN.sameWord(u, P.tw[i] || '')).length;
    if (doneWords > P.doneCount) SFX.word();
    P.doneCount = doneWords;
    const hint = hintFor(typed);
    renderHint(hint);

    // keyboard checks
    const w = typed[cur] || '';
    if (P.lang === 'en' && VN.hasVietnamese(v) && !VN.hasVietnamese(P.target)) warn('viOnInEnglish', '⚠️ Bàn phím tiếng Việt đang bật. Hãy chuyển sang bàn phím tiếng Anh. · Switch to the English keyboard.');
    if (P.lang === 'vi' && hint.keys && hint.k < 0 && w.length >= 2 && hint.keys.join('').startsWith(w) && !gameIme())
      warn('setupRaw', '⚠️ Hình như bàn phím tiếng Việt chưa bật. <button class="linkbtn" data-fix>Mở Cài bàn phím</button> hoặc <button class="linkbtn" data-game>dùng bộ gõ của trò chơi</button>.');

    if (VN.canonLine(v) === VN.canonLine(P.target) && v.trim().split(/\s+/).length === P.tw.length && !composing) lineDone();
  }
  pInput.addEventListener('input', updateLine);
  pInput.addEventListener('keydown', e => { if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) SFX.key(); if (e.key === 'Enter') updateLine(); });
  $('#pWarn').addEventListener('click', e => {
    if (e.target.matches('[data-fix]')) go('setup');
    if (e.target.matches('[data-game]')) { S.ime = 'game'; if (S.vi === 'vnwin') S.vi = 'telex'; save(); refreshBar(); P.warned = {}; loadLine(); }
  });
  $('#pListen').onclick = () => VOICE.say(P.target, P.lang);
  $('#oskToggle').onclick = () => {
    S.osk = !S.osk; save();
    $('.osk-wrap').classList.toggle('collapsed', !S.osk);
    $('#oskToggle').textContent = S.osk ? 'Ẩn bàn phím · Hide keyboard' : 'Hiện bàn phím · Show keyboard';
    pInput.focus();
  };

  function lineDone() {
    P.finished = true;
    P.ms += performance.now() - (P.t0 || performance.now());
    P.chars += [...P.target].length;
    P.words += P.tw.length;
    pInput.disabled = true;
    $('#pTarget').classList.add('cheer');
    setTimeout(() => $('#pTarget').classList.remove('cheer'), 500);
    if (P.i + 1 < P.L.lines.length) {
      SFX.line();
      setTimeout(() => { P.i++; loadLine(); }, 650);
    } else setTimeout(lessonDone, 450);
  }

  function lessonDone() {
    const acc = Math.max(0, 1 - P.errors / Math.max(1, P.chars));
    const wpm = Math.round(P.words / Math.max(P.ms / 60000, 0.05));
    const stars = acc >= 0.95 ? 3 : acc >= 0.85 ? 2 : 1;
    const prev = DB.lessons[P.L.id] || {};
    DB.lessons[P.L.id] = { stars: Math.max(stars, prev.stars || 0), acc: Math.max(acc, prev.acc || 0), wpm: Math.max(wpm, prev.wpm || 0) };
    save();
    SFX.win();
    setTimeout(() => say('stars' + stars), 300);
    const idx = LESSONS.indexOf(P.L);
    const next = LESSONS[idx + 1];
    const m = $('#modal');
    m.innerHTML = `<div class="dialog pop">
      <div class="bigstars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.18}s">★</i>`).join('')}</div>
      <h2>${stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Giỏi lắm!' : 'Hoàn thành!'} <small>${stars === 3 ? 'Excellent!' : stars === 2 ? 'Well done!' : 'Finished!'}</small></h2>
      <div class="stats"><div><b>${Math.round(acc * 100)}%</b><small>Độ chính xác · Accuracy</small></div>
      <div><b>${wpm}</b><small>Từ / phút · Words per minute</small></div></div>
      <div class="actions"><button class="btn ghost" data-a="again">↻ Làm lại</button>
      <button class="btn ghost" data-a="list">📚 Bài học</button>
      ${next ? '<button class="btn primary" data-a="next">Bài tiếp →</button>' : ''}</div></div>`;
    m.classList.remove('hidden');
    (m.querySelector('.primary') || m.querySelector('.btn')).focus();
    m.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (!a) return;
      m.classList.add('hidden');
      if (a === 'again') startLesson(P.L.id);
      if (a === 'list') go('lessons');
      if (a === 'next') startLesson(next.id);
    };
  }

  // =====================================================================
  // WORD BALLOONS
  // =====================================================================
  const G = { lang: 'vi', level: 'easy', running: false, paused: false, list: [], raf: 0 };
  const bInput = $('#bInput'), bSky = $('#bSky');
  const COLORS = ['#ff9aa2', '#ffc38b', '#ffe08a', '#a8e6a1', '#8fd3f4', '#b9a7f5', '#f7a8d8'];
  // In the mixed game, only add accents when the text is heading for a Vietnamese balloon.
  attachIme(bInput, () => G.lang !== 'en', (word, r, ch, v) => {
    if (G.lang === 'vi') return true;
    const after = VN.plain(v.slice(0, v.length - word.length) + r).trimStart().toLowerCase();
    return G.list.some(b => b.lang === 'vi' && VN.plain(b.word).toLowerCase().startsWith(after));
  });

  function openBalloons() {
    screenSay = 'balloons';
    stopGame();
    bSky.innerHTML = '';
    leave = stopGame;
    balloonMenu();
    setTimeout(() => say('balloons'), 200);
  }
  function balloonMenu(over) {
    const o = $('#bOverlay');
    const best = DB.best['b_' + G.lang + '_' + G.level] || 0;
    o.innerHTML = `<div class="dialog">
      ${over ? `<h2>Hết lượt! <small>Game over</small></h2><div class="stats"><div><b>${G.score}</b><small>Điểm · Score</small></div><div><b>${best}</b><small>Cao nhất · Best</small></div></div>` :
        `<h2>🎈 Bong bóng chữ <small>Word balloons</small></h2><p class="tip">${SAY.balloons}</p>`}
      <div class="seg" id="gLang">${[['vi', 'Tiếng Việt'], ['en', 'English'], ['mix', 'Cả hai · Both']].map(([v, t]) => `<button data-v="${v}" class="${G.lang === v ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="seg" id="gLevel">${[['easy', 'Dễ · Easy'], ['mid', 'Vừa · Medium'], ['hard', 'Khó · Hard']].map(([v, t]) => `<button data-v="${v}" class="${G.level === v ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="actions"><button class="btn primary" id="gStart">${over ? '↻ Chơi lại' : '▶ Bắt đầu'}</button></div></div>`;
    o.classList.remove('hidden');
    o.querySelectorAll('#gLang button').forEach(b => b.onclick = () => { G.lang = b.dataset.v; balloonMenu(over); });
    o.querySelectorAll('#gLevel button').forEach(b => b.onclick = () => { G.level = b.dataset.v; balloonMenu(over); });
    $('#gStart').onclick = startGame;
    $('#gStart').focus();
  }
  function hearts() { $('#bHearts').innerHTML = [...Array(5)].map((_, i) => `<i class="${i < G.hearts ? 'on' : ''}">♥</i>`).join(''); }
  function startGame() {
    $('#bOverlay').classList.add('hidden');
    bSky.innerHTML = '';
    Object.assign(G, { running: true, paused: false, score: 0, hearts: 5, list: [], spawnIn: 0.3, t: 0, last: performance.now() });
    $('#bScore').textContent = '0';
    hearts();
    bInput.value = ''; bInput.disabled = false; bInput.focus();
    cancelAnimationFrame(G.raf);
    G.raf = requestAnimationFrame(tick);
  }
  function stopGame() { G.running = false; cancelAnimationFrame(G.raf); }
  function togglePause() {
    if (!G.running) return;
    G.paused = !G.paused;
    $('#bPause').textContent = G.paused ? '▶' : '⏸';
    bSky.classList.toggle('paused', G.paused);
    if (G.paused) { say('paused'); } else { G.last = performance.now(); bInput.focus(); }
  }
  $('#bPause').onclick = togglePause;
  addEventListener('blur', () => { if (current === 'balloons' && G.running && !G.paused) togglePause(); });

  function spawn() {
    const lang = G.lang === 'mix' ? rnd(['vi', 'en']) : G.lang;
    const pool = TYPING.BALLOON_WORDS[lang][G.level].filter(w => !G.list.some(b => VN.plain(b.word)[0] === VN.plain(w)[0] || b.word === w));
    const word = rnd(pool.length ? pool : TYPING.BALLOON_WORDS[lang][G.level]).normalize('NFC');
    const W = bSky.clientWidth;
    const used = G.list.map(b => b.x);
    let x = 0;
    for (let tries = 0; tries < 8; tries++) { x = 50 + Math.random() * (W - 160); if (used.every(u => Math.abs(u - x) > 120)) break; }
    const el = document.createElement('div');
    el.className = 'balloon';
    el.style.setProperty('--c', rnd(COLORS));
    el.innerHTML = `<svg viewBox="0 0 100 150" aria-hidden="true"><path class="str" d="M50 112 C 44 126, 58 134, 50 150"/>
      <path class="body" d="M50 4 C 22 4, 6 28, 6 52 C 6 82, 32 104, 46 110 L 44 116 L 56 116 L 54 110 C 68 104, 94 82, 94 52 C 94 28, 78 4, 50 4 Z"/>
      <ellipse class="shine" cx="32" cy="32" rx="9" ry="15" transform="rotate(25 32 32)"/></svg><span class="bword" lang="${lang}">${esc(word)}</span>`;
    bSky.appendChild(el);
    const b = { word, lang, el, x, y: bSky.clientHeight + 10, phase: Math.random() * 6.28 };
    G.list.push(b);
    place(b);
  }
  function place(b) { b.el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${Math.sin(b.phase) * 4}deg)`; }

  function tick(now) {
    if (!G.running) return;
    G.raf = requestAnimationFrame(tick);
    if (G.paused) return;
    const dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    const H = bSky.clientHeight;
    const base = { easy: 15, mid: 13, hard: 12 }[G.level];
    const rise = H / Math.max(6, base - G.score / 150);          // seconds to cross the sky shrink as the score grows
    G.spawnIn -= dt;
    const maxOn = { easy: 4, mid: 5, hard: 5 }[G.level];
    if (G.spawnIn <= 0 && G.list.length < maxOn) { spawn(); G.spawnIn = Math.max(1.3, 3 - G.score / 400) * (G.level === 'hard' ? 1.3 : 1); }
    for (const b of [...G.list]) {
      b.y -= rise * dt; b.phase += dt * 1.6; b.x += Math.sin(b.phase) * 0.15;
      place(b);
      if (b.y < -170) {
        b.el.remove(); G.list.splice(G.list.indexOf(b), 1);
        G.hearts--; hearts(); SFX.miss();
        $('#bHearts').classList.add('shake'); setTimeout(() => $('#bHearts').classList.remove('shake'), 400);
        if (G.hearts <= 0) return gameOver();
      }
    }
  }
  function popBalloon(b) {
    G.list.splice(G.list.indexOf(b), 1);
    const r = b.el.getBoundingClientRect(), sky = bSky.getBoundingClientRect();
    const cx = r.left - sky.left + r.width / 2, cy = r.top - sky.top + r.height * 0.35;
    b.el.classList.add('popped');
    setTimeout(() => b.el.remove(), 260);
    const c = getComputedStyle(b.el).getPropertyValue('--c');
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('i');
      p.className = 'spark';
      const a = (i / 10) * Math.PI * 2;
      p.style.cssText = `left:${cx}px;top:${cy}px;background:${c};--dx:${Math.cos(a) * 60}px;--dy:${Math.sin(a) * 60}px`;
      bSky.appendChild(p);
      setTimeout(() => p.remove(), 600);
    }
    const pts = 10 * VN.plain(b.word).replace(/ /g, '').length;
    G.score += pts;
    const f = document.createElement('span');
    f.className = 'float'; f.textContent = '+' + pts; f.style.cssText = `left:${cx}px;top:${cy}px`;
    bSky.appendChild(f); setTimeout(() => f.remove(), 900);
    $('#bScore').textContent = G.score;
    SFX.pop();
  }
  bInput.addEventListener('input', () => {
    if (!G.running) return;
    const v = bInput.value.normalize('NFC');
    const typed = v.trim();
    const pt = VN.plain(typed).toLowerCase();
    G.list.forEach(b => b.el.classList.toggle('aim', !!pt && VN.plain(b.word).toLowerCase().startsWith(pt)));
    if (composing || !typed) return;
    const hit = G.list.find(b => VN.canonLine(b.word) === VN.canonLine(typed));
    if (hit) { popBalloon(hit); bInput.value = ''; G.list.forEach(b => b.el.classList.remove('aim')); return; }
    if (/\s$/.test(v)) {
      const tw = typed.split(/\s+/).map(VN.canon);
      const partial = G.list.some(b => { const bw = b.word.split(' ').map(VN.canon); return bw.length > tw.length && tw.every((w, i) => w === bw[i]); });
      if (!partial) { SFX.error(); bInput.value = ''; bInput.classList.add('nope'); setTimeout(() => bInput.classList.remove('nope'), 300); }
    }
  });
  bInput.addEventListener('keydown', e => { if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) SFX.key(); });
  function gameOver() {
    stopGame();
    bInput.disabled = true;
    const k = 'b_' + G.lang + '_' + G.level;
    DB.best[k] = Math.max(DB.best[k] || 0, G.score); save();
    say('balloonsOver');
    setTimeout(() => balloonMenu(true), 400);
  }

  // =====================================================================
  // SPEED TEST (one minute of common words)
  // =====================================================================
  const T = { lang: 'vi', dur: 60 };
  const tInput = $('#tInput');
  attachIme(tInput, () => T.lang === 'vi');
  function openSpeed() {
    screenSay = 'speed';
    leave = () => clearInterval(T.timer);
    resetSpeed();
    setTimeout(() => say('speed'), 200);
  }
  function segInit(id, get, set) {
    const seg = $(id);
    seg.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === String(get()));
      b.onclick = () => { set(b.dataset.v); segInit(id, get, set); };
    });
  }
  function resetSpeed() {
    clearInterval(T.timer);
    segInit('#tLang', () => T.lang, v => { T.lang = v; resetSpeed(); });
    segInit('#tDur', () => T.dur, v => { T.dur = +v; resetSpeed(); });
    const src = TYPING.SPEED_WORDS[T.lang];
    T.words = []; for (let i = 0; i < 400; i++) { let w; do w = rnd(src); while (w === T.words[i - 1]); T.words.push(w.normalize('NFC')); }
    Object.assign(T, { i: 0, ok: 0, bad: 0, chars: 0, started: false, left: T.dur, over: false });
    $('#tInner').innerHTML = T.words.map((w, i) => `<span data-i="${i}">${esc(w)}</span>`).join(' ');
    $('#tWords').scrollTop = 0;
    $('#tResult').classList.add('hidden');
    $('#tTimer').textContent = fmt(T.dur);
    const best = DB.best['t_' + T.lang + '_' + T.dur];
    $('#tBest').innerHTML = best ? `🏆 Cao nhất · Best: <b>${best}</b> từ/phút` : '';
    tInput.value = ''; tInput.disabled = false; tInput.lang = T.lang;
    tInput.placeholder = T.lang === 'vi' ? 'Bật bàn phím tiếng Việt rồi bắt đầu gõ · Start typing to begin' : 'Use the English keyboard, then start typing';
    markCurrent();
    tInput.focus();
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function markCurrent(bad) {
    const sp = $(`#tInner span[data-i="${T.i}"]`);
    $$('#tInner span.cur').forEach(s => s.classList.remove('cur', 'wrongnow'));
    if (!sp) return;
    sp.classList.add('cur');
    sp.classList.toggle('wrongnow', !!bad);
    const box = $('#tWords');
    const top = sp.offsetTop - $('#tInner').offsetTop;
    if (top > box.scrollTop + sp.offsetHeight * 0.5 || top < box.scrollTop) box.scrollTop = top;
  }
  function submitWord(w) {
    const target = T.words[T.i];
    const ok = VN.sameWord(w, target);
    const sp = $(`#tInner span[data-i="${T.i}"]`);
    sp.classList.add(ok ? 'good' : 'wrong');
    if (ok) { T.ok++; T.chars += [...target].length + 1; SFX.word(); } else { T.bad++; SFX.error(); }
    T.i++;
    markCurrent();
  }
  tInput.addEventListener('input', () => {
    if (T.over) return;
    const v = tInput.value.normalize('NFC');
    if (!T.started && v.trim()) {
      T.started = true;
      const end = Date.now() + T.dur * 1000;
      T.timer = setInterval(() => {
        T.left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        $('#tTimer').textContent = fmt(T.left);
        $('#tTimer').classList.toggle('low', T.left <= 10);
        if (T.left <= 0) speedDone();
      }, 200);
    }
    if (!composing && /\s/.test(v)) {
      const parts = v.split(/\s+/);
      const rest = parts.pop();
      parts.filter(Boolean).forEach(submitWord);
      tInput.value = rest;
      return;
    }
    const cur = v.trim();
    markCurrent(cur && !VN.plain(T.words[T.i]).toLowerCase().startsWith(VN.plain(cur).toLowerCase()));
  });
  tInput.addEventListener('keydown', e => { if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && e.key !== ' ') SFX.key(); });
  $('#tRestart').onclick = resetSpeed;
  function speedDone() {
    clearInterval(T.timer);
    T.over = true;
    tInput.disabled = true;
    const mins = T.dur / 60;
    const wpm = Math.round(T.ok / mins);
    const acc = T.ok + T.bad ? Math.round(100 * T.ok / (T.ok + T.bad)) : 0;
    const k = 't_' + T.lang + '_' + T.dur;
    const isBest = wpm > (DB.best[k] || 0);
    if (isBest) DB.best[k] = wpm;
    save();
    SFX.win();
    say('speedDone');
    $('#tResult').innerHTML = `<div class="stats">
      <div class="main"><b>${wpm}</b><small>Từ đúng / phút · WPM</small></div>
      <div><b>${acc}%</b><small>Độ chính xác · Accuracy</small></div>
      <div><b class="g">${T.ok}</b><small>Từ đúng · Correct</small></div>
      <div><b class="r">${T.bad}</b><small>Từ sai · Wrong</small></div>
      <div><b>${Math.round(T.chars / 5 / mins)}</b><small>Ký tự ÷ 5 / phút · CPM÷5</small></div></div>
      ${isBest && wpm ? '<p class="newbest">🏆 Kỷ lục mới! · New best!</p>' : ''}
      <div class="actions"><button class="btn primary" id="tAgain">↻ Thử lại · Try again</button></div>`;
    $('#tResult').classList.remove('hidden');
    $('#tAgain').onclick = resetSpeed;
    $('#tAgain').focus();
  }

  // =====================================================================
  // KEYBOARD SETUP
  // =====================================================================
  let preview = 'vi';
  const sTest = $('#sTest');
  attachIme(sTest, () => true);
  function openSetup() {
    screenSay = 'setup';
    renderSetup();
    setTimeout(() => say('setup'), 200);
  }
  function renderSetup() {
    if (S.os === 'mac' && S.vi === 'vnwin') S.vi = 'telex';
    if (S.vi === 'vnwin') S.ime = 'os';
    save(); refreshBar();
    const rerender = () => { renderSetup(); };
    segInit('#sOs', () => S.os, v => { S.os = v; rerender(); });
    segInit('#sEn', () => S.en, v => { S.en = v; rerender(); });
    segInit('#sVi', () => S.vi, v => { S.vi = v; rerender(); });
    segInit('#sIme', () => S.ime, v => { S.ime = v; rerender(); });
    $('#sVi [data-v="vnwin"]').classList.toggle('hidden', S.os === 'mac');
    $('#sIme [data-v="game"]').disabled = S.vi === 'vnwin';
    segInit('#sPreview', () => preview, v => { preview = v; rerender(); });
    $('#sHow').innerHTML = howTo();
    KB.render($('#sKb'), preview === 'vi' ? viLayout() : S.en, S.os);
    checkTest();
  }
  function howTo() {
    const win = S.os === 'win';
    const viName = { telex: win ? 'Vietnamese Telex' : 'Telex', vni: win ? 'Vietnamese Number Key-based' : 'VNI', vnwin: 'Vietnamese' }[S.vi];
    let vi;
    if (gameIme()) vi = `<h4>🎮 Bộ gõ ${methodName()} của trò chơi</h4><p>Không cần cài gì: trò chơi tự thêm dấu khi bạn gõ ${methodName()}. <b>Hãy tắt bàn phím tiếng Việt của máy</b> để không bị thêm dấu hai lần.</p>
      <p class="en">No install needed: the game adds the accents itself. Turn off your computer's own Vietnamese keyboard so accents aren't added twice.</p>`;
    else if (win) vi = `<h4>🇻🇳 Bật tiếng Việt trên Windows</h4><ol>
      <li>Mở <b>Settings</b> (Cài đặt) → <b>Time &amp; language</b> → <b>Language &amp; region</b>.</li>
      <li>Bấm <b>Add a language</b>, chọn <b>Tiếng Việt (Vietnamese)</b>.</li>
      <li>Bấm <b>…</b> cạnh Tiếng Việt → <b>Language options</b> → <b>Add a keyboard</b> → chọn <b>${viName}</b>.</li>
      <li>Nhấn <kbd>⊞ Win</kbd> + <kbd>Space</kbd> để đổi giữa tiếng Anh và tiếng Việt.</li></ol>
      ${S.vi !== 'vnwin' ? '<p class="note">Windows 10 không có sẵn Telex và VNI: hãy cài <b>UniKey</b> hoặc <b>EVKey</b> (nhấn <kbd>Ctrl</kbd>+<kbd>Shift</kbd> để bật/tắt), hoặc chọn <b>Bộ gõ của trò chơi</b>.</p>' :
        '<p class="note">Bàn phím Vietnamese: các chữ ă â ê ô đ ư ơ nằm ở hàng số; gõ nguyên âm trước rồi nhấn phím dấu (5–9).</p>'}`;
    else vi = `<h4>🇻🇳 Bật tiếng Việt trên Mac</h4><ol>
      <li>Mở <b>System Settings</b> (Cài đặt hệ thống) → <b>Keyboard</b> (Bàn phím).</li>
      <li>Ở mục <b>Text Input</b>, bấm <b>Edit…</b> rồi bấm <b>+</b>.</li>
      <li>Chọn <b>Vietnamese</b> (Tiếng Việt) → <b>${viName}</b> → <b>Add</b>.</li>
      <li>Nhấn <kbd>control</kbd> + <kbd>space</kbd> (hoặc phím <kbd>🌐 fn</kbd>) để đổi bàn phím.</li></ol>`;
    const enHelp = win
      ? { us: 'Bàn phím <b>US</b> là bàn phím tiếng Anh thông thường.', uk: 'Bàn phím <b>UK</b>: chọn <b>English (United Kingdom)</b> trong Language &amp; region. Chữ é: <kbd>AltGr</kbd>+<kbd>E</kbd>.',
          intl: 'Thêm bàn phím <b>United States-International</b> trong English → Language options. Phím <kbd>\'</kbd> <kbd>"</kbd> <kbd>`</kbd> <kbd>~</kbd> <kbd>^</kbd> là phím dấu: nhấn phím dấu rồi chữ (\' + e = é). Muốn gõ dấu nháy, nhấn <kbd>\'</kbd> rồi <kbd>Space</kbd>.' }[S.en]
      : { us: 'Dùng bàn phím <b>ABC</b> hoặc <b>U.S.</b>', uk: 'Dùng bàn phím <b>British</b>.', intl: 'Dùng bàn phím <b>U.S. International – PC</b>.' }[S.en] +
        ' Trên Mac, gõ chữ có dấu bằng <kbd>⌥ option</kbd>: <kbd>⌥</kbd>+<kbd>E</kbd> rồi <kbd>E</kbd> = é. Hoặc giữ phím chữ để chọn.';
    return `<div class="how-vi">${vi}</div><div class="how-en"><h4>🇬🇧 Bàn phím tiếng Anh · English keyboard</h4><p>${enHelp}</p></div>`;
  }
  function checkTest() {
    const v = sTest.value.normalize('NFC');
    const msg = $('#sTestMsg');
    const target = 'Tiếng Việt';
    if (!v.trim()) { msg.className = 'testmsg'; msg.textContent = ''; return; }
    if (VN.canonLine(v) === VN.canonLine(target)) { msg.className = 'testmsg ok'; msg.textContent = '✓ Bàn phím tiếng Việt đã sẵn sàng! · Your Vietnamese keyboard works!'; if (!checkTest.said) { checkTest.said = true; say('setupOk'); SFX.line(); } return; }
    checkTest.said = false;
    const raw = target.split(' ').map(w => VN.keysFor(w, S.vi).join('')).join(' ');
    const rawAny = ['telex', 'vni'].map(sc => target.split(' ').map(w => VN.keysFor(w, sc).join('')).join(' '));
    if ([raw, ...rawAny].some(r => r.toLowerCase().startsWith(v.toLowerCase())) && v.length >= 4 && !VN.hasVietnamese(v)) {
      msg.className = 'testmsg bad';
      msg.innerHTML = '✗ Chữ chưa có dấu – bàn phím tiếng Việt chưa bật. · Vietnamese keyboard is not on.';
      if (!checkTest.warned) { checkTest.warned = true; say('setupRaw'); }
      return;
    }
    msg.className = 'testmsg';
    const keys = target.split(' ').map(w => VN.keysFor(w, S.vi).map(k => KB.show(k)).join(' ')).join('  ␣  ');
    msg.innerHTML = `Gõ lần lượt · Press: <code>${esc(keys)}</code>`;
  }
  sTest.addEventListener('input', checkTest);

  // ---------- start ----------
  refreshBar();
  go('home');
})();
