// CHECK: psync-in-app
// Personal sync set up from inside the app (three-dot menu, Personal sync), with the household side switched off: make a code, join by typing it, tasks travel both ways, a link joins a third device.
const {chromium}=require('playwright');
const fs=require('fs'),os=require('os'),path=require('path');
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{
  const tmp=path.join(os.tmpdir(),'gagh-pw-'+process.pid+'.mjs');fs.copyFileSync(path.join(__dirname,'..','..','worker','worker.js'),tmp);
  const W=await import(require('url').pathToFileURL(tmp).href);fs.unlinkSync(tmp);
  const kv=new Map();const KV={async get(k,t){const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v;},async put(k,v){kv.set(k,v);},async delete(k){kv.delete(k);},async list({prefix}){return {keys:[...kv.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true};}};
  const env={HOUSEHOLD:KV};let hits=0;
  const wire=async ctx=>{await ctx.route('https://household-store.dmhmca-apps.workers.dev/**',async route=>{
    const rq=route.request(),origin=rq.headers()['origin']||'';hits++;
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,PUT,POST,OPTIONS','access-control-allow-headers':'Content-Type'};
    if(rq.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
    const r=await W.default.fetch(new Request(rq.url(),{method:rq.method(),headers:{Origin:'https://dmhmca.github.io','Content-Type':'application/json'},body:['GET','HEAD'].includes(rq.method())?undefined:rq.postData()}),env);
    route.fulfill({status:r.status,headers:{...cors,'content-type':'application/json'},body:await r.text()});});};
  const b=await chromium.launch();
  const mk=async(me)=>{const c=await b.newContext({viewport:{width:390,height:900}});await wire(c);const p=await c.newPage();p.on('dialog',d=>d.accept());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(B+'?home=1');await p.waitForTimeout(300);
    await p.evaluate(m=>{var l=JSON.parse(localStorage.getItem('gagn.household.local.v2')||'{}');l.kind='phone';l.whoSet=true;l.me=m;l.hhOff=true;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));},me);return p;};
  const A=await mk(0),B2=await mk(0);
  const open=async(p)=>{await p.goto(B+'tasks.html');await p.waitForTimeout(1000);};
  const toPage=async(p)=>{await p.locator('.menubtn').click();await p.waitForTimeout(200);await p.locator('.sheet .opt',{hasText:'Personal sync'}).click();await p.waitForTimeout(500);};
  await open(A);await toPage(A);
  console.log('1 off to begin with, with the explanation:',(await A.locator('.note').first().innerText()));
  await A.getByRole('button',{name:'Create a personal code'}).click();await A.waitForTimeout(600);
  const code=await A.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.local.v2')).pcode);
  console.log('2 code made inside the app:',/^[A-Z2-9]{16}$/.test(code),'| shown:',(await A.locator('text=/[A-Z2-9]{4}-[A-Z2-9]{4}/').first().innerText()),'| QR drawn:',await A.locator('.qrwrap svg').count()===1,'| Email link:',(await A.locator('#psemail').getAttribute('href')).slice(0,40));
  await open(A);await toPage(A);await A.waitForTimeout(600);
  console.log('2b after reopening the page, QR and Email link show without pressing Show my code:',await A.locator('.qrwrap svg').count()===1,await A.locator('#psemail').count()===1,'| Scan a QR code also offered while sync is on:',await A.getByRole('button',{name:'Scan a QR code'}).count()===1,'| code hidden:',await A.locator('text=Your personal code').count()===0);
  await A.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.activities.push({id:'act1',name:'Home admin',created:n,updated:n});S.tasks.push({id:GAGH.uid(),text:'Renew my passport',activityId:'act1',created:n,updated:n});GAGH.commit();});
  await A.waitForTimeout(6000);
  const blob=JSON.parse(kv.get([...kv.keys()].find(k=>k.startsWith('p:'))));
  console.log('3 the store holds only scrambled data:',typeof blob.doc.ct==='string'&&!/passport/i.test(JSON.stringify(blob)));
  // second phone joins by typing the code
  await open(B2);await toPage(B2);
  await B2.fill('#pjoin','bad code');await B2.getByRole('button',{name:'Join with a personal code'}).click();await B2.waitForTimeout(300);
  console.log('4 a wrong code is refused:',(await B2.locator('.note').allInnerTexts()).join(' ').includes('16 letters'));
  await B2.fill('#pjoin',code.replace(/(.{4})(?=.)/g,'$1-').toLowerCase());await B2.getByRole('button',{name:'Join with a personal code'}).click();await B2.waitForTimeout(6000);
  const tB=await B2.evaluate(()=>GAGH.S.tasks.map(t=>t.text));
  console.log('5 second phone received the task:',tB.join(' | '));
  await B2.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.tasks.push({id:GAGH.uid(),text:'Added on the second phone',activityId:'act1',created:n,updated:n});GAGH.commit();});
  await B2.waitForTimeout(6000);await A.evaluate(()=>{});await A.reload();await A.waitForTimeout(6000);
  console.log('6 and it travels back:',(await A.evaluate(()=>GAGH.S.tasks.map(t=>t.text))).join(' | '));
  // a link opened on a third device joins it
  const Cc=await mk(0);await Cc.goto(B+'?pjoin='+code);await Cc.waitForTimeout(1500);
  console.log('7 a link joins a third device:',(await Cc.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.local.v2')).pcode))===code);
  await A.locator('.menubtn').click();await A.waitForTimeout(200);await A.locator('.sheet .opt',{hasText:'Personal sync'}).click();await A.waitForTimeout(400);
  await A.getByRole('button',{name:'Turn personal sync off'}).click();await A.waitForTimeout(300);
  console.log('8 turning it off keeps the tasks:',(await A.evaluate(()=>[JSON.parse(localStorage.getItem('gagn.household.local.v2')).pcode,GAGH.S.tasks.length])).join(' | '));
  console.log('errors',JSON.stringify([...A.errs,...B2.errs,...Cc.errs]));
  await b.close();
})();
