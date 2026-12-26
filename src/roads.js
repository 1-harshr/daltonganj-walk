import { Geo, rng, pick, clamp, rgb } from './lib.js';
const W1 = [1, 1, 1], BLUE = rgb('#4f86b4'), WHT = rgb('#d9d6cc'), YEL = rgb('#d6a92c'), BLK = rgb('#25262a'), CON = rgb('#a29b8e'), WOOD = rgb('#8a6a42'), LEAF = rgb('#5a7038');
const BIG = { trunk: 1, primary: 1, secondary: 1 };
/** What a stretch of road is like, from its class and where it is in town. */
export function profile(c, x, z) {
  if (BIG[c]) {
    if (c !== 'primary' && x > 35 && x < 680 && z > -40 && z < 215) return { k: 'divider', half: 7, stall: .62, tree: .34 }; // NH 39, Chhahmuhan to the court
    if (c === 'secondary' && x > -262 && x < 8 && z > -335 && z < -14) return { k: 'divider', half: 6.2, stall: .16, tree: .2 }; // Chhahmuhan to Panch Muhan and on
    if (c === 'secondary' && x > 780 && x < 1040 && z > 225 && z < 600) return { k: 'fence', half: 6.2, stall: .3, tree: .6, line: 1 }; // Station Road
    if (x > 1440 && z < 230) return { k: 'open', half: 5, stall: .14, tree: .85 }; // Panki Road
    if (x < -560 && z > 700) return { k: 'open', half: 5.6, stall: .3, tree: .3 }; // Shahpur
    if (c === 'trunk') return { k: 'open', half: 6, stall: .3, tree: .24 }; return { k: 'open', half: 4.6, stall: .26, tree: .36 };
  }
  if (c === 'tertiary' || c === 'unclassified') return { k: 'lane', half: 0, stall: .06, tree: .2, wall: .5, drain: .6 };
  if (c === 'residential') return { k: 'lane', half: 0, stall: 0, tree: .07, wall: .5, drain: .75 }; return { k: 'path', half: 0, stall: 0, tree: 0 };
}
export class Roads {
  constructor(world) {
    this.w = world; const d = world.d, C = world.C; this.deg = d.nodes.map(() => 0); this.solid = new Set(); this.near = new Map(); this.cells = {}; this.done = new Set(); this.divs = [];
    for (const e of d.edges) { this.deg[e[0]]++; this.deg[e[1]]++; }
    for (const k in d.chunks) for (const b of d.chunks[k].b || []) { const f = b[2]; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, l = Math.hypot(f[j] - f[i], f[j + 1] - f[i + 1]) / 10; for (let s = 0; s <= l; s += .7) this.solid.add(this.key((f[i] + (f[j] - f[i]) * s / (l || 1)) / 10, (f[i + 1] + (f[j + 1] - f[i + 1]) * s / (l || 1)) / 10)); } }
    this.E = d.edges.map(([a, b, c, w, p, h], id) => { const S = []; let L = 0; for (let i = 0; i < p.length - 2; i += 2) { const x = p[i] / 10, z = p[i + 1] / 10, dx = p[i + 2] / 10 - x, dz = p[i + 3] / 10 - z, l = Math.hypot(dx, dz); if (l < .02) continue; const n = Math.max(1, Math.round(l / 3)); for (let q = 0; q < n; q++) S.push([x + dx * q / n, z + dz * q / n, dx / l, dz / l, L + l * q / n]); L += l; } const o = S.at(-1); if (o) S.push([p.at(-2) / 10, p.at(-1) / 10, o[2], o[3], L]); for (const s of S) { const k = Math.floor(s[0] / 12) + ',' + Math.floor(s[1] / 12); (this.near.get(k) || this.near.set(k, []).get(k)).push([s[0], s[1], w / 20, id]); } return { a, b, c, w: w / 10, S, L, id, up: !!h }; });
    this.marks = [...d.landmarks.map(l => [l.x, l.z, Math.max(l.w, l.d) / 2 + 9]), ...d.chowks.map(c => [c.x, c.z, (c.r || 0) + 13]), ...d.enter.map(e => [e[3], e[4], 9])]; if (d.ghat) this.marks.push([d.ghat[0], d.ghat[1], 26]); for (const k of d.keep || []) this.marks.push(k);
    for (const e of this.E) { e.div = false; if (!e.S.length) continue; for (const s of e.S) { const q = profile(e.c, s[0], s[1]); if (q.k === 'divider' || q.k === 'fence') e.div = true; } for (let i = 0; i < e.S.length - 1; i++) { const k = Math.floor(e.S[i][0] / C) + ',' + Math.floor(e.S[i][1] / C); (this.cells[k] ??= []).push([e, i]); } }
    this.infill(); this.fronts(); this.plant();
  }
  /** Remember the ground in front of every shop, so no wall is built across it. */
  fronts() { this.shopf = new Set(); const D = this.w.d.chunks; for (const k in D) for (const [, , f, shops] of D[k].b || []) for (let q = 0; q < shops.length; q += 2) { const e = shops[q], n = f.length / 2, j = (e + 1) % n, x = f[e * 2] / 10, z = f[e * 2 + 1] / 10, dx = f[j * 2] / 10 - x, dz = f[j * 2 + 1] / 10 - z, l = Math.hypot(dx, dz) || 1; for (let s = 0; s <= l; s += .8) for (let o = .5; o < 7; o += .8) this.shopf.add(this.key(x + dx * s / l + dz / l * o, z + dz * s / l - dx / l * o)); } }
  shopAt(x, z) { return this.shopf.has(this.key(x, z)); }
  /** 0..1: how much of a bazaar this spot is. */
  bazaar(x, z) { let b = 0; for (const [X, Z, R] of [[0, -20, 430], [-232, -85, 330], [-240, -330, 260], [1373, 227, 330], [1010, 640, 260], [311, 486, 260]]) b = Math.max(b, 1 - Math.hypot(x - X, z - Z) / R); return b; }
  /** The open map misses many bazaar buildings: put invented ones on empty roadside plots. */
  infill() {
    const r = rng(411), D = this.w.d.chunks, C = this.w.C; this.added = 0;
    for (const e of this.E) { if (e.up || !(BIG[e.c] || e.c === 'tertiary' || e.c === 'unclassified' || e.c === 'residential') || e.L < 16) continue; for (const sd of [-1, 1]) for (let s = 7; s < e.L - 7;) {
      const S = e.S[Math.min(e.S.length - 1, Math.round(s / e.L * (e.S.length - 1)))], bz = this.bazaar(S[0], S[1]), w = 6 + r() * 6, dep = 7 + r() * 5; if (bz < .08 || r() > .55 + bz * .5) { s += 6; continue; }
      const p = profile(e.c, S[0], S[1]), o = Math.max(p.half, e.w / 2) + (BIG[e.c] ? 2.6 : 1.7) + r() * .5, tx = S[3] * sd, tz = -S[2] * sd, fx = S[0] - tx * o, fz = S[1] - tz * o, dx = -tz, dz = tx; let ok = true;
      for (let u = -w / 2 - .6; ok && u <= w / 2 + .61; u += (w + 1.2) / 6) for (let v = 0; ok && v <= dep + .8; v += (dep + .8) / 6) if (!this.open(fx + dx * u - tx * v, fz + dz * u - tz * v, -1, .7)) ok = false; if (!ok) { s += 3; continue; }
      const A = [fx - dx * w / 2, fz - dz * w / 2], B = [fx + dx * w / 2, fz + dz * w / 2], P = [A, B, [B[0] - tx * dep, B[1] - tz * dep], [A[0] - tx * dep, A[1] - tz * dep]], c = D[Math.floor(fx / C) + ',' + Math.floor(fz / C)]; if (!c) { s += 6; continue; }
      const t = r(), big = BIG[e.c], fl = 1 + Math.floor(r() * (big ? 2.2 + bz * 2.2 : 1.6 + bz * 2)), st = t < .56 ? 0 : t < .82 ? 1 : t < .87 && fl > 2 ? 2 : fl > 1 ? 3 : 0, shop = big || r() < .3 + bz * .5; (c.b ??= []).push([st, fl, P.flat().map(v => Math.round(v * 10)), shop ? [0, Math.max(2, Math.round(w / 3))] : []]); this.added++;
      for (let u = -w / 2; u <= w / 2; u += .7) for (let v = 0; v <= dep; v += .7) this.solid.add(this.key(fx + dx * u - tx * v, fz + dz * u - tz * v)); s += w + .3 + (r() < .2 ? 2.5 : 0); } }
  }
  key(x, z) { return Math.floor(x) * 20011 + Math.floor(z); }
  hit(x, z) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (this.solid.has(this.key(x + i, z + j))) return true; return false; }
  /** Clear distance from the centre line outwards. */
  free(x, z, nx, nz, max) { for (let o = 1.5; o <= max; o += .5) if (this.hit(x + nx * o, z + nz * o)) return o - 1; return max; }
  /** Is a spot off every other road, building, bridge, track and landmark? */
  open(x, z, id, pad = 1) { const i = Math.floor(x / 12), j = Math.floor(z / 12); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of this.near.get((i + a) + ',' + (j + b)) || []) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + (q[3] === id ? .2 : pad + .6)) return false; if (this.hit(x, z)) return false; for (const m of this.marks) if (Math.hypot(m[0] - x, m[1] - z) < m[2]) return false; return this.w.bed(x, z) >= -.05 && !this.w.onBridge(x, z, 5) && !this.w.nearRail(x, z, 6); }
  /** Half width of tarmac on one side at a sample. */
  half(e, s, sd) { const p = profile(e.c, s[0], s[1]), h = e.w / 2; return p.half <= h ? h : Math.max(h, Math.min(p.half, this.free(s[0], s[1], -s[3] * sd, s[2] * sd, p.half + 1.5) - .9)); }
  /** Roadside trees, added to the map before the town is drawn. */
  plant() { const r = rng(77), D = this.w.d.chunks, C = this.w.C; for (const e of this.E) for (let i = 2; i < e.S.length - 2; i += 3) { const s = e.S[i], p = profile(e.c, s[0], s[1]); for (const sd of [-1, 1]) { const q = r(), t = r(), g = r(); if (e.up || q > p.tree) continue; const o = Math.max(p.half, e.w / 2) + .9 + g * .8, x = s[0] - s[3] * sd * o, z = s[1] + s[2] * sd * o; if (!this.open(x, z, e.id, 1) || this.hit(x - s[3] * sd * 1.2, z + s[2] * sd * 1.2)) continue; const c = D[Math.floor(x / C) + ',' + Math.floor(z / C)]; if (!c) continue; (c.t ??= []).push(Math.round(x * 10) & ~1, Math.round(z * 10), t < .3 && BIG[e.c] ? 1 : 0, 62 + Math.round(g * 40)); } } }
  /** Draw this chunk's roads. G holds the ground layers, B the building materials. */
  build(k, G, B, lod) {
    const w = this.w, put = !this.done.has(k); this.done.add(k); const wall = (...a) => { if (put) w.wall(...a); };
    const flat = (g, a, b, o0a, o1a, o0b, o1b, sc, c0 = W1, c1 = W1) => { const P = (s, o, c) => { const x = s[0] - s[3] * o, z = s[1] + s[2] * o; return g.v(x, 0, z, 0, 1, 0, x * sc, -z * sc, c); }; const i = P(a, o0a, c0), j = P(b, o0b, c0), m = P(b, o1b, c1), n = P(a, o1a, c1); if (o1a > o0a) g.i.push(i, n, m, i, m, j); else g.i.push(i, m, n, i, j, m); };
    for (const [e, i] of this.cells[k] || []) {
      if (e.up) continue; const a = e.S[i], b0 = e.S[i + 1], b = [b0[0], b0[1], a[2], a[3], b0[4]], p = profile(e.c, a[0], a[1]), r = rng(e.id * 613 + i * 17 + 3), len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-a[3], a[2]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, L = Math.min(a[4] < 0 ? 0 : a[4], e.L - a[4]); if (w.onBridge(mx, mz, 1) || p.k === 'path') continue;
      for (const sd of [-1, 1]) {
        const h0 = this.half(e, a, sd), h1 = this.half(e, e.S[i + 1], sd), at = (o, t = .5) => [a[0] + (b[0] - a[0]) * t - a[3] * sd * o, a[1] + (b[1] - a[1]) * t + a[2] * sd * o]; if (p.half) flat(G.road, a, b, 0, h0 * sd, 0, h1 * sd, .22);
        flat(G.edge, a, b, (h0 - 1.1) * sd, (h0 + .5) * sd, (h1 - 1.1) * sd, (h1 + .5) * sd, .3, [.02, .02, .02], W1);
        if (p.line && Math.min(h0, h1) > 4) flat(G.line, a, b, (h0 - .95) * sd, (h0 - .83) * sd, (h1 - .95) * sd, (h1 - .83) * sd, 1);
        const H = Math.max(h0, h1), er = rng(e.id * 97 + (sd > 0 ? 5 : 11)), eWall = er(), style = er(), eDrain = er(), run = Math.floor(a[4] / 21), rr = rng(e.id * 131 + run * 7 + (sd > 0 ? 1 : 2)), rq = rr();
        // side drain with stone lips, covered here and there
        if (p.drain && eDrain < p.drain && (sd > 0 || eDrain < .2) && L > 4 && this.open(...at(H + .45), e.id, .6)) { flat(G.drain, a, b, (H + .28) * sd, (H + .62) * sd, (H + .28) * sd, (H + .62) * sd, 1); if (lod === 0) { for (const o of [.22, .68]) { const [x, z] = at(H + o); B.conc.box(x, 0, z, len, .09, .12, CON, ang); } if (r() < .3) { const [x, z] = at(H + .45); B.conc.box(x, .06, z, 1.1, .08, .7, CON, ang); } } }
        // boundary walls with gates
        if (p.wall && eWall < p.wall && L > 7 && rq < .85) { const o = H + 1.5, [x, z] = at(o), q = [at(o, 0), at(o, 1)]; if (!this.shopAt(x, z) && !this.shopAt(...q[0]) && !this.shopAt(...q[1]) && this.open(x, z, e.id, 1.8) && this.open(...q[0], e.id, 1.8) && this.open(...q[1], e.id, 1.8)) { const gate = Math.floor(a[4] / 3) % 7 === Math.floor(style * 7), S = style < .4 ? [B.plain, rgb('#8d887e'), rgb('#77736a')] : style < .6 ? [B.plain, rgb('#d5d1c5'), rgb('#4f7d63')] : style < .82 ? [B.raw, rgb('#c5a896'), CON] : [B.plain, rgb('#a9bcc4'), rgb('#8d887e')], ht = 1.7 + style * .5; if (!gate) { S[0].box(x, 0, z, len + .06, ht, .2, S[1], ang, .45, false); B.plain.box(x, ht, z, len + .1, .1, .28, S[2], ang, .4, false); wall(...q[0], ...q[1], -50, ht); } else if (lod === 0) for (const g of q) { B.plain.box(g[0], 0, g[1], .38, ht + .35, .38, S[2], ang); B.plain.box(g[0], ht + .35, g[1], .5, .1, .5, S[1], ang); } } }
        // low stalls with tin roofs
        else if (p.stall && !(a[4] < 7 && this.deg[e.a] > 2) && !(e.L - b[4] < 7 && this.deg[e.b] > 2) && len > 1.6 && rq < p.stall) { const o = H + 2.6, [x, z] = at(o); if (this.open(x, z, e.id, 1.4) && this.open(...at(o + 1.2), e.id, 1.2) && this.open(...at(o - 1.1, 0), e.id, .3) && this.open(...at(o - 1.1, 1), e.id, .3)) this.stall(B, x, z, ang + (sd > 0 ? Math.PI : 0), len, r, rr, lod, put); }
      }
      if (p.k === 'open' || p.k === 'lane') continue;
      // dividers stop short of real junctions and have a gap now and then
      const s0 = a[4], j0 = this.deg[e.a] > 2 ? 9 : -1, j1 = this.deg[e.b] > 2 ? 9 : -1; if (s0 < j0 || e.L - b[4] < j1 || Math.abs((mx * .8 + mz * .6) % 74) < 7 || this.marks.some((m, q) => q >= w.d.landmarks.length && q < w.d.landmarks.length + w.d.chowks.length && Math.hypot(m[0] - mx, m[1] - mz) < m[2] + 3) || w.nearRail(mx, mz, 6) || w.onBridge(mx, mz, 7)) continue; // none on slip roads beside a bridge ramp
      wall(a[0], a[1], b[0], b[1], -50, .5); if (put) this.divs.push([mx, mz, a[2], a[3], e.id]);
      if (p.k === 'divider') { for (const q of [0, 1]) { const t = q * .5 + .25; B.plain.box(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, len / 2 + .02, .72, .34, (i + q) % 2 ? BLUE : WHT, ang, .6, false); } B.plain.box(mx, 0, mz, len + .02, .22, .56, CON, ang, .4, false);
        if (i % 4 === 1) { B.plain.box(mx, 0, mz, 1.1, .86, .8, BLUE, ang, .5, false); this.palm(B, mx, .86, mz, 2.2 + r() * 1.4, r, lod); } }
      else { for (const q of [0, 1, 2]) { const t = (q + .5) / 3; B.plain.box(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, len / 3 + .02, .24, .9, (i * 3 + q) % 2 ? YEL : BLK, ang, .5, false); } if (lod === 0) { for (const o of [-.38, .38]) { for (const h of [.5, .95]) B.flat.box(mx - a[3] * o, h, mz + a[2] * o, len + .02, .05, .04, WOOD, ang, .4, false); for (let q = 0; q < 8; q++) { const t = (q + .5) / 8; B.flat.box(a[0] + (b[0] - a[0]) * t - a[3] * o, .2, a[1] + (b[1] - a[1]) * t + a[2] * o, .045, .9, .045, WOOD, ang, .4, false); } } for (let q = 0; q < 12; q++) { const t = (q + r()) / 12, h = .55 + r() * .3, o = (r() - .5) * .16; B.flat.lathe(a[0] + (b[0] - a[0]) * t - a[3] * o, .15, a[1] + (b[1] - a[1]) * t + a[2] * o, [[.2, 0], [.3, h * .3], [.3, h * .6], [.2, h * .88], [0, h]], LEAF.map(v => v * (.3 + r() * .4)), 9); } } else B.flat.box(mx, .2, mz, len, .8, .5, LEAF, ang, .4, false); }
      if (i % 8 === 7) this.lamp(B, w.lampG, mx, mz, ang);
    }
  }
  /** Black street lamp with two curled arms. */
  lamp(B, lg, x, z, a) { B.flat.lathe(x, 0, z, [[.16, 0], [.16, .9], [.09, 1], [.06, 5.6], [.1, 5.65], [0, 5.9]], BLK, 8); const s = Math.sin(a), c = Math.cos(a); for (const d of [-1, 1]) { const P = (t, y) => [x + s * t * d, y, z + c * t * d]; let o = P(0, 5.2); for (let q = 1; q <= 6; q++) { const u = q / 6 * Math.PI, n = P(.62 - Math.cos(u) * .62, 5.2 + Math.sin(u) * .7); const m = [(o[0] + n[0]) / 2, (o[1] + n[1]) / 2, (o[2] + n[2]) / 2]; B.flat.box(m[0], m[1] - .03, m[2], .06, Math.abs(n[1] - o[1]) + .07, Math.hypot(n[0] - o[0], n[2] - o[2]) + .05, BLK, a, .4, false); o = n; } const [X, Y, Z] = P(1.24, 4.98); B.flat.lathe(X, Y, Z, [[.2, 0], [.14, .14], [.04, .25]], BLK, 8); lg?.lathe(X, Y - .12, Z, [[0, 0], [.12, .04], [.14, .12]], W1, 8); } }
  palm(B, x, y, z, h, r, lod) {
    B.flat.lathe(x, y, z, [[.13, 0], [.085, .3], [.07, h * .6], [.085, h - .12], [.05, h + .1]], rgb('#8b7a5f'), 7); const n = lod ? 7 : 13, N = lod ? 3 : 7, t = r() * 6;
    for (let i = 0; i < n; i++) { const a = t + i * 2.4, S = Math.sin(a), C = Math.cos(a), up = 1 - i / n, l = 1.35 + r() * .45, at = (u) => [x + S * l * u * (1 - up * .25), y + h + l * (u * (.15 + up * .85) - u * u * (.75 + (1 - up) * .35)), z + C * l * u * (1 - up * .25)];
      for (let q = 0; q < N; q++) { const u0 = q / N, u1 = (q + 1) / N, p0 = at(u0), p1 = at(u1), shade = .75 + up * .35 + r() * .2, c = LEAF.map(k => k * shade), w = Math.sin((u0 * .82 + .16) * Math.PI) * (lod ? .22 : .42);
        if (lod) { B.flat.quad([p0[0] + C * w, p0[1] - .05, p0[2] - S * w], [p0[0] - C * w, p0[1] - .05, p0[2] + S * w], [p1[0] - C * w * .8, p1[1] - .05, p1[2] + S * w * .8], [p1[0] + C * w * .8, p1[1] - .05, p1[2] - S * w * .8], [0, 0, 1, 1], c); continue; }
        B.flat.quad([p0[0] + C * .018, p0[1], p0[2] - S * .018], [p0[0] - C * .018, p0[1], p0[2] + S * .018], [p1[0] - C * .012, p1[1], p1[2] + S * .012], [p1[0] + C * .012, p1[1], p1[2] - S * .012], [0, 0, 1, 1], c);
        for (const e of [0, .5]) { const b0 = at(u0 + e / N), b1 = at(u0 + (e + .3) / N), tip = at(Math.min(1.06, u0 + (e + .9) / N)); for (const s of [-1, 1]) { const T = [tip[0] + C * w * s, tip[1] - w * .3, tip[2] - S * w * s]; s > 0 ? B.flat.quad(b0, b1, T, T, [0, 0, 1, 1], c) : B.flat.quad(b1, b0, T, T, [0, 0, 1, 1], c); } } } } }
  /** One bay of a low roadside stall. Local +z faces the road after rotation. */
  stall(B, x, z, a, len, r, rr, lod, put) {
    const s = Math.sin(a), c = Math.cos(a), P = (X, Y, Z) => [x + X * c + Z * s, Y, z - X * s + Z * c], w = len / 2 + .02, h = 2.25 + rr() * .35, wallC = pick(rr, ['#b9a98c', '#9db1b5', '#b98f73', '#a7a294', '#c2ad6e', '#8f9f8a'].map(rgb)), roof = pick(rr, ['#a08d7d', '#8d9599', '#a7765c'].map(rgb)), D = 1.25, shop = this.w.shopA, open = r() < .5, cell = shop.cell(open ? pick(r, ['kirana', 'general', 'shutter2', 'shutter']) || shop.cell('shutter') : pick(r, ['shutter', 'shutter2', 'shutter3', 'doors']));
    B.plain.quad(P(w, 0, -D), P(-w, 0, -D), P(-w, h, -D), P(w, h, -D), [0, 0, 1, .8], wallC); B.plain.quad(P(-w, 0, -D), P(-w, 0, D), P(-w, h, D), P(-w, h, -D), [0, 0, .9, .8], wallC); B.plain.quad(P(w, 0, D), P(w, 0, -D), P(w, h, -D), P(w, h, D), [0, 0, .9, .8], wallC);
    B.shop.quad(P(-w + .1, .15, D - .1), P(w - .1, .15, D - .1), P(w - .1, h - .15, D - .1), P(-w + .1, h - .15, D - .1), cell, W1, .85); B.plain.quad(P(-w, 0, D), P(w, 0, D), P(w, .18, D), P(-w, .18, D), [0, 0, 1, .1], CON); B.plain.quad(P(-w, h - .2, D), P(w, h - .2, D), P(w, h, D), P(-w, h, D), [0, 0, 1, .1], wallC);
    const f = D + 1.15, y0 = h - .22, y1 = h + .45; B.tin.quad(P(-w - .05, y0, f), P(w + .05, y0, f), P(w + .05, y1, -D - .2), P(-w - .05, y1, -D - .2), [0, 0, len * .4, 1.5], roof); if (lod === 0) { B.flat.box(...P(-w + .06, 0, f - .1), .07, y0 + .03, .07, WOOD, a); if (r() < .45) { const S = pick(r, this.w.signA.gen); B['sign' + S.t].quad(P(-w + .15, y0 - .05, f + .02), P(w - .15, y0 - .05, f + .02), P(w - .15, y0 + .5, f + .02), P(-w + .15, y0 + .5, f + .02), S.uv, W1); } if (open) B.plain.box(...P(0, 0, D + .35), len * .7, .75, .5, pick(r, ['#7d5a3a', '#5f7f8c', '#8f3b2e'].map(rgb)), a); }
    if (put) this.w.boxWall(x, z, len, 2 * D, a, -50, 3);
  }
}
