// CHECK: colour-bars
// Colour choice (accent) and the extra option to colour the phone's top and bottom bars (meta theme-color): Plain by default (matches the app), Coloured uses the chosen colour, kept per device.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
const metas=()=>p.evaluate(()=>[...document.querySelectorAll('meta[name="theme-color"]')].map(m=>(m.media||'any')+':'+m.content).join(' | '));
console.log('1 plain by default:',await metas());
await p.locator('.menubtn').click();await p.waitForTimeout(200);
console.log('1b fourteen colours offered, including pink and light blue:',await p.locator('.swatch').count(),await p.locator('.swatch[aria-label="Pink"]').count(),await p.locator('.swatch[aria-label="Light blue"]').count());
await p.locator('.swatch[aria-label="Light blue"]').click();await p.waitForTimeout(200);
console.log('2 colour alone leaves the bars plain:',await metas());
await p.getByRole('group',{name:'Top and bottom of the screen'}).getByRole('button',{name:'Coloured'}).click();await p.waitForTimeout(300);
console.log('3 Coloured takes the chosen colour:',await metas(),'| page edges:',await p.evaluate(()=>document.documentElement.style.backgroundColor));
console.log('3b swatch shows the real colour:',await p.locator('.swatch[aria-label="Light blue"]').evaluate(e=>getComputedStyle(e).backgroundColor),'| the colour used inside the app:',await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()));
await p.reload();await p.waitForTimeout(1200);
console.log('4 remembered after a reload:',await metas());
await p.locator('.menubtn').click();await p.waitForTimeout(200);
await p.getByRole('group',{name:'Top and bottom of the screen'}).getByRole('button',{name:'Plain'}).click();await p.waitForTimeout(300);
console.log('5 Plain again:',await metas(),'| page edges:',JSON.stringify(await p.evaluate(()=>document.documentElement.style.backgroundColor)));
console.log('errors',JSON.stringify(errs));await b.close();})();
