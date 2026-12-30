"use strict";

// Shared scene coordinates keep the illustrated path aligned with the HTML lamps.
const valleyView = { width: 800, height: 450 };
const valleyWorld = { width: 1680, height: 940 };

function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPortrait(canvas, character) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const moss = character === "moss";
  ctx.clearRect(0, 0, 280, 220);
  oval(ctx, 141, 199, 91, 11, "#294b3926");

  for (const [x, y, radius] of [[53, 88, 7], [224, 62, 9], [235, 125, 5], [84, 42, 4]]) {
    ctx.fillStyle = moss ? "#fffef0" : "#a26637";
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + 2, y - 2, x + radius, y);
    ctx.quadraticCurveTo(x + 2, y + 2, x, y + radius);
    ctx.quadraticCurveTo(x - 2, y + 2, x - radius, y);
    ctx.quadraticCurveTo(x - 2, y - 2, x, y - radius);
    ctx.fill();
  }

  const body = ctx.createLinearGradient(85, 82, 193, 198);
  body.addColorStop(0, moss ? "#bce1a0" : "#ffe8a5");
  body.addColorStop(1, moss ? "#609965" : "#e59b44");
  oval(ctx, 100, 184, 25, 14, moss ? "#527e57" : "#a86337");
  oval(ctx, 180, 184, 25, 14, moss ? "#527e57" : "#a86337");

  if (moss) {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(67, 151);
    ctx.bezierCurveTo(65, 103, 95, 77, 139, 74);
    ctx.bezierCurveTo(193, 67, 216, 104, 213, 151);
    ctx.bezierCurveTo(209, 199, 77, 202, 67, 151);
    ctx.fill();
    ctx.fillStyle = "#53844f";
    ctx.beginPath();
    ctx.moveTo(140, 78);
    ctx.bezierCurveTo(111, 77, 100, 54, 105, 43);
    ctx.bezierCurveTo(129, 46, 139, 55, 141, 70);
    ctx.bezierCurveTo(148, 51, 163, 43, 181, 45);
    ctx.bezierCurveTo(182, 64, 163, 78, 140, 80);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#975638";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(140, 70, 24, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(75, 70, 130, 120, 41);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = "#b47742";
    ctx.beginPath();
    ctx.moveTo(92, 90);
    ctx.quadraticCurveTo(140, 77, 188, 90);
    ctx.stroke();
  }

  oval(ctx, 116, 130, 4.5, 6, "#243c33");
  oval(ctx, 163, 130, 4.5, 6, "#243c33");
  oval(ctx, 102, 145, 9, 4.5, "#e48d7580");
  oval(ctx, 178, 145, 9, 4.5, "#e48d7580");
  ctx.strokeStyle = "#344a35";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(133, 142);
  ctx.quadraticCurveTo(140, 150, 147, 142);
  ctx.stroke();
}

const previousTrail = [
  [66, 409],
  [168, 354, 90, 402, 131, 396],
  [408, 264, 238, 273, 319, 301],
  [632, 183, 493, 220, 572, 246],
  [731, 118, 666, 150, 689, 117]
];

const trail = [
  [158, 807],
  [465, 627, 271, 839, 278, 621],
  [843, 569, 638, 629, 687, 790],
  [1211, 279, 1044, 285, 1004, 143],
  [1540, 160, 1390, 388, 1450, 193]
];

function buildValleyRoute(trail) {
  const points = [{ x: trail[0][0], y: trail[0][1], distance: 0 }];
  const stops = [];
  for (let segment = 1; segment < trail.length; segment += 1) {
    const [startX, startY] = trail[segment - 1];
    const [endX, endY, ax, ay, bx, by] = trail[segment];
    for (let sample = 1; sample <= 36; sample += 1) {
      const t = sample / 36;
      const inverse = 1 - t;
      const x = inverse ** 3 * startX + 3 * inverse ** 2 * t * ax + 3 * inverse * t ** 2 * bx + t ** 3 * endX;
      const y = inverse ** 3 * startY + 3 * inverse ** 2 * t * ay + 3 * inverse * t ** 2 * by + t ** 3 * endY;
      const last = points.at(-1);
      points.push({ x, y, distance: last.distance + Math.hypot(x - last.x, y - last.y) });
    }
    stops.push(points.at(-1).distance);
  }
  return { points, lampStops: stops.slice(0, -1), exit: points.at(-1) };
}

// The trail and the player's feet use the very same curves.
const valleyRoute = buildValleyRoute(trail);
const previousValleyRoute = buildValleyRoute(previousTrail);
const lampPositions = trail.slice(1, -1).map(([x, y]) => ({ x, y: y - 18 }));

function valleyPointAt(distance) {
  const { points, exit } = valleyRoute;
  if (distance <= 0) return points[0];
  if (distance >= exit.distance) return exit;
  const index = points.findIndex(point => point.distance >= distance);
  const from = points[index - 1];
  const to = points[index];
  const part = (distance - from.distance) / (to.distance - from.distance);
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
}

