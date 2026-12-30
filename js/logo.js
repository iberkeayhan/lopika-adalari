/* Lopika Adaları logosu: harfler elle çizilmiş yollardır, İ bir deniz feneri, noktası ışık tohumu */
const LopikaLogo = (() => {
  const TAU = Math.PI * 2, ink = '#33204f', W = 54;
  /* [genişlik, yol] ; taban çizgisi y = 0, harf boyu 200 */
  const G = {
    L: [76, c => { c.moveTo(0, -173); c.lineTo(0, -27); c.lineTo(74, -27); }],
    O: [134, c => c.ellipse(67, -100, 67, 73, 0, 0, TAU)],
    P: [88, c => { c.moveTo(0, -27); c.lineTo(0, -173); c.lineTo(36, -173); c.bezierCurveTo(104, -173, 104, -82, 36, -82); c.lineTo(6, -82); }],
    I: [22, null],
    K: [84, c => { c.moveTo(0, -173); c.lineTo(0, -27); c.moveTo(78, -173); c.lineTo(8, -98); c.lineTo(82, -27); }],
    A: [100, c => { c.moveTo(0, -27); c.lineTo(50, -173); c.lineTo(100, -27); c.moveTo(20, -66); c.lineTo(80, -66); }]
  };
  const COL = { L: ['#ffd84f', '#f79a2e'], O: ['#ff9d6b', '#ec5570'], P: ['#a5e06c', '#3fa35f'], K: ['#d3a2f5', '#8a5bd0'], A: ['#ffd84f', '#f79a2e'] };
  const WORD = [['L', 5, -.05], ['O', -6, .03], ['P', 6, -.03], ['I', 0, 0], ['K', 4, .03], ['A', -2, .05]], GAP = 74;
  let X = 0; const POS = WORD.map(([k]) => { const x = X; X += G[k][0] + GAP; return x; }), WIDE = X - GAP; /* harflerin toplam eni */
  const star = (c, r, k) => { for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, q = i % 2 ? r * k : r; i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  const tower = c => { c.moveTo(-24, -128); c.lineTo(24, -128); c.lineTo(36, 0); c.lineTo(-36, 0); c.closePath(); };
  const st = (c, col, w, path, dy = 0) => { c.save(); c.translate(0, dy); c.beginPath(); path(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.restore(); };
  function letter(c, k, pass, lit) {
    if (k === 'I') {
      const S = q => { c.save(); c.translate(0, -172); q(); c.restore(); };
      if (pass === 0) { st(c, ink, 34, tower, 11); st(c, ink, 34, tower); c.fillStyle = ink; c.fill(); S(() => { st(c, ink, 34, c => star(c, 30, .7), 9); st(c, ink, 34, c => star(c, 30, .7)); }); return; }
      if (pass === 1) { st(c, '#fffaf0', 13, tower); S(() => st(c, '#fffaf0', 13, c => star(c, 30, .7))); return; }
      c.save(); c.beginPath(); tower(c); c.fillStyle = '#fffaf0'; c.fill(); c.clip();
      c.fillStyle = '#ef5d73'; for (const y of [-128, -76, -24]) { c.beginPath(); c.moveTo(-40, y); c.quadraticCurveTo(0, y + 8, 40, y); c.lineTo(40, y + 27); c.quadraticCurveTo(0, y + 35, -40, y + 27); c.closePath(); c.fill(); }
      c.fillStyle = '#33204f26'; c.fillRect(8, -140, 40, 150); c.fillStyle = '#ffffff70'; c.fillRect(-24, -140, 9, 150); c.restore();
      c.fillStyle = ink; c.beginPath(); c.roundRect(-9, -22, 18, 30, [9, 9, 0, 0]); c.fill();
      S(() => {
        if (lit > 0) { const g = c.createRadialGradient(0, 0, 8, 0, 0, 92); g.addColorStop(0, '#fff3a8'); g.addColorStop(1, '#ffe27a00'); c.globalAlpha *= .75 * lit; c.fillStyle = g; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); c.globalAlpha /= .75 * lit; }
        c.beginPath(); star(c, 30, .7); c.lineWidth = 13; c.strokeStyle = '#fffaf0'; c.stroke(); c.fillStyle = lit > 0 ? '#ffc62e' : '#8f86ad'; c.fill(); c.beginPath(); star(c, 15, .7); c.fillStyle = lit > 0 ? '#fff6c4' : '#c6bfdd'; c.fill();
      }); return;
    }
    const p = G[k][1];
    if (pass === 0) { st(c, ink, W + 34, p, 11); st(c, ink, W + 34, p); return; }
    if (pass === 1) { st(c, '#fffaf0', W + 13, p); return; }
    const g = c.createLinearGradient(0, -200, 0, 0); g.addColorStop(0, COL[k][0]); g.addColorStop(1, COL[k][1]); st(c, Art.tint(COL[k][1], -.18), W, p); st(c, g, W - 9, p, -4);
    c.globalAlpha *= .6; c.save(); c.translate(-9, -11); st(c, '#fff', 5, p); c.restore(); c.globalAlpha /= .6;
  }
  /* alttaki dalga şeridi ve "Adaları" yazısı */
  const wave = x => Math.sin(x / 92) * 9;
  function band(c, k) {
    if (k <= 0) return; const w = 285 * k, top = 14, h = 84, P = c => { c.moveTo(-w, top + wave(-w)); for (let x = -w; x <= w; x += 12) c.lineTo(x, top + wave(x)); c.quadraticCurveTo(w + 46, top + 30 + wave(w), w + 6, top + h + wave(w)); for (let x = w; x >= -w; x -= 12) c.lineTo(x, top + h + wave(x)); c.quadraticCurveTo(-w - 46, top + 40 + wave(-w), -w, top + wave(-w)); c.closePath(); };
    st(c, ink, 22, P, 10); st(c, ink, 22, P); c.fillStyle = ink; c.fill(); c.beginPath(); P(c); const g = c.createLinearGradient(0, 10, 0, 110); g.addColorStop(0, '#36bfc4'); g.addColorStop(1, '#14809c'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.strokeStyle = '#c9fbf1'; c.lineWidth = 8; c.beginPath(); for (let x = -w; x <= w; x += 8) c.lineTo(x, top + 5 + wave(x)); c.stroke(); c.globalAlpha *= .35; c.lineWidth = 5; for (const [a, b] of [[-w + 10, 62], [w - 78, 70]]) { c.beginPath(); c.moveTo(a, top + b); c.quadraticCurveTo(a + 16, top + b - 12, a + 32, top + b); c.quadraticCurveTo(a + 48, top + b - 12, a + 64, top + b); c.stroke(); } c.restore();
    if (k < .6) return; c.save(); c.globalAlpha *= Math.min(1, (k - .6) / .4); c.font = '800 92px "Baloo 2",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const T = [...'Adaları'], m = T.map(q => c.measureText(q).width + 5), all = m.reduce((a, b) => a + b); let x = -all / 2;
    T.forEach((q, i) => { const X = x + m[i] / 2; x += m[i]; c.save(); c.translate(X, top + 72 + wave(X)); c.rotate(Math.cos(X / 92) * .09); c.lineWidth = 12; c.strokeStyle = '#0d5a75'; c.strokeText(q, 0, 3); c.fillStyle = '#fffaf0'; c.fillText(q, 0, 0); c.restore(); }); c.restore();
  }
  /* o: { in(i): harfin geliş oranı, band: 0..1, lit: 0..1, t } ; orta nokta 0,0 ; en yaklaşık 900, boy 360 */
  function draw(c, o = {}) {
    c.save(); c.translate(-WIDE / 2, 70); c.lineCap = c.lineJoin = 'round'; const lit = o.lit === undefined ? 1 : o.lit;
    const each = pass => WORD.forEach(([k, dy, r], i) => { const v = o.in ? o.in(i) : 1; if (v <= 0) return; c.save(); c.translate(POS[i] + G[k][0] / 2, dy + (o.t ? Math.sin(o.t * 2 + i) * 3 : 0)); c.rotate(r + (1 - v) * .5); c.scale(v, v); c.translate(k === 'I' ? 0 : -G[k][0] / 2, 0); letter(c, k, pass, lit); c.restore(); });
    c.save(); c.translate(WIDE / 2, 0); each0(); c.restore();
    function each0() { c.save(); c.translate(-WIDE / 2, 0); each(0); c.restore(); band(c, o.band === undefined ? 1 : o.band); c.save(); c.translate(-WIDE / 2, 0); each(1); each(2); c.restore(); }
    c.restore();
  }
  const image = (w = 720) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * .43); const x = c.getContext('2d'), s = w / 1010; x.translate(w / 2, c.height * .54); x.scale(s, s); draw(x); return c.toDataURL('image/png'); };
  return { draw, image, WIDE, tower: (c, lit = 1) => { c.lineCap = c.lineJoin = 'round'; for (const p of [0, 1, 2]) letter(c, 'I', p, lit); } };
})();
