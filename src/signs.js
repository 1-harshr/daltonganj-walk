import * as T from 'three';
import { SHEET } from './lean.js';
import { rng, pick } from './lib.js';
export const HI = "'Noto Sans Devanagari','Kohinoor Devanagari','Mukta','Mangal',sans-serif";
/** Shop interior kinds; index = cell in the shopfront atlas. */
export const KIND = { kirana: 0, cloth: 1, sweets: 2, medical: 3, mobile: 4, jewel: 5, hardware: 6, books: 7, shutter: 8, shutter2: 9, shutter3: 10, doors: 11, shoes: 12, barber: 13, electronics: 14, office: 15 };
const GEN = [ // invented signboards, [Hindi, English, kind]
  ['माँ अम्बे किराना स्टोर', 'ATTA • DAL • CHAWAL', 'kirana'], ['गुप्ता जनरल स्टोर', 'GENERAL STORE', 'kirana'], ['साहू किराना भंडार', 'THOK EVM KHUDRA', 'kirana'], ['राज किराना', 'DAILY NEEDS', 'kirana'], ['श्री गणेश ट्रेडर्स', 'WHOLESALE', 'kirana'], ['जायसवाल भंडार', 'MASALA • TEL • GHEE', 'kirana'],
  ['रूप श्रृंगार वस्त्रालय', 'SAREE • SUIT • LEHENGA', 'cloth'], ['न्यू फैशन पॉइंट', 'NEW FASHION POINT', 'cloth'], ['कान्हा गारमेंट्स', 'KANHA GARMENTS', 'cloth'], ['दुल्हन साड़ी सेंटर', 'DULHAN SAREE CENTRE', 'cloth'], ['पटना वस्त्र भंडार', 'SUITING • SHIRTING', 'cloth'], ['किड्स वियर', 'KIDS WEAR', 'cloth'], ['मॉडर्न टेलर्स', 'MODERN TAILORS', 'cloth'],
  ['अन्नपूर्णा मिष्ठान', 'PEDA • RASGULLA • LADDU', 'sweets'], ['कृष्णा स्वीट्स', 'KRISHNA SWEETS', 'sweets'], ['जय भोले चाट भंडार', 'CHAAT • GOLGAPPA', 'sweets'], ['लिट्टी चोखा कॉर्नर', 'LITTI CHOKHA', 'sweets'], ['ताज़ा बेकरी', 'CAKES & PASTRY', 'sweets'], ['जूस कॉर्नर', 'JUICE & SHAKES', 'sweets'],
  ['जीवन मेडिकल हॉल', 'JEEVAN MEDICAL HALL', 'medical'], ['आरोग्य मेडिकल', 'CHEMIST & DRUGGIST', 'medical'], ['सेवा फार्मेसी', 'SEWA PHARMACY', 'medical'], ['दवा घर', '24 HOURS', 'medical'],
  ['मोबाइल वर्ल्ड', 'SALES & REPAIR', 'mobile'], ['सिटी मोबाइल', 'RECHARGE • SIM • COVER', 'mobile'], ['स्मार्ट टेलीकॉम', 'SMART TELECOM', 'mobile'], ['मोबाइल हॉस्पिटल', 'ALL MOBILE REPAIR', 'mobile'],
  ['लक्ष्मी आभूषण', 'LAXMI ABHUSHAN', 'jewel'], ['श्री ज्वेलर्स', 'GOLD • SILVER', 'jewel'], ['सोनी अलंकार', 'HALLMARK GOLD', 'jewel'],
  ['विश्वकर्मा हार्डवेयर', 'PAINT • PIPE • FITTINGS', 'hardware'], ['भारत इलेक्ट्रिकल्स', 'WIRE • FAN • LED', 'hardware'], ['छड़ सीमेंट भंडार', 'CEMENT & TMT BAR', 'hardware'], ['प्लाई एंड ग्लास', 'PLYWOOD HOUSE', 'hardware'],
  ['विद्या पुस्तक भंडार', 'BOOKS & STATIONERY', 'books'], ['स्टूडेंट कॉर्नर', 'XEROX • PRINT • FORM', 'books'], ['प्रज्ञा केंद्र', 'ONLINE FORM • AADHAAR', 'books'], ['कैरियर कोचिंग', 'SSC • RAILWAY • BANK', 'office'],
  ['पादुका शू हाउस', 'FOOTWEAR', 'shoes'], ['कोल्हापुरी सेंटर', 'CHAPPAL • SHOES', 'shoes'], ['जेंट्स पार्लर', 'HAIR CUT • SHAVE', 'barber'], ['न्यू लुक सैलून', 'NEW LOOK', 'barber'],
  ['साउंड एंड विज़न', 'TV • FRIDGE • COOLER', 'electronics'], ['कूलर ही कूलर', 'COOLER • FAN • INVERTER', 'electronics'], ['घड़ी घर', 'WATCHES', 'electronics'], ['डॉ. क्लिनिक', 'CLINIC', 'office'], ['डेंटल केयर', 'DENTAL CARE', 'office'], ['फोटो स्टूडियो', 'PHOTO STUDIO', 'office'],
  ['टायर पंचर दुकान', 'PUNCTURE • AIR', 'hardware'], ['ऑटो पार्ट्स', 'AUTO PARTS', 'hardware'], ['बर्तन भंडार', 'STEEL • PITAL • KANSA', 'kirana'], ['फल भंडार', 'FRESH FRUITS', 'kirana'], ['पान पैलेस', 'PAAN • COLD DRINKS', 'kirana'], ['होटल सत्कार', 'VEG & NON VEG', 'sweets'], ['चाय अड्डा', 'CHAI • SAMOSA', 'sweets'], ['बैंड बाजा', 'BAND • DJ • LIGHT', 'electronics'],
];
const COL = [['#b3141c', '#fff34d'], ['#0f3d91', '#ffffff'], ['#f2c200', '#8a0f12'], ['#0a6b3b', '#ffffff'], ['#ffffff', '#b3141c'], ['#e8601c', '#ffffff'], ['#5b1a6e', '#ffe14d'], ['#111418', '#ffcf3f'], ['#0d7c8c', '#ffffff'], ['#c2185b', '#ffffff'], ['#fdf3d0', '#0f3d91']];
export function kindOf(n) {
  n = n.toLowerCase(); const t = (r) => r.test(n);
  if (t(/jewel|gems|mahal|tanishq/)) return 'jewel'; if (t(/sweet|misthan|bak|restaur|resturant|hotel|kitchen|pizza|kathi|darbar|bites|cool hut|chai|domino|grill/)) return 'sweets';
  if (t(/medic|pharma|pathkind|lal path|labs|patanjali|care|clinic|dental|dr\.? |hospital|physio|ivf|imaging/)) return t(/medico|medical|pharma/) ? 'medical' : 'office';
  if (t(/mobile|telecom|xiaomi|mi store|lapcare/)) return 'mobile'; if (t(/shoe|footwear|bata/)) return 'shoes'; if (t(/salon|parlour|parlor/)) return 'barber';
  if (t(/raymond|arvind|manyavar|v-mart|baa?zar|kurta|cloth|garment|trends|blackberr|jockey|supriya|resham|kapda|citi style|fashion|boutique/)) return 'cloth';
  if (t(/electron|samsung|computer|dell|hp world|livguard|smart|hindware|digital|tv|epson/)) return 'electronics'; if (t(/tile|tyre|hardware|paint|marble|cement|sanitary|auto|motor|honda|tvs|hero|batter|cycle|bajaj|tractor|suzuki|mahindra|petrol/)) return 'hardware';
  if (t(/book|stationer|school|academy|coaching|institute|kindle/)) return 'books'; if (t(/bank|finance|insur|securit|life|capital|loan/)) return 'office'; return 'kirana';
}
function drawSign(g, x, y, w, h, a, b, r) {
  const [bg, fg] = pick(r, COL); g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = fg; g.globalAlpha = .55; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, w - 10, h - 10); g.globalAlpha = 1; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (t, px, cy, f, mw = w - 34) => { g.font = `${f} ${px}px ${HI}`; const m = g.measureText(t).width; if (m > mw) g.font = `${f} ${px * mw / m}px ${HI}`; g.fillText(t, x + w / 2, cy); };
  if (b) { fit(a, h * .4, y + h * .45, '800'); fit(b, h * .18, y + h * .83, '600'); } else fit(a, h * .42, y + h * .54, '800');
  g.globalAlpha = .1; g.fillStyle = '#5a4630'; for (let i = 0; i < 7; i++) g.fillRect(x + r() * w, y + r() * h * .4, 2 + r() * 4, h * (.3 + r() * .5)); g.globalAlpha = 1;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