function paintTrail(ctx, start, end, color, width, dash = []) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(...trail[start].slice(0, 2));
  for (const [x, y, ax, ay, bx, by] of trail.slice(start + 1, end + 1)) {
    ctx.bezierCurveTo(ax, ay, bx, by, x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

const fogPatches = [
  [342, 721, 285, 202, -.42],
  [689, 656, 303, 185, .18],
  [1069, 379, 300, 190, -.76]
];

function paintFog(ctx, density, patch) {
  if (!density) return;
  const [x, y, width, height, tilt] = patch;
  ctx.save();
  ctx.globalAlpha = density;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(width, height);
  const mist = ctx.createRadialGradient(0, 0, .05, 0, 0, 1);
  mist.addColorStop(0, "#d8e5d4da");
  mist.addColorStop(.52, "#c2d7c19e");
  mist.addColorStop(1, "#b2cebc00");
  oval(ctx, 0, 0, 1, 1, mist);
  ctx.restore();
}

function drawTrailScene(canvas, route, stop) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.save();
  ctx.scale(canvas.width / 720, canvas.height / 288);

  function fill(color, points) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(color, width, points) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  function box(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }
  function circle(x, y, radius, color) {
    oval(ctx, x, y, radius, radius, color);
  }
  function glow(x, y, color, size) {
    const gradient = ctx.createRadialGradient(x, y, 1, x, y, size);
    gradient.addColorStop(0, color + "b2");
    gradient.addColorStop(1, color + "00");
    oval(ctx, x, y, size, size, gradient);
  }
  function sky(top, bottom) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 288);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 720, 288);
  }
  function windows(x, y, columns, rows, width, height, gapX, gapY, colorAt) {
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        box(x + column * gapX, y + row * gapY, width, height, colorAt(column, row));
      }
    }
  }
  function lampPost(x, y, height, scale = 1, lit = "#ffe2a6") {
    line("#1c2433", 5 * scale, [[x, y], [x, y - height], [x + 13 * scale, y - height - 5 * scale]]);
    fill("#3b3a46", [[x + 4 * scale, y - height - 3 * scale], [x + 13 * scale, y - height - 11 * scale], [x + 23 * scale, y - height - 3 * scale]]);
    glow(x + 13 * scale, y - height + 5 * scale, lit, height * .62);
    fill("#fff1c4", [[x + 7 * scale, y - height - 2 * scale], [x + 20 * scale, y - height - 2 * scale], [x + 17 * scale, y - height + 10 * scale], [x + 10 * scale, y - height + 10 * scale]]);
  }
  function bicycle(x, y, scale, color, facing = 1) {
    const wheel = 17 * scale;
    const rearX = x - 24 * scale * facing;
    const frontX = x + 25 * scale * facing;
    ctx.strokeStyle = "#151b25";
    ctx.lineWidth = 2.4 * scale;
    for (const wheelX of [rearX, frontX]) {
      ctx.beginPath();
      ctx.arc(wheelX, y, wheel, 0, Math.PI * 2);
      ctx.stroke();
      line("#8d96a3", .7 * scale, [[wheelX - wheel, y], [wheelX + wheel, y]]);
      line("#8d96a3", .7 * scale, [[wheelX, y - wheel], [wheelX, y + wheel]]);
    }
    line(color, 3 * scale, [[rearX, y], [x - 5 * scale * facing, y - 25 * scale], [x + 13 * scale * facing, y - 25 * scale], [frontX, y]]);
    line(color, 3 * scale, [[x - 5 * scale * facing, y - 25 * scale], [x + 3 * scale * facing, y], [rearX, y]]);
    line(color, 3 * scale, [[x + 13 * scale * facing, y - 25 * scale], [x + 3 * scale * facing, y]]);
    line("#20242d", 3 * scale, [[x - 11 * scale * facing, y - 31 * scale], [x + 1 * scale * facing, y - 31 * scale]]);
    line("#20242d", 2.4 * scale, [[x + 13 * scale * facing, y - 25 * scale], [x + 17 * scale * facing, y - 37 * scale], [x + 26 * scale * facing, y - 39 * scale]]);
  }
  function broadleaf(x, y, size, dark, light) {
    fill("#3b2f2d", [[x - 4, y], [x + 5, y], [x + 2, y - size * .55], [x - 2, y - size * .55]]);
    circle(x - size * .28, y - size * .67, size * .3, dark);
    circle(x + size * .24, y - size * .72, size * .33, dark);
    circle(x, y - size * .95, size * .36, light);
    circle(x + size * .12, y - size * .58, size * .27, light);
  }
  function bench(x, y, scale, wood = "#b9855d") {
    line("#263536", 4 * scale, [[x, y], [x, y - 22 * scale], [x + 62 * scale, y - 22 * scale], [x + 62 * scale, y]]);
    line(wood, 7 * scale, [[x - 4 * scale, y - 24 * scale], [x + 66 * scale, y - 24 * scale]]);
    line("#8c6248", 5 * scale, [[x - 3 * scale, y - 12 * scale], [x + 65 * scale, y - 12 * scale]]);
  }
  function reeds(x, y, size, color = "#b9aa78") {
    for (const direction of [-1, -.4, .25, .8]) {
      line(color, 2, [[x, y], [x + direction * size * .35, y - size * .53], [x + direction * size * .62, y - size]]);
    }
  }
  function duck(x, y, scale, facing = 1) {
    oval(ctx, x, y, 13 * scale, 7 * scale, "#f4efe2");
    circle(x + 10 * scale * facing, y - 8 * scale, 5 * scale, "#f4efe2");
    fill("#e7a94b", [[x + 13 * scale * facing, y - 9 * scale], [x + 21 * scale * facing, y - 7 * scale], [x + 13 * scale * facing, y - 5 * scale]]);
    circle(x + 11 * scale * facing, y - 9 * scale, scale, "#1c2026");
    line("#7f8a8c", 1.2 * scale, [[x - 12 * scale * facing, y + 9 * scale], [x + 15 * scale * facing, y + 9 * scale]]);
  }
  function person(x, y, scale, coat, facing = 1) {
    circle(x, y - 44 * scale, 6 * scale, "#e9c7a4");
    fill(coat, [[x - 8 * scale, y - 36 * scale], [x + 8 * scale, y - 36 * scale], [x + 10 * scale, y - 10 * scale], [x - 10 * scale, y - 10 * scale]]);
    line("#252a35", 4 * scale, [[x - 4 * scale, y - 10 * scale], [x - 7 * scale * facing, y]]);
    line("#252a35", 4 * scale, [[x + 4 * scale, y - 10 * scale], [x + 7 * scale * facing, y]]);
  }

  if (route === "night" && stop === 0) {
    sky("#18224c", "#59608f");
    circle(612, 48, 21, "#f5e9c2");
    circle(620, 43, 19, "#2b3560");
    for (const [x, y] of [[70, 31], [133, 58], [214, 27], [312, 49], [401, 22], [476, 61], [548, 29]]) circle(x, y, 1.2, "#dbe6f6");
    fill("#3f4868", [[0, 108], [255, 88], [286, 101], [286, 204], [0, 224]]);
    fill("#2a3350", [[255, 88], [286, 101], [286, 204], [255, 201]]);
    fill("#4a5270", [[430, 76], [720, 96], [720, 215], [430, 198]]);
    fill("#30385a", [[430, 76], [455, 69], [720, 84], [720, 96]]);
    windows(26, 119, 8, 3, 17, 17, 27, 27, (column, row) => (column * 3 + row) % 4 ? "#f0c98d" : "#6d789b");
    windows(462, 101, 8, 3, 18, 16, 30, 27, (column, row) => (column + row * 2) % 3 ? "#e9bd82" : "#69759a");
    box(121, 169, 43, 38, "#20283f");
    box(127, 175, 31, 32, "#f3c98c");
    line("#20283f", 3, [[143, 175], [143, 207]]);
    box(535, 160, 47, 42, "#222a42");
    box(542, 167, 33, 35, "#e8b877");
    line("#222a42", 3, [[559, 167], [559, 202]]);
    line("#d9d2c4", 1.5, [[36, 103], [258, 84], [438, 73], [716, 93]]);
    fill("#2d3554", [[0, 205], [192, 194], [392, 200], [720, 188], [720, 288], [0, 288]]);
    fill("#77788f", [[236, 288], [282, 236], [329, 207], [404, 203], [470, 211], [503, 288]]);
    fill("#b9b3b0", [[280, 288], [316, 236], [346, 211], [396, 208], [430, 214], [451, 288]]);
    for (const y of [226, 244, 265]) line("#8c8a96", 1.5, [[320 - (y - 226) * .7, y], [428 + (y - 226) * .7, y]]);
    glow(142, 190, "#ffcf8a", 70);
    glow(558, 184, "#ffcf8a", 60);
    line("#20263a", 4, [[70, 250], [238, 238]]);
    line("#20263a", 4, [[82, 250], [82, 270]]);
    line("#20263a", 4, [[226, 240], [226, 262]]);
    bicycle(338, 252, 1.42, "#d56b4f");
    box(302, 214, 18, 12, "#5f6f8e");
    line("#20242d", 2, [[311, 214], [311, 203], [322, 203]]);
    person(402, 246, .8, "#e8d9b0", -1);
    lampPost(504, 262, 70, .8);
    broadleaf(650, 277, 84, "#1f2a45", "#2f3d5e");
  } else if (route === "night" && stop === 1) {
    sky("#0f1834", "#2c3a63");
    fill("#1b2748", [[0, 126], [118, 110], [226, 130], [349, 104], [500, 124], [720, 98], [720, 288], [0, 288]]);
    fill("#26345a", [[0, 174], [162, 151], [318, 181], [487, 150], [720, 176], [720, 288], [0, 288]]);
    fill("#4a4d68", [[0, 199], [248, 188], [520, 201], [720, 190], [720, 288], [0, 288]]);
    fill("#252c45", [[0, 218], [188, 207], [392, 214], [720, 203], [720, 288], [0, 288]]);
    fill("#77708a", [[404, 288], [470, 229], [548, 201], [617, 194], [649, 201], [582, 222], [526, 250], [500, 288]]);
    windows(42, 132, 5, 2, 13, 11, 23, 21, (column, row) => (column + row) % 3 ? "#e9bf82" : "#4c5a80");
    box(0, 171, 244, 12, "#171d31");
    box(0, 183, 244, 35, "#3a3d58");
    fill("#141a2b", [[336, 288], [328, 86], [350, 76], [362, 82], [357, 288]]);
    line("#4d5872", 3, [[334, 275], [331, 92]]);
    fill("#1a1f30", [[344, 72], [398, 56], [424, 78], [350, 86]]);
    fill("#fff0bf", [[356, 78], [412, 70], [418, 91], [361, 98]]);
    glow(387, 84, "#ffd995", 150);
    fill("#ffd98f30", [[366, 102], [409, 98], [594, 288], [170, 288]]);
    fill("#ffd98f1f", [[342, 108], [432, 100], [720, 242], [720, 288], [86, 288]]);
    line("#1a2238", 15, [[0, 35], [116, 54], [214, 44], [289, 70]]);
    line("#1a2238", 9, [[116, 54], [151, 91], [196, 101]]);
    line("#1a2238", 8, [[214, 44], [247, 22]]);
    for (const [x, y, size] of [[38, 43, 30], [86, 62, 25], [151, 91, 23], [190, 98, 19], [246, 23, 24]]) circle(x, y, size, "#172038");
    for (const [x, y, size] of [[42, 48, 13], [91, 66, 10], [154, 94, 9]]) circle(x, y, size, "#2a3552");
    line("#161b2c", 4, [[112, 198], [202, 176]]);
    line("#161b2c", 3, [[145, 191], [166, 221]]);
    line("#161b2c", 3, [[177, 182], [204, 211]]);
    fill("#121728", [[215, 176], [224, 162], [231, 174], [241, 168], [246, 177], [238, 181], [229, 181]]);
    fill("#121728", [[212, 177], [203, 160], [216, 166], [221, 172]]);
    line("#121728", 3, [[238, 180], [256, 171], [262, 159]]);
    circle(229, 171, 1.2, "#f3d27a");
    lampPost(592, 232, 44, .55);
    lampPost(655, 216, 31, .4);
  } else if (route === "night") {
    sky("#1a2346", "#343f66");
    fill("#5a5672", [[0, 0], [720, 0], [720, 233], [0, 233]]);
    fill("#4a4863", [[0, 0], [112, 0], [112, 233], [0, 233]]);
    fill("#6b6478", [[608, 0], [720, 0], [720, 233], [608, 233]]);
    for (let row = 0; row < 7; row += 1) line("#4d4962", 1, [[0, 22 + row * 31], [720, 22 + row * 31]]);
    for (let column = 0; column < 12; column += 1) line("#4d4962", 1, [[30 + column * 62, 0], [30 + column * 62, 233]]);
    fill("#2a2c45", [[244, 42], [476, 42], [500, 58], [500, 226], [220, 226], [220, 58]]);
    fill("#8a7a7d", [[244, 42], [476, 42], [462, 55], [258, 55]]);
    fill("#77707a", [[220, 58], [258, 55], [258, 226], [220, 226]]);
    fill("#6a6470", [[462, 55], [500, 58], [500, 226], [462, 226]]);
    fill("#ffcf8e", [[258, 55], [462, 55], [462, 226], [258, 226]]);
    fill("#f1a968", [[348, 55], [462, 55], [462, 226], [348, 226]]);
    fill("#fff0c0", [[274, 70], [346, 70], [346, 214], [274, 214]]);
    line("#5a3f3c", 4, [[348, 55], [348, 226]]);
    line("#5a3f3c", 3, [[258, 55], [258, 226]]);
    line("#5a3f3c", 3, [[462, 55], [462, 226]]);
    box(292, 83, 40, 53, "#b9d5d0");
    line("#5a3f3c", 2, [[312, 83], [312, 136]]);
    box(372, 78, 62, 42, "#3d4663");
    for (const y of [89, 99, 109]) line("#f4d9a0", 2, [[380, y], [426, y]]);
    circle(438, 146, 4, "#5a3f3c");
    fill("#2a2f48", [[0, 233], [720, 233], [720, 288], [0, 288]]);
    fill("#ffd692a8", [[258, 226], [462, 226], [598, 288], [126, 288]]);
    fill("#fff0c04d", [[300, 226], [420, 226], [500, 288], [220, 288]]);
    for (const y of [244, 262, 282]) line("#a39aa0", 3, [[196 - (y - 244) * 1.5, y], [524 + (y - 244) * 1.5, y]]);
    box(102, 113, 82, 58, "#3d3a52");
    box(109, 120, 68, 44, "#d9c9a8");
    ["#e58f73", "#8fb7a9", "#e8c56f"].forEach((color, index) => box(120 + index * 19, 130 + (index % 2) * 6, 13, 16, color));
    line("#3d3a52", 3, [[112, 174], [174, 174]]);
    box(548, 126, 76, 74, "#3d3a52");
    for (let row = 0; row < 3; row += 1) line("#8a7a7d", 3, [[554, 144 + row * 22], [618, 144 + row * 22]]);
    ["#d56b4f", "#e9d9b0", "#6f8fb0"].forEach((color, index) => box(566 + index * 21, 128, 11, 17, color));
    line("#3d3a52", 3, [[574, 200], [574, 222]]);
    line("#3d3a52", 3, [[612, 200], [612, 222]]);
    glow(360, 140, "#ffd995", 128);
    circle(44, 42, 16, "#f5e9c2");
    bicycle(632, 270, .72, "#7fa6a0", -1);
    broadleaf(32, 286, 76, "#1c2743", "#2b3858");
  } else if (route === "lake" && stop === 0) {
    sky("#8fc6c3", "#e8efc8");
    circle(604, 52, 30, "#fff4c9");
    glow(604, 52, "#fff0b8", 90);
    fill("#7fae9f", [[0, 123], [92, 111], [188, 121], [292, 104], [418, 119], [540, 106], [720, 118], [720, 160], [0, 160]]);
    fill("#5d8f84", [[0, 139], [132, 128], [271, 141], [401, 126], [548, 139], [720, 128], [720, 165], [0, 165]]);
    fill("#d9d2b0", [[318, 112], [421, 104], [448, 116], [448, 143], [318, 146]]);
    fill("#7a5a4a", [[306, 114], [383, 84], [459, 114]]);
    box(335, 122, 25, 19, "#5b6f6c");
    box(388, 119, 30, 23, "#f1cf8f");
    line("#5b6f6c", 2, [[403, 119], [403, 142]]);
    fill("#f5f0d5", [[403, 94], [403, 116], [428, 116]]);
    const water = ctx.createLinearGradient(0, 150, 0, 288);
    water.addColorStop(0, "#9fd0c2");
    water.addColorStop(1, "#3f7f82");
    ctx.fillStyle = water;
    ctx.fillRect(0, 150, 720, 138);
    fill("#fff1bf5c", [[530, 151], [680, 151], [610, 288], [455, 288]]);
    for (const [x, y, width] of [[80, 178, 62], [210, 198, 92], [352, 173, 54], [438, 222, 108], [596, 190, 72], [286, 250, 120]]) line("#e9f4d8b8", 1.5, [[x, y], [x + width, y - 1]]);
    fill("#d9c58f55", [[330, 147], [444, 145], [470, 187], [316, 190]]);
    fill("#29493f", [[0, 238], [112, 226], [232, 243], [360, 288], [0, 288]]);
    fill("#b7a978", [[0, 258], [119, 246], [228, 262], [312, 288], [0, 288]]);
    fill("#2a2423", [[72, 288], [80, 96], [101, 92], [112, 288]]);
    fill("#2a2423", [[617, 288], [626, 78], [648, 74], [662, 288]]);
    line("#2a2423", 15, [[90, 104], [146, 52], [226, 24]]);
    line("#2a2423", 13, [[638, 88], [574, 44], [500, 18]]);
    for (const [x, y, size, color] of [[18, 22, 62, "#1f3a32"], [91, 12, 58, "#24443a"], [165, 30, 55, "#1f3a32"], [242, 8, 48, "#2c5143"], [332, 14, 43, "#24443a"], [414, 6, 47, "#1f3a32"], [498, 22, 52, "#2c5143"], [574, 7, 56, "#24443a"], [655, 24, 60, "#1f3a32"], [712, 4, 46, "#2c5143"], [40, 82, 38, "#2c5143"], [690, 86, 36, "#2c5143"]]) circle(x, y, size, color);
    for (const [x, y, size] of [[52, 48, 17], [150, 38, 14], [266, 22, 11], [452, 21, 12], [592, 34, 15], [681, 58, 14]]) circle(x, y, size, "#5f8f69");
    reeds(300, 262, 27);
    reeds(334, 270, 22);
    person(246, 254, .74, "#d96f55");
    box(252, 228, 23, 16, "#f1d58a");
  } else if (route === "lake" && stop === 1) {
    sky("#bfe0d4", "#f3edc9");
    fill("#6f9f8f", [[0, 105], [120, 92], [246, 106], [372, 94], [506, 108], [720, 90], [720, 150], [0, 150]]);
    fill("#4f8175", [[0, 126], [156, 114], [301, 127], [455, 112], [720, 124], [720, 156], [0, 156]]);
    const water = ctx.createLinearGradient(0, 140, 0, 288);
    water.addColorStop(0, "#a9d6c8");
    water.addColorStop(1, "#2f6f73");
    ctx.fillStyle = water;
    ctx.fillRect(0, 140, 720, 148);
    fill("#fff3c36b", [[0, 141], [250, 141], [160, 288], [0, 288]]);
    for (const [x, y, width] of [[34, 170, 88], [182, 190, 120], [420, 172, 96], [548, 205, 110], [90, 230, 150], [372, 252, 170]]) line("#eef7dfb0", 1.6, [[x, y], [x + width, y]]);
    fill("#2c5a50", [[0, 252], [145, 240], [310, 249], [492, 241], [720, 255], [720, 288], [0, 288]]);
    fill("#6f9a72", [[0, 270], [164, 260], [342, 268], [520, 259], [720, 271], [720, 288], [0, 288]]);
    oval(ctx, 352, 262, 151, 14, "#1f4039");
    bench(226, 263, 3.7, "#c08a5c");
    line("#e8c08e", 2, [[219, 177], [461, 177]]);
    box(301, 205, 62, 28, "#355f58");
    box(309, 209, 46, 20, "#f0d9a3");
    line("#355f58", 2, [[332, 209], [332, 229]]);
    duck(504, 210, 1.15, -1);
    duck(563, 229, .82, -1);
    duck(459, 238, .7);
    fill("#f4efe233", [[492, 221], [522, 221], [515, 250], [497, 250]]);
    fill("#f4efe229", [[553, 237], [575, 237], [570, 258], [557, 258]]);
    for (const [x, y, size] of [[70, 252, 34], [98, 262, 27], [612, 258, 36], [648, 270, 29], [684, 252, 31]]) reeds(x, y, size, "#8d9a62");
    broadleaf(30, 288, 82, "#28513f", "#4f8a62");
    broadleaf(694, 288, 88, "#28513f", "#4f8a62");
    circle(86, 50, 22, "#fff4c9");
  } else if (route === "lake") {
    sky("#f2c58f", "#f7e7bd");
    circle(92, 62, 34, "#fff1c2");
    glow(92, 62, "#ffd99a", 120);
    fill("#b98d78", [[0, 132], [92, 119], [187, 130], [292, 112], [420, 129], [548, 113], [720, 126], [720, 170], [0, 170]]);
    fill("#8c6f6c", [[0, 151], [146, 139], [284, 151], [440, 136], [720, 149], [720, 180], [0, 180]]);
    fill("#f5e3bd", [[304, 52], [334, 52], [334, 151], [304, 151]]);
    fill("#7a4f45", [[294, 58], [319, 34], [344, 58]]);
    circle(319, 76, 9, "#f5e3bd");
    line("#7a4f45", 2, [[319, 76], [319, 69]]);
    line("#7a4f45", 2, [[319, 76], [325, 79]]);
    fill("#6f8f82", [[430, 105], [548, 99], [548, 148], [430, 152]]);
    windows(443, 115, 4, 2, 15, 12, 24, 20, () => "#f6d99a");
    const water = ctx.createLinearGradient(0, 165, 0, 246);
    water.addColorStop(0, "#e8c9a2");
    water.addColorStop(1, "#6f9c96");
    ctx.fillStyle = water;
    ctx.fillRect(0, 165, 720, 90);
    fill("#fff0c070", [[0, 165], [230, 165], [150, 255], [0, 255]]);
    for (const [x, y, width] of [[42, 188, 76], [160, 208, 100], [404, 192, 82], [520, 222, 120]]) line("#fff4d5a8", 1.5, [[x, y], [x + width, y]]);
    fill("#46695b", [[0, 232], [168, 224], [304, 239], [438, 218], [720, 226], [720, 288], [0, 288]]);
    fill("#d8c79b", [[246, 288], [318, 240], [352, 219], [331, 204], [356, 192], [392, 211], [427, 236], [486, 288]]);
    fill("#c1ad82", [[392, 211], [470, 196], [560, 181], [720, 176], [720, 205], [575, 212], [490, 231], [427, 236]]);
    line("#f4e6c0", 3, [[268, 288], [329, 240], [362, 219], [342, 204]]);
    line("#f4e6c0", 3, [[376, 204], [430, 235], [487, 288]]);
    line("#f4e6c0", 2, [[394, 211], [472, 197], [560, 182], [716, 177]]);
    line("#5a4033", 7, [[359, 276], [359, 150]]);
    fill("#f1e2b8", [[360, 156], [427, 150], [438, 162], [427, 174], [360, 170]]);
    fill("#f1e2b8", [[358, 180], [294, 174], [282, 187], [294, 199], [358, 195]]);
    line("#5a4033", 2, [[372, 163], [418, 159]]);
    line("#5a4033", 2, [[304, 186], [348, 187]]);
    bicycle(526, 256, 1.05, "#3f6f8f", -1);
    person(471, 258, .8, "#f0d9a3");
    broadleaf(655, 278, 83, "#35584a", "#5f8a63");
    broadleaf(36, 282, 70, "#35584a", "#5f8a63");
    reeds(176, 247, 24, "#9a8f5f");
    reeds(214, 254, 19, "#9a8f5f");
  } else if (route === "bridge" && stop === 0) {
    sky("#516f8c", "#f0b58a");
    circle(142, 126, 36, "#ffe2a8");
    glow(142, 126, "#ffc98a", 150);
    fill("#59687f", [[0, 143], [120, 131], [245, 144], [380, 126], [520, 142], [720, 128], [720, 178], [0, 178]]);
    fill("#3d5065", [[0, 160], [146, 150], [300, 162], [452, 147], [720, 160], [720, 186], [0, 186]]);
    const water = ctx.createLinearGradient(0, 176, 0, 288);
    water.addColorStop(0, "#d69f84");
    water.addColorStop(1, "#3f5f73");
    ctx.fillStyle = water;
    ctx.fillRect(0, 176, 720, 112);
    fill("#ffe0a866", [[70, 176], [220, 176], [180, 288], [20, 288]]);
    fill("#4f4039", [[92, 170], [628, 170], [650, 187], [70, 187]]);
    fill("#8a6a58", [[92, 160], [628, 160], [628, 174], [92, 174]]);
    line("#f0c69a", 4, [[88, 160], [632, 160]]);
    line("#5b463e", 3, [[92, 140], [628, 140]]);
    for (let x = 100; x <= 620; x += 26) line("#5b463e", 3, [[x, 140], [x, 160]]);
    for (const [x, width] of [[112, 128], [262, 196], [480, 128]]) {
      fill("#31475a", [[x, 187], [x + width, 187], [x + width - 12, 230], [x + 12, 230]]);
      oval(ctx, x + width / 2, 187, width / 2, 34, "#31475a");
      oval(ctx, x + width / 2, 190, width / 2 - 10, 26, "#5d7180");
    }
    for (const x of [82, 244, 454, 612]) fill("#4f4039", [[x, 187], [x + 26, 187], [x + 26, 246], [x, 246]]);
    for (const [x, y, width] of [[118, 246, 100], [290, 256, 142], [500, 244, 96], [170, 274, 120], [420, 280, 150]]) line("#f6d3ad88", 1.5, [[x, y], [x + width, y]]);
    fill("#31475a70", [[110, 244], [236, 244], [250, 262], [98, 262]]);
    fill("#31475a70", [[266, 246], [452, 246], [468, 266], [250, 266]]);
    fill("#31475a70", [[484, 244], [606, 244], [620, 262], [470, 262]]);
    fill("#2f4a45", [[0, 230], [70, 218], [118, 246], [150, 288], [0, 288]]);
    fill("#2f4a45", [[720, 226], [650, 216], [612, 246], [590, 288], [720, 288]]);
    reeds(34, 262, 34, "#c9a36a");
    reeds(72, 274, 27, "#c9a36a");
    reeds(668, 262, 35, "#c9a36a");
    reeds(630, 276, 26, "#c9a36a");
    person(348, 159, .46, "#27364a");
    bicycle(370, 159, .34, "#c85f4a");
    lampPost(218, 160, 39, .5, "#ffd9a0");
    lampPost(504, 160, 39, .5, "#ffd9a0");
  } else if (route === "bridge" && stop === 1) {
    sky("#27375f", "#d58f7f");
    for (const [x, y] of [[62, 30], [128, 55], [205, 24], [286, 47], [444, 31], [529, 56], [610, 22], [676, 49]]) circle(x, y, 1.2, "#e8edf7");
    fill("#40506f", [[0, 118], [146, 104], [286, 116], [432, 101], [720, 115], [720, 170], [0, 170]]);
    fill("#33445f", [[0, 140], [170, 130], [350, 139], [530, 127], [720, 140], [720, 180], [0, 180]]);
    fill("#24364f", [[0, 166], [720, 166], [720, 288], [0, 288]]);
    fill("#e9a27f42", [[0, 176], [720, 176], [720, 222], [0, 222]]);
    for (const [x, y, width] of [[30, 190, 90], [580, 196, 100], [70, 226, 130], [520, 236, 150], [10, 264, 120], [610, 270, 90]]) line("#f3c3a07a", 1.4, [[x, y], [x + width, y]]);
    fill("#b8876a", [[212, 288], [316, 160], [404, 160], [508, 288]]);
    fill("#c99a7b", [[246, 288], [330, 160], [390, 160], [474, 288]]);
    for (const [y, left, right] of [[176, 292, 428], [194, 272, 448], [216, 248, 472], [242, 220, 500], [271, 189, 531]]) line("#9a6d58", 2.5, [[left, y], [right, y]]);
    fill("#26344b", [[316, 128], [404, 128], [404, 161], [316, 161]]);
    fill("#f2c08a", [[329, 137], [391, 137], [391, 161], [329, 161]]);
    fill("#6d4f4a", [[298, 130], [360, 101], [422, 130]]);
    line("#6d4f4a", 3, [[360, 101], [360, 84]]);
    line("#5a433d", 12, [[40, 238], [306, 144], [414, 144], [680, 238]]);
    line("#f0c29a", 5, [[48, 208], [308, 132], [412, 132], [672, 208]]);
    for (const [x, y, height] of [[54, 208, 76], [150, 180, 58], [238, 153, 42], [308, 132, 30], [412, 132, 30], [482, 153, 42], [570, 180, 58], [666, 208, 76]]) line("#7d5c50", 6, [[x, y + height], [x, y]]);
    line("#5a433d", 8, [[0, 288], [302, 150], [418, 150], [720, 288]]);
    lampPost(176, 246, 82, .9, "#ffe0a8");
    lampPost(544, 246, 82, .9, "#ffe0a8");
    lampPost(284, 174, 42, .5, "#ffe0a8");
    lampPost(436, 174, 42, .5, "#ffe0a8");
    person(360, 190, .5, "#e9d9b0");
    reeds(42, 278, 30, "#b89a72");
    reeds(676, 280, 31, "#b89a72");
  } else {
    sky("#7fb0b4", "#f1d3a6");
    circle(590, 58, 28, "#fff0c2");
    glow(590, 58, "#ffe3a8", 100);
    fill("#6f9a8c", [[0, 124], [110, 110], [232, 126], [352, 108], [490, 122], [720, 104], [720, 170], [0, 170]]);
    fill("#557d73", [[0, 145], [150, 134], [300, 146], [452, 130], [720, 143], [720, 180], [0, 180]]);
    const water = ctx.createLinearGradient(0, 170, 0, 288);
    water.addColorStop(0, "#c9c9a8");
    water.addColorStop(1, "#3f7074");
    ctx.fillStyle = water;
    ctx.fillRect(0, 170, 720, 118);
    fill("#fff0c05e", [[500, 170], [680, 170], [610, 288], [400, 288]]);
    for (const [x, y, width] of [[36, 191, 90], [170, 212, 120], [430, 196, 110], [560, 232, 110], [90, 256, 150]]) line("#f4f0d2a6", 1.5, [[x, y], [x + width, y]]);
    fill("#8a6a58", [[70, 198], [174, 150], [470, 150], [474, 164], [192, 166], [104, 214]]);
    fill("#6a5048", [[104, 214], [192, 166], [474, 164], [474, 176], [200, 180], [120, 228]]);
    line("#f0c69a", 4, [[72, 190], [174, 143], [470, 143]]);
    line("#5b463e", 3, [[74, 176], [174, 130], [470, 130]]);
    for (let x = 92; x <= 462; x += 26) {
      const top = 176 - (x - 92) / 370 * 46;
      line("#5b463e", 3, [[x, top], [x, top + 13]]);
    }
    for (const [x, y, width] of [[126, 224, 52], [214, 200, 70], [316, 190, 76], [410, 184, 50]]) {
      oval(ctx, x + width / 2, y, width / 2, 13, "#30485a");
      fill("#30485a", [[x, y], [x + width, y], [x + width - 8, y + 22], [x + 8, y + 22]]);
    }
    person(316, 151, .42, "#27364a", -1);
    lampPost(226, 151, 34, .45, "#ffd9a0");
    lampPost(404, 151, 34, .45, "#ffd9a0");
    fill("#35574b", [[0, 236], [150, 222], [306, 236], [470, 218], [720, 232], [720, 288], [0, 288]]);
    fill("#d8c79b", [[0, 262], [118, 244], [248, 250], [398, 288], [0, 288]]);
    fill("#c7b487", [[398, 288], [470, 244], [548, 226], [720, 222], [720, 288]]);
    fill("#8b8f8a", [[48, 244], [89, 226], [126, 244], [112, 262], [58, 262]]);
    fill("#a5a79f", [[74, 230], [90, 222], [104, 232], [96, 244], [78, 244]]);
    fill("#8b8f8a", [[556, 252], [592, 236], [626, 252], [614, 270], [566, 270]]);
    bicycle(154, 264, 1.2, "#c85f4a");
    bench(470, 268, 1.05);
    broadleaf(40, 286, 92, "#2c4d42", "#5b8a62");
    broadleaf(676, 286, 100, "#2c4d42", "#5b8a62");
    for (const [x, y, size] of [[84, 250, 26], [236, 260, 21], [640, 250, 28]]) reeds(x, y, size, "#9a9a68");
  }
  ctx.restore();
}

