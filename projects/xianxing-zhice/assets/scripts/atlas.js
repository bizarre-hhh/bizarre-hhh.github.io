'use strict';
const items=$$('.citycard');
const search=$('#search'), filter=$('#filter'), order=$('#sort');
const f=new URLSearchParams(location.search).get('f');
if(f && [...filter.options].some(x=>x.value===f))filter.value=f;
function list(){
 const phrase=search.value.trim().toLowerCase();
 let count=0;
 const sorted=[...items];
 if(order.value!=='origin')sorted.sort((a,b)=>(Number(a.dataset.cost)-Number(b.dataset.cost))*(order.value==='low'?1:-1));
 sorted.forEach(a=>{
  $('.cities').append(a);
  const target=a.getAttribute('href').split('?')[0];
  a.setAttribute('href',target+(phrase && !a.querySelector('h3').textContent.includes(phrase)?'?find='+encodeURIComponent(phrase)+'#places':''));
  a.hidden=!(a.dataset.name.includes(phrase)&&a.dataset.flags.includes(filter.value));
  if(!a.hidden)count++;
 });
 $('#matches').textContent=count?'找到 '+count+' 座城市 · 点开城市查看时刻表与资料':'没有符合条件的样例。请换个关键词，或重置筛选。';
}
$('#reset').onclick=()=>{
 search.value=filter.value='';order.value='origin';list();search.focus();
};
search.oninput=filter.onchange=order.onchange=list;
window.addEventListener('pageshow',list);
list();
