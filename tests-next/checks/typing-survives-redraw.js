// CHECK: typing-survives-redraw
// Owner report (4 Dec): typing in the New task name box "did not allow typing". Cause: any redraw while the screen was open (a background sync, an update notice) rebuilt the box
// and selected its text, so the next letter replaced everything. Now a redraw keeps the focused text box, its text and its cursor. Typed with real key presses on a Pixel-like phone,
// with a redraw forced between letters. Also: the New task screen has its own "Add a subtask" box.
const {chromium,devices}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.locator('.navscroll button',{hasText:'Small'}).first().click();await p.waitForTimeout(300);
await p.locator('.plusbtn').click();await p.waitForTimeout(500);
await p.locator('#sheetin').tap();
for(const ch of 'Order a boot rack'){await p.keyboard.type(ch,{delay:30});if('o r'.includes(ch))await p.evaluate(()=>GAGH.render());}
console.log('1 name keeps every letter through redraws:',JSON.stringify(await p.inputValue('#sheetin')),'| focus kept:',await p.evaluate(()=>document.activeElement.id));
// subtask box on the New task screen
await p.locator('.ahm',{hasText:'Subtasks'}).click();await p.waitForTimeout(200);
await p.locator('#nisubadd').tap();await p.keyboard.type('Measure the space');await p.getByRole('button',{name:'Add',exact:true}).first().tap();await p.waitForTimeout(300);
console.log('2 first subtask added, box still open and focused:',await p.evaluate(()=>document.activeElement.id),'| box empty:',(await p.inputValue('#nisubadd'))==='');
await p.keyboard.type('Check the price');await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log('3 second added with Enter; summary:',(await p.locator('.ahm',{hasText:'Subtasks'}).innerText()).replace(/\s+/g,' '));
await p.getByRole('button',{name:'Save',exact:true}).tap();await p.waitForTimeout(700);
const t=await p.evaluate(()=>{const S=GAGH.S,x=S.tasks.find(t=>t.text==='Order a boot rack');return x&&S.tasks.filter(s=>s.parent===x.id).map(s=>s.text);});
console.log('4 saved with its subtasks:',JSON.stringify(t));
// edit screen: typing survives a redraw too
await p.getByRole('button',{name:/Edit task: Order a boot rack/}).tap();await p.waitForTimeout(500);
await p.locator('#sheetin').tap();await p.keyboard.press('End');
for(const ch of ' today'){await p.keyboard.type(ch,{delay:30});if(ch==='o')await p.evaluate(()=>GAGH.render());}
console.log('5 edit name keeps typing through a redraw:',JSON.stringify(await p.inputValue('#sheetin')));
console.log('errors',JSON.stringify(errs));await b.close();})();
