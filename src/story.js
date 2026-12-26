import { clamp } from './lib.js';
/** Six short jobs for people around town. Places are named by their key in world.json. */
export const MISSIONS = [
  { hi: 'घर वापसी', en: 'Homecoming', pay: 150, steps: [
    { k: 'talk', at: 'chhah', who: 'rickshawala', name: 'Raju, auto driver', c: [.55, .3, .04], say: [['अरे! तू कब आया?', 'You are back! Seven years, and still no sense of time.'], ['नानी स्टेशन पर है।', 'My Nani is waiting at the station and my back has given up. Take any auto, will you?'], ['जल्दी मत चलाना।', 'Drive gently. She counts every bump.']] },
    { k: 'go', at: 'station', by: 1, en: 'Drive to the station' },
    { k: 'go', at: 'vishnu', by: 1, en: 'Take Nani to the Vishnu temple', time: 260, hi: 'नानी बैठ गईं', note: '“To the temple first. Home can wait.”' },
    { k: 'talk', at: 'vishnu', who: 'civ_saree', name: 'Nani', c: [.45, .05, .1], say: [['जीते रहो बेटा।', 'Bless you. This road had only bicycles when I was a girl.'], ['ये रख लो।', 'Keep this. And eat something, you are thin.']] }] },
  { hi: 'उड़ गए पर्चे', en: 'Flying papers', pay: 200, steps: [
    { k: 'talk', at: 'school', who: 'civ_saree', name: 'Vidya, teacher', c: [.03, .2, .35], say: [['हवा सब उड़ा ले गई!', 'The wind took my exam papers all the way to Panch Muhan!'], ['छह बंडल हैं।', 'Six bundles. Please, before a goat finds them.']] },
    { k: 'find', at: 'panch', n: 6, r: 95, item: 'bundle', en: 'Find the exam papers' },
    { k: 'talk', at: 'school', who: 'civ_saree', name: 'Vidya, teacher', c: [.03, .2, .35], say: [['सब मिल गए?', 'All six? Only one has been chewed. That counts as a pass.']] }] },
  { hi: 'गरम चाय', en: 'Hot tea', pay: 220, steps: [
    { k: 'talk', at: 'court', who: 'civ_panjabi', name: 'Munshi ji', c: [.6, .58, .5], say: [['वकील साहब नाराज़ हैं।', 'The lawyer will not argue before his tea, and the judge is already sitting.'], ['ठंडी नहीं होनी चाहिए!', 'Fetch a kettle from Redma Chowk. If it goes cold, so does our case.']] },
    { k: 'go', at: 'redma', en: 'Fetch the kettle from Redma Chowk' },
    { k: 'go', at: 'court', en: 'Back to the court before it goes cold', time: 150, hi: 'केतली मिल गई', note: 'It is hot. Hurry.' },
    { k: 'talk', at: 'court', who: 'civ_panjabi', name: 'Munshi ji', c: [.6, .58, .5], say: [['वाह! भाप निकल रही है।', 'Still steaming! We may even win this one.']] }] },
  { hi: 'मंदिर की घंटी', en: 'The temple bell', pay: 350, steps: [
    { k: 'talk', at: 'kali', who: 'civ_panjabi', name: 'Pandit ji', c: [.7, .22, .03], say: [['घंटी चोरी हो गई!', 'The old brass bell is gone! He went that way on a motorbike.'], ['पकड़ो उसको!', 'Take something fast and stay close to him. He will lose his nerve.']] },
    { k: 'chase', from: 'kali', to: ['court', 'chhah', 'sadik', 'station', 'redma'], en: 'Catch the bell thief' },
    { k: 'talk', at: 'kali', who: 'civ_panjabi', name: 'Pandit ji', c: [.7, .22, .03], bell: 1, say: [['सुनो... वही आवाज़।', 'Listen to it. The same note my grandfather rang.']] }] },
  { hi: 'गलत आदमी', en: 'The wrong man', pay: 400, steps: [
    { k: 'talk', at: 'busstand', who: 'civ_casual', name: 'Bablu', c: [.05, .28, .12], say: [['भाई, एक मिनट।', 'Brother, one minute. Hold this parcel.'], ['पुलिस तुम्हें चोर समझ रही है!', 'Ah. The police think you are the bell thief. It is only my wedding suit, I swear!'], ['भागो!', 'Lose them, then bring it to the fort. I will explain everything there.']] },
    { k: 'lose', n: 2, en: 'Lose the police' },
    { k: 'talk', at: 'fort', who: 'civ_casual', name: 'Bablu', c: [.05, .28, .12], say: [['सूट बच गया!', 'Not one crease! You are coming to the wedding. Front row.'], ['दारोगा जी भी आ रहे हैं।', 'The inspector is coming too. He says sorry.']] }] },
  { hi: 'कोयल की दौड़', en: 'The Koel run', pay: 600, steps: [
    { k: 'talk', at: 'station', who: 'rickshawala', name: 'Raju, auto driver', c: [.55, .3, .04], say: [['पूरा शहर देख रहा है।', 'The whole town is watching. Station to the fort, through every chowk.'], ['रिकॉर्ड मेरा है। अभी तक।', 'The record is mine. For now.']] },
    { k: 'race', pts: ['sadik', 'court', 'chhah', 'panch', 'bridge', 'fort'], time: 420, by: 1, en: 'Race through town' },
    { k: 'talk', at: 'ghat', hour: 17.55, who: 'civ_saree', name: 'Nani', c: [.45, .05, .1], say: [['आओ, बैठो।', 'Come, sit. The sun does this every evening and nobody pays for a ticket.'], ['अब तो यहीं रहोगे ना?', 'You will stay this time, won’t you?']] }] }];
