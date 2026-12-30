'use strict';
const rows=JSON.parse($('.simulator').dataset.rows);
const buf=$('#buffer');
function recalc(){
 const x=Number(buf.value);
 $('#extra').textContent=x;
 $('#adjusted').replaceChildren();
 let last=0,changed=0;
 for(const [orig,duration,mins,name] of rows){
   const t=Math.max(orig,last+mins+x);
   if(t>orig)changed++;
   const line=document.createElement('li');
   const label=document.createElement('b'),times=document.createElement('span');
   label.textContent=name;
   times.textContent=hh(orig)+' → '+hh(t);
   if(t!==orig)times.className='danger';
   line.append(label,times);
   $('#adjusted').append(line);
   last=t+duration;
 }
 const diff=last-rows.at(-1)[0]-rows.at(-1)[1];
 $('#shift').textContent=`${changed} 站顺延 · 最后一站 ${hh(last)} 结束${diff?'，比原计划晚 '+diff+' 分钟':'，结束时间不变'}。`;
}
buf.oninput=recalc;
$('#restore').onclick=()=>{buf.value=5;recalc()};
const points=$$('.poi'),q=$('#place'),typeSelect=$('#type'),ppl=$('#count');
const floating=$('#floating');
const placePanel=$('#places');
function floatBar(){
 const on=$('#selection').getBoundingClientRect().bottom<0 && placePanel.getBoundingClientRect().bottom>100 && !$('#save-list').disabled;
 floating.hidden=!on;
}
document.addEventListener('scroll',floatBar,{passive:true});
const chosen=$('#chosen');
function selection(){
 const n=Number(ppl.value);
 const result=points.filter(p=>p.querySelector('input').checked).map(p=>{
   const {type,name,price}=p.dataset;
   const qty=type==='hotel'?Math.ceil(n/2):n;
   return {name,price:Number(price),qty,unit:type==='hotel'?'间':'人',value:qty*Number(price)};
 });
 const missing=result.filter(i=>!i.value).length;
 const total=result.reduce((sum,i)=>sum+i.value,0);
 return {result,missing,total,n};
}
function display(){
 const query=q.value.trim().toLowerCase(), active=chosen.getAttribute('aria-pressed')==='true';
 let num=0;
 for(const p of points){
  const match=p.dataset.key.includes(query)&&(!typeSelect.value||typeSelect.value===p.dataset.type);
  p.hidden=active?!p.querySelector('input').checked:!match;
  if(!p.hidden)num++;
 }
 const {result,missing,total,n}=selection();
 const count=result.length;
 $('#use-selected').disabled=count===0||count>8;
 q.disabled=typeSelect.disabled=active;
 chosen.textContent=active?'返回全部':'只看已选';
 $('#clear').disabled=$('#save-list').disabled=count===0;
 $('#found').textContent=num?`显示 ${num} 条记录`:active?'暂未勾选。点「返回全部」挑选地点。':'找不到这个地点，试试其他关键词或类别。';
 floating.textContent='查看清单 · '+count+' 项　'+money(total)+' ↑';floatBar();
 $('#subtotal').textContent=`已选 ${count} 项 · ${n} 人已知费用 ${money(total)}`;
 $('#calc-detail').textContent=count?`另有 ${missing} 项报价待核，合计不含交通。${points.some(p=>p.hidden&&p.querySelector('input').checked)?'有的备选项被筛选隐藏。':''}`:'先勾选地点，再按人数比较。';
}
q.value=new URLSearchParams(location.search).get('find')||'';
q.oninput=typeSelect.onchange=ppl.onchange=display;
chosen.onclick=()=>{chosen.setAttribute('aria-pressed',String(chosen.getAttribute('aria-pressed')!=='true'));if(chosen.getAttribute('aria-pressed')==='false'){q.value=typeSelect.value=''}display()};
points.forEach(p=>{
 const box=p.querySelector('input');
 box.onchange=()=>{display();if(p.hidden)chosen.focus()};
});
$('#clear').onclick=()=>{
 for(const p of points)p.querySelector('input').checked=false;
 chosen.setAttribute('aria-pressed','false');display();chosen.focus();
};
$('#save-list').onclick=()=>{
 const {result,missing,total,n}=selection();
 if(!result.length)return;
 const city=$('h1').textContent;
 const lines=result.map((i,id)=>`${id+1}. ${i.name}　${i.price?money(i.price)+' × '+i.qty+i.unit+' = '+money(i.value):'待核价'}`);
 const txt=[city+' · 备选清单　/　闲行智策',n+' 人 · 项目地点参考价','',...lines,'','已知费用 '+money(total)+'，待核价 '+missing+' 项。','每处住宿按每两人一间、一晚试算。多家备选均会计入。未计交通。','请按实际行程核对开门时间、预约与报价。'].join('\r\n');
 const url=URL.createObjectURL(new Blob(['\uFEFF'+txt],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=city+'备选清单.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
};
function revealMaker(){
 if(location.hash==='#maker'){
  $('#maker').open=true;
  $('#maker').scrollIntoView();
 }
}
window.addEventListener('hashchange',revealMaker);
document.querySelector('a[href="#maker"]').addEventListener('click',()=>{$('#maker').open=true});
revealMaker();
window.addEventListener('pageshow',()=>{recalc();display()});recalc();display();
