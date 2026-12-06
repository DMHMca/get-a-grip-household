// CHECK: household-link
// The household link page inside the app (⋮, Household link): create a household code, the QR code and link appear, a second phone joins by typing the code and by the link; scanning decodes the app's own household QR code.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:390,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'tasks.html');await p.waitForTimeout(600);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0,hhOff:false,wallOff:true}));});
await p.goto(B+'tasks.html');await p.waitForTimeout(900);
await p.locator('.menubtn').click();await p.waitForTimeout(250);
console.log('menu line present:',await p.locator('.sheet .opt',{hasText:'Household link'}).count()===1);
await p.locator('.sheet .opt',{hasText:'Household link'}).click();await p.waitForTimeout(300);
console.log('not linked: create, join and scan offered:',await p.getByRole('button',{name:'Create a household code'}).count(),await p.getByRole('button',{name:'Link this device'}).count(),await p.getByRole('button',{name:'Scan a QR code'}).count());
await p.getByRole('button',{name:'Create a household code'}).click();await p.waitForTimeout(900);
const code=await p.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.local.v2')).code);
console.log('code made (12 characters):',code&&code.length===12);
console.log('linked page shows QR, Share, Copy, Email, Scan:',await p.locator('.qrwrap svg').count(),await p.getByRole('button',{name:'Share…'}).count(),await p.getByRole('button',{name:'Copy the link'}).count(),await p.locator('#hcemail').count(),await p.getByRole('button',{name:'Scan a QR code'}).count());
// the QR decodes to the join link
await p.waitForTimeout(500);
const dec=await p.evaluate(async(code)=>{await new Promise(r=>GAGH.pcLoadJsqr(r));const svg=document.querySelector('.qrwrap svg');const x=new XMLSerializer().serializeToString(svg);const img=new Image();img.src='data:image/svg+xml;base64,'+btoa(x);await new Promise(r=>img.onload=r);const cv=document.createElement('canvas');cv.width=cv.height=400;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,400,400);cx.drawImage(img,0,0,400,400);const d=cx.getImageData(0,0,400,400);const r=jsQR(d.data,400,400);return r&&r.data;},code);
console.log('QR holds the join link:',/\?join=/.test(dec||'')&&(dec||'').includes(code));
// a second phone joins by typing the code
const c2=await b.newContext({viewport:{width:390,height:900}});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));await c2.route('**/household-store.*/**',r=>r.abort());
await q.goto(B+'tasks.html');await q.waitForTimeout(600);
await q.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:1,hhOff:false,wallOff:true}));});
await q.goto(B+'tasks.html');await q.waitForTimeout(900);
await q.locator('.menubtn').click();await q.waitForTimeout(250);await q.locator('.sheet .opt',{hasText:'Household link'}).click();await q.waitForTimeout(300);
await q.fill('#hjoin',code.replace(/(.{4})(?=.)/g,'$1-').toLowerCase());await q.getByRole('button',{name:'Link this device'}).click();await q.waitForTimeout(600);
console.log('second phone joined with the typed code:',(await q.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.local.v2')).code))===code);
// the link opens and joins
const c3=await b.newContext({viewport:{width:390,height:900}});const w=await c3.newPage();await c3.route('**/household-store.*/**',r=>r.abort());
await w.goto(B+'?join='+code);await w.waitForTimeout(1200);
console.log('opening the link joins:',(await w.evaluate(()=>JSON.parse(localStorage.getItem('gagn.household.local.v2')||'{}').code))===code,'| lands on:',w.url().replace(B,''));
// the old Settings, Link tab points to the new page
const c4=await b.newContext({viewport:{width:390,height:900}});const o=await c4.newPage();await c4.route('**/household-store.*/**',r=>r.abort());
await o.goto(B+'tasks.html');await o.waitForTimeout(500);await o.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:1,hhOff:false,wallOff:true}));});
await o.goto(B+'?plan=1#set-link');await o.waitForTimeout(900);
console.log('old Link tab has the Open Household link button:',await o.getByRole('link',{name:'Open Household link'}).count());
await o.getByRole('link',{name:'Open Household link'}).click();await o.waitForTimeout(1000);
console.log('it opens the new page:',await o.getByRole('button',{name:'Create a household code'}).count()===1,'| address clean:',!/#hlink/.test(o.url()));
console.log('errors',JSON.stringify(errs));await b.close();})();
