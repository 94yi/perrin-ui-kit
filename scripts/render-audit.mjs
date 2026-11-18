/** Chromium/Playwright-only diagnostic. Pass your own selectors; no runtime dependency. */
export async function inspectRenderedText(page,selectors){
 await page.evaluate(()=>document.fonts.ready);
 const session=await page.context().newCDPSession(page);
 try{
  await session.send('DOM.enable');await session.send('CSS.enable');
  const {root}=await session.send('DOM.getDocument');
  const results=[];
  for(const selector of selectors){
   if(await page.locator(selector).count()!==1)throw new Error(`Expected one text element: ${selector}`);
   const declared=await page.locator(selector).evaluate(el=>{const s=getComputedStyle(el);return {text:el.textContent,fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,fontSynthesis:s.fontSynthesis};});
   const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector});
   const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});
   results.push({selector,...declared,renderedFonts:fonts});
  }
  return {deviceScaleFactor:await page.evaluate(()=>devicePixelRatio),elements:results};
 }finally{await session.detach();}
}
