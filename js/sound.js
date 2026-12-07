// Soft, short sound effects (Web Audio, nothing loud) and the Vietnamese voice.
const SFX = (() => {
  let ctx = null, master = null, on = true;
  function init() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }
  function tone(freq, t0, dur, { type = 'sine', vol = 0.2, glide = 0 } = {}) {
    if (!ctx || !on) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const now = () => { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx ? ctx.currentTime : 0; };
  return {
    init,
    set enabled(v) { on = v; }, get enabled() { return on; },
    key() { const t = now(); tone(1400 + Math.random() * 200, t, 0.03, { type: 'triangle', vol: 0.025 }); },
    error() { const t = now(); tone(220, t, 0.14, { type: 'triangle', vol: 0.09, glide: 0.8 }); },
    word() { const t = now(); tone(880, t, 0.12, { vol: 0.06 }); tone(1320, t + 0.06, 0.16, { vol: 0.05 }); },
    line() { const t = now(); [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.08, 0.3, { vol: 0.08 })); },
    win() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.45, { vol: 0.09 })); tone(1568, t + 0.5, 0.6, { vol: 0.03 }); },
    pop() { const t = now(); tone(600, t, 0.09, { vol: 0.1, glide: 2.2 }); tone(1800, t + 0.02, 0.05, { type: 'triangle', vol: 0.03 }); },
    miss() { const t = now(); tone(330, t, 0.25, { vol: 0.06, glide: 0.6 }); },
    tick() { const t = now(); tone(1000, t, 0.04, { vol: 0.04 }); },
  };
})();

// Voice: pre-recorded neural voice files when present, else the browser's own voice.
const VOICE = (() => {
  let on = true, audio = null, voices = [];
  const load = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
  if (window.speechSynthesis) { load(); speechSynthesis.onvoiceschanged = load; }
  const pick = lang => {
    const want = lang === 'vi' ? /^vi/i : /^en/i;
    const list = voices.filter(v => want.test(v.lang));
    return list.find(v => /natural|neural|online|premium|enhanced/i.test(v.name)) || list.find(v => lang === 'en' && /GB/i.test(v.lang)) || list[0];
  };
  function stop() {
    if (audio) { audio.pause(); audio = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  function say(text, lang = 'vi') {
    if (!on || !text) return;
    stop();
    const file = (window.VOICE_FILES || {})[lang + '|' + text];
    if (file) {
      audio = new Audio('assets/voice/' + file);
      audio.volume = 0.9;
      audio.play().catch(() => {});
      return;
    }
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    const v = pick(lang);
    if (v) u.voice = v;
    u.lang = lang === 'vi' ? 'vi-VN' : 'en-GB';
    u.rate = lang === 'vi' ? 0.95 : 0.9;
    speechSynthesis.speak(u);
  }
  const hasVi = () => !!(window.VOICE_FILES && Object.keys(window.VOICE_FILES).some(k => k.startsWith('vi|'))) || !!pick('vi');
  return { say, stop, hasVi, set enabled(v) { on = v; if (!v) stop(); }, get enabled() { return on; } };
})();
