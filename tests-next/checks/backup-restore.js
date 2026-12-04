// CHECK: backup-restore
// Backup and restore (4 Dec 2026): a daily automatic copy on the device, kept for N days; Restore reads a backup file from the OLDER personal Get a grip,
// replaces the personal tasks, keeps household tasks, and saves a "before" copy so it can be undone. Downloaded files restore again.
const {chromium}=require('playwright');
const H=require(__dirname+'/_h.js');
require('../lib/owner-named')(require('playwright').chromium);
const B='http://localhost:8765/get-a-grip-household/next/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900},acceptDownloads:true});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(B+'?home=1');await p.waitForTimeout(300);
await p.evaluate(()=>{localStorage.setItem('gagn.household.local.v2',JSON.stringify({kind:'phone',whoSet:true,me:0}));});
await p.goto(B+'tasks.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const S=GAGH.S,n=GAGH.iso();S.activities.push({id:'w',name:'Work',created:n,updated:n},{id:'hh:house',name:'🏠 House',created:n,updated:n});
S.tasks.push({id:'p1',text:'Current personal task',activityId:'w',created:n,updated:n},{id:'h1',text:'Household gutter',activityId:'hh:house',created:n,updated:n});GAGH.commit();});
const recs=()=>p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('gagn.backups',1);q.onsuccess=()=>{const o=q.result.transaction('b').objectStore('b').getAll();o.onsuccess=()=>r(o.result.map(x=>x.id+'|'+x.kind+'|'+x.tasks));};q.onerror=()=>r(['err']);}));
await p.waitForTimeout(4000);
console.log('1 an automatic copy was saved today:',(await recs()).join(', '));
// the backup page
await p.locator('.menubtn').click();await p.waitForTimeout(200);await p.locator('.sheet .opt',{hasText:'Backup and restore'}).click();await p.waitForTimeout(600);
console.log('2 page lists the copy:',(await p.locator('.bkrow').allInnerTexts()).map(x=>x.replace(/\s+/g,' ')).join(' ; ').slice(0,120));
const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Download a backup'}).click()]);
const fs=require('fs');const path=await dl.path();const got=JSON.parse(fs.readFileSync(path,'utf8'));
console.log('3 downloaded file has the tasks:',got.tasks.length,got.tasks.map(t=>t.text).join(' | '));
// a file from the OLDER personal app
const old={v:1,updatedAt:1,activities:[{id:'o1',name:'Garden',created:'2026-01-01T00:00:00Z',archived:null,updated:'2026-01-01T00:00:00Z'}],
 tasks:[{id:'ot1',text:'Old app task one',activityId:'o1',created:'2026-01-01T00:00:00Z',done:null,updated:'2026-01-01T00:00:00Z'},{id:'ot2',text:'Old app big task',size:'big',activityId:'o1',created:'2026-01-01T00:00:00Z',done:null,updated:'2026-01-01T00:00:00Z'},{id:'ot3',text:'Old sub',parent:'ot2',created:'2026-01-01T00:00:00Z',done:null,updated:'2026-01-01T00:00:00Z'}],plans:[],gone:[],deleted:[],ord:{}};
fs.writeFileSync('old-backup.json',JSON.stringify(old));
await p.setInputFiles('#restorefile','old-backup.json');await p.waitForTimeout(1500);
const after=await p.evaluate(()=>GAGH.S.tasks.map(t=>t.text));
console.log('4 restored from the old app file:',after.join(' | '));
console.log('5 household task kept, personal one replaced:',after.includes('Household gutter'),!after.includes('Current personal task'));
console.log('6 a before-copy was saved:',(await recs()).filter(x=>x.indexOf('before-')===0).length);
// undo it from the page
await p.locator('.menubtn').click();await p.waitForTimeout(200);await p.locator('.sheet .opt',{hasText:'Backup and restore'}).click();await p.waitForTimeout(700);
const row=p.locator('.bkrow',{hasText:'Before a restore'}).first();await row.getByRole('button',{name:/^Restore/}).click();await p.waitForTimeout(1500);
const back=await p.evaluate(()=>GAGH.S.tasks.map(t=>t.text));
console.log('7 restoring the before-copy brings the old list back:',back.includes('Current personal task'),!back.includes('Old app task one'));
// pruning
await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('gagn.backups',1);q.onsuccess=()=>{const st=q.result.transaction('b','readwrite');const s=st.objectStore('b');for(let i=1;i<=6;i++){const d=new Date(Date.now()-i*864e5).toISOString();s.put({id:'auto-'+d.slice(0,10),at:d,kind:'auto',tasks:1,acts:1,json:'{}'});}st.oncomplete=r;};}));
await p.locator('.menubtn').click();await p.waitForTimeout(100);
await p.goto(B+'tasks.html');await p.waitForTimeout(500);
await p.evaluate(()=>localStorage.setItem('gagn.autoKeep','3'));
await p.reload();await p.waitForTimeout(5000);
console.log('8 keeping 3 days: autos left:',(await recs()).filter(x=>x.indexOf('auto-')===0).length);
console.log('errors',JSON.stringify(errs));
await b.close();})();
