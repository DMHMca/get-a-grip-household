// CHECK: inbox-paste
// N0.52: typing or pasting a list into the Inbox itself, with no key. The lines wait there (no task is made), several can be ticked and filed or dismissed together,
// a redraw does not eat half-typed text, things travel through personal sync both ways, a thing dealt with on one device does not come back, an N0.51 device cannot wipe them, and backups keep them.
const {chromium}=require('playwright');
const fs=require('fs'),os=require('os'),path=require('path');
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{
  const tmp=path.join(os.tmpdir(),'gagh-ibp-'+process.pid+'.mjs');fs.copyFileSync(path.join(__dirname,'..','..','worker','worker.js'),tmp);
  const W=await import(require('url').pathToFileURL(tmp).href);fs.unlinkSync(tmp);
  const kv=new Map();const env={HOUSEHOLD:{async get(k,t){const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v;},async put(k,v){kv.set(k,v);},async delete(k){kv.delete(k);},async list({prefix}){return {keys:[...kv.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true};}}};
  const errs=[],ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m,x===undefined?'':JSON.stringify(x));if(!c)errs.push(m);};
  let puts=0;
  const b=await chromium.launch();
  const mk=async(off,page)=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:page?'block':'allow'});
    if(page)await c.route(u=>u.pathname.endsWith('/next/tasks.html'),r=>r.fulfill({contentType:'text/html',body:page}));
    await c.route('https://gag-inbox.dmhmca-apps.workers.dev/**',r=>r.abort());
    await c.route('https://household-store.dmhmca-apps.workers.dev/**',async route=>{const rq=route.request();if(rq.method()==='PUT')puts++;
      const cors={'access-control-allow-origin':rq.headers()['origin']||'','access-control-allow-methods':'GET,PUT,POST,OPTIONS','access-control-allow-headers':'Content-Type'};
      if(rq.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
      const r=await W.default.fetch(new Request(rq.url(),{method:rq.method(),headers:{Origin:'https://dmhmca.github.io','Content-Type':'application/json'},body:['GET','HEAD'].includes(rq.method())?undefined:rq.postData()}),env);
      route.fulfill({status:r.status,headers:{...cors,'content-type':'application/json'},body:await r.text()});});
    const p=await c.newPage();p.on('dialog',d=>d.accept());p.on('pageerror',e=>errs.push(e.message));
    await p.goto(B+'?home=1');await p.waitForTimeout(300);
    await p.evaluate(o=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2')||'{}');l.kind='phone';l.whoSet=true;l.me=0;l.hhOff=o;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));},off);
    await p.goto(B+'tasks.html');await p.waitForTimeout(1000);return p;};
  const inbox=async p=>{await p.locator('.navscroll button',{hasText:'Special'}).click();await p.waitForTimeout(300);await p.locator('.spmenu button',{hasText:'AI Inbox'}).click();await p.waitForTimeout(300);};
  const box=p=>p.evaluate(()=>(GAGH.S.box||[]).map(x=>x.title));
  const A=await mk(true),L=await mk(false); // A: household off; L: household on, as Lauren has it
  const n0=await A.evaluate(()=>GAGH.S.tasks.length);
  await inbox(A);
  await A.fill('#ibin','- Buy stamps\n2. Ring the dentist\n3 bags of cement\n[ ] Post the parcel\n\nbuy stamps\n<b>Fix the tap</b>');
  await A.evaluate(()=>GAGH.commit());await A.waitForTimeout(200);
  ok((await A.inputValue('#ibin')).includes('Post the parcel'),'1 a redraw keeps what is typed');
  await A.getByRole('button',{name:'Add to inbox'}).click();await A.waitForTimeout(300);
  const got=await box(A);
  ok(JSON.stringify(got)===JSON.stringify(['Buy stamps','Ring the dentist','3 bags of cement','Post the parcel','<b>Fix the tap</b>']),'2 one item per line, bullets off, numbers in the wording kept, repeat skipped',got);
  ok(await A.evaluate(()=>GAGH.S.tasks.length)===n0,'3 no task made');
  ok(await A.locator('.ibitem').count()===5&&await A.locator('.navscroll .ibdot').count()===1&&(await A.inputValue('#ibin'))==='','4 listed, dot shown, box emptied',await A.locator('.ibmsg').innerText());
  ok(await A.getByRole('button',{name:'Add to Small'}).count()===0&&await A.getByRole('button',{name:'Select all'}).count()===1,'5 Small, Big and Dismiss wait for a tick; Select all is there');
  if(process.env.SHOT)await A.screenshot({path:process.env.SHOT+'-a.png'});
  await A.getByLabel('Select: Buy stamps').check();await A.getByLabel('Select: 3 bags of cement').check();await A.waitForTimeout(150);
  await A.getByRole('button',{name:'Add to Small'}).click();await A.waitForTimeout(300);
  ok(JSON.stringify(await A.evaluate(()=>GAGH.S.tasks.slice(0,2).map(t=>[t.text,t.size||'small'])))===JSON.stringify([['Buy stamps','small'],['3 bags of cement','small']]),'6 two filed to Small, in order',await A.locator('.ibmsg').innerText());
  await A.getByLabel('Select: Ring the dentist').check();await A.waitForTimeout(100);await A.getByRole('button',{name:'Add to Big'}).click();await A.waitForTimeout(300);
  ok(await A.evaluate(()=>GAGH.S.tasks[0].text==='Ring the dentist'&&GAGH.S.tasks[0].size==='big'),'7 one filed to Big');
  await A.getByRole('button',{name:'Add as a task: Post the parcel'}).click();await A.waitForTimeout(300);
  ok(await A.inputValue('#sheetin')==='Post the parcel','8 tapping one opens New task filled in');
  await A.getByRole('button',{name:'Save',exact:true}).click();await A.waitForTimeout(400);
  ok(JSON.stringify(await box(A))===JSON.stringify(['<b>Fix the tap</b>']),'9 saving clears it from the inbox');
  await A.getByRole('button',{name:'Select all'}).click();await A.waitForTimeout(150);await A.getByRole('button',{name:'Dismiss',exact:true}).click();await A.waitForTimeout(300);
  ok((await box(A)).length===0&&(await A.locator('.list').innerText()).includes('Nothing is waiting')&&await A.locator('.ibbar').count()===0,'10 select all and dismiss empties it');
  // as Lauren: household on, no key
  await inbox(L);await L.fill('#ibin',Array.from({length:30},(_,i)=>'Thing '+(i+1)).join('\n'));await L.getByRole('button',{name:'Add to inbox'}).click();await L.waitForTimeout(300);
  await L.getByRole('button',{name:'Select all'}).click();await L.waitForTimeout(150);
  ok((await L.locator('.ibbar .note').innerText())==='30 of 30'&&!(await L.locator('.ibbar option').allInnerTexts()).some(x=>/Cleaning|General/.test(x)),'11 with the household on: 30 ticked at once, only personal categories offered');
  if(process.env.SHOT)await L.screenshot({path:process.env.SHOT+'-l.png'});
  const f=await L.evaluate(()=>{const n=document.querySelector('.navscroll').getBoundingClientRect(),x=document.querySelector('.ibbar').getBoundingClientRect();return [document.documentElement.scrollWidth<=innerWidth,x.bottom<=n.top+1,x.right<=innerWidth];});
  ok(f.every(Boolean),'12 the button bar fits above the bottom bar',f);
  await L.getByRole('button',{name:'Add to Small'}).click();await L.waitForTimeout(300);
  ok(await L.evaluate(()=>GAGH.S.tasks.filter(t=>/^Thing /.test(t.text)&&!t.activityId).length)===30,'13 all 30 filed, as personal tasks');
  // personal sync
  const code='ABCDEFGHJKMNPQRS',join=async(p,j)=>{await p.evaluate(([c,j])=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));l.pcode=c;if(j)l.pjoin=true;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));},[code,j]);await p.reload();await p.waitForTimeout(3500);};
  await inbox(A);await A.fill('#ibin','From the PC\nAlso from the PC');await A.getByRole('button',{name:'Add to inbox'}).click();await A.waitForTimeout(200);
  await join(A,false);const C=await mk(true);await join(C,true);
  ok((await box(C)).join()==='From the PC,Also from the PC','14 typed on one device, waiting on the other',await box(C));
  ok(!/From the PC/.test([...kv.values()].join()),'15 only scrambled data on the store');
  await inbox(C);await C.getByLabel('Select: From the PC',{exact:true}).check();await C.waitForTimeout(100);await C.getByRole('button',{name:'Add to Small'}).click();await C.waitForTimeout(4500);
  await A.reload();await A.waitForTimeout(4000);
  ok((await box(A)).join()==='Also from the PC'&&await A.evaluate(()=>GAGH.S.tasks.filter(t=>t.text==='From the PC').length)===1,'16 filed on one, gone from the other, one task only');
  const quiet=puts;await A.reload();await A.waitForTimeout(3500);await C.reload();await C.waitForTimeout(3500);
  ok(puts===quiet,'17 nothing changed, so nothing is sent again',puts-quiet);
  // a device still running the real N0.51 (no idea of these lines) joins, changes something and sends its copy
  let old='';try{old=require('child_process').execSync('git show ade235b:next/tasks.html',{cwd:path.join(__dirname,'..','..'),maxBuffer:1e7,stdio:['ignore','pipe','ignore']}).toString();}catch(e){console.log('skip 18: the N0.51 file is not in this copy of the repository');}
  if(old){
    const O=await mk(true,old);await join(O,true);
    const was=puts;await O.evaluate(()=>{const n=GAGH.iso();GAGH.S.tasks.unshift({id:GAGH.uid(),text:'From the old version',activityId:null,created:n,done:null,updated:n});GAGH.commit();});await O.waitForTimeout(4500);
    const ver=await O.evaluate(()=>!!document.body&&!('box' in GAGH.S));await O.context().close();
    await A.reload();await A.waitForTimeout(3500);await C.reload();await C.waitForTimeout(3500);
    ok(ver&&puts>was&&(await box(A)).join()==='Also from the PC'&&(await box(C)).join()==='Also from the PC'&&await A.evaluate(()=>GAGH.S.tasks.some(t=>t.text==='From the old version')),'18 a device on N0.51 cannot wipe them, and its own change still arrives');
  }
  // backups, through the real restore button (personal sync off, so only the backup decides)
  await A.evaluate(()=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));delete l.pcode;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));});await A.reload();await A.waitForTimeout(1000);
  const bk=await A.evaluate(()=>{const full=JSON.stringify(GAGH.S),o=JSON.parse(full);delete o.box;return [full,JSON.stringify(o)];});
  const restore=async t=>{await A.locator('.menubtn').click();await A.waitForTimeout(200);await A.locator('.sheet .opt',{hasText:'Backup and restore'}).click();await A.waitForTimeout(400);await A.setInputFiles('#restorefile',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(t)});await A.waitForTimeout(1200);return box(A);};
  const r1=await restore(bk[1]);await A.evaluate(()=>{GAGH.S.box=[];GAGH.commit();});const r2=await restore(bk[0]);
  ok(r1.length===1&&r2.length===1,'19 restoring an old backup leaves them alone; a new one brings them back',[r1,r2]);
  console.log('errors',JSON.stringify(errs));await b.close();})();
