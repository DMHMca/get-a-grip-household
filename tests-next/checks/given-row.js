// CHECK: given-row
// A "Given to Josh · n to do · n done" row under the scope buttons on Big, Small and Master (and "Given to Lauren" on Josh's phone); tapping it opens their list; it counts done tasks.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const me of [0,1]){
  const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
  await p.goto(B+'tasks.html');await p.waitForTimeout(600);
  await p.evaluate((me)=>{const k='gagn.household.local.v2';const l=JSON.parse(localStorage.getItem(k)||'{}');l.kind='phone';l.whoSet=true;l.me=me;l.hhOff=false;l.wallOff=true;localStorage.setItem(k,JSON.stringify(l));
    const o=1-me,n=new Date().toISOString();localStorage.setItem('gagn.household.doc.v2',JSON.stringify({tasks:[{id:'a',text:'One',size:'small',area:'wild',to:o,done:false,updated:n},{id:'b',text:'Two',size:'small',area:'wild',to:o,done:false,updated:n},{id:'c',text:'Three',size:'small',area:'wild',to:o,done:n,updated:n}],gone:[],day:{},cats:[],triage:[]}));},me);
  await p.goto(B+'tasks.html');await p.waitForTimeout(1200);
  const other=me===0?'Josh':'Lauren';
  await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
  const row=p.locator('.givenrow');
  console.log('phone of '+(me===0?'Lauren':'Josh')+': row text:',(await row.innerText()).trim(),'| expected "Given to '+other+' · 2 to do · 1 done"');
  await row.click();await p.waitForTimeout(400);
  const t=await p.locator('body').innerText();
  console.log('  opens '+other+'’s list with the done task visible:',t.includes('One')&&t.includes('Three'));
  await c.close();}
console.log('errors',JSON.stringify(errs));await b.close();})();
