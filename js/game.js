/* Oyun akışı: harita, ada keşfi, görevler, kilit açma, kayıt */
(() => {
  const $ = id => document.getElementById(id), { Pen, star, TAU } = Art, L = Islands.LIST, sfx = Sound.sfx;
  const cv = $('world'), cx = cv.getContext('2d'), pen = new Pen(cx), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ── kayıt ── */
  const KEY = 'lopika1', PIC = 'lopika1-album';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let sv = read(KEY, { hero: 'nuba', hat: 'yok', isl: {}, seen: [], opt: {} }), pics = read(PIC, []);
  Object.assign(Sound.opt, sv.opt);
  const save = () => { sv.opt = { ...Sound.opt }; write(KEY, sv); };
  const rec = id => sv.isl[id] || (sv.isl[id] = { t: {}, s: [], met: 0 });
  const count = (isl, k) => k === 'seed' ? rec(isl.id).s.length : (rec(isl.id).t[k] || []).length;
  const doneN = isl => isl.tasks.filter(t => count(isl, t[0]) >= t[2]).length;
  const full = isl => doneN(isl) === isl.tasks.length;
  const open = i => i === 0 || full(L[i - 1]) || sv.seen.includes(L[i].id) || (sv.acik || []).includes(L[i].id);
  /* Fener Evi araya eklendi: daha önce açılmış yerler açık kalır */
  if (!sv.acik) { const O = L.filter(l => l.id !== 'yuva'); sv.acik = O.filter((l, i) => !i || full(O[i - 1]) || sv.seen.includes(l.id)).map(l => l.id); }
  const hatOf = id => (sv.hats || {})[id] || HUYHAT[id] || 'yok', HUYHAT = {};
  const seedsAll = () => L.reduce((n, i) => n + rec(i.id).s.length, 0);

  /* ── durum ── */
  let snap, grain, dprMax = 2, vig, fr = 0, slow = 0, low = false, OY = 0, scene = 'map', isl = null, objs = [], VW = 1280, VH = 720, SC = 1, DPR = 1, t = 0, cam = 0, fx = [], later = [], night = false, nk = 0, item = null, bubble = null, guide = null, art = null, pow = null, shoot = 9, mini = null, held = false, pals = [], toys = [], drag = null, evc = null, idle = 0, wet = 0, splats = [], flash = 0;
  const hero = { x: 160, y: 640, tx: 160, ty: 640, face: 1, st: 0, z: 0, mood: 'ok', mk: 0, ride: null, act: null };
  const keys = {};
  /* ── katlar: katlı yerde her kat FW sağdadır, ekranda üst üste görünür ── */
  let cyf = 0, cf = 0, bak = 0, bakT = 0;
  const { FW, RW, FH } = Yuva, flo = x => isl && isl.kat ? Yuva.kat(x) : 0;
  const lo = (x, m = 0) => isl.kat ? flo(x) * FW + (m && m + 60) : m, hi = (x, m = 0) => isl.kat ? flo(x) * FW + RW - (m && m + 60) : isl.w - m;
  const sxOf = x => isl.kat ? x - flo(x) * FW - (cam - cf * FW) : x - cam, dyOf = x => isl.kat ? (cyf - flo(x)) * FH : 0;
  const pt = (x, y, f) => { if (!isl.kat) return [x + cam, y - OY]; const b = y - OY - cyf * FH; if (f === undefined) f = clamp(Math.ceil((100 - b) / FH), 0, isl.kat - 1); return [clamp(cam - cf * FW + x, 0, RW) + f * FW, b + f * FH]; };
  /* başka kattaki hedefe giden ilk durak: çıkarken merdivenin dibi, inerken kaydırağın ağzı */
  const durak = (x, tx) => { const f = flo(x), up = flo(tx) > f; return { up, f, x: Yuva.at(f, up ? Yuva.FOOT : Yuva.DELIK), y: up ? 596 : 618, w: 160, h: up ? 130 : 120, o: objs.find(o => o.id === (up ? 'mer' : 'kay') && flo(o.x) === f) }; };
  const yolda = (q, r) => { const k = Math.min(1, r.t / r.d), g = r.up ? r.f : r.f - 1, [x, z] = Yuva.yol(r.up, k); q.x = Yuva.at(g, x); q.z = z; q.y = r.up ? 596 : 606; q.face = r.up || k > .12 ? 1 : -1; q.rot = r.up ? 0 : -.35 * Math.sin(k * Math.PI); if (k < 1) return false; q.z = 0; q.rot = 0; if (r.up) q.x = Yuva.at(r.f + 1, Yuva.TOPX); return true; };
  const size = () => { DPR = Math.min(dprMax, devicePixelRatio || 1); const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; cv.width = w * DPR; cv.height = h * DPR; SC = Math.min(h / (h < 480 ? 830 : 776), w / 620); VW = w / SC; VH = h / SC; OY = VH - 720 - (w < 700 || h < 480 ? 104 : 56); if (isl) Scenes.prepare(isl, VW, SC * DPR); vig = null; layoutMap(); };

  /* ── ekran resimleri ve simgeler ── */
  const thumb = (fn, w = 100, s = .75, y = .95) => { const i = Coloring.icon(fn, w, s, y, true); return `<img alt="" src="${i}">`; };
  const IC = {
    map: p => { p.el('#4ab8d0', 0, 0, 28); p.f('#ffd98a', c => { c.ellipse(-8, 4, 14, 8, 0, 0, TAU); }); p.f('#4f9d5b', c => { c.ellipse(-8, 0, 9, 6, 0, 0, TAU); }); p.el('#ffd98a', 13, -9, 8, 5); },
    paint: p => { p.f('#d9a263', c => { c.moveTo(-28, 0); c.bezierCurveTo(-26, -34, 30, -32, 28, 0); c.bezierCurveTo(26, 14, 8, 4, 6, 14); c.bezierCurveTo(6, 30, -28, 28, -28, 0); c.closePath(); }); for (const [k, x, y] of [['#ef4d55', -13, -8], ['#ffe27a', 1, -15], ['#4ab8d0', 15, -7], ['#4f9d5b', -14, 8]]) p.el(k, x, y, 5.5); },
    album: p => { p.rr('#7367c7', -25, -22, 50, 44, 7); p.rr('#fff', -17, -14, 34, 28, 4); p.f('#4f9d5b', c => { c.moveTo(-15, 12); c.lineTo(-4, -4); c.lineTo(4, 5); c.lineTo(9, 0); c.lineTo(15, 12); c.closePath(); }); p.el('#ffcf3f', 8, -7, 4); },
    tam: p => p.s('#40355c', 7, c => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(a * 21, b * 7); c.lineTo(a * 21, b * 21); c.lineTo(a * 7, b * 21); } }),
    dar: p => p.s('#40355c', 7, c => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(a * 8, b * 22); c.lineTo(a * 8, b * 8); c.lineTo(a * 22, b * 8); } }),
    gec: p => p.f('#40355c', c => { for (const x of [-20, 4]) { c.moveTo(x, -18); c.lineTo(x + 22, 0); c.lineTo(x, 18); c.closePath(); } }),
    set: p => { p.f('#6a5f86', c => star(c, 0, 0, 28, 8, .74)); p.el('#fffaf0', 0, 0, 10); },
    photo: p => { p.rr('#40355c', -28, -16, 56, 38, 9); p.rr('#40355c', -11, -24, 22, 12, 4); p.el('#a9e3ef', 0, 3, 13); p.el('#fff', -4, -1, 4); },
    back: p => p.s('#40355c', 8, c => { c.moveTo(8, -18); c.lineTo(-12, 0); c.lineTo(8, 18); }), x: p => p.s('#40355c', 8, c => { c.moveTo(-14, -14); c.lineTo(14, 14); c.moveTo(14, -14); c.lineTo(-14, 14); }),
    ses: p => { p.po('#7367c7', [[-26, -9], [-12, -9], [4, -24], [4, 24], [-12, 9], [-26, 9]]); p.s('#7367c7', 6, c => { c.arc(4, 0, 13, -.9, .9); c.moveTo(4 + 24 * .62, -24 * .78); c.arc(4, 0, 24, -.9, .9); }); },
    undo: p => { p.s('#40355c', 7, c => { c.moveTo(-14, 16); c.lineTo(6, 16); c.arc(6, 2, 14, Math.PI / 2, -Math.PI / 2, true); c.lineTo(-16, -12); }); p.po('#40355c', [[-12, -26], [-12, 2], [-28, -12]]); }, bin: p => { p.po('#6a5f86', [[-17, -10], [17, -10], [13, 24], [-13, 24]]); p.rr('#40355c', -22, -20, 44, 9, 4); p.rr('#40355c', -8, -27, 16, 8, 3); },
  };
  const ic = (id, k) => { $(id).innerHTML = thumb(IC[k], 64, .95, .5); };
  const POWI = { nuba: p => p.f('#7cbf5e', c => star(c, 0, 0, 30, 9, .7)), luma: p => { p.el('#ffffff66', -6, 4, 20, 20, 0, '#fff'); p.el('#ffffff66', 16, -14, 9, 9, 0, '#fff'); }, mandal: p => Heroes.by.mandal.top({ __proto__: p, el: (k, x, y, a, b) => p.el(k, x, y + 118, a * 1.6, b * 1.6), f: (k, q) => p.at(0, 112, () => p.f(k, q)) }), pofu: p => Art.cloud(p, '#fff', 0, 18, .42), tikir: p => ['#ffe27a', '#8ad6b0', '#8fb8f2'].forEach((k, i) => p.s(k, 8, c => c.arc(0, 18, 34 - i * 10, Math.PI, 0))), isil: p => p.f('#ffe27a', c => star(c, 0, 0, 30, 8, .5)), murek: p => { for (const [k, x, y, r] of [['#ffe27a', -10, 4, 15], ['#8fd3f0', 13, -8, 12], ['#fff', 10, 15, 7]]) p.el(k, x, y, r); }, kazim: p => { p.s('#ffd9a0', 6, c => { c.moveTo(-14, 26); c.lineTo(10, -12); }); p.s('#fff', 8, c => { c.moveTo(-14, -18); c.quadraticCurveTo(10, -28, 27, 0); }); } };

  /* ── yazılar ── */
  let toastT; const toast = m => { if (scene === 'mini') return; const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2800); };
  const say = (who, txt, d = 4, soft) => { if (soft && Sound.talking && bubble) return; bubble = { who: who || hero, txt, t: d }; Sound.speak(txt, { soft, who: voiceOf(who) }); };
  /* konuşanın kendi sesi: oyuncu ve arkadaşlar kendi kaydıyla, sakinler ve nesneler anlatıcıyla konuşur */
  const voiceOf = w => !w || w === hero ? sv.hero : pals.includes(w) ? w.id : null;
  const pick = a => a[Math.random() * a.length | 0], taskSay = k => { const q = isl.tasks.find(q => q[0] === k); return q && q[1]; };
  const LINES = { yum: ['Mmm, çok lezzetli!', 'Bir tane daha var mı?', 'Nefis olmuş!'], tut: ['Yakaladım! Al, sana geliyor!', 'Tuttum! Hop!', 'Çok iyi atış!'], gel: ['Seninle geliyorum!', 'Hadi, birlikte gezelim!'], kal: ['Ben burada bekliyorum.'], bravo: ['Aferin sana!', 'Harikasın!', 'Süper oldu!', 'Başardın!'], nag: ['Unutma, bir görevimiz var.', 'Hadi bakalım!', 'Sıradaki görevimiz şu:'], hop: ['Yuppi!', 'Uçuyorum!', 'Hihi, bir daha!'] };

  /* ── harita ── */
  let spots = [];
  function layoutMap() {
    const tall = VW < 900, top = tall ? 285 : 110;
    const P2 = tall ? L.map((_, i) => [i % 2 ? .72 : .27, .03 + i * .115]) : [[.12, .76], [.18, .25], [.325, .72], [.395, .28], [.53, .7], [.6, .27], [.74, .7], [.8, .2], [.89, .76]];
    const s = tall ? .59 : Math.min(.86, .86 * VW / 1240), x0 = Math.max(.12 * VW, 176 * s), x1 = VW - Math.max(.11 * VW, 142 * s); spots = P2.map(([a, b]) => [tall ? a * VW : x0 + (a - .12) / .77 * (x1 - x0), top + b * (VH - top - 40)]);
    [...$('spots').children].forEach((b, i) => { b.style.left = spots[i][0] * SC + 'px'; b.style.top = (spots[i][1] - 20) * SC + 'px'; b.style.width = 230 * s * SC + 'px'; b.style.height = 230 * s * SC + 'px'; }); spots.s = s;
  }
  function buildMap() {
    $('spots').innerHTML = L.map((l, i) => `<button data-i="${i}" class="${open(i) ? '' : 'lock'}" aria-label="${l.name}${open(i) ? '' : ', kilitli'}"><span>${l.name}<small>${open(i) ? (full(l) ? 'Tamamlandı!' : doneN(l) + '/' + l.tasks.length + ' görev') : 'Kilitli'}</small></span></button>`).join(''); layoutMap();
  }
  $('spots').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (!open(i)) { sfx.no(); const l = L[i - 1]; const m = open(i - 1) ? `Önce ${l.name} görevlerini bitir! ${l.tasks.length - doneN(l)} görev kaldı.` : `Önce ${l.name} adasını açmalısın.`; toast(m); Sound.speak('Burası henüz kilitli. Önce diğer görevleri bitirelim.'); return; } sfx.whoosh(); enter(i); });
  const obOf = (l, id) => l.disi && l.disi.id === id ? l.disi : l.objs.find(o => o.id === id);
  const decor = { yuva: [['evdis', -6, 22, .4]], koy: [['fener', -10, 0, .4], ['sandal', 74, 26, .3]], koyu: [['ev', -34, 6, .46], ['saat', 52, 0, .38]], orman: [['agac', -20, 0, .36], ['mantar0', 60, 20, .5]], kar: [['ev', 34, 6, .42], ['kardan', -48, 16, .46]], magara: [['kris1', -34, 10, .85], ['kris4', 30, 4, .95], ['kris0', 70, 24, .5]], bulut: [['kusak', 0, 12, .42], ['anahtar', 0, 14, .3]], mutfak: [['buzluk', -52, 2, .4], ['tava', 40, 14, .5]], bahce: [['salincak', -34, 4, .42], ['kabak', 54, 22, .42]] };
  const LANDC = { yuva: ['#b6d47e', '#a8794e'], koy: ['#f3d59a', '#e0b877'], koyu: ['#a8c66c', '#c99a62'], orman: ['#6eb060', '#8a5f42'], kar: ['#f8fbff', '#a9bfe6'], magara: ['#6a4ba6', '#46307c'], bulut: ['#ffffff', '#d9cdf0'], mutfak: ['#f3cf92', '#b8703c'], bahce: ['#9cd062', '#8a5a3c'] };
  const minis = {};
  const bakeIsle = (M, l, op, Q) => { const k = LANDC[l.id]; Art.bake(M, [-140, -190, 140, 90], Q, p => {
        const G = k => p.f(k, c => { c.moveTo(-114, 20); c.bezierCurveTo(-100, 44, -78, 40, -66, 60); c.bezierCurveTo(-40, 58, -30, 80, 0, 76); c.bezierCurveTo(34, 80, 44, 56, 68, 60); c.bezierCurveTo(80, 40, 104, 42, 114, 20); c.closePath(); });
        G(op ? k[1] : '#6f9fb0'); p.deco(() => { p.flat = true; for (let j = 0; j < 14; j++) p.el(Art.tint(op ? k[1] : '#6f9fb0', j % 2 ? .22 : -.2), -84 + j * 13, 40 + Islands.rnd(j) * 20, 10, 4); p.flat = false; }); p.el(op ? k[0] : '#a9ccd6', 0, 20, 115, 33);
        p.deco(() => { p.flat = true; for (let j = 0; j < 26; j++) { const a = Islands.rnd(j) * TAU, q = Math.sqrt(Islands.rnd(j + 3)); p.el(Art.tint(op ? k[0] : '#a9ccd6', j % 2 ? .3 : -.1), Math.cos(a) * q * 100, 20 + Math.sin(a) * q * 26, 12, 3); } p.flat = false; });
        if (op) for (const [id, a, b, s] of decor[l.id]) p.at(a, 20 + b * .6, () => { const o = obOf(l, id), q = { s: id === 'kusak' ? 7 : id === 'fener' ? 0 : 4, k: 99, n: 0 }; o.draw(p, q, t, W); if (o.front) o.front(p, q, t); }, 0, s);
      }, { amb: op ? Scenes.AMB[l.id] : '#8fb8cc', k: 2 }); };
  function drawMap(p) {
    const c = cx; c.fillStyle = Scenes.lin(c, 0, VH, '#2f9fcb', '#45bfd0', '#7fdcd2'); c.fillRect(0, 0, VW, VH);
    p.deco(c => { for (let i = 0; i < 12; i++) { const x = (Islands.rnd(i) * 1.2 * VW + t * 3) % (VW + 400) - 200, y = Islands.rnd(i + 4) * VH, g = c.createRadialGradient(0, 0, 0, 0, 0, 190); g.addColorStop(0, i % 2 ? '#ffffff30' : '#1c78a838'); g.addColorStop(1, i % 2 ? '#ffffff00' : '#1c78a800'); c.save(); c.translate(x, y); c.scale(1.5, .5); c.fillStyle = g; c.fillRect(-190, -190, 380, 380); c.restore(); } });
    p.deco(c => { c.lineCap = 'round'; for (let y = 20, r = 0; y < VH; y += 46, r++) for (let x = (r % 2) * 90 - 60, i = 0; x < VW + 60; x += 170, i++) { const q = x + Math.sin(t * .6 + y) * 12 + Islands.rnd(r * 9 + i) * 60, a = .25 + Math.sin(t * 1.3 + r * 2 + i) * .2; c.globalAlpha = a + .1; c.strokeStyle = '#eafff8'; c.lineWidth = 3; c.beginPath(); c.moveTo(q, y); c.quadraticCurveTo(q + 13, y - 8, q + 26, y); c.quadraticCurveTo(q + 39, y - 8, q + 52, y); c.stroke(); } });
    c.setLineDash([4, 22]); for (let i = 0; i < L.length - 1; i++) { const [a, b] = spots[i], [d, e] = spots[i + 1]; p.s(open(i + 1) ? '#fff6c9' : '#2f9fbd', 9, c => { c.moveTo(a, b + 20); c.quadraticCurveTo((a + d) / 2 + 30, (b + e) / 2 + 40, d, e + 20); }); } c.setLineDash([]);
    L.forEach((l, i) => { const [x, y] = spots[i], op = open(i), k = LANDC[l.id];
      const M = minis[l.id] || (minis[l.id] = {}), Q = Math.min(2.4, SC * DPR * spots.s), key = op + '|' + full(l) + Q.toFixed(2);
      if (M.key !== key || (fr + i * 2) % (low ? 40 : 14) === 0) { M.key = key; bakeIsle(M, l, op, Q); }
      p.at(x, y + Math.sin(t + i) * 4, () => {
        p.deco(c => { c.globalAlpha = .5; p.el('#0f5f86', 6, 62, 128, 34); c.globalAlpha = .55 + Math.sin(t * 1.5 + i) * .15; p.s('#eafff8', 4, c => { c.ellipse(0, 40, 134 + Math.sin(t * 1.5 + i) * 4, 42, 0, 0, TAU); }); }); Art.stamp(p, M);
        if (op) { if (full(l)) p.at(100, -50, () => { p.glow(0, 0, 60, '#ffe27a', .7); p.f('#ffcf3f', c => star(c, 0, 0, 27, 5, .52)); }, Math.sin(t * 2) * .2); }
        else { p.deco(c => { Scenes.puff(p, -30, 8, .62, '#f4fbff', '#b4d3e6', i); Scenes.puff(p, 44, 22, .5, '#ffffff', '#bcd8ea', i + 2); }); p.s('#5a4a80', 9.2, c => { c.arc(0, -24, 15, Math.PI, 0); }); p.rr('#e9b13c', -25, -24, 50, 40, 11); p.deco(() => { p.el('#5a3a1c', 0, -8, 6); p.rr('#5a3a1c', -2.5, -7, 5, 14, 2); }); }
      }, 0, spots.s); });
    const i = isl ? L.indexOf(isl) : Math.max(0, L.findIndex((l, i) => open(i) && !full(l))), [x, y] = spots[i]; p.at(x - 104 * spots.s, y + 54 + Math.sin(t * 2) * 5, () => { Heroes.lit(p, sv.hero, { t, hat: sv.hat, mood: 'joy' }); p.f('#c8553d', c => { c.moveTo(-64, -20); c.lineTo(64, -20); c.quadraticCurveTo(48, 18, 26, 18); c.lineTo(-26, 18); c.quadraticCurveTo(-48, 18, -64, -20); c.closePath(); }); }, Math.sin(t * 1.4) * .05, .62);
  }

  /* ── takım: sahnedeki arkadaşlar, tepsi ve karakter değiştirme ── */
  const mkPal = (id, x, y) => ({ id, x, y, tx: x, ty: y, z: 0, vz: 0, st: 0, w: 1.5 + Math.random() * 3, face: -1, mk: 0, hat: hatOf(id) });
  /* takım her mekana birlikte gelir; o mekanın kendi sakini zaten orada olduğu için tepside görünmez */
  const roster = () => [...Heroes.LIST, ...Heroes.RES].filter(h => h.id !== isl.npc);
  const saveTeam = () => { const ev = (sv.takim || []).includes(isl.npc) ? [isl.npc] : []; sv.takim = pals.map(q => q.id).concat(ev); save(); teamUI(); };
  function teamUI() {
    if (!isl) return; const R = roster(), all = R.every(h => h.id === sv.hero || pals.some(q => q.id === h.id)), P = R.filter(h => h.id !== sv.hero);
    $('bTeam').classList.toggle('new', !sv.tepsi2 && $('team').hidden); $('bTeam').setAttribute('aria-expanded', !$('team').hidden);
    /* düğmeler yerinde kalır, yalnız durumları değişir: hızlı dokunuşlar boşa gitmesin */
    const T = $('team'), key = R.map(h => h.id + hatOf(h.id)).join(); if (T.dataset.k !== key) { T.dataset.k = key; T.innerHTML = R.map(h => `<button data-p="${h.id}">${teamPic(h.id)}</button>`).join('') + `<button id="tAll">${allPic(false)}${allPic(true)}</button>`; }
    for (const h of R) { const b = T.querySelector(`[data-p=${h.id}]`), on = h.id === sv.hero ? 'me' : pals.some(q => q.id === h.id) ? 'in' : ''; b.className = on; b.setAttribute('aria-label', h.name + (on === 'me' ? ', şu an onunla oynuyorsun' : on ? h.res ? ', sahnede' : ', sahnede, geçmek için dokun' : ', sahneye çağır')); }
    $('tAll').className = all ? 'ev' : ''; $('tAll').setAttribute('aria-label', all ? 'Arkadaşları eve gönder' : 'Hepsini sahneye çağır');
    Sound.cast([sv.hero, ...pals.map(q => q.id)].filter(k => !Heroes.by[k].res)); $('bTeam').innerHTML = P.slice(0, 3).map(h => teamPic(h.id)).join('') + '<b>+</b>'; teamHint();
  }
  const aPic = {}, allPic = all => aPic[all] || (aPic[all] = all ? thumb(p => { p.po('#ef5d73', [[-32, -2], [0, -32], [32, -2]]); p.rr('#fff3d9', -22, -4, 44, 32, 4); p.rr('#a86f42', -7, 8, 14, 20, 4); }, 90, .95, .5) : thumb(p => { for (const [id, x, y] of [['pofu', -30, -10], ['mandal', 30, -10], ['luma', 0, 22]]) p.at(x, y + 18, () => Heroes.draw(p, id, { t: .5 }), 0, .42); }, 90, .95, .5));
  /* ilk oyunda: bir el, tepsiden bir arkadaşı tutup sahneye bırakmayı gösterir */
  function teamHint() {
    const el = $('teamHint'), b = $('team').querySelector('button:not(.in):not(.me)'), on = !sv.tepsi2 && scene === 'play' && !$('team').hidden && $('tasks').hidden && b; el.hidden = !on; if (!on) return;
    const q = b.getBoundingClientRect(); el.style.left = q.left + q.width / 2 + 'px'; el.style.top = q.top + q.height / 2 + 'px'; el.style.setProperty('--x', innerWidth * .56 - q.left + 'px'); el.style.setProperty('--y', innerHeight * .72 - q.top + 'px');
    const k = b.dataset.p; if (el.dataset.k !== k) { el.dataset.k = k; el.innerHTML = teamPic(k) + thumb(p => p.at(4, 4, () => { p.rr('#fffdf6', -9, -34, 17, 44, 8); p.rr('#fffdf6', -13, -4, 36, 32, 13); p.el('#fffdf6', -17, 8, 7, 13, -.5); }), 90, .9, .5); }
  }
  const placed = () => { if (!sv.tepsi2) { sv.tepsi2 = 1; save(); } };
  /* boş bir yer bul: çağrılanlar üst üste binmesin */
  const spot = () => { let bx = hero.x, m = -1; for (let i = 0; i < 24; i++) { const x = clamp(cam + 90 + (VW - 180) * i / 23, lo(hero.x, 60), hi(hero.x, 60)), k = Math.min(...[hero, ...pals].map(z => Math.abs((z.tx ?? z.x) - x))) - Math.abs(x - hero.x) * .12; if (k > m) { m = k; bx = x; } } return bx; };
  function callAll() {
    placed(); const miss = roster().filter(h => h.id !== sv.hero && !pals.some(q => q.id === h.id));
    if (!miss.length) { if (evc) return sfx.no(); for (const q of [...pals]) { if (q.gr) continue; pals.splice(pals.indexOf(q), 1); for (const b of toys) if (b.by === q) b.by = null; burst('spark', q.x, q.y - 60, 5); } bubble = null; sfx.whoosh(); return saveTeam(); }
    miss.forEach((h, i) => { const n = call(h.id, spot(), 612 + (i * 29) % 74, 330 + i * 45); Life.act(n, any3(['cheer', 'wave', 'hop']), 1, 1 + i * .09); }); sfx.magic(); Sound.speak('Herkes burada! Hadi oynayalım!'); saveTeam();
  }
  const tPic = {}, teamPic = id => { const k = id + hatOf(id); return tPic[k] || (tPic[k] = thumb(p => Heroes.draw(p, id, { t: .5, hat: hatOf(id) }), 90, .72)); };
  const call = (id, x, y, z) => { const q = mkPal(id, clamp(x, lo(x, 60), hi(x, 60)), y); q.z = z; q.vz = .01; q.face = hero.x < x ? -1 : 1; q.w = 5; pals.push(q); sfx.pop(); return q; };
  const cheerRes = q => { Life.act(q, any3(['cheer', 'dance', 'wave', 'giggle']), 1); burst('heart', q.x, q.y - 120, 5); sfx.up(); say(q, pick(Heroes.by[q.id].say), 2.5); };
  /* oyuncu ile arkadaş yer değiştirir: aynı nesneler kalır, kimlik ve konum takas edilir */
  function swap(q) {
    const h = hero, c = h.carry, qc = toys.find(b => b.by === q); if (h.ride) { h.ride = null; h.rot = 0; } pow = null; h.dance = 0; h.act = null; q.on = q.yol = null; q.rot = 0; q.plan = null;
    const old = sv.hero; sv.hero = q.id; q.id = old; for (const k of ['x', 'y', 'z', 'face', 'A']) { const v = h[k]; h[k] = q[k]; q[k] = v; } h.tx = h.x; h.ty = h.y; q.tx = q.x; q.ty = q.y; h.st = q.st = 0; q.vz = q.z > 0 ? .01 : 0; q.w = 2.5; h.v = 0;
    if (c) { c.by = q; c.ct = 1.6; } if (qc) qc.by = h; h.carry = qc || null; sv.hat = hatOf(sv.hero); q.hat = hatOf(old); bubble = null; h.ring = 1.6; h.md = q.md = 0; idle = Math.min(idle, 0);
    sfx.magic(); burst('spark', h.x, h.y - 70, 12, 220); Life.act(h, 'cheer', 1); Life.act(q, 'wave', 1); say(null, pick(Heroes.by[sv.hero].say), 3); saveTeam(); hud();
  }
  const sendHome = q => { pals.splice(pals.indexOf(q), 1); for (const b of toys) if (b.by === q) b.by = null; if (bubble && bubble.who === q) bubble = null; sfx.whoosh(); burst('spark', q.x, q.y - 60 - q.z, 10); saveTeam(); };
  const overTeam = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return !!(t && t.closest('#team,#bTeam')); };
  /* arkadaşların kendi başına kurduğu oyunlar */
  const free = o => !pals.some(q => q.on && q.on.o === o || q.plan && q.plan.o === o) && !(hero.ride && hero.ride.obj === o);
  function planFor(q) {
    const ayri = flo(q.x) !== flo(hero.x), A = ayri ? q : hero, near = (o, d) => Math.abs(o.x - A.x) < d, r = Math.random(), any = a => a[Math.random() * a.length | 0]; q.w = 3 + Math.random() * 4;
    /* başka kattaysa çoğunlukla orada oynar, arada bir merdivenden ya da kaydıraktan yanına gelir */
    if (ayri && Math.random() < .22) { q.tx = clamp(hero.x + (Math.random() - .5) * 500, lo(hero.x, 80), hi(hero.x, 80)); q.ty = 625 + Math.random() * 62; q.run = 1; q.w = 16; return; }
    if (!ayri && Math.abs(q.x - hero.x) > 560) { q.tx = hero.x + (q.x < hero.x ? -1 : 1) * (150 + Math.random() * 160); q.ty = 625 + Math.random() * 62; q.run = 1; return; }
    if (r < .2) { const b = any(toys.filter(b => near(b, 520) && !b.by && !b.gr && !b.on && !b.hot && !(b.gone > 0) && !b.z)); if (b) { q.plan = { b }; q.w = 9; return; } }
    if (r < .42) { const o = any(objs.filter(o => (o.slide || o.id === 'sallan' || o.yer && (o.once === 'yatak' || o.s > 0)) && near(o, 620) && free(o))); if (o) { q.plan = { o, ride: 1 }; q.w = 12; return; } }
    if (r < .62) { const o = any(objs.filter(o => near(o, 480) && !o.item && !o.air && !o.npc && !o.noshade && o !== target())); if (o) { q.plan = { o }; q.w = 9; return; } }
    if (r < .8) { const z = any(pals.filter(z => z !== q && !z.sit && !z.on && !z.plan && near(z, 600)).concat(hero.v < 5 && !hero.ride && !ayri ? [hero] : [])); if (z) { q.plan = { z }; q.w = 8; return; } }
    { let best = -1; for (let i = 0; i < 7; i++) { const x = pals.length > 5 && !ayri ? clamp(cam + VW * (.05 + Math.random() * .9), lo(A.x, 80), hi(A.x, 80)) : clamp(A.x + (Math.random() - .5) * Math.min(860, VW * .9), lo(A.x, 80), hi(A.x, 80)), g = target(), m = Math.min(ayri ? 999 : Math.abs(x - hero.x), g && Math.abs(g.x - x) < 90 ? 0 : 999, ...pals.filter(z => z !== q).map(z => Math.abs((z.tx ?? z.x) - x))); if (m > best) { best = m; q.tx = x; } } } q.ty = 620 + Math.random() * 68; q.run = 0;
  }
  function doPlan(q) {
    const P = q.plan; if (!P) return; const m = P.b || P.o || P.z, s = Math.sign(q.x - m.x) || 1; if (P.b && (P.b.by || P.b.gr || P.b.gone > 0)) { q.plan = null; return; }
    const px = P.ride ? P.o.x - (P.o.slide ? 150 : 90) : m.x + s * (P.o ? Math.min(P.o.w / 2 + 34, 190) : P.b ? 34 : 104); q.tx = clamp(px, lo(q.x, 60), hi(q.x, 60)); q.ty = P.o ? clamp(P.o.y + 40, 600, 688) : clamp(m.y, 600, 690); q.run = !!P.b; if (Math.abs(q.tx - q.x) > 9) return;
    q.face = -s; q.plan = null; q.w = 3 + Math.random() * 3;
    if (P.b) { const b = P.b; if (Math.random() < .5) { b.vx = -s * (240 + Math.random() * 160); b.vz = 320; b.r = 0; sfx.boing(1); Life.act(q, 'reach', 1); } else { b.by = q; b.ct = 1.3; Life.act(q, 'hop', 1); } }
    else if (P.ride) { if (free(P.o)) { q.on = { o: P.o, t: 0, i: 0, d: P.o.yer ? P.o.yer.d : P.o.slide ? 3.2 : 6 }; if (P.o.once === 'yatak') q.md = P.o.yer.d - .4; if (!P.o.yer && !P.o.slide && Math.abs(P.o.v) < 1) P.o.v = 2; } }
    else if (P.o) { P.o.wob = 1; Life.act(q, any3(['reach', 'peek', 'clap', 'wow']), 1); }
    else { Life.act(q, 'wave', 1); if (P.z !== hero) { P.z.face = s; P.z.plan = null; Life.act(P.z, any3(['clap', 'giggle', 'cheer', 'dance']), 1, .5); Life.act(q, any3(['giggle', 'dance', 'cheer']), 1, 1.5); burst('heart', (q.x + P.z.x) / 2, q.y - 120, 3, 80); } }
  }
  const any3 = a => a[Math.random() * a.length | 0];
  /* oyuncunun yaptığına yakındakiler katılır */
  const join = (gs, R = 480) => { for (const q of pals) if (!q.on && !q.gr && !q.sit && Math.abs(q.x - hero.x) < R) { if (!q.plan) q.face = Math.sign(hero.x - q.x) || 1; Life.act(q, any3(gs), 0, .15 + Math.random() * .5); } };

  /* ── adaya giriş ── */
  function enter(i) {
    isl = L[i]; Scenes.prepare(isl, VW, SC * DPR); scene = 'play'; const r = rec(isl.id); fx = []; later = []; bubble = null; pow = null; splats = []; night = false; item = null;
    objs = isl.objs.map(o => Object.assign(Object.create(o), { s: 0, k: 99, n: 0 }));
    const has = k => count(isl, k) >= isl.tasks.find(q => q[0] === k)[2];
    for (const o of objs) { if (o.item && has('npc')) o.s = 1; if (o.once && 'saksi havuc'.includes(o.once) && (r.t[o.once] || []).includes(o.id)) o.s = 1; if (o.id === 'kardan') o.s = Math.min(4, count(isl, 'kardan')); if (o.id === 'kusak') o.s = Math.min(7, count(isl, 'kusak')); if (o.id === 'fener' && has('fener')) o.s = 1; if (o.id === 'kaz') o.s = count(isl, 'kaz'); }
    if (isl.basla) isl.basla(objs, r); cyf = cf = bak = 0; const X0 = isl.kat ? 520 : 0;
    Object.assign(hero, { x: 130 + X0, y: 640, tx: 200 + X0, ty: 640, z: 0, ride: null, act: null, mood: 'ok', face: 1 }); cam = 0;
    { const def = isl.pals.map((h, k) => h === sv.hero ? Heroes.LIST[(L.indexOf(isl) + k * 3 + 1) % 8].id : h); pals = [...new Set(sv.takim || def)].filter(h => h !== sv.hero && h !== isl.npc && Heroes.by[h]).map((h, k, A) => mkPal(h, 380 + X0 + k * Math.min(150, (VW - 440) / Math.max(1, A.length - 1)), 616 + (k * 37) % 72)); if (!sv.tepsi2) $('team').hidden = false; } hero.A = null; teamUI();
    toys = isl.toys.map(q => ({ ...q, hx: q.x, z: 0, vx: 0, vz: 0, r: 0, hot: 0 })); hero.carry = null; drag = evc = null; idle = 0; Sound.setRoot(isl.root); guide = null; pickGuide(); show(); if (!sv.seen.includes(isl.id)) { sv.seen.push(isl.id); $('tasks').hidden = false; drawTasks(); } toast(isl.name + ': ' + isl.sub); save(); Sound.speak([isl.name, guide && 'Sıradaki görevimiz şu:', guide && taskSay(guide)]);
  }
  const show = () => {
    $('toast').classList.remove('on'); $('toast').style.top = scene === 'mini' ? '112px' : '';
    const m = scene === 'map', q = scene === 'play'; $('mapTop').hidden = $('spots').hidden = !m; $('goal').hidden = $('goalS').hidden = $('bTeam').hidden = $('br').hidden = $('bMap').hidden = !q; $('miniTop').hidden = scene !== 'mini'; $('tl').hidden = $('tr').hidden = scene === 'mini'; if (!q) { $('tasks').hidden = $('team').hidden = true; } if (m) buildMap(); hud();
  };
  function hud() {
    $('bHero').innerHTML = thumb(p => Heroes.draw(p, sv.hero, { t: .5, hat: sv.hat }), 100, .72); $('seeds').innerHTML = thumb(p => Art.seed(p, 0, 0, 0, 1.15, 0), 64, 1, .5) + seedsAll();
    $('bag').hidden = !item || scene !== 'play'; if (item) $('bag').innerHTML = thumb(p => Islands.ITEMS[item].draw(p), 80, 1, .5);
    const h = Heroes.by[sv.hero]; $('bPow').querySelector('i').style.backgroundImage = `url(${Coloring.icon(POWI[sv.hero], 64, .95, .5)})`; $('bPow').querySelector('span').textContent = h.power;
    if (isl) { $('goalN').textContent = doneN(isl) + '/' + isl.tasks.length; const g = isl.tasks.find(q => q[0] === guide); $('goalI').innerHTML = g ? tIcon(g[0]) : ''; $('goalT').textContent = g ? g[1] + (g[2] > 1 ? ` (${Math.min(g[2], count(isl, g[0]))}/${g[2]})` : '') : 'Bütün görevler bitti!'; if (!$('tasks').hidden) drawTasks(); }
  }
  function pickGuide() { if (!guide || count(isl, guide) >= isl.tasks.find(q => q[0] === guide)[2]) guide = (isl.tasks.find(q => count(isl, q[0]) < q[2]) || [null])[0]; }
  const tIc = {}, tIcon = k => tIc[isl.id + k] || (tIc[isl.id + k] = thumb(Extras.icon(isl, k), 72, .66, .94));
  function drawTasks() {
    $('tasks').querySelector('h2').textContent = isl.name + ' görevleri';
    $('tasks').querySelector('ul').innerHTML = isl.tasks.map(q => { const n = Math.min(q[2], count(isl, q[0])), ok = n >= q[2]; return `<li><button data-k="${q[0]}" class="${ok ? 'ok' : ''}" aria-current="${guide === q[0]}"><i></i>${tIcon(q[0])}<span>${q[1]}</span>${q[2] > 1 ? `<em>${n}/${q[2]}</em>` : ''}</button></li>`; }).join('');
  }
  function task(k, uid) {
    const q = isl.tasks.find(q => q[0] === k); if (!q) return; const r = rec(isl.id), a = r.t[k] || (r.t[k] = []); if (a.length >= q[2] || (uid && a.includes(uid))) return; a.push(uid || a.length); idle = 0; if (a.length >= q[2]) finish(q); pickGuide(); save(); hud();
  }
  function finish(q) { after(.5, () => { sfx.task(); toast('Görev tamam: ' + q[1]); idle = 0; Sound.speak([pick(LINES.bravo)].concat(full(isl) || !guide ? [] : ['Sıradaki görevimiz şu:', taskSay(guide)]), { queue: 1 }); confetti(hero.x, hero.y - 150, 22); joy(); if (full(isl)) after(2, win); }); }
  const box = o => o.box || [-o.w / 2 - 130, -o.h - 150, o.w / 2 + 130, 46];
  function win() {
    const i = L.indexOf(isl), last = i === L.length - 1, nx = L[i + 1]; sfx.win(); const c = $('winPic').getContext('2d'), p = new Pen(c); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, 340), s = (nx || L[0]).sky; g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); c.fillStyle = g; c.fillRect(0, 0, 640, 340); if (nx) { const v = Scenes.D[nx.id]; for (let k = 0; k < 5; k++) if (!v.wall) Scenes.puff(p, k * 160, 90 + (k % 2) * 40, .6, '#ffffff', s[1], k); } p.el(LANDC[(nx || L[L.length - 1]).id][0], 320, 350, 480, 100);
    if (last) Heroes.LIST.forEach((h, k) => p.at(56 + k * 76, 318 - (k % 2) * 26, () => Heroes.lit(p, h.id, { t: .3, mood: 'joy', hat: 'tac' }), 0, .95)); else { for (const [id, a, b, z] of decor[nx.id]) p.at(390 + a * 2, 290 + b, () => { const o = obOf(nx, id); Art.shade(p, 0, 0, o.w * .5); Art.stamp(p, Art.bake({}, box(o), z * 1.75, p => o.draw(p, { s: 7, k: 99, n: 0 }, .4, W))); }, 0, z * 1.75); p.at(130, 315, () => Heroes.lit(p, sv.hero, { t: .3, mood: 'joy', hat: sv.hat }), 0, 1.5); }
    $('winT').textContent = last ? 'Bütün adalar seninle parlıyor!' : 'Yeni yer açıldı: ' + nx.name; $('winP').textContent = last ? 'Bütün mekânların görevlerini bitirdin. İstediğin yere dönüp oynamaya devam edebilirsin.' : `${isl.name} görevlerinin hepsini bitirdin!`; $('winGo').textContent = last ? 'Haritayı göster' : 'Hadi gidelim!';
    $('winGo').onclick = () => { $('win').hidden = true; if (last) { scene = 'map'; show(); } else enter(i + 1); }; $('win').hidden = false; Sound.speak(last ? ['Bütün adalar seninle parlıyor!'] : ['Yeni bir yer açıldı!', nx.name], { queue: 1 }); for (let k = 0; k < 5; k++) after(k * .4, () => confetti(cam + Math.random() * VW, 200, 26));
  }

  /* ── nesnelerin kullandığı dünya arayüzü ── */
  const after = (d, fn) => later.push({ d, fn });
  const joy = (d = 1.6) => { hero.mood = 'joy'; hero.mk = d; if (hero.v < 5 && !hero.ride && isl) Life.act(hero, any3(['cheer', 'clap', 'giggle', 'hop'])); };
  const FX = { note: ['#7367c7', '#ef5d73', '#4ab8d0'], spark: ['#ffcf3f', '#fff3b8'], snow: ['#ffffff', '#dbe7fa'], drop: ['#8fe0f0', '#4ab8d0'], heart: ['#ef5d73', '#ff98a2'], leaf: ['#4f9d5b', '#a4db6c', '#ffcf3f'], dust: ['#b99ad0', '#8a6ac8'], bub: ['#ffffff88'], puff: ['#ffffffa8'], conf: ['#ef5d73', '#ffcf3f', '#4ab8d0', '#5cc46a', '#8a6ae0'] };
  const burst = (k, x, y, n = 9, sp = 170) => { if (calm) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.4 + Math.random() * .6), C = FX[k]; fx.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, c: C[i % C.length], t: 0, d: .9 + Math.random() * .7, r: Math.random() * 6 }); } };
  const confetti = (x, y, n) => burst('conf', x, y, n, 380);
  const W = {
    sfx, hero, get art() { return art; }, get isNight() { return night; }, fx: burst, task, after, joy, say, give(id) { item = id; burst('spark', hero.x, hero.y - 100); say(null, `Aha! Bir ${Islands.ITEMS[id].name} buldum!`); hud(); },
    ride(type, obj, d) { hero.ride = { type, obj, d, t: 0, x: hero.x, y: hero.y }; joy(d + .3); join(['cheer', 'clap', 'wow'], 600); }, dance() { joy(2); hero.dance = 1.8; Life.act(hero, 'dance', 1); join(['dance'], 700); }, play(o) { play(o); }, mini() { startMini(); },
    toy(id, x, y, vx, vz) { const b = { id, x, y: 668, z: 668 - y, vx, vz, r: 0, hot: 1.5, extra: 1 }; toys.push(b); const ex = toys.filter(q => q.extra && !q.gr); if (ex.length > 7) toys.splice(toys.indexOf(ex[0]), 1); return b; },
    jet(a, b, x, y) { for (let i = 0; i < 2; i++) { const d = .3 + Math.random() * .06; fx.push({ k: 'drop', x: a, y: b, vx: (x - a) / d + (Math.random() - .5) * 50, vy: (y - b) / d - 130 * d + (Math.random() - .5) * 50, c: FX.drop[i], t: 0, d, r: 0 }); } },
    splash(x, y) { if (Math.random() < .3) burst('drop', x, y, 2, 120); for (const q of [hero, ...pals]) if (Math.abs(q.x - x) < 55 && y > q.y - 150 - (q.z || 0)) { q.mood = 'joy'; q.mk = .8; if (wet <= 0) { wet = 7; say(q === hero ? null : q, 'Fışş! Her yerim ıslandı!', 2, 1); } } },
    wind(o, v) { for (const b of toys) if (!b.gr && !b.by && Math.abs(b.x - o.x) < 620) { b.vx += v * 9; b.vz = Math.max(b.vz, 60); } },
    guest(o, x, d) { const q = pals[0]; if (q) { q.on = { o, t: 0, d, f: () => [x * Math.cos(o.a), 52 - Math.sin(o.a) * x + 12, o.a] }; } }, color() { paintOpen(); }, night(v) { night = v === undefined ? !night : v; }, shoot() { shoot = 0; }, uyu(d) { hero.md = d; }, get kim() { return sv.hero; },
    kat(y) { const f = flo(hero.x) + y; if (f < 0 || f >= isl.kat) return; hero.act = null; hero.tx = Yuva.at(f, y > 0 ? 2010 : 790); hero.ty = 645; },
  };
  function takeSeed(k, x, y) { const r = rec(isl.id); if (r.s.includes(k)) return; r.s.push(k); sfx.seed(); burst('spark', x, y, 14); const n = seedsAll(), h = Heroes.HATS.find(h => h.need === n); const q = isl.tasks.find(q => q[0] === 'seed'); if (r.s.length >= q[2]) finish(q); if (h) after(1.6, () => { sfx.magic(); toast('Yeni şapka: ' + h.name + '!'); }); pickGuide(); save(); hud(); }
  /* ── evcilik ── */
  function play(o) {
    if (o.s >= o.steps.length) o.s = 0; const [w, txt, snd, f, ex] = o.steps[o.s++], who = w ? pals[w - 1] || pals[0] || hero : hero; o.k = 0; evc = { o, t: 5.5 }; idle = 0;
    pals.forEach((q, i) => { q.sit = { x: o.x + (i % 2 ? 1 : -1) * (205 + (i >> 1) * 84), y: 652 + (i >> 1) * 14 }; q.plan = null; if (i > 1) q.role = 'yok'; q.role = o.hats[i] || q.role; q.on = q.yol = null; q.md = 0; if (isl.kat) q.z = 0; if (Math.abs(q.x - q.sit.x) > 1100) q.x = q.sit.x + Math.sign(q.x - q.sit.x) * 900; });
    if (!hero.ride) { hero.tx = o.x - 95; hero.ty = 686; hero.act = null; } say(who, txt, 4.5); Life.act(who, 'hop', 1); pals.forEach(q => { if (q !== who) Life.act(q, any3(['clap', 'giggle', 'peek', 'sway']), 0, 1 + Math.random() * 1.5); }); (sfx[snd])(); burst(f, o.x, o.y - 130, o.s === o.steps.length ? 30 : 12, o.s === o.steps.length ? 360 : 180);
    if (ex === 'sleep') { hero.md = 4.5; for (const q of pals) q.md = 4.5; } if (ex === 'fly') { W.ride('hide', o, 4); for (const q of pals) q.gone = 4; after(2, () => { sfx.chime(); burst('spark', o.x, 250, 24, 300); }); }
    if (o.s === o.steps.length) { evc.t = 8; evc.end = 1; task('evcil'); if (!ex) { Life.act(hero, 'cheer', 1); joy(3); pals.forEach((q, i) => Life.act(q, i % 2 ? 'dance' : 'cheer', 1, .15 + i * .12)); } }
  }
  /* ── oyuncaklar ── */
  const toss = (b, x, z, T = .85) => { b.by = b.on = null; b.vx = (x - b.x) / T; b.vz = (z - b.z + 450 * T * T) / T; b.hot = 2; sfx.whoosh(); };
  const cannot = b => b.gr || b.gone > 0 || b.on;
  function toyUp(b, d) {
    if (b.gr) return; if (b.gone > 0) { if ((b.gone -= d) <= 0) { if (b.kap) { const o = b.kap; b.kap = null; Object.assign(b, { x: o.x, z: 170, vz: 560, vx: (hero.x < o.x ? -1 : 1) * (180 + Math.random() * 240), hot: 0 }); sfx.boing(2); burst('spark', o.x, o.y - 150, 8); } else if (b.extra) { b.dead = 1; } else Object.assign(b, { x: b.hx, z: 420, vx: 0, vz: 0, hot: 0 }); } return; }
    const h = hero; if (b.by) { const q = b.by; b.x = q.x; b.y = q.y + 1; b.z = (q.z || 0) + 132; b.r *= .8; if (q !== h && (b.ct -= d) <= 0) { b.y = clamp(h.y + 20, 600, 690); toss(b, flo(q.x) === flo(h.x) ? h.x + h.face * 50 : q.x + q.face * 180, 0); b.hot = 0; Life.act(q, 'reach', 1); } return; }
    if (b.on) { const q = b.on; q.t += d; const [x, z, r] = q.o.seat(q.o, q.t / q.d); b.x = q.o.x + x; b.z = z + 8; b.r = q.o.slide ? b.r + d * 8 : r; if (q.t > q.d) { b.on = null; b.vx = q.o.slide ? 420 : 150; b.vz = q.o.slide ? 260 : 200; if (q.o.slide) sfx.boing(1); } return; }
    const T = Extras.TOYS[b.id], g = T.fly && b.vz < 0 ? 260 : 900; b.hot = Math.max(0, b.hot - d);
    if (h.v > 60 && !b.hot && Math.abs(b.x - h.x) < 48 && Math.abs(b.y - h.y) < 40 && b.z < 60) { b.vx = h.face * 380; b.vz = 300; sfx.boing(2); }
    b.x += b.vx * d; b.r += T.fly ? 0 : b.vx * d / 26; b.vz -= g * d; b.z += b.vz * d; if (T.fly) b.r = b.z > 4 ? clamp(-b.vz / 900, -.6, .6) * Math.sign(b.vx || 1) : b.r * .9;
    if (b.z < 0) { b.z = 0; if (b.vz < -260) sfx.boing(0); b.vz = b.vz < -90 ? -b.vz * T.b : 0; b.vx *= .82; } if (!b.z) b.vx *= 1 - d * 1.8; { const a = lo(b.x, 40), z = hi(b.x, 40); if (b.x < a || b.x > z) { b.vx *= -1; b.x = clamp(b.x, a + 1, z - 1); } }
    if (!b.hot) return;
    for (const o of objs) { const dx = b.x - o.x;
      if (o.kap && Math.abs(dx) < 88 && b.z > 40 && b.z < 200 && b.vz < 0) { b.gone = .95; b.kap = o; o.k = 0; o.n++; sfx.munch(); sfx.gulp(); after(1, () => say(o, o.line, 3, 1)); return; }
      if (o.slide && Math.abs(dx + 105) < 62 && b.z > 130) { b.on = { o, t: .75, d: 2.3 }; return sfx.whoosh(); }
      if (o.id === 'sallan') { const [x, z] = o.seat(o); if (Math.hypot(dx - x, b.z - z) < 62 && b.vz <= 0) { b.on = { o, t: 0, d: 6 }; if (Math.abs(o.v) < 1) o.v = 2; return sfx.up(); } }
      if (o.id === 'tahter' && Math.abs(dx) < 150 && b.z < 80 && b.vz < 0) { b.z = 82; b.vz = 820; b.vx = -dx * .8; o.v += dx > 0 ? 6 : -6; b.hot = 1; return sfx.boing(3); }
      if (o.npc && Math.abs(dx) < 55 && b.z < 160) { if (T.food) return eat(b, o); b.hot = 0; b.vx = -Math.sign(b.vx || 1) * 200; b.vz = 300; o.happy = 1.5; sfx.boing(2); return say(o, 'Hihi, gıdıklandım!', 2, 1); } }
    for (const q of [h, ...pals]) if (q !== b.from && Math.abs(b.x - q.x) < 52 && b.z < 150 + (q.z || 0) && !(q === h && h.carry)) { if (T.food) return eat(b, q); if (q === h) { if (b.lob) continue; h.carry = b; b.by = h; joy(1); return sfx.up(); } b.by = q; b.ct = .9; q.mk = 1.2; sfx.up(); burst('spark', q.x, q.y - 130, 5); return say(q, pick(LINES.tut), 2, 1); }
  }
  function eat(b, q) { b.gone = 2.6; if (hero.carry === b) hero.carry = null; b.by = null; sfx.munch(); burst('heart', q.x, q.y - 120 - (q.z || 0), 7); if (q.npc) q.happy = 2; else { q.mk = 2; q.mood = 'joy'; } say(q === hero ? null : q, pick(LINES.yum), 2.5, 1); }
  function throwCarry(x, z) { const b = hero.carry; hero.carry = null; b.from = hero; after(.5, () => { b.from = null; }); b.y = clamp(hero.y + 10, 600, 690); Life.act(hero, 'reach', 1); toss(b, x ?? hero.x + hero.face * 420, z || 0); if (x === undefined) b.lob = 1; after(1.2, () => { b.lob = 0; }); hero.sv = 2.4; }
  function palUp(q, i, d) {
    q.mk -= d; if (q.md) q.md = Math.max(0, q.md - d); if (q.gone > 0) q.gone -= d; const px = q.x, say1 = bubble && bubble.who === q, carry = toys.some(b => b.by === q), L0 = q.lag || 0;
    const pose = v => { const V = clamp((q.x - px) / Math.max(d, .001) / 350, -1.4, 1.4) * q.face; q.lag = L0 + (V - L0) * Math.min(1, d * 9); Life.step(q, q.id, d, { v, talk: say1, carry, air: q.gr || q.z > 20 && !q.on || q.on && q.on.o.slide, busy: q.on || q.gr || q.plan, sleep: q.md, lag: q.lag * 1.1, gx: clamp((hero.x - q.x) / 300, -1, 1) * q.face }, k => burst(k, q.x, q.y - 80, 1, 90)); };
    if (q.gr) return pose(0); q.rot = 0;
    if (q.on) { const r = q.on; r.t += d; const [x, z, a] = r.f ? r.f() : r.o.seat(r.o, r.t / r.d, r.i); if (r.o.yer) { q.y = r.o.y + 6; q.ty = 640; q.face = 1; } q.x = r.o.x + x; q.z = z; q.rot = a; q.mk = .4; q.st = 0; if (r.t > r.d) { q.on = null; q.vz = 160; q.tx = q.x; q.w = 2; if (r.o.slide) { q.x += 30; q.tx = q.x + 90; } } return pose(0); }
    if (q.yol) { const r = q.yol; r.t += d; q.vz = 0; q.st = r.up ? q.st + d * 13 : 0; if (yolda(q, r)) { q.yol = null; if (!r.up) Life.act(q, 'hop', 1); } return pose(r.up ? 200 : 0); }
    if (q.z > 0 || q.vz) { q.vz = (q.vz || 0) - 1100 * d; q.z += q.vz * d; if (q.z <= 0) { const V = -q.vz; q.z = q.vz = 0; Life.kick(q, clamp(V / 160, 1.5, 5)); sfx.boing(1); if (V > 330) fx.push({ k: 'puff', x: q.x - 22, y: q.y - 4, vx: -60, vy: -20, t: 0, d: .5 }, { k: 'puff', x: q.x + 22, y: q.y - 4, vx: 60, vy: -20, t: 0, d: .5 }); } return pose(0); }
    let sp = q.run ? 330 : 150; const far = Math.abs(q.x - hero.x); if (q.sit) { q.tx = q.sit.x; q.ty = q.sit.y; sp = 420; } else { if (far > 900 && !q.plan && !isl.kat) { q.x = hero.x + Math.sign(q.x - hero.x) * Math.min(far, VW * .75 + 120); q.w = 0; } if (q.plan) doPlan(q); if ((q.w -= d) < 0) { q.plan = null; if (!say1 && !carry) planFor(q); } }
    if (!q.sit && !q.plan && Math.abs(q.tx - q.x) < 6) for (const z of [hero, ...pals]) if (z !== q && !(z.z > 0) && Math.abs(z.x - q.x) < 84 && Math.abs(z.y - q.y) < 46 && (z === hero || pals.indexOf(z) < i)) { const s = Math.sign(q.x - z.x) || (i % 2 ? 1 : -1); q.tx = clamp(z.x + s * (120 + i * 22), lo(q.x, 60), hi(q.x, 60)); q.run = 0; break; }
    const G = isl.kat && flo(q.tx) !== flo(q.x) ? durak(q.x, q.tx) : null, dx = (G ? G.x : q.tx) - q.x, dy = (G ? G.y : q.ty ?? q.y) - q.y, D = Math.hypot(dx, dy); if (G && D < 6) { q.yol = { up: G.up, f: G.f, t: 0, d: G.up ? 1.9 : 1.5 }; q.plan = null; return pose(0); }
    const g = Life.of(q).g, still = !q.sit && (say1 || g && g !== 'reach');
    if (D > 5 && !still) { const m = Math.min(D, sp * d); q.x += dx / D * m; q.y += dy / D * m; q.st += d * (sp > 200 ? 14 : 9.5); if (Math.abs(dx) > 5) q.face = Math.sign(dx); pose(sp); } else { q.st = 0; if (q.sit && evc) q.face = Math.sign(evc.o.x - q.x); pose(0); }
  }
  function talk(o) {
    const q = isl.tasks[0]; if (count(isl, 'npc')) { say(o, ['Seni görmek ne güzel!', 'Bugün hava harika, değil mi?', isl.thanks][o.n % 3]); joy(); return; }
    if (item === isl.need) { item = null; o.happy = 3; say(o, isl.thanks, 6); burst('heart', o.x, o.y - 120, 14); task('npc'); } else say(o, isl.hello, 7);
  }
  function useObj(o) {
    if (o.k < .35) return; o.k0 = o.k; o.k = 0; o.n++; if (o.npc) { Life.act(hero, 'wave', 1); return talk(o); } if (!o.air) Life.act(hero, 'reach', 1); join(['clap', 'wow', 'giggle', 'hop', 'peek']); o.tap(o, W); if (isl.hid.includes(o.id) && !rec(isl.id).s.includes(o.id)) after(.7, () => { if (isl.hid.includes(o.id) && !rec(isl.id).s.includes(o.id)) { takeSeed(o.id, o.x, o.y - 120); fx.push({ k: 'seed', x: o.x, y: o.y - 110, vx: 0, vy: -90, t: 0, d: 1.3 }); toast('Saklı bir ışık tohumu buldun!'); } });
  }
  function ability() {
    if (pow || hero.ride || scene !== 'play') return; const id = sv.hero; pow = { id, t: 0, d: id === 'tikir' || id === 'isil' ? 7 : id === 'pofu' ? 4 : 2.6 }; joy(pow.d); ({ nuba: sfx.spin, luma: sfx.pop, mandal: sfx.up, pofu: sfx.whoosh, tikir: sfx.magic, isil: sfx.lamp, murek: sfx.splash, kazim: sfx.dig })[id]();
    if (id === 'murek') for (let i = 0; i < 9; i++) splats.push({ x: hero.x + (Math.random() - .5) * 460, y: 540 + Math.random() * 150, r: 16 + Math.random() * 26, c: FX.conf[i % 5], t: -i * .08 });
    join(['wow', 'cheer', 'clap'], 700); if (id === 'mandal') { after(.9, () => burst('heart', hero.x, hero.y - 100, 12)); }
    if (id === 'kazim') hero.tx = clamp(hero.x + hero.face * 420, lo(hero.x, 60), hi(hero.x, 60));
  }

  /* ── mini oyun ── */
  function startMini() {
    const m = Minis[isl.mini]; scene = 'mini'; bubble = null; mini = { m, t: 0, score: 0, hero: sv.hero, hat: sv.hat, mood: 'ok', mk: 0, sfx, p: [], over: 0,
      good(x, y) { this.score++; this.mood = 'joy'; this.mk = .8; sfx.note(this.score - 1); this.fx('spark', x, y); $('miniP').style.width = this.score / m.goal * 100 + '%'; if (this.score >= m.goal && !this.over) { this.over = .01; sfx.win(); $('miniH').textContent = 'Harika! Başardın!'; for (let i = 0; i < 40; i++) this.fx('conf', 500, 250, 1, 700); } }, bad() { sfx.no(); this.mood = 'wow'; this.mk = .7; },
      fx(k, x, y, n = 8, v = 260) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, C = FX[k]; this.p.push({ k, x, y, vx: Math.cos(a) * v * Math.random(), vy: Math.sin(a) * v * Math.random() - 120, c: C[Math.random() * C.length | 0], t: 0, d: 1.1, r: a }); } } };
    m.start(mini); { const k = .3, c = snap = Art.mk(VW * k, VH * k), x = c.getContext('2d'), q = new Pen(x); x.scale(k, k); x.fillStyle = Scenes.lin(x, 0, VH * .75, ...isl.sky); x.fillRect(0, 0, VW, VH); x.translate(0, OY); Scenes.back(q, isl, 700, VW, VH, t, OY); } $('miniT').textContent = m.title; $('miniH').textContent = m.help; $('miniP').style.width = 0; Sound.speak(m.help); show();
  }
  const endMini = ok => { mini = null; scene = 'play'; show(); if (ok) task('mini'); };
  const mbox = () => { const s = Math.min(VW / 1020, (VH - 90) / 710); return { s, x: (VW - 1000 * s) / 2, y: 90 + (VH - 90 - 700 * s) / 2 }; };

  /* ── güncelleme ── */
  function update(d) {
    t += d; flash = Math.max(0, flash - d * 3); shoot += d; for (const l of [...later]) if ((l.d -= d) <= 0) { later.splice(later.indexOf(l), 1); l.fn(); }
    for (const f of fx) { f.t += d; f.x += f.vx * d; f.y += f.vy * d; if (f.k !== 'seed' && f.k !== 'puff') f.vy += (f.k === 'bub' ? -60 : 260) * d; } fx = fx.filter(f => f.t < f.d);
    if (scene === 'mini') { const g = mini; g.t += d; if ((g.mk -= d) < 0) g.mood = 'ok'; for (const f of g.p) { f.t += d; f.x += f.vx * d; f.y += f.vy * d; f.vy += 400 * d; } g.p = g.p.filter(f => f.t < f.d); if (g.over) { g.mood = 'joy'; if ((g.over += d) > 2.2) endMini(true); } else { g.key = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0); g.m.up(g, d); } return; }
    if (scene !== 'play') return;
    nk += ((night ? 1 : 0) - nk) * Math.min(1, d * 3); wet -= d; if (hero.md) hero.md = Math.max(0, hero.md - d); if (evc && (evc.t -= d) <= 0) { const o = evc.o, near = Math.abs(hero.x - o.x) < 700; if (!evc.end && near) play(o); else { evc = null; if (o.s >= o.steps.length) o.s = 0; for (const q of pals) { q.sit = q.role = null; } } }
    idle += d; if (idle > 30 && guide && !Sound.talking && !bubble && !hero.ride && !evc && !drag && $('tasks').hidden && !document.querySelector('.modal:not([hidden])')) { idle = -12; Sound.speak([pick(LINES.nag), taskSay(guide)]); $('goal').classList.remove('ring'); void $('goal').offsetWidth; $('goal').classList.add('ring'); }
    for (const o of objs) { o.k += d; if (o.upd) o.upd(o, d, W); if (o.roam && o.rk) { o.rt = (o.rt || 0) + d; o.dx = Math.sin(o.rt / 4.4 * TAU) * o.roam; if (o.rt > 4.4) o.rt = o.rk = o.dx = 0; } if (o.kap) o.want = toys.some(b => (b.gr || b.hot) && Math.abs(b.x - o.x) < 260); if (o.happy) o.happy = Math.max(0, o.happy - d); } if (bubble && (bubble.t -= d) < 0) bubble = null;
    const h = hero, pvx = h.x; h.mk -= d; h.sq = (h.sq || 0) + ((h.sv = (h.sv || 0) * (1 - d * 9) - (h.sq || 0) * 320 * d)) * d;
     if (h.mk < 0) h.mood = 'ok'; if (h.md) h.mood = 'sleep'; if (h.dance) h.dance = Math.max(0, h.dance - d);
    for (const s of splats) s.t += d; splats = splats.filter(s => s.t < 14);
    if (pow) { pow.t += d; if (pow.id === 'tikir' && Math.random() < .6 && Math.abs(h.v) > 1) splats.push({ x: h.x, y: h.y + (Math.random() - .5) * 20, r: 13, c: `hsl(${t * 160 % 360} 85% 68%)`, t: 5 }); if (pow.id === 'luma' && Math.random() < .3) burst('bub', h.x, h.y - 60 - h.z, 1, 60); if (pow.t > pow.d) pow = null; }
    if (h.ride) { const r = h.ride, o = r.obj; r.t += d; const k = r.t / r.d; h.v = 0; h.z = 0;
      if (r.type === 'yol') { h.st = r.up ? h.st + d * 13 : 0; if (r.up && (r.n || 0) < k * 8) { r.n = (r.n || 0) + 1; sfx.note(r.n - 1); } if (yolda(h, r)) { h.ride = null; if (!r.up) { sfx.boing(1); burst('dust', h.x, h.y - 10, 8); joy(1); } } } else if (r.type === 'cart') { h.x = o.x + (o.dx || 0); h.y = o.y; } else if (r.type === 'bounce') { h.x = o.x; h.y = o.y + 1; h.z = o.h * .85 + Math.abs(Math.sin(r.t * 6.7 / 2 * 1.0)) * 190; } else if (r.type === 'spin') { h.x = o.x; h.y = o.y - 1; h.z = 66; h.face = Math.sin(r.t * 9) > 0 ? 1 : -1; } else if (r.type === 'soak') { h.x = o.x; h.y = o.y; } else if (r.type === 'swing') { h.x = o.x; h.y = o.y + 1; } else if (r.type === 'seat') { const [x, z, a] = o.seat(o, k); h.x = o.x + x; h.y = o.y + 1; h.z = z; h.rot = a; h.face = 1; } else if (r.type === 'hop') h.z = Math.abs(Math.sin(k * Math.PI * 2)) * 80; else if (r.type === 'hide') { h.x = o.x; h.y = o.y + 1; }
      if (k >= 1 && r.type !== 'yol') { h.ride = null; h.z = 0; h.rot = 0; if (r.type !== 'hop') { h.x = clamp(o.x + (o.dx || 0) + (r.type === 'cart' ? 0 : o.slide ? 185 : -o.w / 2 - 20), lo(o.x, 50), hi(o.x, 50)); h.y = Math.min(690, o.y + 34); if (r.type === 'cart') h.y = 600; } h.tx = h.x; h.ty = h.y; } }
    else {
      const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0); if (kx || ky) { h.tx = h.x + kx * 60; h.ty = h.y + ky * 40; h.act = null; h.tx = clamp(h.tx, lo(h.x, 50), hi(h.x, 50)); if (isl.kat && ky < 0 && Math.abs(h.x - Yuva.at(flo(h.x), Yuva.FOOT)) < 80) W.kat(1); if (isl.kat && ky > 0 && Math.abs(h.x - Yuva.at(flo(h.x), Yuva.DELIK)) < 90) W.kat(-1); }
      h.tx = clamp(h.tx, lo(h.tx, 50), hi(h.tx, 50)); h.ty = clamp(h.ty, 548, 695); const G = isl.kat && flo(h.tx) !== flo(h.x) ? durak(h.x, h.tx) : null; const dx = (G ? G.x : h.tx) - h.x, dy = (G ? G.y : h.ty) - h.y, D = Math.hypot(dx, dy), sp = pow && (pow.id === 'nuba' || pow.id === 'kazim') ? 640 : 350, m = Math.min(D, sp * d); h.v = m / d; if (D > 2) { h.x += dx / D * m; h.y += dy / D * m; h.st += d * 13; if (Math.abs(dx) > 4) h.face = Math.sign(dx); } else if (G) { h.ride = { type: 'yol', up: G.up, f: G.f, obj: G.o, t: 0, d: G.up ? 1.9 : 1.5 }; G.o.k = 0; if (!G.up) { sfx.whoosh(); say(null, pick(LINES.hop), 1.8, 1); } let n = 0; for (const q of pals) if (n < 3 && flo(q.x) === G.f && Math.abs(q.x - h.x) < 900 && !q.on && !q.yol && !q.sit && !q.gr && !q.md && !toys.some(b => b.by === q)) { n++; q.plan = null; q.w = 16; q.run = 1; q.tx = Yuva.at(G.f + (G.up ? 1 : -1), G.up ? 1960 - n * 130 : 720 + n * 130); q.ty = 620 + n * 20; } } else { h.st = 0; if (h.act) { const a = h.act; h.act = null; a(); } }
      const gz = pow && pow.id === 'pofu' ? 150 * Math.sin(Math.min(1, pow.t / pow.d) * Math.PI) : pow && pow.id === 'luma' ? 90 * Math.sin(pow.t / pow.d * Math.PI) : 0; h.z += (gz - h.z) * Math.min(1, d * 10);
    }
    { const mv = h.v > 20 && !h.ride; if (mv !== h.was) { h.sv = (h.sv || 0) + (mv ? -1.6 : 2.2); h.was = mv; } if (h.z < 3 && h.pz > 12) h.sv = 3.2; h.pz = h.z; const L = clamp((h.x - pvx) / Math.max(d, .001) / 350, -1.4, 1.4) * h.face; h.lag = (h.lag || 0) + (L - (h.lag || 0)) * Math.min(1, d * 7); h.dust = (h.dust || 0) - d; if (mv && h.dust < 0 && h.z < 3) { h.dust = .22; fx.push({ k: 'puff', x: h.x - h.face * 14, y: h.y - 4, vx: -h.face * 40, vy: -26, t: 0, d: .5 }); } }
    if (h.ring > 0) h.ring -= d; Life.step(h, sv.hero, d, { v: h.ride ? 0 : h.v, talk: bubble && bubble.who === h, carry: h.carry, air: h.z > 24 || h.ride && (/slide|swing|bounce|seat|cart/.test(h.ride.type) || h.ride.type === 'yol' && !h.ride.up), busy: h.ride || drag, sleep: h.md, lag: h.lag * 1.1, gx: 0 }, k => burst(k, h.x, h.y - 80, 1, 90));
    for (const o of objs) { o.wb = (o.wb || 0) + (o.wv || 0) * d; o.wv = (o.wv || 0) * (1 - d * 5) - o.wb * 260 * d; if (o.wob) { o.wv += 1.5; o.wob = 0; } if (o.k < d * 1.5 && !o.wt) { o.wv += 2; o.wt = 1; } else if (o.k > .1) o.wt = 0; const nr = h.v > 60 && Math.abs(h.x - o.x) < o.w * .4 + 10 && Math.abs(h.y - o.y) < 90; if (nr && !o.nr && !o.dev && o.w < 230) o.sv = (o.sv || 0) + h.face * 1.1; o.nr = nr; o.sw = (o.sw || 0) + (o.sv || 0) * d; o.sv = (o.sv || 0) * (1 - d * 3.2) - o.sw * 90 * d; }
    if (idle > 5 && (W.hint = (W.hint || 0) + d) > 3.4) { W.hint = 0; const c = objs.filter(o => !o.item && !o.air && Math.abs(o.x - h.x) < 560 && !o.held); const o = c.length && any3(c); if (o) { o.wob = 1; burst('spark', o.x + (Math.random() - .5) * o.w * .5, o.y - o.h * .8, 3, 60); } }
    isl.seeds.forEach(([x, z], i) => { if (!rec(isl.id).s.includes(i) && Math.abs(h.x - x) < 55) takeSeed(i, x, 600 - z); });
    if (drag && drag.b && drag.mv) { const sx = drag.sx; if (sx < 90 || sx > VW - 90) { h.tx = h.x + (sx < 90 ? -120 : 120); h.ty = h.y; } if (isl.kat) { const Y = drag.sy; if (Y < 90) bak += d * 1.1; else if (Y > VH - 70) bak -= d * 1.1; bak = clamp(bak, -flo(h.x), isl.kat - 1 - flo(h.x)); tasi(drag, sx, Y); } else drag.b.x = clamp(sx + cam, 40, isl.w - 40); } else if (bak) bak = (bakT -= d) < 0 ? 0 : bak; if (drag) bakT = 1.6;
    pals.forEach((q, i) => palUp(q, i, d)); for (const b of toys) toyUp(b, d); toys = toys.filter(b => !b.dead);
    if (isl.kat) { const f = flo(h.x); if (f !== cf) { cam += (f - cf) * FW; cf = f; } const y = f + h.z / FH * (h.ride && h.ride.type === 'yol' ? 1 : 0) + bak; cyf += (y - cyf) * Math.min(1, d * 6); }
    cam += (clamp(h.x - VW / 2 + h.face * 60, lo(h.x), Math.max(lo(h.x), hi(h.x) - VW)) - cam) * Math.min(1, d * 4);
  }

  /* ── çizim ── */
  function fxDraw(p, list) { for (const f of list) { const a = 1 - f.t / f.d; cx.globalAlpha = Math.min(1, a * 2); p.at(f.x, f.y, () => { if (f.k === 'conf') p.rr(f.c, -7, -4, 14, 9, 2); else if (f.k === 'heart') p.f(f.c, c => { c.moveTo(0, 12); c.bezierCurveTo(-24, -5, -9, -19, 0, -6); c.bezierCurveTo(9, -19, 24, -5, 0, 12); c.closePath(); }); else if (f.k === 'note') { p.el(f.c, 0, 0, 8, 6, -.4); p.s(f.c, 4, c => { c.moveTo(6, -1); c.lineTo(6, -24); c.lineTo(16, -18); }); } else if (f.k === 'spark') p.f(f.c, c => star(c, 0, 0, 13, 4, .35)); else if (f.k === 'leaf') p.f(f.c, c => Art.leaf(c, 7, 22)); else if (f.k === 'bub') p.el(f.c, 0, 0, 13, 13, 0, '#fff'); else if (f.k === 'seed') Art.seed(p, 0, 0, t, 1.5); else if (f.k === 'puff') p.el('#ffffffa8', 0, 0, 6 + f.t * 22, 4 + f.t * 13); else p.el(f.c, 0, 0, 7); }, f.k === 'conf' || f.k === 'leaf' ? f.r + f.t * 6 : f.k === 'heart' || f.k === 'note' || f.k === 'seed' || f.k === 'puff' ? 0 : f.r); cx.globalAlpha = 1; } }
  const LT = key => ({ key, amb: Scenes.AMB[isl.id], rim: Scenes.RIM[isl.id], off: low });
  const gaze = (w, tx) => { const x = tx ?? (bubble && bubble.who !== w ? bubble.who.x : (target() || w).x); const d = (x - w.x) / 260; return { gx: clamp(d, -1, 1) * (w.face || 1), gy: .1 }; };
  function drawHero(p) {
    const h = hero, r = h.ride, P = pow && pow.id, sq = 0, AX = Life.of(h).x, AZ = r ? 0 : Life.of(h).z;
    if (r && r.type === 'hide') { if (r.t > .3 && r.t < r.d - .25) return; } if (!(r && (r.type === 'soak' || r.obj.yer))) { if (h.ring > 0 || pals.length) p.deco(c => { const k = h.ring > 0 ? h.ring / 1.6 : 0; c.globalAlpha = .5 + k * .5; p.s('#fff6c9', 4 + k * 5, c => c.ellipse(h.x, h.y - 2, 50 + k * 26 + Math.sin(t * 3) * 1.5, 13 + k * 7, 0, 0, TAU)); }); Art.shade(p, h.x, h.y, 42 * (1 - Math.min(.6, (h.z + AZ) / 350))); }
    if (P === 'kazim' && pow.t < pow.d - .4) { p.at(h.x, h.y, () => { p.f('#9a7a68', c => { c.moveTo(-46, 4); c.quadraticCurveTo(0, -56 - Math.sin(t * 22) * 5, 46, 4); c.closePath(); }); }); if (Math.random() < .3) burst('dust', h.x, h.y - 20, 1); return; }
    cx.save(); if (r && r.type === 'soak') { cx.beginPath(); cx.rect(h.x - 200, h.y - 400, 400, 384); cx.clip(); cx.translate(0, 36); }
    if (r && r.type === 'cart') { cx.beginPath(); cx.rect(h.x - 200, h.y - 400, 400, 308); cx.clip(); cx.translate(0, -40); }
    const sw = r && r.type === 'swing' ? r.obj.a || 0 : 0; p.at(h.x - Math.sin(sw) * 210, h.y - h.z - AZ - (r && r.type === 'swing' ? 292 - Math.cos(sw) * 226 : 0), () => { if (P === 'nuba') { p.at(0, -48, () => { for (let i = 0; i < 12; i++) p.at(0, 0, () => p.f(['#2f7d4b', '#7cbf5e', '#4f9d5b'][i % 3], c => Art.leaf(c, 18, 56)), i * TAU / 12); p.el('#9a6547', 0, 0, 20); }, t * 16 * h.face); return; } Heroes.lit(p, sv.hero, Life.opt(h, { t, st: h.st, mood: h.mood === 'joy' && Life.of(h).mood ? 'ok' : h.mood, hat: sv.hat, face: h.face, talk: bubble && bubble.who === h, ...gaze(h, h.v > 5 ? h.tx : null) }), LT('h')); if (P === 'luma') { p.el('#ffffff33', 0, -60, 84, 84, 0, '#ffffffcc'); p.el('#ffffffaa', -34, -96, 15, 9, -.7); } if (P === 'mandal') for (let i = 0; i < 5; i++) { const a = t * 3 + i * TAU / 5; p.el('#ff9a2e', Math.cos(a) * 76, -70 + Math.sin(a) * 26, 13); } if (P === 'isil') p.glow(0, -50, 320, '#ffe9a0', .75); }, r && r.type === 'swing' ? (r.obj.a || 0) : h.rot ? h.rot : AX.lean * h.face, 1 + sq + (h.sq || 0) + AX.sq, 1 - sq - (h.sq || 0) - AX.sq);
    cx.restore(); if (item) p.at(h.x + h.face * 44, h.y - 60 - h.z, () => Islands.ITEMS[item].draw(p, t), 0, .72);
  }
  const target = () => { if (!guide) return null; const r = rec(isl.id); if (guide === 'npc') { if (item) return objs.find(o => o.npc); return r.met ? objs.find(o => o.item) : objs.find(o => o.npc); } if (guide === 'seed') { const c = isl.seeds.map(([x, z], i) => ({ x, y: 600, h: z + 40, i })).filter(q => !r.s.includes(q.i)).concat(objs.filter(o => isl.hid.includes(o.id) && !r.s.includes(o.id))); return c.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]; } const a = r.t[guide] || []; return objs.filter(o => o.once === guide && !a.includes(o.id)).sort((a, b) => isl.kat ? Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x) : 0)[0] || objs.find(o => o.id === guide); };
  function speech(p) {
    const b = bubble, o = b.who, x = clamp(sxOf(o.x || hero.x), 30, VW - 30), y0 = dyOf(o.x || hero.x) + (o === hero ? hero.y - hero.z - 145 : (o.y || 600) - (o.z || 0) - (o.npc ? 170 : o.kap ? 190 : o.id === 'kitap' ? 160 : 150)), S = VW < 760 ? 25 : 22; cx.font = `700 ${S}px "Baloo 2",system-ui,sans-serif`; const mw = Math.min(410, VW - 70), w = []; let l = ''; for (const q of b.txt.split(' ')) { if (cx.measureText(l + q).width > mw) { w.push(l); l = ''; } l += q + ' '; } w.push(l); const bw = Math.max(...w.map(q => cx.measureText(q.trim()).width)) + 44, bh = w.length * (S + 6) + 26, bx = clamp(x - bw / 2, 12, VW - bw - 12), y = clamp(y0, bh + 84 - OY, Math.max(bh + 85 - OY, VH - OY - 30));
    p.rr('#fffdf6', bx, y - bh, bw, bh, 24); p.po('#fffdf6', [[x - 13, y - 3], [x + 13, y - 3], [x, y + 17]]); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#2d2342'; w.forEach((q, i) => cx.fillText(q.trim(), bx + bw / 2, y - bh + 14 + (S + 6) * (i + .5)));
  }
  function drawPlay(p, ui = true) {
    const oy = OY, g = cx.createLinearGradient(0, 0, 0, VH * .75); g.addColorStop(0, isl.sky[0]); g.addColorStop(1, isl.sky[1]); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH); cx.save(); cx.translate(0, oy);
    Scenes.back(p, isl, cam, VW, VH, t, oy); if (nk > .02 && !isl.dark) { cx.globalAlpha = nk; for (let i = 0; i < 30; i++) p.el('#fff', Islands.rnd(i) * VW, Islands.rnd(i + 60) * 300 - oy * .5, 2 + Math.sin(t * 2 + i)); cx.globalAlpha = 1; }
    if (isl.kat) { Yuva.arka(p, cam - cf * FW, cyf, VW, VH, oy, t); if (shoot < 1.4) p.s('#fff', 5, c => { const a = shoot / 1.4, x = 560 + a * 1200 - (cam - cf * FW), y = (cyf - 3) * FH + 196 + a * 90; c.moveTo(x, y); c.lineTo(x - 110, y - 10); }); }
    else if (shoot < 1.4) p.s('#fff', 5, c => { const a = shoot / 1.4 * VW; c.moveTo(a, 60 + a * .15); c.lineTo(a - 120, 42 + a * .15); });
    const C0 = cam; for (let F = isl.kat ? isl.kat - 1 : 0; F >= 0; F--) { const dy = isl.kat ? (cyf - F) * FH : 0; if (isl.kat) { if (dy > VH - oy + 700 || dy + 740 < -oy) continue; cam = C0 + (F - cf) * FW; }
    cx.save(); cx.translate(-cam, dy); for (const s of splats) if (s.t > 0) { cx.globalAlpha = Math.min(1, (14 - s.t) / 3) * .85; p.el(s.c, s.x, s.y, s.r * Math.min(1, s.t * 5), s.r * .45 * Math.min(1, s.t * 5)); } cx.globalAlpha = 1;
    if (!isl.kat && count(isl, 'npc')) { const K = FX.conf; for (let a = Math.floor(cam / 300) * 300; a < cam + VW + 300; a += 300) { p.s('#6a5f86', 3, c => { c.moveTo(a, 90 - oy * .3); c.quadraticCurveTo(a + 150, 160 - oy * .3, a + 300, 90 - oy * .3); }); for (let i = 1; i < 6; i++) { const u = i / 6, y = 90 - oy * .3 + 140 * u * (1 - u); p.glow(a + 300 * u, y + 12, 34, K[i % 5], .4); p.el(K[i % 5], a + 300 * u, y + 12, 9, 12); } } }
    const q = objs.filter(o => o.x > cam - 700 && o.x < cam + VW + 400).map(o => [o.y, () => { const wob = o.air ? 0 : clamp(o.wb || 0, -.12, .12) * Math.min(1, 200 / Math.max(o.w, o.h)); p.at(o.x + (o.roam && o.dx || 0), o.y, () => { if ((!o.item || !o.s) && !o.air && !o.noshade && !'kusak golet kaplica kaz birik'.includes(o.id)) Art.shade(p, o.roam ? 0 : o.dx || 0, 0, o.w * .5); if (o.npc) { const J = o.happy ? Life.hop((t * 1.15) % 1, 34) : { z: 0, sq: bubble && bubble.who === o ? Math.sin(t * 9) * .018 : Math.sin(t * 2) * .008 }; p.at(0, -J.z, () => { const Q = SC * DPR; o.spr = Art.bake(o.spr || {}, [-140, -200, 140, 24], Q, q => { const br = Math.sin(t * 2.3) * .012, P = Art.pose; Object.assign(P, { talk: bubble && bubble.who === o ? 1 : 0, lag: 0, sw: 0, ...gaze({ x: o.x }, hero.x) }); q.at(0, 0, () => Heroes.NPC[o.npc](q, t, o.happy ? 'joy' : 'ok'), 0, 1 - br, 1 + br); P.talk = P.gx = P.gy = 0; }, LT()); Art.stamp(p, o.spr); }, J.z || o.happy ? Math.sin(t * 5) * .05 : 0, 1 + J.sq, 1 - J.sq); if (!count(isl, 'npc') && !(bubble && bubble.who === o)) p.at(0, -196 + Math.sin(t * 3) * 5, () => { p.rr('#fffdf6', -34, -34, 68, 62, 22); p.po('#fffdf6', [[-9, 26], [9, 26], [0, 40]]); p.at(0, -3, () => Islands.ITEMS[isl.need].draw(p, 0), 0, .72); }); } else { if (o.back) o.back(p, o, t); if (!o.spr || o.k < 5 || o.held || Math.abs(o.v || 0) > .02 || o.on > 0 || o.go !== undefined || (fr + (o.x | 0)) % (low ? 6 : 3) === 0) o.spr = Art.bake(o.spr || {}, box(o), Math.min(2, SC * DPR), q => o.draw(q, o, t, W), LT()); Art.stamp(p, o.spr, !!o.item); if (o.front) o.front(p, o, t); } }, o.npc || o.air ? 0 : o.sw || 0, 1 + wob, 1 - wob); }]);
    if (flo(hero.x) === F) q.push([hero.y, () => drawHero(p)]); for (const z of pals) if (!(z.gone > 0)) q.push([z.y + (z.on && !z.on.o.yer ? -40 : 0) + (z.gr ? 200 : 0), () => { if (z.x < cam - 140 || z.x > cam + VW + 140) return; const A = Life.of(z), X = A.x, Z = (z.z || 0) + A.z, n = pals.indexOf(z), many = pals.length > 3 || low, G = z.gr ? 1.06 : 1; if (!(z.on && z.on.o.yer)) Art.shade(p, z.x, z.y, 38 * (1 - Math.min(.6, Z / 350))); p.at(z.x, z.y - Z, () => Heroes.lit(p, z.id, Life.opt(z, { t: t + 1 + n * .7, st: z.gr ? t * 16 : z.st, mood: z.md ? 'sleep' : z.gr ? 'wow' : 'ok', hat: z.role || z.hat, face: z.face, hold: many && (fr + n) % (low ? 3 : 2), talk: bubble && bubble.who === z, ...gaze(z, Math.abs(hero.x - z.x) < 500 ? hero.x : z.x) }), LT('p')), z.gr ? Math.sin(t * 8) * .12 : z.rot || X.lean * z.face, .94 * G * (1 + X.sq), .94 * G * (1 - X.sq)); }]);
    for (const b of toys) if (!(b.gone > 0) && b.x > cam - 60 && b.x < cam + VW + 60) q.push([b.y + (b.gr ? 200 : 0), () => { const T = Extras.TOYS[b.id]; Art.shade(p, b.x, b.y, 24 * (1 - Math.min(.6, b.z / 400))); const G = b.gr ? 1.22 : 1; if (!T.spr || T.q !== SC * DPR) { T.q = SC * DPR; T.spr = Art.bake({}, [-46, -46, 46, 46], Math.min(2.4, T.q * 1.2), q => T.draw(q), LT()); } p.at(b.x, b.y - T.r * .92 - b.z, () => Art.stamp(p, T.spr), b.r, (T.fly && b.vx < 0 ? -G : G), G); }]);
    isl.seeds.forEach(([x, z], i) => { if (flo(x) === F && !rec(isl.id).s.includes(i)) q.push([601, () => { Art.shade(p, x, 610, 20); Art.seed(p, x, 600 - z + Math.sin(t * 2 + i) * 8, t + i, 1.25); }]); }); q.sort((a, b) => a[0] - b[0]).forEach(z => z[1]());
    fxDraw(p, isl.kat ? fx.filter(f => flo(f.x) === F) : fx); cx.restore(); if (isl.kat) Yuva.golge(p, objs, F, dy, VW, cam - F * FW); } cam = C0; Scenes.front(p, cam, VW); { const v = Scenes.D[isl.id]; if (v.over) v.over(p, cam, VW, VH, t, oy); }
    if (!vig) { vig = cx.createRadialGradient(VW * .46, VH * .42, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.hypot(VW, VH) * .56); vig.addColorStop(0, '#ffffff00'); vig.addColorStop(1, '#2a125a1c'); } cx.fillStyle = vig; cx.fillRect(0, -oy, VW, VH);
    if (nk > .02 && !isl.dark) { cx.save(); cx.globalCompositeOperation = 'multiply'; cx.globalAlpha = nk * .72; cx.fillStyle = '#4a4aa0'; cx.fillRect(0, -oy, VW, VH); cx.restore(); cx.globalAlpha = nk; p.glow(hero.x - cam, hero.y - 60, 210, '#ffe0a0', .38 * nk); if (pow && pow.id === 'isil') p.glow(hero.x - cam, hero.y - 60, 420, '#ffe9a0', .6); cx.globalAlpha = 1; }
    if (ui) { const g0 = target(), g = g0 && flo(g0.x) !== flo(hero.x) ? durak(hero.x, g0.x) : g0; if (g && !hero.ride) { const x = g.x + (g.dx || 0) - cam, bo = Math.abs(Math.sin(t * 4)) * 14; if (x < 50 || x > VW - 50) { const d = x < 50 ? -1 : 1; p.at(d < 0 ? 52 : VW - 52, 400, () => { p.el('#fffdf6', 0, 0, 38); p.po('#ef5d73', [[d * 24 + d * bo * .4, 0], [d * -8, -20], [d * -8, 20]]); }); } else if (!(bubble && bubble.who === g)) p.at(x, Math.max(80 - oy, g.y - g.h - (g.npc ? 88 : 22) + dyOf(g.x)) - bo, () => { p.f('#fff', c => { c.moveTo(-26, -30); c.lineTo(26, -30); c.lineTo(0, 10); c.closePath(); }); p.f('#ef5d73', c => { c.moveTo(-17, -25); c.lineTo(17, -25); c.lineTo(0, 1); c.closePath(); }); }); } if (idle > 7 && !evc && !drag) { const o = objs.filter(o => (o.dev || o.kap) && Math.abs(o.x - hero.x) < 420).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]; if (o) { const u = (t * .7) % 1.6, k = Math.min(1, u), v = o.id === 'ip' ? [0, 1] : [1, 0]; cx.globalAlpha = u > 1 ? Math.max(0, 1 - (u - 1) * 3) : 1; p.at(o.x - cam - 50 + v[0] * k * 100, o.y - o.h * .5 + v[1] * k * 80, () => { p.rr('#fffdf6', -8, -34, 16, 44, 8, '#40355c'); p.rr('#fffdf6', -16, -4, 38, 34, 13, '#40355c'); p.rr('#fffdf6', -6, -30, 12, 44, 6); }, -.3); cx.globalAlpha = 1; } }
      if (bubble) speech(p); }
    cx.restore();
  }
  function frame(p, ui) {
    cx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0); if (scene === 'map') drawMap(p); else if (scene === 'play') drawPlay(p, ui); else { cx.imageSmoothingQuality = 'high'; cx.drawImage(snap, 0, 0, VW, VH); const b = mbox(); cx.save(); cx.translate(b.x, b.y); cx.scale(b.s, b.s); mini.m.bg(p, VW / b.s, VH / b.s, mini); mini.m.draw(p, mini, VW / b.s); fxDraw(p, mini.p); cx.restore(); p.deco(c => { c.globalCompositeOperation = 'soft-light'; c.fillStyle = Scenes.lin(c, 0, VH, '#fffbe0b0', '#ffffff00', '#2a0f5a90'); c.fillRect(0, 0, VW, VH); }); p.deco(c => { c.globalAlpha = .2; c.scale(1 / (SC * DPR), 1 / (SC * DPR)); c.fillStyle = grain || (grain = c.createPattern(Art.noise(), 'repeat')); c.fillRect(0, 0, cv.width, cv.height); }); }
    if (flash) { cx.globalAlpha = flash; p.rr('#fff', 0, 0, VW, VH, 0); cx.globalAlpha = 1; }
  }
  let lt = 0; const loop = n => { const raw = (n - lt) / 1000, d = Math.min(.05, raw || .016); lt = n; fr++; if (raw > .034 && raw < .3) { if (++slow > 90 && !low) { low = true; slow = 0; } else if (slow > 90 && DPR > 1) { slow = 0; dprMax = 1; size(); } } else slow = Math.max(0, slow - .5); if ($('color').hidden && ($('giris').hidden || $('giris').classList.contains('git'))) { update(d); frame(pen, true); } requestAnimationFrame(loop); };

  /* ── girdi ── */
  const at = e => [e.clientX / SC, e.clientY / SC];
  cv.addEventListener('pointerdown', e => {
    Sound.unlock(); const [x, y] = at(e); if (scene === 'mini') { const b = mbox(); held = true; if (!mini.over) mini.m.down(mini, (x - b.x) / b.s, (y - b.y) / b.s); return; } if (scene !== 'play') return; $('tasks').hidden = true; if (!$('team').hidden) { $('team').hidden = true; teamUI(); } if (hero.ride) { const o = hero.ride.obj; if (o.push) o.push(o, W); return; }
    const [wx, wy] = pt(x, y), near = (b, r) => !(b.gone > 0) && Math.hypot(b.x - wx, b.y - 24 - (b.z || 0) - wy) < r; idle = Math.min(idle, 0);
    /* kenardaki kırmızı ok: altında ne olursa olsun hedefe doğru yürütür */
    const tg = target(), tk = tg && flo(tg.x) !== flo(hero.x), ex = tg && (tk ? durak(hero.x, tg.x).x : tg.x + (tg.dx || 0)) - cam; if (tg && (ex < 50 || ex > VW - 50) && Math.hypot(x - (ex < 50 ? 52 : VW - 52), y - OY - 400) < 50) { if (tk) { sfx.tap(); return W.kat(tg.x > hero.x ? 1 : -1); } sfx.tap(); hero.act = null; hero.tx = tg.x + (tg.x > hero.x ? -1 : 1) * Math.min(160, Math.abs(tg.x - hero.x)); hero.ty = 640; return; }
    const b = toys.filter(b => !b.on && near(b, 44)).sort((a, b) => b.y - a.y)[0]; if (b) { if (b.by === hero) return throwCarry(); if (b.by) return; return take(e, b, 'toy'); }
    const over = objs.some(o => !o.item && hit(o, wx, wy)), z = [...pals].sort((a, b) => b.y - a.y).find(q => !(q.gone > 0) && Math.abs(q.x - wx) < (over ? 34 : 48) && wy < q.y + 8 - (q.z || 0) && wy > q.y - 125 - (q.z || 0)); if (z) return take(e, z, 'pal');
    if (Math.abs(hero.x - wx) < 40 && wy < hero.y && wy > hero.y - 110 && !objs.some(o => hit(o, wx, wy))) { if (hero.carry) return throwCarry(); const s = Heroes.by[sv.hero].say; Life.act(hero, any3(['cheer', 'giggle', 'dance', 'wave']), 1); join(['wave', 'clap', 'giggle']); sfx.up(); return say(null, pick(s), 3); }
    const o = objs.filter(o => hit(o, wx, wy)).sort((a, b) => b.y - a.y || Math.abs(a.x - wx) - Math.abs(b.x - wx))[0];
    if (o && o.dev) { const lx = wx - o.x, ly = wy - o.y, id = o.inside && o.inside(o, lx, ly); if (id) { const b = W.toy(id, wx, wy, 0, 0); sfx.pop(); return take(e, b, 'toy'); } drag = { o, id: e.pointerId, x: wx, y: wy, px: wx, py: wy, mv: 0 }; if (o.grab) o.grab(o, lx, ly, W); return; }
    if (o) return goObj(o); if (wy < 470) burst(isl.id === 'kar' ? 'snow' : isl.id === 'bahce' || isl.id === 'orman' ? 'leaf' : 'spark', wx, wy, 6);
    held = true; hero.act = null; hero.tx = clamp(wx, lo(wx, 50), hi(wx, 50)); hero.ty = wy;
  });
  const goObj = o => {
    if (o.kap && hero.carry && flo(o.x) === flo(hero.x)) { hero.face = Math.sign(o.x - hero.x) || 1; const go = () => throwCarry(o.x, 120); if (Math.abs(o.x - hero.x) < 520) return go(); hero.tx = o.x - Math.sign(o.x - hero.x) * 300; hero.act = go; return; }
    const run = () => { if (o.npc && !item) rec(isl.id).met = 1; useObj(o); }; sfx.tap(); if (o.air || Math.abs(hero.x - o.x) < o.w / 2 + 70) { hero.act = null; hero.tx = hero.x; hero.ty = hero.y; if (hero.x !== o.x) hero.face = Math.sign(o.x - hero.x); return run(); } hero.tx = o.x + (hero.x < o.x ? -1 : 1) * (o.w / 2 + 26); hero.ty = clamp(o.y + 22, 560, 690); hero.act = () => { hero.face = Math.sign(o.x - hero.x) || 1; run(); };
  };
  const take = (e, b, kind) => { drag = { b, kind, id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX / SC, sy: e.clientY / SC, mv: 0, h: [] }; b.gr = 1; b.yol = null; b.md = 0; b.vx = b.vz = 0; b.on = null; b.plan = null; b.sit = null; if (kind === 'pal') $('bTeam').classList.add('drop'); sfx.pop(); };
  const tasi = (g, x, y) => { const [wx, wy] = pt(x, y), b = g.b, H = g.kind === 'pal' ? 60 : 22; if (wy + H > b.y) { b.y = clamp(wy + H, 560, 690); b.z = Math.max(0, b.y - wy - H); } else b.z = b.y - wy - H; b.x = clamp(wx, lo(wx, 40), hi(wx, 40)); };
  function dragMove(e, x, y) {
    if (!drag || drag.id !== e.pointerId) return false; const g = drag, [wx, wy] = pt(x, y, g.o && isl.kat ? flo(g.o.x) : undefined);
    if (g.o) { if (!g.mv && Math.hypot(wx - g.x, wy - g.y) < 9) return true; if (!g.mv) { g.mv = 1; hero.face = Math.sign(g.o.x - hero.x) || 1; } g.o.held = 1; g.o.drag(g.o, wx - g.o.x, wy - g.o.y, wx - g.px, wy - g.py, W); g.px = wx; g.py = wy; return true; }
    if (!g.mv && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 9) return true; g.mv = 1; g.sx = x; g.sy = y; tasi(g, x, y); g.h.push([performance.now(), x, y]); if (g.h.length > 6) g.h.shift(); return true;
  }
  function dragEnd(e) {
    const g = drag; if (!g || g.id !== e.pointerId) return; drag = null; idle = Math.min(idle, 0);
    if (g.o) { g.o.held = 0; if (!g.mv) { if (g.o.drop) g.o.drop(g.o, { ...W, sfx: { __proto__: null, boing() {}, whoosh() {} } }); return goObj(g.o); } if (g.o.drop) g.o.drop(g.o, W); if (g.o.id === 'buzluk' && g.o.go) seedIn(g.o); return; }
    const b = g.b; b.gr = 0; if (!g.mv) { if (g.kind === 'pal') return Heroes.by[b.id].res ? cheerRes(b) : evc ? (Life.act(b, 'giggle', 1), sfx.up()) : swap(b); if (hero.carry) throwCarry(); const go = () => { if (hero.carry || b.gone > 0 || b.by) return; hero.carry = b; b.by = hero; sfx.up(); joy(.8); }; if (Math.abs(hero.x - b.x) < 90) go(); else { hero.tx = b.x; hero.ty = clamp(b.y, 560, 690); hero.act = go; } return; }
    const now = performance.now(), o = g.h.find(q => now - q[0] < 130), l = g.h[g.h.length - 1], dt = o && l ? Math.max(.03, (l[0] - o[0]) / 1000) : 1, vx = o ? clamp((l[1] - o[1]) / dt, -1300, 1300) : 0, vz = o ? clamp(-(l[2] - o[2]) / dt, -500, 900) : 0;
    if (g.kind === 'pal') { $('bTeam').classList.remove('drop'); if (overTeam(e)) return sendHome(b); if (g.fresh) { say(b, pick(LINES.gel), 2.5, 1); Life.act(b, 'cheer', 1, .7); saveTeam(); } b.w = 7; b.ty = b.y; b.plan = null; b.vz = Math.max(0, vz * .6) + .01; b.tx = b.x; for (const o of objs) { if (o.yer) { const Y = b.y - b.z - 60, D = pals.filter(q => q !== b && q.on && q.on.o === o), n = D.length + (hero.ride && hero.ride.obj === o ? 1 : 0); if (Math.abs(b.x - o.x) < o.w / 2 + 10 && Y > o.y - o.h - 70 && Y < o.y + 40 && n < o.yer.n) { b.on = { o, t: 0, d: o.yer.d, i: [0, 1, 2].find(i => !D.some(q => q.on.i === i)) }; b.vz = 0; placed(); o.geldi(o, W, b); return; } } if (o.slide && Math.abs(b.x - o.x + 105) < 75 && b.z > 100) { b.on = { o, t: .75, d: 2.3 }; b.vz = 0; sfx.whoosh(); say(b, pick(LINES.hop), 2, 1); } if (o.id === 'sallan') { const [x, z] = o.seat(o); if (Math.hypot(b.x - o.x - x, b.z - z) < 90) { b.on = { o, t: 0, d: 7 }; b.vz = 0; if (Math.abs(o.v) < 1) o.v = 2.2; say(b, pick(LINES.hop), 2, 1); } } } return; }
    b.vx = vx; b.vz = vz; b.hot = 2.2; if (Math.abs(vx) + Math.abs(vz) > 500) sfx.whoosh();
  }
  const seedIn = o => { if (isl.hid.includes(o.id) && !rec(isl.id).s.includes(o.id)) { takeSeed(o.id, o.x, o.y - 120); fx.push({ k: 'seed', x: o.x, y: o.y - 110, vx: 0, vy: -90, t: 0, d: 1.3 }); toast('Saklı bir ışık tohumu buldun!'); } };
  const hit = (o, x, y) => !(o.item && o.s) && Math.abs(o.x + (o.dx || 0) - x) < o.w / 2 && y < o.y + 14 && y > o.y - o.h;
  cv.addEventListener('pointermove', e => { const [x, y] = at(e); if (dragMove(e, x, y)) return; if (scene === 'mini') { const b = mbox(); if (mini.m.move && (held || e.pointerType === 'mouse')) mini.m.move(mini, (x - b.x) / b.s, (y - b.y) / b.s); } else if (held && scene === 'play' && !hero.ride) { const [a, b] = pt(x, y); if (flo(a) === flo(hero.tx)) { hero.tx = clamp(a, lo(a, 50), hi(a, 50)); hero.ty = b; } } });
  /* tepsi: sürükle ve sahneye bırak; dokun: çağır ya da o karaktere geç */
  let tp = null; $('team').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { tp = { id: b.dataset.p, b, pid: e.pointerId, x: e.clientX, y: e.clientY }; try { b.releasePointerCapture(e.pointerId); } catch (_) { } } });
  addEventListener('pointermove', e => {
    if (e.target === cv && !tp) return; const [x, y] = at(e); if (drag && drag.id === e.pointerId) { if (e.target !== cv) dragMove(e, x, y); return; } if (!tp || tp.pid !== e.pointerId || Math.hypot(e.clientX - tp.x, e.clientY - tp.y) < 12) return;
    const id = tp.id; tp = null; if (!id || id === sv.hero || scene !== 'play') return; let q = pals.find(q => q.id === id); const fresh = !q; if (!q) { placed(); q = call(id, pt(x, y)[0], 660, 60); teamUI(); } else if (q.sit) return; take(e, q, 'pal'); drag.fresh = fresh; drag.mv = 1; dragMove(e, x, y);
  });
  /* dokunuş parmak kalkınca işlenir; click yalnız klavye için */
  $('team').addEventListener('pointerup', e => { const b = e.target.closest('button'); if (tp && tp.pid === e.pointerId && b === tp.b) { tp = null; teamTap(b); } });
  $('team').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) teamTap(b); });
  const teamTap = b => { if (b.id === 'tAll') return callAll(); const id = b.dataset.p, q = pals.find(q => q.id === id); if (id === sv.hero) { Life.act(hero, 'wave', 1); return say(null, pick(Heroes.by[id].say), 3); } if (q && Heroes.by[id].res) return cheerRes(q); if (q) return evc ? sfx.no() : swap(q); placed(); const n = call(id, spot(), 650, 330); Life.act(n, 'cheer', 1, .95); Sound.speak([Heroes.by[id].name, pick(LINES.gel)], { who: id }); saveTeam(); };
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { held = false; tp = null; dragEnd(e); });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; if (/^Arrow| /.test(e.key)) e.preventDefault(); if (e.key === 'Escape') document.querySelectorAll('.modal,#tasks').forEach(m => { m.hidden = true; }); if (e.repeat || document.querySelector('.modal:not([hidden])') || !$('color').hidden) return;
    if (scene === 'mini' && e.key === ' ' && isl.mini === 'sled') mini.m.down(mini); if (scene === 'play') { if (e.key.toLowerCase() === 'e') ability(); if ((e.key === ' ' || e.key === 'Enter') && !hero.ride) { const o = objs.filter(o => !(o.item && o.s) && Math.abs(o.x - hero.x) < o.w / 2 + 80).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]; if (o) { if (o.npc && !item) rec(isl.id).met = 1; useObj(o); } } }
  });
  addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; }); addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(() => { if (Math.abs(cv.clientWidth * DPR - cv.width) > 1 || Math.abs(cv.clientHeight * DPR - cv.height) > 1) size(); }).observe(cv);
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(k, () => Sound.unlock(), { passive: true, capture: true }); document.addEventListener('visibilitychange', () => Sound.sleep(document.hidden));

  /* ── pencereler ── */
  const click = (id, fn) => $(id).addEventListener('click', () => { sfx.tap(); fn(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { sfx.tap(); const T = b.closest('.modal,aside'); T.hidden = true; if (isl) teamHint(); if (T.id === 'tasks' && !$('teamHint').hidden) Sound.speak('Arkadaşlarını sahneye sürükle!', { queue: 1 }); }));
  click('bMap', () => { scene = 'map'; Sound.hush(); show(); }); click('goal', () => { $('tasks').hidden = !$('tasks').hidden; drawTasks(); teamHint(); }); click('bPow', ability); click('bTeam', () => { $('team').hidden = !$('team').hidden; if (!$('team').hidden && !sv.tepsi2) Sound.speak('Arkadaşlarını sahneye sürükle!'); teamUI(); }); click('miniX', () => endMini(false));
  $('tasks').querySelector('ul').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.classList.contains('ok')) return; guide = b.dataset.k; sfx.tap(); Sound.speak(b.querySelector('span').textContent); idle = 0; hud(); });
  click('goalS', () => { idle = 0; Sound.speak(guide ? taskSay(guide) : 'Bütün görevler bitti!'); });
  function wardrobe() {
    $('heroes').innerHTML = Heroes.LIST.map(h => `<button data-h="${h.id}" aria-pressed="${h.id === sv.hero}">${thumb(p => Heroes.draw(p, h.id, { t: .5 }), 110, .78)}${h.name}<small>${h.kind}</small></button>`).join(''); const n = seedsAll();
    $('hats').innerHTML = Heroes.HATS.map(h => `<button data-a="${h.id}" class="${n < h.need ? 'no' : ''}" aria-pressed="${h.id === sv.hat}">${thumb(p => h.draw(p, .1), 80, .9, .62)}${n < h.need ? h.need + ' tohum' : h.name}</button>`).join('');
  }
  click('bHero', () => { wardrobe(); $('wardrobe').hidden = false; });
  $('wardrobe').addEventListener('click', e => { const b = e.target.closest('[data-h],[data-a]'); if (!b) return; if (b.dataset.h) { const z = scene === 'play' && pals.find(q => q.id === b.dataset.h); if (z && !evc) swap(z); else { sv.hero = b.dataset.h; pals = pals.filter(q => q.id !== sv.hero); sv.hat = hatOf(sv.hero); } pow = null; teamUI(); sfx.up(); Sound.speak(Heroes.by[sv.hero].name, { who: sv.hero }); } else { const h = Heroes.hatBy[b.dataset.a]; if (seedsAll() < h.need) { sfx.no(); return toast(`Bu şapka için ${h.need} ışık tohumu topla.`); } sv.hat = h.id; (sv.hats || (sv.hats = {}))[sv.hero] = h.id; teamUI(); sfx.pop(); } const s = $('wardrobe').firstElementChild.scrollTop; wardrobe(); $('wardrobe').firstElementChild.scrollTop = s; save(); hud(); });
  const addPic = (c, n, k) => { pics.unshift({ i: c.toDataURL('image/jpeg', .8), n, k }); pics = pics.slice(0, 24); let ok; while (!(ok = write(PIC, pics)) && pics.length > 1) pics.pop(); return ok; };
  const loadArt = () => { const p = pics.find(p => p.k === 'r'); if (!p) { art = null; return; } const im = new Image(); im.onload = () => { art = im; }; im.src = p.i; };
  function album() { const b = $('pics'); b.textContent = ''; if (!pics.length) { b.innerHTML = '<p>Albüm henüz boş. Bir resim boya ya da adada fotoğraf çek!</p>'; return; } pics.forEach((q, i) => { const f = document.createElement('figure'), m = new Image(), c = document.createElement('figcaption'), x = document.createElement('button'); m.src = q.i; m.alt = q.n; c.textContent = q.n; x.textContent = 'Sil'; x.setAttribute('aria-label', q.n + ' resmini sil'); x.style.fontSize = '14px'; x.onclick = () => { if (x.dataset.y) { pics.splice(i, 1); write(PIC, pics); loadArt(); album(); } else { x.dataset.y = 1; x.textContent = 'Emin?'; x.style.background = '#c22f45'; } }; f.append(m, c, x); b.append(f); }); }
  click('bAlbum', () => { album(); $('album').hidden = false; });
  click('bPhoto', () => { frame(pen, false); const c = document.createElement('canvas'), w = Math.min(cv.width, cv.height * 1.5), h = w / 1.5; c.width = 720; c.height = 480; c.getContext('2d').drawImage(cv, clamp((hero.x - cam) * SC * DPR - w / 2, 0, cv.width - w), cv.height - h, w, h, 0, 0, 720, 480); addPic(c, isl.name + ' hatırası', 'f'); flash = 1; sfx.photo(); toast('Fotoğraf albümde!'); });
  function paintOpen() { $('color').hidden = false; Coloring.open({ save(c, n) { const ok = addPic(c, n, 'r'); loadArt(); sfx.win(); toast2(ok ? 'Albüme kondu!' : 'Kaydedilemedi'); } }); }
  const toast2 = m => { const b = $('cSave'), o = 'Albüme koy'; b.textContent = m; setTimeout(() => { b.textContent = o; }, 1800); };
  click('bPaint', paintOpen); click('cBack', () => { if (!Coloring.back()) { $('color').hidden = true; Sound.hush(); } });
  const opts = () => { for (const [id, k] of [['oMusic', 'music'], ['oSfx', 'sfx'], ['oVoice', 'voice']]) $(id).setAttribute('aria-pressed', !!Sound.opt[k]); $('oReset').textContent = 'Oyunu baştan başlat'; delete $('oReset').dataset.y; };
  click('bSet', () => { opts(); $('settings').hidden = false; }); click('oMusic', () => { Sound.music(!Sound.opt.music); opts(); save(); }); click('oSfx', () => { Sound.opt.sfx = !Sound.opt.sfx; opts(); save(); }); click('oVoice', () => { Sound.opt.voice = !Sound.opt.voice; if (!Sound.opt.voice) Sound.hush(); opts(); save(); });
  click('oReset', () => { const b = $('oReset'); if (!b.dataset.y) { b.dataset.y = 1; b.textContent = 'Emin misin? Görevler sıfırlanır.'; return; } sv = { hero: sv.hero, hat: 'yok', isl: {}, seen: [], opt: {}, acik: ['koy'] }; isl = null; scene = 'map'; save(); $('settings').hidden = true; show(); });

  /* ── başlat ── */
  for (const [a, b] of [['bMap', 'map'], ['bPaint', 'paint'], ['bAlbum', 'album'], ['bSet', 'set'], ['bPhoto', 'photo'], ['miniX', 'x'], ['cBack', 'back'], ['cUndo', 'undo'], ['cClear', 'bin'], ['goalS', 'ses']]) ic(a, b);
  loadArt(); size(); show(); requestAnimationFrame(loop);
  window.LopikaUI = { ic, toast, isle: (M, id, Q) => bakeIsle(M, L.find(l => l.id === id), true, Q) }; window.__lopika = { swap, enter, W, get s() { return { scene, toys, pals, idle, evc, bubble, isl, objs, hero, item, guide, sv, mini, cam, SC, VH, VW, OY, night, cyf, cf }; }, pt, sxOf, dyOf, flo, target, useObj, open, full, step(n) { for (let i = 0; i < n; i++) update(.033); }, mbox };
})();
