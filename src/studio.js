import {guide} from './agent-guide.js';
import {colors,contrast,defaults,normalize,palette,palettes,spacing,themeCSS,tokens,type,validFamily} from './theme.js';

const $=id=>document.getElementById(id);
const preview=$('preview'), storageKey='perrin-theme-v1';
let state={...defaults}, face, fontFile, timer;
try { state=normalize(JSON.parse(localStorage.getItem(storageKey))); } catch {}
function notice(message){
  clearTimeout(timer);
  $('feedback').textContent=message;
  timer=setTimeout(()=>$('feedback').textContent='',4000);
}
function select(key,id){
  for(const button of document.querySelectorAll('[data-'+key+']')){
    const active=button.dataset[key]===id;
    button.setAttribute('aria-pressed',String(active));
    $(button.dataset[key]).hidden=!active;
  }
}
for(const key of ['mode','sample']){
  for(const b of document.querySelectorAll('[data-'+key+']')) b.onclick=()=>select(key,b.dataset[key]);
}
$('read-more').onclick=()=>select('sample','read');
$('edit').onclick=()=>select('sample','form');
for(const b of document.querySelectorAll('[data-back]'))b.onclick=()=>select('sample','cards');
$('bookmark').onclick=event=>{
  const b=event.currentTarget,active=b.getAttribute('aria-pressed')!=='true';
  b.setAttribute('aria-pressed',String(active));b.textContent=active?'已收藏':'收藏';
};
$('form').onsubmit=event=>{
  event.preventDefault();
  select('sample','cards');
  notice('行程已保留在本次预览中');
};

const presetNames={lake:'湖蓝',ink:'墨灰',iris:'藤紫',rose:'蔷薇',mist:'雾蓝',dusk:'暮光',clay:'陶红',grape:'紫菀',velvet:'莓果',graphite:'石墨',indigo:'夜鸢',night:'夜色'};
for(const [key,values] of Object.entries(palettes)){
  const b=document.createElement('button');
  b.dataset.palette=key;
  b.innerHTML='<span>'+[values[0],values[5],values[2]].map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+presetNames[key];
  b.onclick=()=>{Object.assign(state,palette(key));sync();};
  $('presets').append(b);
}
const labels=['主色','页面背景','卡片底色','正文','辅助文字','边框'];
colors.forEach((k,i)=>{
  const row=document.createElement('div');
  row.className='swatch';
  row.innerHTML='<input type="color" id="'+k+'"><label for="'+k+'">'+labels[i]+'</label><input type="text" maxlength="7" spellcheck="false" aria-label="'+labels[i]+'色值">';
  $('swatches').append(row);
  const [chip,text]=row.querySelectorAll('input');
  chip.oninput=()=>{
    text.value=state[k]=chip.value.toUpperCase();
    text.removeAttribute('aria-invalid');render();
  };
  text.oninput=()=>{
    const valid=/^#?[0-9a-f]{6}$/i.test(text.value);
    text.setAttribute('aria-invalid',String(!valid));
    if(valid){chip.value=state[k]='#'+text.value.slice(-6).toUpperCase();render();}
  };
  text.onchange=()=>{
    if(text.getAttribute('aria-invalid')==='true')notice('色值需要六位十六进制数字，已还原');
    text.value=state[k];text.removeAttribute('aria-invalid');
  };
});
function sliders(id,fields,names){
  Object.entries(fields).forEach(([key,[,min,max,step]],i)=>{
    const label=document.createElement('label');
    label.className='scale';
    label.innerHTML=names[i]+'<output aria-hidden="true"></output><input type="range" id="'+key+'" aria-label="'+names[i]+'" min="'+min+'" max="'+max+'" step="'+step+'">';
    $(id).append(label);
    $(key).oninput=()=>{state[key]=$(key).valueAsNumber;render();};
  });
}
sliders('type-fields',type,['正文字号','页面标题','区块标题','辅助字号','正文行高','标题字重']);
sliders('space-fields',spacing,['基础单位','区块间距','卡片内边距','卡片间距','表单行距','按钮间距','控件高度','卡片圆角','控件圆角']);

