// Only the editor is portable. Inline the same source modules and assets as the served build.
import {icons as catalog} from '../src/icons.js';
import {readFile, writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=file=>readFile(new URL(file,root),'utf8');
async function asset(name){
 const data=await readFile(new URL('src/assets/'+name,root));
 return 'data:'+(name.endsWith('.webp')?'image/webp':'font/woff2')+';base64,'+data.toString('base64');
}
export async function offline(output) {
 let html=await read('studio.html');
 const icons={};
 for(const [id,icon] of Object.entries(catalog)) icons[id]=await asset(icon.file);
 const styles=await read('src/styles.css');
 let css=styles.replace(/@import '\.\/(.+?\.css)';/g,'');
 const base=await Promise.all([...(styles.matchAll(/@import '\.\/(.+?\.css)';/g))].map(m=>read('src/'+m[1])));
 css=[...base,css,await read('src/studio.css')].join('\n');
 for(const name of ['studio-kai.woff2','studio-sans.woff2'])css=css.replace('./assets/'+name,await asset(name));
 const theme='data:text/javascript;base64,'+Buffer.from(await read('src/theme.js')).toString('base64');
 const guideSource=(await read('src/agent-guide.js')).replace('export const','const');
 const app=(await read('src/studio.js')).replace('./theme.js',theme)
   .replace("import {guide} from './agent-guide.js';",()=>guideSource);

 const iconScript=(await read('src/demo-icon.js'))
   .replace("import {icons} from './icons.js';",'const icons='+JSON.stringify(catalog)+';')
   .replace(/^const src=id=>.*$/m,'const src=id=>('+JSON.stringify(icons)+')[id];');
 const license=await Promise.all(['demo-cjk-OFL.txt','preview-sans-OFL.txt','README.md'].map(name=>read('src/assets/'+name)));
 html=html.replace(/<link rel="stylesheet"[^>]*>/g,'').replace(/<script type="module" src="[^"]+"><\/script>/g,'')
   .replaceAll('./src/assets/icon-colorblock-wink.webp',icons.wink).replace('href="./index.html"','href="#modes"')
   .replace('</head>',()=>'<style>'+css+'</style></head>')
   .replace('</body>',()=>'<script type="module">'+iconScript+'</script><script type="module">'+app+'</script>\n<!--'+license.join('\n')+'-->\n</body>');
 if(/(?:src|href)="\.\/|url\(['"]?\.\/assets|from '\.\//.test(html))throw Error('Offline edition has a local dependency');
 await writeFile(output,html);
}
