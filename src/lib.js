import * as T from 'three';
import { packed } from './lean.js';
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const _c = new T.Color(), cc = new Map();
/** sRGB hex -> linear rgb triple, cached. */
export const rgb = (h) => { let v = cc.get(h); if (!v) { _c.set(h); v = [_c.r, _c.g, _c.b]; cc.set(h, v); } return v; };
/** Growable mesh buffer. Quads are given bottom-left, bottom-right, top-right, top-left as seen from outside. */
/** Hand a finished buffer's memory back at once. Left to the browser, it can stay in use for as long as the game runs. */
export const release = (a) => { try { a?.buffer?.transfer?.(0); } catch { } };
/** A growing list of numbers whose memory can be handed back. */
class Run {
  constructor(A) { this.a = new A(0); this.length = 0; }
  push(...v) { const n = this.length + v.length; if (n > this.a.length) { const o = this.a, A = o.constructor, z = Math.max(n, o.length * 2, 96); if (o.buffer.transfer) this.a = new A(o.buffer.transfer(z * A.BYTES_PER_ELEMENT)); else (this.a = new A(z)).set(o); } for (let i = 0, k = this.length; i < v.length; i++) this.a[k + i] = v[i]; this.length = n; }
  get list() { return this.a.slice(0, this.length); }
}
export class Geo {
  constructor() { this.p = new Run(Float32Array); this.n = new Run(Float32Array); this.u = new Run(Float32Array); this.c = new Run(Float32Array); this.i = new Run(Uint32Array); }
  free() { for (const k of ['p', 'n', 'u', 'c', 'i']) { release(this[k].a); this[k] = null; } }
  get size() { return this.i?.length || 0; }
  v(x, y, z, nx, ny, nz, u, v, c, k = 1) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(c[0] * k, c[1] * k, c[2] * k); return this.p.length / 3 - 1; }
  quad(a, b, c, d, uv, col, ao = 1) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const i = this.v(...a, nx, ny, nz, uv[0], uv[1], col, ao); this.v(...b, nx, ny, nz, uv[2], uv[1], col, ao); this.v(...c, nx, ny, nz, uv[2], uv[3], col); this.v(...d, nx, ny, nz, uv[0], uv[3], col);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  /** Box centred at x,z with base y; rotated by angle a about its centre. */
  box(x, y, z, w, h, d, col, a = 0, uvs = .4, skipBottom = true) {
    const s = Math.sin(a), c = Math.cos(a), P = (X, Y, Z) => [x + X * c + Z * s, y + Y, z - X * s + Z * c], W = w / 2, D = d / 2;
    const f = [[[-W, 0, D], [W, 0, D], w], [[W, 0, D], [W, 0, -D], d], [[W, 0, -D], [-W, 0, -D], w], [[-W, 0, -D], [-W, 0, D], d]];
    for (const [q, r, l] of f) this.quad(P(q[0], 0, q[2]), P(r[0], 0, r[2]), P(r[0], h, r[2]), P(q[0], h, q[2]), [0, 0, l * uvs, h * uvs], col, .88);
    this.quad(P(-W, h, D), P(W, h, D), P(W, h, -D), P(-W, h, -D), [0, 0, w * uvs, d * uvs], col);
    if (!skipBottom) this.quad(P(-W, 0, -D), P(W, 0, -D), P(W, 0, D), P(-W, 0, D), [0, 0, w * uvs, d * uvs], col);
  }
  /** Surface of revolution from [radius, y] points. */
  lathe(x, y, z, pts, col, seg = 14, uvs = .4) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [r0, y0] = pts[k], [r1, y1] = pts[k + 1], dy = y1 - y0, dr = r1 - r0, L = Math.hypot(dy, dr) || 1, ny = -dr / L, nr = dy / L, b = this.p.length / 3;
      for (let j = 0; j <= seg; j++) { const t = j / seg * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); this.v(x + s * r0, y + y0, z + c * r0, s * nr, ny, c * nr, t * uvs * 2, y0 * uvs, col); this.v(x + s * r1, y + y1, z + c * r1, s * nr, ny, c * nr, t * uvs * 2, y1 * uvs, col); }
      for (let j = 0; j < seg; j++) { const q = b + j * 2; this.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
    }
  }
  cyl(x, y, z, r, h, col, seg = 10, r2 = r) { this.lathe(x, y, z, [[r, 0], [r2, h], [0, h]], col, seg); }
  /** Flat polygon (outer ring + holes, flat decimetre arrays). */
  poly(rings, y, uvs, col) {
    const R = rings.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i] / 10, r[i + 1] / 10)); return o; });
    if (R[0].length < 3) return; const f = T.ShapeUtils.triangulateShape(R[0], R.slice(1)), all = R.flat(), b = this.p.length / 3;
    for (const q of all) this.v(q.x, y, q.y, 0, 1, 0, q.x * uvs, q.y * uvs, col);
    for (const [a, c, d] of f) { const A = all[a], B = all[c], D = all[d], w = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x); w > 0 ? this.i.push(b + a, b + d, b + c) : this.i.push(b + a, b + c, b + d); }
  }
  mesh(mat, o = {}) {
    if (!this.i.length) return null; const g = mat ? packed(this) : new T.BufferGeometry();
    if (!mat) { g.setAttribute('position', new T.Float32BufferAttribute(this.p.list, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n.list, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u.list, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c.list, 3)); g.setIndex(Array.from(this.i.list)); }
    const m = new T.Mesh(g, mat); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; m.renderOrder = o.order ?? 0; m.matrixAutoUpdate = false; return m;
  }
}
/** Nearest point on segment; returns [x, z, t]. */
export const segNear = (x, z, a, b, c, d) => { const dx = c - a, dz = d - b, l = dx * dx + dz * dz || 1, t = clamp(((x - a) * dx + (z - b) * dz) / l, 0, 1); return [a + dx * t, b + dz * t, t]; };
