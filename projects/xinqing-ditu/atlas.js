"use strict";

(() => {
  const view = document.querySelector(".atlas-map");
  const canvas = document.querySelector("#atlas-art");
  const ctx = canvas.getContext("2d");
  const labels = view.querySelector(".atlas-labels");
  const status = document.querySelector("#atlas-status");
  const feedback = document.querySelector("#atlas-feedback");
  const enter = document.querySelector("#atlas-enter");
  const overviewButton = document.querySelector("#atlas-overview");
  const places = [
    { id: "lake", name: "湖边长椅", mood: "心里有点闷", color: "#b4ebe0", x: -255, z: -135, via: [-105, 35] },
    { id: "valley", name: "焦虑雾谷", mood: "紧张、停不下来", color: "#ffe099", x: 215, z: -165, via: [105, 50] },
    { id: "bridge", name: "听风桥", mood: "生气、委屈", color: "#ffc4ac", x: 255, z: 35, via: [156, 133] },
    { id: "night", name: "夜归小径", mood: "孤单、想家", color: "#d5cbff", x: -225, z: 105, via: [-108, 165] },
    { id: "home", name: "陪伴小屋", mood: "想找人说几句", color: "#e4f3a9", x: 28, z: 174 }
  ];
  const discoveries = [
    {
      id: "lake-stone", kind: "find", route: places[0], name: "湖边小石", short: "小石",
      action: "投小石", x: -222, z: -88, approach: { x: -205, z: -78 }, labelY: 24,
      color: "#b4ebe0", count: 0, active: false, last: -Infinity,
      message: () => "小石落水，涟漪散开，鸭子往旁边游了游。"
    },
    {
      id: "bridge-chime", kind: "find", route: places[2], name: "桥边风铃", short: "风铃",
      action: "摇风铃", x: 205, z: 84, approach: { x: 210, z: 79 }, labelY: 40,
      color: "#ffc4ac", count: 0, active: false, last: -Infinity,
      message: () => "风铃响了，风纹从桥边掠过去。"
    },
    {
      id: "valley-lamp", kind: "find", route: places[1], name: "山路小灯", short: "山灯",
      action: "点亮小灯", x: 173, z: -51, approach: { x: 160, z: -67 }, labelY: 36,
      color: "#ffe099", count: 0, active: false, lit: false, last: -Infinity,
      message: item => item.lit ? "山路小灯亮了，前面一小段路清楚起来。" : "山路小灯还暗着。"
    },
    {
      id: "night-mailbox", kind: "find", route: places[3], name: "暖灯信箱", short: "信箱",
      action: "打开信箱", x: -173, z: 148, approach: { x: -166, z: 135 }, labelY: 30,
      color: "#d5cbff", count: 0, active: false, lit: false, last: -Infinity,
      message: item => item.lit
        ? "信箱亮起暖灯，里面有一句：慢慢走，今晚也算数。"
        : "信箱的暖灯熄了，爪印路牌还指着回家的方向。"
    }
  ];
  const plaza = { x: 15, z: 116 };
  const player = { x: 15, z: 78 };
  const camera = { x: 0, z: 0, zoom: 1 };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let exploring = false;
  let overview = false;
  let walking = false;
  let gait = 0;
  const vectors = { up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0] };
  const keyMap = {
    ArrowUp: "up", w: "up", ArrowLeft: "left", a: "left",
    ArrowDown: "down", s: "down", ArrowRight: "right", d: "right"
  };
  const keys = new Set();
  const pointers = new Map();
  let angle = -.23;
  let targetAngle = angle;
  let sceneVisible = false;
  let lastPaint = -Infinity;
  let itinerary = [];
  let destination = null;
  let destinationPath = [];
  let nearby = null;
  let animation = 0;
  let lastTime = null;
  let dirty = false;
  let frameSize = { width: 300, height: 300, scale: 1 };
  const polygons = [];
  const details = [];
  const dynamicDetails = [];

  function face(points, color) {
    polygons.push({ points, color });
  }

  function prism(base, bottom, top, palette) {
    face(base.map(([x, z]) => [x, top, z]), palette[0]);
    base.forEach(([x, z], i) => {
      const [a, b] = base[(i + 1) % base.length];
      face([[x, bottom, z], [a, bottom, b], [a, top, b], [x, top, z]], palette[1 + i % (palette.length - 1)]);
    });
  }

  function ring(x, z, rx, rz, count, offset = 0) {
    return Array.from({ length: count }, (_, i) => {
      const phase = offset + i * Math.PI * 2 / count;
      return [x + Math.cos(phase) * rx, z + Math.sin(phase) * rz];
    });
  }

  function pyramid(x, z, bottom, top, rx, rz, colors, sides = 5) {
    const base = ring(x, z, rx, rz, sides, .3);
    base.forEach(([a, b], i) => {
      const [c, d] = base[(i + 1) % base.length];
      details.push({ points: [[a, bottom, b], [c, bottom, d], [x, top, z]], color: colors[i % colors.length], x, z });
    });
  }

  function cuboid(x, z, w, d, y1, y2, colors) {
    const start = polygons.length;
    prism([[x-w, z-d], [x+w, z-d], [x+w, z+d], [x-w, z+d]], y1, y2, colors);
    details.push(...polygons.splice(start).map(part => ({ ...part, x, z })));
  }

  function tree(x, z, size) {
    cuboid(x, z, 3, 3, 0, size * .55, ["#695346", "#483e35", "#594737"]);
    pyramid(x, z, size * .25, size * 1.3, size * .49, size * .49, ["#77a086", "#537f68", "#426c5d"]);
    pyramid(x, z, size * .66, size * 1.61, size * .37, size * .37, ["#8aac8a", "#5e8a72", "#527e6a"]);
  }

  function lamp(x, z, color) {
    cuboid(x, z, 2, 2, 0, 22, ["#b5a888", "#786c56"]);
    cuboid(x, z, 5, 5, 19, 27, [color, color, "#ddac73"]);
  }

  const island = [[-365,-110],[-283,-218],[-65,-248],[166,-247],[317,-205],[385,-92],
    [384,66],[315,186],[182,244],[-38,250],[-282,216],[-374,106],[-393,-8]];
  prism(island, -54, -20, ["#2b4646", "#21373b", "#2b4246", "#344a4c"]);
  prism(island, -19, 0, ["#526e58", "#324d44", "#395b4b", "#416050"]);
  const tops = polygons.filter(part => part.points.length === island.length);
  const sides = polygons.filter(part => part.points.length !== island.length);

  const lake = ring(-255, -75, 91, 53, 15, .17);
  const water = { points: lake.map(([x, z]) => [x, .4, z]), color: "#509191" };
  pyramid(263, -162, 0, 122, 70, 68, ["#809787", "#58766b", "#455e57", "#6e8070"]);
  pyramid(185, -210, 0, 84, 59, 34, ["#8da28d", "#526e62", "#6c8874"]);
  pyramid(302, -110, 0, 82, 52, 43, ["#829487", "#5b7165", "#678579"]);
  const bridge = places[2];
  cuboid(bridge.x + 20, bridge.z + 13, 29, 11, 4, 12, ["#cb9a72", "#92614b", "#ac7557"]);
  for (const dz of [2, 24]) {
    cuboid(bridge.x + 20, bridge.z + dz, 28, 2, 18, 22, ["#e3ba91", "#a97158"]);
    for (const dx of [-3, 22, 43]) cuboid(bridge.x+dx, bridge.z+dz, 2, 2, 9, 22, ["#d3a079", "#a97158"]);
  }
  cuboid(places[0].x - 22, places[0].z + 14, 14, 4, 7, 10, ["#ddc08f", "#8c684e"]);
  const home = places[4];
  cuboid(home.x - 32, home.z + 9, 23, 17, 0, 33, ["#dacab0", "#a99670", "#c6b286"]);
  pyramid(home.x - 32, home.z + 9, 31, 56, 36, 27, ["#dd9a68", "#b37755", "#a76d50", "#c98c65"], 4);
  cuboid(home.x - 27, home.z + 27, 6, 1, 0, 20, ["#e4c692", "#78553e"]);
  for (const [x, z] of [[-256,125],[-155,154],[113,52],[263,-147],[40,157]]) lamp(x, z, "#ffe2a3");

  for (const [x, z, size] of [
    [-321,-92,30],[-308,-121,36],[-295,-158,45],[-212,-173,33],[-157,-179,36],
    [-101,-182,39],[-58,-156,45],[-27,-187,39],[26,-156,36],[47,-201,45],
    [94,-147,33],[115,-186,32],[-354,24,30],[-329,53,43],[-314,86,35],
    [-296,118,38],[-269,161,35],[-191,193,40],[-153,178,36],[-121,205,34],
    [121,203,36],[162,179,41],[204,173,35],[296,107,40],[324,91,34],[333,49,42],
    [345,10,36],[319,-32,37],[-64,62,35],[-30,53,28],[83,71,29],[-115,-12,34]
  ]) tree(x, z, size);

  const terrain = [
    { points: ring(-250, -90, 126, 92, 13, .16).map(([x, z]) => [x, .05, z]), color: "#537e72" },
    { points: ring(222, -147, 118, 91, 13, .16).map(([x, z]) => [x, .05, z]), color: "#687767" },
    { points: ring(-209, 108, 125, 82, 12, .1).map(([x, z]) => [x, .05, z]), color: "#464f67" },
    { points: [[174,.08,16],[346,.08,-36],[365,.08,-5],[320,.08,38],[239,.08,68],[165,.08,39]], color: "#598f8d" }
  ];

  for (const [x, z] of [[-315,-107],[-292,-48],[-270,-28],[-210,-42],[-192,-84]]) {
    for (let i = 0; i < 3; i++) {
      pyramid(x + i*4, z + i*3, 0, 9 + i*3, 2.7, 2.7, ["#b6d39a", "#71966c"], 3);
    }
  }
  for (const [x, z, size] of [[185,-170,15],[232,-199,23],[274,-100,18],[165,-116,9]]) {
    pyramid(x, z, 0, size, size * .86, size * .55, ["#b0b6a3", "#778476", "#929e8a"]);
  }
  for (const [x, z] of [[-173,106],[-202,134],[-246,127],[-125,144]]) lamp(x, z, "#e0cbff");
  cuboid(-275, 123, 11, 9, 0, 22, ["#7a7d9e", "#595e79", "#666b86"]);
  cuboid(-275, 133, 4, 1, 9, 14, ["#fff0c2", "#ead09b"]);
  for (const [x,z] of [[207,14],[277,58],[302,48]]) lamp(x, z, "#ffcda7");

  for (const [x, z, height] of [[-176,-94,15],[-184,-101,18],[-170,-104,13],[-191,-109,16]]) {
    cuboid(x, z, .8, .8, 0, height, ["#7f9a62", "#58764c", "#66855a"]);
    pyramid(x, z, height - 3, height + 2, 1.5, 1.5, ["#9a7a55", "#74593d"], 4);
  }
  for (const [x, z, size] of [[-126,9,6],[-141,-3,8],[-154,-21,5]]) {
    pyramid(x, z, 0, size, size * .9, size * .7, ["#a9b3a2", "#77847a", "#8d998b"]);
  }
  cuboid(205, 84, 1.4, 1.4, 0, 31, ["#8a6a52", "#5d4638", "#74563f"]);
  cuboid(205, 84, 8, 1.2, 29, 32, ["#c99a72", "#8f6249", "#a97555"]);
  for (const [x, z, size] of [[119,151,7],[141,160,5],[187,106,6],[226,64,5]]) {
    pyramid(x, z, 0, size, size, size * .8, ["#b9b29f", "#85806f", "#9d9683"]);
  }
  cuboid(173, -51, 1.3, 1.3, 0, 23, ["#8b7a5c", "#5d513f", "#75664c"]);
  cuboid(178, -51, 5, 1, 13, 19, ["#d9c79a", "#8f7d58", "#b39f73"]);
  for (const [x, z] of [[127,9],[143,-33],[190,-108],[203,-133]]) {
    cuboid(x, z, 1, 1, 0, 10, ["#8b7a5c", "#5d513f"]);
    cuboid(x, z, 2.5, 2.5, 9, 12, ["#c9b98f", "#8f7d58"]);
  }
  cuboid(-173, 148, 1.5, 1.5, 0, 12, ["#6d5a4a", "#493b31", "#5a4839"]);
  cuboid(-184, 151, 1.2, 1.2, 0, 18, ["#6d5a4a", "#493b31"]);
  cuboid(-184, 151, 5, 1, 13, 21, ["#8d86b0", "#5d5878", "#77719a"]);
  for (const [x, z] of [[-132,157],[-146,162],[-203,139]]) {
    cuboid(x, z, 5, 1, 3, 7, ["#8f7a66", "#5f4f42"]);
    cuboid(x - 5, z, 1, 1, 0, 10, ["#6d5a4a", "#493b31"]);
    cuboid(x + 5, z, 1, 1, 0, 10, ["#6d5a4a", "#493b31"]);
  }

  function project([x, y, z]) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const fromX = x - camera.x;
    const fromZ = z - camera.z;
    const horizontal = fromX * cos - fromZ * sin;
    const depth = fromX * sin + fromZ * cos;
    const { width, height, scale } = frameSize;
    return [width * .5 + horizontal * scale * camera.zoom, height * .51 + (depth * .60 - y) * scale * camera.zoom];
  }

  function paintPoly({ points, color }) {
    ctx.beginPath();
    points.forEach((point, i) => {
      const [x, y] = project(point);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function pathFor(place) {
    const [x, z] = place.via;
    return [plaza, { x, z }, place];
  }

  function pathStroke(points, color, weight) {
    ctx.beginPath();
    points.forEach(({ x, z }, i) => {
      const [a, b] = project([x, 1, z]);
      if (i) ctx.lineTo(a, b);
      else ctx.moveTo(a, b);
    });
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = weight * frameSize.scale * camera.zoom;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function line3(points, color, weight) {
    ctx.beginPath();
    points.forEach((point, i) => {
      const [x, y] = project(point);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = weight * frameSize.scale * camera.zoom;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function worldDot(point, radius, color) {
    const [x, y] = project(point);
    ctx.beginPath();
    ctx.arc(x, y, radius * frameSize.scale * camera.zoom, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function paintBox(x, z, w, d, y1, y2, colors) {
    const base = [[x-w, z-d], [x+w, z-d], [x+w, z+d], [x-w, z+d]];
    paintPoly({ points: base.map(([a, b]) => [a, y2, b]), color: colors[0] });
    base.forEach(([a, b], i) => {
      const [c, e] = base[(i + 1) % base.length];
      paintPoly({ points: [[a, y1, b], [c, y1, e], [c, y2, e], [a, y2, b]], color: colors[1 + i % (colors.length - 1)] });
    });
  }

  function glow(point, radius, color) {
    const [x, y] = project(point);
    const size = radius * frameSize.scale * camera.zoom;
    const light = ctx.createRadialGradient(x, y, 0, x, y, size);
    light.addColorStop(0, color);
    light.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    ctx.fillStyle = light;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  }

  function drawLake(item, time) {
    const elapsed = (time - item.last) / 1000;
    const active = item.count > 0 && (reducedMotion.matches || elapsed < 5);
    const side = item.count % 2 ? 1 : -1;
    const swim = reducedMotion.matches ? side * 3 : side * 3 + Math.sin(time / 700) * 1.5;
    const bob = reducedMotion.matches ? 0 : Math.sin(time / 420) * .7;
    const x = item.x + swim;
    const [shadowX, shadowY] = project([x, .5, item.z]);
    const unit = frameSize.scale * camera.zoom;
    ctx.fillStyle = "#173b3b99";
    ctx.beginPath();
    ctx.ellipse(shadowX, shadowY, 6 * unit, 2.4 * unit, 0, 0, Math.PI * 2);
    ctx.fill();
    const [bodyX, bodyY] = project([x, 3 + bob, item.z]);
    ctx.fillStyle = "#f4ecd2";
    ctx.beginPath();
    ctx.ellipse(bodyX, bodyY, 6 * unit, 3.6 * unit, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9cba8";
    ctx.beginPath();
    ctx.ellipse(bodyX - unit, bodyY - unit * .4, 3.3 * unit, 1.7 * unit, -.2, 0, Math.PI * 2);
    ctx.fill();
    const [headX, headY] = project([x + 4, 7 + bob, item.z - 1]);
    ctx.fillStyle = "#f4ecd2";
    ctx.beginPath();
    ctx.arc(headX, headY, 2.7 * unit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e7a95f";
    ctx.beginPath();
    ctx.moveTo(headX + 2 * unit, headY - .5 * unit);
    ctx.lineTo(headX + 5 * unit, headY + .4 * unit);
    ctx.lineTo(headX + 2 * unit, headY + 1.2 * unit);
    ctx.closePath();
    ctx.fill();
    if (!active) return;
    for (let i = 0; i < 3; i++) {
      const wave = reducedMotion.matches ? (i + 1) / 4 : (elapsed * .42 + i / 3) % 1;
      const radius = 4 + 20 * wave;
      const points = ring(item.x - 9, item.z + 4, radius, radius * .58, 22);
      points.push(points[0]);
      ctx.globalAlpha = reducedMotion.matches ? .78 : .7 * (1 - wave);
      pathStroke(points.map(([px, pz]) => ({ x: px, z: pz })), "#e2f6e8", 1.7);
    }
    ctx.globalAlpha = 1;
  }

  function drawChime(item, time) {
    const elapsed = (time - item.last) / 1000;
    const active = item.count > 0 && (reducedMotion.matches || elapsed < 5);
    const amplitude = active ? (reducedMotion.matches ? 3 : Math.max(.8, 5 * Math.exp(-elapsed * .55))) : .35;
    const sway = reducedMotion.matches
      ? (item.count % 2 ? amplitude : -amplitude)
      : Math.sin(time * .018) * amplitude;
    const color = item.active ? "#ffe2a3" : "#b9c2b4";
    for (const [offset, length] of [[-5, 11], [0, 14], [5, 10]]) {
      const top = [item.x + offset, 29, item.z];
      const end = [item.x + offset + sway, 29 - length, item.z];
      line3([top, end], "#efe6cf", .8);
      worldDot(end, 1.7, color);
      if (active) {
        line3([[end[0] - 3, end[1] + 2, end[2]], [end[0] - 5, end[1], end[2]]], "#fff7dc", .7);
        line3([[end[0] + 3, end[1] + 2, end[2]], [end[0] + 5, end[1], end[2]]], "#fff7dc", .7);
      }
    }
    if (!active) return;
    for (let i = 0; i < 3; i++) {
      const travel = reducedMotion.matches ? .5 : (elapsed * .35 + i / 3) % 1;
      const start = item.x - 24 + travel * 48;
      ctx.globalAlpha = reducedMotion.matches ? .8 : .8 * (1 - travel);
      line3([[start, 19 + i * 5, item.z - 6], [start + 8, 22 + i * 5, item.z - 5], [start + 16, 19 + i * 5, item.z - 6]], "#fff1d0", 1.2);
    }
    ctx.globalAlpha = 1;
  }

  function drawValleyLamp(item, time) {
    const elapsed = (time - item.last) / 1000;
    const pulse = item.lit && !reducedMotion.matches && elapsed < 4 ? Math.sin(elapsed * 7) * 2 : 0;
    paintBox(item.x, item.z, 3, 3, 22, 29, item.lit
      ? ["#fff0b8", "#f1cd85", "#ffe2a3"]
      : ["#59645f", "#3f4945", "#4b5651"]);
    if (item.lit) glow([item.x, 26, item.z], 24 + pulse, "rgba(255, 232, 170, .5)");
  }

  function drawMailbox(item) {
    paintBox(item.x, item.z, 5, 3, 11, 19, item.lit
      ? ["#ffe6a8", "#d9a85f", "#f1cd85"]
      : ["#6f7390", "#4d5169", "#5d6180"]);
    line3([[item.x + 5, 15, item.z], [item.x + 5, item.lit ? 22 : 17, item.z]], item.lit ? "#fff1bd" : "#c9cde0", 1.2);
    if (item.lit) glow([item.x, 16, item.z], 22, "rgba(255, 221, 150, .48)");
  }

  function drawPawSign() {
    worldDot([-184, 15.5, 152.2], 1.5, "#f3e6c4");
    for (const [x, y] of [[-186.4, 18.5], [-184, 19.6], [-181.6, 18.5]]) worldDot([x, y, 152.2], .9, "#f3e6c4");
  }

  dynamicDetails.push(
    { x: discoveries[0].x, z: discoveries[0].z, paint: time => drawLake(discoveries[0], time) },
    { x: discoveries[1].x, z: discoveries[1].z, paint: time => drawChime(discoveries[1], time) },
    { x: discoveries[2].x, z: discoveries[2].z, paint: time => drawValleyLamp(discoveries[2], time) },
    { x: discoveries[3].x, z: discoveries[3].z, paint: () => drawMailbox(discoveries[3]) },
    { x: -184, z: 151, paint: drawPawSign }
  );

  function depth({ x, z }) {
    return x * Math.sin(angle) + z * Math.cos(angle);
  }

  function render(time = performance.now(), repositionLabels = true) {
    const { width, height } = frameSize;
    const air = ctx.createLinearGradient(0, 0, 0, height);
    air.addColorStop(0, "#132f30");
    air.addColorStop(.64, "#28514f");
    air.addColorStop(1, "#183a3e");
    ctx.fillStyle = air;
    ctx.fillRect(0, 0, width, height);
    paintPoly({ points: island.map(([x,z]) => [x * 1.04,-66,z * 1.05]), color: "#142d31ad" });
    paintPoly(tops[0]);
    sides.forEach(paintPoly);
    paintPoly(tops[1]);
    for (const patch of terrain) paintPoly(patch);
    paintPoly(water);
    const seconds = reducedMotion.matches ? 0 : time / 1000;
    for (const [index, [x, z]] of [[-276,-99],[-237,-82],[-265,-62]].entries()) {
      const wave = (seconds * .34 + index / 3) % 1;
      const radius = 5 + 14 * wave;
      ctx.globalAlpha = .52 * (1 - wave);
      pathStroke([...ring(x, z, radius, radius * .58, 22), [x + radius, z]]
        .map(([px, pz]) => ({ x: px, z: pz })), "#d0f1dc", 1.5);
    }
    ctx.globalAlpha = 1;
    for (const [x,z] of [[-279,-79],[-247,-55],[-221,-86],[-264,-112],[193,17],[318,2]]) {
      pathStroke([{x,z}, {x:x+14,z:z-5}, {x:x+23,z:z-5}], "#b7e8e389", 1.6);
    }
    for (const [i, [x,z]] of [[-251,123],[-198,127],[-155,157],[-121,152]].entries()) {
      const [a,b] = project([x, 1, z]);
      const glow = ctx.createRadialGradient(a,b,0,a,b,19*frameSize.scale*camera.zoom);
      glow.addColorStop(0, `rgba(255, 232, 182, ${.38 + .09 * Math.sin(seconds * 1.7 + i)})`);
      glow.addColorStop(1,"#ffe8b600");
      ctx.fillStyle = glow;
      ctx.fillRect(a-35,b-35,70,70);
    }
    for (const place of places) {
      if (!place.via) continue;
      const path = pathFor(place);
      pathStroke(path, "#364b3e", 22);
      pathStroke(path, place.color, 10);
      if (destination && place === (destination.route ?? destination)) {
        const unit = frameSize.scale * camera.zoom;
        ctx.setLineDash([5 * unit, 14 * unit]);
        ctx.lineDashOffset = reducedMotion.matches ? 0 : -seconds * 31 * unit;
        pathStroke(destinationPath.length ? destinationPath : path, "#fffbea", 2.5);
        ctx.setLineDash([]);
      }
    }
    const mark = project([player.x, 1, player.z]);
    const size = Math.max(7, 13 * frameSize.scale * camera.zoom);
    function drawWalker() {
      const [x, y] = mark;
      ctx.fillStyle = "#244236";
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * .42, 0, 0, 7);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#fff1bd";
      ctx.stroke();
      const bounce = walking && !reducedMotion.matches ? Math.abs(Math.sin(gait)) * size * .24 : 0;
      const stride = walking && !reducedMotion.matches ? Math.sin(gait) * size * .4 : 0;
      ctx.lineCap = "round";
      ctx.lineWidth = size * .25;
      ctx.strokeStyle = "#f6daa6";
      for (const direction of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + direction * size * .2, y - size * .63 - bounce);
        ctx.lineTo(x + direction * size * .29, y - size * .13 + direction * stride);
        ctx.stroke();
      }
      ctx.fillStyle = "#db8058";
      ctx.beginPath();
      ctx.ellipse(x, y - size * .77 - bounce, size * .61, size * .59, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = "#ffe4a9";
      ctx.beginPath();
      ctx.arc(x, y - size * 1.49 - bounce, size * .57, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = "#f6c671";
      ctx.beginPath();
      ctx.ellipse(x, y - size * 1.77 - bounce, size*.67, size*.25, 0, 0, Math.PI*2);
      ctx.fill();
    }
    const walkerDepth = depth(player);
    let painted = false;
    for (const part of [...details, ...dynamicDetails].sort((a, b) => depth(a) - depth(b))) {
      if (!painted && depth(part) > walkerDepth) {
        drawWalker();
        painted = true;
      }
      if (part.paint) part.paint(time);
      else paintPoly(part);
    }
    if (!painted) drawWalker();
    if (!repositionLabels) return;
    const placed = [];
    for (const place of places) {
      const [x, y] = project([place.x, 18, place.z]);
      place.button.hidden = exploring && !overview && (x < -8 || x > width + 8 || y < 40 || y > height-20);
      if (place.button.hidden) continue;
      const half = place.button.offsetWidth / 2 + 3;
      const labelHeight = place.button.offsetHeight + 4;
      const pinX = Math.min(width - half, Math.max(half, x));
      const targetY = Math.min(height - 12, Math.max(labelHeight + 4, y - 4));
      const offsets = [0, -1, 1, -2, 2, -3, 3, -4, 4];
      const pinY = offsets.map(offset => targetY + offset * labelHeight).find(candidate =>
        candidate >= labelHeight + 4 && candidate <= height - 12 && placed.every(box =>
          Math.abs(box.x - pinX) >= box.half + half ||
          candidate <= box.y - box.height || candidate - labelHeight >= box.y
        )
      ) ?? targetY;
      placed.push({ x: pinX, y: pinY, half, height: labelHeight });
      place.button.style.setProperty("--pin-x", pinX + "px");
      place.button.style.setProperty("--pin-y", pinY + "px");
    }
    for (const item of discoveries) {
      const [x, y] = project([item.x, item.labelY, item.z]);
      const outside = exploring && !overview && (x < -8 || x > width + 8 || y < 40 || y > height - 20);
      if (item.button.offsetWidth) {
        item.half = item.button.offsetWidth / 2 + 3;
        item.labelHeight = item.button.offsetHeight + 4;
      }
      const half = item.half ?? 29;
      const labelHeight = item.labelHeight ?? 48;
      const targetY = Math.min(height - 12, Math.max(labelHeight + 4, y - 4));
      const offsets = [0, -1, 1, -2, 2, -3, 3, -4, 4];
      const slot = offsets.flatMap(yOffset => [0, -1, 1, -2, 2, -3, 3].map(xOffset => ({
        x: Math.min(width - half, Math.max(half, x + xOffset * (half * 2 + 6))),
        y: targetY + yOffset * labelHeight
      }))).find(candidate =>
        candidate.y >= labelHeight + 4 && candidate.y <= height - 12 && placed.every(box =>
          Math.abs(box.x - candidate.x) >= box.half + half + 10 ||
          candidate.y <= box.y - box.height || candidate.y - labelHeight >= box.y
        )
      );
      item.button.hidden = outside || !slot;
      if (!slot) continue;
      const pinX = slot.x;
      const pinY = slot.y;
      placed.push({ x: pinX, y: pinY, half, height: labelHeight });
      item.button.style.setProperty("--find-x", pinX + "px");
      item.button.style.setProperty("--find-y", pinY + "px");
    }
    if (!enter.hidden) {
      const [x, y] = overview && nearby ? project([nearby.x, 26, nearby.z]) : mark;
      enter.style.setProperty("--interact-x", Math.max(76, Math.min(width - 76, x)) + "px");
      enter.style.setProperty("--interact-y", Math.max(70, Math.min(height - 105, y + 67)) + "px");
    }
  }

  function resize() {
    const { width, height } = view.getBoundingClientRect();
    const pixelRatio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    frameSize = { width, height, scale: Math.min(width / 840, height / 485) };
    render();
  }

  function updateNearby() {
    const place = places.find(p => Math.hypot(p.x - player.x, p.z - player.z) < 42) ?? null;
    const item = place ? null : discoveries.find(p => Math.hypot(p.x - player.x, p.z - player.z) < 32) ?? null;
    const target = place ?? item;
    const message = destination ? "正在前往 " + destination.name
      : place ? "已到达 " + place.name
      : item ? "发现 " + item.name : "";
    if (target === nearby && status.textContent === message) return;
    nearby = target;
    enter.hidden = !target || !!destination;
    if (place && !destination) enter.textContent = place.id === "home" ? "去陪伴小屋" : "进入" + place.name;
    if (item && !destination) enter.textContent = item.action;
    status.textContent = message;
  }

  function visit(place) {
    if (!place) return;
    if (place.kind === "find") {
      activate(place);
      return;
    }
    if (place.id === "home") {
      (replyChoices.firstElementChild ?? partnerButtons[0]).focus();
      return;
    }
    if (place.id === "valley") showPanel("map", place.button);
    else openShortTrail(place.id, place.button);
  }

  function stateLabel(item) {
    if (item.id === "valley-lamp") return item.lit ? "已点亮" : "未点亮";
    if (item.id === "night-mailbox") return item.lit ? "暖灯已亮" : "暖灯未亮";
    return item.active ? "已互动" : "未互动";
  }

  function activate(item) {
    item.count += 1;
    item.last = performance.now();
    if (item.id === "valley-lamp") item.lit = true;
    if (item.id === "night-mailbox") item.lit = !item.lit;
    item.active = item.id === "night-mailbox" ? item.lit : true;
    item.button.setAttribute("aria-pressed", String(item.active));
    item.button.setAttribute("aria-label", item.name + "，" + stateLabel(item) + "，点击沿路前往，靠近后按 Enter 互动");
    feedback.textContent = item.message(item);
    if (window.recordWalkDiscovery?.(item.id)) feedback.textContent += " 已记入散步手记。";
    render(item.last, false);
    requestFrame();
  }

  function routeFromPlayer(points) {
    let nearest = { distance: Infinity, x: points[0].x, z: points[0].z, index: 0 };
    points.slice(1).forEach((end, index) => {
      const start = points[index];
      const dx = end.x - start.x;
      const dz = end.z - start.z;
      const amount = Math.max(0, Math.min(1, ((player.x - start.x) * dx + (player.z - start.z) * dz) / (dx * dx + dz * dz)));
      const x = start.x + dx * amount;
      const z = start.z + dz * amount;
      const distance = Math.hypot(player.x - x, player.z - z);
      if (distance < nearest.distance) nearest = { distance, x, z, index };
    });
    return [{ x: nearest.x, z: nearest.z }, ...points.slice(nearest.index + 1)];
  }

  for (const place of places) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `atlas-pin atlas-pin-${place.id}`;
    button.dataset.place = place.id;
    const emblem = document.createElement("i");
    emblem.className = "atlas-pin-emblem";
    emblem.setAttribute("aria-hidden", "true");
    const name = document.createElement("strong");
    name.textContent = place.name;
    const mood = document.createElement("span");
    mood.textContent = place.mood;
    const copy = document.createElement("span");
    copy.className = "atlas-pin-copy";
    copy.append(name, mood);
    button.append(emblem, copy);
    button.title = place.mood;
    button.setAttribute("aria-label", place.name + "，" + place.mood);
    button.style.setProperty("--marker", place.color);
    place.button = button;
    labels.append(button);
    button.addEventListener("click", () => {
      if (nearby === place) { view.focus({ preventScroll: true }); return; }
      exploring = true;
      overview = false;
      overviewButton.setAttribute("aria-pressed", "false");
      destination = place;
      destinationPath = pathFor(place);
      itinerary = place.via ? pathFor(place) : [plaza, place];
      view.focus({ preventScroll: true });
      updateNearby();
      requestFrame();
    });
  }

  for (const item of discoveries) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "atlas-find";
    button.dataset.find = item.id;
    button.textContent = item.short;
    button.title = item.name;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", item.name + "，" + stateLabel(item) + "，点击沿路前往，靠近后按 Enter 互动");
    button.style.setProperty("--find-color", item.color);
    item.button = button;
    labels.append(button);
    button.addEventListener("click", () => {
      view.focus({ preventScroll: true });
      if (nearby === item) return;
      exploring = true;
      overview = false;
      overviewButton.setAttribute("aria-pressed", "false");
      destination = item;
      destinationPath = [plaza, pathFor(item.route)[1], item.approach];
      itinerary = routeFromPlayer(destinationPath);
      feedback.textContent = "";
      updateNearby();
      requestFrame();
    });
  }

  function step(time) {
    animation = 0;
    const active = keys.size || pointers.size || itinerary.length;
    const ambient = sceneVisible && !overlay.open && !document.hidden && !reducedMotion.matches;
    const cameraTurning = Math.abs(targetAngle - angle) > .001;
    const dt = Math.min(time - (lastTime ?? time - 16), 35) / 1000;
    lastTime = time;
    let x = 0, z = 0;
    for (const input of new Set([...keys, ...pointers.values()])) {
      const [a, b] = vectors[input];
      x += a;
      z += b;
    }
    walking = !!(x || z || itinerary.length);
    if (walking) {
      exploring = true;
      overview = false;
      overviewButton.setAttribute("aria-pressed", "false");
      gait += dt * 12;
    }
    if (x || z) {
      itinerary = [];
      destination = null;
      destinationPath = [];
      const length = Math.hypot(x, z);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const px = player.x + (x * cos + z * sin) * dt * 210 / length;
      const pz = player.z + (-x * sin + z * cos) * dt * 210 / length;
      if ((px / 337) ** 2 + (pz / 215) ** 2 < 1) {
        player.x = px;
        player.z = pz;
      }
    } else if (itinerary.length) {
      const target = itinerary[0];
      const dx = target.x - player.x;
      const dz = target.z - player.z;
      const length = Math.hypot(dx, dz);
      const speed = dt * (reducedMotion.matches ? 1400 : 380);
      if (length <= speed) {
        Object.assign(player, { x: target.x, z: target.z });
        itinerary.shift();
        if (!itinerary.length) {
          destination = null;
          destinationPath = [];
          walking = false;
        }
      } else {
        player.x += dx * speed / length;
        player.z += dz * speed / length;
      }
    }
    updateNearby();
    const follow = exploring && !overview;
    const zoom = follow ? (frameSize.width < 550 ? 1.65 : 1.38) : 1;
    const targetX = follow ? player.x : 0;
    const targetZ = follow ? player.z : 0;
    const easing = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 5.8);
    camera.x += (targetX - camera.x) * easing;
    camera.z += (targetZ - camera.z) * easing;
    camera.zoom += (zoom - camera.zoom) * easing;
    angle += (targetAngle - angle) * (reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 10));
    if (Math.abs(targetAngle - angle) <= .001) angle = targetAngle;
    const settling = Math.hypot(camera.x - targetX, camera.z - targetZ) > .5 || Math.abs(camera.zoom - zoom) > .005;
    const changing = active || settling || cameraTurning || dirty;
    if (changing || (ambient && time - lastPaint >= 42)) {
      render(time, true);
      dirty = false;
      lastPaint = time;
    }
    if (changing || ambient) requestFrame();
    else lastTime = null;
  }

  function scheduleFrame() {
    if (!animation) animation = requestAnimationFrame(step);
  }

  function requestFrame() {
    dirty = true;
    scheduleFrame();
  }

  overviewButton.addEventListener("click", () => {
    if (destination) {
      destination = null;
      itinerary = [];
      destinationPath = [];
    }
    exploring = true;
    overview = !overview;
    overviewButton.setAttribute("aria-pressed", String(overview));
    updateNearby();
    requestFrame();
  });
  canvas.addEventListener("click", () => view.focus({ preventScroll: true }));
  enter.addEventListener("click", () => visit(nearby));
  view.addEventListener("keydown", event => {
    if (overlay.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter" && event.target === view) {
      event.preventDefault();
      if (!destination) visit(nearby);
      return;
    }
    const direction = keyMap[event.key.toLowerCase()] ?? keyMap[event.key];
    if (!direction) return;
    event.preventDefault();
    keys.add(direction);
    requestFrame();
  });
  window.addEventListener("keyup", event => keys.delete(keyMap[event.key.toLowerCase()] ?? keyMap[event.key]));
  view.addEventListener("focusout", event => {
    if (!view.contains(event.relatedTarget)) keys.clear();
  });
  window.addEventListener("blur", () => {
    pointers.clear();
    keys.clear();
  });
  for (const button of view.querySelectorAll("[data-atlas-move]")) {
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, button.dataset.atlasMove);
      requestFrame();
    });
    for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(eventName, event => pointers.delete(event.pointerId));
    }
    button.addEventListener("click", event => {
      if (event.detail !== 0) return;
      const direction = button.dataset.atlasMove;
      keys.add(direction);
      requestFrame();
      setTimeout(() => keys.delete(direction), 120);
    });
  }
  for (const button of view.querySelectorAll("[data-camera]")) {
    button.addEventListener("click", () => {
      targetAngle += .33 * Number(button.dataset.camera);
      requestFrame();
    });
  }

  new IntersectionObserver(([entry]) => {
    sceneVisible = entry.isIntersecting;
    if (sceneVisible) requestFrame();
  }).observe(view);
  document.addEventListener("visibilitychange", requestFrame);
  overlay.addEventListener("close", requestFrame);
  reducedMotion.addEventListener("change", () => {
    render();
    requestFrame();
  });
  new ResizeObserver(resize).observe(view);
  resize();
  updateNearby();
})();
