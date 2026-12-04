// CHECK: tutorial-page
// The step-by-step tutorial page: 20 sequences in three parts, each with Back / Again / Play-Pause / Next buttons, a slower-speed switch, a keep-going switch,
// a list of every sequence, arrow-key shortcuts, the place kept in the address, and every clip file present. (The test browser cannot decode H.264, so it
// checks the page and the files, not the picture.)
const {chromium}=require('playwright');
const B='http://localhost:8765/get-a-grip-household/next/tutorial/';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:900}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B);await p.waitForTimeout(400);
const n=await p.locator('#list button').count();
console.log('1 sequences listed:',n,'| parts:',await p.locator('.part').count(),'| first title:',await p.locator('#title').innerText(),'| where:',await p.locator('#where').innerText());
console.log('2 buttons:',(await p.locator('.bar button').allInnerTexts()).join(' | '),'| Back disabled on the first:',await p.locator('#back').isDisabled());
await p.click('#next');await p.waitForTimeout(300);
console.log('3 Next goes to the second clip:',await p.evaluate(()=>document.getElementById('v').getAttribute('src')),'|',await p.locator('#title').innerText(),'| address:',await p.evaluate(()=>location.hash));
await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);
console.log('4 arrow key goes on:',await p.locator('#where').innerText());
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(200);await p.click('#back');await p.waitForTimeout(200);
console.log('5 Back twice returns to the start:',await p.locator('#title').innerText(),'| Back disabled:',await p.locator('#back').isDisabled());
await p.click('#slow');await p.waitForTimeout(100);
console.log('6 slower speed:',await p.evaluate(()=>document.getElementById('v').playbackRate),'|',await p.locator('#slow').innerText());
await p.click('#all summary');await p.click('#list button >> nth=11');await p.waitForTimeout(200);await p.evaluate(()=>{});
console.log('7 the list jumps to a sequence:',await p.locator('#title').innerText(),'|',await p.locator('#where').innerText());
await p.goto(B+'?r=1#20');await p.waitForTimeout(300);
console.log('8 the address opens a sequence:',await p.locator('#title').innerText(),'| Next disabled on the last:',await p.locator('#next').isDisabled());
// every clip exists
let ok=0,bad=[];for(let i=0;i<20;i++){const r=await p.request.get(B+'clips/c'+(i<10?'0':'')+i+'.mp4');if(r.ok()&&(await r.body()).length>20000)ok++;else bad.push(i);}
console.log('9 clips present:',ok,'of 20',bad.length?'missing '+bad.join():'');
await p.setViewportSize({width:390,height:900});await p.goto(B);await p.waitForTimeout(300);await p.screenshot({path:'tutorial-phone.png'});
await p.setViewportSize({width:1280,height:800});await p.waitForTimeout(200);await p.screenshot({path:'tutorial-desktop.png'});
console.log('errors',JSON.stringify(errs));
await b.close();})();
