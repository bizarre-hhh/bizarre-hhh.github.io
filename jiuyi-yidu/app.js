(() => {
  "use strict";

  // =========================================================================
  // 1. 截图素材元数据（均来自 main 分支已脱敏/合成验收材料）
  // =========================================================================
  const GALLERY_ITEMS = [
    {
      src: "./assets/screen-capture-guide.png",
      title: "01 · 拍前引导：把单子从上到下拍全",
      caption: "拍前三步提示：拍全表头、放平单子、避开反光与手指遮挡，并列大按钮提供拍摄与相册选择。",
      fit: "cover"
    },
    {
      src: "./assets/screen-flag-label.png",
      title: "02 · 结果解读与来源：偏高提醒 + 判断依据",
      caption: "偏高项以砖红徽标提示，附通俗解释与温和注意事项；单据未印箭头时明示「按参考区间推断」，底部列出《临床检验操作规程》与 MedlinePlus 出处。",
      fit: "contain"
    },
    {
      src: "./assets/screen-anchor.png",
      title: "03 · 原文锚定：点「看原文」框出对应行",
      caption: "每条解释绑定原图坐标，点击「看原文」即在原单据上高亮这一行并放大展示，可随时核对。",
      fit: "contain"
    },
    {
      src: "./assets/screen-detail-tip.png",
      title: "04 · 记录详情快照与日常提醒",
      caption: "保留保存当时的文字解释快照，不随术语库更新而漂移；底部展示页面级日常提醒与一页纸入口。",
      fit: "cover"
    },
    {
      src: "./assets/screen-trend.png",
      title: "05 · 指标 3 / 6 / 12 个月变化趋势",
      caption: "原生 Canvas 绘制跨日期变化曲线，每个点按当次报告参考区间标色，并声明仅展示记录不用于诊断。",
      fit: "cover"
    },
    {
      src: "./assets/screen-doctor-card.png",
      title: "06 · 给医生的一页纸导出长图",
      caption: "导出仅含文字快照的 PNG 摘要图，不含原始医疗照片，方便复诊时快速向医生说明情况。",
      fit: "contain"
    }
  ];

  const HERO_SCREENS = [
    {
      galleryIndex: 0,
      caption: "拍前引导 · 三步提示拍清整张化验单",
      connector: "拍全表头 · 精准识别"
    },
    {
      galleryIndex: 1,
      caption: "结果解读 · 大字解释、来源标示与看原文",
      connector: "原文坐标回指"
    },
    {
      galleryIndex: 5,
      caption: "给医生的一页纸 · 纯文字复诊摘要长图",
      connector: "复诊摘要 · 一键导出"
    }
  ];

  // =========================================================================
  // 2. 浏览器交互演示数据（严格对齐 contracts/接口契约_v1.md）
  // =========================================================================
  const OK_ITEMS = [
    {
      id: "i1",
      name: "谷丙转氨酶",
      abbr: "ALT",
      value: "88",
      unit: "U/L",
      ref_range: "7-40",
      flag: "high",
      flag_source: "inferred",
      bbox: [120, 340, 420, 368],
      anchor_bbox: [120, 340, 1180, 368],
      explanation: "这是肝细胞里的一个酶，肝细胞受损时会漏到血里。这个数比参考范围高，建议带着单子问医生。",
      advice: "记录近期熬夜、饮酒或正在服用的药物情况，复诊时一并告诉医生。",
      kb_entry_id: "kb_0042",
      kb_source: "《临床检验操作规程》第 4 版",
      advice_source: "MedlinePlus · Liver Function Tests"
    },
    {
      id: "i2",
      name: "空腹血糖",
      abbr: "GLU",
      value: "6.8",
      unit: "mmol/L",
      ref_range: "3.9-6.1",
      flag: "high",
      flag_source: "printed",
      bbox: [120, 412, 420, 440],
      anchor_bbox: [120, 412, 1180, 440],
      explanation: "反映没吃早饭时的血液含糖量。这个数比参考范围高一些，抽血前是否吃过东西也会影响结果。",
      advice: "复诊时可以告诉医生抽血前是否空腹满 8 小时，由医生决定是否需要复查。",
      kb_entry_id: "kb_0019",
      kb_source: "《临床检验操作规程》第 4 版",
      advice_source: "MedlinePlus · Blood Glucose Test"
    },
    {
      id: "i3",
      name: "白细胞计数",
      abbr: "WBC",
      value: "5.9",
      unit: "10^9/L",
      ref_range: "3.5-9.5",
      flag: "normal",
      flag_source: "printed",
      bbox: [120, 268, 420, 292],
      anchor_bbox: [120, 268, 1180, 292],
      explanation: "白细胞是身体的防御部队，负责抵御外来病菌。您这次的数值在参考范围内。",
      advice: null,
      kb_entry_id: "kb_0001",
      kb_source: "《临床检验操作规程》第 4 版",
      advice_source: null
    },
    {
      id: "i4",
      name: "血红蛋白",
      abbr: "HGB",
      value: "130",
      unit: "g/L",
      ref_range: "130-175",
      flag: "normal",
      flag_source: "printed",
      bbox: [120, 484, 420, 512],
      anchor_bbox: [120, 484, 1180, 512],
      explanation: "血红蛋白负责把氧气运送到全身各处，这个数正好落在参考范围的下限位置。",
      advice: null,
      kb_entry_id: "kb_0057",
      kb_source: "《临床检验操作规程》第 4 版",
      advice_source: null
    }
  ];

  const REJECTED_ITEM = {
    id: "i5",
    name: "某未收录特殊指标",
    abbr: null,
    value: "12",
    unit: "U/L",
    ref_range: null,
    flag: "unknown",
    flag_source: null,
    bbox: [120, 556, 460, 584],
    anchor_bbox: null,
    explanation: null,
    advice: null,
    kb_entry_id: null,
    kb_source: null,
    advice_source: null
  };

  const ERROR_CASES = {
    too_blurry: {
      code: "too_blurry",
      badge: "too_blurry · 画面模糊或反光",
      title: "这张照片有点模糊，没看清上面的字",
      message: "这张照片太模糊，请靠近一点重拍",
      steps: [
        "把化验单平铺在桌面上，抚平折痕",
        "找亮一点的地方，稍微偏个角度避开灯光反光",
        "拿稳手机正对着单子，把最上面一行表头也拍进去"
      ]
    },
    unrecognized: {
      code: "unrecognized",
      badge: "unrecognized · 未认出文书类型",
      title: "没认出这是哪一种医疗单据",
      message: "没认出这是化验单还是说明书，请拍全整张单子再试",
      steps: [
        "确认拍摄的是化验单、药品说明书、门诊病历或出院小结",
        "把单子抬头与表格主体一起拍进取景框里",
        "尽量避开杂乱桌面背景，一次只拍一张单子"
      ]
    },
    not_supported: {
      code: "not_supported",
      badge: "not_supported · 暂不支持的版式",
      title: "这种手写或特殊版式暂时还读不准",
      message: "目前主要支持打印清楚的化验单，手写病历建议直接请医生或家人帮忙看",
      steps: [
        "为了不乱猜、不误导，遇到手写体或严重遮挡时会直接提醒您",
        "如果有打印版的检验报告单，可以换那一张再拍拍看",
        "也可以把原件带到诊室，请医生当面核对说明"
      ]
    }
  };

  // =========================================================================
  // 3. 状态变量
  // =========================================================================
  let currentMode = "ok"; // "ok" | "rejected" | "error"
  let selectedItemId = "i1";
  let currentErrorCode = "too_blurry";
  let speechRate = 1.0;
  let isSpeaking = false;
  let currentHeroIdx = 1;
  let currentLightboxIdx = 0;

  // =========================================================================
  // 4. DOM 引用
  // =========================================================================
  const heroVisualStage = document.getElementById("heroVisualStage");
  const stageConnectorLabel = document.getElementById("stageConnectorLabel");
  const heroPhoneImg = document.getElementById("heroPhoneImg");
  const heroPhoneCaption = document.getElementById("heroPhoneCaption");
  const heroPhoneScreen = document.getElementById("heroPhoneScreen");
  const heroTabs = Array.from(document.querySelectorAll(".hero-tab"));

  const modeBtns = Array.from(document.querySelectorAll(".mode-btn"));
  const demoModeHint = document.getElementById("demoModeHint");
  const sheetPaper = document.getElementById("sheetPaper");
  const sheetRowsEl = document.getElementById("sheetRows");
  const sheetErrorOverlay = document.getElementById("sheetErrorOverlay");
  const sheetErrorBadge = document.getElementById("sheetErrorBadge");
  const sheetErrorText = document.getElementById("sheetErrorText");
  const bboxReadout = document.getElementById("bboxReadout");
  const statusChip = document.getElementById("statusChip");
  const elderCard = document.getElementById("elderCard");
  const contractJson = document.getElementById("contractJson");

  const lightbox = document.getElementById("lightbox");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  // =========================================================================
  // 5. 工具函数
  // =========================================================================
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {
        // 忽略部分浏览器的静默异常
      }
    }
    isSpeaking = false;
    updateSpeakButtonUI(false);
  }

  function updateSpeakButtonUI(speaking, statusMsg) {
    const btn = document.getElementById("ttsPlayBtn");
    const statusEl = document.getElementById("ttsStatus");
    if (btn) {
      btn.classList.toggle("speaking", speaking);
      const defaultLabel = btn.dataset.defaultLabel || "听一遍";
      btn.textContent = speaking ? "停止朗读" : defaultLabel;
    }
    if (statusEl && typeof statusMsg === "string") {
      statusEl.textContent = statusMsg;
    }
  }

  function speakText(text) {
    if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance === "undefined") {
      updateSpeakButtonUI(
        false,
        "当前浏览器暂不支持离线语音合成，您可以直接对照大字号文字阅读，或在微信小程序端使用 Edge-TTS 朗读。"
      );
      return;
    }

    if (isSpeaking) {
      stopSpeech();
      updateSpeakButtonUI(false, "已停止朗读。");
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      utter.rate = speechRate;

      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const zhVoice =
        voices.find((v) => /zh[-_]CN/i.test(v.lang)) ||
        voices.find((v) => /^zh/i.test(v.lang));
      if (zhVoice) {
        utter.voice = zhVoice;
      }

      utter.onstart = () => {
        isSpeaking = true;
        updateSpeakButtonUI(true, `正在以 ${speechRate.toFixed(1)}x 语速朗读…`);
      };
      utter.onend = () => {
        isSpeaking = false;
        updateSpeakButtonUI(false, "朗读完成，点击按钮可再听一遍。");
      };
      utter.onerror = () => {
        isSpeaking = false;
        updateSpeakButtonUI(
          false,
          "浏览器未能启动语音引擎（部分离线或无声环境受限），您可直接查看大字号内容。"
        );
      };

      isSpeaking = true;
      updateSpeakButtonUI(true, `正在准备以 ${speechRate.toFixed(1)}x 语速朗读…`);
      window.speechSynthesis.speak(utter);
    } catch (_) {
      isSpeaking = false;
      updateSpeakButtonUI(
        false,
        "浏览器语音朗读不可用，已自动降级为纯文字阅读模式。"
      );
    }
  }

  // =========================================================================
  // 6. 首屏手机预览切换
  // =========================================================================
  function setHeroScreen(idx, animate = false) {
    currentHeroIdx = idx;
    const item = HERO_SCREENS[idx];
    const galleryItem = GALLERY_ITEMS[item.galleryIndex];

    const applyImage = () => {
      heroPhoneImg.src = galleryItem.src;
      heroPhoneImg.alt = galleryItem.title;
      heroPhoneCaption.textContent = item.caption;
      heroPhoneScreen.classList.toggle("fit-contain", galleryItem.fit === "contain");
      if (heroVisualStage) {
        heroVisualStage.dataset.heroState = String(idx);
      }
      if (stageConnectorLabel && item.connector) {
        stageConnectorLabel.textContent = item.connector;
      }
    };

    if (animate) {
      heroPhoneScreen.classList.add("is-switching");
      window.setTimeout(() => {
        applyImage();
        heroPhoneScreen.classList.remove("is-switching");
      }, 110);
    } else {
      applyImage();
    }

    heroTabs.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  heroTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.heroIndex);
      if (!Number.isNaN(idx) && idx !== currentHeroIdx) {
        setHeroScreen(idx, true);
      }
    });
  });

  heroPhoneScreen.addEventListener("click", () => {
    openLightbox(HERO_SCREENS[currentHeroIdx].galleryIndex);
  });

  heroPhoneScreen.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox(HERO_SCREENS[currentHeroIdx].galleryIndex);
    }
  });

  // =========================================================================
  // 7. 交互演示渲染逻辑
  // =========================================================================
  function getActiveRows() {
    if (currentMode === "rejected") {
      return [...OK_ITEMS.slice(0, 3), REJECTED_ITEM];
    }
    return OK_ITEMS;
  }

  function renderSheetRows(pulseActive = false) {
    const rows = getActiveRows();
    sheetRowsEl.innerHTML = "";

    rows.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sheet-row";
      btn.dataset.id = item.id;
      btn.setAttribute("role", "option");

      const isActive =
        currentMode !== "error" &&
        ((currentMode === "rejected" && item.id === REJECTED_ITEM.id) ||
          (currentMode === "ok" && item.id === selectedItemId));

      btn.setAttribute("aria-selected", String(isActive));

      if (isActive) {
        btn.classList.add("active");
        if (item.flag === "high") btn.classList.add("is-high");
        if (currentMode === "rejected") btn.classList.add("is-rejected");
        if (pulseActive) btn.classList.add("pulse-anchor");
      }

      const flagArrow = item.flag === "high" ? " ↑" : item.flag === "low" ? " ↓" : "";
      const boxLabel = item.anchor_bbox
        ? `anchor_bbox [${item.anchor_bbox.join(", ")}]`
        : `bbox [${item.bbox.join(", ")}]`;

      btn.innerHTML = `
        <span class="col-name">${escapeHtml(item.name)}</span>
        <span class="col-abbr">${item.abbr ? escapeHtml(item.abbr) : "—"}</span>
        <span class="col-val ${item.flag === "high" ? "high" : ""}">${escapeHtml(item.value)}${flagArrow}</span>
        <span class="col-ref">${item.ref_range ? escapeHtml(item.ref_range) : "—"}</span>
        <span class="col-unit">${item.unit ? escapeHtml(item.unit) : "—"}</span>
        <span class="bbox-pill">${escapeHtml(boxLabel)}</span>
      `;

      btn.addEventListener("click", () => {
        stopSpeech();
        if (item.id === REJECTED_ITEM.id) {
          setDemoMode("rejected");
          return;
        }
        selectedItemId = item.id;
        if (currentMode !== "ok") {
          setDemoMode("ok");
        } else {
          renderDemo(false);
        }
      });

      sheetRowsEl.appendChild(btn);
    });
  }

  function renderSpeechToolbar(speechPayload, btnLabel) {
    const speeds = [0.8, 1.0, 1.2];
    const speedBtns = speeds
      .map(
        (sp) =>
          `<button type="button" class="speed-btn ${speechRate === sp ? "active" : ""}" data-rate="${sp}">${sp.toFixed(1)}x</button>`
      )
      .join("");

    return `
      <div class="speech-controls">
        <span>朗读语速（对齐 /api/tts 三档）</span>
        <div class="speed-group" role="group" aria-label="选择朗读语速">${speedBtns}</div>
      </div>
      <div class="tts-status" id="ttsStatus" aria-live="polite"></div>
    `;
  }

  function bindCardInteractions(speechPayload) {
    const playBtn = document.getElementById("ttsPlayBtn");
    if (playBtn) {
      playBtn.addEventListener("click", () => speakText(speechPayload));
    }

    const anchorBtn = document.getElementById("locateAnchorBtn");
    if (anchorBtn) {
      anchorBtn.addEventListener("click", () => {
        renderSheetRows(true);
        const activeRow = sheetRowsEl.querySelector(".sheet-row.active");
        if (activeRow) {
          activeRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    }

    const speedButtons = elderCard.querySelectorAll(".speed-btn");
    speedButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const rate = Number(btn.dataset.rate);
        if (!Number.isNaN(rate)) {
          speechRate = rate;
          speedButtons.forEach((b) => b.classList.toggle("active", b === btn));
          if (isSpeaking) {
            stopSpeech();
            speakText(speechPayload);
          }
        }
      });
    });

    const subTabs = elderCard.querySelectorAll(".error-subtab");
    subTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.errorCode;
        if (code && ERROR_CASES[code]) {
          stopSpeech();
          currentErrorCode = code;
          renderDemo(false);
        }
      });
    });
  }

  function renderDemo(pulseAnchor = false) {
    const isError = currentMode === "error";
    const isRejected = currentMode === "rejected";

    sheetPaper.classList.toggle("is-blurred", isError);
    sheetErrorOverlay.hidden = !isError;

    renderSheetRows(pulseAnchor);

    // 顶部状态标签
    statusChip.className = `status-chip ${currentMode}`;
    statusChip.textContent = `status: "${currentMode}"`;

    if (currentMode === "ok") {
      demoModeHint.textContent = "点击左侧任意指标，查看通俗解释与原文坐标";
      const item = OK_ITEMS.find((x) => x.id === selectedItemId) || OK_ITEMS[0];
      bboxReadout.textContent = `anchor_bbox: [${item.anchor_bbox.join(", ")}]`;

      const flagText =
        item.flag === "high" ? "↑ 偏高" : item.flag === "low" ? "↓ 偏低" : "正常";
      const flagSourceText =
        item.flag === "normal"
          ? "单据原标正常"
          : item.flag_source === "inferred"
            ? "按参考区间推断（单子未标注高低）"
            : "单据原标偏高";

      const adviceHtml = item.advice
        ? `
          <div class="elder-advice">
            <div class="elder-advice-title">注意事项</div>
            <div class="elder-advice-body">${escapeHtml(item.advice)}</div>
          </div>
        `
        : "";

      const adviceSourceHtml = item.advice_source
        ? `<div>提示依据：${escapeHtml(item.advice_source)}</div>`
        : "";

      elderCard.className = `elder-card ${item.flag === "high" ? "state-high" : ""}`;
      elderCard.innerHTML = `
        <div class="elder-card-head">
          <h3 class="elder-item-name">
            ${escapeHtml(item.name)}
            ${item.abbr ? `<span class="elder-item-abbr">${escapeHtml(item.abbr)}</span>` : ""}
          </h3>
          <div class="flag-stack">
            <span class="flag-badge ${item.flag}">${flagText}</span>
            <span class="flag-source-note">${escapeHtml(flagSourceText)}</span>
          </div>
        </div>
        <div class="elder-value-line">
          <span class="elder-value">${escapeHtml(item.value)}</span>
          <span class="elder-unit">${escapeHtml(item.unit)}</span>
        </div>
        <div class="elder-ref">参考区间：${escapeHtml(item.ref_range)}</div>
        <p class="elder-explanation">${escapeHtml(item.explanation)}</p>
        ${adviceHtml}
        <div class="elder-actions">
          <button type="button" class="elder-btn primary" id="ttsPlayBtn" data-default-label="听一遍">听一遍</button>
          <button type="button" class="elder-btn ghost" id="locateAnchorBtn">看原文</button>
        </div>
        ${renderSpeechToolbar()}
        <div class="elder-sources">
          ${adviceSourceHtml}
          <div>解释依据：${escapeHtml(item.kb_source)}（条目 ${escapeHtml(item.kb_entry_id)}）</div>
        </div>
      `;

      const speechText = [
        `${item.name}，结果是 ${item.value} ${item.unit}，参考区间 ${item.ref_range}，状态${flagText.replace(/[↑↓]\s*/, "")}。`,
        item.explanation,
        item.advice ? `注意事项：${item.advice}` : ""
      ]
        .filter(Boolean)
        .join(" ");

      bindCardInteractions(speechText);

      const contractPayload = {
        status: "ok",
        doc_type: "lab_report",
        confidence: 0.92,
        items: [
          {
            id: item.id,
            name: item.name,
            abbr: item.abbr,
            value: item.value,
            unit: item.unit,
            ref_range: item.ref_range,
            flag: item.flag,
            flag_source: item.flag_source,
            bbox: item.bbox,
            anchor_bbox: item.anchor_bbox,
            explanation: item.explanation,
            kb_entry_id: item.kb_entry_id,
            kb_source: item.kb_source
          }
        ]
      };
      contractJson.textContent = JSON.stringify(contractPayload, null, 2);
      return;
    }

    if (isRejected) {
      demoModeHint.textContent = "未收录项目仅展示并朗读原文，不生成解释";
      bboxReadout.textContent = `bbox: [${REJECTED_ITEM.bbox.join(", ")}] · anchor_bbox: null`;

      elderCard.className = "elder-card state-rejected";
      elderCard.innerHTML = `
        <div class="elder-card-head">
          <h3 class="elder-item-name">${escapeHtml(REJECTED_ITEM.name)}</h3>
          <div class="flag-stack">
            <span class="flag-badge unknown">未收录 · 仅原文</span>
          </div>
        </div>
        <div class="elder-value-line">
          <span class="elder-value">${escapeHtml(REJECTED_ITEM.value)}</span>
          <span class="elder-unit">${escapeHtml(REJECTED_ITEM.unit)}</span>
        </div>
        <div class="elder-ref">单据参考区间：未检出（null）</div>
        <div class="rejected-banner">
          知识库暂未收录该项目。为避免误导，本页<strong>仅展示并朗读单据原文</strong>，不生成任何解释或医学建议，建议直接拿着原单询问医生。
        </div>
        <div class="elder-actions">
          <button type="button" class="elder-btn primary" id="ttsPlayBtn" data-default-label="听一遍（仅读原文）">听一遍（仅读原文）</button>
          <button type="button" class="elder-btn ghost" id="locateAnchorBtn">看原文位置</button>
        </div>
        ${renderSpeechToolbar()}
        <div class="elder-sources">
          <div><code>explanation: null</code> · 仅展示并朗读单据原文</div>
        </div>
      `;

      const speechText = `原文朗读：${REJECTED_ITEM.name}，数值 ${REJECTED_ITEM.value} ${REJECTED_ITEM.unit}。知识库未收录该项目，此处仅朗读原文，请带着单子询问医生。`;
      bindCardInteractions(speechText);

      const contractPayload = {
        status: "rejected",
        doc_type: "lab_report",
        confidence: 0.31,
        items: [
          {
            id: REJECTED_ITEM.id,
            name: REJECTED_ITEM.name,
            abbr: null,
            value: REJECTED_ITEM.value,
            unit: REJECTED_ITEM.unit,
            ref_range: null,
            flag: "unknown",
            bbox: REJECTED_ITEM.bbox,
            anchor_bbox: null,
            explanation: null
          }
        ],
        reason: "知识库未收录该项目，仅朗读原文"
      };
      contractJson.textContent = JSON.stringify(contractPayload, null, 2);
      return;
    }

    // error 模式
    const err = ERROR_CASES[currentErrorCode] || ERROR_CASES.too_blurry;
    demoModeHint.textContent = "识别失败时转为长辈能照做的重拍提示";
    sheetErrorBadge.textContent = err.badge;
    sheetErrorText.textContent = err.message;
    bboxReadout.textContent = `code: "${err.code}" · 无有效抽取坐标`;

    elderCard.className = "elder-card state-error";
    elderCard.innerHTML = `
      <div class="error-subtabs" role="group" aria-label="切换错误码示例">
        <button type="button" class="error-subtab ${currentErrorCode === "too_blurry" ? "active" : ""}" data-error-code="too_blurry">模糊反光</button>
        <button type="button" class="error-subtab ${currentErrorCode === "unrecognized" ? "active" : ""}" data-error-code="unrecognized">未认出类型</button>
        <button type="button" class="error-subtab ${currentErrorCode === "not_supported" ? "active" : ""}" data-error-code="not_supported">暂不支持版式</button>
      </div>
      <div class="elder-card-head">
        <h3 class="elder-item-name">${escapeHtml(err.title)}</h3>
      </div>
      <p class="elder-explanation">${escapeHtml(err.message)}</p>
      <div class="error-guide-box">
        <strong>这样拍更容易一次看清：</strong>
        <ol>
          ${err.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
        </ol>
      </div>
      <div class="elder-actions">
        <button type="button" class="elder-btn primary" id="ttsPlayBtn" data-default-label="听一遍提示">听一遍提示</button>
        <button type="button" class="elder-btn ghost" id="retryToOkBtn">模拟重拍成功</button>
      </div>
      ${renderSpeechToolbar()}
      <div class="elder-sources">
        <div>将技术报错转为清晰可执行的下一步拍摄指引</div>
      </div>
    `;

    const speechText = `${err.message}。这样拍更容易一次看清：第一，${err.steps[0]}。第二，${err.steps[1]}。第三，${err.steps[2]}。`;
    bindCardInteractions(speechText);

    const retryBtn = document.getElementById("retryToOkBtn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        stopSpeech();
        setDemoMode("ok");
      });
    }

    const contractPayload = {
      status: "error",
      code: err.code,
      message: err.message
    };
    contractJson.textContent = JSON.stringify(contractPayload, null, 2);
  }

  function setDemoMode(mode) {
    stopSpeech();
    currentMode = mode;
    modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderDemo(true);
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.mode;
      if (mode) setDemoMode(mode);
    });
  });

  // =========================================================================
  // 8. 截图灯箱 Lightbox
  // =========================================================================
  function renderLightbox() {
    const item = GALLERY_ITEMS[currentLightboxIdx];
    lightboxTitle.textContent = item.title;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxCaption.textContent = `${item.caption}（${currentLightboxIdx + 1} / ${GALLERY_ITEMS.length}）`;
  }

  function openLightbox(idx) {
    currentLightboxIdx = (idx + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".shot-thumb-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.lightboxIndex);
      if (!Number.isNaN(idx)) openLightbox(idx);
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => {
    currentLightboxIdx = (currentLightboxIdx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    renderLightbox();
  });
  lightboxNext.addEventListener("click", () => {
    currentLightboxIdx = (currentLightboxIdx + 1) % GALLERY_ITEMS.length;
    renderLightbox();
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      currentLightboxIdx = (currentLightboxIdx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      renderLightbox();
    }
    if (e.key === "ArrowRight") {
      currentLightboxIdx = (currentLightboxIdx + 1) % GALLERY_ITEMS.length;
      renderLightbox();
    }
  });

  // 页面切走时停止语音
  window.addEventListener("beforeunload", stopSpeech);

  // 初始化
  setHeroScreen(1);
  renderDemo(false);
})();
