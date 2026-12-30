// 本页仅展示固定示例，无需联网，也不会读写真实用户数据。
"use strict";
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const math = ["course","08:00 – 09:40","高等数学"];
const english = ["course","10:00 – 11:40","大学英语"];
const gap = ["","09:40 – 10:00","上午大课间 · 空闲"];
const morning = [math,gap,english];
const material = ["task","提交地点","教学楼 A203"];
const record = [["course","课程","软件工程"],material,["task","提交材料","纸质版设计报告"]];
const original = [["muted","方案版本","第 1 版"],["","小林","视频录制"],["","小陈","后期剪辑"]];
const revised = [["course","方案版本","第 2 版"],["","小林","后期剪辑 · 待确认"],["","小陈","视频录制 · 待确认"]];
const accepted = ["task","小林","后期剪辑 · 已接受"];
const lesson = ["course","周三 16:00","软件工程补课 · 至 17:30"];
const fixed = ["task","周五 10:00","提交周报"];
const conflict = [lesson,["alert","周三 16:00","完成原型 · 与补课冲突"],fixed];

function step(question,answer,note,title,rows,...actions) {
  return {question,answer,note,title,rows,actions};
}
const scenes = [
  [
    step("明天上午大课间去实验楼 508 交材料，提前十分钟提醒我。",
      "高数和英语之间有 20 分钟空档。可以把交材料安排在 09:40，提醒设在 09:30。",
      "待确认 · 交材料 09:40–10:00，提醒 09:30","明天上午 · 当前安排",morning,[1,"确认执行"],[2,"暂不安排"]),
    step("确认执行","已把交材料排进大课间，提醒也已设置。提醒只在指定时刻发出，不占用课表时间。",
      "已确认 · 新增 1 项任务和 1 条提醒","明天上午 · 已更新",
      [math,["alert changed","09:30","提醒 · 准备交材料"],["task changed","09:40 – 10:00","交材料 · 实验楼 508"],english]),
    step("暂不安排","已取消这份方案。大课间仍然空闲，也没有添加提醒。",
      "原安排保持不变","明天上午 · 当前安排",morning,[0,"再看方案"])
  ],
  [
    step("帮我记住，软件工程的纸质版设计报告要交到教学楼 A203。",
      "我把课程、材料和提交地点整理成了一条长期资料。确认保存后，新对话也能查到。",
      "待确认 · 保存到个人长期资料","个人资料 · 保存预览",
      [["course","课程","软件工程"],["","提交地点","教学楼 A203"],["","提交材料","纸质版设计报告"]],[1,"确认保存"],[3,"取消"]),
    step("确认保存","已保存这条提交要求。试试换一个对话，只问报告交到哪里。",
      "已确认 · 个人长期资料","个人资料 · 已保存",record,[2,"在新对话里询问"]),
    step("上次说的设计报告交到哪里来着？","软件工程的纸质版设计报告交到教学楼 A203。",
      "来源 · 你之前确认保存的提交要求","新对话 · 找到 1 条资料",record),
    step("取消保存","这条提交要求没有写入长期资料。","未保存","个人资料",[["muted","本次新增","0 条资料"]],[0,"再看方案"])
  ],
  [
    step("我是组长，请让小林录视频，小陈负责剪辑。",
      "分工草案已整理好。发布后，两位成员可以分别接受或提出异议。",
      "等待组长确认发布","小组分工 · 草案",original,[1,"组长确认发布"]),
    step("组长已发布第 1 版","两位成员收到了分工提案。试试以小林的身份提出录制时间冲突。",
      "等待成员回应 · 尚未生效","小组分工 · 第 1 版待回应",original,[2,"小林提出异议"]),
    step("小林说「录制时我有课，能和小陈交换吗？」",
      "第 1 版已冻结，不能再接受。建议改为小陈录制、小林剪辑。组长确认修订后，两位成员都要重新回应。",
      "修订草案 · 小陈录制，小林剪辑","小组分工 · 第 1 版已冻结",
      [["alert","小林","有课，提出异议"],["muted","小陈","原方案停止接收回应"]],[3,"组长确认发布第 2 版"]),
    step("组长已发布第 2 版","两位成员的分工都已变更。先让小林确认新的剪辑任务。",
      "已接受 0 / 2 · 尚未生效","小组分工 · 重新确认",revised,[4,"小林接受剪辑"]),
    step("小林已接受剪辑","还需要小陈确认录制任务，当前提案仍在等待回应。",
      "已接受 1 / 2 · 尚未生效","小组分工 · 等待小陈",[revised[0],accepted,revised[2]],[5,"小陈接受录制"]),
    step("小陈已接受录制","两位成员都已接受，第 2 版分工生效。现在可以分别查看自己的任务。",
      "已接受 2 / 2 · 第 1 版已失效","小组分工 · 第 2 版已生效",
      [revised[0],accepted,["task changed","小陈","视频录制 · 已接受"]])
  ],
  [
    step("周三下午四点到五点半补一节软件工程，帮我记到课表里。",
      "这段时间原计划完成原型。先核对补课信息，登记后我会检查受影响的安排。",
      "待确认 · 周三 16:00–17:30 软件工程补课","本周安排 · 登记前",
      [["task","周三 16:00","完成原型 · 至 17:30"],fixed],[1,"确认登记补课"]),
    step("确认登记补课","巡检发现 1 处冲突。周四 14:00 到 15:30 有连续 90 分钟空档，可以把原型任务移过去。周报不受影响。",
      "待确认 · 仅调整「完成原型」的时间","本周安排 · 发现冲突",conflict,[2,"确认调整"],[3,"暂不调整"]),
    step("确认调整","完成原型已移到周四下午，周三的补课和周五的周报都保留了。",
      "已确认 · 本次移动 1 项任务","本周安排 · 冲突已解决",
      [lesson,["task changed","周四 14:00","完成原型 · 至 15:30"],fixed]),
    step("暂不调整","补课已登记，原型任务仍在周三。你可以稍后再处理这处冲突。",
      "未移动任务 · 仍有 1 处冲突","本周安排 · 保持原时段",conflict,[1,"再看调整建议"])
  ]
];
let scene = 0;
const cases = all("#cases button");
function draw(index) {
  const s = scenes[scene][index];
  $("#chat").innerHTML = '<p class="question">'+s.question+'</p><p class="answer">'+s.answer+
    '</p><div class="proof">'+s.note+'</div><div class="actions"></div>';
  for (const [next,label] of s.actions) {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.addEventListener("click", () => {
      draw(next);
      ($(".actions button") || $("#reset")).focus({preventScroll:true});
    });
    $(".actions").append(btn);
  }
  $("#boardTitle").textContent = s.title;
  $("#events").innerHTML = s.rows.map(([kind,time,name]) =>
    '<div class="event '+kind+'"><b>'+time+'</b><span>'+name+'</span></div>').join("");
}
function select(buttons,i) {
  buttons.forEach((btn,j)=>btn.setAttribute("aria-pressed",String(i===j)));
}
cases.forEach((btn,i)=>btn.onclick=()=>{scene=i; select(cases,i); draw(0);});
$("#reset").onclick=()=>draw(0);
draw(0);

