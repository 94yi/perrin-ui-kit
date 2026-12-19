// Public design tokens. No DOM, network or storage dependencies.
export const palettes = {
  lake: ['#315DA9','#EFF4FA','#FFFFFF','#192E4B','#526783','#D4DFED'],
  ink: ['#34383F','#F3F4F6','#FFFFFF','#202329','#5B626B','#DADDE2'],
  iris: ['#705791','#F4F1F9','#FFFFFF','#322943','#665477','#DDD6EA'],
  rose: ['#9A4666','#FCF1F5','#FFFCFD','#442334','#785568','#EAD2DD'],
  mist: ['#42677F','#EAF1F4','#FAFCFD','#1A3442','#506976','#C6D9E1'],
  dusk: ['#5054A1','#EEEEFC','#FEFEFF','#242448','#575B7D','#D1D4F1'],
  clay: ['#94493E','#FAF0ED','#FFFCFA','#412420','#745149','#E6D0CA'],
  grape: ['#84468A','#F8F1FC','#FFFCFF','#36203C','#715276','#E5D1E6'],
  velvet: ['#FFABBF','#261923','#3A2331','#FFF0F5','#E4BCCB','#694258'],
  graphite: ['#E0E3ED','#17191F','#24272E','#F2F3FA','#B9BECF','#494F5D'],
  indigo: ['#BFB4FF','#1A1830','#2A2749','#F5F2FF','#C8C2EB','#514E75'],
  night: ['#A9C7FF','#141C2B','#202C40','#F2F6FF','#BACAE4','#40506B']
};
export const colors = ['primary','bg','surface','text-1','text-2','border'];
export const type = {
  'body-size':[16,14,22,1], 'title-size':[26,20,38,1], 'heading-size':[20,16,30,1],
  'caption-size':[14,12,18,1], 'body-leading':[1.7,1.35,2.1,.05],
  'heading-weight':[500,400,700,100]
};
export const spacing = {
  'space-1':[4,2,8,1], 'section-gap':[24,12,48,2], 'card-padding':[20,12,36,2],
  'grid-gap':[16,8,32,2], 'form-gap':[16,8,32,2], 'control-gap':[10,4,24,2],
  'control-height':[44,44,60,2], 'radius-card':[16,0,28,2], 'radius-control':[10,0,24,2]
};
export function palette(name) {
  return Object.fromEntries(colors.map((k,i)=>[k,palettes[name][i]]));
}
const scales={...type,...spacing};
export const defaults={...palette('lake'),...Object.fromEntries(Object.entries(scales).map(([k,v])=>[k,v[0]])),font:'system',family:''};
export const validFamily = value=>typeof value==='string' && /^[\p{L}\p{M}\p{N} ._-]{1,90}$/u.test(value) && !!value.trim();
export function normalize(input) {
  const out={...defaults};
  if(!input || typeof input!=='object')return out;
  for(const k of colors) if(typeof input[k]==='string' && /^#[0-9a-f]{6}$/i.test(input[k]))out[k]=input[k].toUpperCase();
  for(const [k,[,min,max,step]] of Object.entries(scales)) {
    if(Number.isFinite(input[k]))out[k]=+Math.max(min,Math.min(max,min+Math.round((input[k]-min)/step)*step)).toFixed(2);
  }
  if(validFamily(input.family))out.family=input.family.trim();
  if(['serif','kai','system'].includes(input.font)||(input.font==='local'&&out.family))out.font=input.font;
  return out;
}
function light(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
export function contrast(a,b){
  const x=light(a),y=light(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
export function tokens(input) {
  const t=normalize(input);
  const vars={};
  for(const k of colors)vars[k]=t[k];
  vars['primary-foreground']=light(t.primary)>.179?'#000000':'#FFFFFF';
  vars['surface-muted']='color-mix(in srgb, var(--primary) 7%, var(--surface))';
  vars.success='var(--text-1)';
  const fonts={
    system:'"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    kai:'"LXGW WenKai", "Kaiti SC", KaiTi, cursive',
    serif:'"Songti SC", SimSun, "Noto Serif CJK SC", serif',
    local:'"'+t.family+'", system-ui, sans-serif'
  };
  vars['font-ui']=fonts[t.font];
  for(const k of Object.keys(scales))vars[k]=t[k]+(['heading-weight','body-leading'].includes(k)?'':'px');
  [2,3,4,6,8].forEach((n,i)=>vars['space-'+(i+2)]=t['space-1']*n+'px');
  vars['panel-padding']=vars['card-padding'];
  vars['mobile-card-padding']=vars['card-padding'];
  return vars;
}
export function themeCSS(input) {
  const v=tokens(input);
  return ':root {\n  color-scheme: '+(light(v.surface)<.18?'dark':'light')+';\n'+
    Object.entries(v).map(([k,x])=>'  --'+k+': '+x+';').join('\n')+'\n}\n';
}
