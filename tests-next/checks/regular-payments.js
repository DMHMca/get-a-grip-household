// CHECK: regular-payments
// The Small page has two tabs (Small tasks, Regular payments) and remembers the last one; regular payments stay out of the ordinary lists and Today's picks, come into a coloured slot on Today inside their lead time (two weeks), tick over to next year's copy, and can be pasted in as lines; personal repeating tasks now repeat too.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
const fail=m=>{errs.push(m);console.log('FAIL',m);};
await p.goto(B+'tasks.html?solo=1');await p.waitForTimeout(1200);
const ymd=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
const soon=ymd(10),far=ymd(60);
await p.evaluate(([soon,far])=>{const S=GAGH.S,n=GAGH.iso();
  S.tasks.push({id:'n1',text:'Ordinary small job',created:n,updated:n});
  S.tasks.push({id:'r1',text:'Car insurance',created:n,updated:n,reg:true,due:soon,lead:14,rep:'year'});
  S.tasks.push({id:'r2',text:'Domain renewal',created:n,updated:n,reg:true,due:far,lead:14,rep:'year'});
  S.tasks.push({id:'r3',text:'Boiler service',created:n,updated:n,reg:true});
  S.tasks.push({id:'c1',text:'Water the plants',created:n,updated:n,rep:'week'});
  GAGH.commit();},[soon,far]);
