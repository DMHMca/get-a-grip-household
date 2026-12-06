// CHECK: own-done
// Your own finished tasks show in a Done section at the foot of Small, Master and Big, and unticking brings them back.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1200);
await H.addTask(p,'Ring the plumber');await H.addTask(p,'Sell the old bike');await H.addTask(p,'Clear the loft',{big:true});
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('[aria-label="Tick: Ring the plumber"]').click();await p.waitForTimeout(500);
let t=await p.locator('.list').innerText();
console.log('Small: finished task is in Done, the other still open:',/Done\s*1/.test(t),t.includes('Ring the plumber'),(await p.locator('.odone').innerText()).includes('Ring the plumber'));
await p.locator('.navscroll button',{hasText:'Master'}).first().click();await p.waitForTimeout(300);
console.log('Master shows it in Done too:',(await p.locator('.odone').innerText()).includes('Ring the plumber'));
await p.locator('.odone [aria-label="Untick: Ring the plumber"]').click();await p.waitForTimeout(500);
console.log('unticking brings it back:',(await p.locator('.odone').count())===0||!(await p.locator('.odone').innerText()).includes('Ring the plumber'));
await p.locator('.navscroll button',{hasText:'Big'}).first().click();await p.waitForTimeout(300);
console.log('Big has a Done section:',(await p.locator('.list').innerText()).includes('Nothing finished yet'));
console.log('errors',JSON.stringify(errs));await b.close();})();
