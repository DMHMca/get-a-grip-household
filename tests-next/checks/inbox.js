// CHECK: inbox
// The Get a grip inbox, app side (4 Dec 2026). The worker is the REAL worker/inbox-worker.js with a pretend database, wired in by intercepting the network calls.
// Items sent "from Claude" (the worker's add route, same as the connector's add_task) wait in the inbox; the app lists them with a dot on the menu button,
// Add as a task opens the New task screen filled in and clears the item when saved, Dismiss clears it, a wrong key is refused, the connector address can be pasted.
const {chromium}=require('playwright');
const fs=require('fs'),os=require('os'),path=require('path');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{
  const tmp=path.join(os.tmpdir(),'gagh-inbox-'+process.pid+'.mjs');fs.copyFileSync(path.join(__dirname,'..','..','worker','inbox-worker.js'),tmp);
  const W=await import(require('url').pathToFileURL(tmp).href);fs.unlinkSync(tmp);
  const kv=new Map();const KV={async get(k,t){const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v;},async put(k,v){kv.set(k,v);},async delete(k){kv.delete(k);},async list({prefix,limit}){return {keys:[...kv.keys()].filter(k=>k.startsWith(prefix||'')).slice(0,limit||1000).map(name=>({name}))};}};
  const KEY='k'.repeat(12)+'Z'.repeat(12);const env={INBOX:KV,INBOX_KEY:KEY};
  const call=(p,method,body,key)=>W.default.fetch(new Request('https://gag-inbox.dmhmca-apps.workers.dev'+p,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+(key||KEY)},body:body?JSON.stringify(body):undefined}),env);
  const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await c.route('**/household-store.*/**',r=>r.abort());
  await c.route('https://gag-inbox.dmhmca-apps.workers.dev/**',async route=>{
    const rq=route.request(),origin=rq.headers()['origin']||'';
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'Content-Type,Authorization,X-Key'};
    if(rq.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
    const r=await W.default.fetch(new Request(rq.url(),{method:rq.method(),headers:{Origin:'https://dmhmca.github.io','Content-Type':'application/json',Authorization:rq.headers()['authorization']||''},body:['GET','HEAD'].includes(rq.method())?undefined:rq.postData()}),env);
    route.fulfill({status:r.status,headers:{...cors,'content-type':'application/json'},body:await r.text()});});
  // two items sent "from Claude" before the app is connected
  await call('/add','POST',{title:'Book the boiler service',details:'Ask for a morning slot.\nRef 4471',subtasks:['Find the number','Ring them'],source:'Claude chat'});
  await call('/add','POST',{title:'Look up the loft insulation grant',source:'Claude Code'});
  await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
  const navs=await p.locator('.navscroll button').allInnerTexts();
  console.log('1 bottom bar order, Special Tasks in it, Master last:',navs.map(x=>x.trim()).join(' | '));
  await p.locator('.navscroll button',{hasText:'Special'}).click();await p.waitForTimeout(300);await p.locator('.spmenu button',{hasText:'AI Inbox'}).click();await p.waitForTimeout(400);
  await p.fill('#ibkey','not a key');await p.getByRole('button',{name:'Connect the inbox'}).click();await p.waitForTimeout(500);
  console.log('2 rubbish is refused:',(await p.locator('[role=status]').first().innerText()));
  await p.fill('#ibkey','https://gag-inbox.dmhmca-apps.workers.dev/mcp/'+'w'.repeat(24));await p.getByRole('button',{name:'Connect the inbox'}).click();await p.waitForTimeout(700);
  console.log('3 a wrong key is refused:',(await p.locator('[role=status]').first().innerText()));
  await p.fill('#ibkey','https://gag-inbox.dmhmca-apps.workers.dev/mcp/'+KEY);await p.getByRole('button',{name:'Connect the inbox'}).click();await p.waitForTimeout(1200);
  const list=await p.locator('.ibitem').allInnerTexts();
  console.log('4 pasting the connector address connects, items listed:',list.length,'|',list.map(x=>x.split('\n')[0]).join(' ; '));
  console.log('4b details and steps shown:',list[0].includes('Ref 4471'),list[0].includes('Ring them'),'| source shown:',list[0].includes('Claude chat'));
  console.log('5 key kept on the device, not elsewhere:',await p.evaluate(()=>localStorage.getItem('gagn.inbox.key')&&localStorage.getItem('gagn.inbox.key').length));
  // add as a task
  await p.getByRole('button',{name:'Add as a task: Book the boiler service'}).click();await p.waitForTimeout(500);
  console.log('6 New task screen filled in:',await p.inputValue('#sheetin'),'|',await p.inputValue('#nidetails').then(x=>x.replace(/\n/g,' / ')),'| steps carried over:',(await p.locator('.sheet').innerText()).includes('2 to add'));
  await p.locator('.ww select').selectOption('');await p.locator('.sb',{hasText:'Big'}).click();await p.waitForTimeout(200);
  await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(1500);
  const t=await p.evaluate(()=>{const S=GAGH.S;const x=S.tasks.find(t=>t.text==='Book the boiler service');return x&&{size:x.size,notes:x.notes,subs:S.tasks.filter(s=>s.parent===x.id).map(s=>s.text)};});
  console.log('7 saved as a big task with details and steps:',JSON.stringify(t));
  const left=await (await call('/list','GET')).json();
  console.log('8 cleared from the inbox once saved; one left:',left.items.map(i=>i.title).join(' | '));
  // dismiss
  console.log('9 dot on the Special Tasks button while something waits:',await p.locator('.navscroll button .ibdot').count());
  await p.locator('.navscroll button',{hasText:'Special'}).click();await p.waitForTimeout(300);await p.locator('.spmenu button',{hasText:'AI Inbox'}).click();await p.waitForTimeout(800);
  await p.getByRole('button',{name:/^Dismiss: Look up/}).click();await p.waitForTimeout(1200);
  const left2=await (await call('/list','GET')).json();
  console.log('10 dismissed: inbox now',left2.items.length,'| app says:',(await p.locator('.list').innerText()).includes('Nothing is waiting'));
  console.log('11 help text is on the page:',(await p.locator('.list').innerText()).includes('add to inbox'));
  // a date sent with the item (due, YYYY-MM-DD): the worker keeps a good one, drops a bad one, and the New task screen arrives with it filled in
  await call('/add','POST',{title:'Test the backup restore',due:'2027-03-15',source:'Claude chat'});
  await call('/add','POST',{title:'Bad date item',due:'next tuesday'});
  await call('/add','POST',{title:'Impossible date item',due:'2027-02-31'});
  const dl=(await (await call('/list','GET')).json()).items;
  console.log('12 worker keeps a good date, drops bad ones:',dl.map(i=>i.title+'='+(i.due||'none')).join(' | '));
  await p.locator('.navscroll button',{hasText:'Special'}).click();await p.waitForTimeout(300);await p.locator('.spmenu button',{hasText:'AI Inbox'}).click();await p.waitForTimeout(500);
  await p.getByRole('button',{name:'Check now'}).click();await p.waitForTimeout(1000);
  console.log('13 inbox page shows the date:',(await p.locator('.ibitem',{hasText:'Test the backup restore'}).innerText()).includes('Date:'));
  await p.getByRole('button',{name:'Add as a task: Test the backup restore'}).click();await p.waitForTimeout(500);
  console.log('14 New task screen has the date filled in:',(await p.locator('.sheet').innerText()).replace(/\s+/g,' ').match(/Date[^A-Z]{0,20}[0-9A-Za-z ]{0,12}/)[0]);
  await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(1200);
  console.log('15 saved with the due date:',await p.evaluate(()=>{const x=GAGH.S.tasks.find(t=>t.text==='Test the backup restore');return x&&x.due;}));
  // Edit screen: Date comes first among the headings
  await p.locator('.navscroll button',{hasText:'Special'}).first().click();await p.waitForTimeout(300);await p.locator('.spmenu button',{hasText:'AI Inbox'}).click();await p.waitForTimeout(500);await p.locator('.aitaken [aria-label="Edit task: Test the backup restore"]').click();await p.waitForTimeout(500);
  console.log('16 Edit screen: first two headings are:',(await p.locator('.secgrid .ahm > span:first-child').allInnerTexts()).slice(0,3).join(' , '));
  console.log('errors',JSON.stringify(errs));await b.close();})();
