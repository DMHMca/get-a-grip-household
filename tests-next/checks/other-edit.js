// CHECK: other-edit
// The edit screen for a task in the OTHER person's list has the same headings as Edit task and the choices change the shared list: Wait, Time and equipment, Part of, How often, Date, Details, subtasks.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'tasks.html');await p.waitForTimeout(600);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0,hhOff:false,wallOff:true}));const n=new Date().toISOString();const t=(id,text,o)=>Object.assign({id,text,size:'small',area:'house',to:1,done:false,n:1,updated:n},o);
localStorage.setItem('gagn.household.doc.v2',JSON.stringify({tasks:[t('a','Put up Xmas tree',{r:0}),t('b','Sell Nikon',{size:'big',r:0})],gone:[],day:{},cats:[],triage:[]}));});
const doc=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.doc.v2')));
await p.goto(B+'tasks.html');await p.waitForTimeout(1000);
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('.givenrow',{hasText:'Josh'}).click();await p.waitForTimeout(400);
const open=async(txt)=>{await p.locator('.rowtext',{hasText:txt}).first().click();await p.waitForTimeout(400);await H.expand(p);};
await open('Put up Xmas');
console.log('headings:',(await p.locator('.sheet.full .ahm').allInnerTexts()).map(x=>x.split('\n')[0]).join(' / '));
await p.fill('#sheetnotes','Ring the loft man');
await p.locator('input[name=odur][value="30"]').check();
await p.selectOption('select[aria-label=Repeats]','month');
const d5=new Date(Date.now()+5*864e5).toISOString().slice(0,10);await p.locator('input[aria-label="Due date"]').fill(d5);await p.locator('input[aria-label="Due date"]').dispatchEvent('change');
await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(600);
let d=await doc();let x=d.tasks.find(t=>t.id==='a');
console.log('saved notes/dur/rep/due:',x.notes==='Ring the loft man',x.dur==='30',x.rep==='month',x.due===d5);
await open('Put up Xmas');
await p.selectOption('select[aria-label="Part of a big task"]',{label:'Sell Nikon'});await p.waitForTimeout(600);
d=await doc();x=d.tasks.find(t=>t.id==='a');console.log('part of the big task:',x.parent==='b');
await p.locator('.givenrow',{hasText:'Josh'}).click().catch(()=>{});await p.waitForTimeout(300);
await open('Sell Nikon');
await p.getByRole('button',{name:'For a week'}).click();await p.waitForTimeout(600);
d=await doc();x=d.tasks.find(t=>t.id==='b');console.log('wait for a week saved:',!!x.wait&&x.wait>new Date().toISOString().slice(0,10));
// the Whose and where block is there, and Lauren | Josh hands the task over
await p.locator('.givenrow',{hasText:'Josh'}).click().catch(()=>{});await p.waitForTimeout(300);
await open('Sell Nikon');
console.log('whose and where block present:',await p.locator('.sheet.full .ww .sb',{hasText:'Household'}).count()===1,await p.locator('.sheet.full .ww .sb',{hasText:'Lauren'}).count()===1);
await p.locator('.sheet.full .ww .sb',{hasText:'Lauren'}).click();await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(900);
d=await doc();x=d.tasks.find(t=>t.id==='b');console.log('handed to Lauren with the block:',x.to===0);
console.log('errors',JSON.stringify(errs));await b.close();})();
