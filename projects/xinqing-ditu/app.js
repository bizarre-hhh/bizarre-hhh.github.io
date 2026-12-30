"use strict";

const partners = {
  moss: {
    name: "苔苔",
    symbol: "✿",
    greeting: "我在。今天哪件事还挂在心上？",
    pause: "好，先停一下。想出去走走的话，雾谷入口在这儿。",
    listen: "嗯，我听着。你想说到哪儿都行。",
    topics: {
      study: [
        "手头哪一块最让你没底？",
        "那就说说刚提的那一块吧。是看着有点乱，还是时间不够用了？",
        "嗯。你刚才已经说清卡在哪儿了。要是还想聊，我们就从这个地方往下说。"
      ],
      presentation: [
        "是刚开口的时候最难，还是讲到一半突然忘词更难受？",
        "那一段我们可以多说两句。你最怕当时会发生什么？",
        "这下我听明白一点了。台下有人看着，和自己坐着练，感觉确实不一样。"
      ],
      group: [
        "干等挺磨人的。现在卡在分工，还是有人没交自己的部分？",
        "这块现在落在谁手上？你要是已经问过，也可以说说对方怎么回的。",
        "一边等消息一边惦记着自己的部分，确实费神。咱们可以在这儿停一下。"
      ],
      dorm: [
        "人就在一个屋，往后还得天天见。你有跟对方提过吗？",
        "要是这会儿还不想开口也行。你更担心对方当场说什么，还是之后见面尴尬？",
        "以后每天还要在一个屋里碰面，这个顾虑是实在的。今天先聊到这里也行。"
      ],
      internship: [
        "等消息挺熬人的。你现在最惦记哪一份？",
        "你看中它哪一点？要是说不出来，也可以讲讲投之前是什么感觉。",
        "等消息的这段时间挺难熬。你愿意再说一会儿的话，我还在。"
      ],
      homesick: [
        "刚刚想起家里的什么了？",
        "嗯，跟我说说吧。想起那会儿，旁边还有谁？",
        "平时觉得很普通的那一幕，离家以后想起来会有点不一样。"
      ],
      worry: [
        "现在最占你脑子的，是一件还没发生的事，还是刚刚发生的事？",
        "就说那一件就好。最近一次想到它是在什么时候？",
        "说到这儿也可以先歇会儿。我陪你坐一会儿。"
      ],
      other: [
        "这件事里，哪一段最想找人说说？",
        "那我们就从那一段说。后来呢？",
        "嗯，我还在。你要是想接着说，就接着刚才那段。"
      ]
    }
  },
  lumen: {
    name: "小灯",
    symbol: "✦",
    greeting: "我是小灯。手上的事要是挤在一块儿，我们先挑一件说。",
    pause: "那就先停会儿。要是想换个地方，我把雾谷入口放这儿。",
    listen: "好，主意先放一放。你接着讲。",
    topics: {
      study: [
        "剩下的里头，哪一章最值得先翻？从那章挑一小节也行。",
        "那就从刚才选的那块开始。先看一道例题，十分钟后再决定要不要往下做。",
        "还卡住的话，标一下是题意没看懂，还是推到哪一步断了。留个记号就可以先跳过。"
      ],
      presentation: [
        "我们先挑最容易忘的地方。是第一句，还是中间某一段？",
        "把刚才说的那一段压成几个词，写在提示卡上。忘词的时候就挑最近的词往下讲。",
        "可以先只练这一段。讲到一半卡住，就停一下，再从最后那个词接回来。"
      ],
      group: [
        "现在最需要谁给个准信？先挑这一件问。",
        "消息可以写得很短：还缺哪一部分、最晚几点要、发给谁。先发一条就够。",
        "到点还没回复的话，可以先把手里有的合起来，缺的那段留个标记。"
      ],
      dorm: [
        "想当面讲，还是等个合适的时候发条消息？",
        "可以先从今晚这一件说：「我明早有课，熄灯后能戴耳机吗？」",
        "要是对方说今晚有事，可以接一句「那我们约个时间？我想知道几点能安静下来。」"
      ],
      internship: [
        "先挑最想去的一家。那份投出去有多久了？",
        "看下招聘信息或回执有没有写反馈时间。今天可以先只查这一个。",
        "没有写时间的话，给自己定个下次再看的日期。今天这条先放一放。"
      ],
      homesick: [
        "这会儿你更想听一听家里的声音，还是想找个身边的人一起待会儿？",
        "可以先发个短消息：「现在有空吗？想跟你说两句。」",
        "对方没空也可以先留句语音，什么时候有空什么时候听。"
      ],
      worry: [
        "先挑眼前最着急的那件。今天必须碰它吗？",
        "要是得碰，就挑一个五分钟能开始的动作。还轮不到它的话，先记下什么时候再看。",
        "到这儿就有一件能做的事了。你想先停一下，或者等会儿再试都行。"
      ],
      other: [
        "这件事里，你最想先弄清哪一小块？",
        "刚才那一块，有没有一件今天能碰一下的小事？",
        "要是还拿不准，就先把最想问的那一句写下来。"
      ]
    }
  }
};

const campusTopics = [
  ["presentation", /答辩|汇报|演讲|展示/u],
  ["group", /小组|群里|组员/u],
  ["internship", /实习|招聘|面试|简历|投递/u],
  ["homesick", /想家|一个人待|回家/u],
  ["dorm", /室友|舍友|外放|熄灯/u],
  ["study", /考试|复习|作业|期末|交稿/u]
];

const valleyTopics = new Set(["study", "group", "worry"]);

const openingChoices = {
  moss: ["室友熄灯后还在外放，我不知道怎么提。", "明天上台汇报，我一紧张就忘词。", "周末宿舍突然好安静，我有点想家。"],
  lumen: ["明早考试，还有两章没看。", "小组作业明天交，还有人没发材料。", "实习投了几份，一直没回音。"]
};

