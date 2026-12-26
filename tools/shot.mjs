import {chromium} from 'playwright-core';
const [,,url,out,w=1500,h=1000]=process.argv;
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});const seen=new Set();p.on('console',m=>{const t=m.text().slice(0,600);if(/vite|favicon|404/.test(t)||seen.has(t)||seen.size>12)return;seen.add(t);console.log(t)});p.on('pageerror',e=>seen.has(e.message)||seen.add(e.message)&&console.log('ERR',e.stack));
await p.goto(url);await p.waitForFunction(()=>document.title==='done',null,{timeout:90000}).catch(()=>console.log('timeout'));await p.waitForTimeout(900);await p.screenshot({path:out});await b.close();
