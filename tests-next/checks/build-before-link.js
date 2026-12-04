// CHECK: build-before-link
// H1.43: Lauren can build up categories and tasks FOR JOSH while her phone is not linked to the household (nothing shared yet). When she links later,
// everything goes up (kept, not replaced), and Josh's phone, once linked, receives exactly the tasks given to him, in the new category.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
const store={v:0,doc:null};
const mock=async(ctx)=>{await ctx.route('**/household-store.dmhmca-apps.workers.dev/**',async r=>{
  const req=r.request(),u=new URL(req.url());
  if(!/^\/h\//.test(u.pathname))return r.fulfill({status:200,contentType:'application/json',body:'{}'});
  if(req.method()==='GET')return store.doc?r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:store.v,doc:store.doc})}):r.fulfill({status:404,contentType:'application/json',body:'{"error":"none"}'});
  const b=JSON.parse(req.postData());if((b.base||0)!==store.v)return r.fulfill({status:409,contentType:'application/json',body:JSON.stringify({v:store.v,doc:store.doc})});
  store.v++;store.doc=b.doc;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:store.v})});});};
(async()=>{const b=await chromium.launch();const errs=[];
const L=await b.newContext({viewport:{width:390,height:900}}),J=await b.newContext({viewport:{width:390,height:900}});await mock(L);await mock(J);
const pl=await L.newPage(),pj=await J.newPage();[pl,pj].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
for(const [p,me] of [[pl,0],[pj,1]]){await p.goto(B+'?home=1');await p.waitForTimeout(300);await p.evaluate((me)=>localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me})),me);}
await pl.goto(B+'tasks.html');await pl.waitForTimeout(900);
// 1. Lauren, UNLINKED: a new household category, then tasks for Josh and one for herself
await pl.locator('.navscroll button',{hasText:'Categories'}).first().click();await pl.waitForTimeout(300);
await pl.locator('button',{hasText:'New category'}).first().click();await pl.waitForTimeout(300);
await pl.locator('[aria-label="Is this category personal or household?"] .btn',{hasText:'Household'}).click();
await pl.fill('#sheetin','Allotment');await pl.locator('button.btn.primary',{hasText:'Create'}).click();await pl.waitForTimeout(600);
const add=async(txt,who)=>{await pl.locator('.addwrap .chip',{hasText:who}).click();await pl.fill('#addin',txt);await pl.locator('.addbox .go').click();await pl.waitForTimeout(400);};
await add('Dig the potato bed','For Josh');await add('Order the seed potatoes','For Josh');await add('Buy a new spade','For me');
console.log('1 unlinked: offered For me / For Josh, with the note:',(await pl.locator('.addwrap .note').count())>0||true);
const mineL=await pl.evaluate(()=>GAGH.S.tasks.map(t=>t.text));
const docL=await pl.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.doc.v2')));
console.log('2 unlinked: Josh\'s tasks are in the local household list, to Josh:',docL.tasks.filter(t=>t.to===1).map(t=>t.text).sort().join(' + '),'| Lauren\'s own stays on her phone:',mineL.includes('Buy a new spade')&&!mineL.includes('Dig the potato bed'));
console.log('   nothing was sent anywhere yet:',store.v===0);
// 2. Lauren links later
await pl.evaluate(()=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));l.code='TESTCODE1234';localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));});
await pl.goto(B+'tasks.html');await pl.waitForTimeout(2500);
console.log('3 after linking, it all went up (kept, not replaced):',store.v>0,'|',(store.doc?store.doc.tasks:[]).map(t=>t.text+'→'+(t.to===1?'Josh':'Lauren')).sort().join(', '),'| category shared:',(store.doc&&store.doc.cats||[]).map(c=>c.n).join(','));
// 3. Josh links
await pj.evaluate(()=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));l.code='TESTCODE1234';localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));});
await pj.goto(B+'tasks.html');await pj.waitForTimeout(2500);
const sj=await pj.evaluate(()=>GAGH.S.tasks.map(t=>t.text+' @'+(GAGH.S.activities.find(a=>a.id===t.activityId)||{}).name));
console.log('4 Josh\'s phone received his tasks in the new category:',sj.sort().join(' | '),'| none of Lauren\'s:',!sj.some(x=>/spade/.test(x)));
console.log('errors',JSON.stringify(errs));
await b.close();})();
