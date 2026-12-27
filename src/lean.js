import * as T from 'three';
import { release } from './lib.js';
/** Keeps memory down: once the graphics card has a copy, the page's own copy is thrown away. */
export const SHEET = { k: 1 }; // scale of the painted sign sheets, set from the graphics level
const drop = function () { const a = this.array; this.array = new a.constructor(0); release(a); };
const inter = (a, n) => { const b = new T.InterleavedBuffer(a, n); b.onUpload(drop); return b; };
/** One geometry per part, all cut from the same four buffers. Browsers set aside a big slice of memory for every buffer, however small, so a block of town shares them.
 *  Steps through the parts so it can be spread over frames. They cannot be read back after they are first drawn. */
export function* bundle(parts) {
  let nv = 0, ni = 0; for (const G of parts) { nv += G.p.length / 3; ni += G.i.length; } const P = new Float32Array(nv * 5), N = new Int8Array(nv * 4), C = new Uint16Array(nv * 4), I = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni), out = [], v3 = new T.Vector3(), box = new T.Box3(); let v0 = 0, i0 = 0, work = 0;
  const pu = inter(P, 5), nb = inter(N, 4), cb = inter(C, 4), A = { position: new T.InterleavedBufferAttribute(pu, 3, 0), uv: new T.InterleavedBufferAttribute(pu, 2, 3), normal: new T.InterleavedBufferAttribute(nb, 3, 0, true), color: new T.InterleavedBufferAttribute(cb, 3, 0, true) }, ix = new T.BufferAttribute(I, 1).onUpload(drop);
  for (const G of parts) { const p = G.p.a, n = G.n.a, u = G.u.a, c = G.c.a, i = G.i.a, k = G.p.length / 3, m = G.i.length; box.makeEmpty();
    for (let j = 0; j < k; j++) { const o = v0 + j, a = j * 3, q = o * 5, w = o * 4; P[q] = p[a]; P[q + 1] = p[a + 1]; P[q + 2] = p[a + 2]; P[q + 3] = u[j * 2]; P[q + 4] = u[j * 2 + 1]; for (let e = 0; e < 3; e++) { N[w + e] = n[a + e] * 127; C[w + e] = Math.min(1, c[a + e]) * 65535; } box.expandByPoint(v3.set(p[a], p[a + 1], p[a + 2])); }
    for (let j = 0; j < m; j++) I[i0 + j] = i[j] + v0; const g = new T.BufferGeometry(); for (const n in A) g.setAttribute(n, A[n]); g.setIndex(ix); g.setDrawRange(i0, m); g.boundingSphere = box.getBoundingSphere(new T.Sphere()); out.push(g); v0 += k; i0 += m; if ((work += k) > 4000) { work = 0; yield; } }
  return out;
}
export const packed = (G) => { const it = bundle([G]); for (;;) { const s = it.next(); if (s.done) return s.value[0]; } };
/** New meshes are drawn once wherever the camera looks, a few each frame, so that their page copies can go. All at once would make the graphics card set aside far more than it needs. */
const waiting = [], after = T.Object3D.prototype.onAfterRender;
export const once = (m) => waiting.push(m);
export function sendSome(n = 10) { for (; n > 0 && waiting.length; n--) { const m = waiting.pop(); if (!m.parent?.parent) continue; m.frustumCulled = false; m.onAfterRender = () => { m.frustumCulled = true; m.onAfterRender = after; }; } }
const done = new WeakSet();
const texturesOf = (root, extra) => { const S = new Set(extra); root.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) S.add(m[k]); for (const k in m.uniforms || {}) if (m.uniforms[k].value?.isTexture) S.add(m.uniforms[k].value); } }); return S; };
const KIND = { bc1: T.RGB_S3TC_DXT1_Format, bc3: T.RGBA_S3TC_DXT5_Format, bc5: T.RED_GREEN_RGTC2_Format };
/** Pack every sizeable picture into a form the graphics card reads directly, at an eighth to a quarter of the size. Must run before anything is drawn. Devices without support (most phones) keep the plain pictures. */
export async function squash(r, root, tick = () => { }) {
  const x = r.extensions; if (!x.has('WEBGL_compressed_texture_s3tc') || !x.has('WEBGL_compressed_texture_s3tc_srgb')) return; const bumps = x.has('EXT_texture_compression_rgtc'), S = texturesOf(root), N = new Set();
  root.traverse(o => { for (const m of [].concat(o.material || [])) if (m.normalMap) N.add(m.normalMap); });
  const plain = (t) => !t.isDataTexture && !t.isRenderTargetTexture && !t.isDepthTexture && !t.isCompressedTexture; for (let n = 0; n < 200 && [...S].some(t => plain(t) && !t.image); n++) await new Promise(q => setTimeout(q, 25));
  const jobs = [...S].filter(t => plain(t) && t.image && Math.max(t.image.width, t.image.height) >= 384 && (bumps || !N.has(t))), left = new Map(); for (const t of jobs) left.set(t.image, (left.get(t.image) || 0) + 1);
  const total = jobs.length, free = (i) => { left.set(i, left.get(i) - 1); if (left.get(i)) return; if (i instanceof HTMLCanvasElement) i.width = i.height = 0; else i.close?.(); };
  const run = async () => { let W; try { W = new Worker(new URL('./squash.js', import.meta.url), { type: 'module' }); for (let t; (t = jobs.pop());) {
    const i = t.image, w = Math.ceil(i.width / 4) * 4, h = Math.ceil(i.height / 4) * 4, pic = await createImageBitmap(i, { colorSpaceConversion: 'none' });
    const R = await new Promise((ok, no) => { W.onmessage = e => ok(e.data); W.onerror = no; W.postMessage({ pic, w, h, flip: t.flipY, normal: N.has(t), light: t.colorSpace === T.SRGBColorSpace, mips: t.generateMipmaps }, [pic]); });
    t.dispose(); t.source = new T.TextureSource({ width: w, height: h }); t.mipmaps = R.L; t.format = KIND[R.kind]; t.isCompressedTexture = true; t.flipY = t.generateMipmaps = false; t.needsUpdate = true; t.onUpdate = () => { for (const l of t.mipmaps) release(l.data); t.mipmaps = []; t.onUpdate = null; }; free(i); tick(1 - jobs.length / total); } } catch (e) { console.warn('Pictures stay unpacked', e?.message); } W?.terminate(); };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) >> 1)) }, run));
}
/** Send every texture under these objects to the graphics card and free the painted canvases and decoded pictures. */
export function freeTextures(r, root, extra = []) {
  const S = texturesOf(root, extra);
  for (const t of S) if (t.isCompressedTexture && t.mipmaps.length) r.initTexture(t);
  for (const t of S) { const i = t.image; if (!i || done.has(t) || t.isRenderTargetTexture || t.isDepthTexture) continue; const cv = i instanceof HTMLCanvasElement, bm = typeof ImageBitmap !== 'undefined' && i instanceof ImageBitmap, hdr = t.isDataTexture && i.data?.length > 1e5; if (!cv && !bm && !hdr) continue; r.initTexture(t); done.add(t); }
  for (const t of S) { const i = t.image; if (!done.has(t) || !i) continue; if (i instanceof HTMLCanvasElement) i.width = i.height = 0; else if (typeof ImageBitmap !== 'undefined' && i instanceof ImageBitmap) i.close(); else if (i.data) { release(i.data); i.data = null; } }
}
/** The same model at several levels of detail in one geometry. Corners closer together than a level's cell (in model units) are joined, so the shape moves by less than that.
 *  Returns the geometry and each level's [start, count] in the index. */
