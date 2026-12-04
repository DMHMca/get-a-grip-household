// Helpers for the redesigned screens (full-screen New task, sections in Edit task, whose-lists switch).
exports.expand=async(p)=>{await p.evaluate(()=>document.querySelectorAll('.sheet.full .ahm[aria-expanded=false]').forEach(b=>b.click()));await p.waitForTimeout(100);};
exports.toJosh=async(p)=>{await p.locator('.whoseb').click();await p.waitForTimeout(150);await p.locator('.sheet .opt',{hasText:'Josh'}).click();await p.waitForTimeout(400);};
exports.toMe=async(p,name)=>{await p.locator('.whoseb').click();await p.waitForTimeout(150);await p.locator('.sheet .opt',{hasText:name||'Lauren'}).click();await p.waitForTimeout(400);};
exports.newCat=async(p)=>{const pb=p.locator('.plusbtn[aria-label="New category"]');if(!(await pb.count()))await p.locator('.navscroll button',{hasText:'Categories'}).click();await p.waitForTimeout(150);await pb.click();await p.waitForTimeout(300);};
// o: {big, hh, who:'Josh'|'Lauren', cat:'text in the category name', nav:'Small'|'Big'}
exports.addTask=async(p,text,o={})=>{
  await p.locator('.navscroll button',{hasText:o.big?'Big':'Small'}).first().click();await p.waitForTimeout(200);
  await p.locator('.plusbtn').click();await p.waitForTimeout(250);
  await p.fill('#sheetin',text);
  if(o.hh)await p.locator('.ww .sb',{hasText:'Household'}).click();
  if(o.who)await p.locator('.ww .sb',{hasText:o.who}).click();
  if(o.cat){const v=await p.locator('.ww select option').evaluateAll((os,n)=>{const x=os.find(y=>y.textContent.includes(n));return x&&x.value;},o.cat);await p.selectOption('.ww select',v);}
  await p.getByRole('button',{name:'Save',exact:true}).click();await p.waitForTimeout(500);
};
