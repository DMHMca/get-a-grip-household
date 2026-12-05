// Preloaded for every check (run.sh): the wall planner is Off by default in the app (owner, 5 Dec 2026), but most checks are about the planning side,
// so each browser context starts with it switched On unless the check chose otherwise (wall-planner-switch.js sets wallOff itself).
const {chromium}=require('playwright');
const launch=chromium.launch.bind(chromium);
chromium.launch=async function(...a){
  const b=await launch(...a);const nc=b.newContext.bind(b);
  b.newContext=async function(...c){const ctx=await nc(...c);
    await ctx.addInitScript(()=>{try{if(sessionStorage.getItem('nowall'))return;var l=JSON.parse(localStorage.getItem('gagn.household.local.v2')||'null');if(l&&l.wallOff===undefined){l.wallOff=false;localStorage.setItem('gagn.household.local.v2',JSON.stringify(l));}else if(!l){localStorage.setItem('gagn.household.local.v2',JSON.stringify({wallOff:false}));}}catch(e){}});return ctx;};
  return b;};
