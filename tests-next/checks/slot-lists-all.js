// CHECK: slot-lists-all
// Slot lists every task that fits the spare time, including tasks already in today's day (marked "In your day"); only tasks not yet in the day have Add to my day.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1200);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();for(let i=1;i<=9;i++)S.tasks.push({id:'s'+i,text:'Quick job '+i,created:n,updated:n,dur:'quick',dev:'phone'});GAGH.commit();});
await p.getByRole('button',{name:'Automatic',exact:true}).click();await p.waitForTimeout(600);
await p.getByRole('button',{name:'I’ve got a slot'}).click();await p.waitForTimeout(400);
await p.getByRole('button',{name:'15 minutes',exact:true}).click();await p.getByRole('button',{name:'Just my phone'}).click();await p.waitForTimeout(400);
await p.getByRole('button',{name:/Show the other/}).click().catch(()=>{});await p.waitForTimeout(300);
const t=await p.locator('.sheet').innerText();
console.log('heading:',(t.match(/(First \d+ of \d+ that fit|\d+ tasks? fits?)/)||[''])[0]);
const inDay=(t.match(/In your day/g)||[]).length,addBtns=await p.getByRole('button',{name:/Add to my day/}).count();
console.log('all nine are listed:',(t.match(/Quick job \d/g)||[]).length===9,'| marked in your day:',inDay,'| with Add to my day:',addBtns);
console.log('errors',JSON.stringify(errs));await b.close();})();
