'use strict';
const records=JSON.parse($('#compare-grid').dataset.values);
const pick=$$('#compare-grid select');
const initial=new URLSearchParams(location.search).get('city');
pick[0].value=Object.hasOwn(records,initial)?initial:'05';
pick[1].value=pick[0].value==='10'?'32':'10';
function compare(){
 let numbers=[];
 pick.forEach((input,i)=>{
   const k=input.value;
   const [name,total,cats,n,food,gap,title,note,flags]=records[k];
   numbers.push(total);
   input.closest('.panel').querySelector('.result').innerHTML=`
   <div class="price">${money(total)}</div><div>${n} 个行程点 · ${food} 项餐饮</div>
   <div class="bar" aria-hidden="true">${cats.map((v,b)=>`<i style="flex:${v};background:${['#37649a','#6c91a7','#c16a39'][b]}"></i>`).join('')}</div>
   <dl>${cats.map((amt,b)=>`<div><dt>${['门票','交通','餐饮'][b]}</dt><dd>${money(amt)}</dd></div>`).join('')}
   <div><dt>最紧转场</dt><dd>${gap<0?'少 '+(-gap):'余 '+gap} 分钟</dd></div></dl>
   <h3>${title}</h3><p>${note}</p><a class="textlink" href="../cities/city-${k}.html">打开${name}样例 →</a>`;
 });
 const diff=Math.abs(numbers[0]-numbers[1]);
 $('#difference').textContent=pick[0].value===pick[1].value?'选中了同一份样例。换一座城市再比较。':`两份已列项目相差 ${money(diff)}。先比较站数、缺失的餐次和异常报价，再判断差额从哪里来。`;
}
pick.forEach(el=>el.onchange=compare);
window.addEventListener('pageshow',compare);compare();
