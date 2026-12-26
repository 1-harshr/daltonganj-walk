// Holds the loader at set points and saves pictures: node tools/loader_shots.mjs <outdir>
import { chromium } from 'playwright-core';
const out = process.argv[2] || 'shots', b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [n, w, h] of [['wide', 1440, 860], ['tall', 390, 844], ['land', 844, 390]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.route('**/src/main.js*', r => r.abort()); await p.goto('http://localhost:5199/');
  for (const v of n === 'wide' ? [0, .25, .5, .75, 1] : [.5]) { await p.evaluate(v => { document.querySelector('#title').style.setProperty('--p', v); document.querySelectorAll('#load li').forEach((s, i) => s.classList.toggle('on', v >= i / 4)); }, v); await p.waitForTimeout(1900); await p.screenshot({ path: `${out}/loader_${n}_${v * 100}.png` }); }
  await p.close();
}
const p = await b.newPage({ viewport: { width: 1440, height: 860 } }); p.on('pageerror', e => console.log('ERR', e.message)); const seen = []; await p.goto('http://localhost:5199/'); const t = Date.now();
while (Date.now() - t < 120000) { const s = await p.evaluate(() => [getComputedStyle(document.querySelector('#title')).getPropertyValue('--p'), document.querySelector('#title').className]); if (s[0] !== seen.at(-1)) seen.push(s[0]); if (s[1] === 'ready') break; await p.waitForTimeout(50); }
console.log('ready after', Date.now() - t, 'ms; progress', seen.map(v => (+v).toFixed(2)).join(' ')); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/loader_ready.png` }); await p.click('#go'); await p.waitForTimeout(500); console.log('started', await p.evaluate(() => document.querySelector('#title').hidden)); await b.close();
