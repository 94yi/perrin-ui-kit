const feedback=document.querySelector('#feedback');
document.querySelector('#show-feedback').onclick=()=>{feedback.textContent='保存失败：这是用于检查换行和间距的演示提示，请检查连接后重试。';};
document.querySelector('#clear-feedback').onclick=()=>{feedback.textContent='';};
