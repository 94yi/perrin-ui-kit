import {PNG} from 'pngjs';
export function compare(a,b){
  const ref=PNG.sync.read(a),actual=PNG.sync.read(b);
  const {width,height}=actual;
  if(ref.width!==width||ref.height!==height)
    throw Error(`size changed: ${ref.width}x${ref.height} -> ${width}x${height}`);
  const image=new PNG({width,height});
  let count=0;
  for(let i=0;i<actual.data.length;i+=4){
    const changed=actual.data.readUInt32LE(i)!==ref.data.readUInt32LE(i);
    if(changed) count++;
    image.data.writeUInt32LE(changed?0xff006aff:0xeeeeeeff,i);
  }
  return {count,pixels:width*height,diff:count?PNG.sync.write(image):null};
}
