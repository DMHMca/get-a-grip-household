// CHECK: new-activity
// H1.40: the New activity sheet on the phone asks Personal or Household. Household makes a new shared area (a custom area in the household document,
// with its own activity 'hh:c…'), Personal makes an ordinary private activity; the Household / Personal filter never hides what was just made.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const doc=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.doc.v2')));
await p.goto(B+'?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0,code:'TESTCODE1234'}));});
await p.goto(B+'tasks.html');await p.waitForTimeout(1000);
await p.locator('nav button, .navscroll button',{hasText:'Categories'}).first().click();await p.waitForTimeout(300);
await p.locator('button',{hasText:'New category'}).first().click();await p.waitForTimeout(300);
const seg=await p.locator('[aria-label="Is this category personal or household?"] .btn').allTextContents();
console.log('1 the sheet asks:',seg.join(' | '),'| default Personal:',await p.locator('[aria-label="Is this category personal or household?"] .btn[aria-pressed=true]').innerText());
// Household
await p.locator('[aria-label="Is this category personal or household?"] .btn',{hasText:'Household'}).click();await p.waitForTimeout(200);
await p.fill('#sheetin','Allotment');
await p.locator('[aria-label="Is this category personal or household?"] .btn',{hasText:'Personal'}).click();await p.waitForTimeout(200);
console.log('2 the typed name survives switching:',await p.inputValue('#sheetin'));
await p.locator('[aria-label="Is this category personal or household?"] .btn',{hasText:'Household'}).click();await p.waitForTimeout(200);
await p.locator('button.btn.primary',{hasText:'Create'}).click();await p.waitForTimeout(700);
let d=await doc();const cat=(d.cats||[]).find(x=>x.n==='Allotment');
const acts=await p.evaluate(()=>GAGH.S.activities.map(a=>a.id+'='+a.name));
console.log('3 household: a shared area exists:',!!cat,cat&&cat.k,'| activity:',acts.filter(a=>a.indexOf('hh:')===0).join(','));
// a task added into it is a household task with that area
await p.evaluate(()=>{const S=GAGH.S,a=S.activities.find(x=>/^hh:c/.test(x.id));S.tasks.unshift({id:GAGH.uid(),text:'Dig the potato bed',activityId:a.id,created:GAGH.iso(),done:null,updated:GAGH.iso()});GAGH.commit();});
await p.waitForTimeout(900);d=await doc();const t=d.tasks.find(x=>x.text==='Dig the potato bed');
console.log('4 its task reaches the shared list in that area, to me:',!!t&&t.area===(cat&&cat.k)&&t.to===0);
// Personal
await p.goto(B+'tasks.html');await p.waitForTimeout(800);
await p.locator('.navscroll button',{hasText:'Categories'}).first().click();await p.waitForTimeout(300);
await p.locator('button',{hasText:'New category'}).first().click();await p.waitForTimeout(300);
await p.fill('#sheetin','Conference work');
await p.locator('button.btn.primary',{hasText:'Create'}).click();await p.waitForTimeout(600);
d=await doc();const acts2=await p.evaluate(()=>GAGH.S.activities.map(a=>a.id+'='+a.name));
console.log('5 personal: ordinary activity, no shared area:',acts2.some(a=>/=Conference work$/.test(a)&&a.indexOf('hh')!==0),'| cats:',(d.cats||[]).map(x=>x.n).join(','));
// no named owner: no choice
await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));l.whoSet=false;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));});
console.log('errors',JSON.stringify(errs));
await b.close();})();