function unload(){
  if(face)document.fonts.delete(face);
  face=fontFile=null;
  $('file').value='';
  $('font-note').textContent='文件仅在当前页面预览，不上传';
}
$('font').onchange=()=>{unload();state.font=$('font').value;render();};
$('family').oninput=()=>{
  unload();
  state.family=$('family').value.trim();
  $('family').setCustomValidity(validFamily(state.family)?'':'请输入字体名称，不含引号或逗号');
  render();
};
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if(!file)return;
  unload();const current=fontFile=file;
  try{
    if(file.size>32*1024*1024||!/[.](ttf|otf|woff2?)$/i.test(file.name))throw Error();
    const loaded=await new FontFace('Perrin Preview',await file.arrayBuffer()).load();
    if(current!==fontFile)return;
    face=loaded;document.fonts.add(face);
    $('font-note').textContent=file.name+' · 仅本次预览，导出时需另带字体文件';
    render();
  }catch{
    if(current===fontFile){unload();notice('字体读取失败，请选用 32 MB 以内的字体文件');}
  }
};
function render(){
  const v=tokens(state);
  for(const [key,value] of Object.entries(v))preview.style.setProperty('--'+key,value);
  const fallback=state.font==='kai'?'KitKai, KitSans':'KitSans';
  const family=face?'"Perrin Preview",KitSans':v['font-ui'].replace(/, system-ui, /,', ').replace(/, (sans-serif|serif|cursive)$/,', '+fallback+', $1');
  preview.style.setProperty('--font-ui',family);
  $('quick').style.cssText=preview.style.cssText;
  preview.style.colorScheme=contrast(v.surface,'#FFFFFF')>4.5?'dark':'light';
  $('custom').hidden=state.font!=='local';
  for(const b of $('presets').children){
    const preset=palette(b.dataset.palette);
    b.setAttribute('aria-pressed',String(colors.every(k=>preset[k]===state[k])));
  }
  for(const k of [...Object.keys(type),...Object.keys(spacing)]){
    $(k).previousElementSibling.value=v[k].replace('px',' px');
  }
  const pairs=[['正文',v['text-1'],v.surface],['辅助文字',v['text-2'],v.surface],['页面文字',v['text-1'],v.bg],['按钮',v['primary-foreground'],v.primary]];
  const ratios=pairs.map(([name,a,b])=>[name,contrast(a,b)]);
  const low=ratios.filter(([,ratio])=>ratio<4.5);
  $('contrast').dataset.low=String(!!low.length);
  $('contrast').textContent=low.length?low.map(([name,n])=>name+' '+n.toFixed(2)+':1').join('，')+' · 建议提高对比度':'正文对比度 '+ratios[0][1].toFixed(2)+':1';
}
function sync(){
  for(const k of colors){
    const text=$(k).parentNode.lastElementChild;
    text.removeAttribute('aria-invalid');
    $(k).value=text.value=state[k];
  }
  for(const k of [...Object.keys(type),...Object.keys(spacing),'font','family'])$(k).value=state[k];
  $('family').setCustomValidity('');
  render();
}
function ready(){
  if(fontFile&&!face){notice('字体正在载入');return false;}
  if(state.font==='local'&&!face&&!validFamily(state.family)){
    select('mode','type');$('family').focus();notice('请填写本机字体名称或选取文件');return false;
  }
  return true;
}
$('save').onclick=()=>{
  if(!ready())return;
  try{
    localStorage.setItem(storageKey,JSON.stringify(normalize(state)));
    notice(face?'其他设置已保存，字体文件需重新选取':'主题已保存在本机');
  }catch{notice('未能保存，可导出 CSS');}
};
$('reset').onclick=()=>{unload();state={...defaults};sync();notice('已恢复默认预览，保存后生效');};
function css(){
  if(!face)return themeCSS(state);
  const ext=fontFile.name.split('.').at(-1).toLowerCase();
  return '@font-face {\n  font-family: "Perrin Preview";\n  src: url("./theme-font.'+ext+'");\n  font-display: swap;\n}\n'+themeCSS({...state,font:'local',family:'Perrin Preview'});
}
function done(msg){
  notice(face?'请把原字体另存为 theme-font.'+fontFile.name.split('.').at(-1).toLowerCase()+'，放在 CSS 同目录':msg);
}
$('copy').onclick=async()=>{
  if(!ready())return;
  try{await navigator.clipboard.writeText(css());done('CSS 已复制');}
  catch{notice('无法复制，请使用导出 CSS');}
};
$('download').onclick=()=>{
  if(!ready())return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([css()],{type:'text/css'}));a.download='perrin-theme.css';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);done('已导出 perrin-theme.css');
};
sync();

function agentPrompt(){
  return guide+'\n## F　当前主题数据\n\n```css\n'+css()+'\n```\n';
}
const agentButton=document.createElement('button');
agentButton.type='button';
agentButton.textContent='复制 Agent 提示词';
agentButton.title='含执行步骤、14 项验收与当前主题 CSS';
const exportsBar=$('copy').parentElement;
exportsBar.style.flexWrap='wrap';
agentButton.style.minHeight='44px';
exportsBar.prepend(agentButton);
agentButton.onclick=async()=>{
  if(!ready())return;
  const prompt=agentPrompt();
  try{
    await navigator.clipboard.writeText(prompt);
    notice('已复制执行指令、14 项验收与当前主题');
  }catch{
    const dialog=document.createElement('dialog');
    dialog.setAttribute('aria-label','复制 Agent 提示词');
    dialog.style.cssText='width:min(90vw,560px);padding:20px;border:1px solid var(--border);border-radius:12px;margin:auto';
    const label=document.createElement('label');
    label.textContent='无法自动复制，请手动复制下方提示词';
    const area=document.createElement('textarea');
    area.readOnly=true;
    area.value=prompt;
    area.style.cssText='display:block;width:100%;height:40vh;margin:14px 0;font:inherit';
    const close=document.createElement('button');
    close.textContent='关闭';
    close.onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    label.style.display='block';
    label.append(area);
    dialog.append(label,close);
    document.body.append(dialog);
    dialog.showModal();
    area.focus();
    area.select();
  }
};
