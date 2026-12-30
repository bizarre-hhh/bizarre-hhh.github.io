(()=>{
'use strict';
const $=s=>document.getElementById(s), dialog=document.querySelector('dialog');
document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>dialog.showModal());
dialog.onclick=e=>{if(e.target===dialog && (e.offsetX<0||e.offsetY<0||e.offsetX>dialog.clientWidth||e.offsetY>dialog.clientHeight)) dialog.close()};
document.querySelectorAll('.tags button').forEach(b=>{
 const dot=document.createElement('span');dot.className='dot';dot.style.cssText=b.style.cssText;
 b.parentElement.appendChild(dot);
 b.onclick=()=>{load(0,b.dataset.code);mode(true);location.hash='demo';$('demo').scrollIntoView()};
});
const cv=$('m3d'), engine=window.Yitu3D, data=window.samples, menu=$('device');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let item,model,view,part,three=true,split=false,raf=0,drag=null,moving=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
data.forEach((s,i)=>menu.add(new Option(s.title,i)));
menu.onchange=()=>load(+menu.value);
function load(i,code){
 menu.value=i;item=data[i];model=engine.build(item.id);
 $('sample').src='assets/'+item.id+'.jpg';$('sample').alt=item.title+'产品图';
 $('parts').replaceChildren();
 item.parts.forEach(p=>{
  const b=document.createElement('button');b.textContent=p.name;b.dataset.code=p.code;
  b.onclick=()=>select(p,true);$('parts').appendChild(b);
 });
 reset();select(item.parts.find(p=>p.code===code)||item.parts.find(p=>p.box)||item.parts[0],false);
}
function reset(){
 split=false;view={yaw:model.yaw,pitch:model.pitch,zoom:1,explode:0,sel:part?.code||''};
 updateTools();draw();
}
function select(p,focus){
 if(!p)return;
 part=p;view.sel=p.code;
 if(focus&&three){
  const hot=model.hots.find(h=>h.code===p.code);
  const a=hot?.focus||[model.yaw,model.pitch];view.yaw=a[0];view.pitch=a[1];view.zoom=1;
  if(!p.box||a[2])split=true;
 }
 for(const b of $('parts').children)b.setAttribute('aria-pressed',b.dataset.code===p.code);
 $('partTitle').textContent=p.name;$('partText').textContent=p.text;
 $('box').hidden=!p.box;
 if(p.box){
  const [x,y,r,b]=p.box;
  Object.assign($('box').style,{left:x*100+'%',top:y*100+'%',width:(r-x)*100+'%',height:(b-y)*100+'%'});
 }
 updateTools();draw();
}
function updateTools(){
 $('splitBtn').setAttribute('aria-pressed',split);
 $('splitBtn').querySelector('span').textContent=split?'合上模型':'拆开模型';
 $('hint').textContent=three?'拖动旋转 · 滚轮缩放 · 点选部件':part?.box?'蓝框标出所选部件':'照片中未标出此部件，可切换至三维模型';
 $('origin').textContent=three?'三维示意仅用于认识结构，请以实物为准。':'图示机型 · '+item.brand;
}
function mode(on){
 three=on;$('modelTab').setAttribute('aria-pressed',on);$('photoTab').setAttribute('aria-pressed',!on);
 $('scene').hidden=!on;$('photo').hidden=on;document.querySelector('.tools').style.visibility=on?'visible':'hidden';
 select(part,on);
}
$('photoTab').onclick=()=>mode(false);$('modelTab').onclick=()=>mode(true);
$('resetBtn').onclick=reset;$('splitBtn').onclick=()=>{split=!split;updateTools();draw()};
function draw(){if(!raf&&three)raf=requestAnimationFrame(render)}
function render(){
 raf=0;if(!three||!cv.clientWidth)return;
 const delta=Number(split)-view.explode;
 if(reduced.matches||Math.abs(delta)<.02)view.explode=+split;
 else {view.explode+=delta*.28;draw()}
 const spots=engine.render(cv,model,view);
 const pins=$('pins');pins.replaceChildren();
 if(drag||raf)return;
 const used=[];
 spots.sort((a,b)=>Number(b.code===view.sel)-Number(a.code===view.sel));
 for(const spot of spots){
  const p=item.parts.find(x=>x.code===spot.code);if(!p)continue;
  let x=clamp(spot.x,46,cv.clientWidth-46),y=clamp(spot.y,16,cv.clientHeight-16);
  if(used.some(([a,b])=>Math.abs(x-a)<82&&Math.abs(y-b)<34))continue;
  const b=document.createElement('button');b.className='pin'+(spot.code===view.sel?' on':'');
  b.textContent=p.name;b.style.left=x+'px';b.style.top=y+'px';b.onclick=()=>select(p,false);
  pins.appendChild(b);used.push([x,y]);
 }
}
const zoom=f=>{view.zoom=clamp(view.zoom*f,.65,1.9);draw()};
cv.onpointerdown=e=>{
 if(drag||e.button!==0)return;cv.setPointerCapture(e.pointerId);moving=false;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch};
};
cv.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>3)moving=true;
 if(moving){view.yaw=drag.yaw+dx*.012;view.pitch=clamp(drag.pitch+dy*.01,-1.46,1.46);draw()}
};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
 if(!drag||e.pointerId!==drag.id)return;drag=null;
 if(!moving&&e.type==='pointerup'){
  const r=cv.getBoundingClientRect(),code=engine.pick(cv,model,e.clientX-r.left,e.clientY-r.top);
  select(item.parts.find(x=>x.code===code),false);
 }draw();
};
cv.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.0014))},{passive:false});
cv.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return;
 e.preventDefault();
 if(e.key==='ArrowLeft')view.yaw-=.21;else if(e.key==='ArrowRight')view.yaw+=.21;
 else if(e.key==='ArrowUp')view.pitch-=.16;else if(e.key==='ArrowDown')view.pitch+=.16;
 else zoom(e.key==='-'?.9:1.1);
 view.pitch=clamp(view.pitch,-1.46,1.46);draw();
};
load(0);new ResizeObserver(draw).observe(cv);
})();
