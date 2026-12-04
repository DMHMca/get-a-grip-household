// CHECK: pwa-files
// The install file and the offline-support file must be real: an empty manifest.webmanifest makes Chrome say "This app cannot be installed" and an empty sw.js loses
// offline use and reminders. (Both were emptied by mistake in N0.6 and nothing caught it.) Checks they parse, name the preview, scope it to /next/, and that every icon exists at its stated size.
const fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..','..','next');let bad=[];
const m=JSON.parse(fs.readFileSync(path.join(D,'manifest.webmanifest'),'utf8')||'null')||{};
console.log('1 manifest:',m.name,'| id',m.id,'| start',m.start_url,'| scope',m.scope,'| display',m.display,'| theme',m.theme_color);
if(!m.name||!m.id||!/\/next\//.test(m.id)||m.scope!=='./'||m.display!=='standalone')bad.push('manifest basics');
const png=f=>{const b=fs.readFileSync(path.join(D,f));return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);};
for(const i of (m.icons||[])){const got=png(i.src);console.log('2 icon',i.src,'says',i.sizes,'is',got);if(got!==i.sizes)bad.push('icon '+i.src);}
if(!(m.icons||[]).length)bad.push('no icons');
const sw=fs.readFileSync(path.join(D,'sw.js'),'utf8');
console.log('3 sw.js:',sw.length,'bytes | cache:',(sw.match(/const CACHE='([^']*)'/)||[])[1],'| handlers:',['install','activate','fetch','push','notificationclick'].filter(x=>sw.includes("addEventListener('"+x+"'")).join(','));
if(sw.length<500||!/gagn-/.test(sw)||!sw.includes("addEventListener('fetch'"))bad.push('sw.js');
for(const f of ['index.html','tasks.html']){const t=fs.readFileSync(path.join(D,f),'utf8');const v=(t.match(/APP_VERSION='([^']*)'/)||[])[1];console.log('4',f,'version',v);}
console.log('errors',JSON.stringify(bad));