const topicChoices = {
  study: {
    moss: [["第二章，一翻就看不进去。", "有一块我反复看还是不会。"], ["题目一变我就不会做。", "时间不够，我越翻越急。"]],
    lumen: [["先翻第二章。", "先看老师上课画过的那一节。"], ["十分钟应该行。", "我连第一道题的题意都没看懂。"]]
  },
  presentation: {
    moss: [["刚开口那几秒。", "我怕讲到一半突然忘词。"], ["我怕所有人都看着我。", "我怕卡住了，半天说不出话。"]],
    lumen: [["第一句最容易忘。", "中间讲到图表那段会卡。"], ["我先写三个提示词试试。", "我怕一紧张连提示词也找不到。"]]
  },
  group: {
    moss: [["有人的部分一直没发。", "分工还没说清楚。"], ["我问了，群里没回。", "我还没问，怕催得太紧。"]],
    lumen: [["我得先问负责数据的同学。", "我想先确定谁来合文件。"], ["我先把缺的那页问清楚。", "要是到点还是没人回呢？"]]
  },
  dorm: {
    moss: [["还没问，我有点开不了口。", "提过一次，当时没说完。"], ["怕弄僵，之后还得见面。", "我怕他觉得我在找茬。"]],
    lumen: [["我想先发条消息。", "我想等明天碰面再说。"], ["这句我说得出口。", "要是对方说今晚还有事呢？"]]
  },
  internship: {
    moss: [["我最想等那家离学校近的。", "有个岗位的工作内容我挺喜欢。"], ["它做的东西我平时也会碰到。", "投之前挺期待的，所以现在老想看消息。"]],
    lumen: [["最想去那家，一周前投的。", "前两天投了一份特别想去的。"], ["招聘信息没写反馈时间。", "我先翻一下回执。"]]
  },
  homesick: {
    moss: [["想起晚上全家坐一块儿吃饭。", "刚刚有点想念家里的饭。"], ["那会儿我爸妈都在。", "还有我妹妹，我们总聊个没完。"]],
    lumen: [["想打个电话，听听家里的声音。", "我想找个同学一起吃晚饭。"], ["我先发一句问对方有没有空。", "要是对方现在没空呢？"]]
  },
  worry: {
    moss: [["是还没发生的事。", "是刚刚发生的一件事。"], ["刚回宿舍的时候又想起来了。", "睡觉前总会想起来。"]],
    lumen: [["今天得先碰一下。", "其实明天再弄也来得及。"], ["我能先把要做的那一步写下来。", "我先留到明天课后。"]]
  },
  other: {
    moss: [["我想从今天下午讲起。", "最在意的是对方当时那句话。"], ["后来我回去想了好一会儿。", "后来就先各忙各的了。"]],
    lumen: [["我想先弄清自己最担心什么。", "我想先理清当时发生了什么。"], ["我可以先把想到的写下来。", "我还没想好从哪儿开始。"]]
  }
};

const valleyChoice = "我想出去走走。";

const storageKey = "xinqing-map-v1";
const draft = document.querySelector("#draft");
const messages = document.querySelector("#messages");
const composer = document.querySelector("#composer");
const sendButton = composer.querySelector("button");
const replyChoices = document.querySelector("#reply-choices");
const writeReply = document.querySelector("#write-reply");
const partnerButtons = [...document.querySelectorAll("[data-character-id]")];
const storageNote = document.querySelector("#storage-note");
const overlay = document.querySelector("#overlay");
const overlayTitle = document.querySelector("#overlay-title");
const gameScene = document.querySelector("#game-scene");
const lamps = [...gameScene.querySelectorAll("[data-lamp]")];
const gameCount = document.querySelector("#game-count");
const gameStatus = document.querySelector("#game-status");
const enterGame = document.querySelector("#enter-game");
const valleyProgress = document.querySelectorAll("[data-valley-progress]");
const valleyPlayer = document.querySelector("#valley-player");
const valleyExit = document.querySelector("#valley-exit");
const finishValley = document.querySelector("#finish-valley");
const gameArt = document.querySelector("#game-art");
const gameControls = document.querySelector("#game-controls");
const leaveValley = document.querySelector("#game-panel [data-return]");
const restartValley = document.querySelector("#restart-valley");
const breathing = document.querySelector(".breathing");
const breathingToggle = document.querySelector("#breathing-toggle");
const breathingStatus = document.querySelector("#breathing-status");

const shortTrails = {
  lake: {
    title: "湖边长椅",
    stops: ["树荫下", "湖边长椅", "回程"],
    start: "刚下课就觉得提不起劲的话，可以先在树荫里站一会儿。长椅上还有空位。",
    choices: [
      ["坐下来看看水面", "湖面有两只鸭子划过去。可以随手记下一件今天还过得去的小事，也可以就坐一会儿。"],
      ["沿湖岸走两步", "先走到前面那棵树。今天如果只想做一件轻松的事，回宿舍前顺路买杯水也算。"]
    ],
    finish: "走到这里就可以折返。想再坐一会儿，回到地图还能重新走这条路。"
  },
  bridge: {
    title: "听风桥",
    stops: ["桥头", "桥中央", "对岸"],
    start: "刚从群里退出来，或者和室友说话说到一半？先在这边站一下。要不要回消息，可以到了桥中间再想。",
    choices: [
      ["把想回的那句先留着", "可以先记给自己看。写清哪件事让你不舒服、希望对方怎么做，等愿意说的时候再开口。"],
      ["先把手机放一会儿", "走到桥中央，看看对岸的灯。要是过一会儿还想回，就从最想讲清的一件事说起。"]
    ],
    finish: "到对岸了。那条消息现在回，或者等会儿再回，都由你决定。"
  },
  night: {
    title: "夜归小径",
    stops: ["宿舍楼下", "路灯旁", "回到楼下"],
    start: "宿舍一下安静了，想找个人说句话也不知道找谁。前面那盏灯还亮着，可以慢慢走过去。",
    choices: [
      ["给熟悉的人留句语音", "可以只说一句「刚到宿舍，突然有点想你。你有空再回我就行。」"],
      ["想想明天能见到的人", "想起了谁的话，可以问问对方下课后要不要一起吃饭。约不上也可以改天。"]
    ],
    finish: "走回宿舍楼下了。想在小屋多说两句的话，可以回地图找苔苔或小灯。"
  }
};

