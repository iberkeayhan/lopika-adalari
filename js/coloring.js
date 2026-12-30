/* Boyama Atölyesi: oyunun kendi çizimleri çizgi kipinde sayfaya dönüşür. */
const Coloring = (() => {
  const W = 960, H = 640, $ = id => document.getElementById(id);
  const I = Islands.by, { cloud, star } = Art;
  const ob = (p, isl, id, x, y, s = 1, st = 0) => p.at(x, y, () => { const o = I[isl].objs.find(o => o.id === id); o.draw(p, Object.assign(Object.create(o), { s: st, k: 99, n: 0 }), 0, null); }, 0, s);
  const he = (p, id, x, y, s = 2, mood = 'ok', hat, po) => p.at(x, y, () => Heroes.draw(p, id, { t: .3, mood, hat, po: { rl: .5, rr: .5, hx: 0, hy: 0, ht: 0, tn: 0, air: 0, ...(mood === 'joy' && !po ? { rl: 2.35, rr: 2.35 } : 0), ...po } }), 0, s);
  const nc = (p, id, x, y, s = 2.4) => p.at(x, y, () => Heroes.NPC[id](p, .3, 'ok'), 0, s);
  // sayfa çizimleri renkli de çizilir: "sihirli kalem" rengi oradan öğrenir
  const land = (p, y, a = 14, k = '#a4db6c') => p.f(k, c => { c.moveTo(-20, y); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, y + Math.sin(x / 120) * a); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); });
  const sky = (p, k = '#bfe8fa') => p.deco(c => { c.fillStyle = k; c.fillRect(-20, -20, W + 40, H + 40); });
  const cl = (p, x, y, s) => cloud(p, '#ffffff', x, y, s);
  const sun = (p, x, y) => { p.f('#ffb02e', c => star(c, x, y, 74, 12, .76)); p.el('#ffe27a', x, y, 42); };
  const flower = (p, x, y, s = 1, k = '#ff8fb8') => p.at(x, y, () => { p.s('#3f9a55', 5, c => { c.moveTo(0, 0); c.lineTo(0, 56); }); for (let i = 0; i < 6; i++) p.el(k, Math.cos(i * 1.047) * 18, Math.sin(i * 1.047) * 18, 12); p.el('#ffc93c', 0, 0, 11); }, 0, s);
  const toy = (p, id, x, y, s = 1.6) => p.at(x, y, () => Extras.TOYS[id].draw(p), 0, s);
  const wall = (p, y, a, b) => { p.deco(c => { c.fillStyle = a; c.fillRect(0, 0, W, y); c.fillStyle = b; c.fillRect(0, y, W, H); }); p.s('#7a4f35', 5, c => { c.moveTo(-10, y); c.lineTo(970, y); }); };
  const G = '#a4db6c', SAND = '#f3d59a', SNOW = '#eef5ff';
  const PAGES = [
    ['Minik balina', p => { sky(p); sun(p, 820, 110); cl(p, 220, 130, 1.3); p.at(480, 520, () => { const o = I.koy.objs.find(o => o.id === 'balina'); o.draw(p, { s: 0, k: .7, n: 0 }, 0); }, 0, 3.4); land(p, 440, 12, '#4ab8d0'); land(p, 545, 12, '#6cc6f0'); }],
    ['Gülen yıldız', p => { sky(p, '#8a9ae8'); p.at(480, 330, () => { p.f('#ffcf3f', c => star(c, 0, 0, 230, 5, .6)); Art.face(p, 0, 10, 4.4, 'joy', 0, { nobrow: 1 }); }); cl(p, 150, 560, 1.7); cl(p, 810, 570, 1.8); for (const [x, y, r] of [[110, 130, 40], [850, 120, 46], [820, 330, 26]]) p.f('#fff07a', c => star(c, x, y, r)); }],
    ['Kaydırak keyfi', p => { sky(p); sun(p, 850, 110); cl(p, 560, 120, 1.1); land(p, 470, 8, SAND); ob(p, 'koy', 'kaydirak', 370, 580, 1.75); he(p, 'luma', 780, 600, 2.4, 'joy'); }],
    ['Mutfak şefi', p => { wall(p, 430, '#7fd0c8', '#f3d6a4'); ob(p, 'mutfak', 'kase', 250, 580, 1.7); ob(p, 'mutfak', 'cekmece', 800, 570, 1.45); he(p, 'mandal', 530, 610, 2.3, 'joy'); }],
    ['Pasta günü', p => { wall(p, 470, '#ffd9e6', '#f3d6a4'); ob(p, 'mutfak', 'evcil', 480, 600, 2, 3); he(p, 'pofu', 140, 600, 2, 'joy', 'pervane'); he(p, 'murek', 830, 600, 2, 'joy', 'cadir'); }],
    ['Çay partisi', p => { sky(p, '#ffe9bf'); cl(p, 480, 110, 1.2); land(p, 440); ob(p, 'koyu', 'evcil', 480, 590, 1.75, 3); he(p, 'tikir', 150, 590, 1.9, 'joy', 'yaprak'); he(p, 'nuba', 820, 590, 1.9, 'joy'); }],
    ['Değirmen yolu', p => { sky(p); cl(p, 180, 120, 1.2); cl(p, 800, 150, 1); land(p, 470); ob(p, 'koyu', 'cark', 330, 570, 1.75); he(p, 'tikir', 710, 600, 2.5, 'joy'); flower(p, 520, 550); flower(p, 900, 540, 1.1, '#ffd15c'); }],
    ['Sebze hastanesi', p => { sky(p); land(p, 430); ob(p, 'bahce', 'evcil', 480, 590, 2.1, 3); he(p, 'isil', 130, 600, 1.7, 'joy', 'tac'); he(p, 'tikir', 850, 610, 1.6, 'joy'); }],
    ['Sebze bahçesi', p => { sky(p); sun(p, 830, 100); cl(p, 330, 120, 1.1); land(p, 440); ob(p, 'bahce', 'kabak', 730, 590, 1.7); he(p, 'tikir', 280, 600, 2.4, 'joy'); flower(p, 480, 550, 1.2); flower(p, 90, 550, 1, '#b58be0'); }],
    ['Zıpzıp kurbağa', p => { sky(p); sun(p, 130, 110); land(p, 380, 10); p.el('#4ab8d0', 480, 520, 420, 100); p.at(480, 560, () => { const o = I.bahce.objs.find(o => o.id === 'kurbaga'); o.draw(p, { s: 0, k: 9, n: 0 }, 0); }, 0, 4.2); flower(p, 90, 400, 1.2); flower(p, 870, 400, 1.2, '#ffd15c'); }],
    ['Fener nöbeti', p => { sky(p); sun(p, 840, 100); cl(p, 520, 130, 1.1); land(p, 400, 8, '#4ab8d0'); land(p, 455, 14, SAND); ob(p, 'koy', 'fener', 180, 500, 1.02, 1); ob(p, 'koy', 'yengec', 420, 590, 1.2); he(p, 'luma', 690, 600, 2.7, 'joy', 'dalgic'); }],
    ['Kumdan kale', p => { sky(p); sun(p, 130, 100); land(p, 400, 8, '#4ab8d0'); land(p, 450, 10, SAND); ob(p, 'koy', 'evcil', 450, 590, 2.05, 4); he(p, 'murek', 830, 600, 2.1, 'joy', 'gemi'); }],
    ['Mantar zıplaması', p => { sky(p, '#dff2c4'); cl(p, 160, 120, 1.1); land(p, 500); ob(p, 'orman', 'mantar0', 230, 570, 1.7); ob(p, 'orman', 'mantar2', 790, 590, 1.6); he(p, 'nuba', 500, 440, 2.6, 'joy'); for (const [x, y] of [[420, 520], [520, 545], [600, 510]]) p.f('#ffcf3f', c => star(c, x, y, 22)); }],
    ['Çadır kampı', p => { sky(p, '#dff2c4'); Islands.tree(p, 110, 450, 2.2, '#8a5a34', '#4f9d55'); Islands.tree(p, 870, 450, 2.2, '#8a5a34', '#4f9d55'); land(p, 450); ob(p, 'orman', 'evcil', 480, 580, 2.1, 3); he(p, 'mandal', 160, 610, 1.8, 'joy', 'palamut'); he(p, 'kazim', 810, 610, 1.8, 'joy'); }],
    ['Kelebek olan tırtıl', p => { sky(p, '#dff2c4'); land(p, 520); p.at(480, 690, () => { const o = I.orman.objs.find(o => o.id === 'tirtil'); o.draw(p, { s: 3, k: 9, n: 0 }, 0); }, 0, 3.3); flower(p, 130, 500, 1.6); flower(p, 840, 500, 1.6, '#6cc6f0'); }],
    ['Karda dostlar', p => { sky(p, '#c9dbf8'); cl(p, 480, 110, 1); Islands.pine(p, 90, 440, 2.2, '#3f9a7a', '#5fb08a'); Islands.pine(p, 880, 440, 2.4, '#3f9a7a', '#5fb08a'); land(p, 440, 14, SNOW); ob(p, 'kar', 'kardan', 340, 580, 1.7, 4); he(p, 'pofu', 660, 600, 2.6, 'joy'); }],
    ['Paytak penguen', p => { sky(p, '#c9dbf8'); land(p, 470, 14, SNOW); p.at(360, 600, () => { const o = I.kar.objs.find(o => o.id === 'paytak'); o.draw(p, { s: 0, k: 9, n: 0 }, 0); }, 0, 4.6); p.at(750, 600, () => { const o = I.kar.objs.find(o => o.id === 'kutu'); o.draw(p, { s: 0, k: 9, n: 0 }, 0); }, 0, 2.2); }],
    ['Kristal kâşifi', p => { sky(p, '#a998e0'); p.po('#6a4ba6', [[60, -10], [230, -10], [150, 170]]); p.po('#6a4ba6', [[300, -10], [420, -10], [370, 110]]); p.po('#6a4ba6', [[700, -10], [900, -10], [800, 150]]); land(p, 500, 14, '#8a68cc'); for (const [x, s, r, k] of [[120, 2.8, -.12, '#6fd6e0'], [250, 1.7, .2, '#ff9ad6'], [860, 3, .1, '#ffd15c'], [740, 1.6, -.2, '#7fe0b0']]) Islands.crystal(p, x, 540, s, k, Art.tint(k, .4), r); he(p, 'kazim', 500, 600, 3, 'joy'); }],
    ['Obur kaya', p => { sky(p, '#a998e0'); land(p, 500, 10, '#8a68cc'); ob(p, 'magara', 'kap', 400, 590, 2.5); toy(p, 'mucevher', 760, 190, 2.6); toy(p, 'top', 800, 540, 2.2); }],
    ['Karton roket', p => { sky(p, '#8a9ae8'); cl(p, 150, 590, 1.8); cl(p, 820, 590, 1.8); ob(p, 'bulut', 'evcil', 480, 590, 2.4, 2); for (const [x, y, r] of [[140, 130, 44], [800, 110, 52], [250, 330, 28], [730, 340, 30]]) p.f('#fff07a', c => star(c, x, y, r)); }],
    ['Gökkuşağı', p => { sky(p); ob(p, 'bulut', 'kusak', 480, 420, 1.75, 7); cl(p, 180, 530, 1.7); cl(p, 790, 530, 1.7); cl(p, 480, 600, 2.4); he(p, 'isil', 480, 540, 2.2, 'joy'); }],
    ['Mandalina molası', p => { sky(p); land(p, 480); Islands.tree(p, 150, 500, 2.3, '#8a5a34', '#5fae55'); for (const [x, y] of [[100, 230], [170, 160], [215, 260]]) p.el('#ff9a2e', x, y, 19); he(p, 'mandal', 520, 600, 3.5); for (const [x, y] of [[760, 590], [820, 560], [850, 600]]) { p.el('#ff9a2e', x, y, 28); p.at(x, y - 26, () => p.f('#3f9a55', c => Art.leaf(c, 7, 20)), .7); } }],
    ['Ressam Mürek', p => { sky(p, '#fff0c8'); land(p, 520, 4, '#d9a263'); ob(p, 'koy', 'sovale', 250, 590, 2.6); he(p, 'murek', 660, 590, 3.5, 'joy'); [[470, 90, 34, '#ff8fb8'], [880, 130, 44, '#6cc6f0'], [830, 300, 22, '#ffc93c']].forEach(([x, y, r, k]) => p.f(k, c => { for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = r * (1 + Math.sin(a * 5) * .22); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); })); }],
    ['Yelkenli gezi', p => { sky(p); sun(p, 130, 110); cl(p, 760, 130, 1.3); land(p, 480, 12, '#4ab8d0'); ob(p, 'koy', 'sandal', 480, 510, 2.2); land(p, 530, 14, '#6cc6f0'); for (const [x, y] of [[180, 590], [780, 600]]) { p.po('#ff8a3c', [[x - 36, y], [x - 70, y - 22], [x - 70, y + 22]]); p.el('#ffb02e', x, y, 46, 27); p.dot('#2b2140', x + 22, y - 6, 5); } }],
    ['Uçurtma günü', p => { sky(p); sun(p, 800, 110); land(p, 500); ob(p, 'bulut', 'ucurtma', 260, 520, 1.6); he(p, 'luma', 640, 600, 2.7, 'joy', 'yaprak'); flower(p, 420, 540); flower(p, 880, 540, 1.2, '#b58be0'); flower(p, 120, 560, 1, '#ffd15c'); }],
    ['Parti zamanı', p => { sky(p, '#ffe9bf'); p.s('#6a5f86', 5, c => { c.moveTo(-10, 40); c.quadraticCurveTo(480, 190, 970, 40); }); for (let i = 0; i < 9; i++) { const x = 60 + i * 105, y = 40 + 75 * (1 - ((x - 480) / 490) ** 2); p.po(['#ef4d55', '#ffc93c', '#4ac2b5'][i % 3], [[x - 30, y + 2], [x + 30, y + 2], [x, y + 62]]); } land(p, 540, 3, '#d9a263'); he(p, 'tikir', 160, 600, 1.8, 'joy', 'cadir'); he(p, 'mandal', 380, 600, 2.2, 'joy', 'gemi'); he(p, 'isil', 600, 600, 2.1, 'joy', 'gezegen'); he(p, 'kazim', 820, 600, 2.1, 'joy', 'tac'); }],
  ];
  /* ── yeni sayfalar: [ad, çizim, okunacak kayıtlar, bölüm] ── */
  const EL = { rl: .5, rr: 2.4 }, star5 = (p, L) => { for (const [x, y, r] of L) p.f('#fff07a', c => star(c, x, y, r)); };
  const bubbles = p => { for (const [x, y, r] of [[90, 120, 34], [170, 240, 20], [850, 150, 40], [790, 280, 22], [900, 330, 16], [70, 380, 18]]) p.el('#d8f4fb', x, y, r); };
  const weed = (p, x, h, k) => p.f(k, c => { c.moveTo(x - 16, 660); c.bezierCurveTo(x - 60, 660 - h * .4, x + 30, 660 - h * .6, x - 6, 660 - h); c.bezierCurveTo(x + 62, 660 - h * .6, x - 12, 660 - h * .4, x + 22, 660); c.closePath(); });
  const petal = (p, k, x, y, w, h, a) => p.at(x, y, () => p.f(k, c => { c.moveTo(0, 0); c.bezierCurveTo(-w, -h * .35, -w * .8, -h * .85, 0, -h); c.bezierCurveTo(w * .8, -h * .85, w, -h * .35, 0, 0); c.closePath(); }), a);
  const BG = {
    koy: p => { sky(p); sun(p, 130, 105); cl(p, 720, 120, 1.1); land(p, 400, 8, '#4ab8d0'); land(p, 455, 12, SAND); }, koyu: p => { sky(p, '#ffe0c2'); cl(p, 190, 120, 1.2); cl(p, 760, 100, 1); land(p, 440, 16); land(p, 520, 5, '#e2b985'); },
    mutfak: p => { wall(p, 450, '#7fd0c8', '#f3d6a4'); for (let i = 0; i < 9; i++) p.rr(i % 2 ? '#ffd28f' : '#fff3d8', 24 + i * 104, 24, 88, 62, 10); }, bahce: p => { sky(p, '#d9f3ea'); cl(p, 480, 110, 1.2); land(p, 430); land(p, 540, 6, '#c98f5e'); flower(p, 60, 450, 1); flower(p, 905, 450, 1, '#ffd15c'); },
    orman: p => { sky(p, '#dff2c4'); Islands.tree(p, 90, 460, 2.3, '#8a5a34', '#4f9d55'); Islands.tree(p, 880, 460, 2.3, '#8a5a34', '#5fae55'); land(p, 460); }, kar: p => { sky(p, '#c9dbf8'); Islands.pine(p, 80, 450, 2.2, '#3f9a7a', '#5fb08a'); Islands.pine(p, 890, 450, 2.3, '#3f9a7a', '#5fb08a'); land(p, 450, 14, SNOW); },
    magara: p => { sky(p, '#a998e0'); for (const [x, h] of [[110, 170], [330, 90], [650, 110], [850, 180]]) p.po('#6a4ba6', [[x - 70, -10], [x + 70, -10], [x, h]]); land(p, 480, 14, '#8a68cc'); }, bulut: p => { sky(p, '#bcd6fa'); star5(p, [[110, 110, 38], [850, 100, 44], [480, 70, 26]]); cl(p, 160, 600, 1.9); cl(p, 810, 600, 1.9); cl(p, 480, 640, 2.6); },
  };
  const NEW = [
    ['Nuba yapraklar arasında', p => { sky(p); sun(p, 840, 100); land(p, 500); he(p, 'nuba', 480, 610, 4.2, 'glad', 0, EL); for (const [x, y, a, k] of [[110, 180, .6, '#ffb02e'], [200, 380, -.7, '#ef7a3c'], [830, 330, .9, '#a4db6c'], [90, 560, 1.2, '#ef4d55'], [880, 560, -1, '#ffc93c']]) petal(p, k, x, y, 34, 92, a); }, ['Nuba'], 'dost'],
    ['Luma suyun altında', p => { sky(p, '#a5e2ee'); bubbles(p); for (const [x, h, k] of [[60, 260, '#3f9a55'], [150, 180, '#a4db6c'], [900, 280, '#3f9a55'], [800, 170, '#a4db6c']]) weed(p, x, h, k); land(p, 590, 8, SAND); he(p, 'luma', 470, 590, 4, 'joy'); }, ['Luma'], 'dost'],
    ['Pofu bulutların üstünde', p => { sky(p); sun(p, 130, 110); cl(p, 200, 610, 2); cl(p, 790, 610, 2); cl(p, 480, 650, 2.8); he(p, 'pofu', 480, 560, 3.8, 'joy'); star5(p, [[840, 130, 40], [330, 80, 24]]); }, ['Pofu'], 'dost'],
    ['Tıkır çay demliyor', p => { sky(p, '#ffe9bf'); land(p, 480, 4, '#e2b985'); he(p, 'tikir', 420, 600, 4.2, 'joy'); ob(p, 'koyu', 'fincan', 800, 590, 1.25); }, ['Tıkır'], 'dost'],
    ['Işıl gece uçuşunda', p => { sky(p, '#8a9ae8'); p.f('#fff07a', c => { c.arc(820, 130, 78, .5, 4.9); c.quadraticCurveTo(790, 130, 888, 167); c.closePath(); }); star5(p, [[120, 120, 40], [240, 260, 24], [90, 400, 28], [880, 380, 30], [560, 60, 20]]); cl(p, 200, 640, 2); cl(p, 780, 640, 2.1); he(p, 'isil', 470, 560, 4, 'joy'); }, ['Işıl'], 'dost'],
    ['Kaptan Gagalı', p => { BG.koy(p); ob(p, 'koy', 'fener', 800, 520, 1); nc(p, 'gagali', 330, 600, 3.6); }, ['Fener Koyu'], 'hayvan'],
    ['Aşçı Bibi', p => { BG.koyu(p); ob(p, 'koyu', 'firin', 720, 560, 1.7); nc(p, 'bibi', 290, 600, 3.6); }, 0, 'hayvan'],
    ['Postacı Pul', p => { BG.orman(p); ob(p, 'orman', 'mantar1', 740, 590, 1.7); nc(p, 'pulbaykus', 380, 610, 3.7); }, 0, 'hayvan'],
    ['Gogo ve kardan adam', p => { BG.kar(p); ob(p, 'kar', 'kardan', 730, 590, 1.6, 4); nc(p, 'gogo', 330, 610, 3); }, 0, 'hayvan'],
    ['Sarkık yarasa', p => { BG.magara(p); for (const [x, q, k] of [[90, 2.2, '#6fd6e0'], [870, 2.5, '#ff9ad6'], [760, 1.5, '#ffd15c']]) Islands.crystal(p, x, 590, q, k, Art.tint(k, .4), 0); nc(p, 'sarkik', 460, 570, 3.8); }, 0, 'hayvan'],
    ['Turna rüzgârda', p => { sky(p); sun(p, 830, 110); cl(p, 160, 580, 1.8); cl(p, 800, 600, 1.9); cl(p, 480, 640, 2.4); nc(p, 'turna', 470, 570, 3.2); ob(p, 'bulut', 'demet', 160, 470, 1.3); }, 0, 'hayvan'],
    ['Şef Fındık', p => { wall(p, 470, '#7fd0c8', '#f3d6a4'); ob(p, 'mutfak', 'tava', 720, 580, 1.65); nc(p, 'findik', 290, 610, 3.3); }, 0, 'hayvan'],
    ['Bahçıvan Tospik', p => { BG.bahce(p); nc(p, 'tospik', 400, 610, 3.5); ob(p, 'bahce', 'korkuluk', 790, 580, 1.4); }, 0, 'hayvan'],
    ['Çaydanlık ev', p => { sky(p, '#ffe0c2'); cl(p, 150, 110, 1.1); land(p, 470); ob(p, 'koyu', 'ev', 450, 600, 1.75); ob(p, 'koyu', 'posta', 850, 600, 1.3); flower(p, 90, 540, 1.3); }, ['Çaydanlık Köyü'], 'yer'],
    ['Balonla gökyüzünde', p => { sky(p); sun(p, 120, 110); cl(p, 800, 180, 1.3); cl(p, 170, 440, 1.2); p.at(480, 560, () => ob(p, 'koyu', 'balon', 0, 0, 2.6)); land(p, 585, 14); }, 0, 'yer'],
    ['Bisiklet turu', p => { BG.koyu(p); ob(p, 'koyu', 'zil', 330, 600, 2.7); ob(p, 'koyu', 'cark', 770, 560, 1.3); }, 0, 'yer'],
    ['Neşeli çorba', p => { wall(p, 480, '#ffd9e6', '#f3d6a4'); ob(p, 'mutfak', 'kap', 400, 590, 2.6); ob(p, 'mutfak', 'biber', 760, 590, 1.9); }, 0, 'yer'],
    ['Çiçekli salıncak', p => { BG.bahce(p); ob(p, 'bahce', 'salincak', 480, 600, 1.7); he(p, 'pofu', 140, 610, 1.7, 'joy'); he(p, 'nuba', 830, 610, 1.7, 'joy'); }, 0, 'yer'],
    ['Büyük meşe', p => { sky(p, '#dff2c4'); land(p, 500); ob(p, 'orman', 'agac', 430, 590, 1.45); ob(p, 'orman', 'bocek', 800, 590, 1.5); ob(p, 'orman', 'tirtil', 160, 610, 1.4); }, 0, 'yer'],
    ['Kardan ev', p => { BG.kar(p); ob(p, 'kar', 'ev', 430, 590, 2.1); ob(p, 'kar', 'kutu', 810, 600, 1.3); }, 0, 'yer'],
    ['Maden vagonu', p => { BG.magara(p); ob(p, 'magara', 'vagon', 420, 590, 2.6); he(p, 'kazim', 810, 600, 2.1, 'joy'); }, 0, 'yer'],
    ['Uçan balina', p => { sky(p, '#bcd6fa'); ob(p, 'bulut', 'ucanbalina', 470, 430, 3.2); cl(p, 160, 610, 1.9); cl(p, 800, 610, 2); star5(p, [[120, 110, 36], [860, 120, 44]]); }, 0, 'yer'],
    ['Gemi dümeni', p => { BG.koy(p); ob(p, 'koy', 'cark', 330, 600, 2); ob(p, 'koy', 'sandik', 740, 590, 2.1); }, 0, 'yer'],
    ['Çiçek deseni', p => { sky(p, '#fff0f6'); for (let j = 0; j < 12; j++) petal(p, j % 2 ? '#ff8fb8' : '#ffd9c0', 480, 320, 74, 306, j * .5236); for (let j = 0; j < 12; j++) petal(p, j % 2 ? '#ffc93c' : '#ff8a3c', 480, 320, 46, 205, j * .5236 + .2618); for (let j = 0; j < 8; j++) petal(p, '#8a6ae0', 480, 320, 32, 118, j * .7854); p.el('#fff07a', 480, 320, 42); for (const [x, y] of [[80, 80], [880, 80], [80, 560], [880, 560]]) { for (let j = 0; j < 6; j++) petal(p, '#6cc6f0', x, y, 24, 66, j * 1.047); p.el('#ffc93c', x, y, 18); } }, 0, 'desen'],
    ['Yıldız deseni', p => { sky(p, '#e6ecff'); const R = [[300, 16, .8, '#6cc6f0'], [240, 12, .72, '#3f78d8'], [186, 8, .66, '#ffc93c'], [128, 8, .6, '#ef4d55'], [70, 6, .6, '#fff07a']]; R.forEach(([q, n, k, col], i) => { p.f(col, c => star(c, 480, 320, q, n, k)); if (i < 4) p.el(i % 2 ? '#d8f4fb' : '#ffd9c0', 480, 320, q * k - 6); }); p.el('#ff8a3c', 480, 320, 22); for (const [x, y] of [[90, 100], [870, 100], [90, 540], [870, 540]]) { p.f('#8a6ae0', c => star(c, x, y, 66)); p.f('#fff07a', c => star(c, x, y, 34)); } }, 0, 'desen'],
    ['Yaprak deseni', p => { sky(p, '#f3fae6'); const K = ['#a4db6c', '#3f9a55', '#ffc93c', '#ff8a3c', '#4ac2b5']; for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const X = 90 + x * 156 + (y % 2) * 50, Y = 160 + y * 158; petal(p, K[(x + y * 2) % 5], X, Y, 58, 142, (x + y) % 2 ? .5 : -.5); p.s('#7a4f35', 5, c => { const a = (x + y) % 2 ? .5 : -.5; c.moveTo(X, Y); c.lineTo(X + Math.sin(a) * 104, Y - Math.cos(a) * 104); }); } }, 0, 'desen'],
    ['Deniz deseni', p => { sky(p, '#a5e2ee'); const K = ['#ff8fb8', '#ffc93c', '#8a6ae0', '#4ac2b5', '#ff8a3c']; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const X = 110 + x * 185, Y = 150 + y * 205, q = (x + y) % 3; if (q === 0) ob(p, 'koy', 'kabuk' + (x % 5), X, Y + 40, 1.7); else if (q === 1) p.f(K[(x + y) % 5], c => star(c, X, Y - 10, 74, 5, .55, y)); else { p.po(K[(x * 2 + y) % 5], [[X - 40, Y - 10], [X - 82, Y - 44], [X - 82, Y + 24]]); p.el(K[(x + y * 2) % 5], X + 6, Y - 10, 58, 38); p.dot('#2b2140', X + 34, Y - 18, 6); } } }, 0, 'desen'],
    ['Boş sayfa', p => { sky(p, '#ffffff'); }, 0, 'desen'],
    ['Fener Evi', p => { sky(p); sun(p, 850, 105); cl(p, 180, 130, 1.2); land(p, 470, 10, '#4ab8d0'); land(p, 525, 12); const o = I.yuva.disi; p.at(480, 600, () => o.draw(p, { s: 0, k: 99, n: 0 }, 0, null), 0, 1.32); he(p, 'nuba', 190, 610, 1.8, 'joy'); he(p, 'luma', 800, 612, 1.7, 'joy'); }, ['Fener Evi'], 'yer'],
    ['Köpüklü banyo', p => { wall(p, 470, '#c9efec', '#8fd0d0'); bubbles(p); ob(p, 'yuva', 'kuvet', 480, 590, 2.1, 1); he(p, 'pofu', 440, 480, 2.1, 'joy'); const K = I.yuva.objs.find(o => o.id === 'kuvet_on'); p.at(480, 590, () => K.draw(p, { ana: { s: 3 } }, 0), 0, 2.1); toy(p, 'ordek', 860, 590, 2.2); toy(p, 'sabun', 110, 595, 2); }, 0, 'yer'],
    ['İyi geceler', p => { wall(p, 470, '#8a80d8', '#c98a68'); star5(p, [[120, 120, 34], [330, 80, 22], [700, 100, 28], [860, 190, 38], [540, 160, 18]]); ob(p, 'yuva', 'yatak0', 480, 590, 2.6); p.at(480 - 46, 590 - 92, () => Heroes.draw(p, 'kazim', { t: .3, mood: 'sleep', po: { rl: .5, rr: .5, hx: 0, hy: 0, ht: 0, tn: 0, air: 0 } }), -.6, 2.1); const Y = I.yuva.objs.find(o => o.id === 'yorgan0'); p.at(480, 600, () => Y.draw(p, { ana: { k1: '#6cc6f0', k2: '#fff07a', dolu: 1 }, u: 1 }, 0), 0, 2.6); toy(p, 'peluş', 110, 590, 2.2); }, 0, 'yer'],
    ['Fitil Dede', p => { sky(p, '#ffe9bf'); land(p, 500, 4, '#d9a263'); nc(p, 'fitil', 360, 610, 3.6); ob(p, 'yuva', 'teleskop', 740, 600, 1.7); }, 0, 'hayvan'],
  ];
  PAGES.push(...NEW);
  const CAT0 = { 0: 'hayvan', 1: 'desen', 9: 'hayvan', 14: 'hayvan', 16: 'hayvan', 18: 'hayvan' }, FIX = PAGES.length, catOf = i => i >= FIX ? 'surpriz' : PAGES[i][3] || CAT0[i] || ([2, 3, 6, 8, 10, 12, 15, 17, 21, 22, 24].includes(i) ? 'dost' : 'yer');
  /* sürpriz sayfa: bir tohum sayısından yer, arkadaş ve eşya seçilip yeni bir sayfa kurulur */
  const POSES = [{ rl: 2.4, rr: 2.4 }, { rl: .5, rr: 2.4 }, { rl: 1.4, rr: 1.4 }, { rl: .4, rr: 1.7, ht: .1 }, { rl: 2.2, rr: .3, ht: -.08 }];
  const THINGS = { koy: ['yengec', 'sandik', 'cark', 'kap', 'durbun', 'yildizcik'], koyu: ['tavuk', 'posta', 'zil', 'fincan', 'cark'], mutfak: ['kap', 'biber', 'radyo', 'kase', 'cekmece'], bahce: ['kabak', 'korkuluk', 'salyan', 'ari', 'kap'], orman: ['mantar0', 'mantar2', 'bocek', 'davul', 'kap'], kar: ['kardan', 'paytak', 'kutu', 'yuvar', 'ip'], magara: ['vagon', 'mantarlamba', 'tastop', 'kap', 'sandik'], bulut: ['zipzip', 'demet', 'gurbulut', 'kopuk', 'kap'] };
  function surprise(sd) {
    const rn = k => { const v = Math.sin(sd * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); }, pk = (a, k) => a[rn(k) * a.length | 0], isl = pk(Islands.LIST.filter(l => l.id !== 'yuva'), 1), H = Heroes.LIST, a = rn(2) * 8 | 0, b = (a + 1 + (rn(3) * 7 | 0)) % 8, hats = Heroes.HATS, o1 = pk(THINGS[isl.id], 4), o2 = pk(THINGS[isl.id].filter(q => q !== o1), 5);
    const fit = (id, m) => { const o = isl.objs.find(o => o.id === id); return m / Math.max(o.w, o.h); };
    return ['Sürpriz: ' + H[a].name + ' ve ' + H[b].name, p => { BG[isl.id](p); ob(p, isl.id, o1, 480, 560, fit(o1, 330), 4); ob(p, isl.id, o2, rn(6) < .5 ? 110 : 850, 500, fit(o2, 170), 4); he(p, H[a].id, 250, 612, 2.7, pk(['joy', 'glad'], 7), pk(hats, 8).id, pk(POSES, 9)); he(p, H[b].id, 725, 612, 2.7, pk(['joy', 'glad'], 10), pk(hats, 11).id, pk(POSES, 12)); }, [H[a].name, H[b].name, isl.name], 'surpriz', sd];
  }
  const COLORS = ['#ef4d55', '#ff8a3c', '#ffc93c', '#fff07a', '#a4db6c', '#3f9a55', '#4ac2b5', '#6cc6f0', '#3f78d8', '#8a6ae0', '#d07ae0', '#ff8fb8', '#ffd9c0', '#c48a56', '#7a4f35', '#ffffff', '#a8aebf', '#2d2342'];
  const STAMPS = [p => p.f('#ffcf3f', c => star(c, 0, 0, 30, 6, .68)), p => p.f('#ef4d73', c => { c.moveTo(0, 28); c.bezierCurveTo(-56, -12, -20, -44, 0, -14); c.bezierCurveTo(20, -44, 56, -12, 0, 28); c.closePath(); }), p => { for (let i = 0; i < 6; i++) p.el('#ff9db3', Math.cos(i * 1.047) * 18, Math.sin(i * 1.047) * 18, 12); p.el('#ffe27a', 0, 0, 11); }, p => p.at(0, 32, () => Islands.crystal(p, 0, 0, .68, '#6fd6e0', '#b0f2f8')), p => p.at(0, 24, () => { p.rr('#fff0d8', -9, -24, 18, 28, 6); p.f('#ef5d73', c => { c.moveTo(-30, -18); c.quadraticCurveTo(0, -66, 30, -18); c.closePath(); }); }), p => p.at(0, 30, () => p.f('#4f9d5b', c => Art.leaf(c, 26, 62))), ...Heroes.LIST.map(h => p => p.at(0, 34, () => Heroes.draw(p, h.id, { t: .3, mood: 'glad', po: { rl: .5, rr: 2.3, hx: 0, hy: 0, ht: 0, tn: 0, air: 0 } }), 0, .62))];
  const TOOLS = [['kova', 'Kova'], ['sihir', 'Sihirli'], ['desen', 'Desenli'], ['firca', 'Fırça'], ['pastel', 'Pastel'], ['kusak', 'Gökkuşağı'], ['sim', 'Simli'], ['ayna', 'Aynalı'], ['damga', 'Damga'], ['silgi', 'Silgi']];
  let pc, lc, paint, lineA, page = 0, tool = 'kova', color = COLORS[0], size = 26, stamp = 0, undo = [], work = {}, cb = {}, last, base, stroke, mask, guide, booked = false, hue = 0, inside = true, ready = false;
  const done = {}, KEEP = 'lopika1-boya'; let kept = {}; try { kept = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { /* boş */ }
  /* yeni hazır sayfa eklenince sürpriz sayfaların sırası kayar: boyananlar da onlarla birlikte kaysın */
  try { const o = +(localStorage.getItem('lopika1-hazir') || 54); if (o < FIX) { const n = {}; for (const k in kept) n[+k >= o ? +k + FIX - o : k] = kept[k]; kept = n; localStorage.setItem(KEEP, JSON.stringify(kept)); } if (o !== FIX) localStorage.setItem('lopika1-hazir', FIX); } catch (e) { /* dolu */ }
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  function renderLine(i) {
    const c = mk(), x = c.getContext('2d', { willReadFrequently: true }), p = new Art.Pen(x, true); p.lw = 2.6; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); PAGES[i][1](p);
    const d = x.getImageData(0, 0, W, H), a = d.data; for (let k = 0; k < a.length; k += 4) { a[k + 3] = 255 - Math.min(a[k], a[k + 1], a[k + 2]) > 200 ? 255 : Math.min(255, (255 - a[k]) * 1.2); a[k] = 43; a[k + 1] = 33; a[k + 2] = 64; } x.putImageData(d, 0, 0); return c;
  }
  // çizgilerle çevrili bölgeyi bulur; same: yalnız aynı renkteki pikseller
  function region(sx, sy, same) {
    const d = same ? paint.getImageData(0, 0, W, H).data : null, m = new Uint8Array(W * H), st = [sy * W + sx]; const s0 = st[0];
    if (lineA[s0] > 140) return null; const r = d && d[s0 * 4], g = d && d[s0 * 4 + 1], b = d && d[s0 * 4 + 2];
    const ok = i => !m[i] && lineA[i] < 140 && (!d || Math.abs(d[i * 4] - r) + Math.abs(d[i * 4 + 1] - g) + Math.abs(d[i * 4 + 2] - b) < 60);
    while (st.length) { const i = st.pop(); if (!ok(i)) continue; const y = i / W | 0; let a = i, z = i; while (a > y * W && ok(a - 1)) a--; while (z < y * W + W - 1 && ok(z + 1)) z++; for (let q = a; q <= z; q++) { m[q] = 1; } for (let q = a; q <= z; q++) { if (y && ok(q - W)) st.push(q - W); if (y < H - 1 && ok(q + W)) st.push(q + W); } }
    for (let n = 0; n < 3; n++) { const add = []; for (let i = W; i < W * H - W; i++) if (!m[i] && lineA[i] > 20 && (m[i - 1] || m[i + 1] || m[i - W] || m[i + W])) add.push(i); for (const i of add) m[i] = 1; }
    return m;
  }
  const push = () => { undo.push(paint.getImageData(0, 0, W, H)); if (undo.length > 12) undo.shift(); };
  const near = c => { let b = COLORS[0], m = 1e9; for (const k of COLORS) { const n = parseInt(k.slice(1), 16), d = (n >> 16 & 255) - c[0], e = (n >> 8 & 255) - c[1], f = (n & 255) - c[2], q = d * d + e * e * 1.3 + f * f; if (q < m) { m = q; b = k; } } return b; };
  function fill(x, y) {
    let m = region(x, y, true); if (!m) for (let r = 4; r < 16 && !m; r += 4) for (let a = 0; a < 8 && !m; a++) { const X = x + Math.round(Math.cos(a * .785) * r), Y = y + Math.round(Math.sin(a * .785) * r); if (X > 0 && Y > 0 && X < W && Y < H) m = region(X, Y, true); } if (!m) return; push(); // çizgiye denk gelen dokunuş yanındaki alanı boyar
    let k = color; if (tool === 'sihir') { getGuide(); const s = {}; for (let i = 0; i < m.length; i += 7) if (m[i]) { const h = guide[i * 4] >> 4 << 8 | guide[i * 4 + 1] >> 4 << 4 | guide[i * 4 + 2] >> 4; (s[h] = s[h] || [0, i])[0]++; } const t = Object.values(s).sort((a, b) => b[0] - a[0])[0]; if (t) { const i = t[1] * 4; k = '#' + [0, 1, 2].map(j => guide[i + j].toString(16).padStart(2, '0')).join(''); } }
    const d = paint.getImageData(0, 0, W, H), a = d.data, rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, A = rgb(k), B = rgb(Art.tint(k, k === '#ffffff' ? -.12 : .42)); let n = 0, sx = 0, sy = 0;
    const alt = tool !== 'desen' ? () => 0 : [(X, Y) => ((X + (Y / 44 | 0) % 2 * 22) % 44 - 22) ** 2 + (Y % 44 - 22) ** 2 < 100, (X, Y) => (X + Y) % 40 < 18, (X, Y) => (X / 30 | 0) % 2 ^ (Y / 30 | 0) % 2][page % 3];
    for (let i = 0; i < m.length; i++) if (m[i]) { const X = i % W, Y = i / W | 0, c = alt(X, Y) ? B : A; a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = 255; n++; sx += X; sy += Y; }
    paint.putImageData(d, 0, 0); Sound.sfx[tool === 'sihir' ? 'chime' : 'pop'](); sparkle(x, y, k); check(); hints();
  }
  function sparkle(x, y, k) { for (let i = 0; i < 7; i++) { const s = document.createElement('i'), a = i / 7 * 6.283; s.className = 'spk'; s.style.cssText = `left:${x / W * 100}%;top:${y / H * 100}%;--x:${Math.cos(a) * 60}px;--y:${Math.sin(a) * 60}px;background:${k === '#ffffff' ? '#ffcf3f' : k}`; $('paper').append(s); setTimeout(() => s.remove(), 650); } }
  // sayfanın çoğu renklenince bir kez kutlar
  function check() { if (done[page] || hint) return; const a = paint.getImageData(0, 0, W, H).data; let n = 0, c = 0; for (let i = 0; i < W * H; i += 53) if (lineA[i] < 60) { n++; if (a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2] < 755) c++; } if (c / n > .82) { done[page] = 1; party(); } }
  function seg(a, b) {
    if (tool === 'ayna') { mask = null; const x = stroke.getContext('2d'); x.lineCap = 'round'; x.strokeStyle = color; x.lineWidth = size; for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = q => u > 0 ? q : W - q, Y = q => v > 0 ? q : H - q; x.beginPath(); x.moveTo(X(a[0]), Y(a[1])); x.lineTo(X(b[0]) + .01, Y(b[1])); x.stroke(); } return compose(); }
    const x = stroke.getContext('2d'), L = Math.hypot(b[0] - a[0], b[1] - a[1]); x.lineCap = 'round';
    if (tool === 'sim') { x.strokeStyle = color; x.lineWidth = size; x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + .01, b[1]); x.stroke(); for (let i = 0; i < 2 + L * size / 60; i++) { const t = Math.random() * 6.283, q = Math.random() * size * .45, k = Math.random(), X = a[0] + (b[0] - a[0]) * k + Math.cos(t) * q, Y = a[1] + (b[1] - a[1]) * k + Math.sin(t) * q; x.fillStyle = ['#ffffff', '#fff6b0', Art.tint(color, .6)][i % 3]; x.beginPath(); star(x, X, Y, 2.5 + Math.random() * 4, 4, .35, t); x.fill(); } }
    else if (tool === 'pastel') { x.fillStyle = color; const n = Math.max(1, L / 3 | 0); for (let i = 0; i < n; i++) for (let j = 0; j < size * .7; j++) { const r = Math.sqrt(Math.random()) * size * .62, t = Math.random() * 6.283; x.globalAlpha = .35 + Math.random() * .4; x.fillRect(a[0] + (b[0] - a[0]) * i / n + Math.cos(t) * r, a[1] + (b[1] - a[1]) * i / n + Math.sin(t) * r, 2.6, 2.6); } x.globalAlpha = 1; }
    else { if (tool === 'kusak') hue = (hue + L * .8) % 360; x.strokeStyle = tool === 'silgi' ? '#fff' : tool === 'kusak' ? `hsl(${hue} 85% 65%)` : color; x.lineWidth = size; x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + .01, b[1]); x.stroke(); }
    compose();
  }
  function compose() { paint.drawImage(base, 0, 0); if (mask) { const t = mk(), x = t.getContext('2d'); x.drawImage(stroke, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0); paint.drawImage(t, 0, 0); } else paint.drawImage(stroke, 0, 0); }
  const pos = e => { const r = pc.getBoundingClientRect(); return [Math.max(0, Math.min(W - 1, (e.clientX - r.left) / r.width * W)), Math.max(0, Math.min(H - 1, (e.clientY - r.top) / r.height * H))]; };
  function down(e) {
    e.preventDefault(); const q = pos(e), x = q[0] | 0, y = q[1] | 0;
    if (tool === 'kova' || tool === 'sihir' || tool === 'desen') return fill(x, y);
    push();
    if (tool === 'damga') { const p = new Art.Pen(paint); p.at(q[0], q[1], () => STAMPS[stamp](p), 0, size / 20); return Sound.sfx.pop(); }
    lc.setPointerCapture(e.pointerId); base = mk(); base.getContext('2d').drawImage(pc, 0, 0); stroke = mk(); mask = null;
    if (inside && tool !== 'silgi') { const m = region(x, y, false); if (m) { mask = mk(); const c = mask.getContext('2d'), d = c.createImageData(W, H); for (let i = 0; i < m.length; i++) if (m[i]) d.data[i * 4 + 3] = 255; c.putImageData(d, 0, 0); } }
    last = q; seg(q, q); Sound.sfx.brush();
  }
  function move(e) { if (!last) return; const q = pos(e); seg(last, q); last = q; }
  const voice = a => { a = [].concat(a).filter(q => window.LopikaVoice && LopikaVoice[q]); if (a.length) Sound.speak(a); else Sound.hush(); };
  /* renk ipuçları: her alanın ortasında doğru rengin noktası durur, o renge boyanınca kaybolur */
  let hint = null;
  const getGuide = () => { if (!guide) { const c = mk(), q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); const p = new Art.Pen(q); p.flat = true; PAGES[page][1](p); guide = q.getImageData(0, 0, W, H).data; } return guide; };
  function findHints() {
    const g = getGuide(), seen = new Uint8Array(W * H), out = [];
    for (let s0 = 0; s0 < W * H; s0 += 3) { if (seen[s0] || lineA[s0] >= 140) continue; const st = [s0], px = []; seen[s0] = 1; while (st.length) { const i = st.pop(); px.push(i); const x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !seen[j] && lineA[j] < 140) { seen[j] = 1; st.push(j); } } if (px.length < 700) continue;
      const h = {}; let best = -1, bi = 0; for (let k = 0; k < px.length; k += 5) { const i = px[k] * 4, c = g[i] >> 4 << 8 | g[i + 1] >> 4 << 4 | g[i + 2] >> 4; (h[c] = h[c] || [0, i])[0]++; }
      const step = Math.max(1, px.length / 260 | 0); for (let k = 0; k < px.length; k += step) { const i = px[k], x = i % W, y = i / W | 0; let d = 6; for (; d < 60; d += 4) { let ok = 1; for (let a = 0; a < 8 && ok; a++) { const X = x + Math.cos(a * .785) * d | 0, Y = y + Math.sin(a * .785) * d | 0; if (X < 0 || Y < 0 || X >= W || Y >= H || lineA[Y * W + X] >= 100) ok = 0; } if (!ok) break; } if (d > best) { best = d; bi = i; } }
      if (best < 10) continue; const c = Object.values(h).sort((a, b) => b[0] - a[0])[0][1]; out.push({ x: bi % W, y: bi / W | 0, r: Math.min(17, best * .62), k: near([g[c], g[c + 1], g[c + 2]]) }); }
    return out;
  }
  function hints() {
    const q = $('cDots'), x = q.getContext('2d'); x.clearRect(0, 0, W, H); if (!hint) return; const d = paint.getImageData(0, 0, W, H).data; let left = 0;
    for (const h of hint) { const i = (h.y * W + h.x) * 4; if (h.k === '#ffffff' || near([d[i], d[i + 1], d[i + 2]]) === h.k) continue; left++; x.beginPath(); x.arc(h.x, h.y, h.r, 0, 6.283); x.fillStyle = h.k; x.fill(); x.lineWidth = 3; x.strokeStyle = '#ffffff'; x.stroke(); x.lineWidth = 1.4; x.strokeStyle = '#2b2140'; x.beginPath(); x.arc(h.x, h.y, h.r + 2, 0, 6.283); x.stroke(); }
    if (!left && !done[page]) { done[page] = 1; party(); }
  }
  const party = () => { Sound.sfx.win(); Sound.speak('Harika boyadın! Çok güzel oldu.'); for (let i = 0; i < 10; i++) setTimeout(() => sparkle(Math.random() * W, Math.random() * H, COLORS[i % 12]), i * 110); };
  const blank = () => { paint.fillStyle = '#fff'; paint.fillRect(0, 0, W, H); };
  // yarım kalan sayfa saklanır; kitaba dönünce resmi de görünür
  const stash = () => { if (!booked) return; const c = document.createElement('canvas'); c.width = 480; c.height = 320; c.getContext('2d').drawImage(pc, 0, 0, 480, 320); kept[page] = c.toDataURL('image/png'); work[page] = paint.getImageData(0, 0, W, H); const order = Object.keys(kept); for (;;) { try { localStorage.setItem(KEEP, JSON.stringify(kept)); break; } catch (e) { const k = order.shift(); if (k === undefined) break; if (+k !== page) delete kept[k]; } } };
  function load(i) {
    page = i; undo = []; guide = null; const l = renderLine(i), x = lc.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(l, 0, 0);
    const d = l.getContext('2d').getImageData(0, 0, W, H).data; lineA = new Uint8Array(W * H); for (let k = 0; k < lineA.length; k++) lineA[k] = d[k * 4 + 3];
    blank(); if (work[i]) paint.putImageData(work[i], 0, 0); else if (kept[i]) { const im = new Image(); im.onload = () => { if (page === i && !undo.length) paint.drawImage(im, 0, 0, W, H); hints(); }; im.src = kept[i]; }
    booked = true; $('cTitle').textContent = PAGES[i][0]; $('color').classList.remove('book'); $('cHint').hidden = PAGES[i][0] === 'Boş sayfa'; $('cHint').setAttribute('aria-pressed', false); hint = null; hints(); voice(i >= FIX ? PAGES[i][2] : PAGES[i][0]);
  }
  const SKEY = 'lopika1-surpriz', CATS = [['hepsi', 'Hepsi', p => p.at(0, 0, () => { p.rr('#ef5d73', -28, -24, 56, 48, 6); p.rr('#fffaf0', -22, -19, 44, 38, 3); p.f('#ffcf3f', c => star(c, 0, 0, 16)); })], ['dost', 'Arkadaşlar', p => p.at(0, 34, () => Heroes.draw(p, 'nuba', { t: .3 }), 0, .56)], ['hayvan', 'Komşular', p => p.at(0, 32, () => Heroes.NPC.pulbaykus(p, .3, 'ok'), 0, .5)], ['yer', 'Yerler', p => ob(p, 'koyu', 'ev', 0, 28, .24)], ['desen', 'Desenler', p => { for (let j = 0; j < 8; j++) petal(p, j % 2 ? '#ff8fb8' : '#ffc93c', 0, 0, 11, 31, j * .7854); p.el('#8a6ae0', 0, 0, 8); }], ['surpriz', 'Sürpriz', p => p.at(0, 0, () => { p.rr('#8a6ae0', -24, -24, 48, 48, 11); for (const [x, y] of [[-12, -12], [12, -12], [0, 0], [-12, 12], [12, 12]]) p.dot('#fff', x, y, 5); }, .2)]];
  let cat = 'hepsi', seeds = []; try { seeds = JSON.parse(localStorage.getItem(SKEY)) || []; } catch (e) { /* boş */ } for (const q of seeds) PAGES.push(surprise(q));
  const thumbOf = i => { const c = document.createElement('canvas'); c.width = 360; c.height = 240; const x = c.getContext('2d'); x.scale(360 / W, 240 / H); const p = new Art.Pen(x, true); p.lw = 4; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); PAGES[i][1](p); return c.toDataURL(); };
  let thumbs = {}, thT; const fillThumbs = () => { clearTimeout(thT); const t0 = performance.now(); for (const b of document.querySelectorAll('#cPages [data-p]')) { const i = b.dataset.p, m = b.querySelector('img'); if (b.hidden || m.dataset.y) continue; m.src = thumbs[i] || (thumbs[i] = thumbOf(i)); m.dataset.y = 1; if (performance.now() - t0 > 40) { thT = setTimeout(fillThumbs, 16); return; } } };
  function tiles() { $('cPages').innerHTML = `<button id="cNew" aria-label="Yeni sürpriz sayfa"><img alt="" src="${icon(CATS[5][2], 90, .9)}"><b>+</b></button>` + PAGES.map((q, i) => i).sort((a, b) => (b >= FIX) - (a >= FIX) || (a >= FIX ? b - a : (b >= 26) - (a >= 26) || a - b)).map(i => `<button data-p="${i}" aria-label="${PAGES[i][0]}"><b class="pt"></b><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></button>`).join(''); paintTiles(); }
  function paintTiles() { document.querySelectorAll('#cPages [data-p]').forEach(b => { const k = b.dataset.p; b.querySelector('.pt').style.backgroundImage = kept[k] ? `url(${kept[k]})` : ''; b.classList.toggle('ok', !!kept[k]); b.hidden = cat !== 'hepsi' && catOf(+k) !== cat; }); $('cNew').hidden = !['hepsi', 'surpriz'].includes(cat); document.querySelectorAll('#cCats button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === cat)); fillThumbs(); }
  function newSurprise() { if (seeds.length >= 12) { const k = FIX; seeds.shift(); PAGES.splice(k, 1); const sh = o => { delete o[k]; for (let i = k + 1; i <= k + 12; i++) if (o[i] !== undefined) { o[i - 1] = o[i]; delete o[i]; } }; [kept, work, done, thumbs].forEach(sh); } const q = Math.floor(Math.random() * 99999); seeds.push(q); PAGES.push(surprise(q)); try { localStorage.setItem(SKEY, JSON.stringify(seeds)); } catch (e) { /* dolu */ } Sound.sfx.magic(); tiles(); load(PAGES.length - 1); }
  function book() { if (booked) stash(); booked = false; hint = null; $('cHint').hidden = true; $('color').classList.add('book'); $('cTitle').textContent = 'Boyama kitabım'; paintTiles(); }
  const merged = (w = 720) => { const c = document.createElement('canvas'); c.width = w; c.height = w * H / W; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(pc, 0, 0, c.width, c.height); x.drawImage(lc, 0, 0, c.width, c.height); return c; };
  const icon = (fn, w = 64, s = .8, y = .5, lit = false) => { const c = document.createElement('canvas'); c.width = c.height = w * 2; const x = c.getContext('2d'); x.scale(2, 2); const p = new Art.Pen(x); if (lit) { p.at(w / 2, w * y, () => Art.stamp(p, Art.bake({}, [-w / s / 2, -w * y / s, w / s / 2, w * (1 - y) / s], 2 * s, fn, { k: 2 })), 0, s); c.width; } else p.at(w / 2, w * y, () => fn(p), 0, s); return c.toDataURL(); };
  const TI = {
    kova: p => { p.f('#4ab8d0', c => { c.moveTo(-20, -14); c.lineTo(20, -14); c.lineTo(15, 24); c.lineTo(-15, 24); c.closePath(); }); p.el(color === '#ffffff' ? '#eee' : '#ef4d55', 0, -14, 20, 6); p.s('#40355c', 3.5, c => { c.moveTo(-20, -14); c.quadraticCurveTo(0, -44, 20, -14); }); },
    sim: p => { p.s('#d07ae0', 16, c => { c.moveTo(-22, 16); c.quadraticCurveTo(0, -30, 22, -6); }); for (const [x, y, q] of [[-14, -2, 8], [4, -14, 10], [18, 14, 9], [-4, 20, 7]]) p.f('#fff07a', c => star(c, x, y, q, 4, .35)); },
    ayna: p => { for (const d of [-1, 1]) p.f(d < 0 ? '#ff8fb8' : '#6cc6f0', c => { c.moveTo(d * 5, 0); c.bezierCurveTo(d * 10, -34, d * 36, -30, d * 28, -4); c.bezierCurveTo(d * 34, 20, d * 16, 28, d * 5, 0); c.closePath(); }); p.s('#40355c', 3, c => { c.setLineDash([5, 5]); c.moveTo(0, -30); c.lineTo(0, 30); }); p.c.setLineDash([]); },
    sihir: p => { p.at(-6, 8, () => { p.rr('#7367c7', -5, -14, 10, 40, 4); p.rr('#fff', -5, -14, 10, 10, 3); }, .7); p.f('#ffcf3f', c => star(c, 12, -12, 20, 5, .5)); p.f('#ff8fb8', c => star(c, -18, -18, 9)); },
    desen: p => { p.rr('#6cc6f0', -26, -26, 52, 52, 12); p.deco(() => { for (const [x, y] of [[-12, -12], [12, -12], [0, 0], [-12, 12], [12, 12]]) p.el('#ffffff', x, y, 6); }); },
    firca: p => p.at(0, 0, () => { p.rr('#a86f42', -5, -34, 10, 40, 5); p.rr('#cdd6e6', -7, 2, 14, 10, 2); p.f('#ef4d55', c => { c.moveTo(-8, 12); c.lineTo(8, 12); c.quadraticCurveTo(8, 24, 0, 34); c.quadraticCurveTo(-8, 24, -8, 12); c.closePath(); }); }, .6),
    pastel: p => p.at(0, 0, () => { p.rr('#8a6ae0', -10, -24, 20, 44, 4); p.po('#6a4cc0', [[-10, 20], [10, 20], [0, 36]]); p.rr('#c9b8f5', -10, -10, 20, 18, 0); }, .6),
    kusak: p => ['#ef4d55', '#ffc93c', '#5cc46a', '#4a90e0'].forEach((k, i) => p.s(k, 7, c => c.arc(0, 18, 34 - i * 7, Math.PI, 0))),
    damga: p => p.f('#ffcf3f', c => star(c, 0, 0, 30, 6, .68)),
    silgi: p => p.at(0, 0, () => { p.rr('#ff9db3', -26, -13, 52, 28, 7); p.rr('#4a78c8', -4, -13, 30, 28, 7); }, -.5),
  };
  function build() {
    pc = $('cPaint'); lc = $('cLine'); paint = pc.getContext('2d', { willReadFrequently: true });
    $('cTools').innerHTML = TOOLS.map(([id, n]) => `<button data-t="${id}" aria-pressed="${id === tool}"><img alt="" src="${icon(TI[id])}"><span>${n}</span></button>`).join('');
    $('cColors').innerHTML = COLORS.map(c => `<button data-c="${c}" aria-label="Renk ${c}" aria-pressed="${c === color}" style="--k:${c}"><i></i></button>`).join('');
    $('cStamps').innerHTML = STAMPS.map((s, i) => `<button data-s="${i}" aria-label="Damga ${i + 1}" aria-pressed="${i === stamp}"><img alt="" src="${icon(s)}"></button>`).join('');
    $('cCats').innerHTML = CATS.map(([k, n, f]) => `<button data-k="${k}"><img alt="" src="${icon(f, 64, .9)}"><span>${n}</span></button>`).join(''); tiles();
    const side = () => { $('cStamps').hidden = tool !== 'damga'; $('cColors').hidden = tool === 'damga'; $('cColors').classList.toggle('dim', tool === 'sihir'); $('cSide').hidden = ['kova', 'sihir', 'desen'].includes(tool); $('cInside').hidden = ['damga', 'silgi', 'ayna'].includes(tool); };
    const press = (box, b) => box.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k === b));
    const on = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Sound.sfx.tap(); fn(b, $(id)); } });
    on('cTools', (b, x) => { tool = b.dataset.t; press(x, b); voice(b.textContent); side(); });
    on('cColors', (b, x) => { color = b.dataset.c; press(x, b); if (['kusak', 'silgi', 'sihir'].includes(tool)) $('cTools').querySelector(tool === 'sihir' ? '[data-t=kova]' : '[data-t=firca]').click(); });
    on('cStamps', (b, x) => { stamp = +b.dataset.s; press(x, b); }); on('cSizes', (b, x) => { size = +b.dataset.z; press(x, b); }); on('cPages', b => b.id === 'cNew' ? newSurprise() : load(+b.dataset.p)); on('cCats', b => { cat = b.dataset.k; voice(b.textContent); $('cPages').scrollTop = 0; paintTiles(); }); $('cHint').innerHTML = `<img alt="" src="${icon(p => { p.f('#ffcf3f', c => { c.arc(0, -8, 20, 2.4, 7.02); c.lineTo(8, 14); c.lineTo(-8, 14); c.closePath(); }); p.rr('#8a7fa8', -8, 15, 16, 11, 4); }, 64, .95)}">`; $('cHint').addEventListener('click', () => { Sound.sfx.magic(); hint = hint ? null : findHints(); if (hint) voice('Noktaların rengine göre boya!'); $('cHint').setAttribute('aria-pressed', !!hint); if (hint && ['sihir', 'silgi', 'damga'].includes(tool)) $('cTools').querySelector('[data-t=kova]').click(); hints(); }); side();
    $('cInside').addEventListener('click', e => { inside = !inside; e.currentTarget.setAttribute('aria-pressed', inside); Sound.sfx.tap(); });
    $('cUndo').addEventListener('click', () => { const u = undo.pop(); if (u) paint.putImageData(u, 0, 0); hints(); Sound.sfx.tap(); });
    $('cClear').addEventListener('click', () => { push(); blank(); done[page] = 0; hints(); Sound.sfx.whoosh(); });
    $('cSave').addEventListener('click', () => { const c = merged(); cb.save(c, PAGES[page][0]); });
    if (window.top === window) { $('cDown').hidden = false; $('cDown').addEventListener('click', () => { const a = document.createElement('a'); a.download = PAGES[page][0] + '.png'; a.href = merged(W).toDataURL('image/png'); a.click(); }); }
    lc.addEventListener('pointerdown', down); lc.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) lc.addEventListener(k, () => { if (last) { check(); hints(); } last = null; });
    ready = true;
  }
  return { open(c, p) { cb = c; if (!ready) build(); book(); Sound.speak('Hangi resmi boyayalım?'); }, back() { if (!booked) return false; book(); return true; }, get hint() { return hint; }, near, PAGES, TOOLS, icon };
})();