// 截图、视频共用原生对话框，退出后释放视频。
const gallery = all(".gallery button");
const shots = [2,3,7,1,5,8];
const dialog = $("#media"), player = $("#player");
let shot = 0;
function switchShot(i) {
  shot = (i + shots.length) % shots.length;
  select(gallery,shot);
  const title = gallery[shot].querySelector("b").textContent;
  $("#shot img").src = "images/view"+shots[shot]+".png";
  $("#shot img").alt = title;
  $("#shotInfo").textContent = (shot+1)+" / "+shots.length+"　"+title;
  if(dialog.open && player.querySelector("img")) showShot();
}
function openMedia(title,media) {
  $("#mediaTitle").textContent=title;
  player.classList.remove("zoom");
  player.replaceChildren(media);
  if(!dialog.open) dialog.showModal();
}
function showShot() {
  const img = $("#shot img").cloneNode();
  img.onclick = ()=>player.classList.toggle("zoom");
  openMedia(img.alt,img);
}
gallery.forEach((btn,i)=>btn.onclick=()=>switchShot(i));
$("#backShot").onclick=()=>switchShot(shot-1);
$("#nextShot").onclick=()=>switchShot(shot+1);
$("#shot").onclick=showShot;
switchShot(0);
all("[data-film]").forEach(btn=>btn.onclick=()=>{
  const video=document.createElement("video");
  video.controls=true;
  video.playsInline=true;
  video.src="images/videos/"+btn.dataset.film+".mp4";
  openMedia(btn.dataset.film==="intro"?"课务智办 · 产品宣传片":"课务智办 · 功能演示",video);
  video.play().catch(()=>{}); // 浏览器禁止自动播放时保留原生播放按钮。
});
$("#close").onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog) dialog.close();};
dialog.onclose=()=>{
  const video=player.querySelector("video");
  if(video) video.pause();
  player.replaceChildren();
};
dialog.onkeydown=e=>{
  if(!player.querySelector("img") || player.classList.contains("zoom")) return;
  if(e.key==="ArrowRight") switchShot(shot+1);
  if(e.key==="ArrowLeft") switchShot(shot-1);
};

const menu=$("#menu"), nav=$("#navlinks"), links=all("#navlinks a");
function toggleNav(open) {
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open?"收起导航":"展开导航");
  nav.classList.toggle("open",open);
}
menu.onclick=()=>toggleNav(!nav.classList.contains("open"));
document.addEventListener("click",e=>{if(!menu.contains(e.target)) toggleNav(false);});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && nav.classList.contains("open")) {toggleNav(false);menu.focus();}
});
function followSection(){
  const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-3;
  const active=links.filter(a=>atEnd || $(a.hash).getBoundingClientRect().top<=125).pop();
  links.forEach(a=>a===active?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"));
}
window.addEventListener("scroll",followSection,{passive:true});
window.addEventListener("resize",followSection);
followSection();