const panels = {
  map: { title: "情绪地图", node: document.querySelector("#map-panel") },
  game: { title: "焦虑雾谷", node: document.querySelector("#game-panel") },
  trail: { title: "", node: document.querySelector("#trail-panel") },
  resources: { title: "校园资源", node: document.querySelector("#resources-panel") }
};

let opener;
let breathingTimer;
let storageAvailable = true;
const walkDirections = { up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0] };
const movementKeys = {
  ArrowUp: "up", w: "up", ArrowLeft: "left", a: "left",
  ArrowDown: "down", s: "down", ArrowRight: "right", d: "right"
};
const heldKeys = new Map();
const heldPointers = new Map();
const { lampStops, exit: routeExit } = valleyRoute;
const exitDistance = routeExit.distance;
const valleyStart = valleyRoute.points[0];
const playerRadius = 10;
const lampReach = 49;
const exitReach = 31;
let walkFrame = 0;
let lastStepTime = null;
let positionDirty = false;
getValleyTerrain();
const state = loadState();
const fogDensity = state.lamps.map(lit => lit ? 0 : 1);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let fogFrame = 0;
let camera = { x: 0, y: 0 };

function loadState() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    storageAvailable = false;
  }

  const chats = {};
  for (const id of Object.keys(partners)) {
    const chat = saved?.chats?.[id];
    const records = Array.isArray(chat?.messages) ? chat.messages : [];
    chats[id] = {
      draft: typeof chat?.draft === "string" ? chat.draft.slice(0, 500) : "",
      messages: records.filter(record => record && ["user", "partner"].includes(record.role) &&
        typeof record.text === "string")
    };
  }

  const lamps = lampPositions.map((_, index) => saved?.lamps?.[index] === true);
  const upgraded = saved?.valleyRouteVersion === 3;
  const oldDistance = upgraded ? 0 : saved?.valleyRouteVersion === 2 && Number.isFinite(saved.valleyDistance)
    ? saved.valleyDistance : previousRouteDistance(saved);
  const point = upgraded ? saved.valleyPosition : valleyPointAt(oldDistance);
  const exitReached = lamps.every(Boolean) && (upgraded
    ? saved.exitReached === true : oldDistance >= exitDistance);
  return {
    partner: Object.hasOwn(partners, saved?.partner) ? saved.partner : null,
    chats,
    lamps,
    valleyRouteVersion: 3,
    valleyPosition: restorePosition(point),
    exitReached
  };
}

function canStandAt(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < playerRadius || y < playerRadius ||
      x > valleyWorld.width - playerRadius || y > valleyWorld.height - playerRadius) return false;
  return !valleyObstacles.some(({ x: centerX, y: centerY, rx, ry }) =>
    ((x - centerX) / (rx + playerRadius)) ** 2 + ((y - centerY) / (ry + playerRadius)) ** 2 < 1);
}

function restorePosition(point) {
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return { x: valleyStart.x, y: valleyStart.y };
  if (canStandAt(point.x, point.y)) return { x: point.x, y: point.y };
  let nearest = valleyStart;
  let best = Infinity;
  for (const candidate of valleyRoute.points) {
    const distance = Math.hypot(candidate.x - point.x, candidate.y - point.y);
    if (distance < best && canStandAt(candidate.x, candidate.y)) {
      nearest = candidate;
      best = distance;
    }
  }
  return { x: nearest.x, y: nearest.y };
}

function previousRouteDistance(saved) {
  let distance = saved?.valleyDistance;
  if (!Number.isFinite(distance)) {
    const position = saved?.valleyPosition;
    if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return 0;
    let nearest = Infinity;
    distance = 0;
    for (const point of previousValleyRoute.points) {
      const offset = Math.hypot(point.x - position.x, point.y - position.y);
      if (offset < nearest) {
        distance = point.distance;
        nearest = offset;
      }
    }
  }
  const oldStops = [0, ...previousValleyRoute.lampStops, previousValleyRoute.exit.distance];
  const newStops = [0, ...lampStops, exitDistance];
  const segment = oldStops.findIndex(stop => distance <= stop);
  if (segment === 0) return 0;
  if (segment === -1) return exitDistance;
  const fraction = (distance - oldStops[segment - 1]) / (oldStops[segment] - oldStops[segment - 1]);
  return newStops[segment - 1] + fraction * (newStops[segment] - newStops[segment - 1]);
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageAvailable = true;
    positionDirty = false;
  } catch {
    storageAvailable = false;
  }
  updateStorageNotice();
}

function updateStorageNotice() {
  if (storageNote) storageNote.hidden = storageAvailable;
}

const pendingNpc = new Set();
let npcEnabled = false;
const npcNotice = document.querySelector("#npc-notice");

if (location.protocol.startsWith("http")) {
  fetch("/api/npc", { signal: AbortSignal.timeout(3000) }).then(response =>
    response.ok ? response.json() : null
  ).then(status => {
    npcEnabled = status?.enabled === true;
    if (npcEnabled) {
      npcNotice.textContent = "联网回复会把最近的对话发给模型服务。请使用虚构内容。";
    }
  }).catch(() => {});
}

function renderPartner() {
  const id = state.partner;
  const partner = partners[id ?? "moss"];
  const portrait = document.querySelector("#portrait");
  document.querySelector("#chat-cover").dataset.character = id ?? "moss";
  portrait.parentElement.hidden = !id;
  replyChoices.parentElement.hidden = !id;
  portrait.setAttribute("aria-label", id ? partner.name + "的形象" : "角色预览：苔苔");
  document.querySelector("#portrait-name").textContent = partner.name;
  drawPortrait(portrait, id ?? "moss");
  for (const button of partnerButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.characterId === id));
  }

  draft.disabled = !id;
  draft.placeholder = id ? "你想怎么说都行" : "先选苔苔或小灯";
  draft.value = id ? state.chats[id].draft : "";
  updateComposer();
  messages.replaceChildren();
  messages.setAttribute("aria-label", id ? "与" + partner.name + "的对话记录" : "对话记录");
  if (id) {
    for (const message of state.chats[id].messages) appendMessage(message);
  }
  renderCurrentLine();
}

