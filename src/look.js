import * as T from 'three';
import { clamp, lerp } from './lib.js'; import { sendSome } from './lean.js';
/** The light and lens effects a player can switch: key, name, what it does, needs Medium or High graphics. */
export const LOOK = [
  ['ao', 'Contact shade', 'Corners and doorways darken', 1], ['soft', 'Soft shadows', 'Shadow edges blur', 1], ['refl', 'Reflections', 'River, ponds and wet roads mirror the town', 1], ['leaf', 'Glowing leaves', 'Sun shines through the trees', 0],
  ['dust', 'Dust and spray', 'Wheels throw dust, or water in rain', 0], ['rays', 'Sun rays', 'Low sun breaks past roofs and trees', 1], ['blur', 'Motion blur', 'The street streaks when you ride', 1], ['grade', 'Film colour', 'Warm light, cool shade, softer edges', 1]];
const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
/** Shared by the ground, water and leaf shaders. str: wet road and pond, river. */
export const REFL = { tex: { value: blank }, mat: { value: new T.Matrix4() }, str: { value: new T.Vector2() }, t: { value: 0 } };
export const LEAF = { dir: { value: new T.Vector3(0, 1, 0) }, col: { value: new T.Color(0, 0, 0) } };
// Bright light is squeezed below 1 while the scene is drawn, so edges against the sky stay smooth, and opened up again at the end.
const OPEN = 'vec3 opened(vec3 c){ c=max(c,vec3(0.)); return c/(1.-min(max(c.r,max(c.g,c.b)),.97)); }';
/** Call after the skies are prepared and before the town is first drawn. */
export const squeeze = () => { T.ShaderChunk.tonemapping_fragment += '\n#ifndef TONE_MAPPING\n gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 500.); gl_FragColor.rgb /= 1.+max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));\n#endif\n'; T.ShaderChunk.fog_fragment = T.ShaderChunk.fog_fragment.replace('fogColor,', 'fogColor/(1.+max(fogColor.r,max(fogColor.g,fogColor.b))),'); };
const HEAD = OPEN + ' uniform sampler2D uRT; uniform mat4 uRM; uniform vec2 uRS; uniform float uRt; vec3 mirror(vec3 p, vec2 o){ vec4 q=uRM*vec4(p,1.); return min(opened(texture2D(uRT, clamp(q.xy/q.w+o,.002,.998)).rgb), vec3(6.)); }';
export const reflUniforms = (s) => { s.uniforms.uRT = REFL.tex; s.uniforms.uRM = REFL.mat; s.uniforms.uRS = REFL.str; s.uniforms.uRt = REFL.t; };
export const REFL_HEAD = HEAD;
/** Standing water: ripples bend the mirror image, and it strengthens at a low angle. k picks the plane, x or y. */
export function watery(m, k, near, far) {
  m.onBeforeCompile = s => { reflUniforms(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; ${HEAD}`).replace('#include <opaque_fragment>', `#include <opaque_fragment>\n if (uRS.${k} > .001) { vec3 E=cameraPosition-vWp; float D=length(E); vec2 w=vWp.xz; vec2 o=vec2(sin(w.x*2.1+uRt*1.1+sin(w.y*1.3))+sin(w.y*4.7-uRt*1.7)*.5, sin(w.y*1.7-uRt*.9+sin(w.x*1.9))+sin(w.x*5.3+uRt*1.4)*.5)*.0045/(1.+D*.03); float f=pow(1.-clamp(E.y/D,0.,1.),3.); gl_FragColor.rgb=mix(gl_FragColor.rgb, mirror(vWp,o), mix(${near},${far},f)*uRS.${k}); }`); }; m.customProgramCacheKey = () => 'watery' + k + near; return m; }
const VS = 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', VIEW = '/* eye space, which keeps its precision far from the middle of town */ uniform vec4 lens; float lin(float d){ return lens.z*lens.w/(lens.w-d*(lens.w-lens.z)); } vec3 at(vec2 q,float d){ return vec3((q*2.-1.)*lens.xy,-1.)*lin(d); }';
/** Draws the scene to a buffer, then adds contact shade, sun rays, motion blur and film colour. */
export class Look {
  constructor(r, opt, on) {
    this.r = r; this.on = on; this.post = opt.shadow > 0; this.n = 0; this.prev = new T.Matrix4(); this.VP = new T.Matrix4(); this.re = new T.Matrix4(); this.fresh = true; if (!this.post) return;
    const F = { format: T.RGBFormat, type: T.UnsignedInt101111Type }; this.rt = new T.WebGLRenderTarget(4, 4, { ...F, samples: opt.px > 1.3 ? 2 : 4, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) }); this.half = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.mir = new T.WebGLRenderTarget(4, 4, F);
    this.vc = new T.PerspectiveCamera(); this.q = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))); this.q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.q); this.qc = new T.Camera();
    const base = { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, lens: { value: new T.Vector4() }, px: { value: new T.Vector2() } };
    // red: shade, green: sun rays
    this.m1 = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VS, uniforms: { ...base, VP: { value: new T.Matrix4() }, ao: { value: 1 }, sun: { value: new T.Vector3() } }, fragmentShader: `varying vec2 u; uniform sampler2D tC,tD; uniform mat4 VP; uniform vec2 px; uniform vec3 sun; uniform float ao; ${VIEW} ${OPEN}
      vec2 snap(vec2 q){ return (floor(q/px)+.5)*px; } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      void main(){ vec2 u0=snap(u); float d=texture2D(tD,u0).x, s=1., ray=0., j=ign(gl_FragCoord.xy);
        if (ao>0. && d<.99999) { vec3 P=at(u0,d); float D=length(P); if (D<70.) {
          vec2 ex=vec2(px.x,0.), ey=vec2(0.,px.y); vec3 a=at(u0+ex,texture2D(tD,u0+ex).x)-P, b=P-at(u0-ex,texture2D(tD,u0-ex).x), c=at(u0+ey,texture2D(tD,u0+ey).x)-P, e=P-at(u0-ey,texture2D(tD,u0-ey).x); vec3 X=dot(a,a)<dot(b,b)?a:b, Y=dot(c,c)<dot(e,e)?c:e, N=normalize(cross(X,Y)); if (dot(N,-P)<0.) N=-N;
          vec3 t=normalize(abs(N.y)<.9?cross(N,vec3(0.,1.,0.)):cross(N,vec3(1.,0.,0.))), bt=cross(N,t); float R=mix(.55,1.5,clamp(D/25.,0.,1.)), o=0.; P+=N*(.012+D*.0022);
          for (int i=0;i<12;i++) { float f=(float(i)+.5+j*.5)/12.5, g=float(i)*2.39996+j*6.2832, h=sqrt(1.-f*.85); vec3 S=P+(t*cos(g)*sqrt(f)+bt*sin(g)*sqrt(f)+N*h)*R*mix(.12,1.,f*f+.1*j); vec4 q=VP*vec4(S,1.); vec2 v=snap(q.xy/q.w*.5+.5); if (v.x<0.||v.y<0.||v.x>1.||v.y>1.) continue; float z=texture2D(tD,v).x; if (z>.99999) continue; float gap=length(S)-length(at(v,z)); o+=step(.004+D*.0008,gap)*smoothstep(R*2.4,R*.5,gap); }
          s=1.-o/12.*ao*smoothstep(70.,35.,D); } }
        if (sun.z>0.) { vec2 st=(sun.xy-u)/20., v=u+st*j; float w=1.; for (int i=0;i<20;i++) { if (texture2D(tD,v).x>.99999 && v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.) ray+=w*min(dot(opened(texture2D(tC,v).rgb),vec3(.3,.6,.1)),2.); w*=.94; v+=st; } ray*=sun.z/28.; }
        gl_FragColor=vec4(s,ray,0.,1.); }` });
    this.m2 = new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms: { ...base, tH: { value: this.half.texture }, prev: { value: this.re }, cw: { value: new T.Matrix4() }, hp: { value: new T.Vector2() }, sunC: { value: new T.Color() }, sunP: { value: new T.Vector3() }, bl: { value: 0 }, me: { value: new T.Vector4() }, mb: { value: new T.Vector3() }, gr: { value: 1 }, nt: { value: 0 }, t: { value: 0 } }, fragmentShader: `varying vec2 u; uniform sampler2D tC,tD,tH; uniform mat4 prev,cw; uniform vec2 px,hp; uniform vec3 sunC,sunP,mb; uniform vec4 me; uniform float bl,gr,nt,t; ${VIEW} ${OPEN}
      float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      // the vehicle you ride moves with the camera, so it stays sharp
      float own(vec3 P){ vec3 q=mat3(cw)*P+me.xyz; float c=cos(me.w), s=sin(me.w); return step(abs(q.x*c-q.z*s),mb.x)*step(abs(q.x*s+q.z*c),mb.z)*step(.1,q.y)*step(q.y,mb.y); }
      void main(){ float d=texture2D(tD,u).x, z=lin(d); vec3 c=texture2D(tC,u).rgb;
        if (bl>0.) { vec3 P=at(u,d); if (own(P)<.5) { vec4 q=prev*vec4(P,1.); vec2 v=(u-(q.xy/q.w*.5+.5))*bl; float l=length(v); if (q.w>0. && l>px.x*1.5) { v*=min(1.,.045/l); float w=1., j=ign(gl_FragCoord.xy)-.5; for (int i=0;i<10;i++) { vec2 p=u+v*((float(i)+.5+j)/10.-.5); if (p.x<0.||p.y<0.||p.x>1.||p.y>1.) continue; float e=texture2D(tD,p).x; if (own(at(p,e))>.5) continue; c+=texture2D(tC,p).rgb; w+=1.; } c/=w; } } }
        vec2 a=vec2(0.); float W=0.; for (int x=-1;x<=2;x++) for (int y=-1;y<=2;y++) { vec2 p=u+(vec2(x,y)-.5)*hp; float w=exp(-abs(lin(texture2D(tD,p).x)-z)/(z*.03+.02))+1e-4; a+=texture2D(tH,p).xy*w; W+=w; } a/=W; c=opened(c);
        c*=mix(vec3(a.x),vec3(1.),vec3(.12,.07,.05)*(1.-a.x)); c+=sunC*a.y*(.35+1.1*exp(-distance(u*vec2(px.y/px.x,1.),sunP.xy*vec2(px.y/px.x,1.))*1.9));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 k=gl_FragColor.rgb; float L=dot(k,vec3(.3,.59,.11)); vec3 g=mix(vec3(L),k,1.1-.06*nt); g+=mix(vec3(-.012,.004,.02),vec3(.014,.004,-.01),smoothstep(.12,.75,L)); g=mix(g,g*g*(3.-2.*g),.14*(1.-nt)); g*=1.-(.3-.16*nt)*pow(length(u-.5)*1.25,3.); g+=(ign(gl_FragCoord.xy+t)-.5)*.014; gl_FragColor.rgb=mix(k,clamp(g,0.,1.),gr); }` });
  }
  size() { if (!this.post) return; const v = this.r.getDrawingBufferSize(new T.Vector2()), w = v.x, h = v.y, a = w >> 1, b = h >> 1; this.rt.setSize(w, h); this.half.setSize(a, b); { const k = Math.min(1, 960 / a); this.mir.setSize(Math.round(a * k), Math.round(b * k)); } this.m1.uniforms.px.value.set(1 / w, 1 / h); this.m2.uniforms.px.value = this.m1.uniforms.px.value; this.m2.uniforms.hp.value.set(1 / a, 1 / b); this.fresh = true; }
  /** Is the river bed close by? */
  bank(w, cam) { const { x, z } = cam.position; if (!this.bk || Math.hypot(x - this.bk[0], z - this.bk[1]) > 8) { let v = w.bed(x, z) < -.6; for (let i = 0; i < 24 && !v; i++) { const R = i < 8 ? 25 : i < 16 ? 60 : 110, g = i * .785; v = w.bed(x + Math.cos(g) * R, z + Math.sin(g) * R) < -.6; } this.bk = [x, z, v]; } return this.bk[2]; }
  /** Settings that act on the scene itself rather than on the finished picture. */
  apply(env) { env.sun.shadow.radius = this.on.soft ? 2.6 : .6; }
  /** Draw the town upside down, clipped at water level, for the wet ground and river to sample. */
  mirror(scene, cam, y, glow) {
    const v = this.vc, P = new T.Vector3().setFromMatrixPosition(cam.matrixWorld); if (P.y - y < .05) return false; const R = new T.Matrix4().extractRotation(cam.matrixWorld), f = new T.Vector3(0, 0, -1).applyMatrix4(R), up = new T.Vector3(0, 1, 0).applyMatrix4(R); f.y *= -1; up.y *= -1; v.position.set(P.x, 2 * y - P.y, P.z); v.up.copy(up); v.lookAt(f.add(v.position)); v.near = cam.near; v.far = y < -1 ? 260 : 170; v.fov = cam.fov; v.aspect = cam.aspect; v.updateProjectionMatrix(); v.updateMatrixWorld();
    REFL.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -y - .02).applyMatrix4(v.matrixWorldInverse), c = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = v.projectionMatrix.elements, q = new T.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    const s = this.r.shadowMap.autoUpdate, H = glow.map(m => m.uniforms.uH.value); glow.forEach((m, i) => { m.uniforms.uH.value = H[i] / 2; }); this.r.shadowMap.autoUpdate = false; REFL.tex.value = blank; this.r.setRenderTarget(this.mir); this.r.clear(); this.r.render(scene, v); this.r.setRenderTarget(null); this.r.shadowMap.autoUpdate = s; glow.forEach((m, i) => { m.uniforms.uH.value = H[i]; }); return true; }
  /** During loading, draw one small sample of each material, so that nothing is prepared mid-walk. */
  warm(scene, cam, glow) { const S = [], had = new Set(); scene.traverse(m => { if (!m.material) return; const u = [].concat(m.material)[0].uuid + !!m.isInstancedMesh + m.castShadow, first = !had.has(u); had.add(u); S.push([m, m.visible, m.frustumCulled, m.count]); m.visible = first; if (first) { m.frustumCulled = false; if (m.isInstancedMesh) m.count = 1; } }); this.r.shadowMap.needsUpdate = true; if (this.post) { this.r.setRenderTarget(this.rt); this.r.render(scene, cam); this.mirror(scene, cam, .02, glow); } else this.r.render(scene, cam); for (const [m, v, f, c] of S) { m.visible = v; m.frustumCulled = f; if (m.isInstancedMesh) m.count = c; } this.r.setRenderTarget(null); }
  /** o: { env, world, room, dt, ride: [x, y, z, yaw, w, h, l] or null, glow: point materials } */
  render(scene, cam, o) {
    const { r, on } = this, { env, world, dt } = o; sendSome(); r.info.reset(); cam.updateMatrixWorld(); const sun = env.sunDir, day = 1 - env.nightK, clear = (1 - env.rainK) * (1 - env.fogK * .5);
    LEAF.dir.value.copy(sun).transformDirection(cam.matrixWorldInverse); LEAF.col.value.copy(env.sun.color).multiplyScalar(on.leaf ? .85 * day * (1 - env.rainK) * (1 - env.fogK) : 0);
    if (!this.post) { r.render(scene, cam); return; }
    REFL.t.value += dt; const low = !o.room && (env.onBridge || env.rainK < .3 && this.bank(world, cam)), y = low ? world.water?.position.y ?? -4 : .02, wet = low ? 1 : Math.max(env.rainK, o.pond ? 1 : 0), want = on.refl && !o.room && wet > .04 && y > -90;
    this.n++; if (want && (this.n % 2 || this.ly !== y)) { this.has = this.mirror(scene, cam, y, o.glow); this.ly = y; } const st = want && this.has ? 1 : 0; REFL.str.value.set(low ? 0 : st, low ? st : 0); REFL.tex.value = st ? this.mir.texture : blank;
    r.shadowMap.needsUpdate = !!o.ride || this.n % 2 === 0; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); this.VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.re.multiplyMatrices(this.prev, cam.matrixWorld);
    const a = this.m1.uniforms, b = this.m2.uniforms, S = new T.Vector4(sun.x, Math.max(sun.y, .03), sun.z, 0).applyMatrix4(this.VP), sx = S.x / S.w * .5 + .5, sy = S.y / S.w * .5 + .5, off = Math.max(0, Math.abs(sx - .5) - .5, Math.abs(sy - .5) - .5), k = on.rays && !o.room && S.w > 0 ? clamp(1 - off * 1.6, 0, 1) * day * clear * lerp(1, .32, clamp(sun.y * 1.6, 0, 1)) : 0;
    const e = cam.projectionMatrix.elements, C = cam.matrixWorld.elements; a.lens.value.set(1 / e[0], 1 / e[5], cam.near, cam.far); b.lens.value = a.lens.value; a.VP.value.copy(cam.projectionMatrix); b.cw.value.copy(cam.matrixWorld); a.ao.value = on.ao ? 1.1 : 0; a.sun.value.set(sx, sy, k); b.sunP.value.set(sx, sy, 0); b.sunC.value.copy(env.sun.color).multiplyScalar(.6);
    const m = o.ride; b.bl.value = on.blur && m && !this.fresh ? .55 * clamp(1 / 60 / Math.max(dt, .004), .3, 2) : 0; if (m) { b.me.value.set(C[12] - m[0], C[13] - m[1], C[14] - m[2], m[3]); b.mb.value.set(m[4], m[5], m[6]); } b.gr.value = on.grade ? 1 : 0; b.nt.value = env.nightK; b.t.value = this.n % 61;
    this.q.material = this.m1; r.setRenderTarget(this.half); r.render(this.qs, this.qc); this.q.material = this.m2; r.setRenderTarget(null); r.render(this.qs, this.qc); this.prev.copy(this.VP); this.fresh = false; }
}
