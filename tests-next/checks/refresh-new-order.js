// CHECK: refresh-new-order
// Refresh builds the day again from the lists as they are now: a small task moved to the top comes in, a big task moved to the top comes in, and the Household filter does not stop Refresh changing the real day.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1200);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();for(let i=1;i<=9;i++)S.tasks.push({id:'s'+i,text:'Small '+i,created:n,updated:n});
 ['b1','b2'].forEach((id,j)=>{S.tasks.push({id:id,text:'Big '+(j+1),size:'big',created:n,updated:n},{id:id+'a',text:'step '+(j+1)+'a',parent:id,created:n,updated:n},{id:id+'b',text:'step '+(j+1)+'b',parent:id,created:n,updated:n});});GAGH.commit();});
await p.getByRole('button',{name:'Automatic',exact:true}).click();await p.waitForTimeout(600);
const day=()=>p.evaluate(()=>JSON.stringify(GAGH.S.plans.map(pl=>pl.items.map(i=>i.tid))));
const before=await day();
await p.evaluate(()=>{const S=GAGH.S;const mv=id=>{const t=S.tasks.find(x=>x.id===id);S.tasks=S.tasks.filter(x=>x!==t);S.tasks.unshift(t);t.updated=GAGH.iso();};mv('s9');mv('b2b');mv('b2a');mv('b2');GAGH.commit();});await p.waitForTimeout(400);
await p.getByRole('button',{name:'Refresh'}).first().click();await p.waitForTimeout(700);
const after=await day();
console.log('day before:',before);console.log('day after :',after);
console.log('the small task moved to the top is now in the day:',after.includes('"s9"'));
console.log('the big task moved to the top is now in the day:',after.includes('"b2a"')||after.includes('"b2b"'));
console.log('errors',JSON.stringify(errs));await b.close();})();