function renderCurrentLine() {
  const history = state.partner ? state.chats[state.partner].messages : [];
  const current = history.at(-1);
  document.querySelector("#current-line").textContent = current?.text ??
    "选一个伙伴，在小屋里坐一坐。";
  if (pendingNpc.has(state.partner)) {
    document.querySelector("#current-line").textContent = partners[state.partner].name + "在想怎么接这句话…";
  }
  document.querySelector(".stage-map").hidden = current?.map !== true;
  replyChoices.replaceChildren();
  if (!state.partner) return;

  const id = state.partner;
  const context = conversationContext(partners[id], history);
  const choices = current?.source === "model" && Array.isArray(current.choices) && current.choices.length === 2
    ? current.choices : context ? topicChoices[context.topic][id][context.turn] : openingChoices[id];
  const lines = choices ? [...choices] : openingChoices[id]
    .filter(line => campusTopic(line) !== context.topic).slice(0, 2)
    .map(line => "对了，" + line);
  if (lines.length < 3 && !current?.map) lines.push(valleyChoice);

  for (const line of lines) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = line;
    button.disabled = pendingNpc.has(id);
    replyChoices.append(button);
  }
}

function appendMessage(message) {
  const partner = partners[state.partner];
  const item = document.createElement("div");
  item.className = message.role === "user" ? "message user" : "message";
  if (message.role === "partner") {
    const avatar = document.createElement("span");
    avatar.className = "avatar " + state.partner;
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = partner.symbol;
    item.append(avatar);
  }

  const body = document.createElement("div");
  body.className = "message-body";
  const name = document.createElement("span");
  name.className = "message-name";
  name.textContent = message.role === "user" ? "你" : partner.name + (message.source === "model" ? " · 联网回复" : " · 演示回复");
  const bubble = document.createElement("p");
  bubble.className = "bubble";
  bubble.textContent = message.text;
  body.append(name, bubble);
  if (message.map === true) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "message-map";
    button.dataset.open = "map";
    button.textContent = "打开情绪地图";
    body.append(button);
  }
  item.append(body);
  messages.append(item);
}

function updateComposer() {
  sendButton.disabled = !state.partner || pendingNpc.has(state.partner) || !draft.value.trim();
  writeReply.querySelector("summary").textContent = draft.value
    ? "自己写一句（有草稿）" : "自己写一句";
}

function updateDraft() {
  if (!state.partner) return;
  state.chats[state.partner].draft = draft.value;
  updateComposer();
  saveState();
}

async function requestNpc(partner, history) {
  const response = await fetch("/api/npc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      partner,
      history: history.slice(-10).map(({ role, text }) => ({ role, text: text.slice(0, 500) }))
    }),
    signal: AbortSignal.timeout(17000)
  });
  if (!response.ok) throw new Error("NPC reply unavailable");
  return response.json();
}

function wantsValley(text) {
  const line = text.trim().replace(/[。！! ]+$/u, "");
  return /^(?:(?:我)?(?:想|要|想先|先)?(?:打开(?:情绪)?地图|去(?:焦虑)?雾谷(?:走走|看看)?|出去走走)|先停一会(?:儿)?|先歇一会(?:儿)?)$/u.test(line);
}

async function sendMessage(text, { keepDraft = false } = {}) {
  const content = text.trim();
  const id = state.partner;
  if (!id || !content || pendingNpc.has(id)) return;
  const chat = state.chats[id];
  const playerLine = { role: "user", text: content };
  let reply = replyFor(partners[id], content, chat.messages);
  if (!keepDraft) {
    chat.draft = "";
    draft.value = "";
  }

  if (npcEnabled && !wantsValley(content)) {
    pendingNpc.add(id);
    updateComposer();
    for (const button of replyChoices.children) button.disabled = true;
    document.querySelector("#current-line").textContent = partners[id].name + "在想怎么接这句话…";
    try {
      const result = await requestNpc(id, [...chat.messages, playerLine]);
      if (typeof result.text === "string" && result.text.trim()) {
        reply = { ...reply, text: result.text, choices: result.choices, source: "model" };
      }
    } catch {
      const question = /[?？]|怎么|如何|能不能|可不可以|怎么办/u.test(content);
      reply = question ? {
        role: "partner",
        text: "刚才这句没能拿到联网回复。你可以再试一次，或者先到校园资源看看能找谁聊。",
        context: conversationContext(partners[id], chat.messages),
        source: "fallback"
      } : { ...reply, source: "fallback" };
    } finally {
      pendingNpc.delete(id);
    }
  }

  chat.messages.push(playerLine, reply);
  saveState();
  if (state.partner === id) {
    updateComposer();
    [playerLine, reply].forEach(appendMessage);
    renderCurrentLine();
    npcNotice.textContent = reply.source === "fallback"
      ? "联网回复暂不可用。"
      : npcEnabled ? "联网回复会把最近的对话发给模型服务。请使用虚构内容。"
        : "对话为预设演示。";
  }
}

function campusTopic(text) {
  return campusTopics.find(([, words]) => words.test(text))?.[0];
}

function conversationContext(partner, history) {
  const lastReply = history.at(-1);
  const previousUser = history.at(-2);
  const previous = lastReply && Object.hasOwn(lastReply, "context") ? lastReply.context : (previousUser?.role === "user"
    ? { topic: campusTopic(previousUser.text) ?? "other", turn: 0 } : null);
  return previous && Object.hasOwn(partner.topics, previous.topic) &&
    Number.isInteger(previous.turn) && previous.turn >= 0 ? previous : null;
}

