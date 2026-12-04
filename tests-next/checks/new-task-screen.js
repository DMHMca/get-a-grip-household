// CHECK: new-task-screen
// The New task screen: the name is an obvious text box (border, placeholder) and Details can be closed by tapping its heading (it still starts open, pinned).
const {chromium,devices}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(200);
await p.locator('.plusbtn').click();await p.waitForTimeout(400);
const st=await p.evaluate(()=>{const e=document.getElementById('sheetin'),cs=getComputedStyle(e);return {border:cs.borderTopWidth+' '+cs.borderTopStyle,h:Math.round(e.getBoundingClientRect().height),ph:e.placeholder};});
console.log('1 name box looks like a field:',JSON.stringify(st),parseFloat(st.border)>=1&&st.h>=44);
console.log('2 Details starts open:',await p.locator('#nidetails').isVisible());
await p.locator('.ahm',{hasText:'Details'}).click();await p.waitForTimeout(200);
console.log('3 tapping the Details heading closes it:',!(await p.locator('#nidetails').isVisible()));
await p.locator('.ahm',{hasText:'Details'}).click();await p.waitForTimeout(200);
console.log('4 and opens it again:',await p.locator('#nidetails').isVisible());
// the arrow at the right of a heading, and the summary, open and close the section too (owner: "none of the collapse ticks work")
await p.locator('.ac:has(.ahm:has-text("Create or paste a list")) .chev').tap();await p.waitForTimeout(200);
console.log('4b tapping the ARROW opens Create or paste a list:',await p.locator('#nilist').isVisible());
await p.locator('.ac:has(.ahm:has-text("Create or paste a list")) .chev').tap();await p.waitForTimeout(200);
console.log('4c and tapping it again closes it:',!(await p.locator('#nilist').isVisible()));
await p.locator('.ac:has(.ahm:has-text("Subtasks")) .s').tap();await p.waitForTimeout(200);
console.log('4d tapping the summary text opens Subtasks:',await p.locator('#nisubadd').isVisible());
await p.fill('#sheetin','Typed a name');await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(600);
console.log('5 saved:',(await p.evaluate(()=>GAGH.S.tasks.map(t=>t.text))).join(','));
console.log('errors',JSON.stringify(errs));await b.close();})();
