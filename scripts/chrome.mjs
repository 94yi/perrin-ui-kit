import wawoff from "wawoff2";
import {chromium} from 'playwright-core';
import binary from '@sparticuz/chromium';
import {mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {resolve} from 'node:path';

export async function launch(){
  const dir=resolve('artifacts/fonts');
  await rm(dir,{recursive:true,force:true});
  await mkdir(dir,{recursive:true});
  for(const subset of ['chinese-simplified','latin']){
    const file='noto-sans-sc-'+subset+'-400-normal.woff2';
    await writeFile(dir+"/"+subset+".ttf",await wawoff.decompress(await readFile("node_modules/@fontsource/noto-sans-sc/files/"+file)));
  }
  const config=dir+'/fonts.conf';
  await writeFile(config,'<fontconfig><dir prefix="relative">.</dir><cachedir prefix="xdg">fontconfig</cachedir></fontconfig>');
  return chromium.launch({
    executablePath:await binary.executablePath(),
    env:{...process.env,FONTCONFIG_FILE:config,LANG:'C.UTF-8',TZ:'UTC'},
    args:['--disable-gpu','--font-render-hinting=none','--force-color-profile=srgb']
  });
}
