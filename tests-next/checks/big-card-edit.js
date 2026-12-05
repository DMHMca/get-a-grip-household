// CHECK: big-card-edit
// A big task on the Big list always opens the SAME Edit task screen wherever you tap the card (no half-version inline card); on that screen Subtasks come first (open when there are some),
// there is no attach-existing drop-down, and Create or paste a list is a closed heading below it.
const {chromium,devices}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.tasks.push({id:'big1',text:'Sell the old laptops',size:'big',created:n,updated:n},{id:'x1',text:'A loose small task',created:n,updated:n});['List the first','List the second','Pack them'].forEach((x,i)=>S.tasks.push({id:'s'+i,text:x,parent:'big1',done:i<1?n:null,created:n,updated:n}));GAGH.commit();});
await p.locator('.navscroll button',{hasText:'Big'}).first().tap();await p.waitForTimeout(300);
for(const [where,loc] of [['the title','.bcard .tt span'],['the progress line','.bcard small:has-text("subtasks done")'],['the progress bar','.bcard .pb']]){
  await p.locator(loc).first().tap();await p.waitForTimeout(400);
  const info=await p.evaluate(()=>({full:!!document.querySelector('.sheet.full'),title:(document.querySelector('.fhead .ft')||{}).textContent,heads:[...document.querySelectorAll('.ahm')].map(x=>x.textContent.replace(/\s+/g,' ').trim().slice(0,20)),subsOpen:!!document.querySelector('#subadd')&&document.getElementById('subadd').getBoundingClientRect().height>0}));
  console.log('tap on '+where+': Edit task screen:',info.full&&info.title==='Edit task','| sections:',info.heads.join(' / '),'| Subtasks open:',info.subsOpen);
  await p.getByRole('button',{name:'Cancel',exact:true}).tap();await p.waitForTimeout(300);
}
console.log('no inline Thinking box left on the list:',await p.locator('textarea.thinking').count()===0);
await p.locator('.bcard .tt span').first().tap();await p.waitForTimeout(400);
console.log('no attach-existing drop-down in Subtasks (owner: confusing):',await p.locator('select[aria-label^="Attach an existing task"]').count()===0);
await p.getByRole('button',{name:'Cancel',exact:true}).tap().catch(()=>{});await p.waitForTimeout(300);
await p.getByRole('button',{name:'Open “List the first”'}).first().tap().catch(()=>{});
await p.locator('.bcard .tt span').first().tap();await p.waitForTimeout(400);
await p.getByRole('button',{name:/Open “List the first”/}).tap();await p.waitForTimeout(500);
console.log('a finished subtask still shows Wait:',(await p.locator('.ahm').allInnerTexts()).map(x=>x.replace(/\s+/g,' ')).join(' / '));
console.log('errors',JSON.stringify(errs));await b.close();})();