export function levels(geo, cells) {
  const g = geo.index ? geo.toNonIndexed() : geo, names = Object.keys(g.attributes), A = names.map(n => g.attributes[n]), p = g.attributes.position.array, nr = g.attributes.normal.array, uv = g.attributes.uv?.array, co = g.attributes.color?.array, n = p.length / 3, out = A.map(() => []), I = [], R = []; let count = 0;
  for (const cell of cells) {
    const start = I.length, ids = new Map(), sum = [], at = new Uint32Array(n), seen = new Map(), tris = new Set(), fine = cell < .004;
    for (let i = 0; i < n; i++) { const k = (Math.round(p[i * 3] / cell) + 65536) * 17179869184 + (Math.round(p[i * 3 + 1] / cell) + 65536) * 131072 + Math.round(p[i * 3 + 2] / cell) + 65536; let v = ids.get(k); if (v === undefined) { v = ids.size; ids.set(k, v); sum.push(0, 0, 0, 0); } at[i] = v; const s = v * 4; sum[s] += p[i * 3]; sum[s + 1] += p[i * 3 + 1]; sum[s + 2] += p[i * 3 + 2]; sum[s + 3]++; }
    const N = ids.size, q = fine ? 24 : 2, vert = (i) => { const c = at[i], x = uv ? Math.round(uv[i * 2] * 255) * 256 + Math.round(uv[i * 2 + 1] * 255) : co ? Math.round(co[i * 3] * 31) * 1024 + Math.round(co[i * 3 + 1] * 31) * 32 + Math.round(co[i * 3 + 2] * 31) : 0, m = Math.round(nr[i * 3] * q + q) * 2401 + Math.round(nr[i * 3 + 1] * q + q) * 49 + Math.round(nr[i * 3 + 2] * q + q), k = (c * 131072 + m) * 65536 + (x & 65535); let v = seen.get(k); if (v === undefined) { v = count++; seen.set(k, v); A.forEach((a, j) => { const z = a.itemSize; for (let e = 0; e < z; e++) out[j].push(names[j] === 'position' && !fine ? sum[c * 4 + e] / sum[c * 4 + 3] : a.array[i * z + e]); }); } return v; };
    for (let i = 0; i + 2 < n; i += 3) { const a = at[i], b = at[i + 1], c = at[i + 2]; if (a === b || b === c || a === c) continue; if (!fine) { const [x, y, z] = [a, b, c].sort((s, t) => s - t), k = (x * N + y) * N + z; if (tris.has(k)) continue; tris.add(k); } I.push(vert(i), vert(i + 1), vert(i + 2)); }
    R.push([start, I.length - start]);
  }
  const o = new T.BufferGeometry(); names.forEach((m, j) => o.setAttribute(m, new T.Float32BufferAttribute(out[j], A[j].itemSize).onUpload(drop))); o.setIndex(I); o.index.onUpload(drop); o.computeBoundingSphere(); return [o, R];
}
/** A geometry that draws one level, and casts its shadow with a lighter one. */
export function level(g, [s, c]) { const o = new T.BufferGeometry(); for (const n in g.attributes) o.setAttribute(n, g.attributes[n]); o.setIndex(g.index); o.setDrawRange(s, c); o.boundingSphere = g.boundingSphere; return o; }
export const lightShadow = (m, [s, c], [s1, c1]) => { m.onBeforeShadow = () => m.geometry.setDrawRange(s1, c1); m.onAfterShadow = () => m.geometry.setDrawRange(s, c); };
