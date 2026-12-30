'use strict';
const tabs=$$('[role=tab]');
function switchDay(n){
  tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-selected',String(n===i));
    tab.tabIndex=n===i ? 0:-1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden=n!==i;
  });
}
tabs.forEach((tab,i)=>{
  tab.onclick=()=>switchDay(i);
  tab.onkeydown=e=>{
    const index=({ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1})[e.key];
    if(index===undefined) return;
    e.preventDefault();switchDay(index);tabs[index].focus();
  };
});
const start=$('#start');
function reflect(){
 const t=Number(start.value),arrive=15*60+34,end=t+90,next=end+44;
 const gap=t-arrive,tail=18*60-next;
 const say=n=>n<0?'少 '+(-n)+' 分钟':n?'余 '+n+' 分钟':'刚好衔接';
 const original=t===915;
 $('#temple-time').textContent=hh(t)+' — '+hh(end);
 $('#arrival').textContent=hh(next)+' 到晚餐地点';
 $('#dinner-gap').textContent=say(tail);
 $('#adjust-status').textContent=`${original?'原安排':'试算'} · 转场${say(gap)}，晚餐前${say(tail)}`;
 $('#adjust-status').classList.toggle('alert',gap<0||tail<0);
 $('#tip').textContent=gap<0?'按表定结束时间推算晚餐抵达时刻。实际要到 15:34 才到灵隐寺，无法按这个时间开始。':tail<0?'能按时到灵隐寺，但保留 90 分钟游览就会错过约定的晚餐。':'两站按估算均能衔接。等车、排队和临时休息还可能占用这些时间。';
 $('#adjust-time').textContent=original?'把灵隐寺改到 15:40':'恢复原安排';
}
start.onchange=reflect;
$('#adjust-time').onclick=()=>{start.value=start.value==='915'?'940':'915';reflect()};
window.addEventListener('pageshow',reflect);
