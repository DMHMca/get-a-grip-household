// CHECK: today-new-small
// Today's "Add a new small task" opens the SAME full-screen New small task screen as + on the lists (not the old small pop-up), and saving puts the task at the front of today's day.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();['Clean the oven','Book boiler service','Renew car insurance'].forEach((x,i)=>S.tasks.push({id:'t'+i,text:x,created:n,updated:n}));GAGH.commit();});
await p.getByRole('button',{name:'Automatic'}).click();await p.waitForTimeout(600);
await p.getByRole('button',{name:'Add a new small task'}).click();await p.waitForTimeout(500);
const info=await p.evaluate(()=>({full:!!document.querySelector('.sheet.full'),title:(document.querySelector('.fhead .ft')||{}).textContent,save:!!document.querySelector('.fhead .savebtn'),sections:[...document.querySelectorAll('.ahm')].map(x=>x.textContent.replace(/\s+/g,' ').trim().slice(0,22)),scrim:!!document.querySelector('.scrim')}));
console.log('1 full-screen New small task screen:',JSON.stringify(info),info.full&&info.title==='New small task'&&info.save&&!info.scrim);
await p.fill('#sheetin','Post the parcel');await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(700);
const day=await p.evaluate(()=>{const S=GAGH.S;const pl=S.plans.find(x=>!x.closed)||S.plans[0];return {first:(function(){const it=pl.items[0];const t=S.tasks.find(x=>x.id===it.tid);return t&&t.text;})(),inList:S.tasks.some(t=>t.text==='Post the parcel')};});
console.log('2 saved and put at the front of today:',JSON.stringify(day));
console.log('3 the day shows it:',(await p.locator('body').innerText()).includes('Post the parcel'));
console.log('errors',JSON.stringify(errs));await b.close();})();