const nav=t=>p.locator('nav button',{hasText:t}).first().click();
await nav('Small');await p.waitForTimeout(400);
let txt=await p.locator('.list').innerText();
console.log('Small tab shows ordinary job, not payments:',/Ordinary small job/.test(txt)&&!/Car insurance/.test(txt));
if(!(/Ordinary small job/.test(txt)&&!/Car insurance/.test(txt)))fail('payments leaked into Small');
await p.getByRole('button',{name:'Regular payments'}).first().click();await p.waitForTimeout(400);
txt=await p.locator('.list').innerText();
const order=['Car insurance','Domain renewal','Boiler service'].map(x=>txt.indexOf(x));
console.log('Payments tab lists all three, soonest first, undated last:',order.join(','));
if(order.some(x=>x<0)||!(order[0]<order[1]&&order[1]<order[2]))fail('payments tab order');
if(/Ordinary small job/.test(txt))fail('ordinary job on payments tab');
await p.goto(B+'tasks.html');await p.waitForTimeout(1000);await nav('Small');await p.waitForTimeout(400);
txt=await p.locator('.list').innerText();
console.log('Tab remembered after reload:',/Car insurance/.test(txt));
if(!/Car insurance/.test(txt))fail('tab not remembered');
// Today
await nav('Today');await p.waitForTimeout(400);
await p.getByRole('button',{name:'Automatic',exact:true}).click();await p.waitForTimeout(600);
const strip=await p.locator('.regdue').count();const stxt=strip?await p.locator('.regdue').innerText():'';
console.log('Today slot shows the payment inside two weeks only:',strip,/Car insurance/.test(stxt),!/Domain renewal/.test(stxt),'| heading-free:',!/Regular payments/i.test(stxt));
if(!strip||!/Car insurance/.test(stxt)||/Domain renewal/.test(stxt))fail('today slot');
const inDay=await p.evaluate(()=>GAGH.S.plans.some(pl=>pl.items.some(i=>/^r\d$/.test(i.tid))));
console.log('Payments not picked into the six small:',!inDay);if(inDay)fail('payment picked into the day');
// tick it
await p.locator('.regdue .tick').first().click();await p.waitForTimeout(500);
const after=await p.evaluate(()=>GAGH.S.tasks.filter(t=>t.text==='Car insurance').map(t=>({done:!!t.done,due:t.due,lead:t.lead,rep:t.rep,reg:!!t.reg})));
const nextYear=(()=>{const d=new Date(soon+'T12:00:00');d.setFullYear(d.getFullYear()+1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);})();
console.log('After ticking:',JSON.stringify(after),'expect next due',nextYear);
if(after.length!==2||!after.some(t=>!t.done&&t.due===nextYear&&t.reg&&t.rep==='year'&&t.lead===14))fail('next year copy');
console.log('Slot gone after ticking:',await p.locator('.regdue').count()===0);
if(await p.locator('.regdue').count())fail('slot still showing');
// restore removes the copy
await p.evaluate(()=>{const t=GAGH.S.tasks.find(x=>x.text==='Car insurance'&&x.done);GAGH.__id=t.id;});
await nav('Small');await p.waitForTimeout(300);
await p.getByRole('button',{name:'Restore'}).click().catch(()=>{});await p.waitForTimeout(400);
const afterRestore=await p.evaluate(()=>GAGH.S.tasks.filter(t=>t.text==='Car insurance').length);
console.log('Restore leaves one Car insurance:',afterRestore);if(afterRestore!==1)fail('restore duplicates');
// plus on the payments tab -> New regular payment
await p.getByRole('button',{name:'Add a regular payment'}).click();await p.waitForTimeout(400);
const sheetTxt=await p.locator('.sheet').innerText();
console.log('New screen is the payment one:',/REGULAR PAYMENT/.test(sheetTxt),/How often/.test(sheetTxt),/Date/.test(sheetTxt));
if(!/REGULAR PAYMENT/.test(sheetTxt))fail('new payment screen');
await p.locator('#sheetin').fill('Test TV licence');
await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(500);
const made=await p.evaluate(()=>GAGH.S.tasks.find(t=>t.text==='Test TV licence'));
console.log('Saved as regular payment:',!!(made&&made.reg));if(!(made&&made.reg))fail('new payment not saved');
// the New screen has its own Create or paste a list heading, and the tab has a visible button
await p.getByRole('button',{name:'Add a regular payment'}).click();await p.waitForTimeout(300);
const hasHead=await p.locator('.sheet').getByText('Create or paste a list').count();
console.log('New payment screen has the list heading:',hasHead>0);if(!hasHead)fail('no list heading on the new screen');
await p.locator('.sheet').getByText('Create or paste a list').first().click();await p.waitForTimeout(200);
await p.locator('#nilist').fill('Pasted from new screen | 2027-06-01 | yearly');
await p.getByRole('button',{name:'Turn lines into tasks'}).click();await p.waitForTimeout(500);
const np=await p.evaluate(()=>GAGH.S.tasks.find(t=>t.text==='Pasted from new screen'));
console.log('Pasted on the new screen:',JSON.stringify(np&&[np.due,np.rep,np.reg]),'| screen closed:',await p.locator('.sheet').count()===0);
if(!(np&&np.reg&&np.due==='2027-06-01'&&np.rep==='year'))fail('paste on new screen');
const btn=await p.getByRole('button',{name:'Create or paste a list'}).count();
console.log('Visible button on the tab:',btn>0);if(!btn)fail('no visible paste button on the tab');
await p.getByRole('button',{name:'Create or paste a list'}).first().click();await p.waitForTimeout(300);
console.log('Button opens the paste screen:',await p.locator('#bulkin').count()===1);
if(await p.locator('#bulkin').count()!==1)fail('button did not open paste screen');
await p.getByRole('button',{name:'Cancel'}).first().click();await p.waitForTimeout(300);
// paste a list
await p.getByRole('button',{name:/^More/}).click();await p.waitForTimeout(300);
await p.locator('.sheet').getByText('Create or paste a list').first().click();await p.waitForTimeout(400);
await p.locator('#bulkin').fill('Vitality | 2026-12-15 | yearly | Member zone online\nGas bill | | monthly\n- Art Fund | 2027-03-01 | every year | membership\nCar insurance | 2027-01-01 | yearly');
await p.getByRole('button',{name:'Turn lines into tasks'}).click();await p.waitForTimeout(500);
const pasted=await p.evaluate(()=>GAGH.S.tasks.filter(t=>['Vitality','Gas bill','Art Fund'].includes(t.text)).map(t=>[t.text,t.due||'',t.rep||'',t.lead||0,!!t.reg,t.notes||'']));
const msg=await p.locator('.sheet').innerText();
console.log('Pasted:',JSON.stringify(pasted));console.log('Message:',msg.replace(/\s+/g,' ').slice(0,120));
const v=pasted.find(x=>x[0]==='Vitality'),g=pasted.find(x=>x[0]==='Gas bill'),a=pasted.find(x=>x[0]==='Art Fund');
if(!v||v[1]!=='2026-12-15'||v[2]!=='year'||v[3]!==14||!v[4]||v[5]!=='Member zone online')fail('vitality line');
if(!g||g[1]!==''||g[2]!=='month'||!g[4])fail('gas line');
if(!a||a[2]!=='year'||a[1]!=='2027-03-01')fail('art fund line');
if(!/1 was already there|already there/.test(msg))fail('duplicate not skipped');
await p.getByRole('button',{name:'Done'}).first().click();await p.waitForTimeout(300);
// ordinary repeating personal task now repeats
await p.evaluate(()=>{const t=GAGH.S.tasks.find(x=>x.id==='c1');t.done=null;});
await nav('Small');await p.getByRole('button',{name:'Small tasks'}).first().click();await p.waitForTimeout(400);
await p.getByRole('button',{name:'Tick: Water the plants'}).click();await p.waitForTimeout(500);
const rolled=await p.evaluate(()=>GAGH.S.tasks.filter(t=>t.text==='Water the plants').map(t=>({done:!!t.done,rep:t.rep})));
console.log('Personal repeating task:',JSON.stringify(rolled));
if(rolled.length!==2||!rolled.some(t=>!t.done&&t.rep==='week'))fail('personal repeat');
// a personal task with a lead time stays out of the lists until then
await p.evaluate(([far])=>{const n=GAGH.iso();GAGH.S.tasks.push({id:'l1',text:'Far off task',created:n,updated:n,due:far,lead:14});GAGH.commit();},[far]);
await p.waitForTimeout(300);
const lt=await p.locator('.list').innerText();
console.log('Lead time hides a far-off personal task:',!/Far off task/.test(lt));if(/Far off task/.test(lt))fail('lead time');
console.log('errors',JSON.stringify(errs));await b.close();})();