function drawBoulder(ctx, x, y, size) {
  oval(ctx, x + size * .17, y + size * .39, size, size * .58, "#132f2a72");
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x - size * .47, y - size * .66);
  ctx.lineTo(x + size * .48, y - size * .74);
  ctx.lineTo(x + size, y - size * .14);
  ctx.lineTo(x + size * .65, y + size * .46);
  ctx.lineTo(x - size * .56, y + size * .52);
  ctx.closePath();
  ctx.fillStyle = "#657d72";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - size * .94, y);
  ctx.lineTo(x - size * .47, y - size * .66);
  ctx.lineTo(x + size * .48, y - size * .74);
  ctx.lineTo(x + size * .12, y - size * .09);
  ctx.closePath();
  ctx.fillStyle = "#9aa89a";
  ctx.fill();
}

function drawCanopy(ctx, x, y, size, tone) {
  oval(ctx, x + size * .19, y + size * .34, size * .99, size * .82, "#112e28a0");
  const shades = [
    ["#204f3b", "#346748", "#4a7752"],
    ["#254f44", "#36675a", "#4c7d68"],
    ["#345840", "#4b734c", "#688753"]
  ][tone];
  oval(ctx, x, y, size, size * .88, shades[0]);
  oval(ctx, x - size * .27, y - size * .22, size * .69, size * .69, shades[1]);
  oval(ctx, x + size * .34, y - size * .18, size * .62, size * .66, shades[1]);
  oval(ctx, x - size * .22, y - size * .33, size * .42, size * .44, shades[2]);
  oval(ctx, x + size * .42, y - size * .28, size * .23, size * .28, shades[2]);
}

