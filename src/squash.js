// Worker: packs pictures into the 4x4 blocks that graphics cards read directly (BC1 colour, BC3 colour + alpha, BC5 surface bumps), with every smaller size too.
const V = new Float32Array(48);
function colour(D, w, h, bx, by, O, o) {
  let r0 = 255, g0 = 255, b0 = 255, r1 = 0, g1 = 0, b1 = 0, mr = 0, mg = 0, mb = 0;
  for (let y = 0, k = 0; y < 4; y++) for (let x = 0; x < 4; x++, k += 3) { const i = (Math.min(h - 1, by + y) * w + Math.min(w - 1, bx + x)) * 4, r = V[k] = D[i], g = V[k + 1] = D[i + 1], b = V[k + 2] = D[i + 2]; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; mr += r; mg += g; mb += b; }
  mr /= 16; mg /= 16; mb /= 16; let rg = 0, gb = 0, rb = 0; for (let k = 0; k < 48; k += 3) { const r = V[k] - mr, g = V[k + 1] - mg, b = V[k + 2] - mb; rg += r * g; gb += g * b; rb += r * b; }
  // the line through the block's colours; its ends are the two stored colours
  let ax = r1 - r0, ay = g1 - g0, az = b1 - b0; if (ay >= ax && ay >= az) { if (rg < 0) ax = -ax; if (gb < 0) az = -az; } else if (ax >= az) { if (rg < 0) ay = -ay; if (rb < 0) az = -az; } else { if (rb < 0) ax = -ax; if (gb < 0) ay = -ay; }
  let lo = 1e9, hi = -1e9, li = 0, hh = 0; for (let k = 0; k < 48; k += 3) { const p = V[k] * ax + V[k + 1] * ay + V[k + 2] * az; if (p < lo) { lo = p; li = k; } if (p > hi) { hi = p; hh = k; } }
  const q = (k) => (Math.round(V[k] * 31 / 255) << 11) | (Math.round(V[k + 1] * 63 / 255) << 5) | Math.round(V[k + 2] * 31 / 255); let c0 = q(hh), c1 = q(li), t = 0;
  if (c0 !== c1) { const un = (c) => [(c >> 11) * 255 / 31, (c >> 5 & 63) * 255 / 63, (c & 31) * 255 / 31]; if (c0 < c1) { const s = c0; c0 = c1; c1 = s; } const A = un(c0), B = un(c1), x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], l = 3 / (x * x + y * y + z * z); for (let i = 0, k = 0; i < 16; i++, k += 3) { const p = Math.round(((V[k] - A[0]) * x + (V[k + 1] - A[1]) * y + (V[k + 2] - A[2]) * z) * l); t |= (p <= 0 ? 0 : p === 1 ? 2 : p === 2 ? 3 : 1) << i * 2; } }
  O[o] = c0; O[o + 1] = c0 >> 8; O[o + 2] = c1; O[o + 3] = c1 >> 8; O[o + 4] = t; O[o + 5] = t >> 8; O[o + 6] = t >> 16; O[o + 7] = t >> 24;
}
function single(D, w, h, bx, by, ch, O, o) {
  let lo = 255, hi = 0; for (let y = 0, k = 0; y < 4; y++) for (let x = 0; x < 4; x++, k++) { const v = V[k] = D[(Math.min(h - 1, by + y) * w + Math.min(w - 1, bx + x)) * 4 + ch]; if (v < lo) lo = v; if (v > hi) hi = v; }
  O[o] = hi; O[o + 1] = lo; O.fill(0, o + 2, o + 8); if (hi === lo) return; const s = 7 / (hi - lo);
  for (let i = 0; i < 16; i++) { const p = Math.round((hi - V[i]) * s), c = p === 0 ? 0 : p === 7 ? 1 : p + 1, b = i * 3, a = o + 2 + (b >> 3), v = c << (b & 7); O[a] |= v; if (v > 255) O[a + 1] |= v >> 8; }
}
function pack(D, w, h, kind) {
  const bw = Math.max(1, w + 3 >> 2), bh = Math.max(1, h + 3 >> 2), z = kind === 'bc1' ? 8 : 16, O = new Uint8Array(bw * bh * z); let o = 0;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++, o += z) { if (kind === 'bc1') colour(D, w, h, x * 4, y * 4, O, o); else if (kind === 'bc3') { single(D, w, h, x * 4, y * 4, 3, O, o); colour(D, w, h, x * 4, y * 4, O, o + 8); } else { single(D, w, h, x * 4, y * 4, 0, O, o); single(D, w, h, x * 4, y * 4, 1, O, o + 8); } }
  return O;
}
/** Half size. Colours are averaged as light, not as stored numbers, so that small text does not darken. */
function half(D, w, h, light) {
  const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), O = new Uint8ClampedArray(W * H * 4);
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x * 2, Y = y * 2, X1 = Math.min(w - 1, X + 1), Y1 = Math.min(h - 1, Y + 1), a = (Y * w + X) * 4, b = (Y * w + X1) * 4, c = (Y1 * w + X) * 4, d = (Y1 * w + X1) * 4; for (let e = 0; e < 4; e++, o++) { const p = D[a + e], q = D[b + e], r = D[c + e], s = D[d + e]; O[o] = light && e < 3 ? Math.sqrt((p * p + q * q + r * r + s * s) / 4) : (p + q + r + s) / 4; } }
  return [O, W, H];
}
const free = (a) => a.buffer.transfer?.(0), c = new OffscreenCanvas(4, 4), g = c.getContext('2d', { willReadFrequently: true });
onmessage = ({ data: { pic, w, h, flip, normal, light, mips } }) => {
  c.width = w; c.height = h; g.drawImage(pic, 0, 0, w, h); pic.close(); let D = g.getImageData(0, 0, w, h).data; c.width = c.height = 4; if (flip) { const n = w * 4, t = new Uint8ClampedArray(n); for (let y = 0; y < h >> 1; y++) { const a = y * n, b = (h - 1 - y) * n; t.set(D.subarray(a, a + n)); D.copyWithin(a, b, b + n); D.set(t, b); } }
  let kind = normal ? 'bc5' : 'bc1'; if (!normal) for (let i = 3; i < D.length; i += 4) if (D[i] < 250) { kind = 'bc3'; break; }
  const L = []; for (;;) { L.push({ data: pack(D, w, h, kind), width: w, height: h }); if (!mips || (w === 1 && h === 1)) break; const o = D; [D, w, h] = half(D, w, h, light); free(o); }
  free(D); postMessage({ kind, L }, L.map(l => l.data.buffer));
};
