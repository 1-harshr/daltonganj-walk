import * as T from 'three';
import { clamp, lerp } from './lib.js';
const H = 1.68, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// bone: parent, position in the 1-unit-tall model
const B = { hips: [null, 0, .5], spine: ['hips', 0, .54], head: ['spine', 0, .83] };
for (const [k, s] of [['L', 1], ['R', -1]]) Object.assign(B, { ['arm' + k]: ['spine', .15 * s, .775], ['fore' + k]: ['arm' + k, .16 * s, .59], ['leg' + k]: ['hips', .055 * s, .49], ['shin' + k]: ['leg' + k, .055 * s, .265] });
const N = Object.keys(B), ID = Object.fromEntries(N.map((n, i) => [n, i]));
/** The player: the town's walking model given a skeleton and posed by code. Faces +z. */
export class Rig {
  constructor(src, scene, shirt) {
    const g = src.geo.clone(), p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), q = Math.abs(x), s = x >= 0 ? 'L' : 'R', w = {}, add = (k, v) => { if (v > .001) w[k] = (w[k] || 0) + v; }; const arm = y > .34 && y < .81 ? ss(.125, .15, q) : 0;
      if (arm) { const f = 1 - ss(.565, .615, y); add('arm' + s, arm * (1 - f)); add('fore' + s, arm * f); if (q > .13) p.setX(i, Math.sign(x) * (.13 + (q - .13) * .55)); }
      const r = 1 - arm, leg = 1 - ss(.455, .515, y), kn = 1 - ss(.24, .29, y), hd = ss(.81, .85, y), sp = ss(.5, .57, y); add('leg' + s, r * leg * (1 - kn)); add('shin' + s, r * leg * kn); add('head', r * (1 - leg) * hd); add('spine', r * (1 - leg) * (1 - hd) * sp); add('hips', r * (1 - leg) * (1 - hd) * (1 - sp));
      const e = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), t = e.reduce((a, b) => a + b[1], 0) || 1; e.forEach(([k, v], j) => { si[i * 4 + j] = ID[k]; sw[i * 4 + j] = v / t; });
    }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
    const m = new T.MeshStandardMaterial({ map: src.map, roughness: .9 }); m.onBeforeCompile = s => { s.uniforms.uS = { value: new T.Vector3(...shirt) }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uS;').replace('#include <map_fragment>', '#include <map_fragment>\n { vec3 c=diffuseColor.rgb; float l=dot(c,vec3(.3,.6,.1)); diffuseColor.rgb=mix(c, uS*l*3.2, smoothstep(1.,1.35,c.b/(c.r+.004))); }'); };
    this.b = {}; for (const k of N) { const [q, x, y] = B[k], o = this.b[k] = new T.Bone(), P = q ? B[q] : [0, 0, 0]; o.position.set(x - P[1], y - P[2], 0); if (q) this.b[q].add(o); }
    this.mesh = new T.SkinnedMesh(g, m); this.mesh.add(this.b.hips); this.mesh.updateMatrixWorld(true); this.mesh.bind(new T.Skeleton(N.map(k => this.b[k]))); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.scale.setScalar(H);
    this.root = new T.Group(); this.root.add(this.mesh); this.root.visible = false; scene.add(this.root); this.scene = scene; this.ph = 0; this.land = 0; this.roll = 0;
  }
  /** Stand in the street. */
  place(x, y, z, a) { if (this.root.parent !== this.scene) this.scene.add(this.root); this.root.visible = true; this.root.position.set(x, y, z); this.root.rotation.set(0, a, 0); }
  /** Sit on a vehicle; `s` is the hip position in its frame. */
  seat(parent, s) { if (this.root.parent !== parent) parent.add(this.root); this.root.visible = true; this.root.position.set(s[0], s[1] - .5 * H, s[2]); this.root.rotation.set(0, 0, 0); }
  hide() { this.root.visible = false; }
  /** st: walk, air, door, drive, bike, cycle, tumble */
  pose(st, dt, { v = 0, steer = 0, side = 1, k = 0 } = {}) {
    const run = clamp((v - 2.7) / 4, 0, 1), go = clamp(v / 1.6, 0, 1), J = { hips: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0] }, legs = (l, kl, r, kr) => { J.legL = [l, 0, 0]; J.shinL = [kl, 0, 0]; J.legR = [r, 0, 0]; J.shinR = [kr, 0, 0]; }, arms = (l, el, r, er, z = .05) => { J.armL = [l, 0, z]; J.foreL = [el, 0, 0]; J.armR = [r, 0, -z]; J.foreR = [er, 0, 0]; }; let dy = 0, rate = 16;
    this.ph += dt * v * (st === 'cycle' ? 1.3 : lerp(4.1, 2.15, run)); this.land = Math.max(0, this.land - dt); const s = Math.sin(this.ph), c = Math.cos(this.ph), br = Math.sin(performance.now() / 900) * .025;
    if (st === 'walk') { const A = lerp(.44, 1.12, run) * go, K = lerp(.75, 1.75, run) * go; legs(-s * A - run * .15, .06 + K * Math.max(0, c), s * A - run * .15, .06 + K * Math.max(0, -c)); arms(s * A * .85 + br, -.18 - run * 1.25 - go * .12, -s * A * .85 + br, -.18 - run * 1.25 - go * .12, -.15 + run * .12); J.spine = [.03 + run * .22 + br * .5, s * .16 * go, 0]; J.head = [-run * .16, -s * .12 * go, 0]; J.hips = [0, -s * .1 * go, c * .025 * go]; dy = -(Math.abs(s) * lerp(.018, .035, run) * go); rate = 26; if (this.land > 0) { const q = Math.sin(this.land / .28 * Math.PI) * .75; J.legL[0] -= q; J.legR[0] -= q; J.shinL[0] += q * 1.8; J.shinR[0] += q * 1.8; J.spine[0] += q * .5; dy -= q * .11; } }
    else if (st === 'air') { legs(-.75, 1.05, .15, .55); arms(-.5, -.6, -.35, -.6, .75); J.spine = [.12, 0, 0]; rate = 12; }
    else if (st === 'door') { legs(-.05, .1, .12, .1); arms(side > 0 ? -1.25 : .1, -.35, side > 0 ? .1 : -1.25, -.35); J.spine = [.18, 0, 0]; rate = 14; }
    else if (st === 'drive') { legs(-1.45, 1.35, -1.45, 1.35); arms(-.95 - steer * .35, -.5, -.95 + steer * .35, -.5, .02); J.head = [0, steer * .6, 0]; }
    else if (st === 'bike') { legs(-1.15, 1.35, -1.15, 1.35); arms(-.95 - steer * .25, -.3, -.95 + steer * .25, -.3, .14); J.legL[2] = .16; J.legR[2] = -.16; J.spine = [.22, 0, 0]; J.head = [-.15, steer * .5, 0]; }
    else if (st === 'cycle') { legs(-.85 - s * .38, 1.1 + c * .42, -.85 + s * .38, 1.1 - c * .42); arms(-1.0, -.25, -1.0, -.25, .1); J.spine = [.4, 0, 0]; J.head = [-.3, 0, 0]; rate = 26; }
    else if (st === 'tumble') { legs(-1.2, 1.7, -.9, 1.5); arms(-1.1, -1.3, -1.1, -1.3, .1); J.spine = [.6, 0, 0]; J.head = [.4, 0, 0]; rate = 14; dy = -.12; }
    const e = 1 - Math.exp(-dt * rate); for (const n in J) { const r = this.b[n].rotation, j = J[n]; r.x += (j[0] - r.x) * e; r.y += (j[1] - r.y) * e; r.z += (j[2] - r.z) * e; } this.b.hips.position.y += (.5 + dy - this.b.hips.position.y) * e;
    if (st === 'tumble') { this.mesh.rotation.x = k; const h = .38 * H; this.mesh.position.set(0, .34 - Math.cos(k) * h + Math.abs(Math.sin(k)) * .1, -Math.sin(k) * h); } else { this.mesh.rotation.x = 0; this.mesh.position.set(0, 0, 0); }
  }
}