function replyFor(partner, text, history) {
  const active = conversationContext(partner, history);

  if (wantsValley(text)) {
    return { role: "partner", text: partner.pause, map: true, context: active };
  }
  if (/只想(?:说说|吐槽)|先听我|不用(?:给|提)建议/u.test(text)) {
    return { role: "partner", text: partner.listen, context: active };
  }

  const matched = campusTopic(text);
  const changingSubject = /^(?:对了[，、,。 ]*|换个话题[，、,。 ]*|(?:我)?(?:想|还是想)聊别的|(?:我)?(?:想|还是想)(?:聊聊|说说))/u.test(text);
  // A short answer or a repeated topic word carries on the same exchange.
  // A concrete new subject or an explicit change starts another exchange.
  const followup = active && !changingSubject &&
    (!matched || matched === active.topic);
  const topic = followup ? active.topic
    : matched ?? (/焦虑|紧张|压力|慌/u.test(text) ? "worry" : "other");
  const lines = partner.topics[topic];
  const turn = followup ? Math.min(active.turn + 1, lines.length) : 0;

  const reply = followupLine(partner, topic, turn, text) ??
    (turn === lines.length ? partner.listen : lines[turn]);

  return {
    role: "partner",
    text: reply,
    map: turn === 0 && valleyTopics.has(topic),
    context: { topic, turn }
  };
}

function followupLine(partner, topic, turn, text) {
  const listening = partner === partners.moss;
  if (topic === "dorm" && turn === 1 && /还没(?:问|说|提)|没敢(?:问|说|提)|^还没[。！! ]*$/u.test(text)) {
    return listening
      ? "还没开口啊。你是在等个合适的时候，还是怕一说就弄僵？"
      : "还没开口的话，可以先发一句「我想跟你商量下晚上声音的事，你现在方便吗？」";
  }
  if (topic === "study" && turn === 1) {
    const chapter = text.match(/第[一二两三四五六七八九十百零〇0-9]{1,4}章/u)?.[0];
    if (chapter) {
      return listening
        ? `是${chapter}啊。翻到那里最容易卡在哪儿？`
        : `那先翻${chapter}，找一道你看过的例题。给它十分钟，这会儿不用管下一章。`;
    }
  }
  if (topic === "study" && turn === 2 && !listening && /(?:十|10)分钟(?:应该)?(?:行|可以|够)|^可以[。！! ]*$/u.test(text)) {
    return "行，就看十分钟。时间到了先停一下，再决定要不要接着看。";
  }
  if (topic === "presentation" && turn === 1 && /^(?:第一句|开头|刚开口)/u.test(text)) {
    return listening
      ? "是刚开口那一下啊。你是怕第一句想不起来，还是怕大家一下子都在看你？"
      : "那只练第一句。可以先对着空椅子说一遍，顺了以后再接下一句。";
  }
}

for (const button of partnerButtons) {
  button.addEventListener("click", () => {
    const id = button.dataset.characterId;
    if (id === state.partner) return;
    state.partner = id;
    writeReply.open = false;
    if (!state.chats[id].messages.length) {
      state.chats[id].messages.push({ role: "partner", text: partners[id].greeting });
    }
    renderPartner();
    if (!reducedMotion.matches) {
      document.querySelector("#portrait").animate(
        [{ opacity: .6, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 230, easing: "ease-out" }
      );
    }
    saveState();
  });
}

draft.addEventListener("input", updateDraft);
composer.addEventListener("submit", async event => {
  event.preventDefault();
  if (!draft.value.trim()) return;
  const id = state.partner;
  writeReply.open = false;
  await sendMessage(draft.value);
  if (state.partner === id && !overlay.open) replyChoices.firstElementChild?.focus({ preventScroll: true });
});
replyChoices.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = state.partner;
  await sendMessage(button.textContent, { keepDraft: true });
  if (state.partner === id && !overlay.open) replyChoices.firstElementChild?.focus({ preventScroll: true });
});

function renderGame() {
  const count = state.lamps.filter(Boolean).length;
  const exitOpen = count === lamps.length;
  const finished = state.exitReached;
  gameScene.dataset.exitOpen = String(exitOpen);
  gameScene.dataset.complete = String(finished);
  finishValley.hidden = !finished;
  restartValley.hidden = !finished;
  leaveValley.hidden = finished;
  gameControls.hidden = finished;
  for (const [index, lamp] of lamps.entries()) {
    lamp.dataset.lit = String(state.lamps[index]);
  }
  gameCount.textContent = count + " / " + lamps.length;
  for (const label of valleyProgress) {
    label.textContent = exitOpen ? (finished ? "已经走到出口" : "三盏灯已点亮，出口已开放") :
      "已点亮 " + count + " / " + lamps.length + " 盏";
  }
  if (finished) {
    gameStatus.textContent = "你走到了出口。可以回到原来的对话了。";
  } else if (exitOpen) {
    gameStatus.textContent = "三盏路灯都亮了。出口已开放，走到出口就能返回。";
  } else if (count) {
    gameStatus.textContent = "这里的雾散开了。还有 " + (lamps.length - count) + " 盏灯。";
  } else {
    gameStatus.textContent = "从谷口出发，绕过障碍，走到一盏路灯旁。";
  }
  enterGame.title = exitOpen ? (finished ? "已到达出口" : "出口已开放") : "已点亮 " + count + " 盏路灯";
  renderValleyView();
}

function clearFog() {
  cancelAnimationFrame(fogFrame);
  const start = performance.now();
  const before = [...fogDensity];
  function paint(time) {
    const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, time - start) / 700);
    state.lamps.forEach((lit, index) => {
      if (lit) fogDensity[index] = before[index] * (1 - progress) ** 2;
    });
    drawValley(gameArt, state.lamps, fogDensity, camera);
    if (progress < 1) fogFrame = requestAnimationFrame(paint);
  }
  fogFrame = requestAnimationFrame(paint);
}

restartValley.addEventListener("click", () => {
  pauseValley();
  cancelAnimationFrame(fogFrame);
  fogDensity.fill(1);
  state.lamps.fill(false);
  state.valleyPosition = { x: valleyStart.x, y: valleyStart.y };
  state.exitReached = false;
  saveState();
  renderGame();
  renderWalker();
  gameControls.querySelector('[data-move="up"]').focus({ preventScroll: true });
});

