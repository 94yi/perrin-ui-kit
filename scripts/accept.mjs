import {launch} from './chrome.mjs';
import {checkBrowser} from '../tests/browser-check.mjs';
import {compare} from './diff.mjs';
import {mkdir,rm,writeFile,readFile,copyFile} from 'node:fs/promises';
import {once} from 'node:events';
import axeCore from 'axe-core';
import assert from 'node:assert/strict';
import {guide} from '../src/agent-guide.js';

const out='artifacts/ui',base='tests/screenshots';
const update=process.argv.includes('--update');
if(update && process.env.CI) throw Error('Cannot rewrite baselines in CI');
const report={passed:false,update,cases:[],failures:[]};
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
process.argv.push('--dist');
process.env.PORT='0';
const {server}=await import('./serve.mjs');
if(!server.listening)await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
let browser;
async function inspect(name,width,height){
  const id=name+'-'+width;
  const entry={id,width,height,issues:[]};
  report.cases.push(entry);
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,
    locale:'zh-CN',timezoneId:'UTC',reducedMotion:'reduce'});
  try{
    const page=await ctx.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>entry.issues.push(e.message));
    page.on('response',r=>{if(r.status()>=400)entry.issues.push(r.url())});
    await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    await page.goto(origin+(name==='home'?'/':'/studio.html'));
    await page.locator(name==='home'?'#palette':'[data-palette]').first().waitFor();
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(i=>i.decode()));
    });
    entry.geometry=await page.evaluate(()=>{
      const small=[];
      for(const el of document.querySelectorAll('button,select,input:not([type=hidden]),a[href],textarea,[role=button],[role=tab],[role=switch],[role=checkbox]')){
        if(el.matches('p a') && getComputedStyle(el).display==='inline')continue;
        if(!el.checkVisibility()||el.closest('[inert]'))continue;
        const hit=el.matches('input[type=checkbox]') ? (el.closest('label')||el) : el;
        const {width:w,height:h}=hit.getBoundingClientRect();
        if(w<44||h<44)small.push([el.id||el.outerHTML.slice(0,72),w,h]);
      }
      return {small,overflow:document.documentElement.scrollWidth-innerWidth};
    });
    if(entry.geometry.small.length)entry.issues.push('targets under 44px');
    if(entry.geometry.overflow>0)entry.issues.push('horizontal overflow');
    const png=await page.screenshot({animations:'disabled',caret:'hide',path:out+'/'+id+'.png'});
    if(!update){
      try{
        const expected=await readFile(base+'/'+id+'.png');
        const {count,pixels,diff}=compare(expected,png);
        entry.visual={count,pixels};
        if(diff){
          await writeFile(out+'/'+id+'.diff.png',diff);
          await writeFile(out+'/'+id+'.expected.png',expected);
          entry.issues.push(count+' pixels changed');
        }
      }catch(e){entry.issues.push(e.message)}
    }
    await page.addScriptTag({content:axeCore.source});
    const axe=await page.evaluate(()=>window.axe.run({preload:false,runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
    entry.axe=axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
    entry.manual=axe.incomplete.map(v=>v.id);
    if(entry.axe.length)entry.issues.push('axe');
  }catch(e){entry.issues.push(e.message)}
  finally{await ctx.close()}
  console.log(id,entry.issues);
  if(entry.issues.length)report.failures.push(id);
}
async function copyTest(){
  const ctx=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
  try{
    const p=await ctx.newPage();
    p.setDefaultTimeout(6000);
    await p.goto(origin+'/Perrin-UI-Kit.html');
    const copy=p.getByRole('button',{name:'复制 Agent 提示词'});
    await p.addScriptTag({content:axeCore.source});
    report.themes=[];
    for(const swatch of await p.locator('[data-palette]').all()){
      await swatch.click();
      const violations=await p.evaluate(async()=> (await window.axe.run(document.querySelector('#preview'),{
        preload:false,runOnly:{type:'rule',values:['color-contrast']}
      })).violations.map(v=>v.nodes.map(n=>n.target)));
      report.themes.push({name:await swatch.getAttribute('data-palette'),violations});
      if(violations.length)report.failures.push('Theme contrast: '+await swatch.getAttribute('data-palette'));
      await copy.click();
      const text=await p.evaluate(()=>navigator.clipboard.readText());
      const color=await p.locator('#preview').evaluate(e=>getComputedStyle(e).getPropertyValue('--primary').trim());
      assert(text.startsWith(guide)&&text.includes('--primary: '+color+';'));
    }
    assert.equal(await p.locator('[data-palette]').count(),12);
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:null}));
    await copy.click();
    assert((await p.locator('dialog textarea').inputValue()).startsWith(guide));
    const dialog=await p.evaluate(async()=>(await window.axe.run(document.querySelector('dialog'),{
      preload:false,runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
    })).violations.map(v=>v.id));
    assert.deepEqual(dialog,[]);
    report.copy={themes:12,fallback:true};
  }finally{await ctx.close()}
}
try{
  browser=await launch();
  report.browser=browser.version();
  for(const name of ['home','studio'])
    for(const [w,h] of [[360,800],[768,1024],[1440,900]])await inspect(name,w,h);
  report.flow=await checkBrowser(browser,origin);
  await copyTest();
  if(update&&!report.failures.length){
    await mkdir(base,{recursive:true});
    for(const {id} of report.cases)await copyFile(out+'/'+id+'.png',base+'/'+id+'.png');
  }
  report.passed=!update&&!report.failures.length;
  report.baselineWritten=update&&!report.failures.length;
}catch(e){report.failures.push(e.stack)}
finally{
  await browser?.close();
  server.close();
  await writeFile(out+'/report.json',JSON.stringify(report,null,2));
}
if(!report.passed&&!report.baselineWritten){console.error(report.failures);process.exitCode=1}
