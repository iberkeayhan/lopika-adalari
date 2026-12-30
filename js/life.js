/* Karakter oyunculuğu: her karakterin yaylı eklemleri, jestleri ve boş dururken yaptığı küçük şeyler.
   step() her karede hedef pozu hesaplar, yaylar hedefe gecikmeli ve hafif taşarak ulaşır. */
const Life = (() => {
  const S = Math.sin, abs = Math.abs, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const mix = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a))), ease = k => k * k * (3 - 2 * k), bell = (u, a = .2, b = .8) => ease(mix(u, 0, a)) * (1 - ease(mix(u, b, 1)));
  /* yay: [sertlik, sönüm] */
  const SP = { rl: [190, 15], rr: [190, 15], hx: [150, 13], hy: [210, 14], ht: [130, 11], tn: [90, 14], sq: [420, 17], lean: [150, 14], air: [260, 26], ear: [95, 7] };
  const REST = { rl: .42, rr: .42, hx: 0, hy: 0, ht: 0, tn: 0, sq: 0, lean: 0, air: 0, ear: 0 };
  /* zıplama: çömel, fırla (uza), havada süzül, inişte ezil */
  const hop = (u, H) => { if (u < .2) return { z: 0, sq: .2 * ease(u / .2), hy: 5 }; if (u < .74) { const k = (u - .2) / .54; return { z: H * 4 * k * (1 - k), sq: -.13 * (1 - k * 1.3), air: 1, hy: k < .5 ? 3 : -4 }; } return { z: 0, sq: .22 * (1 - ease(mix(u, .74, .95))), hy: 6 * (1 - mix(u, .74, .95)) }; };
  /* jestler: [süre, (ilerleme, saniye) => poz] */
  const G = {
    wave: [1.7, (u, t) => { const b = bell(u, .16, .84); return { rr: .42 + b * (2.1 + S(t * 15) * .38), ht: b * .1, hx: b * 2, lean: -b * .04, mood: 'glad' }; }],
    cheer: [1.05, (u, t) => ({ ...hop(u, 62), rl: u < .2 ? -.1 : 2.5 + S(t * 20) * .15, rr: u < .2 ? -.1 : 2.5 - S(t * 20) * .15, mood: 'joy' })],
    hop: [.8, u => ({ ...hop(u, 34), rl: u < .2 ? .1 : 1.3, rr: u < .2 ? .1 : 1.3, mood: 'glad' })],
    clap: [1.7, (u, t) => { const b = bell(u, .12, .88), c = abs(S(t * 11)); return { rl: .42 - b * (1.15 - c * .55), rr: .42 - b * (1.15 - c * .55), sq: b * (c - .5) * .05, hy: b * c * 3, ht: b * S(t * 5.5) * .07, mood: 'joy' }; }],
    giggle: [1.4, (u, t) => { const b = bell(u, .1, .7); return { rl: .42 - b * .95, rr: .42 - b * .95, sq: b * (.05 + S(t * 30) * .045), hy: b * (3 + S(t * 30) * 2.2), ht: b * S(t * 8) * .08, lean: b * .05, mood: 'joy' }; }],
    look: [2.6, u => { const a = u < .45 ? -1 : u < .9 ? 1 : 0; return { tn: a, hx: a * 5, ht: a * .05, gx: a, hy: u > .4 && u < .5 ? 3 : -1 }; }],
    peek: [1.8, u => { const b = bell(u, .25, .8); return { hy: b * 9, hx: b * 7, tn: b * .8, lean: b * .16, sq: b * .07, gx: b, gy: b * 1.6, rl: .42 + b * .5, rr: .42 + b * .5 }; }],
    stretch: [2.8, (u, t) => { const b = bell(u, .35, .72); return { rl: .42 + b * 2.2, rr: .42 + b * 2.2, sq: -b * .12 + (u > .74 && u < .84 ? .1 : 0), ht: b * .12, hy: -b * 5, mood: b > .5 ? 'yawn' : 'ok' }; }],
    shake: [1.1, (u, t) => { const b = bell(u, .15, .6); return { lean: b * S(t * 34) * .09, ht: -b * S(t * 34) * .16, hx: b * S(t * 34) * 4, sq: b * .06, ear: b * S(t * 34) * 1.1, rl: .42 + b * .9, rr: .42 + b * .9, mood: b > .4 ? 'joy' : 'ok' }; }],
    dance: [2.6, (u, t) => { const w = S(t * 7.4), v = abs(S(t * 7.4)); return { lean: w * .13, hx: -w * 5, ht: -w * .12, sq: (.5 - v) * .16, rl: 1.4 + w * 1.1, rr: 1.4 - w * 1.1, z: v * 13, tn: w * .4, mood: 'joy' }; }],
    reach: [.75, u => { const a = u < .25; return { rr: a ? -.5 : 1.65, rl: .3, lean: a ? -.1 : .13 * (1 - mix(u, .6, 1)), sq: a ? .08 : -.05, tn: .8, hx: a ? -3 : 5, mood: 'glad' }; }],
    wow: [1, u => { const b = bell(u, .12, .6); return { ...(u < .4 ? { z: 22 * S(u / .4 * Math.PI) } : {}), sq: -b * .12, rl: .42 + b * 1.2, rr: .42 + b * 1.2, hy: -b * 5, mood: b > .3 ? 'wow' : 'glad' }; }],
    think: [2.4, (u, t) => { const b = bell(u); return { ht: b * .15, hx: b * 3, gy: -b * 1.3, gx: b * .6, tn: b * .3, rr: .42 - b * .8, lean: -b * .03 }; }],
    sway: [3, (u, t) => { const b = bell(u); return { lean: b * S(t * 2.6) * .07, ht: -b * S(t * 2.6) * .09, hx: b * S(t * 2.6) * 3, mood: 'joy' }; }],
  };
  /* karakter huyları: boş kalınca ne yapar, hangi iz bırakır, ne kadar yaylı */
  const HUY = {
    nuba: { idle: ['shake', 'look', 'peek', 'hop'], fx: ['shake', 'leaf'], pep: 1 }, luma: { idle: ['sway', 'wave', 'giggle', 'look'], fx: ['sway', 'bub'], pep: 1.1 },
    mandal: { idle: ['stretch', 'think', 'sway', 'look'], fx: 0, pep: .75 }, pofu: { idle: ['sway', 'hop', 'shake', 'look'], fx: ['shake', 'snow'], pep: 1 },
    tikir: { idle: ['look', 'shake', 'think', 'sway'], fx: ['shake', 'puff'], pep: .8 }, isil: { idle: ['dance', 'look', 'wave', 'giggle'], fx: ['dance', 'spark'], pep: 1.25 },
    murek: { idle: ['dance', 'think', 'peek', 'giggle'], fx: ['think', 'conf'], pep: 1.1 }, kazim: { idle: ['peek', 'think', 'stretch', 'hop'], fx: ['peek', 'dust'], pep: .9 },
  };
  const SAKIN = { idle: ['hop', 'sway', 'look', 'giggle', 'dance'], fx: 0, pep: .9 };
  const make = () => ({ x: { ...REST }, v: Object.fromEntries(Object.keys(REST).map(k => [k, 0])), g: null, u: 0, next: rnd(1.5, 4), z: 0, mood: null, gx: 0, gy: 0, q: 0, t: Math.random() * 9, look: 0, lk: 1 });
  const of = a => a.A || (a.A = make());
  /* jest başlat; force yoksa süren jesti bozmaz; wait saniye sonra başlar */
  const act = (a, g, force, wait) => { const A = of(a); if (wait) { A.qg = g; A.q = wait; return; } if (A.g && !force) return; A.g = g; A.u = 0; A.t0 = A.t; A.new = 1; };
  const kick = (a, n = 2.4) => { of(a).v.sq += n; };
  /* o: { v: hız, talk, carry, air, busy, sleep, prevX } ; fx: iz bırakma */
  function step(a, id, d, o, fx) {
    const A = of(a), h = HUY[id] || SAKIN, X = A.x, V = A.v; A.t += d; const T = { ...REST }, mv = o.v > 20; A.mood = null; let gx = 0, gy = 0, z = 0;
    if (A.q > 0 && (A.q -= d) <= 0 && A.qg) act(a, A.qg, 1);
    if (mv && A.g && !['wave', 'cheer', 'hop', 'reach', 'wow'].includes(A.g)) A.g = null;
    if (A.g) { const [D, f] = G[A.g]; A.u += d / D; const r = f(Math.min(1, A.u), A.t - A.t0); for (const k in r) if (k in T) T[k] = r[k]; z = r.z || 0; A.mood = r.mood || null; gx = r.gx || 0; gy = r.gy || 0; if (h.fx && h.fx[0] === A.g && fx && Math.random() < d * 5) fx(h.fx[1]); if (A.u >= 1) A.g = null; }
    else if (!mv && !o.busy && !o.talk && (A.next -= d * h.pep) < 0) { A.next = rnd(2.6, 6.5); act(a, h.idle[Math.random() * h.idle.length | 0]); }
    if (!A.g) {
      if (mv) { T.tn = .75; T.lean = Math.min(.1, o.v / 5200); T.hx = 3; T.hy = S(a.st * 2) * 1.6; T.ht = S(a.st) * .035; T.sq = Math.cos(a.st * 2) * .035; }
      else { A.look -= d; if (A.look < 0) { A.look = rnd(.7, 2.4); A.sx = Math.random() < .5 ? 0 : rnd(-.7, .7); A.sy = rnd(-.5, .5); } gx = A.sx || 0; gy = A.sy || 0; T.hx = gx * 2; T.ht = gx * .03 + S(A.t * 1.4) * .012; T.tn = (o.gx || 0) * .55; }
    }
    if (o.talk && A.g !== 'wave') { const q = A.t * 4.1; T.rr = Math.max(T.rr, .7 + Math.max(0, S(q)) * .9); T.rl = Math.max(T.rl, .55 + Math.max(0, S(q * .77 + 2)) * .7); T.ht += S(q * 1.3) * .05; T.hy += S(q * 2.1) * 1.5; }
    if (o.carry) { T.rl = T.rr = 2.72; T.sq += .03; } if (o.air) { T.air = 1; T.rl = T.rr = 2 + S(A.t * 16) * .25; A.mood = A.mood || 'joy'; } if (o.sleep) { T.ht = .16; T.hy = 6; T.sq = .05 + S(A.t * 2) * .03; T.rl = T.rr = .15; }
    T.ear += (o.lag || 0);
    const n = Math.max(1, Math.ceil(d / .012)), e = d / n; for (let i = 0; i < n; i++) for (const k in SP) { V[k] += ((T[k] - X[k]) * SP[k][0] - V[k] * SP[k][1]) * e; X[k] += V[k] * e; }
    A.z = z; A.gx += (gx - A.gx) * Math.min(1, d * 14); A.gy += (gy - A.gy) * Math.min(1, d * 14);
    if (A.pz > 8 && !z) A.land = 1; A.pz = z;
  }
  /* çizime verilecek poz; ruh hali önceliği: dışarıdan gelen, sonra jest */
  const opt = (a, o) => { const A = of(a), X = A.x; return { ...o, mood: o.mood === 'ok' && A.mood ? A.mood : o.mood, lag: X.ear, gx: Math.max(-1.3, Math.min(1.3, (o.gx || 0) * .6 + A.gx)), gy: (o.gy || 0) + A.gy, po: X }; };
  const list = Object.keys(G);
  return { step, act, opt, of, kick, hop, make, list, HUY };
})();