function renderWalker(walking = false) {
  valleyPlayer.dataset.walking = String(walking);
  renderValleyView();
}

function renderValleyView() {
  const point = state.valleyPosition;
  const { width, height } = valleyView;
  camera = {
    x: Math.max(0, Math.min(valleyWorld.width - width, point.x - width * .48)),
    y: Math.max(0, Math.min(valleyWorld.height - height, point.y - height * .56))
  };
  placeOnMap(valleyPlayer, point);
  lamps.forEach((lamp, index) => placeOnMap(lamp, lampPositions[index], true));
  placeOnMap(valleyExit, { x: routeExit.x, y: routeExit.y - 33 }, true);
  drawValley(gameArt, state.lamps, fogDensity, camera);
}

function placeOnMap(element, point, hideOutside = false) {
  const x = point.x - camera.x;
  const y = point.y - camera.y;
  element.style.left = 100 * x / valleyView.width + "%";
  element.style.top = 100 * y / valleyView.height + "%";
  if (hideOutside) {
    element.dataset.offscreen = String(x < 64 || y < 45 || x > valleyView.width - 64 || y > valleyView.height - 45);
  }
}

function gameIsOpen() {
  return overlay.open && !panels.game.node.hidden;
}

function moveWalker(dx, dy) {
  if (state.exitReached || (!dx && !dy)) return;
  const start = state.valleyPosition;
  let { x, y } = start;
  // Small collision steps keep quick taps from jumping through thin obstacles.
  const steps = Math.ceil(Math.hypot(dx, dy) / 4);
  for (let step = 0; step < steps; step += 1) {
    const nextX = x + dx / steps;
    const nextY = y + dy / steps;
    if (canStandAt(nextX, y)) x = nextX;
    if (canStandAt(x, nextY)) y = nextY;
  }
  if (x === start.x && y === start.y) {
    valleyPlayer.dataset.walking = "false";
    return;
  }
  if (x !== start.x) valleyPlayer.dataset.facing = x < start.x ? "left" : "right";
  state.valleyPosition = { x, y };
  positionDirty = true;
  renderWalker(true);

  const nearbyLamp = lampPositions.findIndex((lamp, index) =>
    !state.lamps[index] && Math.hypot(x - lamp.x, y - lamp.y) <= lampReach);
  if (nearbyLamp !== -1) {
    state.lamps[nearbyLamp] = true;
    saveState();
    renderGame();
    clearFog();
  }
  if (state.lamps.every(Boolean) && Math.hypot(x - routeExit.x, y - routeExit.y) <= exitReach) {
    state.exitReached = true;
    pauseValley();
    renderGame();
    finishValley.focus();
  }
}

function requestWalk() {
  if (!walkFrame) walkFrame = requestAnimationFrame(walk);
}

function walk(time) {
  walkFrame = 0;
  if (!gameIsOpen()) {
    pauseValley();
    return;
  }
  const step = lastStepTime === null ? 0 : Math.min(time - lastStepTime, 45) * .46;
  lastStepTime = time;
  const directions = new Set([...heldKeys.values(), ...heldPointers.values()]);
  let x = 0;
  let y = 0;
  for (const input of directions) {
    const [dx, dy] = walkDirections[input];
    x += dx;
    y += dy;
  }
  const length = Math.hypot(x, y);
  if (length) moveWalker(step * x / length, step * y / length);
  else valleyPlayer.dataset.walking = "false";
  if (heldKeys.size || heldPointers.size) requestWalk();
  else pauseValley();
}

function nudge(direction) {
  const [x, y] = walkDirections[direction];
  moveWalker(x * 18, y * 18);
  requestWalk();
}

function pauseValley() {
  cancelAnimationFrame(walkFrame);
  walkFrame = 0;
  lastStepTime = null;
  heldKeys.clear();
  heldPointers.clear();
  renderWalker();
  if (positionDirty) saveState();
}

document.addEventListener("keydown", event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (!gameIsOpen() || state.exitReached || !Object.hasOwn(movementKeys, key) ||
      event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  event.preventDefault();
  if (heldKeys.has(key)) return;
  heldKeys.set(key, movementKeys[key]);
  nudge(movementKeys[key]);
});

document.addEventListener("keyup", event => {
  heldKeys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
});

for (const control of gameControls.querySelectorAll("[data-move]")) {
  const direction = control.dataset.move;
  control.addEventListener("pointerdown", event => {
    if (!gameIsOpen() || event.button !== 0) return;
    control.setPointerCapture(event.pointerId);
    heldPointers.set(event.pointerId, direction);
    nudge(direction);
  });
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    control.addEventListener(eventName, event => heldPointers.delete(event.pointerId));
  }
  control.addEventListener("click", event => {
    if (gameIsOpen() && event.detail === 0) nudge(direction);
  });
}

window.addEventListener("blur", pauseValley);
window.addEventListener("pagehide", pauseValley);