export class Story {
  /** o: the parts of the game a mission needs. */
  constructor(o) { Object.assign(this, o); const s = this.save.story ??= { m: 0, i: 0 }; this.back(); this.key = ''; if (s.m > MISSIONS.length) s.m = MISSIONS.length; }
  get mission() { return MISSIONS[this.save.story.m]; } get step() { return this.mission?.steps[this.save.story.i]; }
  /** After a failure or a reload, start again from the last conversation. */
  back() { const s = this.save.story, m = MISSIONS[s.m]; if (m) while (s.i > 0 && m.steps[s.i].k !== 'talk') s.i--; this.key = ''; }
  fail(a, b) { this.back(); this.audio.tone(220, .35, .07, 'triangle', 0, 140); this.toast(a, b); }
  next() { const s = this.save.story, m = this.mission; s.i++; this.key = ''; if (s.i >= m.steps.length) { s.i = 0; s.m++; this.cash(m.pay); this.audio.chime(); this.toast(`${m.hi} — पूरा हुआ`, s.m < MISSIONS.length ? `You earned ₹${m.pay}. Next: ${MISSIONS[s.m].en}.` : `You earned ₹${m.pay}. That was the last story. The town is yours.`); } else this.audio.chime(); this.keep(); }
  place(k) { return this.places.find(p => p.k === k); }
  spot(st) { const p = this.place(st.at); if (st.k === 'talk') { const [x, z] = this.free(p.f[0] + 1.6, p.f[1] + 1.2); return { x, z }; } const [x, z] = this.kerb(...p.f); return { x, z }; }
  begin(st) {
    this.key = this.save.story.m + '.' + this.save.story.i; this.t = st.time || 0; this.pos = null; this.left = null; this.run = null; const G = this.life.g;
    if (st.k === 'talk' || st.k === 'go') this.pos = this.spot(st); if (st.hi) this.toast(st.hi, st.note); if (st.hour) this.setHour(st.hour);
    if (st.by || st.k === 'chase') { const v = st.k === 'chase' ? 'bike' : 'cng'; if (this.lend(v)) this.toast(v === 'bike' ? 'मेरी मोटरसाइकिल ले जाओ' : 'मेरा ऑटो ले जाओ', `Take my ${v === 'bike' ? 'motorbike' : 'auto'}, it is right here. Press G.`); }
    if (st.k === 'find') { const c = this.place(st.at), r = Math.random; this.left = []; for (let i = 0; i < 400 && this.left.length < st.n; i++) { const q = G.near(...c.f, 6, st.r, r, e => e.L > 8); if (!q) continue; const v = G.at(...q), [x, z] = this.free(v[0] - v[4] * 2.5, v[2] + v[3] * 2.5); if (v[1] > .2 || this.left.some(o => Math.hypot(o.x - x, o.z - z) < 14)) continue; this.left.push({ x, z }); } }
    if (st.k === 'race') this.left = st.pts.map(k => { const [x, z] = this.kerb(...this.place(k).f); return { x, z, en: this.place(k).en }; });
    if (st.k === 'chase') { this.leg = 0; this.path(this.kerb(...this.place(st.from).f), st.to[0]); this.run.s = Math.min(45, this.run.L * .3); this.grab = 0; this.gone = 0; } if (st.k === 'lose') { this.cops.report(st.n); this.wait = 1; }
  }
  path(from, k) { const G = this.life.g, a = G.closest(...from), b = G.closest(...this.place(k).f), pts = a === b ? null : G.route(a, b); if (!pts) { if (this.run && this.leg < 60) this.run.s = Math.min(this.run.s, this.run.L - 3.1); return; } const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])); this.run = { ...(this.run || {}), pts, cum, L: cum.at(-1), s: 0, v: this.run?.v || 0 }; this.run.x ??= pts[0][0]; this.run.z ??= pts[0][2]; this.run.a ??= 0; }
  /** What the HUD should point at, or null. */
  get target() { const st = this.step; if (!st || !this.key) return null; const p = st.k === 'chase' ? this.run : this.left ? (st.k === 'race' ? this.left[0] : this.near) : this.pos; const en = st.k === 'talk' ? `${this.mission.en}: meet ${st.name.split(',')[0]}` : st.k === 'find' ? `${st.en} (${st.n - this.left.length}/${st.n})` : st.k === 'race' ? `${this.left[0]?.en} (${st.pts.length - this.left.length + 1}/${st.pts.length})` : st.en; return { x: p?.x ?? this.P.x, z: p?.z ?? this.P.z, en, t: this.t || 0, here: !p, live: st.k !== 'talk' }; }
  /** Prompt when standing next to the person. */
  prompt() { const st = this.step; return st?.k === 'talk' && this.pos && Math.hypot(this.pos.x - this.P.x, this.pos.z - this.P.z) < 3 ? { t: `Talk to ${st.name.split(',')[0]}`, f: () => this.talk(st) } : null; }
  talk(st, i = 0) { const [hi, en] = st.say[i], last = i === st.say.length - 1; if (st.bell && !i) this.audio.bell(640, .3, 4); this.panel(st.name, true, this.el('p', { class: 'say' }, hi), this.el('p', {}, en), this.el('div', { class: 'row' }, this.el('button', { class: 'btn', onclick: () => { if (last) { this.close(); this.next(); } else this.talk(st, i + 1); } }, last ? (this.save.story.i ? 'Goodbye' : 'I will do it') : 'Go on'))); }
  busted() { if (this.step?.k === 'lose' || this.step?.k === 'chase') this.fail('फिर से कोशिश करो', 'Caught. Talk to them and try again.'); else this.back(); }
  update(dt) {
    const st = this.step; if (!st) return; if (this.key !== this.save.story.m + '.' + this.save.story.i) this.begin(st); const P = this.P, d = (o) => Math.hypot(o.x - P.x, o.z - P.z), drv = this.driving(), me = this.life.me ??= [];
    if (st.k === 'talk') { if (d(this.pos) < 120) me.push({ t: 'h_' + st.who, x: this.pos.x, y: this.world.ground(this.pos.x, this.pos.z, 1), z: this.pos.z, a: Math.atan2(P.x - this.pos.x, P.z - this.pos.z), s: 1.64, c: st.c }); return; }
    if (this.t > 0) { this.t -= dt; if (this.t <= 0) { this.fail('समय खत्म!', 'Out of time. Go back and try again.'); return; } }
    if (st.k === 'go') { if (d(this.pos) < 6 && (!st.by || (drv && this.speed() < 1.4))) this.next(); }
    else if (st.k === 'race') { if (d(this.left[0]) < 9 && drv) { this.left.shift(); this.audio.tone(990, .12, .06); if (!this.left.length) this.next(); } }
    else if (st.k === 'find') { this.near = this.left.reduce((a, b) => (d(a) < d(b) ? a : b), this.left[0]); for (const o of this.left) if (d(o) < 90) me.push({ t: 'p_papers', x: o.x, y: this.world.ground(o.x, o.z, 1) + .25 + Math.sin(performance.now() / 400 + o.x) * .08, z: o.z, a: performance.now() / 900, s: 1, c: [1, 1, 1] }); if (this.near && d(this.near) < 2.3) { this.left.splice(this.left.indexOf(this.near), 1); this.audio.chime(); this.toast(`${st.n - this.left.length} of ${st.n}`, this.left.length ? 'Another one is close by.' : 'That is all of them.'); if (!this.left.length) this.next(); } }
    else if (st.k === 'lose') { if (this.wait > 0) this.wait -= dt; else if (this.cops.heat < 1) this.next(); }
    else if (st.k === 'chase') { const R = this.run; if (!R) { this.next(); return; } this.time = (this.time || 0) + dt; const D = d(R), G = this.life.g, far = G.at(R, R.s + 7), top = D > 110 ? 4.5 : D > 60 ? 7 : clamp(10.5 - this.time * .035, 7, 10.5); R.v += clamp(top - R.v, -6 * dt, 3 * dt); R.s += R.v * dt; const q = G.at(R, R.s), k = 1 - Math.exp(-dt * 6); R.x += (q[0] - R.x) * k; R.z += (q[2] - R.z) * k; R.y = q[1]; const g = Math.atan2(far[0] - R.x, far[2] - R.z); R.a += Math.atan2(Math.sin(g - R.a), Math.cos(g - R.a)) * Math.min(1, dt * 5); me.push({ t: 'v_bike', x: R.x, y: R.y, z: R.z, a: R.a, c: [.03, .03, .035] });
      if (R.s > R.L - 3) this.path([R.x, R.z], st.to[++this.leg % st.to.length]); this.grab = clamp((this.grab || 0) + (D < 8 ? dt : -dt * .4), 0, 2); if (this.grab >= 2) { this.time = 0; this.toast('पकड़ लिया!', '“Take the bell! It was too heavy anyway.”'); this.next(); return; } this.gone = D > 260 ? (this.gone || 0) + dt : 0; if (this.gone > 12) { this.time = 0; this.fail('निकल गया!', 'He got away. Go back to Pandit ji.'); } }
  }
}