/** Two atlases: named places from open data, and invented signs. cell(id) -> {t: 0|1, uv, kind} */
export function signAtlas(names, enter) {
  const r = rng(7), K = SHEET.k, A = canvas(4096 * K, 4096 * K), B = canvas(2048 * K, 2048 * K), cells = {}, gen = [];
  A[1].scale(K, K); B[1].scale(K, K); const all = [...enter.map(e => ['*' + e[0], e[1], e[2]]), ...names.map(n => [n, n, ''])];
  all.forEach(([k, a, b], i) => { const x = i % 8 * 512, y = Math.floor(i / 8) * 78; if (y + 78 > 4096) { console.warn('sign sheet full:', k); return; } drawSign(A[1], x, y, 512, 78, a, b, r); cells[k] = { t: 0, uv: [x / 4096, 1 - (y + 76) / 4096, (x + 512) / 4096, 1 - (y + 2) / 4096], kind: k[0] === '*' ? { sweets: 'sweets', chai: 'sweets', dhaba: 'sweets', music: 'electronics' }[k.slice(1)] || k.slice(1) : kindOf(k) }; });
  GEN.forEach(([a, b, k], i) => { const x = i % 4 * 512, y = Math.floor(i / 4) * 96; drawSign(B[1], x, y, 512, 96, a, b, r); gen.push({ t: 1, uv: [x / 2048, 1 - (y + 94) / 2048, (x + 512) / 2048, 1 - (y + 2) / 2048], kind: k }); });
  return { tex: [tex(A[0]), tex(B[0])], cells, gen };
}
/** 4x4 atlas of shop interiors and shutters. */
export function shopAtlas() {
  const [c, g] = canvas(2048, 2048), [e, ge] = canvas(1024, 1024), S = 512, r = rng(99); ge.fillStyle = '#000'; ge.fillRect(0, 0, 1024, 1024);
  const goods = (x, y, w, h, pal, sw, sh) => { for (let i = x; i < x + w - 4;) { const bw = sw * (.6 + r() * .8), bh = Math.min(h, sh * (.6 + r() * .5)); g.fillStyle = pick(r, pal); g.fillRect(i, y + h - bh, bw - 2, bh); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i + bw * .2, y + h - bh * .7, bw * .45, bh * .22); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(i + bw - 5, y + h - bh, 3, bh); i += bw; } };
  const P = { kirana: ['#d33', '#e9b824', '#2a7', '#f4efe2', '#c96', '#37b', '#7a3'], medical: ['#fff', '#dfeef5', '#7cc', '#e88', '#9bd', '#fff'], sweets: ['#f2a93b', '#e9d9a8', '#c9642a', '#fff3d6', '#8b4a1f', '#d9c46a'], mobile: ['#111', '#235', '#e44', '#eee', '#29c', '#333'], hardware: ['#888', '#456', '#c63', '#cb3', '#667', '#a33'], books: ['#a33', '#36a', '#3a6', '#da3', '#fff', '#739'], shoes: ['#421', '#111', '#a63', '#ddd', '#239', '#b22'], electronics: ['#111', '#222', '#ddd', '#444', '#89a'] };
  for (const [k, i] of Object.entries(KIND)) {
    const x = i % 4 * S, y = Math.floor(i / 4) * S; g.save(); g.beginPath(); g.rect(x, y, S, S); g.clip();
    if (k.startsWith('shutter')) { const b = { shutter: '#8d9396', shutter2: '#2f5f93', shutter3: '#3f7a55' }[k]; g.fillStyle = b; g.fillRect(x, y, S, S); for (let j = 0; j < S; j += 14) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y + j, S, 4); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y + j + 9, S, 4); } for (let j = 0; j < 30; j++) { g.fillStyle = `rgba(110,60,25,${r() * .22})`; g.fillRect(x + r() * S, y + S * .5 + r() * S * .5, 8 + r() * 50, 4 + r() * 60); } g.fillStyle = '#222'; g.fillRect(x + S / 2 - 40, y + S - 40, 80, 9); }
    else if (k === 'doors') { g.fillStyle = '#6d4426'; g.fillRect(x, y, S, S); for (let j = 0; j < 4; j++) { g.fillStyle = j % 2 ? '#7b4d2b' : '#744827'; g.fillRect(x + j * 128 + 4, y, 120, S); g.strokeStyle = '#3d2412'; g.lineWidth = 5; for (let q = 0; q < 3; q++) g.strokeRect(x + j * 128 + 22, y + 24 + q * 160, 84, 128); } }
    else {
      const wall = { jewel: '#7a1f2b', cloth: '#ece3d0', office: '#dfe6ea', barber: '#cfe3e8', medical: '#eef3ee', mobile: '#20304a', electronics: '#dcdccf' }[k] || '#cdbb95'; g.fillStyle = wall; g.fillRect(x, y, S, S);
      const L = g.createLinearGradient(x, y, x, y + S); L.addColorStop(0, 'rgba(255,240,200,.35)'); L.addColorStop(1, 'rgba(20,10,0,.45)');
      if (k === 'cloth') { for (let q = 0; q < 3; q++) for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(${r() * 360},${45 + r() * 40}%,${35 + r() * 30}%)`; g.fillRect(x + 8 + j * 31, y + 30 + q * 118, 28, 96); g.fillStyle = 'rgba(255,220,120,.7)'; g.fillRect(x + 8 + j * 31, y + 112 + q * 118, 28, 7); } }
      else if (k === 'jewel') { for (let q = 0; q < 3; q++) for (let j = 0; j < 7; j++) { g.fillStyle = '#2b0b10'; g.fillRect(x + 16 + j * 70, y + 26 + q * 110, 60, 88); g.strokeStyle = '#ffd35a'; g.lineWidth = 5; g.beginPath(); g.arc(x + 46 + j * 70, y + 56 + q * 110, 18, .2, Math.PI - .2); g.stroke(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x + 46 + j * 70, y + 78 + q * 110, 5, 0, 7); g.fill(); } }
      else if (k === 'office') { g.fillStyle = '#8fb4c4'; g.fillRect(x + 20, y + 40, 300, 440); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 60, y + 40, 40, 440); g.fillStyle = '#5b6b74'; g.fillRect(x + 340, y + 60, 150, 452); g.fillStyle = '#a9c9d6'; g.fillRect(x + 356, y + 80, 118, 330); g.fillStyle = '#eee'; g.fillRect(x + 60, y + 200, 220, 60); }
      else if (k === 'barber') { for (let j = 0; j < 3; j++) { g.fillStyle = '#eef'; g.fillRect(x + 20 + j * 164, y + 60, 146, 190); g.fillStyle = '#9fb7c2'; g.fillRect(x + 30 + j * 164, y + 70, 126, 170); g.fillStyle = '#a3222a'; g.fillRect(x + 50 + j * 164, y + 290, 84, 130); } goods(x + 10, y + 250, 492, 28, P.kirana, 14, 26); }
      else { const pal = P[k], big = k === 'electronics'; for (let q = 0; q < (big ? 3 : 5); q++) { const h = big ? 116 : 68, yy = y + 14 + q * (h + 8); g.fillStyle = 'rgba(40,20,0,.3)'; g.fillRect(x + 6, yy, 500, h); goods(x + 10, yy, 492, h, pal, big ? 110 : k === 'books' ? 13 : 30, h - 6); g.fillStyle = '#6b4a2a'; g.fillRect(x + 4, yy + h, 504, 7); } if (k === 'sweets') { g.fillStyle = '#e8eef0'; g.fillRect(x, y + 330, S, 182); for (let j = 0; j < 8; j++) { g.fillStyle = pick(r, P.sweets); g.fillRect(x + 12 + j * 62, y + 350, 52, 56); } } }
      if (!['office', 'barber'].includes(k)) { g.fillStyle = '#5c3c20'; g.fillRect(x, y + 408, S, 104); g.fillStyle = 'rgba(190,215,220,.55)'; g.fillRect(x + 12, y + 420, S - 24, 56); goods(x + 16, y + 436, S - 32, 38, P[k] || P.sweets, 26, 34); }
      g.fillStyle = L; g.fillRect(x, y, S, S); ge.drawImage(c, x, y, S, S, x / 2, y / 2, S / 2, S / 2);
    } g.restore();
  }
  return { map: tex(c), glow: tex(e), cell: (k) => { const i = KIND[k], x = i % 4 / 4, y = 1 - Math.floor(i / 4) / 4; return [x + .002, y - .248, x + .248, y - .002]; } };
}
/** One-off board texture for landmarks. */
export function board(lines, bg, fg, w = 1024, h = 256) {
  const [c, g] = canvas(w * SHEET.k, h * SHEET.k); g.scale(SHEET.k, SHEET.k); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length;
  lines.forEach((t, i) => { const px = n === 1 ? h * .46 : i ? h * .2 : h * .36, y = n === 1 ? h * .55 : i ? h * .8 : h * .42; g.font = `800 ${px}px ${HI}`; const m = g.measureText(t).width; if (m > w - 60) g.font = `800 ${px * (w - 60) / m}px ${HI}`; g.fillText(t, w / 2, y); }); return tex(c);
}
export { canvas, tex };
