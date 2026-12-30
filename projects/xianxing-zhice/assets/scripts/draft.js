'use strict';
// 独立离线草稿。只在城市详情页加载，原始快照不参与写入。
(()=>{
const all=$$('.poi').map((el,index)=>{
 const d=el.dataset;
 return {index,el,name:d.name,lat:Number(d.lat),lng:Number(d.lng),type:d.type,
         dur:Number(d.stay),price:Number(d.price)||'',booking:d.book==='1',order:Number(d.order)};
});
const byOrder=all.filter(d=>d.order>0).sort((a,b)=>a.order-b.order);
const editor=$('#maker'),control=$('#draft-stops'),cap=$('#cap'),picker=$('#pick');
const first=$('#start-at'),count=$('#party'),reserve=$('#slack');
const save=$('#export-draft'),print=$('#print-draft'),out=$('#draft-cost');
const names={food:'餐饮',attraction:'游览',hotel:'住宿',unknown:'类别待核'};
const fmt=t=>(t<1440?'':t<2880?'次日 ':'第'+(Math.floor(t/1440)+1)+'天 ')+hh(t%1440);
let list=[],report='',paperRows=[];
function options(select,arr){
 select.replaceChildren();
 for(const [value,label] of arr)select.add(new Option(label,value));
}
options(first,Array.from({length:25},(_,i)=>[420+15*i,hh(420+15*i)]));
options(count,Array.from({length:8},(_,i)=>[i+1,(i+1)+' 人']));
options(reserve,Array.from({length:7},(_,i)=>[i*5,(i*5)+' 分钟']));
// 坐标与计价方式沿用本地快照。与原程序保持 0.5 就近取偶。
function nearest(x){
 const floor=Math.floor(x);
 return x-floor===.5?floor+floor%2:Math.round(x);
}
function leg(a,b,people){
 if(!a)return {mode:'起点',fare:0,minutes:0};
 const r=Math.PI/180;
 const h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;
 const km=12742*Math.asin(Math.sqrt(h));
 const distance=km*1.35,road=nearest(distance*10)/10;
 const mode=b.move==='自动'?(km<=1.2?'步行':km<=6?'公交':'打车'):b.move;
 const minutes=mode==='步行'?Math.max(km>.1?3:0,nearest(road*13)):
   Math.max(5,nearest(mode==='公交'?road*5+5:road*2.8+4));
 const fare=mode==='步行'?0:nearest(mode==='公交'?(2+distance*.6)*people:(13+distance*2.6)*Math.ceil(people/4));
 return {mode,minutes,fare};
}
function init(entries){
 list=entries.map(item=>({...item,move:'自动',earliest:''}));render();
}
function defaults(){
 first.value='540';count.value='2';reserve.value='10';cap.value='1000';init(byOrder);
}
function render(focusAt){
 control.replaceChildren();
 list.forEach((item,k)=>{
  const part=document.createElement('article');part.className='draft-row';
  part.innerHTML=`<div class="draft-head"><h3></h3><div>
  <button type="button" data-act="up" ${k===0?'disabled':''}>上移</button>
  <button type="button" data-act="down" ${k===list.length-1?'disabled':''}>下移</button>
  <button type="button" data-act="drop">移除</button></div></div>
  <div class="editor-inputs">
  <label>到站方式<select class="move" ${k===0?'disabled':''}></select></label>
  <label>最早开始（可选）<input class="earliest" type="time"></label>
  <label>停留 / 分钟<input class="duration" inputmode="numeric" type="number" min="${item.type==='hotel'?0:1}" max="300" required></label>
  <label>单价 / ${item.type==='hotel'?'间夜':'人'}<input class="rate" inputmode="numeric" type="number" min="0" max="99999" placeholder="待核价"></label></div>
  <div class="draft-line"></div>`;
  part.querySelector('h3').textContent=`${k+1}. ${item.name}`;
  const movement=part.querySelector('.move'),dur=part.querySelector('.duration'),rate=part.querySelector('.rate');
  options(movement,(k===0?['起点']:['自动','步行','公交','打车']).map(x=>[x,x]));
  if(k)movement.value=item.move;
  const early=part.querySelector('.earliest');
  early.disabled=k===0;
  if(k)early.value=item.earliest;
  early.oninput=()=>{item.earliest=early.value;sum()};
  dur.value=item.dur;rate.value=item.price;
  movement.onchange=()=>{item.move=movement.value;sum()};
  dur.oninput=()=>{item.dur=dur.value;sum()};
  rate.oninput=()=>{item.price=rate.value;sum()};
  for(const button of part.querySelectorAll('button')){
   button.setAttribute('aria-label',button.textContent+item.name);
   button.onclick=()=>{
    const act=button.dataset.act;
    const target=act==='up'?k-1:act==='down'?k+1:k;
    if(act==='drop')list.splice(k,1);
    else [list[k],list[target]]=[list[target],list[k]];
    render(Math.min(target,list.length-1));
   };
  }
  control.append(part);
 });
 const available=all.filter(p=>!list.some(x=>x.index===p.index));
 const locked=list.length>=8||!available.length;
 options(picker,locked?[['','已达上限，移除一站后再添加']]:available.map(x=>[x.index,names[x.type]+' · '+x.name]));
 picker.disabled=$('#append').disabled=locked;
 sum();
 if(focusAt!==undefined){
  const target=control.children[focusAt]?.querySelector('.duration')||picker;
  target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
 }
}
function sum(){
 const n=Number(count.value), plus=Number(reserve.value);
 $('#questionable').hidden=!list.some(item=>item.name==='ZSTAR卡牌happy站台店');
 const invalid=editor.querySelector('input:invalid');
 save.disabled=print.disabled=!!invalid||list.length===0;
 if(invalid||!list.length){
  for(const el of $$('.draft-line'))el.textContent='';
  $('#draft-brief').textContent='';report='';
  out.textContent=invalid?'请用整数填写。停留 1 至 300 分钟（住宿可填 0），单价 0 至 99,999 元，预算上限 0 至 999,999 元。':'先添加一个地点。';
  return;
 }
 let t=Number(first.value),base=0,travel=0,blank=0,hotel=0;
 const lines=[],notes=[];paperRows=[];
 list.forEach((item,k)=>{
  const {mode,fare,minutes}=leg(list[k-1],item,n);
  if(k)t+=minutes+plus;
  let wait=0;
  if(k&&item.earliest){
   const [h,m]=item.earliest.split(':').map(Number);
   wait=Math.max(0,h*60+m-t);t+=wait;
  }
  const when=fmt(t)+'–'+fmt(t+Number(item.dur));
  const qty=item.type==='hotel'?Math.ceil(n/2):n;
  if(item.type==='hotel')hotel++;
  const missing=item.price==='';
  if(missing)blank++;
  const net=Number(item.price)*qty;
  base+=net;travel+=fare;
  const arrival=k?`${mode}约 ${minutes} 分钟 · 交通 ${money(fare)}`:'起点';
  const desc=`${when}　${arrival}${wait?" · 等待 "+wait+" 分钟":""}　/　${missing?'单价待核':'本站项目费 '+money(net)}${item.booking?' · 库内标注预约':''}${item.type==='unknown'?' · 类别待核':''}`;
  control.children[k].querySelector('.draft-line').textContent=desc;
  paperRows.push([when,(k+1)+'. '+item.name,desc.slice(when.length).trim()]);
  lines.push((k+1)+'. '+item.name,desc,'');
  t+=Number(item.dur);
 });
 const total=base+travel,diff=Number(cap.value)-total;
 if(blank)notes.push(`${blank} 项待核价，未计入`);
 if(t>1290)notes.push('结束较晚，考虑减少站点');
 if(hotel>1)notes.push('已把多处住宿相加');
 const overall=`${n} 人已知费用 ${money(total)}　/　项目 ${money(base)} ＋ 交通 ${money(travel)}。按已知金额${diff<0?'超出':'剩余'} ${money(Math.abs(diff))}。${notes.join('。')}`;
 $('#draft-brief').textContent=list.length+' 站 · 预计 '+fmt(t)+' 结束 · 已知费用 '+money(total)+(blank?' · 待核价 '+blank+' 项':'');
 out.textContent=overall;
 report=[$('h1').textContent+' · 我的路线草稿',n+' 人同行 · 每段预留 '+plus+' 分钟 · 当地上限 '+money(cap.value),'',...lines,overall,'','展示页离线试排。按项目地点库和交通规则粗估。需复核实际票价、餐次、预约、出发与返程。'].join('\n');
 $('#print-text').textContent=report;
}
$('#append').onclick=()=>{list.push({...all[Number(picker.value)],move:'自动',earliest:''});render(list.length-1)};
for(const c of [first,count,reserve,cap])c.oninput=sum;
$('#original').onclick=defaults;
$('#swap-food').onclick=()=>{
 const k=list.findIndex(item=>item.name==='ZSTAR卡牌happy站台店');
 const noodle=all.find(item=>item.name==='余艳梅拌面世家');
 if(k<0||!noodle)return;
 const existing=list.findIndex(i=>i.name===noodle.name);
 list[k]={...noodle,earliest:'11:45',move:'自动'};
 if(existing!==-1)list.splice(existing,1);
 render(list.findIndex(i=>i.name===noodle.name));
};
$('#use-selected').onclick=()=>{
 const chosen=all.filter(p=>p.el.querySelector('input').checked);
 if(!chosen.length||chosen.length>8)return;
 count.value=$('#count').value;
 init(chosen);
 editor.open=true;
 editor.querySelector('summary').focus({preventScroll:true});editor.scrollIntoView();
};
save.onclick=()=>{
 const a=document.createElement('a');
 a.href='data:text/plain;charset=utf-8,'+encodeURIComponent('\uFEFF'+report.replaceAll('\n','\r\n'));
 a.download=$('h1').textContent+'路线草稿.txt';
 document.body.append(a);a.click();a.remove();
};
print.onclick=()=>{
 const paper=document.getElementById('draft-paper')||document.createElement('section');
 paper.id='draft-paper';paper.replaceChildren();
 function add(parent,tag,txt){
   const elem=document.createElement(tag);elem.textContent=txt;parent.append(elem);return elem;
 }
 const lines=report.split('\n');
 add(paper,'b','闲行智策    /    短途旅行规划');
 add(paper,'h1',lines[0]);add(paper,'p',lines[1]);
 for(const [slot,name,detail] of paperRows){
  const row=add(paper,'article','');add(row,'time',slot);
  const cell=add(row,'div','');add(cell,'strong',name);add(cell,'p',detail);
 }
 add(paper,'h3',out.textContent);add(paper,'small',lines.at(-1));
 document.body.append(paper);document.body.classList.add('print-draft');
 window.print();
};
window.addEventListener('afterprint',()=>document.body.classList.remove('print-draft'));
defaults();
window.addEventListener('pageshow',()=>{sum()});
})();