(() => {
  'use strict';
  const KEY = 'xinqing.walkPostcards.v1';
  const DISCOVERIES = {
    'lake-stone': { title: '湖边石阶', text: '石阶把水声切成小段，晚风替路过的人翻了一页。' },
    'bridge-chime': { title: '桥上风铃', text: '风铃响过三声，桥下的影子便多了一位同行者。' },
    'valley-lamp': { title: '谷地路灯', text: '路灯在薄雾里画了个圈，圈住了草叶和未说完的话。' },
    'night-mailbox': { title: '夜间邮筒', text: '邮筒守着安静的路口，等一封写给明天的信。' }
  };
  const POSTCARDS = {
    lake: [
      { title: '湖光邮戳', text: '把一圈涟漪寄给今天。' },
      { title: '石阶暮色', text: '在最后一缕水光里停步。' }
    ],
    bridge: [
      { title: '桥影邮戳', text: '让风铃替我们记住这座桥。' },
      { title: '彼岸晚风', text: '走过桥，也走过一段旧时光。' }
    ],
    night: [
      { title: '星夜邮戳', text: '把校园的夜装进信封。' },
      { title: '灯下寄语', text: '愿收信的人也有温柔夜色。' }
    ]
  };
  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || 'null');
      return {
        found: Object.fromEntries(Object.keys(DISCOVERIES)
          .filter(id => data?.found?.[id] === true).map(id => [id, true])),
        picks: Object.fromEntries(Object.keys(POSTCARDS)
          .filter(route => Number.isInteger(data?.picks?.[route]) &&
            Object.hasOwn(POSTCARDS[route], data.picks[route]))
          .map(route => [route, data.picks[route]]))
      };
    } catch (error) {
      return { found: {}, picks: {} };
    }
  };
  const state = read();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (error) { /* 内存回退 */ }
  };
  const setFeedback = text => {
    const node = document.getElementById('walk-feedback');
    if (node) node.textContent = text;
  };
  const renderJournal = () => {
    const list = document.getElementById('walk-notes');
    const count = document.getElementById('walk-count');
    if (!list || !count) return;
    const notes = [];
    Object.keys(DISCOVERIES).forEach(id => {
      if (state.found[id]) notes.push(DISCOVERIES[id]);
    });
    Object.keys(POSTCARDS).forEach(route => {
      const card = POSTCARDS[route][state.picks[route]];
      if (card) notes.push(card);
    });
    count.textContent = '收藏 ' + notes.length;
    list.replaceChildren();
    if (!notes.length) {
      const empty = document.createElement('li');
      empty.textContent = '还没有收藏，去校园里走走吧。';
      list.append(empty);
      return;
    }
    notes.forEach(note => {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      const text = document.createElement('span');
      title.textContent = note.title;
      text.textContent = note.text;
      item.append(title, text);
      list.append(item);
    });
  };
  window.recordWalkDiscovery = id => {
    const note = DISCOVERIES[id];
    if (!Object.hasOwn(DISCOVERIES, id)) return false;
    if (state.found[id]) {
      setFeedback('「' + note.title + '」已在手记中。');
      return false;
    }
    state.found[id] = true;
    save();
    renderJournal();
    setFeedback('已记下「' + note.title + '」。');
    return true;
  };
  window.renderWalkPostcards = (route, index) => {
    const box = document.getElementById('walk-postcards');
    if (!box) return;
    box.replaceChildren();
    if (index !== 2 || !Object.hasOwn(POSTCARDS, route)) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const heading = document.createElement('p');
    const feedback = document.createElement('p');
    heading.textContent = '走到终点，挑一张明信片收藏：';
    const picked = POSTCARDS[route][state.picks[route]];
    feedback.textContent = picked ? '当前收藏：' + picked.title : '尚未选择，可随时更换。';
    feedback.setAttribute('role', 'status');
    box.append(heading, feedback);
    POSTCARDS[route].forEach((card, cardIndex) => {
      const button = document.createElement('button');
      const title = document.createElement('strong');
      const text = document.createElement('span');
      button.type = 'button';
      button.className = 'walk-postcard';
      button.setAttribute('aria-pressed', String(state.picks[route] === cardIndex));
      title.textContent = card.title;
      text.textContent = card.text;
      button.append(title, text);
      button.addEventListener('click', () => {
        state.picks[route] = cardIndex;
        save();
        renderJournal();
        for (const option of box.querySelectorAll('.walk-postcard')) {
          option.setAttribute('aria-pressed', String(option === button));
        }
        feedback.textContent = '已收入手记 · ' + card.title;
      });
      box.append(button);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderJournal);
  else renderJournal();
})();

function openShortTrail(id, trigger) {
  const trail = shortTrails[id];
  const stops = document.querySelector("#trail-stops");
  const hero = document.querySelector("#trail-hero");
  let sceneTransition;
  const stop = document.querySelector("#trail-stop");
  const story = document.querySelector("#trail-text");
  const actions = document.querySelector("#trail-actions");
  panels.trail.title = trail.title;
  overlay.dataset.trailTheme = id;
  showPanel("trail", trigger);

  function render(index, text) {
    drawTrailScene(hero, id, index);
    sceneTransition?.cancel();
    if (index > 0 && !reducedMotion.matches) {
      sceneTransition = hero.animate(
        [{ opacity: .65, transform: "translateY(3px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 260, easing: "ease-out" }
      );
    }
    if (!stops.children.length || stops.dataset.trail !== id) {
      stops.dataset.trail = id;
      stops.replaceChildren(...trail.stops.map((name, position) => {
        const stopCard = document.createElement("figure");
        const image = document.createElement("canvas");
        image.width = 360;
        image.height = 144;
        image.setAttribute("aria-hidden", "true");
        drawTrailScene(image, id, position);
        const caption = document.createElement("figcaption");
        caption.textContent = name;
        stopCard.append(image, caption);
        return stopCard;
      }));
    }
    [...stops.children].forEach((card, position) => {
      if (index === position) card.setAttribute("aria-current", "step");
      else card.removeAttribute("aria-current");
    });
    stop.textContent = trail.stops[index];
    story.textContent = text;
    window.renderTrailActivity?.(id, index);
    window.renderWalkPostcards(id, index);
    actions.replaceChildren();
  }

  function addAction(label, next) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    button.textContent = label;
    button.addEventListener("click", next);
    actions.append(button);
  }

  render(0, trail.start);
  for (const [label, text] of trail.choices) {
    addAction(label, () => {
      render(1, text);
      addAction("继续往前走", () => {
        render(2, trail.finish);
        stop.focus({ preventScroll: true });
        overlay.scrollTop = 0;
      });
      stop.focus({ preventScroll: true });
      overlay.scrollTop = 0;
    });
  }
}

function showPanel(name, trigger) {
  if (!overlay.open) opener = trigger;
  if (name !== "game") {
    stopBreathing();
    pauseValley();
  }
  for (const [key, panel] of Object.entries(panels)) {
    panel.node.hidden = key !== name;
  }
  overlay.dataset.panel = name;
  overlayTitle.textContent = panels[name].title;
  if (!overlay.open) overlay.showModal();
  overlay.scrollTop = 0;
  overlayTitle.focus({ preventScroll: true });
  if (name === "trail") window.awardVisit(overlay.dataset.trailTheme);
  if (name === "map") window.awardVisit("valley");
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.trail) openShortTrail(button.dataset.trail, button);
  if (button.dataset.open) showPanel(button.dataset.open, button);
  if (button.matches("[data-return], .close")) {
    pauseValley();
    overlay.close();
  }
  if (button.matches("[data-focus-chat]")) {
    const target = state.partner ? replyChoices.firstElementChild : partnerButtons[0];
    target.focus();
  }
});

