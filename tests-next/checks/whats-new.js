// CHECK: whats-new
// A What’s new page lists the changes in plain words; it is in the three-dot menu, the update strip is small with What’s new beside it, and Today has Refresh, Redo and Slot at the top under the heading "Today".
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1200);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();for(let i=1;i<=3;i++)S.tasks.push({id:'s'+i,text:'Small '+i,created:n,updated:n});GAGH.commit();});
await p.getByRole('button',{name:'Automatic',exact:true}).click();await p.waitForTimeout(600);
console.log('heading is just Today:',(await p.locator('.apphead h1, .htitle').first().innerText()).trim());
const y=async n=>p.locator('.three button',{hasText:new RegExp('^'+n+'$')}).first().boundingBox().then(x=>Math.round(x.y));
const yr=await y('Refresh'),yt=await p.locator('.tile').first().boundingBox().then(x=>Math.round(x.y));
console.log('Refresh is above the first task:',yr<yt,'| Redo and Slot beside it:',Math.abs((await y('Redo'))-yr)<4,Math.abs((await y('Slot'))-yr)<4);
await p.locator('.menubtn').click();await p.waitForTimeout(250);
console.log('menu has What’s new:',await p.locator('.sheet .opt',{hasText:'What’s new'}).count()===1);
await p.locator('.sheet .opt',{hasText:'What’s new'}).click();await p.waitForTimeout(300);
const t=await p.locator('.list').innerText();
console.log('page lists versions:',/N0\.38/.test(t)&&/N0\.37/.test(t),'| says Refresh works again:',/Refresh works properly again/.test(t));
// after an update the small strip shows once
await p.evaluate(()=>localStorage.setItem('gagn.seenVer','N0.1'));await p.goto(B+'tasks.html');await p.waitForTimeout(900);
console.log('Updated-to strip with What’s new:',await p.getByText(/Updated to N0\./).count()===1,await p.getByRole('button',{name:'What’s new'}).count()===1);
await p.getByRole('button',{name:'Dismiss'}).first().click();await p.waitForTimeout(300);
console.log('dismissed:',await p.getByText(/Updated to N0\./).count()===0);
console.log('errors',JSON.stringify(errs));await b.close();})();
