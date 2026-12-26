// node tools/sheet.mjs out.jpg name name ...   joins shots/name.png into one labelled picture
import { chromium } from 'playwright-core'; import { readFileSync } from 'fs';
const [, , out, ...n] = process.argv, b = await chromium.launch({ channel: 'chrome', headless: true }), p = await b.newPage({ viewport: { width: 1800, height: Math.ceil(n.length / 2) * 514 } });
await p.setContent('<body style="margin:0;display:grid;grid-template-columns:900px 900px">' + n.map(x => `<div style="position:relative"><img style="width:900px;display:block" src="data:image/png;base64,${readFileSync(`shots/${x}.png`, 'base64')}"><b style="position:absolute;left:4px;top:4px;background:#000;color:#fff;font:16px sans-serif">${x}</b></div>`).join(''));
await p.waitForTimeout(300); await p.screenshot({ path: out, type: 'jpeg', quality: 88 }); await b.close();
