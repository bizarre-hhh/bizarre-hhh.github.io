'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = x => '¥' + Number(x).toLocaleString('zh-CN',{maximumFractionDigits:2});
const hh = t => [Math.floor(t / 60),t % 60].map(v => String(v).padStart(2,'0')).join(':');
const menu = $('.menubtn');
const setOpen = on => {
  menu.setAttribute('aria-expanded',String(on));
  $('#nav').classList.toggle('open',on);
};
menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){setOpen(false);menu.focus()}
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.mast') || e.target.closest('#nav a')) setOpen(false);
});
// Chromium 直接读本地文件时会忽略图片的 download 属性，保留当前试算页。
if(location.protocol==='file:'){
 const save=$('#handbook [download]');
 if(save)save.hidden=true;
 for(const a of $$('a[download][href$=".jpg"]')){
  a.removeAttribute('download');
  a.target='_blank'; a.rel='noopener';
  a.textContent=a.closest('.downloads')?'打开 JPG ↗':'随身卡 JPG ↗';
 }
}
window.addEventListener('pageshow',()=>setOpen(false));
