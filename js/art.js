/* Kağıt kesiği tarzı çizim araçları.
   Aynı çizimler iki kipte çalışır: renkli (oyun) ve çizgi (boyama sayfası). */
const Art = (() => {
  const TAU = Math.PI * 2;
  /* renk: t>0 ışığa (sıcak), t<0 gölgeye (soğuk mor) doğru karıştırır */
  const memo = new Map();
  const tint = (hex, t) => {
    const k = hex + t; let v = memo.get(k); if (v) return v;
    if (hex.length < 6) hex = '#' + [...hex.slice(1)].map(q => q + q).join(''); const n = parseInt(hex.slice(1, 7), 16), to = t > 0 ? [255, 246, 214] : [58, 30, 92], a = Math.abs(t), al = hex.slice(7);
    v = '#' + [n >> 16, n >> 8 & 255, n & 255].map((q, i) => Math.round(q + (to[i] - q) * a).toString(16).padStart(2, '0')).join('') + al; memo.set(k, v); return v;
  };
  /* yolu çizerken sınırlarını da ölçen aracı: her şekle kendi ışığını verebilmek için */
  const rec = { c: null, a: 0, b: 0, x: 0, y: 0,
    on(c) { this.c = c; this.a = this.b = 1e9; this.x = this.y = -1e9; return this; },
    pt(x, y) { if (x < this.a) this.a = x; if (x > this.x) this.x = x; if (y < this.b) this.b = y; if (y > this.y) this.y = y; },
    moveTo(x, y) { this.pt(x, y); this.c.moveTo(x, y); }, lineTo(x, y) { this.pt(x, y); this.c.lineTo(x, y); },
    quadraticCurveTo(a, b, x, y) { this.pt((a + x) / 2, (b + y) / 2); this.pt(x, y); this.c.quadraticCurveTo(a, b, x, y); },
    bezierCurveTo(a, b, d, e, x, y) { this.pt((a + d) / 2, (b + e) / 2); this.pt(x, y); this.c.bezierCurveTo(a, b, d, e, x, y); },
    ellipse(x, y, rx, ry, ...r) { this.pt(x - rx, y - ry); this.pt(x + rx, y + ry); this.c.ellipse(x, y, rx, ry, ...r); },
    arc(x, y, r, ...q) { this.pt(x - r, y - r); this.pt(x + r, y + r); this.c.arc(x, y, r, ...q); },
    roundRect(x, y, w, h, r) { this.pt(x, y); this.pt(x + w, y + h); this.c.roundRect(x, y, w, h, r); }, closePath() { this.c.closePath(); } };
  class Pen {
    constructor(ctx, line = false) { this.c = ctx; this.line = line; this.lw = 4; this.flat = false; this.lights = null; }
    // kapalı şekil
    f(color, path, edge) {
      const c = this.c; c.beginPath(); path(rec.on(c));
      const lit = !this.line && !this.flat && typeof color === 'string' && color.length < 10 && color[0] === '#' && color.length > 6, w = rec.x - rec.a, h = rec.y - rec.b, X = rec.a, Y = rec.b;
      if (this.line) { c.fillStyle = '#fff'; c.fill(); c.lineWidth = this.lw; c.strokeStyle = '#2b2140'; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
      else if (lit && w > 13 && h > 13 && w < 1400) { // iki tonlu temiz boya: gölge rengi, üstüne kaydırılmış asıl renk, tepede ılık ışık
        const k = Math.min(9, Math.min(w, h) * .13); c.fillStyle = tint(color, -.17); c.fill(); c.save(); c.clip(); c.translate(-k, -k * .85); c.beginPath(); path(c);
        const g = c.createLinearGradient(X, Y, X + w * .2, Y + h); g.addColorStop(0, tint(color, .13)); g.addColorStop(.5, color); c.fillStyle = g; c.fill(); c.restore(); if (edge) { c.beginPath(); path(c); c.lineWidth = 3; c.strokeStyle = edge; c.stroke(); }
      } else { c.fillStyle = color; c.fill(); if (edge) { c.lineWidth = 3; c.strokeStyle = edge; c.stroke(); } }
      return this;
    }
    // açık çizgi
    s(color, w, path) {
      const c = this.c; c.beginPath(); path(c); c.lineCap = c.lineJoin = 'round';
      if (this.line && w > 9) { c.strokeStyle = '#2b2140'; c.lineWidth = w; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = w - this.lw * 1.7; c.stroke(); }
      else { c.strokeStyle = this.line ? '#2b2140' : color; c.lineWidth = this.line ? this.lw * .8 : w; c.stroke(); if (!this.line && !this.flat && w > 8.9 && color[0] === '#') { c.save(); c.strokeStyle = tint(color, -.17); c.stroke(); c.translate(-w * .07, -w * .06); c.strokeStyle = color; c.lineWidth = w * .84; c.stroke(); c.restore(); } }
      return this;
    }
    el(col, x, y, rx, ry = rx, rot = 0, edge) { return this.f(col, c => c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU), edge); }
    rr(col, x, y, w, h, r, edge) { return this.f(col, c => c.roundRect(x, y, w, h, r), edge); }
    po(col, pts, edge) { return this.f(col, c => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, edge); }
    // nokta: her kipte koyu/dolu kalır (gözler)
    dot(col, x, y, rx, ry = rx) { const c = this.c; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = this.line && col !== '#fff' ? '#2b2140' : col; c.fill(); return this; }
    // yalnız renkli kipte görünen süs (parıltı, gölge)
    deco(fn) { if (!this.line) { this.c.save(); fn(this.c); this.c.restore(); } return this; }
    at(x, y, fn, rot = 0, sx = 1, sy = sx) { const c = this.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(this); c.restore(); return this; }
    glow(x, y, r, col, a = .6) {
      if (this.lights) { this.lights.push([this.c.getTransform(), x, y, r, col, a]); return this; }
      return this.deco(c => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.globalAlpha = a; if (r < 150) c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
    }
    text(t, x, y, size, col, al = 'center') { const c = this.c; c.font = `800 ${size}px "Baloo 2",system-ui,sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); return this; }
  }
  // yıldız biçimli ışık tohumu
  const star = (c, x, y, r, n = 5, k = .5, rot = -Math.PI / 2) => { for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  const leaf = (c, w, h) => { c.moveTo(0, 0); c.quadraticCurveTo(-w, -h * .5, 0, -h); c.quadraticCurveTo(w, -h * .5, 0, 0); c.closePath(); };
  const cloud = (p, col, x, y, s) => p.f(col, c => { c.moveTo(x - 60 * s, y); c.bezierCurveTo(x - 95 * s, y - 5 * s, x - 85 * s, y - 45 * s, x - 48 * s, y - 38 * s); c.bezierCurveTo(x - 40 * s, y - 80 * s, x + 20 * s, y - 78 * s, x + 26 * s, y - 45 * s); c.bezierCurveTo(x + 60 * s, y - 62 * s, x + 95 * s, y - 20 * s, x + 62 * s, y); c.closePath(); });
  const seed = (p, x, y, t, s = 1, g = 1) => p.at(x, y, () => { if (g) p.glow(0, 0, 52, '#ffe27a', .55); p.f('#ffcf3f', c => star(c, 0, 0, 22, 6, .68)); p.f('#fff3b8', c => star(c, 0, 0, 11, 6, .68)); }, Math.sin(t * 2) * .25, s);
  /* yüz oyunculuğu: bakış, göz kapağı, kaş, konuşma. pose oyun tarafından her karakter için ayarlanır */
  const pose = { gx: 0, gy: 0, talk: 0, lag: 0, sw: 0, on: 0, rl: 0, rr: 0, hx: 0, hy: 0, ht: 0, tn: 0, air: 0 };
  const face = (p, x, y, s, mood, t, o = {}) => p.at(x, y, () => {
    const gap = o.gap || 15, ink = o.ink || '#2a1f45', iris = o.iris || '#7a4a2c', E = o.eye || 1;
    const bt = (t * .7 + (o.ph || 0)) % 3.1, tn = pose.on ? pose.tn : 0, lid = mood === 'sleep' || mood === 'yawn' ? 0 : bt < .09 ? 1 - bt / .09 : bt < .2 ? (bt - .09) / .11 : 1;
    for (const d of [-1, 1]) {
      p.deco(c => { const g = c.createRadialGradient(d * (gap + 8 * E), 12 * E, 0, d * (gap + 8 * E), 12 * E, 10); g.addColorStop(0, o.blush || '#ff7a8680'); g.addColorStop(1, (o.blush || '#ff7a86').slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(d * (gap + 8 * E) - 11, 12 * E - 11, 22, 22); });
      if (mood === 'joy') { p.s(ink, 4.2, c => { c.moveTo(d * gap - 7.5 * E, 3); c.quadraticCurveTo(d * gap, -10 * E, d * gap + 7.5 * E, 3); }); }
      else if (lid < .18) p.s(ink, 4, c => { c.moveTo(d * gap - 7 * E, 1); c.quadraticCurveTo(d * gap, 6, d * gap + 7 * E, 1); });
      else p.at(d * gap, 0, () => {
        const w = 7.4 * E, h = (mood === 'wow' ? 10.6 : 9.4) * E, gx = pose.gx * 1.7, gy = pose.gy * 1.4;
        p.dot(ink, 0, 0, w, h);
        p.deco(c => { c.beginPath(); c.ellipse(0, 0, w - 1.1, h - 1.1, 0, 0, TAU); c.clip(); p.flat = true; p.el(iris, gx, 4.2 * E + gy, w * .86, h * .62); p.el(tint(iris, .45), gx, 6.6 * E + gy, w * .5, h * .3); p.flat = false; });
        p.dot('#fff', 2.2 * E + gx * .5, -3.6 * E + gy * .5, 2.7 * E, 3.1 * E); p.dot('#ffffffcc', -2.7 * E + gx * .5, 3.4 * E + gy * .4, 1.2 * E);
      }, 0, 1 - Math.max(0, d * tn) * .14, lid * (mood === 'glad' ? 1.04 : 1));
      if (!o.nobrow) { const by = (mood === 'wow' ? -19 : mood === 'joy' ? -16 : mood === 'glad' || mood === 'yawn' ? -18 : -15.5) * E, tl = mood === 'wow' ? 3 : 1.5; p.s(o.brow || ink, 3, c => { c.moveTo(d * (gap - 5.5 * E), by); c.quadraticCurveTo(d * gap, by - tl - 1.5, d * (gap + 6 * E), by + tl); }); }
    }
    const my = o.my || 10, talk = pose.talk ? .35 + Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3)) : 0;
    if (mood === 'yawn') { p.el('#7a2348', 0, my + 6, 7.5, 9.5); p.deco(() => p.el('#ff7a8c', 0, my + 11, 5, 3.4)); } else if (mood === 'wow') { p.el('#7a2348', 0, my + 4, 5, 6.5); p.deco(() => p.el('#ff7a8c', 0, my + 7.5, 3, 2.2)); }
    else if (mood === 'joy' || mood === 'glad' || talk) { const big = !pose.talk && (mood === 'joy' || mood === 'glad'), k = big ? (mood === 'joy' ? 1 : .8) : talk || 1, w = big ? 9.5 : 6 + Math.abs(Math.sin(t * 5.3)) * 3; p.f('#7a2348', c => { c.moveTo(-w, my - 1.5); c.quadraticCurveTo(0, my + 1.5, w, my - 1.5); c.quadraticCurveTo(w * .8, my + 13 * k, 0, my + 13 * k); c.quadraticCurveTo(-w * .8, my + 13 * k, -w, my - 1.5); c.closePath(); }); if (k > .6) p.deco(c => { p.el('#ff7a8c', 0, my + 9.6 * k, w * .5, 2.6); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-w * .5, my - .4, w, 2.6, 1.2); c.fill(); }); }
    else p.s(ink, 3.2, c => { c.moveTo(-6.5, my); c.quadraticCurveTo(0, my + 6.5, 6.5, my); });
  }, 0, s);
  /* yumuşak temas gölgesi */
  const shade = (p, x, y, w) => p.deco(c => { c.translate(x + w * .12, y); c.scale(1, .24); const g = c.createRadialGradient(0, 0, w * .2, 0, 0, w * 1.25); g.addColorStop(0, '#2a165078'); g.addColorStop(.6, '#2a165034'); g.addColorStop(1, '#2a165000'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * 1.25, 0, TAU); c.fill(); });

  /* ── Işıklandırılmış sahne parçası ──
     Çizimi ayrı yüzeyde kurar; üst-sol kenara gün ışığı, alt-sağa soğuk gölge ve hafif kâğıt dokusu ekler. */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  let noiseT; const noise = () => { if (noiseT) return noiseT; noiseT = mk(256, 256); const x = noiseT.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = Math.random() < .5 ? 0 : 255, a = Math.random() ** 2 * 34; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = a; } x.putImageData(d, 0, 0); x.globalAlpha = .1; for (let i = 0; i < 260; i++) { x.strokeStyle = i % 2 ? '#fff' : '#201040'; x.lineWidth = .7; const a = Math.random() * 256, b = Math.random() * 256; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 8 + Math.random() * 14, b + (Math.random() - .5) * 5); x.stroke(); } return noiseT; };
  const T1 = mk(8, 8), T2 = mk(8, 8);
  const mask = (dst, src, w, h, dx, dy, col) => { if (dst.width < w || dst.height < h) { dst.width = Math.max(dst.width, w); dst.height = Math.max(dst.height, h); } const x = dst.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(src, dx, dy); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); };
  /* box: [sol, üst, sağ, alt] yerel birim; q: birim başına piksel */
  function bake(spr, box, q, draw, L = {}) {
    const w = Math.ceil((box[2] - box[0]) * q), h = Math.ceil((box[3] - box[1]) * q); if (!spr.cv) spr.cv = mk(w, h); const cv = spr.cv; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } spr.box = box;
    const x = spr.x || (spr.x = cv.getContext('2d')), p = spr.p || (spr.p = new Pen(x)); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); p.lights = []; x.setTransform(q, 0, 0, q, -box[0] * q, -box[1] * q); draw(p); spr.lights = p.lights.map(l => [...l]); spr.q = q; p.lights = null;
    if (L.off) return spr; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    if (L.amb) { const g = x.createLinearGradient(0, h, 0, h * .35); g.addColorStop(0, L.amb); g.addColorStop(1, L.amb.slice(0, 7) + '00'); x.globalAlpha = .2; x.fillStyle = g; x.fillRect(0, 0, w, h); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return spr;
  }
  /* sprite'ı ve içindeki ışıkları ana sahneye koyar */
  function stamp(p, spr, under) {
    const c = p.c, b = spr.box, im = () => c.drawImage(spr.cv, b[0], b[1], spr.cv.width / spr.q, spr.cv.height / spr.q); if (!under) im();
    for (const [m, x, y, r, col, a] of spr.lights) { const s = Math.hypot(m.a, m.b) / spr.q, X = (m.a * x + m.c * y + m.e) / spr.q + b[0], Y = (m.b * x + m.d * y + m.f) / spr.q + b[1]; p.glow(X, Y, r * s, col, a * .8); }
    if (under) im();
  }
  return { Pen, star, leaf, cloud, seed, face, shade, tint, pose, bake, stamp, noise, mk, TAU };
})();
