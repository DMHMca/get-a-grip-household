// CHECK: wall-planner-switch
// The wall planner has its own switch: Off sends the planning page to Getting a grip even with Shared household On; On brings it back.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'tasks.html');await p.waitForTimeout(800);
await p.evaluate(()=>{const k='gagn.household.local.v2';const l=JSON.parse(localStorage.getItem(k)||'{}');l.kind='computer';l.whoSet=true;l.me=0;l.wallOff=true;l.hhOff=false;localStorage.setItem(k,JSON.stringify(l));});
await p.goto(B+'index.html');await p.waitForTimeout(1000);
console.log('planning page redirected to tasks:',/tasks\.html/.test(p.url()));
console.log('no Planning link on header:',await p.locator('a[href*="side=plan"]').count()===0);
await p.goto(B+'index.html?plan=1#settings');await p.waitForTimeout(800);
console.log('settings still reachable:',/index\.html/.test(p.url()));
await p.evaluate(()=>{const k='gagn.household.local.v2';const l=JSON.parse(localStorage.getItem(k));l.wallOff=false;localStorage.setItem(k,JSON.stringify(l));});
await p.goto(B+'index.html?home=1');await p.waitForTimeout(800);
console.log('wall planner back when On:',/index\.html/.test(p.url()));
const c2=await b.newContext({viewport:{width:1280,height:800}});const q=await c2.newPage();await c2.route('**/household-store.*/**',r=>r.abort());
await q.goto(B+'tasks.html');await q.waitForTimeout(600);await q.evaluate(()=>{sessionStorage.setItem('nowall','1');const k='gagn.household.local.v2';const l=JSON.parse(localStorage.getItem(k)||'{}');delete l.wallOff;l.kind='computer';l.whoSet=true;l.me=0;localStorage.setItem(k,JSON.stringify(l));});
await q.goto(B+'index.html?home=1');await q.waitForTimeout(800);
console.log('a device that never chose has the wall planner Off:',/tasks\.html/.test(q.url()));
console.log('errors',JSON.stringify(errs));await b.close();})();
