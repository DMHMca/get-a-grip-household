// CHECK: solo-link
// The one-time link ?solo=1 sets a device up for one person with the household side put away, and opens Getting a grip (phone: Today; computer too).
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [name,vp] of [['phone',{width:390,height:844}],['computer',{width:1280,height:800}]]){
  const c=await b.newContext({viewport:vp});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await c.route('**/household-store.*/**',r=>r.abort());
  await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
  const l=await p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.local.v2')));
  console.log(name+': landed on',p.url().replace(B,''),'| off:',l.hhOff,'| kind:',l.kind,'| title:',(await p.locator('.htitle').first().innerText()).trim());
  console.log(name+': no whose question, no scope row, no whose switch:',await p.locator('text=Whose').count()===0,await p.locator('.scopeseg').count()===0,await p.locator('.whoseb').count()===0);
  console.log(name+': header says:',(await p.locator('.apphead,.headrow').allInnerTexts()).join(' / ').replace(/\s+/g,' ').slice(0,90));
  await c.close();}
console.log('errors',JSON.stringify(errs));await b.close();})();
