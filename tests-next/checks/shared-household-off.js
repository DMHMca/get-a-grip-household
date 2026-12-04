// CHECK: shared-household-off
// The "Shared household" switch (4 Dec 2026): Off puts the whole household side away (scope row, whose-lists switch, Household/Personal and For me / For Josh,
// household categories and tasks, household sync) while keeping Brainstorm and Regular payments. Nothing is deleted; On brings it all back.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0}));
 localStorage.setItem('gagn.household.doc.v2',JSON.stringify({tasks:[{id:'h1',text:'Household gutter',size:'small',area:'house',to:0,by:0,done:false,n:1,updated:'2026-12-01T00:00:00Z'}],gone:[],day:{},cats:[]}));});
await p.goto(B+'tasks.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.activities.push({id:'w',name:'Work',created:n,updated:n});S.tasks.push({id:'p1',text:'Personal report',activityId:'w',created:n,updated:n});GAGH.commit();});
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
console.log('1 on: scope row and whose switch show:',await p.locator('.scopeseg').count(),await p.locator('.whoseb').count(),'| both tasks listed:',(await p.locator('.list').innerText()).includes('Household gutter'),(await p.locator('.list').innerText()).includes('Personal report'));
// switch off from the menu
await p.locator('.menubtn').click();await p.waitForTimeout(200);
await p.locator('.sheet .btn',{hasText:/^Off$/}).first().click();await p.waitForTimeout(500);
console.log('2 off: scope row and whose switch gone:',await p.locator('.scopeseg').count(),await p.locator('.whoseb').count());
const txt=await p.locator('.list').innerText();
console.log('3 off: household task hidden, personal shown:',!txt.includes('Household gutter'),txt.includes('Personal report'));
await p.locator('.navscroll button',{hasText:'Categories'}).first().click();await p.waitForTimeout(300);
console.log('4 off: categories show no household ones and no labels:',(await p.locator('.arow').allInnerTexts()).map(x=>x.replace(/\s+/g,' ')).join(' ; '),'| tags:',await p.locator('.kindtag').count());
// new task while off: no household row; goes personal and never to the shared list
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(200);
await p.locator('.plusbtn').click();await p.waitForTimeout(250);
console.log('5 off: new task has no Household/Personal row:',await p.locator('.ww .sb').count(),'| category choice:',await p.locator('.ww select').count());
await p.fill('#sheetin','Solo task');await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(1200);
const doc=await p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.doc.v2')));
console.log('6 off: nothing reaches the household list:',!JSON.stringify(doc).includes('Solo task'),'| household task still there:',doc.tasks.some(t=>t.id==='h1'));
// back on
await p.locator('.menubtn').click();await p.waitForTimeout(200);await p.locator('.sheet .btn',{hasText:/^On$/}).first().click();await p.waitForTimeout(800);
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
const t2=await p.locator('.list').innerText();
console.log('7 on again: scope row back:',await p.locator('.scopeseg').count(),'| household task back:',t2.includes('Household gutter'),'| solo task kept:',t2.includes('Solo task'));
// planning side
await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));l.hhOff=true;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));});
await p.goto(B+'?home=1');await p.waitForTimeout(600);
const steps=await p.locator('.steps button').allInnerTexts();
console.log('8 planning, off: steps:',steps.map(x=>x.replace(/\s+/g,' ')).join(' | '),'| Share out hidden:',!steps.join(' ').includes('Share out'),'| Regular payments kept:',steps.join(' ').includes('Regular payments'));
console.log('errors',JSON.stringify(errs));
await b.close();})();
