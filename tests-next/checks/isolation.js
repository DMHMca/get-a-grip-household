// CHECK: isolation. The live app and the preview share one web address, so this proves they cannot read or change each other's data.
const {chromium}=require('playwright');
const LIVE='http://localhost:8765/get-a-grip-household/',NEXT=LIVE+'next/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:900}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const keys=()=>p.evaluate(()=>Object.keys(localStorage).sort());
const dump=()=>p.evaluate(()=>{const o={};Object.keys(localStorage).forEach(k=>o[k]=localStorage.getItem(k));return JSON.stringify(o);});
// live app: set up a phone owner and add a task
await p.goto(LIVE+'index.html?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0}));});
await p.goto(LIVE+'tasks.html');await p.waitForTimeout(800);
await p.evaluate(()=>{const n=GAGH.iso();GAGH.S.tasks.push({id:'liveonly',text:'Live only task',created:n,updated:n});GAGH.commit();});
const liveKeys=await keys();const liveDump=await dump();
console.log('1 live keys:',liveKeys.join(', '));
// preview: must start empty and must not see the live task
await p.goto(NEXT+'index.html?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0}));});
await p.goto(NEXT+'tasks.html');await p.waitForTimeout(800);
const seen=await p.evaluate(()=>JSON.stringify(GAGH.S.tasks.map(t=>t.text)));
console.log('2 preview sees the live task:',/Live only/.test(seen),'| its tasks:',seen);
await p.evaluate(()=>{const n=GAGH.iso();GAGH.S.tasks.push({id:'nextonly',text:'Preview only task',created:n,updated:n});GAGH.commit();});
const allKeys=await keys();
console.log('3 preview keys all start gagn.:',allKeys.filter(k=>/^gagn\./.test(k)).length,'| live keys untouched:',liveKeys.every(k=>allKeys.includes(k)));
console.log('4 live data unchanged by the preview:',await p.evaluate((d)=>{const o=JSON.parse(d);return Object.keys(o).every(k=>localStorage.getItem(k)===o[k]);},liveDump));
// back to live: it must not see the preview task
await p.goto(LIVE+'tasks.html');await p.waitForTimeout(800);
const back=await p.evaluate(()=>JSON.stringify(GAGH.S.tasks.map(t=>t.text)));
console.log('5 live sees the preview task:',/Preview only/.test(back),'| its tasks:',back);
const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistrations();return r.map(x=>x.scope);});
console.log('6 service worker scopes:',JSON.stringify(sw));
console.log('errors',JSON.stringify(errs));
await b.close();})();
