import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize,tokens,themeCSS,contrast,palette,palettes} from '../src/theme.js';

test('custom values cannot inject CSS or create unbounded dimensions',()=>{
 const bad={primary:'red; } body { display:none',font:'local',family:'X";}@import "a";','body-size':Infinity,'card-padding':-9,'control-height':11};
 assert.equal(normalize(bad).font,'system');
 assert.equal(normalize(bad)['body-size'],16);
 assert.equal(normalize(bad)['card-padding'],12);
 assert.equal(normalize(bad)['control-height'],44);
 assert.doesNotMatch(themeCSS(bad),/@import|display:none/);
});
test('selected font, spacing and colors are portable without the editor',()=>{
 const t=tokens({...palette('night'),font:'local',family:'我的字体 2','space-1':6,'card-padding':27});
 assert.equal(t['space-5'],'36px');
 assert.equal(t['mobile-card-padding'],'28px');
 assert.match(t['font-ui'],/^"我的字体 2"/);
 assert.match(themeCSS(palette('night')), /color-scheme: dark/);
 assert.equal(contrast('#000000','#FFFFFF'),21);
});
test('readable default presets and automatic button foreground',()=>{
 for(const name of Object.keys(palettes)){
  const t=tokens(palette(name));
  for(const key of ['text-1','text-2'])assert.ok(contrast(t[key],t.surface)>4.5);
 }
 for(const primary of ['#000000','#FFFFFF','#777777','#ff2222','#0000FF']){
  assert.ok(contrast(primary,tokens({primary})['primary-foreground'])>=4.5);
 }
});