let valleyTerrain;
const valleyObstacles = [];
function getValleyTerrain() {
  if (valleyTerrain) return valleyTerrain;
  const canvas = document.createElement("canvas");
  canvas.width = valleyWorld.width;
  canvas.height = valleyWorld.height;
  const ctx = canvas.getContext("2d");
  const { width, height } = valleyWorld;
  const ground = ctx.createLinearGradient(0, 0, width, height);
  ground.addColorStop(0, "#253e37");
  ground.addColorStop(.43, "#42644c");
  ground.addColorStop(1, "#29483e");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);

  let seed = 1234567;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 78; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const rx = 70 + random() * 115;
    const ry = 30 + random() * 60;
    oval(ctx, x, y, rx, ry, i % 3 === 0 ? "#70865a24" : "#173a3424");
  }
  for (let i = 0; i < 2200; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const size = 1 + random() * 3;
    ctx.fillStyle = i % 3 === 0 ? "#a4b98b46" : "#193b354d";
    ctx.fillRect(x, y, size, size * .68);
  }
  for (let i = 0; i < 135; i += 1) {
    const x = random() * width;
    const y = random() * height;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 3);
    ctx.lineTo(x, y + 2);
    ctx.lineTo(x + 5, y - 4);
    ctx.strokeStyle = i % 3 ? "#73906a8c" : "#bbad6499";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  const isNearTrail = (x, y, radius) => valleyRoute.points.some((point, index) =>
    index % 2 === 0 && Math.hypot(x - point.x, y - point.y) < radius);
  const scenery = [];
  const groves = [[165, 645], [356, 449], [455, 836], [668, 495], [851, 809],
    [875, 353], [1050, 175], [1087, 650], [1295, 538], [1417, 72], [1515, 371], [1511, 689]];
  for (const [x, y] of groves) {
    for (let i = 0; i < 21; i += 1) {
      const treeX = x + (random() - .5) * 305;
      const treeY = y + (random() - .5) * 232;
      const size = 16 + random() * 23;
      if (!isNearTrail(treeX, treeY, size + 37)) {
        scenery.push({ x: treeX, y: treeY, size, tone: Math.floor(random() * 3) });
      }
    }
  }
  for (let i = 0; i < 114; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const size = 6 + random() * 19;
    if (!isNearTrail(x, y, size + 29)) scenery.push({ x, y, size });
  }
  // A few obstacles extend onto the road, leaving space to go around either side.
  scenery.push(
    { x: 310, y: 757, size: 21 },
    { x: 683, y: 678, size: 25, tone: 2 },
    { x: 990, y: 371, size: 24 },
    { x: 1377, y: 288, size: 24, tone: 1 }
  );
  scenery.sort((a, b) => a.y - b.y);
  for (const { x, y, size, tone } of scenery) {
    valleyObstacles.push({ x, y, rx: size * .85, ry: size * (tone === undefined ? .62 : .79) });
    if (tone === undefined) drawBoulder(ctx, x, y, size);
    else drawCanopy(ctx, x, y, size, tone);
  }
  valleyTerrain = canvas;
  return canvas;
}

