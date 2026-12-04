// CHECK: convert-category
// H1.45: a category can be switched between Personal and Household from its own page. To household: its tasks go on the shared list (owned by me) under a new
// shared area. To personal: my tasks leave the household list and become private; the other person's tasks in it stay with them.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:900}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const doc=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.doc.v2')));
await p.goto(B+'?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0}));
  const t=(id,text,o)=>Object.assign({id,text,size:'small',area:'c1',to:0,by:0,done:false,n:1,updated:'2026-11-24T09:00:00Z'},o);
  localStorage.setItem('gagn.household.doc.v2',JSON.stringify({tasks:[t('h1','Clear out boot room'),t('h2','Buy boot rack'),t('j1','Josh sorts the wellies',{to:1})],gone:[],day:{},cats:[{k:'c1',n:'Boot room',u:'2026-11-24T09:00:00Z'}]}));});
await p.goto(B+'tasks.html');await p.waitForTimeout(1000);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.activities.push({id:'w',name:'Conference',created:n,updated:n});S.tasks.push({id:'p1',text:'Write the keynote',activityId:'w',created:n,updated:n},{id:'p2',text:'Book the hotel',activityId:'w',created:n,updated:n});GAGH.commit();});
await p.locator('.navscroll button',{hasText:'Categories'}).first().click();await p.waitForTimeout(300);
console.log('1 the list labels each category:',(await p.locator('.kindtag').allTextContents()).join(' | '));
// household -> personal
await p.locator('.navrow',{hasText:'Boot room'}).click();await p.waitForTimeout(300);
console.log('2 household page says so, with a switch:',(await p.locator('.ww .note').allTextContents()).join(' | ').slice(0,80),'|',await p.locator('.ww .sb',{hasText:'Personal'}).count());
await p.locator('.ww .sb',{hasText:'Personal'}).click();await p.waitForTimeout(900);
let d=await doc();const acts=await p.evaluate(()=>GAGH.S.activities.map(a=>a.id+'='+a.name));
console.log('3 now personal:',(await p.locator('.ww .note').first().innerText()).slice(0,40),'| my two tasks left the household list:',!d.tasks.some(t=>t.id==='h1'||t.id==='h2')||d.gone.some(g=>g.id==='h1'),'| Josh\'s stayed:',d.tasks.some(t=>t.id==='j1'&&t.to===1),'| private category:',acts.filter(a=>/Boot room$/.test(a)&&a.indexOf('hh')!==0).join());
// personal -> household
await p.locator('.navscroll button',{hasText:'Categories'}).first().click();await p.waitForTimeout(300);
await p.locator('.navrow',{hasText:'Conference'}).click();await p.waitForTimeout(300);
console.log('4 personal page says so:',(await p.locator('.ww .note').allTextContents()).join(' | ').slice(0,70));
await p.locator('.ww .sb',{hasText:'Household'}).click();await p.waitForTimeout(1000);
d=await doc();const nc=(d.cats||[]).find(c=>c.n==='Conference');const t1=d.tasks.find(t=>t.text==='Write the keynote');
console.log('5 now household: shared area:',!!nc,'| its tasks on the shared list, mine:',!!t1&&t1.area===(nc&&nc.k)&&t1.to===0,'| personal category gone:',!(await p.evaluate(()=>GAGH.S.activities.some(a=>a.id==='w'))));
console.log('errors',JSON.stringify(errs));
await b.close();})();
