import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
import {compare} from '../scripts/diff.mjs';

test('same pixels pass, one altered pixel yields a highlighted difference',()=>{
  const image=new PNG({width:2,height:1});
  image.data.fill(255);
  const before=PNG.sync.write(image);
  assert.equal(compare(before,before).count,0);
  image.data[0]=0;
  const result=compare(before,PNG.sync.write(image));
  assert.equal(result.count,1);
  assert.equal(PNG.sync.read(result.diff).data.readUInt32LE(0),0xff006aff);
});
test('different sizes and corrupt baselines fail closed',()=>{
  const png=w=>PNG.sync.write(new PNG({width:w,height:2}));
  assert.throws(()=>compare(png(2),png(3)),/size changed/);
  assert.throws(()=>compare(Buffer.alloc(0),png(2)));
});
