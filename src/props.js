import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Geo, rng, pick, rgb } from './lib.js';
import { fromGeo } from './assets.js';
const W1 = [1, 1, 1], WD = rgb('#7b5a38'), ST = rgb('#b9bfc4'), DK = rgb('#2a2725'), YL = rgb('#e0b01f'), RD = rgb('#b3261e'), OR = rgb('#e2701f'), TIN = rgb('#8b9296'), GR = rgb('#4f7a33'), CR = rgb('#e6dcc4');
const heap = (G, x, y, z, R, h, col, n, r, s = .06) => { for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.4, d = R * Math.sqrt(1 - t); G.lathe(x + Math.sin(a) * d, y + h * t, z + Math.cos(a) * d, [[0, 0], [s, s * .5], [s, s * 1.2], [0, s * 1.9]], col.map(v => v * (.8 + r() * .4)), 5); } };
/** Market furniture; +z faces the customer. White parts take the instance colour. */
export function marketProps(A) {
  const r = rng(31), done = (n, fixed, tinted) => { A.prop[n] = mergeGeometries([fromGeo(fixed), ...(tinted ? [fromGeo(tinted, 1)] : [])]); };
  { // food counter: tin awning, stove, steel pots, water cans, bench
    const G = new Geo(), T = new Geo(); for (const [x, z, h] of [[-1.5, -1, 2.6], [1.5, -1, 2.6], [-1.5, 1.1, 2.15], [1.5, 1.1, 2.15]]) G.box(x, 0, z, .07, h, .07, WD); G.quad([-1.75, 2.1, 1.4], [1.75, 2.1, 1.4], [1.75, 2.7, -1.2], [-1.75, 2.7, -1.2], [0, 0, 1, 1], TIN); T.quad([-1.75, 1.72, 1.42], [1.75, 1.72, 1.42], [1.75, 2.1, 1.4], [-1.75, 2.1, 1.4], [0, 0, 1, 1], W1);
    G.box(0, 0, .35, 2.7, .82, .62, rgb('#8d8478')); G.box(0, .82, .35, 2.85, .06, .74, rgb('#6f685e')); T.box(0, .15, .67, 2.5, .5, .02, W1); for (const [x, R, h] of [[-1.05, .25, .3], [-.42, .3, .2], [.2, .2, .36], [.72, .24, .26], [1.15, .16, .3]]) { G.lathe(x, .88, .35, [[R * .7, 0], [R, h * .35], [R, h], [R * 1.1, h + .02], [R * .9, h * .9], [0, h * .82]], ST, 12); } heap(G, -.42, 1.04, .35, .2, .1, rgb('#c98a35'), 14, r, .055);
    G.lathe(.2, 1.24, .35, [[.2, 0], [.12, .08], [.03, .1], [.03, .14], [0, .15]], ST, 10); for (const x of [-1.5, -1.12]) { G.box(x, 0, -.55, .28, .42, .2, YL); G.box(x, .42, -.55, .1, .07, .1, DK); } G.box(.9, 0, -.7, .9, 1.5, .4, rgb('#5d6f78')); for (let i = 0; i < 3; i++) G.box(.9, .45 + i * .42, -.48, .82, .03, .06, ST);
    G.box(0, .42, 1.75, 2.2, .05, .28, WD); for (const x of [-.95, .95]) G.box(x, 0, 1.75, .06, .42, .24, WD); done('food', G, T);
  }
  { // vegetables sold from sacking on the ground
    const G = new Geo(), T = new Geo(); T.box(0, .01, 0, 2.5, .02, 1.6, W1); const cols = ['#c8342a', '#4f7f34', '#d9c9a0', '#6d3f77', '#d9782a', '#7ea03e', '#e2dccb', '#a9452f'].map(rgb); for (let i = 0; i < 8; i++) { const x = -.9 + (i % 4) * .6, z = i < 4 ? .38 : -.28; G.lathe(x, .02, z, [[.2, 0], [.27, .1], [.25, .1], [0, .06]], rgb('#a98a55'), 10); heap(G, x, .1, z, .2, .13, cols[i], 16, r, .052); } G.box(-1.5, 0, -.5, .5, .38, .4, rgb('#9c2f27')); G.box(1.5, 0, -.4, .45, .55, .35, rgb('#b99f6d')); G.box(.05, .02, -.75, .5, .16, .4, rgb('#8a6238')); done('veg', G, T);
  }
  { // big umbrella over a small table
    const G = new Geo(), T = new Geo(); G.cyl(0, 0, 0, .03, 2.35, ST, 6); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, P = (t, R, y) => [Math.sin(t) * R, y, Math.cos(t) * R]; (i % 2 ? G : T).quad(P(a, 1.35, 1.95), P(b, 1.35, 1.95), P(b, .02, 2.45), P(a, .02, 2.45), [0, 0, 1, 1], i % 2 ? CR : W1); (i % 2 ? G : T).quad(P(a, 1.36, 1.78), P(b, 1.36, 1.78), P(b, 1.35, 1.95), P(a, 1.35, 1.95), [0, 0, 1, 1], i % 2 ? CR : W1); } G.box(0, .68, .15, 1.5, .05, .8, WD); for (const x of [-.7, .7]) for (const z of [-.2, .5]) G.box(x, 0, z, .05, .68, .05, WD); const c = ['#e2701f', '#d8b13a', '#b8332a', '#6f9440'].map(rgb); for (let i = 0; i < 4; i++) heap(G, -.52 + i * .35, .73, .15, .15, .16, c[i], 14, r, .05); done('brolly', G, T);
  }
  { // diesel generator on skids
    const G = new Geo(), T = new Geo(); T.box(0, .18, 0, 1.7, .95, .85, W1); G.box(0, 0, 0, 1.9, .18, .9, DK); for (let i = 0; i < 6; i++) G.box(-.5 + i * .2, .4, .43, .1, .5, .02, DK); G.box(.55, 1.13, 0, .1, .5, .1, rgb('#6b4a38')); G.box(-.55, 1.13, 0, .5, .16, .5, rgb('#5c6064')); done('genset', G, T);
  }
  { // sacks and crates outside a wholesaler
    const G = new Geo(); for (let i = 0; i < 9; i++) { const x = (i % 5 - 2) * .54, y = 0, Z = i < 5 ? -.3 : .24; G.lathe(x, y, Z, [[.2, 0], [.27, .12], [.28, .36], [.22, .56], [.07, .62], [.11, .7], [0, .71]], rgb(i % 3 ? '#c4ac7c' : '#d8d3c4'), 9); } for (let i = 0; i < 3; i++) G.box(1.7, i * .3, .05 * i, .5, .28, .36, i % 2 ? RD : rgb('#2f6f9f')); done('sacks', G);
  }
  { // pole flags and a festival arch bunting strip (6 m long)
    const G = new Geo(), T = new Geo(); G.cyl(0, 0, 0, .025, 3.4, WD, 5); T.quad([0, 2.75, 0], [.95, 3.05, .1], [.95, 3.07, .1], [0, 3.38, 0], [0, 0, 1, 1], W1); done('flag', G, T);
    const B = new Geo(), C = [OR, YL, GR, RD, CR, rgb('#2f6f9f')], sag = (t) => 5.4 - 1.1 * 4 * t * (1 - t); for (let i = 0; i < 26; i++) { const t = i / 26, u = (i + 1) / 26, x = (t - .5) * 12, X = (u - .5) * 12; B.quad([x, sag(t) - .015, 0], [X, sag(u) - .015, 0], [X, sag(u), 0], [x, sag(t), 0], [0, 0, 1, 1], DK); B.quad([x + .06, sag(t), 0], [x + .23, sag(t) - .3, .02], [x + .23, sag(t) - .3, .02], [x + .4, sag(u), 0], [0, 0, 1, 1], C[i % 6]); } done('bunting', B);
  }
  { // flat, faded litter: paper, wrappers, leaf plates
    const G = new Geo(), q = ['#a8a294', '#8f887a', '#7d4a42', '#5d6f84', '#a08c55', '#6d675c', '#b4aea0', '#5f7258'].map(rgb); for (let i = 0; i < 34; i++) { const a = i * 2.4 + r(), R = .1 + Math.sqrt(i) * .3, s = .03 + r() * .06; G.box(Math.sin(a) * R, .003, Math.cos(a) * R, s * 1.7, .006 + r() * .012, s, q[i % 8], a * 3); } done('litter', G);
  }
  { // a tied bundle of papers
    const G = new Geo(); for (let i = 0; i < 7; i++) G.box((i % 3 - 1) * .015, i * .025, 0, .34, .022, .46, i % 2 ? rgb('#f4f0e2') : rgb('#dcd5c0'), i * .05); G.box(0, 0, 0, .36, .185, .05, RD); G.box(0, 0, 0, .05, .185, .48, RD); done('papers', G);
  }
}
