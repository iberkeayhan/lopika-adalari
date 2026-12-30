/* Açılış: gece denizinden çıkan ışık tohumu feneri yakar, adalar ve arkadaşlar uyanır, logo kurulur.
   Ses için ilk dokunuş gerektiğinden önce "Başla" ekranı durur. Bir kez izlendikten sonra Başla doğrudan haritayı açar. */
(() => {
  const $ = id => document.getElementById(id), sec = $('giris'), cv = $('gCiz'), cx = cv.getContext('2d'), p = new Art.Pen(cx), TAU = Math.PI * 2, KEY = 'lopika1-giris';
  let seen = false, st = 'yok', W = 0, H = 0, S = 1, D = 1, t0 = 0, raf = 0, bg = null, stop = null, hit = {}, last = 0, sparks = [];
  try { seen = !!localStorage.getItem(KEY); } catch (e) { /* bellek kapalı */ }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = k => { k = cl(k); return k * k * (3 - 2 * k); }, back = k => { k = cl(k); return k <= 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };
  const ISLE = [['koyu', 0], ['orman', 1], ['kar', 2], ['bahce', 3]], minis = {}, B = 60 / 132; /* bir vuruş, saniye */
  const T = { yak: 4 * B, ada: 8 * B, dost: 9 * B, logo: 12 * B, son: 15 * B, bit: 20 * B };

  function size() {
    D = Math.min(2, devicePixelRatio || 1); const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; cv.width = w * D; cv.height = h * D; S = Math.min(h / (h < 480 ? 620 : 760), w / 640); W = w / S; H = h / S; bg = null;
  }
  const tall = () => W < 860, sea = () => H * (tall() ? .53 : .57), row = () => H - (tall() ? 200 : 118);
  /* durağan arka plan bir kez çizilir */
  function back0() {
    bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const c = bg.getContext('2d'), q = new Art.Pen(c), y = sea(); c.scale(S * D, S * D);
    c.fillStyle = Scenes.lin(c, 0, y, '#5cc3e8', '#a9e3ee', '#ffe9c4'); c.fillRect(0, 0, W, y + 2);
    q.glow(W * .82, y * .34, 210, '#fff3b0', .9); q.el('#fff2b2', W * .82, y * .34, 46);
    for (const [a, b, s] of [[.1, .5, .8], [.32, .78, .6], [.66, .7, .7], [.95, .66, .9]]) Scenes.puff(q, W * a, y * b, s, '#ffffff', '#cfe6f2', a * 9 | 0);
    c.fillStyle = Scenes.lin(c, y, H, '#2f9fcb', '#45bfd0', '#7fdcd2'); c.fillRect(0, y, W, H - y); c.fillStyle = '#ffffff70'; c.fillRect(0, y - 1.5, W, 3);
    const g = row(); q.f('#f3d59a', c => { c.moveTo(-20, H + 20); c.lineTo(-20, g + 10); c.bezierCurveTo(W * .2, g - 34, W * .32, g - 22, W * .5, g - 30); c.bezierCurveTo(W * .7, g - 38, W * .85, g - 14, W + 20, g + 4); c.lineTo(W + 20, H + 20); c.closePath(); });
    for (let i = 0; i < 40; i++) q.dot(i % 2 ? '#e3bd7c' : '#fbe6b8', Islands.rnd(i) * W, g + 22 + Islands.rnd(i + 5) * (H - g - 26), 5, 2);
  }
  function isle(id, x, y, s, k, t) {
    if (k <= 0) return; const M = minis[id] || (minis[id] = {}), Q = Math.min(2.2, S * D * s); if (!M.q0 || Math.abs(M.q0 - Q) > .05) { M.q0 = Q; LopikaUI.isle(M, id, Q); }
    const c = cx; p.at(x, y, () => { c.globalAlpha = .4 * cl(k * 2); p.dot('#0f5f86', 4, 56, 124 * Math.min(1, k), 26); c.globalAlpha = 1; c.save(); c.beginPath(); c.rect(-170, -260, 340, 330); c.clip(); c.translate(0, (1 - k) * 250 + Math.sin(t * 1.3 + x) * 3); Art.stamp(p, M); c.restore();
      c.globalAlpha = .75; p.s('#eafff8', 5, c => c.ellipse(0, 52, Math.max(1, 122 * Math.min(1.1, k) + Math.sin(t * 2 + x) * 4), 26, 0, .1, Math.PI - .1)); c.globalAlpha = 1; }, 0, s);
  }
  const places = () => tall() ? [[.17, .02, .62], [.84, .02, .62], [.13, .16, .72], [.87, .16, .72]] : [[.12, .03, .8], [.31, -.005, .6], [.7, -.005, .6], [.885, .03, .8]];
  const lamp = () => { const s = tall() ? .92 : 1; return { x: W / 2, y: sea() + H * (tall() ? .04 : .03), s, lx: W / 2 - 10 * s, ly: sea() + H * (tall() ? .04 : .03) - 122 * s }; };

  function draw(now) {
    const t = now / 1000, bos = st === 'bekle' && !seen, run = st === 'oyna', q = run ? (now - t0) / 1000 : bos ? 0 : 99, c = cx, F = lamp(), day = ez((q - T.yak) / (4.4 * B)), y0 = sea();
    if (!bg) back0(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(S * D, 0, 0, S * D, 0, 0);
    c.lineCap = 'round'; c.strokeStyle = '#eafff8'; c.lineWidth = 3; for (let y = y0 + 22, r = 0; y < row() - 40; y += 34, r++) for (let i = 0; i < W / 210 + 1; i++) { const a = i * 210 + (r % 2) * 100 - 40 + Math.sin(t * .6 + y) * 14; c.globalAlpha = .28 + Math.sin(t * 1.3 + r + i) * .16; c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo(a + 13, y - 7, a + 26, y); c.quadraticCurveTo(a + 39, y - 7, a + 52, y); c.stroke(); } c.globalAlpha = 1;
    const P = places(); ISLE.forEach(([id], i) => isle(id, P[i][0] * W, y0 + H * P[i][1], P[i][2], back((q - T.ada - i * .22) / .6), t));
    isle('koy', F.x, F.y, F.s, 1, t);
    if (day < 1) {
      c.globalAlpha = 1 - day; c.fillStyle = '#17184fd6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { c.globalAlpha = (1 - day) * (.5 + Math.sin(t * 2 + i * 1.7) * .4); p.dot('#fff6cf', Islands.rnd(i) * W, Islands.rnd(i + 60) * y0 * .92, 1.6 + Islands.rnd(i + 9) * 1.8); } c.globalAlpha = 1;
    }
    /* fener ışığı */
    if (q >= T.yak) {
      const on = ez((q - T.yak) / .25), a = -.5 + Math.sin((q > 90 ? t * .8 : (q - T.yak) * 2.1)) * .9; c.save(); c.globalCompositeOperation = 'screen'; c.translate(F.lx, F.ly);
      for (const d of [0, Math.PI]) { c.save(); c.rotate(d + a * .45); const g = c.createLinearGradient(0, 0, W * .7, 0), k = on * (.2 + .5 * (1 - day)); g.addColorStop(0, `rgba(255,236,150,${k})`); g.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -5); c.lineTo(W * .7, -80); c.lineTo(W * .7, 80); c.lineTo(0, 5); c.fill(); c.restore(); }
      c.restore(); p.glow(F.lx, F.ly, (90 - 38 * day) * on + (1 - ez((q - T.yak) / .5)) * 190, '#ffe27a', .85 - .35 * day);
    }
    /* tohumun yolu */
    if (q < T.yak) {
      const k = bos ? 0 : ez(q / T.yak), bx = W * (tall() ? .24 : .3), by = y0 + (row() - y0) * .45, m = 1 - k, sx = m * m * bx + 2 * m * k * (W * .12) + k * k * F.lx + Math.sin(k * 9) * 30 * k * m * 4, sy = m * m * by + 2 * m * k * (y0 * .16) + k * k * F.ly + (bos ? Math.sin(t * 2) * 6 : 0);
      if (run && now - last > 26) { last = now; sparks.push([sx, sy, now, Math.random() * 40 - 20]); }
      c.globalAlpha = .5 + Math.sin(t * 3) * .15; p.s('#ffe9a0', 4, c => c.ellipse(bx, by + 26, 46 + Math.sin(t * 3) * 6, 10, 0, 0, TAU)); c.globalAlpha = 1; Art.seed(p, sx, sy, t, 1.25 + Math.sin(t * 5) * .06);
    }
    sparks = sparks.filter(a => now - a[2] < 900); for (const [x, y, s, v] of sparks) { const k = (now - s) / 900; c.globalAlpha = 1 - k; p.f('#ffe27a', c => Art.star(c, x + v * k, y + k * 40, 8 * (1 - k) + 1, 4, .4)); } c.globalAlpha = 1;
    /* arkadaşlar */
    const L = Heroes.LIST, n = tall() ? 4 : 8, gap = Math.min(tall() ? 146 : 124, (W - (tall() ? 60 : 150)) / n), hs = tall() ? .92 : Math.min(.86, gap / 128);
    L.forEach((h, i) => {
      const k = cl((q - T.dost - i * .17) / .55); if (k <= 0) return; if (run && k < 1 && !hit[i]) { hit[i] = 1; Sound.sfx.pop(); }
      const r = i / n | 0, x = W / 2 + (i % n - (n - 1) / 2) * gap + (r ? 0 : tall() ? 10 : 0) + (st === 'oyna' ? 0 : Math.sign(i % n - (n - 1) / 2) * (tall() ? 24 : 52)), gy = row() + (tall() ? 40 + r * 125 : 72 + (i % 2) * 14), b = run && q > T.dost ? Math.abs(Math.sin((q / B) * Math.PI + (i % 2) * Math.PI / 2)) * 15 : Math.max(0, Math.sin(t * 2.2 + i * 1.3)) * 5, z = Math.sin(k * Math.PI) * 130 + (k < 1 ? (1 - k) * -160 : b);
      c.globalAlpha = .22; p.dot('#5a3a1c', x, gy + 3, 40 - z * .06, 8); c.globalAlpha = 1; p.at(x, gy - z, () => Heroes.lit(p, h.id, { t: t + i, mood: q > T.son ? 'joy' : 'glad', hat: 'yok' }), Math.sin((q > 90 ? t * 1.4 : q / B * Math.PI / 2) + i) * .05, hs);
    });
    /* logo */
    if (q > T.logo) { const s = Math.min(W * .9, tall() ? 620 : 640, H * 1.02) / 1010; p.at(W / 2, tall() ? H * .2 : H * .21, () => LopikaLogo.draw(c, { t, lit: ez((q - T.logo - .7) / .3), band: back((q - T.logo - 1) / .4), in: i => back((q - T.logo - i * .16) / .4) }), 0, s); }
    if (run) for (let i = 0; i < 6; i++) if (q > T.logo + i * .16 && !hit['l' + i]) { hit['l' + i] = 1; Sound.sfx.tap(); }
    if (q > T.son && q < T.son + 2.4) for (let i = 0; i < 34; i++) { const k = (q - T.son) / 2.4, a = Islands.rnd(i) * TAU, v = 200 + Islands.rnd(i + 3) * 360; c.globalAlpha = 1 - k; p.at(W / 2 + Math.cos(a) * v * Math.sqrt(k) * 1.4, H * .22 + Math.sin(a) * v * Math.sqrt(k) + 320 * k * k, () => p.f(['#ffcf3f', '#ef5d73', '#7cc46a', '#a583e0'][i % 4], c => Art.star(c, 0, 0, 11, 6, .68)), a + k * 5); } c.globalAlpha = 1;
    if (run && q > T.son + .15 && !hit.ses) { hit.ses = 1; Sound.speak('Hadi, birlikte gezelim!', { who: 'nuba' }); }
    if (run && q > T.bit) end();
  }
  const loop = n => { if (st === 'yok') return; try { draw(n); } catch (e) { end(); throw e; } raf = requestAnimationFrame(loop); };
  const ui = () => { $('gBas').hidden = st !== 'bekle'; $('gGec').hidden = st !== 'oyna'; $('gBas').classList.toggle('orta', !seen); $('gBas').classList.toggle('dik', seen && tall()); };
  function open(play) { cancelAnimationFrame(raf); sec.hidden = false; sec.classList.remove('git'); st = 'bekle'; hit = {}; sparks = []; size(); if (play) start(); else ui(); raf = requestAnimationFrame(loop); }
  function start() { st = 'oyna'; hit = {}; t0 = performance.now(); Sound.hush(); Sound.cast(['nuba']); stop = Sound.intro(B); ui(); }
  function end() {
    if (st === 'git' || st === 'yok') return; const run = st === 'oyna'; if (stop) { stop(); stop = null; } seen = true; try { localStorage.setItem(KEY, 1); } catch (e) { /* bellek kapalı */ }
    if (run && performance.now() - t0 < T.son * 1000) Sound.sfx.whoosh(); st = 'git'; ui(); sec.classList.add('git'); setTimeout(() => { sec.hidden = true; st = 'yok'; bg = null; }, calm ? 0 : 480);
  }
  $('gBas').addEventListener('click', () => { if (st !== 'bekle') return; Sound.unlock(); if (seen || calm) { Sound.sfx.up(); end(); } else start(); });
  $('gGec').addEventListener('click', end); cv.addEventListener('pointerup', () => { if (st === 'oyna' && performance.now() - t0 > 350) end(); });
  $('oIntro').addEventListener('click', () => { $('settings').hidden = true; Sound.unlock(); open(true); });
  addEventListener('resize', () => { if (st !== 'yok') { size(); ui(); } }); if (window.ResizeObserver) new ResizeObserver(() => { if (st !== 'yok' && Math.abs(cv.clientWidth * D - cv.width) > 1) size(); }).observe(cv);
  addEventListener('keydown', e => { if (st === 'yok') return; e.stopImmediatePropagation(); if (e.key === 'Escape' && st === 'oyna') end(); }, true);
  /* haritadaki başlık da aynı logo */
  const mark = () => { const h = document.querySelector('#mapTop h1'); h.innerHTML = `<img alt="Lopika Adaları" src="${LopikaLogo.image(720)}">`; };
  (document.fonts && document.fonts.load ? document.fonts.load('800 40px "Baloo 2"', 'Adaları') : Promise.resolve()).then(mark, mark);
  for (const [id, k] of [['gGec', 'gec']]) LopikaUI.ic(id, k);
  window.__giris = { open, get st() { return st; }, T, frame(q) { cancelAnimationFrame(raf); st = 'oyna'; t0 = performance.now() - q * 1000; hit = new Proxy({}, { get: () => 1, set: () => true }); draw(performance.now()); } };
  if (location.hash !== '#harita') open(); else sec.hidden = true;
})();
