// 来自一图成说明阶段三。改为普通脚本，支持从本地文件打开。
(()=>{
"use strict";

  /* ---------------- 向量小工具 ---------------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  function rotP(p, r) {
    var x = p[0], y = p[1], z = p[2], t;
    if (r[2]) {
      t = Math.cos(r[2]); var s2 = Math.sin(r[2]);
      var nx = x * t - y * s2; y = x * s2 + y * t; x = nx;
    }
    if (r[0]) {
      t = Math.cos(r[0]); var s0 = Math.sin(r[0]);
      var ny = y * t - z * s0; z = y * s0 + z * t; y = ny;
    }
    if (r[1]) {
      t = Math.cos(r[1]); var s1 = Math.sin(r[1]);
      var nx2 = x * t + z * s1; z = -x * s1 + z * t; x = nx2;
    }
    return [x, y, z];
  }

  /* ---------------- 面：点序列 + 法线 ---------------- */
  function makeFace(pts) {
    var n = [0, 0, 0];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      n[0] += (a[1] - b[1]) * (a[2] + b[2]);
      n[1] += (a[2] - b[2]) * (a[0] + b[0]);
      n[2] += (a[0] - b[0]) * (a[1] + b[1]);
    }
    if (len(n) < 1e-9) return null;          // 退化面（圆锥尖端）直接丢掉
    return { p: pts, n: unit(n) };
  }

  function flip(f) { return { p: f.p.slice().reverse(), n: mul(f.n, -1) }; }

  /* ---------------- 基本体 ---------------- */
  // 带真实倒角的盒体：6 个主面 + 12 条圆角棱 + 8 个角，不再是生硬的方块
  function boxF(w, h, d, bevel) {
    var x = w / 2, y = h / 2, z = d / 2, out = [];
    var b = typeof bevel === "number" ? bevel : Math.min(x, y, z) * 0.2;
    b = Math.max(0.001, Math.min(b, x * 0.46, y * 0.46, z * 0.46));
    function F(p, n) { out.push({ p: p, n: unit(n) }); }
    F([[-x + b, -y, -z + b], [-x + b, -y, z - b], [x - b, -y, z - b], [x - b, -y, -z + b]], [0, -1, 0]);
    F([[-x + b, y, -z + b], [-x + b, y, z - b], [x - b, y, z - b], [x - b, y, -z + b]], [0, 1, 0]);
    F([[-x + b, -y + b, z], [x - b, -y + b, z], [x - b, y - b, z], [-x + b, y - b, z]], [0, 0, 1]);
    F([[x - b, -y + b, -z], [-x + b, -y + b, -z], [-x + b, y - b, -z], [x - b, y - b, -z]], [0, 0, -1]);
    F([[x, -y + b, z - b], [x, -y + b, -z + b], [x, y - b, -z + b], [x, y - b, z - b]], [1, 0, 0]);
    F([[-x, -y + b, -z + b], [-x, -y + b, z - b], [-x, y - b, z - b], [-x, y - b, -z + b]], [-1, 0, 0]);
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sy) {
        F([[sx * x, sy * (y - b), -z + b], [sx * x, sy * (y - b), z - b], [sx * (x - b), sy * y, z - b], [sx * (x - b), sy * y, -z + b]], [sx, sy, 0]);
      });
      [-1, 1].forEach(function (sz) {
        F([[sx * x, -y + b, sz * (z - b)], [sx * x, y - b, sz * (z - b)], [sx * (x - b), y - b, sz * z], [sx * (x - b), -y + b, sz * z]], [sx, 0, sz]);
      });
    });
    [-1, 1].forEach(function (sy) {
      [-1, 1].forEach(function (sz) {
        F([[-x + b, sy * y, sz * (z - b)], [x - b, sy * y, sz * (z - b)], [x - b, sy * (y - b), sz * z], [-x + b, sy * (y - b), sz * z]], [0, sy, sz]);
      });
    });
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sy) {
        [-1, 1].forEach(function (sz) {
          F([[sx * x, sy * (y - b), sz * (z - b)], [sx * (x - b), sy * y, sz * (z - b)], [sx * (x - b), sy * (y - b), sz * z]], [sx, sy, sz]);
        });
      });
    });
    return out;
  }

  // 旋转体：用半径/高度轮廓做出收腰、圆肩和弧面机身
  function latheF(profile, seg) {
    seg = seg || 48;
    var out = [];
    for (var i = 0; i < profile.length - 1; i++) {
      var a = profile[i], b = profile[i + 1];
      var dr = b[0] - a[0], dy = b[1] - a[1];
      for (var j = 0; j < seg; j++) {
        var a1 = j / seg * Math.PI * 2, a2 = (j + 1) / seg * Math.PI * 2;
        var c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
        var mid = (a1 + a2) / 2;
        out.push({
          p: [[a[0] * c1, a[1], a[0] * s1], [b[0] * c1, b[1], b[0] * s1], [b[0] * c2, b[1], b[0] * s2], [a[0] * c2, a[1], a[0] * s2]],
          n: unit([dy * Math.cos(mid), -dr, dy * Math.sin(mid)])
        });
      }
    }
    var first = profile[0], last = profile[profile.length - 1];
    if (first[0] > 0.01) {
      var bot = [];
      for (var k = 0; k < seg; k++) { var t = k / seg * Math.PI * 2; bot.push([first[0] * Math.cos(t), first[1], first[0] * Math.sin(t)]); }
      out.push({ p: bot, n: [0, -1, 0] });
    }
    if (last[0] > 0.01) {
      var top = [];
      for (var q = seg - 1; q >= 0; q--) { var u = q / seg * Math.PI * 2; top.push([last[0] * Math.cos(u), last[1], last[0] * Math.sin(u)]); }
      out.push({ p: top, n: [0, 1, 0] });
    }
    return out;
  }

  // 任意轮廓沿 Z 轴挤出，适合做有弧度的扇叶
  function prismF(outline, depth) {
    var out = [], z = depth / 2, front = [], back = [];
    outline.forEach(function (p) { front.push([p[0], p[1], z]); back.unshift([p[0], p[1], -z]); });
    out.push({ p: front, n: [0, 0, 1] }, { p: back, n: [0, 0, -1] });
    for (var i = 0; i < outline.length; i++) {
      var a = outline[i], b = outline[(i + 1) % outline.length];
      out.push({ p: [[a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z], [a[0], a[1], z]], n: unit([b[1] - a[1], a[0] - b[0], 0]) });
    }
    return out;
  }

  function cylF(rt, rb, h, seg) {
    seg = seg || 36;
    var rd = rt < 0.02 ? 0.02 : rt;
    var out = [], y0 = -h / 2, y1 = h / 2;
    for (var i = 0; i < seg; i++) {
      var a1 = i / seg * Math.PI * 2, a2 = (i + 1) / seg * Math.PI * 2;
      var c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
      var mid = (a1 + a2) / 2;
      // 侧面用“平均法线”着色：柱面才不会有明显的棱
      out.push({
        p: [[rb * c1, y0, rb * s1], [rd * c1, y1, rd * s1], [rd * c2, y1, rd * s2], [rb * c2, y0, rb * s2]],
        n: [Math.cos(mid), 0, Math.sin(mid)]
      });
    }
    // 顶盖（逆序 = +y 朝外）
    var top = [];
    for (var j = seg - 1; j >= 0; j--) {
      var b1 = j / seg * Math.PI * 2;
      top.push([rd * Math.cos(b1), y1, rd * Math.sin(b1)]);
    }
    out.push(top);
    var bot = [];
    for (var k = 0; k < seg; k++) {
      var b2 = k / seg * Math.PI * 2;
      bot.push([rb * Math.cos(b2), y0, rb * Math.sin(b2)]);
    }
    out.push(bot);
    return out;
  }

  function sphF(r, seg, rings) {
    seg = seg || 22; rings = rings || 14;
    var out = [];
    for (var i = 0; i < rings; i++) {
      var p1 = -Math.PI / 2 + i / rings * Math.PI;
      var p2 = -Math.PI / 2 + (i + 1) / rings * Math.PI;
      for (var j = 0; j < seg; j++) {
        var a1 = j / seg * Math.PI * 2, a2 = (j + 1) / seg * Math.PI * 2;
        var y1 = Math.sin(p1) * r, r1 = Math.cos(p1) * r;
        var y2 = Math.sin(p2) * r, r2 = Math.cos(p2) * r;
        var ml = (p1 + p2) / 2, ma = (a1 + a2) / 2;
        out.push({
          p: [
            [r1 * Math.cos(a1), y1, r1 * Math.sin(a1)],
            [r2 * Math.cos(a1), y2, r2 * Math.sin(a1)],
            [r2 * Math.cos(a2), y2, r2 * Math.sin(a2)],
            [r1 * Math.cos(a2), y1, r1 * Math.sin(a2)]
          ],
          n: [Math.cos(ml) * Math.cos(ma), Math.sin(ml), Math.cos(ml) * Math.sin(ma)]
        });
      }
    }
    return out;
  }

  // 沿路径扫出的圆管：手柄、支架、壶嘴、密封圈都靠它
  // r 可以是数字，也可以是逐点半径数组（做锥形壶嘴）
  function tubeF(path, r, seg, closed) {
    seg = seg || 12;
    // 开放路径先做 Catmull-Rom 细分，手柄、壶嘴和颈枕不再呈折线
    if (!closed && path.length > 2 && path.length < 40) {
      var source = path, sourceR = r, smooth = [], smoothR = [], steps = 4;
      for (var si = 0; si < source.length - 1; si++) {
        var p0 = source[Math.max(0, si - 1)], p1 = source[si], p2 = source[si + 1], p3 = source[Math.min(source.length - 1, si + 2)];
        for (var sj = 0; sj < steps; sj++) {
          var t = sj / steps, t2 = t * t, t3 = t2 * t;
          smooth.push([0, 1, 2].map(function (axis) {
            return 0.5 * ((2 * p1[axis]) + (-p0[axis] + p2[axis]) * t + (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t2 + (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * t3);
          }));
          if (Array.isArray(sourceR)) smoothR.push(sourceR[Math.min(si, sourceR.length - 1)] * (1 - t) + sourceR[Math.min(si + 1, sourceR.length - 1)] * t);
        }
      }
      smooth.push(source[source.length - 1]);
      path = smooth;
      if (Array.isArray(sourceR)) { smoothR.push(sourceR[sourceR.length - 1]); r = smoothR; }
    }
    var out = [], n = path.length, centers = [], rings = [];
    function radAt(i) { return Array.isArray(r) ? r[Math.min(i, r.length - 1)] : r; }
    for (var i = 0; i < n; i++) {
      var prev = path[i === 0 ? (closed ? n - 1 : 0) : i - 1];
      var next = path[i === n - 1 ? (closed ? 0 : n - 1) : i + 1];
      var t = unit(sub(next, prev));
      var ref = path.every(a=>a[2]===path[0][2]) ? [0,0,1] : [0,1,0];
      var u = unit(cross(t, ref));
      var v = unit(cross(t, u));
      var ring = [], rr = radAt(i);
      for (var j = 0; j < seg; j++) {
        var a = j / seg * Math.PI * 2;
        ring.push(add(path[i], add(mul(u, Math.cos(a) * rr), mul(v, Math.sin(a) * rr))));
      }
      rings.push(ring); centers.push(path[i]);
    }
    var last = closed ? n : n - 1;
    for (var k = 0; k < last; k++) {
      var i2 = (k + 1) % n;
      var c0 = centers[k], c1 = centers[i2];
      for (var q = 0; q < seg; q++) {
        var q2 = (q + 1) % seg;
        var quad = [rings[k][q], rings[k][q2], rings[i2][q2], rings[i2][q]];
        var midC = mul(add(c0, c1), 0.5);
        var outward = sub(mul(add(add(quad[0], quad[1]), add(quad[2], quad[3])), 0.25), midC);
        if (len(outward) < 1e-6) continue;
        out.push({ p: quad, n: unit(outward) });   // 管面也用平均法线，接缝更顺
      }
    }
    if (!closed) {
      [0, n - 1].forEach(function (idx) {
        var f2 = makeFace(rings[idx]);
        if (!f2) return;
        var dir = unit(sub(centers[idx === 0 ? 1 : n - 2], centers[idx]));
        if (dot(f2.n, dir) > 0) f2 = flip(f2);
        out.push(f2);
      });
    }
    return out;
  }

  function circlePts(r, z, seg) {
    var pts = [];
    for (var i = 0; i < seg; i++) {
      var a = i / seg * Math.PI * 2;
      pts.push([r * Math.cos(a), r * Math.sin(a), z]);
    }
    return pts;
  }

  // 水平圆环（绕 Y 轴），用于密封圈、加热圈
  function ringPts(r, seg) {
    var pts = [];
    for (var i = 0; i < seg; i++) {
      var a = i / seg * Math.PI * 2;
      pts.push([r * Math.cos(a), 0, r * Math.sin(a)]);
    }
    return pts;
  }

  
// Rounded horizontal sections with a rolled top and bottom edge.
const PI=Math.PI, Z=[0,0,0], F=[PI/2,0,0], W=0xeff4f7, D=0x26344a, M=0xaebdca, G=0x52657b, B=0x148da6, L=0x5cebdc,R=0xed583f,C=0xe3bc88;
function rounded(w,h,d,r,b){
 r=Math.min(r,w*.499,d*.499); b=Math.min(b,r*.97,h*.49);
 const rows=[],out=[];
 for(const s of [-1,1])for(let j=0;j<=4;j++){
  const t=(s<0?j-4:j)*PI/8,rad=r-b+b*Math.cos(t),row=[];
  for(let i=0;i<4;i++)for(let k=0;k<=7;k++){
   let a=(i+k/7)*PI/2;
   row.push([(i===0||i===3?1:-1)*(w/2-r)+rad*Math.cos(a),s*(h/2-b)+b*Math.sin(t),(i<2?1:-1)*(d/2-r)+rad*Math.sin(a)]);
  }rows.push(row);
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<32;j++){
  let k=(j+1)%32,a=rows[i-1],c=rows[i];
  out.push(makeFace([a[j],c[j],c[k],a[k]]));
 }
 out.push({p:rows[0],n:[0,-1,0]},{p:rows.at(-1),n:[0,1,0]});
 return out;
}
const cache=new Map();
function build(id){
 if(cache.has(id))return cache.get(id);
 const model={yaw:-.38,pitch:.32,faces:[],meshes:[],hots:[],id};
 let code='',ex=Z,part=0;
 function group(c='',delta=Z,focus=null){
  code=c;ex=delta;part=0;
  if(c){
   part=model.hots.findIndex(h=>h.code===c)+1;
   if(!part)part=model.hots.push({code:c,focus});
  }
 }
 function mesh(geo,col,pos=Z,rot=Z,mat='',scale=[1,1,1],tex=null){
  let verts=[],indices=[],norms=[],lookup=new Map(),smooth=[];
  for(let face of geo){
   if(!face)continue;
   if(Array.isArray(face))face=makeFace(face);
   if(!face)continue;
   let ids=face.p.map(p=>{
    let key=p.map(x=>Math.round(x*1e5)).join(',');
    if(!lookup.has(key)){
     lookup.set(key,verts.length);
     verts.push(...add(pos,rotP(p.map((a,i)=>a*scale[i]),rot)));
    }return lookup.get(key);
   });
   let n=unit(rotP(face.n.map((a,i)=>a/scale[i]),rot));
   for(let i of ids){
    if(!smooth[i])smooth[i]=[0,0,0];
    smooth[i]=add(smooth[i],n);
   }
   for(let j=2;j<ids.length;j++){
    indices.push(ids[0],ids[j-1],ids[j]);norms.push(...n);
   }
  }
  const n=indices.length/3;
  model.faces.length+=n;
  const vn=new Float32Array(verts.length);
  smooth.forEach((n,i)=>vn.set(unit(n),i));
  model.meshes.push({vn,lit:new Float32Array(verts.length),v:new Float32Array(verts),u:new Float32Array(verts.length),i:new Uint32Array(indices),n:new Float32Array(norms),rgb:[col>>16,col>>8&255,col&255],mat,ex,part,code,tex});
 }
 const lat=(p,c,pos=Z,mat='',rot=Z,scale)=>mesh(latheF(p,80),c,pos,rot,mat,scale);
 function disc(x,y,z,r,h,c,mat='',rot=Z,b=Math.min(h*.28,r*.12)){
  const a=h/2;
  lat([[r-b,-a],[r-b*.3,-a+b*.3],[r,-a+b],[r,a-b],[r-b*.3,a-b*.3],[r-b,a]],c,[x,y,z],mat,rot);
 }
 const ring=(x,y,z,r,t,c,rot=Z,mat='metal')=>mesh(tubeF(ringPts(r,72),t,8,true),c,[x,y,z],rot,mat);
 const tube=(path,t,c,mat='',seg=16)=>mesh(tubeF(path,t,seg),c,Z,Z,mat);
 const box=(x,y,z,w,h,d,r,c,mat='',rot=Z,b=.14)=>mesh(rounded(w,h,d,r,b),c,[x,y,z],rot,mat);
 const panel=(x,y,z,w,h,d,r,c,mat='',b=.07)=>box(x,y,z,w,d,h,r,c,mat,F,b);
 const bar=(x,y,z,w,h,d,c,rot=Z)=>mesh(boxF(w,h,d,.012),c,[x,y,z],rot);
 function print(x,y,z,w,h,str,c=W,top=false){
  let canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.height=64;canvas.width=Math.max(32,Math.round(w/h*64));
  ctx.font='bold 49px "Microsoft YaHei",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(str,canvas.width/2,34,canvas.width-2);
  mesh([{p:[[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]],n:[0,0,1]}],c,[x,y,z],top?[-PI/2,0,0]:Z,'ink',[1,1,1],ctx.getImageData(0,0,canvas.width,64));
 }
 function dial(x,y,z,r,a){
  disc(x,y,z,r*1.1,.15,D,'',F);
  disc(x,y,z+.18,r,.36,M,'metal',F);
  disc(x,y,z+.37,r*.91,.08,W,'',F);
  bar(x+Math.sin(a)*r*.56,y+Math.cos(a)*r*.56,z+.42,.078,r*.59,.04,R,[0,0,-a]);
  for(let k=-6;k<=6;k++){
   let t=k*.38;
   bar(x+Math.sin(t)*r*1.3,y+Math.cos(t)*r*1.3,z,r*.065,k%3?r*.12:r*.22,.04,G,[0,0,-t]);
  }
 }
 function display(y,z,w,h,labels,digits){
  panel(0,y,z,w,h,.44,.38,D,'gloss');
  if(digits)print(0,y+h*.19,z+.23,w*.6,h*.42,digits,L);
  labels.forEach((s,i)=>{
   let x=((i+.5)/labels.length-.5)*w*.91,yy=y-(digits?.22:0)*h;
   print(x,yy,z+.235,w*.78/labels.length,.38,s,i===labels.length-1?L:W);
   if(!digits)disc(x,yy-.4,z+.23,.048,.03,i===labels.length-1?L:M,'',F);
  });
 }

const K=0x19191d,S=0xcac6c3,U=0xf5f1e9,CU=0xc87942,GD=0xe5aa52,BLACK=0x08090d;
 model.details=[];
 function detail(label,note,delta,yaw=-.42,pitch=.63){
   group('',delta);code='@'+label;
   model.details.push({label,note,code,yaw,pitch});
 }
 const many=(n,fn)=>{for(let j=0;j<n;j++)fn(2*PI*j/n,j)};
 function screw(x,y,z,r=.105){
   mesh(cylF(r,r,.066,14),M,[x,y,z],Z,'metal');
   bar(x,y+.036,z,r*1.47,.012,r*.29,K);bar(x,y+.037,z,r*.29,.012,r*1.47,K);
 }
 function fasten(y,r,count=6){many(count,t=>screw(Math.cos(t)*r,y,Math.sin(t)*r));}
 function heater(y,r){
   disc(0,y,0,r,.35,S,'metal');disc(0,y+.21,0,r*.91,.13,G,'metal');
   for(let i=0;i<5;i++)ring(0,y+.283,0,r*(.39+i*.117),.039,S);
   disc(0,y+.34,0,r*.242,.19,K);disc(0,y+.47,0,r*.191,.1,M,'metal');fasten(y+.175,r*.95);
 }
 function board(x,y,z,w,d){
   box(x,y,z,w,.11,d,.12,0x167460);
   for(let i=0;i<7;i++){
    bar(x-w*.32+i*w*.092,y+.06,z,.021,.012,d*.8,GD);
    bar(x-w*.28+i*w*.092,y+.063,z+(i%2?.3:-.3)*d,w*.09,.012,.024,CU);
   }
   bar(x,y+.15,z,w*.31,.19,d*.38,K);
   for(let i=0;i<6;i++){
    const xx=x+(i-2.5)*w*.081;
    bar(xx,y+.099,z+d*.327,w*.047,.09,d*.076,0xc7b18c);
    bar(xx,y+.138,z+d*.327,w*.051,.03,d*.032,K);
    bar(xx,y+.098,z-d*.327,w*.056,.087,d*.077,0x39363c);
   }
   print(x,y+.252,z,w*.26,d*.091,'MCU',M,true);
   for(let s of [-1,1]){
    for(let j=-3;j<=3;j++)bar(x+s*w*.17,y+.09,z+j*d*.05,w*.09,.045,.038,S);
    for(let k of [-1,1])screw(x+s*w*.438,y+.06,z+k*d*.37,.075);
    for(let j=-1;j<=1;j++){mesh(cylF(.12,.12,.27,12),s===1?K:B,[x+s*w*.33,y+.19,z+j*.34]);mesh(cylF(.1,.1,.025,12),S,[x+s*w*.33,y+.34,z+j*.34]);}
   }
 }
 function motor(y,r){
   disc(0,y,0,r,1.14,G,'metal');disc(0,y+.6,0,r*.85,.15,S,'metal');
   many(12,(a,i)=>{
    const x=r*Math.cos(a),z=r*Math.sin(a);
    bar(x,y,z,.17,.94,r*.31,i%2?CU:0x954727,[0,-a,0]);
    for(let j=0;j<7;j++)mesh(cylF(.079,.079,r*.326,8),j%2?CU:0xda8c4d,[(r+.09)*Math.cos(a),y-.396+j*.132,(r+.09)*Math.sin(a)],[PI/2,-a,0],'metal');
   });fasten(y+.7,r*.67,4);
   disc(0,y+.92,0,r*.192,.58,M,'metal');disc(0,y-.62,0,r*.85,.18,K);
 }
 function impeller(y,r,n=8){
   disc(0,y,0,.32*r,.3,G,'metal');
   many(n,t=>mesh(prismF([[.21,-.06],[.66,-.16],[.91,-.14],[1,.08],[.91,.21],[.65,.16],[.25,.11]],.05),M,[0,y,0],[1.16,t,0],'metal',[r,r,1]));
   screw(0,y+.16,0,.15);
 }
 function potLiner(y){
   group('inner_pot',[0,5.75,0],[-.33,.55,1]);
   lat([[2.54,y-1.85],[2.93,y-1.73],[3.16,y-1.38],[3.25,y+1.86],[3.41,y+2.01],[3.37,y+2.1],[3.06,y+2.1],[2.94,y-1.37],[2.62,y-1.57],[0,y-1.57]],0x49474b,Z,'metal');
   ring(0,y+2.08,0,3.27,.105,S);
   for(let i=0;i<6;i++){bar(0,y-.43+i*.391,-2.91,i%2?.46:.77,.04,.04,W);print(.69,y-.43+i*.391,-2.8,.31,.23,String(i+1),W)}
 }
 const white=id==='white',realRice=id==='supor';
 switch(id){
 case 'white':case 'electric_kettle':{
   model.yaw=-.073;model.pitch=white?.61:.18;
   const shell=white?0xf3f3ed:0xb11120,lid=white?U:0xb8b6b6;
   group('base',[0,-4.37,0]);
   disc(0,-4.45,0,3.07,.5,white?U:0x595655,'metal');
   disc(0,-4.17,0,3,.13,K);
   disc(0,-3.94,0,.91,.45,K);ring(0,-3.72,0,.6,.066,GD);disc(0,-3.7,0,.19,.09,CU);
   fasten(-4.11,2.55,3);
   detail('底部温控组件','触点组件和温控器位于壶底，连接底座与发热盘。',[0,-2.92,0]);
   disc(0,-4,0,2.49,.22,K);ring(0,-3.84,0,1.08,.125,S);
   disc(0,-3.8,0,.79,.21,G,'metal');
   many(3,t=>{bar(Math.cos(t)*1.63,-3.75,Math.sin(t)*1.63,.98,.16,.36,GD,[0,-t,0]);screw(1.95*Math.cos(t),-3.64,1.95*Math.sin(t))});
   detail('发热盘','金属盘把热量传到不锈钢内胆底部。',[0,-1.63,0]);heater(-3.75,2.77);
   group();
   lat([[2.84,-4.1],[3.02,-4.06],[3.11,-3.92],[3.12,-3.7],[3.11,.2],[3.04,2.36],[2.94,3.42],[2.87,3.92],[2.73,3.98],[2.68,3.83],[2.8,-3.68],[0,-3.69]],shell,Z,'gloss');
   if(!white)print(0,2.59,3.06,1.43,.52,'Midea',W);
   detail('不锈钢内胆','内壁标有水量范围。刻度只在壶内显示。',[0,7.98,0],-.15,.84);
   lat([[2.61,-3.61],[2.73,-3.44],[2.66,3.91],[2.75,4],[2.56,4.02],[2.5,-3.29],[0,-3.32]],S,Z,'metal');
   ring(0,3.99,0,2.68,.066,M);
   group('water_level',[0,7.98,0],[0,.32,1]);
   for(let i=0;i<5;i++)bar(0,.6+i*.638,-2.46,i%2?.46:1,.063,.046,K);
   print(0,3.43,-2.44,1.08,.34,'MAX',K);print(0,.32,-2.44,1.05,.32,'MIN',K);
   group('lid',[0,10.77,-.88]);
   disc(0,4.03,0,2.88,.13,K);
   lat([[2.88,4.06],[2.86,4.2],[2.73,4.27],[2.38,4.32],[1.3,4.39],[0,4.4]],lid,Z,white?'':'metal');
   if(!white)box(1.46,4.353,0,2.81,.19,.78,.37,lid,'metal');
   group('spout',[-1.45,.43,0],[.25,.36,0]);
   lat([[.81,-.65],[.68,.1],[.68,.79],[.57,.8],[.53,-.5],[0,-.53]],shell,[-2.956,3.39,0],'gloss',[0,0,.32],[.48,1,1.45]);
   box(-3.15,4.12,0,.71,.14,1.83,.34,lid,'metal');
   group('handle',[2,0,0]);
   if(white){
    box(3.84,3.58,0,2.84,1.21,1.47,.5,U);box(4.79,1.02,0,.93,5.79,1.37,.4,U,'',[0,0,-.13]);box(3.72,-1.59,0,2.16,1,1.31,.35,U);
   }else{
    const path=[[2.56,3.53,0],[3.46,3.27,0],[4.43,2.46,0],[4.98,1.18,0],[5.02,-.03,0],[4.62,-1.18,0],[3.78,-2.1,0],[2.91,-2.74,0]];
    tube(path,[.75,.73,.63,.53,.49,.43,.39,.34],shell,'gloss',24);
    tube(path.map(([x,y,z],i)=>[x+(i<2?.22:.42),y+(i<2?.55:i===2?.38:i>=6?-.24:0),z]),[.26,.24,.24,.18,.17,.14,.108,.08],0x444041,'metal');
   }
   group('lid_btn',[2.49,1.12,0],[-.45,.49,0]);
   box(white?4.12:4.64,white?4.21:3.47,0,1.47,.28,1.08,.4,white?0xdfe1df:K,'gloss',[0,0,white?0:-.86]);
   group('power_switch',[1.79,0,0],[-.32,.15,0]);box(3.48,-3.01,0,1.06,.34,.91,.28,0xd4d5cf,'gloss');
   group('indicator',[1.86,-.69,.23],[-.41,.08,0]);
   if(white)disc(0,-3.11,3.12,.14,.04,0x999898,'',F);
   else panel(3.54,-3.028,.448,.57,.13,.045,.059,0xe98760);
   break;
 }
 case 'supor':case 'rice_cooker':{
   model.yaw=realRice?-.04:-.535;model.pitch=realRice?.77:.521;
   const dark=0x171519,gold=0xe6bea2;
   box(0,-2.54,0,7.81,.99,8.08,2.51,dark,'gloss',Z,.44);
   const body=rounded(8.1,3.81,8.43,2.69,.36);const lip=body.pop().p;
   mesh(body,realRice?0x393538:gold,[0,-.43,0],Z,'metal');
   const inner=lip.map(([x,y,z])=>[3.35*x/Math.hypot(x,z),y,3.35*z/Math.hypot(x,z)]);
   mesh(lip.map((v,i)=>({p:[v,inner[i],inner[(i+1)%32],lip[(i+1)%32]],n:[0,1,0]})),K,[0,-.43,0]);
   mesh(latheF([[3.35,1.48],[3.32,-2.17],[0,-2.17]],80).slice(0,-1),0x423c38);
   ring(0,1.44,0,3.39,.074,S);
   group('',[0,8.97,0]);
   box(0,1.95,0,8.17,1.46,8.53,2.75,realRice?gold:dark,'gloss',Z,.39);
   box(0,2.64,0,8.01,.3,8.41,2.67,0x242224,'gloss');
   if(!realRice)for(let i=-5;i<=5;i++)for(let j=0;j<6;j++){
     let x=i*.578,z=-3.42+j*.64;
     if(Math.hypot(x,z)>4.06)continue;
     let g=[],v=[x,2.852,z];
     let corners=[[-.29,-.32],[.29,-.32],[.29,.32],[-.29,.32]].map(([a,b])=>[x+a,2.793,z+b]);
     for(let k=0;k<4;k++)g.push(makeFace([v,corners[(k+1)%4],corners[k]]));
     mesh(g,0x353336,Z,Z,'gloss');
   }
   print(0,2.9,.36,1.83,.49,'SUPOR',W,true);
   group('lid_release',realRice?[0,0,1.1]:[0,10.06,.26],realRice?[0,.15,0]:[-.22,.83,0]);
   if(realRice)panel(0,-1.41,4.21,1.66,.44,.21,.15,M,'metal');
   else box(0,2.89,1.09,1.67,.23,.76,.285,S,'metal');
   group('steam_vent',[0,10.54,-.43],[-.28,.9,0]);
   box(0,2.92,-1.93,3.75,.23,2.72,1.28,gold,'metal');box(0,3.07,-1.93,2.85,.22,2.12,1.01,realRice?S:0x40393a,'gloss');
   for(let i=-2;i<=2;i++)box(0,3.19,-2.03+i*.137,.95-i*i*.06,.025,.062,.026,K);
   group('panel',[0,9.84,1.77],[-.22,.9,0]);
   box(0,2.86,2.74,5.92,.16,2.12,.76,0x211f22,'gloss');
   print(-.06,2.959,2.36,1.44,.46,'12:00',0xea5756,true);
   ['预约','快煮','煮粥','保温','开始'].forEach((s,i)=>{box(i-2,2.958,3.21,.84,.04,.65,.15,i===4?0xe88745:0x403d40);print(i-2,2.987,3.21,.64,.29,s,W,true)});
   group('handle',[-.13,1.12,-2.57],[-.73,.41,0]);
   tube([[4.1,1.5,1.16],[4.23,1.86,-1.96],[3.31,2.08,-3.94],[0,2.16,-4.31],[-3.31,2.08,-3.94],[-4.23,1.86,-1.96],[-4.1,1.5,1.16]],.16,dark);
   group('power_inlet',[0,-.35,-1.35],[PI,.09,0]);panel(0,-1.69,-4.23,1.18,.6,.14,.21,K);
   for(let s of [-1,1])bar(.24*s,-1.66,-4.34,.097,.29,.15,S);
   detail('内盖与蒸汽孔','内盖位于锅盖下方，孔道连接上方的蒸汽阀。',[0,7.47,0]);
   disc(0,1.28,0,3.41,.18,S,'metal');ring(0,1.36,0,3.11,.156,0xaaa39b);
   many(14,t=>mesh(cylF(.083,.083,.04,10),K,[Math.cos(t)*1.3,1.38,Math.sin(t)*1.3]));fasten(1.39,2.54);
   potLiner(-.76);
   detail('加热盘与感温头','加热盘承托内胆，中央的感温头接触锅底。',[0,-2.68,0]);heater(-2.41,3.23);
   detail('底部控制板','电路板上的芯片与电子元件控制加热过程。',[0,-4.34,0]);board(0,-2.78,0,4.95,2.78);
   break;
 }


 case 'electric_pressure_cooker':{
  model.pitch=.245;model.yaw=-.085;const rose=0xca7872;
  disc(0,-3.25,0,3.82,.83,K,'gloss',Z,.34);
  lat([[3.8,-3.05],[4.08,-2.94],[4.17,-2.74],[3.92,2.05],[3.8,2.12],[3.39,2.12],[3.33,-2.61],[0,-2.61]],rose,Z,'metal');
  mesh(latheF([[3.86,1.84],[4,1.91],[4,2.11],[3.97,2.17],[3.4,2.17],[3.35,2.04]],80).slice(0,-2),K);for(let s of [-1,1])box(s*4.11,1.93,0,1.42,.4,1.8,.46,K);
  group('',[0,9.65,0]);
  disc(0,2.82,0,3.83,1.37,rose,'metal',Z,.19);disc(0,3.5,0,3.42,.14,K,'gloss');
  box(0,3.54,0,3.35,.25,7.19,.59,0x302629,'gloss');
  panel(0,2.85,3.71,3.39,1.58,.46,.13,0x292224,'gloss');print(0,2.77,3.96,1.64,.47,'SUPOR');
  group('pressure_valve',[-.84,10.84,-.39],[.25,.63,0]);
  disc(-2.28,3.73,-.34,.49,.53,K);disc(-2.28,4.05,-.34,.55,.23,0x312928);box(-1.92,4.09,-.34,1.26,.14,.42,.2,K);
  for(let i=-1;i<=1;i++)bar(-2.33+i*.14,4.183,-.34,.071,.032,.25,BLACK);
  group('float_valve',[.78,10.7,-.49],[-.45,.83,0]);disc(1.92,3.61,-1.38,.299,.28,S,'metal');disc(1.92,3.79,-1.38,.166,.24,R);
  group('lid_knob',[0,11.53,0],[.21,.57,0]);
  disc(0,3.74,0,1.26,.19,S,'metal');disc(0,4.04,0,.58,.56,K);box(0,4.46,0,1.48,.53,2.81,.42,K,'gloss');box(0,4.731,0,1.17,.067,2.49,.36,G,'metal');
  group('seal_ring',[0,7.47,0],[-.32,.41,1]);ring(0,2,0,3.17,.169,0xe4b08e,Z,'');
  potLiner(0);
  group('panel',[0,-.4,2.1]);
  panel(0,-.1,4,3.47,4.44,.64,.36,K);panel(0,-.56,4.33,3.14,3.16,.11,.18,S,'metal');
  panel(0,.79,4.42,2.79,.91,.12,.17,BLACK,'gloss');print(0,.77,4.49,1.47,.55,'00:28',R);
  '快香粥汤鸡肉牛豆取消预约'.split('').forEach((a,i)=>{let x=i%4*.71-1.065,y=-.18-Math.floor(i/4)*.725;panel(x,y,4.43,.62,.62,.13,.1,i===8?0xdf6d31:0xddd5ce);print(x,y,4.51,.45,.26,['快煮','米饭','煮粥','煲汤','鸡肉','炖肉','牛羊','豆类','取消','再热','预约','开始'][i],K)});
  detail('锁紧内盖','内侧金属盖带有周向卡齿，与密封圈配合。',[0,8.71,0]);
  disc(0,2.03,0,3.32,.21,S,'metal');ring(0,2.17,0,2.68,.08,M);
  many(10,t=>bar(Math.cos(t)*3.26,2.08,Math.sin(t)*3.26,.53,.27,.77,G,[0,-t,0]));fasten(2.15,2.04);
  detail('发热组件','金属盘和中央感温头位于锅体下方。',[0,-2.31,0]);heater(-2.52,3.09);
  detail('控制板','芯片、电容与控制线路集中在底层。',[0,-3.79,0]);board(0,-2.81,0,4.66,2.32);
  break;
 }
 case 'air_fryer':{
  model.yaw=-.09;model.pitch=.108;
  group('',[0,3.68,0]);
  box(0,2.03,0,7.48,4.52,7.5,2.15,U,'gloss',Z,.47);
  box(0,4.21,0,6.91,.26,6.88,1.94,U);
  panel(0,1.92,3.758,4.37,2.68,.06,.34,0xe3e1da);
  print(0,3.66,3.77,1.51,.36,'PHILIPS',0x89694a);
  disc(1.29,1.94,3.824,.103,.08,0xe78c3e,'gloss',F);
  group('air_outlet',[0,3.8,-1.3],[PI,.16,0]);panel(0,1.76,-3.77,4.72,1.97,.12,.34,U);
  for(let j=-3;j<=3;j++)bar(0,1.76+j*.244,-3.85,3.88,.096,.058,G);
  group();box(0,-2.12,-3.31,5.43,4.04,.72,.33,0xb0a999);box(0,-4.28,0,7.52,.86,7.6,2.23,U,'',Z,.38);
  group('basket',[0,0,5.46],[-.48,.67,1]);
  const shell=rounded(7.77,3.94,7.78,2.21,.27),rim=shell.pop().p;
  mesh(shell,U,[0,-2.19,0],Z,'gloss');
  const liner=rounded(7.21,3.51,7.21,1.92,.14);liner.pop();mesh(liner.map(flip),0x3a3b41,[0,-1.98,0]);
  mesh(tubeF(rim,.125,10,true),K,[0,-2.29,0]);
  group('basket_handle',[0,0,6.28]);panel(0,-.86,4.11,1.06,1.29,.69,.36,U);panel(0,-2.16,4.54,1.16,4.31,.66,.32,U);
  panel(0,-2.16,4.89,1.047,4.19,.07,.29,0xd29f84,'metal');
  for(let i=0;i<2;i++){
   group(i?'temp_dial':'timer_dial',[i?.79:-.79,3.7,1.26]);
   let y=2.61-i*1.37;
   disc(0,y,3.9,.552,.32,U,'gloss',F);bar(0,y+.36,4.07,.049,.24,.03,0x966e4b);
   print(-.98,y,3.802,.61,.32,i?'°C':'min',0x92744e);
   for(let j=-5;j<=5;j++){let t=j*.46;bar(.449*Math.sin(t),y+.449*Math.cos(t),4.07,.025,.082,.02,0x9e8d73,[0,0,-t])}
  }
  detail('循环风轮','叶片推动空气在上盖与炸篮之间循环。',[0,2.48,0]);impeller(.2,2.64,10);
  detail('环形发热管','盘绕的管体位于风轮和食物之间。',[0,1.31,0]);
  const coil=Array.from({length:105},(_,i)=>{let t=i*.17,r=.57+.021*i;return [r*Math.cos(t),-.02,r*Math.sin(t)]});tube(coil,.123,0x9c7760,'metal',10);
  bar(0,.12,0,5.69,.072,.18,G);bar(0,.12,0,.18,.071,5.7,G);
  detail('沥油烤架','抬高食物，让热风从食物下方通过。',[0,4.93,6.75]);
  ring(0,-3.29,0,3,.102,M);for(let i=-8;i<=8;i++)bar(i*.34,-3.32,0,.116,.13,2*Math.sqrt(9-(i*.34)**2),G);
  break;
 }
 case 'microwave':{
  model.yaw=.103;model.pitch=.14;
  const ivory=0xeae5e0;
  box(0,-3.24,0,12,.42,8,.27,ivory);
  for(let s of [-1,1])for(let k of [-1,1])disc(4.7*s,-3.59,2.81*k,.38,.29,K);
  bar(-5.82,0,0,.36,6.51,8,ivory);
  bar(4.72,.02,-.16,2.43,6.51,7.59,ivory);
  group('',[0,2.08,0]);box(0,3.24,0,11.99,.44,8,.18,ivory);
  group('vent',[0,2.11,0],[.28,.78,0]);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)bar(-4.35+i*1.44,3.47,-1.2+j*.31,1.04,.036,.089,G);
  group('door',[-6.36,.39,4.17]);
  panel(-1.08,0,4.06,9.82,6.52,.42,.18,ivory);panel(-1.08,0,4.283,7.18,6.34,.03,.09,K);
  print(-1.08,-1.94,4.322,1.28,.38,'Galanz',S);
  group('window',[-6.36,.39,5.28]);panel(-1.08,.47,4.32,6.52,3.84,.04,.18,0x151617,'gloss');
  for(let j=-16;j<=16;j++)bar(-1.08,.47+j*.106,4.346,6.17,.018,.012,0x3b3b3f);
  group('panel',[2.57,0,1.37]);panel(4.91,0,3.98,2.17,6.52,.62,.17,ivory);
  for(let i=0;i<2;i++){dial(4.9,1.39-i*2.09,4.311,.588,i?.11:-.48);print(4.9,2.49-i*2.15,4.34,.98,.35,i?'定时':'火力',K)}
  group('turntable',[1.03,3.07,3.19],[-.61,.51,1]);disc(-1.1,-2.58,0,3.23,.14,0xb9d5da,'glass');ring(-1.1,-2.48,0,3.17,.078,M);ring(-1.1,-2.51,0,1.83,.057,M);
  detail('转盘滚轮架','环形支架上的三个小滚轮托住玻璃盘。',[.29,1.58,2.64]);
  ring(-1.1,-2.79,0,1.93,.1,U);
  many(3,t=>mesh(cylF(.27,.27,.29,24),G,[-1.1+Math.sin(t)*1.93,-2.78,Math.cos(t)*1.93],[PI/2,t,0]));
  detail('转盘驱动座','三个凸起与玻璃盘底部的凹槽相配合。',[0,.42,1.36]);
  disc(-1.1,-2.86,0,.48,.42,0x70574b);
  many(3,t=>bar(-1.1+Math.cos(t)*.43,-2.66,Math.sin(t)*.43,.77,.28,.31,0x896d5e,[0,-t,0]));
  detail('炉腔内壁','观察内壁、背部冲孔和底板的位置。',[0,.07,0],-.28,.27);
  bar(-1.16,0,-3.83,9.45,6.43,.34,S);bar(-5.58,0,.02,.13,6.28,7.54,S);
  for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++)bar(-1.11+i*.41,1.36+j*.261,-3.61,.22,.097,.04,G);
  bar(3.44,0,.02,.15,6.28,7.54,S);bar(-1.04,-3.022,0,8.99,.08,7.53,S);
  break;
 }


 case 'induction_cooker':{
  model.pitch=1.19;model.yaw=.098;
  box(0,-.33,0,9.72,1.13,12.16,.67,0x302e32,'',Z,.31);
  group('air_vent',[-1.26,0,0],[1.21,.21,0]);
  for(let i=-12;i<=12;i++)bar(-4.86,-.28,i*.385,.06,.57,.173,BLACK);
  group('glass_panel',[0,8.41,0]);
  box(0,.43,0,10,.35,12.52,.5,0x211e23,'gloss');
  const dots=[];
  for(let k=0;k<7;k++)many(40,t=>{
   const a=t+k*.085,r=2.33+k*.235,x=r*Math.sin(a),z=r*Math.cos(a)-1.33;
   dots.push({p:[[-.054,0],[0,-.066],[.054,0],[0,.066]].map(([u,v])=>[x+u,.611,z+v]),n:[0,1,0]});
  });mesh(dots,GD);
  print(0,.62,-1.33,1.74,.58,'Midea',GD,true);bar(0,.63,4.29,8.08,.039,.22,0xeb8c3d);
  print(0,.66,3.88,7.7,.33,'火锅      炒菜      煎炸      煲汤      烧水      蒸煮',GD,true);
  box(-3.3,.638,5.05,.58,.067,.7,.061,GD);print(-3.3,.69,5.05,.54,.24,'菜单',K,true);
  ['fire_minus','fire_plus','timer_btn','power_btn'].forEach((c,i)=>{
   group(c,[(i-1.5)*.43,9.36,.29],[0,1.22,0]);let x=[-1.4,.96,1.76,3.51][i];
   disc(x,.64,5.02,i===3?.466:.32,.054,i===3?0xef9245:0x282325);
   print(x,.68,5.02,.67,i<2?.62:.31,['−','+','定时','开关'][i],i===3?K:GD,true);
  });
  detail('铜线盘','扁平的螺旋线圈位于微晶面板下方。',[-1.16,4.69,1.37],.1,1.19);
  disc(0,.025,-1.21,3.75,.132,0x4b4541);
  for(let i=0;i<14;i++)ring(0,.137,-1.21,.84+i*.207,.094,i%2?0xbb622b:0xd58242);
  many(6,t=>bar(Math.cos(t)*2.19,.223,Math.sin(t)*2.19-1.21,2.99,.046,.16,U,[0,-t,0]));
  disc(0,.177,-1.21,.49,.26,S,'metal');
  detail('散热风扇','小风扇为底部电子元件送风散热。',[-2.4,1.28,2.11]);impeller(-.15,2.09,9);ring(0,-.14,0,2.19,.097,K);
  detail('电源板与散热片','金属散热片紧邻电路板上的功率器件。',[2.81,1.31,2.44]);
  board(0,-.19,0,3.86,4.37);
  for(let j=-5;j<=5;j++)bar(j*.23,.126,-1.49,.077,.62,.91,S);
  break;
 }
 case 'blender':{
   model.yaw=-.11;model.pitch=.13;
   lat([[1.92,-7.14],[2.51,-6.95],[2.91,-6.36],[2.93,-5.95],[2.59,-2.05],[2.37,-1.89],[2.19,-1.85]],0x777679,Z,'metal');
   disc(0,-6.89,0,2.29,.63,K);disc(0,-1.61,0,2.37,.81,K);
   for(let s of [-1,1])box(1.66*s,-7.11,.74,.62,.57,.97,.25,K);
   group('base_panel',[0,-.32,2.37]);
   panel(0,-4.53,2.63,4.63,3.13,.52,.52,0x4d4c50,'metal');
   panel(0,-3.55,2.91,3.26,.54,.11,.24,BLACK);
   print(0,-3.55,2.975,2.77,.45,'−   00:25   +',GD);
   ['豆浆','米糊','果汁','搅拌','清洗','启动'].forEach((s,i)=>{disc(-1.56+i*.62,-4.16,2.92,.05,.043,GD,'',F);print(-1.56+i*.62,-4.57,2.94,.58,.24,s,W)});
   print(0,-5.66,2.93,1.41,.42,'SUPOR');
   group('jar',[0,4.81,0]);
   disc(0,-.7,0,2.08,1.07,S,'metal');ring(0,-.14,0,2.02,.109,K);
   lat([[2.02,-.19],[2.31,5.02],[2.13,5.02],[1.91,.05],[0,.05]],0xc1dfec,Z,'glass');
   ring(0,4.98,0,2.26,.084,G);
   for(let i=0;i<9;i++)bar(-.77,.76+i*.428,1.94+i*.025,i%2?.31:.55,.038,.054,G);
   for(let i=0;i<3;i++)print(.84,1.32+i*1.17,2.011+i*.041,.77,.29,['500','1000','1500'][i],G);
   many(8,a=>tube([[1.99*Math.sin(a),0,1.99*Math.cos(a)],[2.28*Math.sin(a),4.81,2.28*Math.cos(a)]],.071,0xc5d4db,'glass',8));
   tube([[2.11,5.21,0],[3.42,4.99,0],[3.69,4.18,0],[3.65,1.79,0],[3.09,.87,0],[2.06,.51,0]],.392,K,'gloss');box(2.19,2.26,0,.48,6.31,.55,.2,K);
   group('blade',[0,3.07,1.32],[-.39,.55,1]);
   disc(0,.21,0,.52,.46,G,'metal');many(6,(a,i)=>bar(Math.cos(a)*.86,.51,-Math.sin(a)*.86,1.65,.095,.42,S,[0,a,i%2?.4:-.21]));disc(0,.58,0,.28,.46,M,'metal');
   group('cup_lid',[0,6.11,0]);disc(0,4.98,0,2.21,.37,K);disc(0,5.49,0,1.9,.82,K,'gloss');ring(0,5.17,0,2.11,.076,G);
   group('feeding_cap',[0,7.3,0],[.28,.54,0]);disc(0,5.99,0,1.46,.27,G,'metal');disc(0,6.39,0,.87,.62,K);
   detail('传动接头','六瓣接头连接底座和搅拌杯的刀轴。',[0,2.11,0]);
   disc(0,-1.01,0,1.36,.28,K);many(6,t=>bar(.82*Math.cos(t),-.69,.82*Math.sin(t),.68,.57,.44,G,[0,-t,0]));screw(0,-.81,0);
   detail('驱动电机','金属轴带动刀头，周围排列铜色绕组。',[0,-4.17,0]);motor(-4.14,1.81);
   detail('散热叶轮','叶轮随轴旋转，带动空气经过底座。',[0,-4.82,0]);impeller(-5.24,1.95);
   break;
 }
 case 'electric_fan':{
   model.pitch=.16;model.yaw=-.316;
   group('base',[0,-1.46,0]);
   disc(0,-10.49,0,3.15,.36,S,'metal');lat([[3.16,-10.38],[3,-10.21],[2.36,-10.06],[.84,-9.88],[.54,-9.8]],W);
   group();disc(0,-6.45,0,.264,6.92,W);disc(0,-1.74,0,.166,3.49,M,'metal');
   disc(0,1.49,0,.537,4.36,W,'gloss');panel(0,1.34,.496,.83,1.98,.124,.28,K);
   disc(0,6.74,-1.84,1.47,2.51,W,'',F);
   for(let s of [-1,1]){
    group('grille',[0,0,s*4.42]);ring(0,6.74,s*.47,3.64,.073,M,F);
    for(let j=1;j<4;j++)ring(0,6.74,s*(1.03-.046*j*j),.907*j,.028,S,F);
    many(56,a=>{
      const path=Array.from({length:6},(_,j)=>{let t=a+j*.068,r=.72+j*.584;return [r*Math.cos(t),6.74+r*Math.sin(t),s*(1.04-.043*r*r)]});
      for(let j=1;j<path.length;j++)mesh(tubeF([path[j-1],path[j]],.019,4),M);
    });
    disc(0,6.74,s*1.05,.81,.19,S,'metal',F);disc(0,6.74,s*1.16,.74,.106,W,'',F);
    if(s>0)print(0,6.74,1.226,1.06,.26,'AIRMATE',G);
   }
   group('blade',[0,0,1.73],[-.69,.23,1]);
   many(5,t=>mesh(prismF([[.31,-.22],[1.41,-.7],[2.36,-.81],[3.11,-.58],[3.32,.07],[3.16,.86],[2.64,1.51],[2.41,.72],[1.83,.44],[.49,.31]],.106),0x7ea6dc,[0,6.74,0],[0,0,t],'gloss'));
   disc(0,6.74,0,.63,.83,0x436cac,'',F);
   ['speed_btn','osc_btn','timer_btn'].forEach((s,i)=>{
    group(s,[-1.31,(1-i)*.51,1.46],[0,.08,0]);panel(0,1.88-i*.55,.62,.66,.45,.09,.12,0x2e3239);
    print(0,1.88-i*.55,.682,.56,.22,['风速','摇头','定时'][i]);
   });
   detail('定子与绕组','电机内的铜色绕组围绕轴心排列。',[0,0,-4.74]);
   disc(0,6.74,-1.74,1.27,.81,G,'metal',F);
   many(12,t=>{
    bar(1.21*Math.cos(t),6.74+1.21*Math.sin(t),-1.74,.51,.36,.972,CU,[0,0,t]);
    for(let j=-3;j<=3;j++)bar(1.21*Math.cos(t),6.74+1.21*Math.sin(t),-1.74+j*.14,.54,.375,.071,0xe29a5a,[0,0,t]);
   });
   disc(0,6.74,-1.74,.275,2.61,S,'metal',F);
   detail('压盖与轴套','轴套与压盖位于扇叶中心，固定叶轮。',[0,0,2.87]);
   disc(0,6.74,.47,.66,.41,S,'metal',F);disc(0,6.74,.73,.49,.35,K,'',F);
   many(12,t=>bar(.52*Math.cos(t),6.74+.52*Math.sin(t),.77,.109,.087,.3,S,[0,0,t]));
   break;
 }
 case 'smart_speaker':{
   model.pitch=.246;model.yaw=-.08;
   group('',[0,-4.37,0]);
   disc(0,-2.57,0,3.32,2.38,0x353538,'fabric',Z,.45);
   disc(0,-3.76,0,2.98,.16,K);
   group('',[0,1.91,0]);
   const outer=latheF([[3.33,-1.45],[3.39,-1.3],[3.39,2.6],[3.33,2.91],[3.14,3.14],[2.91,3.25],[2.68,3.26],[2.68,3.11],[3.21,2.73],[3.21,-1.45]],80);
   outer.splice(-2);mesh(outer,0x39393c,Z,Z,'gloss');
   print(0,-.86,3.4,1.28,.43,'小度',W);
   group('light_ring',[0,3.27,0]);ring(0,3.26,0,2.98,.099,0x377ff9,Z,'gloss');
   group('mic',[0,4.28,0],[.05,.98,0]);disc(0,3.31,0,2.924,.16,0x49494b);
   many(6,t=>mesh(cylF(.065,.065,.05,12),BLACK,[Math.cos(t)*2.48,3.397,Math.sin(t)*2.48]));
   group('volume_btn',[0,5.14,0],[0,1.13,0]);
   for(let s of [-1,1]){disc(s*1.31,3.427,0,.58,.066,0x303032);print(s*1.31,3.47,0,.65,.69,s===1?'+':'−',S,true)}
   group('mute_btn',[0,5.14,.41],[0,1.13,0]);disc(0,3.427,1.17,.51,.066,0x303032);print(0,3.47,1.17,.75,.259,'静音',S,true);
   group('power_port',[0,-1.31,-1.44],[PI,.08,0]);panel(0,-2.63,-3.32,1.14,.77,.13,.34,K);
   disc(0,-2.63,-3.437,.247,.16,M,'metal',F);disc(0,-2.63,-3.55,.18,.14,BLACK,'',F);
   detail('扬声器单元','振膜、悬边和中央防尘帽组成发声单元。',[0,-1.24,0],-.44,.99);
   lat([[1.35,-2.73],[1.35,-2.31],[2.77,-1.31],[2.88,-1.16],[2.46,-1.13],[.74,-2.08],[0,-2.09]],0x393a40);
   ring(0,-1.09,0,2.53,.21,K,Z,'');disc(0,-1.84,0,.92,.61,G,'',Z,.29);fasten(-1.12,2.83,4);
   detail('信号处理板','芯片处理拾音信号，电路板连接麦克风和扬声器。',[4.74,.24,1.34]);
   board(0,.26,0,4.29,3.47);
   break;
 }
 case 'massager':{
   model.pitch=.47;model.yaw=.68;
   const arc=Array.from({length:61},(_,i)=>{let a=(i/60-.5)*5.17;return [4.81*Math.sin(a),0,-4.37*Math.cos(a)]});
   mesh(tubeF(arc,arc.map((_,i)=>.4+.45*Math.pow(Math.abs(i/30-1),3)),24),U,Z,Z,'gloss',[1,2.46,1]);
   group('massage_head',[0,.13,2.38],[-.37,.36,0]);
   for(let s of [-1,1]){
    panel(s*1.2,0,-3.46,2.31,2.52,.57,.68,0x7d8184);
    panel(s*1.2,0,-3.11,2.16,2.35,.27,.62,S,'metal');print(s*1.2,0,-2.96,1.19,1.29,'S',W);
   }
   group('charge_port',[.84,-.28,1.49],[-.13,.26,0]);
   panel(2.54,-.12,3.93,.27,.679,.14,.12,G);panel(2.54,-.12,4.025,.167,.532,.077,.081,BLACK);
   ['power_btn','mode_btn','heat_btn'].forEach((s,j)=>{
    group(s,[1.5,j-1,1.1],[-1,.24,0]);
    panel(3.19,.86-j*.85,4,.603,.65,.188,.25,0xc8c5c3);
    print(3.19,.86-j*.85,4.109,.46,.31,['开','模','热'][j],G);
   });
   detail('接触片背板','金属接触片后方的支撑件连接颈带。',[0,2.83,0]);
   for(let s of [-1,1]){panel(1.22*s,0,-3.56,2.24,2.38,.193,.54,G);for(let j=-2;j<=2;j++)bar(1.22*s,j*.33,-3.42,1.61,.074,.021,CU)}
   detail('供电组件','可充电电池与低压控制板布置在侧臂内。',[-2.38,-2.27,0]);
   box(-3.78,0,2.62,.81,.52,1.24,.13,S,'metal');board(-3.78,.35,2.62,.83,1.28);
   break;
 }


 case 'generic':{
   // Neutral volume, no labeled parts or inferred internals.
   group();
   box(0,0,0,7,6,5,1,0xc0d1e7);
   break;
 }
 default:return null;
 }
 model.meshes.sort((a,b)=>(a.mat==='glass')-(b.mat==='glass'));
 if(cache.size>=3)cache.delete(cache.keys().next().value);
 cache.set(id,model);return model;
}


