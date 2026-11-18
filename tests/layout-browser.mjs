import assert from 'node:assert/strict';
import {inspectRenderedText} from '../scripts/render-audit.mjs';
export async function checkLayout(browser,origin){
 const report=[];
 for(const [width,dpr] of [[320,1],[390,2],[430,1],[1280,1]]){
  const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:dpr});
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin&&route.request().method()==='GET'?route.continue():route.abort());
  try{
   const page=await context.newPage();await page.goto(origin+'/examples/layout-check.html');
   const measure=()=>page.evaluate(()=>{const title=document.querySelector('#form-title').getBoundingClientRect(),field=document.querySelector('#first-field').getBoundingClientRect();return {gap:field.top-title.bottom,titleX:title.x,fieldX:field.x,overflow:document.documentElement.scrollWidth>innerWidth};});
   const before=await measure();assert.equal(before.gap,8);assert.equal(before.titleX,before.fieldX);assert(!before.overflow);
   await page.locator('#show-feedback').click();assert(await page.locator('#feedback').isVisible());assert((await measure()).gap>8);
   await page.locator('#clear-feedback').click();assert.deepEqual(await measure(),before);
   // The spacing tool must not reintroduce padding on stack-owned sections.
   await page.getByRole('button',{name:'间距',exact:true}).click();await page.getByRole('slider',{name:'区块上下间距'}).fill('32');await page.getByRole('button',{name:'关闭间距设置'}).click();
   assert.equal(await page.locator('#example-panel').evaluate(e=>getComputedStyle(e).paddingTop),width>768?'18px':'16px');
   assert.equal(await page.evaluate(()=>{const sections=document.querySelectorAll('#layout-example>.section');return sections[1].getBoundingClientRect().top-sections[0].getBoundingClientRect().bottom;}),width>768?32:24);
   assert.equal((await measure()).gap,8);
   const typography=await inspectRenderedText(page,[1,2,3].map(i=>`.type-samples li:nth-child(${i})`));
   for(const element of typography.elements){assert.equal(element.fontWeight,'400');assert.equal(element.fontSynthesis,'none');assert(element.renderedFonts.length>0);}
   // Systems may use different CJK and Latin faces; report them, don't claim one font.
   if(process.env.SCREENSHOT_DIR)await page.screenshot({path:`${process.env.SCREENSHOT_DIR}/layout-${width}-${dpr}x.png`,fullPage:true});
   report.push({width,...before,typography});
  }finally{await context.close();}
 }
 return report;
}
