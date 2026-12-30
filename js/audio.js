/* Müzik ve efektler anlık üretilir. Konuşmalar js/voice.js içindeki hazır kayıtlardan çalınır. */
const Sound = (() => {
  let ac, out, mus, step = 0, timer, root = 0;
  const opt = { sfx: true, music: true, voice: true };
  const hz = n => 261.63 * 2 ** (n / 12), PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  const init = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = opt.music ? .22 : 0; mus.connect(ac.destination); }
    if (ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {});
    if (!timer) timer = setInterval(tick, 230);
    return true;
  };
  const tone = (f, d = .2, type = 'sine', v = .3, at = 0, to = 0, dst) => {
    if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(dst || out); o.start(t); o.stop(t + d + .03);
  };
  const noise = (d, f, v = .25, at = 0, q = 1) => {
    if (!ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l).connect(g).connect(out); s.start(ac.currentTime + at);
  };
  // Her adanın ezgisi kendi kök sesinden ve adım tohumundan türetilir
  /* Açılış ezgisi: bu oyun için yazıldı. [vuruş, nota, uzunluk] ; 0 = do */
  let held = false;
  const EZGI = [[0, 2, 1], [1, 9, 1], [2, 14, 1], [3, 16, .5], [3.5, 18, .5], [4, 21, 1], [5, 18, 1], [6, 16, 1], [7, 14, .5], [7.5, 16, .5], [8, 18, .5], [8.5, 21, .5], [9, 23, 1], [10, 21, .5], [10.5, 18, .5], [11, 16, .5], [11.5, 14, .5], [12, 16, .5], [12.5, 18, .5], [13, 21, 1], [14, 23, .5], [14.5, 25, .5], [15, 26, 3], [15, 21, 3], [15, 18, 3]];
  const BAS = [[4, -1], [5, 6], [6, -1], [7, 6], [8, -5], [9, 2], [10, -3], [11, 4], [12, -5], [13, -3], [14, -3], [15, 2]];
  const intro = B => {
    if (!opt.music || !init()) return () => {}; held = true; const g = ac.createGain(); g.gain.value = .62; g.connect(ac.destination);
    for (const [b, n, d] of EZGI) { tone(hz(n), d * B * 1.5 + .15, 'triangle', .3, b * B, 0, g); tone(hz(n + 12), .3, 'sine', .13, b * B, 0, g); if (b >= 8) tone(hz(n - 5), d * B + .1, 'sine', .09, b * B, 0, g); }
    for (const [b, n] of BAS) { tone(hz(n - 12), B * .9, 'triangle', .36, b * B, 0, g); if (b < 15) for (const k of [0, 7, 12]) tone(hz(n + k), .16, 'triangle', .09, (b + .5) * B, 0, g); }
    if (opt.sfx) { noise(1.2, 500, .16, 0, .6); for (let b = 8; b < 15; b++) { tone(130, .16, 'sine', .4, b * B, 48, g); noise(.05, 5200, .16, (b + .5) * B); } noise(.9, 6000, .16, 15 * B); }
    return () => { held = false; g.gain.setTargetAtTime(0, ac.currentTime, .22); setTimeout(() => g.disconnect(), 1500); };
  };
  const tick = () => {
    if (!opt.music || document.hidden || !ac || held) return;
    const bar = step >> 3, r = Math.abs(Math.sin((step % 64) * 12.9 + root * 7.3) * 9973) % 1;
    if (step % 8 === 0) tone(hz([0, 5, 7, 3 + (root % 2) * 2][bar % 4] + root - 24), 1.5, 'triangle', .5, 0, 0, mus);
    if (step % 2 === 0 ? r < .75 : r < .28) tone(hz(PENTA[(r * 97 | 0) % 7] + root), .55, 'sine', .42, 0, 0, mus);
    if (step % 8 === 4) tone(hz(PENTA[(bar * 3) % 5] + root + 12), .35, 'triangle', .13, 0, 0, mus);
    step++;
  };
  const fx = {
    tap: () => tone(520, .08, 'sine', .25, 0, 700), pop: () => tone(300, .12, 'sine', .35, 0, 900), up: () => [0, 4, 7].forEach((n, i) => tone(hz(n + 12), .16, 'sine', .3, i * .07)),
    note: i => { tone(hz(PENTA[i % 8] + 12), .6, 'triangle', .4); tone(hz(PENTA[i % 8] + 24), .3, 'sine', .12); },
    crystal: i => { tone(hz(PENTA[i % 8] + 24), 1.3, 'sine', .3); tone(hz(PENTA[i % 8] + 31.1), .9, 'sine', .1); },
    boing: (i = 0) => tone(130 + i * 40, .4, 'triangle', .45, 0, 420 + i * 90), horn: () => { tone(147, .7, 'sawtooth', .12); tone(220, .7, 'sawtooth', .08); },
    dance: () => [0, 7, 4, 9].forEach((n, i) => tone(hz(n + 12), .12, 'square', .09, i * .11)), lamp: () => { tone(700, .05, 'square', .12); tone(hz(16), .5, 'sine', .25, .06); },
    whoosh: () => { noise(.5, 900, .4); tone(300, .5, 'sine', .15, 0, 1300); }, kettle: () => { noise(.8, 2600, .22, 0, 5); tone(900, .9, 'sine', .12, 0, 1700); },
    grow: () => tone(260, .4, 'sine', .3, 0, 780), spin: () => { for (let i = 0; i < 9; i++) tone(hz(PENTA[i % 5] + 7 + (i >> 2)), .2, 'triangle', .2, i * .28); },
    munch: () => { for (let i = 0; i < 3; i++) noise(.08, 700, .7, i * .13); }, cuckoo: () => { for (let i = 0; i < 2; i++) { tone(hz(16), .2, 'sine', .35, i * .6); tone(hz(12), .3, 'sine', .35, .25 + i * .6); } },
    drum: i => { tone([110, 150, 90][i % 3], .25, 'sine', .7, 0, 60); noise(.05, 400, .4); }, hide: () => { tone(500, .2, 'sine', .25, 0, 200); }, magic: () => [0, 4, 7, 12, 16, 19].forEach((n, i) => tone(hz(n + 12), .5, 'sine', .2, i * .07)),
    snow: () => { noise(.12, 1800, .5); noise(.12, 1300, .4, .12); }, splash: () => { noise(.5, 1100, .5); tone(400, .3, 'sine', .2, 0, 150); }, fire: () => { noise(.6, 500, .5); }, drip: () => { tone(1100, .1, 'sine', .3, 0, 500); tone(1300, .12, 'sine', .15, .22, 700); },
    train: () => { for (let i = 0; i < 12; i++) noise(.06, i % 2 ? 500 : 800, .4, i * .3); }, dig: () => { for (let i = 0; i < 3; i++) noise(.1, 350, .8, i * .16); tone(hz(24), .4, 'sine', .2, .5); }, chime: () => [4, 0, 2, 7, 5].forEach((n, i) => tone(hz(PENTA[n] + 24), 1, 'sine', .16, i * .13)),
    no: () => tone(240, .22, 'sine', .25, 0, 180), seed: () => [7, 12, 19].forEach((n, i) => tone(hz(n + 12), .25, 'triangle', .22, i * .06)), task: () => [0, 4, 7, 12].forEach((n, i) => tone(hz(n + 12), .3, 'triangle', .3, i * .1)),
    win: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(hz(n + 12), .35, 'triangle', .3, i * .13)), brush: () => tone(500 + Math.random() * 200, .05, 'sine', .08), spray: () => noise(.26, 2400, .22, 0, .8), stir: () => { noise(.14, 600, .5, 0, 2); tone(260 + Math.random() * 80, .1, 'sine', .12); }, bell: () => { for (const n of [12, 19, 24, 28.2]) tone(hz(n), 1.8, 'sine', .16); }, gulp: () => { tone(300, .12, 'sine', .4, 0, 140); tone(220, .14, 'sine', .4, .14, 90); },
    photo: () => { noise(.06, 3000, .5); noise(.08, 2000, .4, .1); },
  };
  const sfx = new Proxy(fx, { get: (o, k) => (...a) => { if (opt.sfx && init() && o[k]) o[k](...a); } });
  /* Seslendirme: metnin hazır kaydı varsa onu çalar, yoksa cihazın Türkçe sesini dener.
     speak(metin | [metinler], { soft: konuşma sürüyorsa hiç araya girme, queue: sıraya ekle }) */
  const V = () => window.LopikaVoice || {}, buf = {}, bank = window.LopikaCast = window.LopikaCast || {}, asked = {}; let last = '', line = [], cur = null, busy = 0;
  /* karakterlerin kendi sesleri: js/ses/<ad>.js dosyaları, karakter sahneye girince arka planda yüklenir */
  const cast = ids => { for (const k of ids) if (!bank[k] && !asked[k]) { asked[k] = 1; const s = document.createElement('script'); s.src = 'js/ses/' + k + '.js'; s.async = true; s.onerror = () => { asked[k] = 0; s.remove(); }; document.head.append(s); } };
  const bytes = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  const duck = on => { if (mus) mus.gain.setTargetAtTime(!opt.music ? 0 : on ? .07 : .22, ac.currentTime, .12); };
  const hush = () => { line = []; busy++; if (cur) { try { cur.stop(); } catch (e) { /* bitmiş */ } cur = null; } if (window.speechSynthesis) speechSynthesis.cancel(); duck(false); };
  const synth = (txt, done) => { const S = window.speechSynthesis, v = S && S.getVoices().find(v => /^tr/i.test(v.lang)); if (!v) return done(); const u = new SpeechSynthesisUtterance(txt); u.voice = v; u.lang = 'tr-TR'; u.rate = .95; u.pitch = 1.2; u.onend = u.onerror = done; S.speak(u); };
  const next = () => {
    if (!line.length) { cur = null; duck(false); return; } const [txt, who] = line.shift(), me = busy, own = who && bank[who] && bank[who][txt], data = own || V()[txt], key = (own ? who : '') + '|' + txt, go = () => { if (me === busy) next(); }; cur = { stop() {} }; duck(true);
    if (!data) return synth(txt, go);
    const play = b => { if (me !== busy) return; const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; g.gain.value = 1; n.connect(g).connect(ac.destination); n.onended = go; n.start(); cur = n; };
    last = key; if (buf[key]) play(buf[key]); else ac.decodeAudioData(bytes(data)).then(b => { buf[key] = b; play(b); }, go);
  };
  const speak = (txt, o = {}) => { try { if (!opt.voice || !init()) return; const l = [].concat(txt).filter(Boolean).map(q => [q, o.who]); if (cur && o.soft) return; if (cur && o.queue) { if (line.length < 4) line.push(...l); return; } hush(); line = l; next(); } catch (e) { /* ses yok */ } };
  return { intro, sfx, opt, speak, hush, cast, get last() { return last; }, get talking() { return !!cur; }, unlock: init, sleep(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); }, setRoot(r) { root = r; }, music(on) { opt.music = on; if (mus) mus.gain.value = on ? .22 : 0; } };
})();
