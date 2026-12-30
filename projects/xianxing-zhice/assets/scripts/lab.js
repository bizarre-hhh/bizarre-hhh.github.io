'use strict';
const fields=$$('fieldset');
const add=$('#third'),form=$('#group-form');
fields[2].hidden=true;
function mode(values){
 const unique=[...new Set(values)];
 const score=x=>values.filter(y=>x===y).length;
 return unique.sort((a,b)=>score(b)-score(a)).slice(0,2).join('、');
}
function merge(){
 const active=fields.filter(el=>!el.hidden);
 const choices=active.map(el=>[...el.querySelectorAll('select')]);
 const pace=Math.min(...choices.map(v=>v[0].selectedIndex));
 const reduced=active.some(el=>el.querySelector('[type=checkbox]').checked);
 const avoid=[...new Set(active.flatMap(el=>el.querySelector('[type=text]').value.split(/[、，,；;]/).map(s=>s.trim()).filter(Boolean)))];
 const summary=[['节奏',['慢节奏','正常','紧凑'][pace]+(reduced?' · 少走路':'')],['记录忌口',avoid.join('、')||'未填写'],['口味',mode(choices.map(v=>v[1].value))],['风景偏好',mode(choices.map(v=>v[2].value))]];
 $('#common-pref').replaceChildren();
 for(const [name,value] of summary){
  const block=document.createElement('div'),label=document.createElement('small'),b=document.createElement('b');
  label.textContent=name;b.textContent=value;block.append(label,b);$('#common-pref').append(block);
 }
 add.textContent=fields[2].hidden?'增加第 3 位旅伴':'移除第 3 位旅伴';
}
add.onclick=()=>{fields[2].hidden=!fields[2].hidden;merge()};
form.oninput=merge;form.onsubmit=e=>e.preventDefault();
form.onreset=()=>{fields[2].hidden=true;setTimeout(merge,0)};
const bill=$('#budget-form'),box=$('#estimate');
function calc(){
 if(!bill.checkValidity()){
  box.textContent='请填写完整的整数金额。人数限 1 至 8，单价 0 至 9,999 元，上限 0 至 999,999 元。';return;
 }
 const [n,limit,ticket,food,hotel,taxi]=$$('#budget-form input').map(el=>el.valueAsNumber);
 const entries=[['门票',ticket,n,'人'],['餐费',food,n,'人'],['住宿',hotel,Math.ceil(n/2),'间'],['打车',taxi,Math.ceil(n/4),'辆']];
 const total=entries.reduce((acc,[,cost,qty])=>acc+cost*qty,0);
 box.innerHTML=`<h3>${n} 人 · 试算合计</h3><div class="price">${money(total)}</div>
 <dl>${entries.map(([name,cost,qty,unit])=>`<div><dt>${name}　${money(cost)} × ${qty} ${unit}</dt><dd>${money(cost*qty)}</dd></div>`).join('')}</dl>
 <div class="row remain"><b>${total>limit?'超出上限':'预算余量'}</b><b class="${total>limit?'danger':''}">${money(Math.abs(limit-total))}</b></div>`;
}
bill.oninput=calc;bill.onreset=()=>setTimeout(calc,0);bill.onsubmit=e=>e.preventDefault();
window.addEventListener('pageshow',()=>{merge();calc()});merge();calc();
