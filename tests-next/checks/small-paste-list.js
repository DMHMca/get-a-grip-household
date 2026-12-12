// CHECK: small-paste-list
// The Small tasks tab has a visible Create or paste a list button; pasting lines there makes separate top-level small tasks (not subtasks).
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
const fail=m=>{errs.push(m);console.log('FAIL',m);};
await p.goto(B+'tasks.html?solo=1');await p.waitForTimeout(1200);
await p.locator('nav button',{hasText:'Small'}).first().click();await p.waitForTimeout(400);
await p.getByRole('button',{name:'Small tasks'}).first().click().catch(()=>{});await p.waitForTimeout(300);
const btn=p.getByRole('button',{name:'Create or paste a list'});
console.log('Button on the Small tasks tab:',await btn.count()>0);if(!await btn.count())fail('no button');
await btn.first().click();await p.waitForTimeout(400);
await p.locator('#bulkin').fill('Buy stamps\nPost the parcel\nRing the dentist');
await p.getByRole('button',{name:'Turn lines into tasks'}).click();await p.waitForTimeout(500);
await p.getByRole('button',{name:'Done'}).first().click();await p.waitForTimeout(400);
const r=await p.evaluate(()=>['Buy stamps','Post the parcel','Ring the dentist'].map(n=>{const t=GAGH.S.tasks.find(x=>x.text===n);return t?[!t.parent,!t.reg,t.size||'small']:null;}));
console.log('Made as separate small tasks:',JSON.stringify(r));
if(r.some(x=>!x||!x[0]||!x[1]||x[2]!=='small'))fail('not top-level small tasks');
const shown=await p.locator('.list').innerText();
console.log('Shown on the Small list:',/Buy stamps/.test(shown)&&/Ring the dentist/.test(shown));
if(!(/Buy stamps/.test(shown)&&/Ring the dentist/.test(shown)))fail('not shown');
console.log('errors',JSON.stringify(errs));await b.close();})();
