(function () {
  "use strict";

  const activityStop = 1;
  const challengeStop = 2;
  const sessions = {
    night: { trust: 0, lastAction: "" },
    bridge: { presses: 0, shape: 0 },
    lake: { round: 0, found: [] }
  };
  const challengeSessions = {
    lake: {
      open: false,
      skipped: false,
      round: 0,
      step: 0,
      boatX: 50,
      boatY: 88,
      result: "idle",
      feedback: ""
    },
    bridge: {
      open: false,
      skipped: false,
      round: 0,
      input: [],
      demoVisible: true,
      lastColor: -1,
      result: "idle",
      feedback: ""
    },
    night: {
      open: false,
      skipped: false,
      round: 0,
      found: [],
      lastSpot: "",
      result: "idle",
      feedback: ""
    }
  };

  const lakeRounds = [
    [
      { x: 18, y: 66, label: "左边水纹" },
      { x: 52, y: 38, label: "中间水纹" },
      { x: 81, y: 70, label: "右边水纹" }
    ],
    [
      { x: 27, y: 36, label: "左上水纹" },
      { x: 61, y: 72, label: "中间偏右水纹" },
      { x: 84, y: 34, label: "右上水纹" }
    ],
    [
      { x: 14, y: 48, label: "最左边水纹" },
      { x: 45, y: 74, label: "下方水纹" },
      { x: 73, y: 46, label: "右边水纹" }
    ]
  ];

  const paperBoatRoutes = [
    [0, 2, 1],
    [2, 0, 2],
    [1, 0, 2]
  ];
  const paperBoatLanes = [
    { id: "left", name: "左边", x: 18 },
    { id: "middle", name: "中间", x: 50 },
    { id: "right", name: "右边", x: 82 }
  ];
  const paperBoatPositions = ["下方泊位", "第一处航标", "第二处航标", "芦苇湾"];
  const paperBoatHeights = [88, 64, 42, 18];

  const windChimeColors = [
    { id: "cyan", name: "青铃", shape: "圆形" },
    { id: "amber", name: "黄铃", shape: "方形" },
    { id: "pink", name: "粉铃", shape: "三角" }
  ];
  const windChimeSequences = [
    [0, 2, 1, 0],
    [2, 1, 0, 2],
    [1, 0, 1, 2],
    [0, 1, 2, 1]
  ];

  const pawSpots = [
    { id: "doorplate", label: "门牌", x: 18, y: 28 },
    { id: "lamp", label: "灯柱", x: 50, y: 24 },
    { id: "steps", label: "台阶", x: 82, y: 30 },
    { id: "bench", label: "长椅", x: 18, y: 72 },
    { id: "planter", label: "花坛", x: 50, y: 74 },
    { id: "bin", label: "垃圾桶", x: 82, y: 70 }
  ];
  const pawRounds = [
    [
      { spot: "lamp", clue: "灯柱根部有一串湿脚印。" },
      { spot: "bench", clue: "长椅下方，爪印朝前。" },
      { spot: "bin", clue: "垃圾桶旁，两枚印子叠在一起。" },
      { spot: "doorplate", clue: "门牌旁，最后一串最清楚。" }
    ],
    [
      { spot: "planter", clue: "花坛靠路的一边有新泥。" },
      { spot: "steps", clue: "台阶转角留着一枚小爪印。" },
      { spot: "doorplate", clue: "门牌下方有四个浅浅的圆点。" },
      { spot: "bin", clue: "垃圾桶背后，爪印朝宿舍方向。" }
    ],
    [
      { spot: "bench", clue: "长椅脚边粘着一点湿泥。" },
      { spot: "doorplate", clue: "门牌旁边，爪印比别处大一些。" },
      { spot: "planter", clue: "花坛边有一串连续的小印子。" },
      { spot: "steps", clue: "台阶最下面，爪印消失在转角。" }
    ]
  ];

  const challengeMeta = {
    lake: {
      id: "paper-boat",
      title: "湖边纸船",
      summary: "可选挑战：分三段给纸船选水道，看它被水草挡住或驶到下一处航标。",
      label: "湖边纸船选水道挑战"
    },
    bridge: {
      id: "wind-chimes",
      title: "桥上三色风铃",
      summary: "可选挑战：记住三色风铃的示范顺序，再按同样的顺序复现。",
      label: "桥上三色风铃顺序挑战"
    },
    night: {
      id: "paw-prints",
      title: "夜归找爪印",
      summary: "可选挑战：每次读一条线索，在小路的不同位置找出猫爪印。",
      label: "夜归小径找猫爪印挑战"
    }
  };

  function make(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function makeButton(className, label) {
    const button = make("button", className, label);
    button.type = "button";
    return button;
  }

  function makeCard(routeId, title, instruction) {
    const card = make("section", `trail-activity-card trail-activity-${routeId}`);
    const heading = make("h4", "trail-activity-title", title);
    const copy = make("p", "trail-activity-copy", instruction);
    card.append(heading, copy);
    return card;
  }

  function makeChallengeCard(routeId) {
    const meta = challengeMeta[routeId];
    const card = makeCard(routeId, meta.title, meta.summary);
    card.classList.add("trail-challenge-card");
    card.dataset.challenge = meta.id;
    card.querySelector(".trail-activity-title").tabIndex = -1;
    return card;
  }

  function focusChallengeTitle(host) {
    host.querySelector(".trail-activity-title")?.focus();
  }

  function renderChallengeGate(host, routeId) {
    const session = challengeSessions[routeId];
    const card = makeChallengeCard(routeId);
    card.dataset.challengeState = session.skipped ? "skipped" : "collapsed";
    const status = make("p", "trail-challenge-gate-status");
    status.setAttribute("role", "status");
    status.textContent = session.skipped
      ? "已跳过，不影响这条路线。想玩时可以重新打开。"
      : "挑战默认收起，不会挤占路线内容。";
    const actions = make("div", "trail-activity-actions trail-challenge-actions");
    const openButton = makeButton(
      "trail-activity-button trail-challenge-open",
      session.skipped ? "重新打开挑战" : "开始挑战"
    );
    openButton.dataset.action = "open-challenge";
    openButton.addEventListener("click", () => {
      session.open = true;
      session.skipped = false;
      renderChallenge(host, routeId);
      focusChallengeTitle(host);
    });
    actions.append(openButton);
    if (!session.skipped) {
      const skipButton = makeButton("trail-activity-button trail-challenge-skip", "跳过挑战");
      skipButton.dataset.action = "skip-challenge";
      skipButton.addEventListener("click", () => {
        session.open = false;
        session.skipped = true;
        renderChallengeGate(host, routeId);
        host.querySelector('[data-action="open-challenge"]')?.focus();
      });
      actions.append(skipButton);
    }
    card.append(status, actions);
    host.replaceChildren(card);
  }

  function makeChallengeControls(options) {
    const actions = make("div", "trail-activity-actions trail-challenge-actions");
    const resetButton = makeButton("trail-activity-button trail-activity-reset", options.resetLabel);
    resetButton.dataset.action = "reset-challenge";
    resetButton.addEventListener("click", options.reset);
    actions.append(resetButton);
    if (options.replayLabel) {
      const replayButton = makeButton("trail-activity-button trail-challenge-replay", options.replayLabel);
      replayButton.dataset.action = "replay-challenge";
      replayButton.addEventListener("click", options.replay);
      actions.append(replayButton);
    }
    const skipButton = makeButton("trail-activity-button trail-challenge-skip", "跳过挑战");
    skipButton.dataset.action = "skip-challenge";
    skipButton.addEventListener("click", options.skip);
    actions.append(skipButton);
    return actions;
  }

  function resetPaperBoat(session, advance) {
    if (advance) session.round += 1;
    session.step = 0;
    session.boatX = 50;
    session.boatY = paperBoatHeights[0];
    session.result = "idle";
    session.feedback = "";
  }

  function renderPaperBoat(host) {
    const session = challengeSessions.lake;
    const route = paperBoatRoutes[session.round % paperBoatRoutes.length];
    const complete = session.step >= route.length;
    const card = makeChallengeCard("lake");
    card.querySelector(".trail-activity-copy").textContent =
      "分三段给纸船选水道。每选一次，纸船会移到对应位置；被水草挡住时不会前进。";

    const water = make("div", "paper-boat-water");
    water.setAttribute("role", "img");
    water.setAttribute(
      "aria-label",
      `纸船现在在${paperBoatPositions[session.step]}，${paperBoatLanes.find(lane => lane.x === session.boatX)?.name || "中间"}一侧`
    );
    paperBoatLanes.forEach(lane => {
      const channel = make("span", "paper-boat-channel");
      channel.dataset.lane = lane.id;
      channel.style.setProperty("--lane-x", `${lane.x}%`);
      channel.setAttribute("aria-hidden", "true");
      water.append(channel);
    });
    [30, 53, 76].forEach((height, index) => {
      const marker = make("span", "paper-boat-marker");
      marker.style.setProperty("--marker-y", `${height}%`);
      marker.textContent = String(index + 1);
      marker.setAttribute("aria-hidden", "true");
      water.append(marker);
    });
    const boat = make("span", "paper-boat");
    boat.dataset.state = session.result;
    boat.style.setProperty("--boat-x", `${session.boatX}%`);
    boat.style.setProperty("--boat-y", `${session.boatY}%`);
    boat.setAttribute("aria-hidden", "true");
    water.append(boat);

    const progress = make("ol", "trail-challenge-progress");
    progress.setAttribute("aria-label", "纸船航段");
    route.forEach((laneIndex, index) => {
      const item = make("li", "", `第 ${index + 1} 段`);
      item.dataset.state = index < session.step ? "done" : index === session.step ? "current" : "todo";
      if (index < session.step) item.setAttribute("aria-label", `第 ${index + 1} 段已完成`);
      progress.append(item);
    });

    const status = make("p", "trail-challenge-status paper-boat-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = session.feedback || "纸船停在下方泊位。第 1 段该走哪条水道？";

    const lanes = make("div", "trail-challenge-options paper-boat-options");
    lanes.setAttribute("role", "group");
    lanes.setAttribute("aria-label", "选择纸船水道");
    paperBoatLanes.forEach((lane, laneIndex) => {
      const button = makeButton("trail-activity-button paper-boat-lane", `${lane.name}水道`);
      button.dataset.lane = lane.id;
      button.disabled = complete;
      button.addEventListener("click", () => {
        const currentStep = session.step;
        const fromPosition = paperBoatPositions[currentStep];
        session.boatX = lane.x;
        if (laneIndex === route[currentStep]) {
          session.step += 1;
          session.boatY = paperBoatHeights[session.step];
          session.result = "correct";
          session.feedback = session.step === route.length
            ? "纸船穿过三段水道，停在芦苇湾。可以换一条水流再玩。"
            : `第 ${currentStep + 1} 段选${lane.name}水道，纸船从${fromPosition}驶到了${paperBoatPositions[session.step]}。`;
        } else {
          session.result = "wrong";
          session.feedback =
            `纸船移到${fromPosition}的${lane.name}，被水草挡住，没有前进。`;
        }
        renderPaperBoat(host);
        const nextButton = host.querySelector(`[data-lane="${lane.id}"]`);
        if (nextButton && !nextButton.disabled) nextButton.focus();
        else host.querySelector('[data-action="replay-challenge"]')?.focus();
      });
      lanes.append(button);
    });

    const controls = makeChallengeControls({
      resetLabel: "重置本局",
      reset: () => {
        resetPaperBoat(session, false);
        renderPaperBoat(host);
        host.querySelector('[data-lane="left"]')?.focus();
      },
      replayLabel: complete ? "换一条水流" : "",
      replay: () => {
        resetPaperBoat(session, true);
        renderPaperBoat(host);
        host.querySelector('[data-lane="left"]')?.focus();
      },
      skip: () => {
        session.open = false;
        session.skipped = true;
        renderChallengeGate(host, "lake");
        host.querySelector('[data-action="open-challenge"]')?.focus();
      }
    });

    card.append(water, progress, status, lanes, controls);
    host.replaceChildren(card);
  }

  function resetWindChimes(session, advance) {
    if (advance) session.round += 1;
    session.input = [];
    session.demoVisible = true;
    session.lastColor = -1;
    session.result = "idle";
    session.feedback = "";
  }

  function renderWindChimes(host) {
    const session = challengeSessions.bridge;
    const sequence = windChimeSequences[session.round % windChimeSequences.length];
    const complete = session.input.length >= sequence.length;
    const card = makeChallengeCard("bridge");
    card.querySelector(".trail-activity-copy").textContent =
      "先看示范顺序，再按同样顺序点三色风铃。不用听声音，也没有计时。";

    const demo = make("div", "wind-chime-demo");
    demo.hidden = !session.demoVisible;
    const demoTitle = make("p", "wind-chime-demo-title", "示范顺序");
    const demoList = make("ol", "wind-chime-demo-list");
    demoList.setAttribute("aria-label", "风铃示范顺序");
    sequence.forEach(colorIndex => {
      const color = windChimeColors[colorIndex];
      const item = make("li", `wind-chime-token is-${color.id}`);
      const shape = make("span", "wind-chime-shape");
      shape.setAttribute("aria-hidden", "true");
      item.append(shape, make("span", "", color.name));
      demoList.append(item);
    });
    demo.append(demoTitle, demoList);

    const answer = make("ol", "wind-chime-answer");
    answer.setAttribute("aria-label", "你的复现进度");
    sequence.forEach((colorIndex, index) => {
      const entered = session.input[index];
      const item = make("li");
      if (entered === undefined) {
        item.textContent = `${index + 1} 待选`;
        item.dataset.state = index === session.input.length ? "current" : "todo";
      } else {
        const color = windChimeColors[entered];
        item.textContent = `${index + 1} ${color.name}`;
        item.dataset.state = "done";
        item.dataset.color = color.id;
      }
      answer.append(item);
    });

    const status = make("p", "trail-challenge-status wind-chime-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = session.feedback || "示范顺序已显示。记住后可以收起，再按顺序点风铃。";

    const watchButton = makeButton(
      "trail-activity-button wind-chime-watch",
      session.demoVisible ? "收起顺序" : "重看顺序"
    );
    watchButton.dataset.action = session.demoVisible ? "hide-sequence" : "watch-sequence";
    watchButton.addEventListener("click", () => {
      session.demoVisible = !session.demoVisible;
      session.feedback = session.demoVisible
        ? "示范顺序已重新显示，可以随时再看。"
        : "示范顺序已收起。按记住的顺序点风铃。";
      renderWindChimes(host);
      host.querySelector(".wind-chime-watch")?.focus();
    });

    const chimes = make("div", "trail-challenge-options wind-chime-options");
    chimes.setAttribute("role", "group");
    chimes.setAttribute("aria-label", "三色风铃");
    windChimeColors.forEach((color, colorIndex) => {
      const button = makeButton("trail-activity-button wind-chime-button", "");
      button.classList.add(`is-${color.id}`);
      button.dataset.chime = color.id;
      button.dataset.result = session.lastColor === colorIndex ? session.result : "idle";
      button.disabled = complete;
      button.setAttribute("aria-label", `${color.name}，${color.shape}`);
      const shape = make("span", "wind-chime-shape");
      shape.setAttribute("aria-hidden", "true");
      button.append(shape, make("span", "", color.name));
      button.addEventListener("click", () => {
        const position = session.input.length;
        const expected = sequence[position];
        session.lastColor = colorIndex;
        session.demoVisible = false;
        if (colorIndex === expected) {
          session.input.push(colorIndex);
          session.result = "correct";
          session.feedback = session.input.length === sequence.length
            ? "四步顺序都对了，风铃按你的节奏响完了。可以换一串再玩。"
            : `第 ${position + 1} 步正确，是${color.name}。接着点第 ${position + 2} 步。`;
        } else {
          session.result = "wrong";
          session.feedback =
            `第 ${position + 1} 步不对，这里应先点${windChimeColors[expected].name}。前面正确的 ${position} 步已保留。`;
        }
        renderWindChimes(host);
        const nextButton = host.querySelector(`[data-chime="${color.id}"]`);
        if (nextButton && !nextButton.disabled) nextButton.focus();
        else host.querySelector('[data-action="replay-challenge"]')?.focus();
      });
      chimes.append(button);
    });

    const controls = makeChallengeControls({
      resetLabel: "重置本局",
      reset: () => {
        resetWindChimes(session, false);
        renderWindChimes(host);
        host.querySelector('[data-chime="cyan"]')?.focus();
      },
      replayLabel: complete ? "换一串风铃" : "",
      replay: () => {
        resetWindChimes(session, true);
        renderWindChimes(host);
        host.querySelector('[data-chime="cyan"]')?.focus();
      },
      skip: () => {
        session.open = false;
        session.skipped = true;
        renderChallengeGate(host, "bridge");
        host.querySelector('[data-action="open-challenge"]')?.focus();
      }
    });

    card.append(demo, watchButton, answer, status, chimes, controls);
    host.replaceChildren(card);
  }

  function resetPawPrints(session, advance) {
    if (advance) session.round += 1;
    session.found = [];
    session.lastSpot = "";
    session.result = "idle";
    session.feedback = "";
  }

  function makePawIcon() {
    const icon = make("span", "paw-print-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `
      <svg viewBox="0 0 48 48" focusable="false">
        <ellipse cx="24" cy="31" rx="10" ry="8"></ellipse>
        <circle cx="10" cy="20" r="5"></circle>
        <circle cx="19" cy="12" r="5"></circle>
        <circle cx="29" cy="12" r="5"></circle>
        <circle cx="38" cy="20" r="5"></circle>
      </svg>`;
    return icon;
  }

  function renderPawPrints(host) {
    const session = challengeSessions.night;
    const round = pawRounds[session.round % pawRounds.length];
    const complete = session.found.length >= round.length;
    const currentClue = round[session.found.length];
    const card = makeChallengeCard("night");
    card.querySelector(".trail-activity-copy").textContent =
      "每次读一条线索，在小路的不同位置点出猫爪印。找齐四处就算完成。";

    const clue = make("p", "paw-print-clue");
    clue.setAttribute("role", "status");
    clue.setAttribute("aria-live", "polite");
    clue.textContent = complete
      ? "四处爪印都找到了。"
      : `线索 ${session.found.length + 1} / ${round.length}：${currentClue.clue}`;

    const scene = make("div", "paw-print-scene");
    scene.setAttribute("role", "group");
    scene.setAttribute("aria-label", "夜归小径上的六个位置");
    const path = make("span", "paw-print-path");
    path.setAttribute("aria-hidden", "true");
    scene.append(path);
    pawSpots.forEach(spot => {
      const found = session.found.includes(spot.id);
      const button = makeButton("paw-print-spot", "");
      button.dataset.spot = spot.id;
      button.dataset.found = String(found);
      button.dataset.result = session.lastSpot === spot.id ? session.result : "idle";
      button.style.setProperty("--spot-x", `${spot.x}%`);
      button.style.setProperty("--spot-y", `${spot.y}%`);
      button.setAttribute("aria-label", `${spot.label}${found ? "，已找到猫爪印" : ""}`);
      button.setAttribute("aria-pressed", String(found));
      button.append(makePawIcon(), make("span", "paw-print-label", spot.label));
      button.addEventListener("click", () => {
        if (found) {
          session.lastSpot = spot.id;
          session.result = "correct";
          session.feedback = `${spot.label}这处已经找到了，看看当前线索指向哪里。`;
        } else if (currentClue && spot.id === currentClue.spot) {
          session.found.push(spot.id);
          session.lastSpot = spot.id;
          session.result = "correct";
          session.feedback = session.found.length === round.length
            ? "四处爪印连成一条回宿舍的小路。可以换一组线索再找。"
            : `${spot.label}找到了猫爪印。下一条线索已经出现。`;
        } else {
          session.lastSpot = spot.id;
          session.result = "wrong";
          session.feedback = `${spot.label}这里没有爪印。当前线索还没有解开。`;
        }
        renderPawPrints(host);
        host.querySelector(`[data-spot="${spot.id}"]`)?.focus();
      });
      scene.append(button);
    });

    const progress = make("p", "trail-challenge-progress paw-print-progress");
    progress.textContent = `已找到 ${session.found.length} / ${round.length} 处`;
    const status = make("p", "trail-challenge-status paw-print-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = session.feedback || "先读线索，再点场景里最符合的位置。";

    const controls = makeChallengeControls({
      resetLabel: "重置本局",
      reset: () => {
        resetPawPrints(session, false);
        renderPawPrints(host);
        host.querySelector('[data-spot="doorplate"]')?.focus();
      },
      replayLabel: complete ? "换一组线索" : "",
      replay: () => {
        resetPawPrints(session, true);
        renderPawPrints(host);
        host.querySelector('[data-spot="doorplate"]')?.focus();
      },
      skip: () => {
        session.open = false;
        session.skipped = true;
        renderChallengeGate(host, "night");
        host.querySelector('[data-action="open-challenge"]')?.focus();
      }
    });

    card.append(clue, scene, progress, status, controls);
    host.replaceChildren(card);
  }

  function renderChallenge(host, routeId) {
    if (routeId === "lake") renderPaperBoat(host);
    if (routeId === "bridge") renderWindChimes(host);
    if (routeId === "night") renderPawPrints(host);
  }

  function hideActivity(host) {
    host.hidden = true;
    host.removeAttribute("data-activity");
    host.removeAttribute("aria-label");
    host.replaceChildren();
  }

  function renderNight(host) {
    const session = sessions.night;
    const card = makeCard("night", "路灯下的小猫", "它还没决定要不要靠近。你可以轻轻叫它、摸摸头，或者先蹲远一点陪着。");
    const stage = make("div", "night-pet-stage");
    const speech = make("p", "night-pet-speech");
    speech.setAttribute("role", "status");
    speech.setAttribute("aria-live", "polite");
    const pet = makeButton("night-pet", "");
    pet.setAttribute("aria-label", "摸摸路灯下的小猫");
    pet.dataset.trust = String(session.trust);
    pet.innerHTML = `
      <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">
        <ellipse class="night-pet-shadow" cx="120" cy="132" rx="74" ry="10"></ellipse>
        <path class="night-pet-tail" d="M176 112c30 2 39-18 25-31-8-7-18-1-13 8 5 8-2 14-17 12"></path>
        <ellipse class="night-pet-body" cx="121" cy="101" rx="56" ry="34"></ellipse>
        <path class="night-pet-ear" d="M78 58 84 24l25 24"></path>
        <path class="night-pet-ear" d="M158 58 151 24l-25 24"></path>
        <ellipse class="night-pet-head" cx="119" cy="70" rx="43" ry="34"></ellipse>
        <path class="night-pet-face night-pet-eyes-open" d="M99 68h1M138 68h1"></path>
        <path class="night-pet-face night-pet-eyes-happy" d="M94 70c4-6 9-6 13 0M131 70c4-6 9-6 13 0"></path>
        <path class="night-pet-face" d="M116 79c2 3 5 3 7 0M114 86c3 3 8 3 11 0"></path>
        <ellipse class="night-pet-paw" cx="96" cy="126" rx="14" ry="8"></ellipse>
        <ellipse class="night-pet-paw" cx="144" cy="126" rx="14" ry="8"></ellipse>
      </svg>`;
    const closeness = make("div", "night-pet-closeness");
    const closenessLabel = make("span", "", "愿意靠近");
    const closenessDots = make("span", "night-pet-dots");
    closenessDots.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 5; index += 1) closenessDots.append(make("i"));
    closeness.append(closenessLabel, closenessDots);
    stage.append(speech, pet, closeness);

    const actions = make("div", "trail-activity-actions");
    actions.setAttribute("role", "group");
    actions.setAttribute("aria-label", "和小猫互动");
    const callButton = makeButton("trail-activity-button", "轻轻叫它");
    const petButton = makeButton("trail-activity-button", "摸摸头");
    const sitButton = makeButton("trail-activity-button", "蹲下陪着");
    const resetButton = makeButton("trail-activity-button trail-activity-reset", "重新遇见它");
    resetButton.hidden = session.trust < 5;
    actions.append(callButton, petButton, sitButton, resetButton);
    card.append(stage, actions);

    const messages = {
      start: [
        "它缩在灯影边，耳朵朝你这边转了一下。",
        "它抬头看了看你，又把爪子往回收了收。",
        "它没有再往后躲，尾巴尖轻轻拍着地面。",
        "它往前挪了半步，喉咙里冒出一点咕噜声。",
        "它把下巴搁在前爪上，眼睛慢慢眯了起来。",
        "它蹭到了你的鞋边，安安静静地待着。"
      ],
      call: [
        "你轻轻「咪」了一声。它没跑，尾巴尖动了动。",
        "它也跟着回了一声很短的声音。",
        "它歪了歪头，像是在等你再叫一次。",
        "它朝你走近一点，咕噜声清楚了一些。",
        "它把脑袋往你手边送，继续咕噜着。"
      ],
      pet: [
        "你的手刚伸过去，它先往后缩了一下。",
        "指尖碰到头顶，它眨了眨眼，没有躲开。",
        "它顺着你的手蹭了一下，毛茸茸的。",
        "它把耳朵压低了一点，像是在说可以继续。",
        "它用额头顶了顶你的手心。"
      ],
      sit: [
        "你蹲远了一点。它把爪子收好，朝你眨了眨眼。",
        "你没有催它。它自己转了个方向，正对着你。",
        "它慢慢趴下来，和你一起看着路灯。",
        "它打了个小小的哈欠，尾巴绕到了身前。",
        "它挪到离你更近的位置，安静地陪着。"
      ]
    };

    function refresh() {
      pet.dataset.trust = String(session.trust);
      closenessDots.dataset.level = String(session.trust);
      closeness.setAttribute("aria-label", `愿意靠近 ${session.trust} / 5`);
      resetButton.hidden = session.trust < 5;
    }

    function interact(action) {
      const pool = messages[action];
      const before = session.trust;
      session.trust = Math.min(5, session.trust + 1);
      session.lastAction = action;
      speech.textContent = pool[Math.min(before, pool.length - 1)];
      pet.dataset.reaction = action;
      pet.classList.remove("is-reacting");
      void pet.offsetWidth;
      pet.classList.add("is-reacting");
      refresh();
    }

    pet.addEventListener("click", () => interact("pet"));
    callButton.addEventListener("click", () => interact("call"));
    petButton.addEventListener("click", () => interact("pet"));
    sitButton.addEventListener("click", () => interact("sit"));
    resetButton.addEventListener("click", () => {
      session.trust = 0;
      session.lastAction = "";
      speech.textContent = messages.start[0];
      refresh();
      callButton.focus();
    });

    speech.textContent = messages.start[session.trust];
    refresh();
    host.replaceChildren(card);
  }

  function renderBridge(host) {
    const session = sessions.bridge;
    const goal = 8;
    const card = makeCard("bridge", "赛博捏捏", "那句没说出口的话，先捏成一颗会回弹的小团。每捏一下，它就松一点。");
    const stage = make("div", "cyber-squish-stage");
    const squish = makeButton("cyber-squish", "");
    squish.setAttribute("aria-label", "捏一下赛博团子");
    const body = make("span", "cyber-squish-body");
    const face = make("span", "cyber-squish-face");
    const pixels = make("span", "cyber-squish-pixels");
    body.append(face, pixels);
    squish.append(body);
    const status = make("p", "cyber-squish-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const meter = make("div", "cyber-squish-meter");
    meter.setAttribute("role", "progressbar");
    meter.setAttribute("aria-label", "还憋着的气");
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", String(goal));
    const cells = make("span", "cyber-squish-cells");
    cells.setAttribute("aria-hidden", "true");
    for (let index = 0; index < goal; index += 1) cells.append(make("i"));
    meter.append(cells);
    stage.append(squish, meter, status);

    const resetButton = makeButton("trail-activity-button trail-activity-reset", "换一颗再捏");
    resetButton.hidden = session.presses < goal;
    card.append(stage, resetButton);

    function refresh() {
      const remaining = goal - session.presses;
      squish.dataset.shape = String(session.shape);
      squish.dataset.released = String(remaining === 0);
      meter.setAttribute("aria-valuenow", String(remaining));
      cells.dataset.remaining = String(remaining);
      resetButton.hidden = remaining > 0;
      squish.setAttribute("aria-label", remaining === 0 ? "已经捏松的赛博团子" : "捏一下赛博团子");
      if (remaining === 0) {
        status.textContent = "捏扁了，手心也跟着松下来。那句话可以先留在这里。";
      } else if (remaining <= 3) {
        status.textContent = `再捏 ${remaining} 下，它就松开了。`;
      } else {
        status.textContent = `还憋着 ${remaining} 格。`;
      }
    }

    function press() {
      if (session.presses >= goal) {
        status.textContent = "它已经松开了。可以换一颗再捏，也可以继续往前。";
        return;
      }
      session.presses += 1;
      session.shape = (session.shape + 1) % 3;
      squish.classList.remove("is-squished");
      void squish.offsetWidth;
      squish.classList.add("is-squished");
      refresh();
    }

    squish.addEventListener("pointermove", event => {
      const bounds = squish.getBoundingClientRect();
      squish.style.setProperty("--press-x", `${event.clientX - bounds.left}px`);
      squish.style.setProperty("--press-y", `${event.clientY - bounds.top}px`);
    });
    squish.addEventListener("click", press);
    resetButton.addEventListener("click", () => {
      session.presses = 0;
      session.shape = 0;
      squish.classList.remove("is-squished");
      refresh();
      squish.focus();
    });

    refresh();
    host.replaceChildren(card);
  }

  function renderLake(host) {
    const session = sessions.lake;
    const ripples = lakeRounds[session.round % lakeRounds.length];
    const card = makeCard("lake", "湖面观察", "不用赶时间。点出水面上的三圈水纹，看它们慢慢散开。");
    const surface = make("div", "lake-ripple-surface");
    surface.setAttribute("role", "group");
    surface.setAttribute("aria-label", "水面上的水纹");
    const reflection = make("span", "lake-ripple-reflection");
    reflection.setAttribute("aria-hidden", "true");
    surface.append(reflection);
    const status = make("p", "lake-ripple-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const resetButton = makeButton("trail-activity-button trail-activity-reset", "换一片水面");
    resetButton.hidden = session.found.length < ripples.length;

    function refresh() {
      const foundCount = session.found.length;
      status.textContent = foundCount === ripples.length
        ? "三圈水纹都找到了。水面安静下来，长椅这边也没那么闷了。"
        : `找到了 ${foundCount} / ${ripples.length} 圈。`;
      resetButton.hidden = foundCount < ripples.length;
    }

    ripples.forEach((ripple, index) => {
      const target = makeButton("lake-ripple", "");
      target.style.setProperty("--ripple-x", `${ripple.x}%`);
      target.style.setProperty("--ripple-y", `${ripple.y}%`);
      target.setAttribute("aria-label", ripple.label);
      target.setAttribute("aria-pressed", String(session.found.includes(index)));
      target.dataset.found = String(session.found.includes(index));
      target.append(make("span"), make("span"), make("span"));
      target.addEventListener("click", () => {
        if (session.found.includes(index)) {
          status.textContent = "这圈水纹已经找到了，看看另一处。";
          return;
        }
        session.found.push(index);
        target.dataset.found = "true";
        target.setAttribute("aria-pressed", "true");
        refresh();
      });
      surface.append(target);
    });

    resetButton.addEventListener("click", () => {
      session.round += 1;
      session.found = [];
      renderLake(host);
      const firstRipple = host.querySelector(".lake-ripple");
      if (firstRipple) firstRipple.focus();
    });

    card.append(surface, status, resetButton);
    refresh();
    host.replaceChildren(card);
  }

  function renderTrailActivity(routeId, stopIndex) {
    const host = document.querySelector("#trail-activity");
    if (!host) return false;
    const hasActivity = stopIndex === activityStop && Object.hasOwn(sessions, routeId);
    const hasChallenge = stopIndex === challengeStop && Object.hasOwn(challengeSessions, routeId);
    if (!hasActivity && !hasChallenge) {
      hideActivity(host);
      return false;
    }

    host.hidden = false;
    host.dataset.activity = routeId;
    host.dataset.activityStop = String(stopIndex);
    host.removeAttribute("data-challenge");
    const labels = {
      night: "夜归小径的小猫互动",
      bridge: "听风桥的赛博捏捏",
      lake: "湖边长椅的水纹观察"
    };
    if (hasChallenge) {
      host.dataset.challenge = challengeMeta[routeId].id;
      host.setAttribute("aria-label", challengeMeta[routeId].label);
      if (challengeSessions[routeId].open) renderChallenge(host, routeId);
      else renderChallengeGate(host, routeId);
      return true;
    }

    host.setAttribute("aria-label", labels[routeId]);

    if (routeId === "night") renderNight(host);
    if (routeId === "bridge") renderBridge(host);
    if (routeId === "lake") renderLake(host);
    return true;
  }

  window.renderTrailActivity = renderTrailActivity;
})();