function paintTrailEntrance(ctx) {
  const [x, y] = trail[0];
  oval(ctx, x, y, 31, 23, "#a0986f");
  oval(ctx, x, y, 24, 17, "#c1af7f");
  ctx.fillStyle = "#142f28";
  ctx.beginPath();
  ctx.roundRect(x - 32, y + 30, 64, 29, 7);
  ctx.fill();
  ctx.fillStyle = "#f5ebcb";
  ctx.font = 'bold 18px "Microsoft YaHei UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("谷口", x, y + 46);
}

function drawValley(canvas, lamps = [], fog = lamps.map(lit => lit ? 0 : 1), camera = null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.save();
  if (camera) {
    ctx.scale(canvas.width / valleyView.width, canvas.height / valleyView.height);
    ctx.translate(-camera.x, -camera.y);
  } else {
    ctx.scale(canvas.width / valleyWorld.width, canvas.height / valleyWorld.height);
  }
  ctx.drawImage(getValleyTerrain(), 0, 0);

  const exitOpen = lamps.length > 0 && lamps.every(Boolean);
  paintTrail(ctx, 0, 4, "#263d31", 57);
  paintTrail(ctx, 0, 4, "#877d5a", 47);
  paintTrail(ctx, 0, 4, "#aaa07b", 33);
  paintTrail(ctx, 0, 4, "#d8c6a39b", 2, [6, 16]);
  [...lamps, exitOpen].forEach((lit, index) => {
    if (!lit) return;
    paintTrail(ctx, index, index + 1, "#b99051", 44);
    paintTrail(ctx, index, index + 1, "#d8bb7f", 32);
    paintTrail(ctx, index, index + 1, "#f5dfa2", 3, [8, 16]);
  });

  for (const [index, patch] of fogPatches.entries()) {
    paintFog(ctx, fog[index] ?? .78, patch);
  }
  paintTrailEntrance(ctx);
  const gate = valleyRoute.exit;
  oval(ctx, gate.x, gate.y, 31, 23, exitOpen ? "#e5bf73" : "#7c8d76");
  oval(ctx, gate.x, gate.y, 22, 15, exitOpen ? "#fff0b0" : "#485c4d");

  lampPositions.forEach(({ x, y }, index) => {
    if (lamps[index]) {
      const glow = ctx.createRadialGradient(x, y, 3, x, y, 105);
      glow.addColorStop(0, "#ffdf908a");
      glow.addColorStop(1, "#ffdc7000");
      oval(ctx, x, y, 105, 105, glow);
    }
    ctx.fillStyle = "#26362c";
    ctx.fillRect(x - 2, y - 9, 4, 28);
    if (!camera) {
      oval(ctx, x, y, 11, 11, "#efe7b67c");
      oval(ctx, x, y, 5, 5, "#ffe1a2");
    }
  });
  ctx.restore();
}
