import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

export async function checkStudio(browser,origin){
 const ctx=await browser.newContext({viewport:{width:1280,height:900}});
 const errors=[];
 await ctx.route('**/*',route=>{
  if(new URL(route.request().url()).origin===origin&&route.request().method()==='GET')return route.continue();
  errors.push('unexpected network');return route.abort();
 });
 try{
  const p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(4000);
  const css=(selector,key)=>p.locator(selector).first().evaluate((el,k)=>getComputedStyle(el).getPropertyValue(k).trim(),key);
  const mode=name=>p.locator('[data-mode="'+name+'"]').click();
  const checkSize=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.goto(origin+'/studio.html');
  const presets=p.locator('[data-palette]');
  assert.equal(await presets.count(),12);
  const distinct=new Set();
  for(const preset of await presets.all()){
   await preset.click();
   distinct.add(await css('#preview','--primary'));
  }
  assert.equal(distinct.size,12);
  await p.locator('[data-palette=night]').click();
  await p.getByLabel('主色色值').fill('938ACF');
  assert.equal(await css('#preview','--primary'),'#938ACF');
  await mode('space');
  await p.locator('#card-padding').fill('28');
  await p.locator('#control-height').fill('50');
  await mode('type');
  await p.locator('#font').selectOption('kai');
  await p.locator('#body-size').fill('19');
  await p.locator('#save').click();
  await p.reload();
  assert.equal(await css('.story','padding-top'),'28px');
  assert.equal(await css('.story p','font-size'),'19px');
  assert.match(await css('.story p','font-family'),/KaiTi/);
  assert.equal(await css('#preview','--primary'),'#938ACF');
  await mode('icons-page');
  assert.equal(await p.locator('[data-icon]').count(),6);
  for(const icon of ['wink','hello','point','cheer','skewer','spoon']){
   await p.locator('[data-icon="'+icon+'"]').click();
   assert.match(await p.locator('link[rel=icon]').getAttribute('href'),new RegExp(icon+'.webp$'));
   await p.locator('[data-brand]').evaluate(img=>img.decode());
  }
  await p.goto(origin);
  assert.match(await p.locator('[data-brand]').getAttribute('src'),/spoon.webp$/);
  await p.getByRole('link',{name:'主题编辑器'}).click();
  await mode('type');
  await p.locator('#font').selectOption('local');
  await p.locator('#family').fill('Example Family');
  assert.match(await css('.story p','font-family'),/Example Family/);
  await p.locator('#file').setInputFiles(new URL('../src/assets/studio-kai.woff2',import.meta.url).pathname);
  await p.waitForFunction(()=>document.getElementById('font-note').textContent.includes('studio-kai'));
  const download=p.waitForEvent('download');
  await p.locator('#download').click();
  const file=await download;
  const theme=await readFile(await file.path(),'utf8');
  assert.match(theme,/theme-font.woff2/);
  assert.doesNotMatch(theme,/icon-colorblock|studio-kai|data:|https?:/);
  assert.deepEqual(await p.evaluate(content=>{
    const style=document.createElement('style');style.textContent=content;document.head.append(style);
    const result=['--body-size','--primary','--mobile-card-padding'].map(k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim());
    style.remove();return result;
  },theme),['19px','#938ACF','28px']);
  await p.locator('#reset').click();
  for(const width of [320,390,768,921,1440]){
   await p.setViewportSize({width,height:840});
   for(const name of ['colors','type','space','icons-page']){await mode(name);await checkSize();}
   for(const name of ['read','form','cards']){
    await p.locator('[data-sample="'+name+'"]').click();
    await checkSize();
   }
  }
  assert.deepEqual(errors,[]);
  return {theme:true,icons:true,export:true,localFont:true};
 }finally{await ctx.close();}
}
