// CHECK: psync-scan
// "Scan a QR code" on the Personal sync page: the camera opens and is released again on Cancel, the QR reader (jsQR) decodes the app's own QR code
// (link form and bare code), and a scanned code is joined with the same rules as a typed one. A real camera pointed at a real screen was NOT tried.
const {chromium}=require('playwright');
require('../lib/owner-named')(require('playwright').chromium);
const fs=require('fs');
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const c=await b.newContext({viewport:{width:390,height:844},permissions:['camera']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await c.route('**/household-store.*/**',r=>r.abort());
await p.addInitScript(()=>{window.__streams=[];const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async(o)=>{const s=await g(o);window.__streams.push(s);return s;};});
await p.goto(B+'?solo=1');await p.waitForTimeout(1500);
await p.locator('.menubtn').click();await p.waitForTimeout(200);await p.locator('.sheet .opt',{hasText:'Personal sync'}).click();await p.waitForTimeout(500);
console.log('1 the Scan button is there beside Join:',await p.getByRole('button',{name:'Scan a QR code'}).count(),await p.getByRole('button',{name:'Join with a personal code'}).count());
await p.getByRole('button',{name:'Scan a QR code'}).click();await p.waitForTimeout(2500);
const live=await p.evaluate(()=>({streams:window.__streams.length,live:window.__streams.flatMap(s=>s.getTracks()).filter(t=>t.readyState==='live').length,vw:(document.querySelector('.sheet video')||{}).videoWidth}));
console.log('2 camera opened:',JSON.stringify(live));
await p.getByRole('button',{name:'Cancel',exact:true}).click();await p.waitForTimeout(500);
const after=await p.evaluate(()=>window.__streams.flatMap(s=>s.getTracks()).filter(t=>t.readyState==='live').length);
console.log('3 Cancel releases the camera (live tracks left):',after,'| sheet closed:',await p.locator('.sheet video').count()===0);
// decode the app's own QR codes
const CODE='ABCDEFGHJKLMNPQR';
const res=await p.evaluate(async(CODE)=>{
  await new Promise(r=>GAGH.pcLoadJsqr(r));
  await new Promise((r,j)=>{const s=document.createElement('script');s.src='vendor/qrcode.js';s.onload=r;s.onerror=j;document.head.appendChild(s);});
  const out={};
  for(const [k,txt] of [['link','https://dmhmca.github.io/get-a-grip-household/next/?pjoin='+CODE],['bare',CODE]]){
    const q=qrcode(0,'M');q.addData(txt);q.make();const url=q.createDataURL(8,8);
    const img=new Image();img.src=url;await img.decode();out[k]=GAGH.pcDecodeImage(img,img.naturalWidth,img.naturalHeight);
  }
  return out;},CODE);
console.log('4 decodes the link QR and the bare-code QR:',res.link===CODE,res.bare===CODE);
console.log('errors',JSON.stringify(errs));await b.close();})();
