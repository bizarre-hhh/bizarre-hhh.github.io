'use strict';
const finder=$('#find');
function filter(){
 let n=0;
 for(const item of $$('.librarylist article')){
  item.hidden=!item.dataset.name.includes(finder.value.trim());
  if(!item.hidden)n++;
 }
 $('#results').textContent=n?'已显示 '+n+' 座城市':'没有匹配的城市，请试试简称。';
}
finder.oninput=filter;
$('#reset').onclick=()=>{finder.value='';filter();finder.focus()};
window.addEventListener('pageshow',filter);filter();
