import {mountSpacingControl} from '../src/spacing-control.js';
const root=document.querySelector('#layout-example');
mountSpacingControl({root,storageKey:'perrin-layout-example-v1'});
document.querySelector('#show-feedback').onclick=()=>{document.querySelector('#feedback').textContent='保存失败：这是用于检查换行和间距的演示提示，请检查连接后重试。';};
document.querySelector('#clear-feedback').onclick=()=>{document.querySelector('#feedback').textContent='';};
