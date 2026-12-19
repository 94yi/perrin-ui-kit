import {icons} from './icons.js';
const key='perrin-site-icon';
const picker=document.querySelector('#icons');
const link=document.querySelector('link[rel=icon]');
const src=id=>new URL('./assets/'+icons[id].file,import.meta.url).href;
function apply(id){
  if(!Object.hasOwn(icons,id))id='wink';
  link.href=src(id);
  for(const image of document.querySelectorAll('[data-brand]'))image.src=link.href;
  for(const b of document.querySelectorAll('[data-icon]'))b.setAttribute('aria-pressed',String(b.dataset.icon===id));
}
if(picker)for(const [id,{title}] of Object.entries(icons)){
  const b=document.createElement('button'),img=new Image(56,56);
  b.dataset.icon=id;img.src=src(id);img.alt='';b.append(img,title);
  b.onclick=()=>{
    apply(id);
    try{localStorage.setItem(key,id);}catch{picker.nextElementSibling.textContent='此浏览器无法保存图标，选择仅在本页有效';}
  };
  picker.append(b);
}
function restore(){try{apply(localStorage.getItem(key));}catch{apply('wink');}}
restore();
window.addEventListener('pageshow',restore);
window.addEventListener('storage',e=>{if(e.key===key)restore();});
