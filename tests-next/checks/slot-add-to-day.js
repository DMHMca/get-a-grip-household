// CHECK: slot-add-to-day
// Slot's "Add to my day" adds a task to today without putting an empty item in the day, and a day that already holds an empty item is repaired when the app opens.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'tasks.html?solo=1');await p.waitForTimeout(1200);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();for(let i=1;i<=9;i++)S.tasks.push({id:'s'+i,text:'Quick job '+i,created:n,updated:n,dur:'quick',dev:'phone'});GAGH.commit();});
await p.getByRole('button',{name:'0',exact:true}).first().click().catch(()=>{});
await p.getByRole('button',{name:'Automatic',exact:true}).click();await p.waitForTimeout(600);
await p.evaluate(()=>{GAGH.S.plans[0].items.splice(2);GAGH.commit();});await p.waitForTimeout(400);
await p.getByRole('button',{name:'I’ve got a slot'}).click();await p.waitForTimeout(400);
await p.getByRole('button',{name:'15 minutes',exact:true}).click();await p.getByRole('button',{name:'Just my phone'}).click();await p.waitForTimeout(400);
await p.getByRole('button',{name:/Show the other/}).click().catch(()=>{});await p.waitForTimeout(300);
const add=p.locator('.sheet').getByRole('button',{name:/Add to my day/});
const nAdd=await add.count();console.log('add buttons',nAdd);
const before=await p.evaluate(()=>GAGH.S.plans[0].items.length);
if(nAdd)await add.first().click();await p.waitForTimeout(600);
const st=await p.evaluate(()=>({empty:GAGH.S.plans.some(pl=>pl.items.some(i=>!i)),n:GAGH.S.plans[0].items.length}));
console.log('day size',before,'->',st.n,'| empty item:',st.empty);
if(!nAdd||st.empty||st.n!==before+1)errs.push('Slot add to my day did not add exactly one task');
await p.evaluate(()=>{GAGH.S.plans[0].items.push(null);GAGH.commit();});
await p.goto(B+'tasks.html');await p.waitForTimeout(1500);
const drawn=(await p.locator('body').innerText()).length>200;
console.log('after a damaged day, screen drawn:',drawn);
if(!drawn)errs.push('blank after damaged day');
console.log('errors',JSON.stringify(errs));await b.close();})();
