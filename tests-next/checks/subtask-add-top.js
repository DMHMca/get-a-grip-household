// CHECK: subtask-add-top
// On a big task with many subtasks the "Add a subtask" box sits at the TOP of the Subtasks section (above the list), visible without scrolling, and adding works.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.tasks.push({id:'big1',text:'Sell the old laptops',size:'big',created:n,updated:n});for(let i=1;i<=12;i++)S.tasks.push({id:'s'+i,text:'Step number '+i,parent:'big1',created:n,updated:n});GAGH.commit();});
await p.locator('.navscroll button',{hasText:'Big'}).first().click();await p.waitForTimeout(300);
await p.getByRole('button',{name:/Edit big task: Sell the old laptops/}).click();await p.waitForTimeout(500);await H.expand(p);
const pos=await p.evaluate(()=>{const i=document.getElementById('subadd').getBoundingClientRect(),f=document.querySelector('.subrow').getBoundingClientRect(),vh=innerHeight;return {inputTop:Math.round(i.top),inputH:Math.round(i.height),firstStepTop:Math.round(f.top),viewport:vh};});
console.log('1 add box is above the first subtask and on screen:',JSON.stringify(pos),pos.inputTop<pos.firstStepTop&&pos.inputTop+pos.inputH<pos.viewport,'| tall enough:',pos.inputH>=44);
await p.fill('#subadd','A brand new step');await p.getByRole('button',{name:'Add',exact:true}).click();await p.waitForTimeout(600);
const n=await p.evaluate(()=>GAGH.S.tasks.filter(t=>t.parent==='big1').map(t=>t.text));
console.log('2 adding works:',n.length,n[n.length-1]);
console.log('errors',JSON.stringify(errs));await b.close();})();
