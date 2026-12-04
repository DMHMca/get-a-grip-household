// CHECK: wait-inline
// The Edit task screen's Wait section holds the real Wait choices itself (For a day / week / month, how long, until a date, until another big task is finished), not a single button leading on to another screen.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.tasks.push({id:'a',text:'Get three quotes',size:'big',created:n,updated:n},{id:'b',text:'Paint the fence',size:'big',created:n,updated:n},{id:'s1',text:'Book boiler service',created:n,updated:n});GAGH.commit();});
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('.rowtext',{hasText:'Book boiler service'}).click();await p.waitForTimeout(500);
await H.expand(p);
const btns=await p.locator('.sheet .ac:has(.ahm:has-text("Wait")) button').allInnerTexts();
console.log('1 the Wait section shows the real choices:',btns.map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x&&!/^Wait$|^Pin/.test(x)).join(' | '));
console.log('1b dropdowns for how long / which big task:',await p.locator('select[aria-label="How many"]').count(),await p.locator('select[aria-label="Big task to wait for"]').count(),'| date box:',await p.locator('input[aria-label="Wait until this date"]').count());
await p.fill('#sheetin','Book boiler service (annual)');
await p.getByRole('button',{name:'For a week'}).click();await p.waitForTimeout(700);
const t=await p.evaluate(()=>{const x=GAGH.S.tasks.find(t=>t.id==='s1');return {wait:x.wait,text:x.text};});
const days=Math.round((new Date(t.wait)-new Date(new Date().toISOString().slice(0,10)))/864e5);
console.log('2 For a week: waits',days,'days; edits saved first:',t.text,'| screen closed:',await p.locator('.sheet.full').count()===0);
// open it again: shows status and a way to stop
await p.getByRole('button',{name:'Small',exact:true}).last().click().catch(()=>{});
const sm=await p.evaluate(()=>GAGH.S.tasks.find(t=>t.id==='s1').wait);
console.log('3 errors',JSON.stringify(errs),'| wait set:',!!sm);
console.log('errors',JSON.stringify(errs));await b.close();})();