// Orthographic projection, depth and part buffers shared by shading, labels and picking.
const buffers=new WeakMap();
function render(cv,model,view){
 const cw=cv.clientWidth,ch=cv.clientHeight;
 if(!cw||!ch)return [];
 const full=cv.id==='m3d',ratio=Math.min(2.4,Math.max(1.8,devicePixelRatio),Math.sqrt(900000/(cw*ch)));
 const w=Math.round(cw*ratio),h=Math.round(ch*ratio),sz=w*h;
 let buf=buffers.get(cv);
 if(!buf||buf.w!==w||buf.h!==h){
  const back=document.createElement('canvas');back.width=w;back.height=h;
  cv.width=w;cv.height=h;
  const ctx=back.getContext('2d');
  buf={back,ctx,w,h,img:ctx.createImageData(w,h),depth:new Float32Array(sz),ids:new Uint8Array(sz)};
  buffers.set(cv,buf);
 }
 const geometry=view.only?model.meshes.filter(o=>o.code===view.only):model.meshes;const {depth,ids,img}=buf,px=img.data;
 px.fill(0);depth.fill(-1e8);ids.fill(0);
 const c=Math.cos(view.yaw),s=Math.sin(view.yaw),p=Math.cos(view.pitch),q=Math.sin(view.pitch),e=view.only?0:view.explode||0;
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 for(let o of geometry){
  const {v,u,ex}=o;
  for(let i=0;i<v.length;i+=3){
   let x=v[i]+e*ex[0],y=v[i+1]+e*ex[1],z=v[i+2]+e*ex[2],a=c*x+s*z,b=c*z-s*x,d=q*b-p*y;
   u[i]=a;u[i+1]=d;u[i+2]=p*b+q*y;
   xmin=Math.min(xmin,a);xmax=Math.max(xmax,a);ymin=Math.min(ymin,d);ymax=Math.max(ymax,d);
  }
 }
 const sc=Math.min((w-(full?84:32)*ratio)/(xmax-xmin),(h-(full?69:38)*ratio)/(ymax-ymin))*(view.zoom||1);
 let ox=w/2-(xmin+xmax)*sc/2,oy=h/2-(ymin+ymax)*sc/2-3*ratio;
 for(let o of geometry){
  const {u,i:ix,n,rgb,mat,part,tex,vn,lit}=o;
  const metal=mat==='metal',glass=mat==='glass',ink=!!tex,fabric=mat==='fabric',active=view.sel&&view.sel===o.code;
  for(let j=0;j<u.length;j+=3){
   u[j]=u[j]*sc+ox;u[j+1]=u[j+1]*sc+oy;u[j+2]*=sc;
   const nx=c*vn[j]+s*vn[j+2],t=c*vn[j+2]-s*vn[j],ny=p*vn[j+1]-q*t,nz=p*t+q*vn[j+1];
   lit[j]=.67+.17*ny+.34*Math.max(0,-.51*nx+.695*ny+.51*nz)+.09*Math.max(0,nx);
   if(metal||mat==='gloss'||glass){
      const x=nx+.068*ny;
      lit[j+1]=Math.pow(1-Math.abs(nz),3)*26+
       Math.pow(Math.max(0,-.4*nx+.37*ny+.837*nz),32)*39+
       (Math.exp(-Math.pow((x+.52)*6,2))+Math.exp(-Math.pow((x-.69)*8,2)))*(metal?78:42)+
       (1-Math.abs(ny))*Math.exp(-Math.pow((x-.46)*10,2))*(metal?19:14)+Math.max(0,ny)*7;
     }else lit[j+1]=Math.pow(1-Math.abs(nz),3)*21+Math.pow(Math.max(0,-.4*nx+.37*ny+.837*nz),32)*39;
     if(metal)lit[j]+=.13*Math.cos(nx*10+ny*3)-.09;
  }
  for(let j=0;j<ix.length;j+=3){
   let nx=c*n[j]+s*n[j+2],t=c*n[j+2]-s*n[j],ny=p*n[j+1]-q*t,nz=p*t+q*n[j+1];
   if(nz<-.0001)continue;
   const ia=ix[j],ib=ix[j+1],ic=ix[j+2],ax=u[ia],ay=u[ia+1],az=u[ia+2],bx=u[ib],by=u[ib+1],cx=u[ic],cy=u[ic+1];
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
   if(x0>x1||y0>y1)continue;
   const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
   if(Math.abs(det)<.0001)continue;
   const ux=(cy-ay)/det,uy=(ax-cx)/det,vx=(ay-by)/det,vy=(bx-ax)/det,dz1=u[ib+2]-az,dz2=u[ic+2]-az;
   let light=.67+.17*ny+.34*Math.max(0,-.51*nx+.695*ny+.51*nz)+.09*Math.max(0,nx);
   let refl=Math.pow(1-Math.abs(nz),3)*22+Math.pow(Math.max(0,-.4*nx+.37*ny+.837*nz),32)*38;
   if(metal||mat==='gloss'||glass){
    let stripe=Math.exp(-Math.pow((nx+.52)*7,2))+Math.exp(-Math.pow((nx-.76)*11,2));
    refl+=stripe*(metal?72:38)+Math.max(ny,0)*14;
    if(metal)light+=.13*Math.cos(nx*10+ny*3)-.09;
   }
   const smooth=!ink&&vn[ia]*n[j]+vn[ia+1]*n[j+1]+vn[ia+2]*n[j+2]>.9&&vn[ib]*n[j]+vn[ib+1]*n[j+1]+vn[ib+2]*n[j+2]>.9&&vn[ic]*n[j]+vn[ic+1]*n[j+1]+vn[ic+2]*n[j+2]>.9;
   const dl1=smooth?lit[ib]-lit[ia]:0,dl2=smooth?lit[ic]-lit[ia]:0;
   const dr1=smooth?lit[ib+1]-lit[ia+1]:0,dr2=smooth?lit[ic+1]-lit[ia+1]:0;if(smooth){light=lit[ia];refl=lit[ia+1];}
   if(ink){light=1;refl=0;}
   let red=rgb[0]*light+refl,green=rgb[1]*light+refl,blue=rgb[2]*light+refl+6*(1-ny);
   if(active&&!ink){red=red*.43+148;green=green*.43+79;blue=blue*.43+15;}
   for(let y=y0;y<=y1;y++){
    let start=ux*(x0-ax)+uy*(y-ay),other=vx*(x0-ax)+vy*(y-ay);
    for(let x=x0,k=w*y+x0;x<=x1;x++,k++,start+=ux,other+=vx){
     if(start<-.00001||other<-.00001||start+other>1.00001)continue;
     let z=az+start*dz1+other*dz2;
     if(z<=depth[k])continue;
     if(ink){
      let tx=Math.min(tex.width-1,Math.floor((j===0?start+other:start)*tex.width)),ty=Math.min(63,Math.floor((j===0?other:start+other)*64));
      if(!(tex.data[(ty*tex.width+tx)*4+3]>78))continue;
     }
     let k4=k*4,alpha=glass&&px[k4+3]?(active?.65:.21):1,noise=fabric?((x+2*(y%4<2?1:0))%5<2?-16:13):0;
     noise+=(start*dr1+other*dr2)*(active?.43:1);if(metal)noise+=((y*13+(x>>4)*17)%11-5)*.76;let delta=(start*dl1+other*dl2)*(active?.43:1);
     px[k4]=px[k4]*(1-alpha)+(red+noise+delta*rgb[0])*alpha;px[k4+1]=px[k4+1]*(1-alpha)+(green+noise+delta*rgb[1])*alpha;px[k4+2]=px[k4+2]*(1-alpha)+(blue+noise+delta*rgb[2])*alpha;
     px[k4+3]=glass&&!px[k4+3]?170:255;
     if(!glass||alpha===1||!ids[k])ids[k]=part;
     depth[k]=z;
    }
   }
  }
 }
 // Fine contact shadows along seams and surface recesses.
 const taps=[1,-1,w,-w,3,-3,w*3,-w*3,7,-7,w*7,-w*7];
 const stats=model.hots.map(m=>({code:m.code,x:0,y:0,count:0,dist:Infinity}));
 for(let k=0;k<sz;k++){
  if(depth[k]<-1e7)continue;
  const a=stats[ids[k]-1];
  if(a){a.count++;a.x+=k%w;a.y+=Math.floor(k/w);}
  let shade=0;
  for(let l=0;l<12;l++){
   let dz=depth[k+taps[l]]-depth[k];
   if(dz>3+(l>>2)*4&&dz<sc*1.25)shade+=.036;
  }
  if(shade){px[k*4]*=1-shade;px[k*4+1]*=1-shade;px[k*4+2]*=1-shade*.89;}
 }
 stats.forEach(a=>{
  a.cx=a.x/a.count;a.cy=a.y/a.count;
  if(a.code==='grille'){a.cx-=3.6*sc;a.cy-=2*sc;}
  if(a.code==='blade'&&model.id==='electric_fan'){a.cx+=1.98*sc;a.cy+=1.64*sc;}
  if(a.code==='base'&&model.id==='electric_fan'){a.cx+=2.88*sc;a.cy+=.28*sc;}
  if(a.code==='handle'&&model.id==='electric_kettle')a.cx+=sc*Math.cos(view.yaw);
  if(a.code==='door')a.cy-=sc*2.65;
  if(a.code==='light_ring')a.cx+=sc*2.72;
  if(a.code==='basket')a.cx-=sc*1.85;
 });
 for(let k=0;k<sz;k++){
  let a=stats[ids[k]-1];if(!a)continue;
  let x=k%w,y=Math.floor(k/w),d=(x-a.cx)**2+(y-a.cy)**2;
  if(d<a.dist){a.dist=d;a.x=x;a.y=y;}
 }
 buf.ctx.putImageData(img,0,0);
 const ctx=cv.getContext('2d');ctx.clearRect(0,0,w,h);
 const bottom=oy+ymax*sc;
 ctx.save();ctx.translate(w/2,bottom);ctx.scale((xmax-xmin)*sc*.64,ratio*17);
 let shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'rgba(20,47,78,.24)');shadow.addColorStop(1,'rgba(20,47,78,0)');
 ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();ctx.drawImage(buf.back,0,0);
 return stats.filter(a=>a.count>Math.max(6,ratio*ratio*6)).map(a=>({code:a.code,x:a.x*cw/w,y:a.y*ch/h}));
}
function pick(cv,model,x,y){
 let b=buffers.get(cv);if(!b)return;
 let id=b.ids[Math.floor(y*b.h/cv.clientHeight)*b.w+Math.floor(x*b.w/cv.clientWidth)];
 return model.hots[id-1]?.code;
}
const cats=['electric_kettle','rice_cooker','air_fryer','microwave','electric_pressure_cooker','blender','induction_cooker','smart_speaker','electric_fan','massager'];
window.Yitu3D = {build,render,pick,has:id=>cats.includes(id),list:()=>cats.slice(),release:canvas=>buffers.delete(canvas)}

})();
