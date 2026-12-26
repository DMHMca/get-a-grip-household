// CHECK: ai-tasks
// N0.53: one line per AI project, sent by the AI Tracker to the inbox worker (/lines), shown on a third Small tab and in the shared box on Today (six places, payments first).
// The worker is the REAL worker/inbox-worker.js with a pretend database. Also checks that the send-only key can do nothing else, that inbox items are untouched, and that an unconnected device sees no change.
const {chromium}=require('playwright');
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/',W0='https://gag-inbox.dmhmca-apps.workers.dev';
(async()=>{
  const tmp=path.join(os.tmpdir(),'gagh-ai-'+process.pid+'.mjs');fs.copyFileSync(path.join(__dirname,'..','..','worker','inbox-worker.js'),tmp);
  const W=(await import(tmp)).default;fs.unlinkSync(tmp);
  const errs=[],ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m,x===undefined?'':JSON.stringify(x));if(!c)errs.push(m);};
  const kv=new Map();const KV={async get(k,t){const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v;},async put(k,v){kv.set(k,v);},async delete(k){kv.delete(k);},async list({prefix,limit}){return {keys:[...kv.keys()].filter(k=>k.startsWith(prefix||'')).slice(0,limit||1000).map(name=>({name}))};}};
  const KEY='k'.repeat(24),SEND='s'.repeat(43);const env={INBOX:KV,INBOX_KEY:KEY,LINES_KEY_SHA256:crypto.createHash('sha256').update(SEND).digest('hex')};
  const call=async(p,m,body,key,e)=>{const r=await W.fetch(new Request(W0+p,{method:m,headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)}),e||env);return {s:r.status,j:await r.json().catch(()=>null)};};
  const at=min=>new Date(Date.now()-min*60000).toISOString().replace(/\.\d+Z/,'Z');
  const pr=(n,line,upd)=>({key:'o/p'+n,title:'Project '+n,line,updated:at(upd===undefined?n*10+100:upd)});
  const doc=(projects,age,x)=>Object.assign({spec:'phone-lines/1',machine:'Lenovo AI',collected_at:at(age),projects,unreadable:[]},x);
  const lines=async()=>(await call('/lines','GET',undefined,KEY)).j.projects.map(p=>p.key.slice(2)+':'+p.line);
  // ---- worker
  await call('/add','POST',{title:'Ordinary inbox item'},KEY);
  ok((await call('/lines','POST',doc([],50),KEY)).s===401&&(await call('/lines','POST',doc([],50),'x'.repeat(43))).s===401,'1 only the send key can send');
  const no=[];for(const [p,m,b] of [['/list','GET'],['/lines','GET'],['/lines/state','POST',{}],['/ack','POST',{ids:[]}],['/add','POST',{title:'x'}],['/mcp/'+SEND,'POST',{}]])no.push((await call(p,m,b,SEND)).s);
  ok(no.every(s=>s===401),'2 the send key can do nothing else',no);
  ok((await call('/lines','POST',doc([],50),SEND,{...env,LINES_KEY_SHA256:''})).s===503,'3 with no fingerprint set, sending is refused');
  const bad=[];for(const b of ['{',{},doc([],50,{spec:'phone-lines/2'}),doc([],50,{collected_at:'yesterday'}),doc([{title:'no key'}],50),doc('x',50)])bad.push((await call('/lines','POST',b,SEND)).s);
  ok(bad.every(s=>s===400)&&!kv.has('lines'),'4 bad lists refused, nothing stored',bad);
  await call('/lines','POST',doc([pr(1,'A  long\nline '+'x'.repeat(200)),pr(2,'Two'),pr(3,null)],40),SEND);
  const l1=(await call('/lines','GET',undefined,KEY)).j.projects;
  ok(l1.length===2&&l1[0].line.length===100&&!/\n/.test(l1[0].line),'5 one line each, 100 characters at most, none for a project with nothing for him');
  await call('/lines','POST',doc([pr(2,'Two changed')],30,{unreadable:['o/p1']}),SEND);
  ok((await lines()).length===2&&(await call('/lines','GET',undefined,KEY)).j.projects.find(p=>p.key==='o/p1').seen===at(40),'6 an unreadable plan keeps its line and its old date');
  const older=await call('/lines','POST',doc([],35),SEND);ok(!!older.j.ignored&&(await lines()).length===2,'7 an older list is ignored');
  await call('/lines','POST',doc([pr(2,'Two changed')],20),SEND);ok((await lines()).join()==='p2:Two changed','8 a project no longer sent goes');
  ok((await call('/list','GET',undefined,KEY)).j.items.map(i=>i.title).join()==='Ordinary inbox item','9 the inbox itself is untouched');
  // ---- app
  const b=await chromium.launch();
  const wire=async c=>{await c.route('**/household-store.*/**',r=>r.abort());await c.route(W0+'/**',async route=>{const rq=route.request();
    const cors={'access-control-allow-origin':rq.headers()['origin']||'','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'Content-Type,Authorization,X-Key'};
    if(rq.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
    const r=await W.fetch(new Request(rq.url(),{method:rq.method(),headers:{Origin:'https://dmhmca.github.io','Content-Type':'application/json',Authorization:rq.headers()['authorization']||''},body:rq.method()==='GET'?undefined:rq.postData()}),env);
    route.fulfill({status:r.status,headers:{...cors,'content-type':'application/json'},body:await r.text()});});};
  const ymd=n=>{const d=new Date(Date.now()+n*86400000);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
  const mk=async(key,q,real)=>{const c=await b.newContext({viewport:{width:390,height:900}});await wire(c);const p=await c.newPage();p.on('dialog',d=>d.accept());p.on('pageerror',e=>errs.push(e.message));
    if(!real)await p.clock.install();await p.goto(B+'tasks.html'+(q||'?solo=1'));await p.waitForTimeout(700);
    if(key)await p.evaluate(k=>{localStorage.setItem('gagn.inbox.key',k);localStorage.setItem('gagn.gag.dayOpts',JSON.stringify({bigs:1,subs:3,smalls:6,ais:4}));},key);
    await p.evaluate(ds=>{const S=GAGH.S,n=GAGH.iso();ds.forEach((d,i)=>S.tasks.push({id:'r'+i,text:'Payment '+i,created:n,updated:n,reg:true,due:d,lead:14}));S.tasks.push({id:'n1',text:'Ordinary small',created:n,updated:n});GAGH.commit();},[ymd(3),ymd(5)]);
    await p.goto(B+'tasks.html');if(real)await p.waitForTimeout(2500);else await load(p);return p;};
  const load=async p=>{await p.waitForTimeout(400);await p.clock.runFor(2500);await p.waitForTimeout(500);};
  const nav=async(p,t)=>{await p.locator('.navscroll button',{hasText:t}).first().click();await p.waitForTimeout(300);};
  const box=async p=>(await p.locator('.regdue .rdrow').allInnerTexts()).map(x=>x.replace(/\s*\n\s*/g,' / '));
  // not connected: as before
  const L=await mk('');
  ok((await box(L)).length===2&&await L.locator('.regdue').getAttribute('aria-label')==='Regular payments coming up','10 not connected: Today shows her payments, as before',await box(L));
  await nav(L,'Small');ok(await L.locator('.segj .sb').count()===2,'11 not connected: two tabs only');
  await L.evaluate(()=>localStorage.setItem('gagn.smallTab','ai'));await L.reload();await load(L);await nav(L,'Small');
  ok((await L.locator('.list').innerText()).includes('Ordinary small'),'12 not connected: never lands on the AI tab');
  // connected, eight projects
  await call('/lines','POST',doc([1,2,3,4,5,6,7,8].map(n=>pr(n,n===1?'<b>Check</b> the new alert on your phone, then approve the release and tell the thread':'Line '+n)),10),SEND);
  const A=await mk(KEY);let t=await box(A);
  ok(t.length===6&&/^Payment 0/.test(t[0])&&/^Payment 1/.test(t[1])&&/Project 1 \/ <b>Check/.test(t[2])&&/Line 4/.test(t[5]),'13 the number chosen in the setup (4) shows after the payments, no "more" line',t);
  ok(await A.getByText('How many AI tasks?').count()===1&&await L.getByText('How many AI tasks?').count()===0,'13b the setup has a How many AI tasks row only when connected');
  await A.getByRole('button',{name:'0',exact:true}).last().click();await A.waitForTimeout(300);
  ok((await box(A)).length===2&&!(await box(A)).join().includes('Project'),'13c choosing 0 leaves only the payments');
  await A.getByRole('button',{name:'4',exact:true}).last().click();await A.waitForTimeout(300);
  if(process.env.SHOT)await A.screenshot({path:process.env.SHOT+'-today.png'});
  await A.getByRole('button',{name:'Tick: Project 2: Line 2'}).click();await A.waitForTimeout(400);t=await box(A);
  ok(t.length===5&&!t.join().includes('Line 2')&&!t.join().includes('Line 5'),'14 a tick takes it off and does not bring in another');
  await A.getByRole('button',{name:'Restore'}).click();await A.waitForTimeout(400);ok((await box(A)).join().includes('Line 2'),'15 Restore brings it back');
  await A.getByRole('button',{name:'Tick: Project 2: Line 2'}).click();await A.waitForTimeout(400);
  await nav(A,'Small');await A.getByRole('button',{name:'AI tasks',exact:true}).click();await A.waitForTimeout(500);
  const names=async p=>(await p.locator('.smalllist .airow .aip').allInnerTexts()).map(x=>x.slice(8)).join('');
  ok(await names(A)==='1345678'&&(await A.locator('.list').innerText()).includes('Done')&&await A.locator('.plusbtn').count()===0,'16 the AI tasks tab lists the rest; ticked one kept apart; no + button',await names(A));
  const f=await A.evaluate(()=>[[...document.querySelectorAll('.list,.list *')].every(x=>x.getBoundingClientRect().right<=innerWidth+1),[...document.querySelectorAll('.segj .sb')].every(x=>x.scrollWidth<=x.clientWidth+1&&x.getBoundingClientRect().height<=42)]);ok(f[0]&&f[1],'17 three buttons fit a phone',f);
  if(process.env.SHOT)await A.screenshot({path:process.env.SHOT+'-tab.png'});
  for(let i=0;i<6;i++){await A.locator('[data-handle="o/p8"]').press('ArrowUp');await A.waitForTimeout(80);}
  ok(await names(A)==='8134567','18 reordering with the keys',await names(A));
  // dragging, on a page in real time (the drag follows the screen's own frames, which a pretend clock upsets)
  const D=await mk(KEY,'',true);await nav(D,'Small');await D.getByRole('button',{name:'AI tasks',exact:true}).click();await D.waitForTimeout(700);
  const g=await D.locator('[data-handle="o/p7"]').boundingBox(),to=await D.locator('[data-handle="o/p1"]').boundingBox();
  await D.mouse.move(g.x+10,g.y+10);await D.mouse.down();for(let i=1;i<=30;i++){await D.mouse.move(g.x+10,g.y+10+(to.y-14-g.y)*i/30);await D.waitForTimeout(16);}
  await D.waitForTimeout(100);await D.mouse.up();await D.waitForTimeout(500);
  ok(await names(D)==='8713456','19 reordering by dragging, with one line ticked',await names(D));await D.context().close();await A.reload();await load(A);
  // a second connected device sees the same
  const C=await mk(KEY);t=await box(C);ok(/Line 8/.test(t[2])&&!t.join().includes('Line 2'),'20 another connected device has the same order and tick',t);
  await C.context().close();
  ok(await A.evaluate(()=>!JSON.stringify(GAGH.S).includes('Line 8')),'21 never stored among his tasks');
  // new wording shows at once; same wording is back next morning
  await call('/lines','POST',doc([8,7,1,2,3].map(n=>pr(n,n===2?'Line 2, what is left':'Line '+n)),5),SEND);
  await A.reload();await load(A);await nav(A,'Small');ok((await names(A)).includes('2'),'22 a ticked project with a new line shows at once',await names(A));
  await A.getByRole('button',{name:'Tick: Project 8: Line 8'}).click();await A.waitForTimeout(300);
  await A.reload();await load(A);await nav(A,'Small');const day=await names(A);
  const midnight=new Date();midnight.setDate(midnight.getDate()+1);midnight.setHours(7,0,0,0);await A.clock.setSystemTime(midnight);await A.reload();await load(A);await nav(A,'Small');
  ok(!day.includes('8')&&!(await names(A)).includes('8'),'23 a ticked line stays done the next morning',[day,await names(A)]);
  // trouble
  await A.context().route(W0+'/**',r=>r.abort());await A.reload();await load(A);await nav(A,'Small');
  ok((await names(A)).length>0&&(await A.locator('.list').innerText()).includes('It will try again'),'24 no connection: last list still shown, and it says so');
  await nav(A,'Inbox');await A.getByRole('button',{name:'Disconnect'}).click();await A.waitForTimeout(300);await nav(A,'Small');
  ok(await A.locator('.segj .sb').count()===2&&await A.evaluate(()=>!localStorage.getItem('gagn.ai.lines')),'25 disconnecting removes the tab and the stored lines');
  console.log('errors',JSON.stringify(errs));await b.close();})();
