// CHECK: give-and-top
// H1.41: on the phone a household task can be made for, given to, or taken back from the other person (and a whole category given at once); the picker lists every
// household category; "Top priority" (at most three) pushes a task to the top of its lists and into Today first; Personal tasks show none of this.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:1000}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const doc=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.doc.v2')));
const notes=[];await p.route('**/notify/**',r=>{try{notes.push(JSON.parse(r.request().postData()));}catch(e){}r.fulfill({status:200,body:'{}'});});
await p.goto(B+'?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{
  localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0,code:'TESTCODE1234'}));
  const t=(id,text,o)=>Object.assign({id,text,size:'small',area:'house',to:0,done:false,n:1,updated:'2026-11-24T09:00:00Z'},o);
  localStorage.setItem('gagn.household.doc.v2',JSON.stringify({tasks:[
    t('a1','Pay the house insurance',{area:'bills',r:0,n:9}),t('a2','Book the boiler service',{r:10,n:8}),t('a3','Clear the gutters',{area:'garden',r:20,n:7}),
    t('a4','Renew the car tax',{area:'car',r:30,n:6}),t('a5','Order the new sofa',{r:40,n:5}),
    t('j1','Fix the dripping tap',{to:1,r:0})],gone:[],day:{},cats:[]}));
});
await p.goto(B+'tasks.html');await p.waitForTimeout(1200);
const mine=()=>p.evaluate(()=>GAGH.S.tasks.map(t=>t.text));
// personal task shows no household controls
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.activities.push({id:'w',name:'Work',created:n,updated:n});S.tasks.push({id:'p1',text:'Prepare the keynote',activityId:'w',created:n,updated:n});GAGH.commit();});
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('.rowtext',{hasText:'Prepare the keynote'}).click();await p.waitForTimeout(300);
console.log('1 a personal task offers no Give or Top priority:',!(await p.locator('button',{hasText:'Give to Josh'}).count())&&!(await p.locator('button',{hasText:'top priority'}).count()));
await p.locator('.sheet button',{hasText:'Cancel'}).click();await p.waitForTimeout(200);
// give a household task
await p.locator('.rowtext',{hasText:'Order the new sofa'}).click();await p.waitForTimeout(300);
await p.locator('.sheet button',{hasText:'Give to Josh'}).click();await p.waitForTimeout(600);
let d=await doc();
console.log('2 given to Josh:',d.tasks.find(t=>t.id==='a5').to===1,'| gone from Lauren\'s list:',!(await mine()).includes('Order the new sofa'));
// take it back from Josh's screen
await p.locator('.sorts .btn',{hasText:'Josh'}).click();await p.waitForTimeout(400);
await p.locator('[aria-label="Take over: Order the new sofa"]').click();await p.waitForTimeout(600);
d=await doc();console.log('3 taken back from Josh\'s screen:',d.tasks.find(t=>t.id==='a5').to===0,'| back on Lauren\'s list:',(await mine()).includes('Order the new sofa'));
// add for Josh in a category that had no activity yet (Garden has a1.. a3 -> choose Paperwork which has none)
await p.locator('.sorts .btn',{hasText:'Household'}).click();await p.waitForTimeout(300);
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('[aria-label="Choose category for this task"]').click();await p.waitForTimeout(300);
const heads=await p.locator('.sheet .note').allTextContents();
console.log('4 picker has Personal and Household sections:',heads.join(' | '),'| lists Paperwork:',await p.locator('.sheet .opt',{hasText:'Paperwork'}).count());
await p.locator('.sheet .opt',{hasText:'Paperwork'}).click();await p.waitForTimeout(500);
console.log('5 For me / For Josh chips:',(await p.locator('.addwrap .chip[aria-label^="This task is for"]').allTextContents()).join(' | '));
await p.locator('.addwrap .chip',{hasText:'For Josh'}).click();await p.waitForTimeout(200);
await p.fill('#addin','Renew the passports');await p.locator('.addbox .go').click();await p.waitForTimeout(600);
d=await doc();const np=d.tasks.find(t=>t.text==='Renew the passports');
console.log('6 task made for Josh in Paperwork:',!!np&&np.to===1&&np.area==='paper','| not on Lauren\'s list:',!(await mine()).includes('Renew the passports'),'| message:',(await p.locator('.addwrap .note').innerText()).slice(0,50));
// top priority + limit
const topBtn=async(txt)=>{await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(250);await p.locator('.rowtext',{hasText:txt}).click();await p.waitForTimeout(300);await p.locator('.sheet button',{hasText:'Make this top priority'}).click();await p.waitForTimeout(400);};
await topBtn('Renew the car tax');
console.log('7 marked top: first in Small list:',(await p.locator('.smalllist .rowtext').first().innerText()).replace(/\s+/g,' ').slice(0,40),'| pill:',await p.locator('.toppill').count());
d=await doc();console.log('  shared with the household list:',!!d.tasks.find(t=>t.id==='a4').top);
await topBtn('Clear the gutters');await topBtn('Book the boiler service');
await p.locator('.rowtext',{hasText:'Pay the house insurance'}).click();await p.waitForTimeout(300);
await p.locator('.sheet button',{hasText:'Make this top priority'}).click();await p.waitForTimeout(300);
console.log('8 a fourth is refused with a message:',(await p.locator('.sheet .note').first().innerText()).slice(0,60),'| count top:',(await p.evaluate(()=>GAGH.S.tasks.filter(t=>t.top).length)));
await p.locator('.sheet button',{hasText:'Cancel'}).click();await p.waitForTimeout(200);
// Today puts the top ones first
await p.locator('.navscroll button',{hasText:'Today'}).first().click();await p.waitForTimeout(300);
await p.getByText('Automatic',{exact:true}).click();await p.waitForTimeout(700);
const tiles=(await p.locator('.tile, .smallcard, [class*=card]').allInnerTexts()).join(' ').replace(/\s+/g,' ');
const pos=x=>tiles.indexOf(x);
console.log('9 Today: top tasks come before Pay the house insurance:',pos('Renew the car tax')>-1&&pos('Renew the car tax')<pos('Pay the house insurance'),pos('Clear the gutters')<pos('Pay the house insurance'),pos('Book the boiler')<pos('Pay the house insurance'));
// Josh's screen: top flag
await p.locator('.navscroll button',{hasText:'Big'}).first().click();await p.waitForTimeout(300);
await p.locator('.sorts .btn',{hasText:'Josh'}).click();await p.waitForTimeout(400);
await p.locator('[aria-label="Make top priority: Fix the dripping tap"]').click();await p.waitForTimeout(500);
d=await doc();console.log('10 flagged on Josh\'s screen:',!!d.tasks.find(t=>t.id==='j1').top,'| first in his Small list:',(await p.locator('.orow:not(.big) .otext').first().innerText()).split('\n')[0]);
// category choice for Josh
await p.selectOption('[aria-label="Category for the new task"]','garden');await p.fill('#oaddin','Mow the lawn');await p.locator('.oadd .btn',{hasText:'Add small task'}).click();await p.waitForTimeout(500);
d=await doc();const ml=d.tasks.find(t=>t.text==='Mow the lawn');console.log('11 added for Josh in a chosen category:',!!ml&&ml.to===1&&ml.area==='garden');
// give a whole category
await p.locator('.sorts .btn',{hasText:'Household'}).click();await p.waitForTimeout(300);
await p.locator('.navscroll button',{hasText:'Categories'}).first().click();await p.waitForTimeout(300);
await p.locator('.row, .arow, [class*=row]',{hasText:'Major bills'}).first().click();await p.waitForTimeout(400);
await p.locator('button',{hasText:'Give everything here to Josh'}).click();await p.waitForTimeout(700);
d=await doc();console.log('12 whole category given:',d.tasks.find(t=>t.id==='a1').to===1);
console.log('13 Josh was told (give, add for him, whole category, top priority):',notes.length,'|',notes.map(n=>n.to+':'+n.title+' / '+n.body).join(' ; '));
// a phone that is NOT linked still offers the choice, with a note
await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('gagn.household.local.v2'));delete l.code;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));});
await p.goto(B+'tasks.html');await p.waitForTimeout(900);
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('.rowtext',{hasText:'Book the boiler service'}).click();await p.waitForTimeout(300);
console.log('14 unlinked phone: Give button present:',await p.locator('.sheet button',{hasText:'Give to Josh'}).count(),'| note:',(await p.locator('.sheet .note').last().innerText()).slice(0,50));
console.log('errors',JSON.stringify(errs));
await b.close();})();