enterGame.addEventListener("click", () => showPanel("game"));
document.querySelector("#back-map").addEventListener("click", () => {
  showPanel("map");
  enterGame.focus({ preventScroll: true });
});
overlay.addEventListener("cancel", pauseValley);
finishValley.addEventListener("click", () => {
  if (state.exitReached) overlay.close();
});
overlay.addEventListener("close", () => {
  if (overlay.open) return;
  stopBreathing();
  pauseValley();
  breathing.open = false;
  if (opener?.isConnected) opener.focus({ preventScroll: true });
});

function stopBreathing() {
  clearTimeout(breathingTimer);
  breathingTimer = undefined;
  breathingToggle.textContent = "开始呼吸提示";
  breathingStatus.textContent = "";
}

function showBreathPhase(phase = 0) {
  const cues = ["轻轻吸气", "慢慢呼气"];
  if (phase === 6) {
    stopBreathing();
    breathingStatus.textContent = "呼吸提示已结束。";
    return;
  }
  breathingStatus.textContent = cues[phase % 2];
  breathingTimer = setTimeout(() => showBreathPhase(phase + 1), 4000);
}

breathingToggle.addEventListener("click", () => {
  if (breathingTimer) {
    stopBreathing();
    breathingStatus.textContent = "呼吸提示已停止。";
  } else {
    breathingToggle.textContent = "结束呼吸提示";
    showBreathPhase();
  }
});
breathing.addEventListener("toggle", () => {
  if (!breathing.open) stopBreathing();
});

updateStorageNotice();
renderPartner();
for (const canvas of document.querySelectorAll(".map-preview")) drawValley(canvas);
renderGame();
renderWalker();


/* 到访徽章与四季同行纪念卡 */
(()=>{'use strict';const K='xq.visit.badges.v1',S={lake:['湖边长椅','湖光徽章'],bridge:['听风桥','听风徽章'],night:['夜归小径','夜归徽章'],valley:['焦虑雾谷','破雾徽章']},I=Object.keys(S),has=x=>I.includes(x);let got=[],timer;try{const a=JSON.parse(localStorage.getItem(K)||'[]');if(Array.isArray(a))got=[...new Set(a.filter(has))]}catch(e){}const save=()=>{try{localStorage.setItem(K,JSON.stringify(got))}catch(e){}};save();const clear=()=>{clearTimeout(timer);document.querySelectorAll('.visit-toast').forEach(n=>n.remove())};const notify=id=>{const d=document.querySelector('dialog[open]');if(!d)return;const p=d.querySelector(id==='valley'?'#map-panel':'#trail-panel')||d.querySelector('#trail-panel,#map-panel');if(!p)return;const n=document.createElement('p');n.className='visit-toast';n.setAttribute('role','status');n.setAttribute('aria-live','polite');n.textContent=`获得「${S[id][1]}」（${S[id][0]}）！`+(got.length===4?'已集齐 4/4，「四季同行」明信片已出现在校园散步手记顶部。':`进度 ${got.length}/4；集齐后到「校园散步手记」顶部查看「四季同行」明信片。`);p.prepend(n);timer=setTimeout(clear,7000)};const render=()=>{const book=document.querySelector('#visit-book'),count=document.querySelector('#visit-count');if(!book||!count)return;const left=I.filter(id=>!got.includes(id));count.textContent=`徽章 ${got.length}/4 · `+(left.length?`还差：${left.map(id=>S[id][0]).join('、')}`:'四季同行已解锁');book.querySelectorAll('.visit-badge').forEach(n=>{const on=got.includes(n.dataset.id);n.classList.toggle('is-got',on);n.querySelector('em').textContent=on?'已获得':'未到访';n.setAttribute('aria-label',`${S[n.dataset.id][0]}，${on?'已获得'+S[n.dataset.id][1]:'未到访'}`)});book.querySelector('#visit-reward').hidden=got.length<4};window.awardVisit=id=>{if(!has(id))return false;const fresh=!got.includes(id);if(fresh){got.push(id);save()}clear();render();if(fresh)notify(id);return fresh};const init=()=>{const pages=document.querySelector('#walk-journal .walk-pages');if(!pages)return;let book=document.querySelector('#visit-book');if(!book){book=document.createElement('section');book.id='visit-book';book.setAttribute('aria-label','到访徽章册');book.innerHTML=`<h3>四处到访徽章册</h3><p class='visit-hint'>到访四处各得一枚徽章，集齐解锁「四季同行」纪念明信片。</p><div class='visit-badges'>${I.map(id=>`<div class='visit-badge' data-id='${id}'><i class='visit-medal' aria-hidden='true'></i><b>${S[id][0]}</b><span>${S[id][1]}</span><em>未到访</em></div>`).join('')}</div><div id='visit-reward' hidden><div class='visit-card'><div class='visit-scene' aria-hidden='true'><i></i><i></i><i></i><i></i><b></b></div><div class='visit-card-copy'><strong>四季同行</strong><p>把四季走成一条回宿舍的路。</p><small>校园散步纪念明信片</small></div></div></div>`;pages.prepend(book)}let count=document.querySelector('#visit-count');if(!count){count=document.createElement('span');count.id='visit-count';count.setAttribute('aria-live','polite');document.querySelector('#walk-journal summary').append(count)}render()};document.addEventListener('close',e=>{if(e.target.tagName==='DIALOG')e.target.querySelectorAll('.visit-toast').forEach(n=>n.remove())},true);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init()})();
