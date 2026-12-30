/* ==========================================================================
   课程作品展 · 首页脚本
   - 读取 projects.js 里的 window.SHOWCASE_CONFIG 与 window.PROJECTS
   - 渲染作品列表；若列表为空 / 读取失败会给出提示
   - 增强效果：顶栏状态、导航高亮、滚动出现、首屏指针视差
   - 不依赖任何外部库，也不使用 fetch，双击 index.html 即可正常显示
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  doc.documentElement.classList.add('js');

  var cfg = window.SHOWCASE_CONFIG || {};
  var all = Array.isArray(window.PROJECTS) ? window.PROJECTS : null;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function isVideo(src) { return /\.(mp4|webm|ogv|m4v)(\?.*)?$/i.test(src || ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function show(node) { if (node) node.hidden = false; }

  /* ---------- 一、课程信息写入页面 ---------- */
  var course = cfg.courseName || '';
  var split = course.match(/^(.*?)(赋能的)(.*)$/);
  var leadPart = split ? split[1] : course;
  var midPart = split ? split[2] : '';
  var tailPart = split ? split[3] : '';
  var map = {
    school: cfg.school,
    courseName: course,
    courseNameLead: leadPart,
    courseNameMid: midPart,
    courseNameTail: tailPart,
    instructor: cfg.instructor,
    term: cfg.term
  };
  $$('[data-bind]').forEach(function (n) {
    var key = n.getAttribute('data-bind');
    if (key in map && map[key]) n.textContent = map[key];
  });
  if (course) {
    doc.title = '课程作品展 · ' + course + ' · ' + (cfg.school || '');
    var heroTitle = $('#hero-title');
    if (heroTitle) heroTitle.setAttribute('aria-label', course);
    if (!split) {
      $$('.hero__line--mid, .hero__line--tail').forEach(function (n) { n.hidden = true; });
    } else {
      if (!midPart) { var midLine = $('.hero__line--mid'); if (midLine) midLine.hidden = true; }
      if (!tailPart) { var tailLine = $('.hero__line--tail'); if (tailLine) tailLine.hidden = true; }
    }
  }
  ['instructor', 'term'].forEach(function (key) {
    if (map[key]) return;
    $$('[data-row="' + key + '"]').forEach(function (row) { row.hidden = true; });
  });
  var yearNode = $('#year');
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  /* ---------- 二、作品列表 ---------- */
  var list = $('#work-list');
  var items = all ? all.filter(function (p) { return p && !p.hidden; }) : [];

  function setCount(count) {
    $$('[data-bind="count"]').forEach(function (n) { n.textContent = String(count); });
  }

  function showListMessage(text) {
    if (!list) return;
    list.innerHTML = '';
    list.appendChild(el('p', 'empty', text));
  }

  function buildWork(p, i, total) {
    var wrap = el('div', 'work-item');
    wrap.setAttribute('role', 'listitem');
    wrap.setAttribute('data-reveal', '');
    wrap.style.setProperty('--reveal-delay', Math.min(i, 3) * 90 + 'ms');

    var a = el('a', 'work');
    a.setAttribute('data-theme', String(i % 4));
    a.href = p.url || '#';
    if (p.id) a.id = 'work-' + p.id;
    if (cfg.openInNewTab) { a.target = '_blank'; a.rel = 'noopener'; }
    a.setAttribute('aria-label', (p.title || '未命名作品') + (p.isExample ? '（示例作品）' : '') + '，进入作品主页');

    /* —— 左/右：封面 —— */
    var media = el('div', 'work__media');
    var cover = el('div', 'work__cover');

    if (p.cover && isVideo(p.cover)) {
      var v = doc.createElement('video');
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('loop', '');
      v.preload = 'metadata';
      if (p.poster) v.poster = p.poster;
      v.src = p.cover;
      v.setAttribute('aria-hidden', 'true');
      if (!reduceMotion) { v.autoplay = true; v.setAttribute('autoplay', ''); }
      cover.appendChild(v);
      if (!reduceMotion) {
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () { /* 浏览器拦截自动播放时保留静态封面 */ });
      }
      cover.appendChild(el('span', 'work__badge work__badge--video', '▶ 视频'));
    } else if (p.cover || p.poster) {
      var img = doc.createElement('img');
      img.src = p.cover || p.poster;
      img.alt = '';
      img.loading = i < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () { cover.classList.add('is-broken'); });
      cover.appendChild(img);
    } else {
      cover.classList.add('is-broken');
    }
    cover.appendChild(el('span', 'work__ph', '封面待补充'));
    if (p.isExample) cover.appendChild(el('span', 'work__ribbon', '示例作品'));
    media.appendChild(cover);
    var spark = el('span', 'work__spark', '✦');
    spark.setAttribute('aria-hidden', 'true');
    media.appendChild(spark);
    a.appendChild(media);

    /* —— 右/左：文字 —— */
    var body = el('div', 'work__body');

    var kicker = el('div', 'work__kicker');
    kicker.appendChild(el('span', null, 'PROJECT ' + pad(i + 1)));
    var sep = el('i', null, '/'); sep.setAttribute('aria-hidden', 'true'); kicker.appendChild(sep);
    kicker.appendChild(el('span', null, pad(total)));
    body.appendChild(kicker);

    body.appendChild(el('h3', 'work__title', p.title || '未命名作品'));
    if (p.intro) body.appendChild(el('p', 'work__intro', p.intro));

    if (Array.isArray(p.tags) && p.tags.length) {
      var ul = el('ul', 'work__tags');
      p.tags.slice(0, 4).forEach(function (t) { ul.appendChild(el('li', 'work__tag', t)); });
      body.appendChild(ul);
    }

    if (Array.isArray(p.members) && p.members.length) {
      var mem = el('p', 'work__members');
      mem.appendChild(el('b', null, '小组成员'));
      mem.appendChild(doc.createTextNode(p.members.join('、')));
      body.appendChild(mem);
    }

    var go = el('span', 'work__go');
    go.appendChild(el('span', 'work__go-text', '查看作品主页'));
    var ico = el('i', 'work__go-icon', '→');
    ico.setAttribute('aria-hidden', 'true');
    go.appendChild(ico);
    body.appendChild(go);

    a.appendChild(body);
    wrap.appendChild(a);
    return wrap;
  }

  function renderWorks() {
    if (!all) {
      showListMessage('没有读取到作品列表：请检查 projects.js 是否与 index.html 在同一目录，且语法正确（逗号、引号）。');
      return;
    }
    setCount(items.length);
    if (!items.length) {
      showListMessage('展厅正在布置中，作品即将上线。');
      return;
    }
    if (items.some(function (p) { return p.isExample; })) show($('#sample-note'));
    if (!list) return;
    list.innerHTML = '';
    var frag = doc.createDocumentFragment();
    items.forEach(function (p, i) { frag.appendChild(buildWork(p, i, items.length)); });
    list.appendChild(frag);

    /* 从作品页带 #work-xxx 返回时，定位到那件作品 */
    if (location.hash && location.hash.indexOf('#work-') === 0) {
      var target = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        window.setTimeout(function () {
          target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        }, 80);
      }
    }
  }
  renderWorks();

  /* ---------- 三、页面交互与动效 ---------- */
  function initChrome() {
    var topbar = $('#topbar');

    function onScroll() {
      if (topbar) topbar.classList.toggle('is-stuck', window.scrollY > 18);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* 滚动出现 */
    var revealNodes = $$('[data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach(function (n) { n.classList.add('is-in'); });
    } else {
      var revealIO = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealNodes.forEach(function (n) { revealIO.observe(n); });
    }

    /* 导航高亮 */
    var navLinks = $$('.nav a[data-nav]');
    if (navLinks.length && 'IntersectionObserver' in window) {
      var sectionMap = {};
      navLinks.forEach(function (link) {
        var id = link.getAttribute('data-nav');
        var sec = doc.getElementById(id);
        if (sec) sectionMap[id] = link;
      });
      var navIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var link = sectionMap[entry.target.id];
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) { l.classList.remove('is-active'); });
            link.classList.add('is-active');
          } else {
            link.classList.remove('is-active');
          }
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      Object.keys(sectionMap).forEach(function (id) { navIO.observe(doc.getElementById(id)); });
    }

    /* 首屏插画跟随指针轻微视差（仅桌面鼠标设备） */
    var hero = $('#hero');
    var stage = $('.hero__stage');
    var finePointer = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (hero && stage && finePointer && !reduceMotion) {
      var layers = $$('[data-depth]', stage);
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      function applyParallax() {
        cx += (tx - cx) * 0.12;
        cy += (ty - cy) * 0.12;
        layers.forEach(function (layer) {
          var depth = parseFloat(layer.getAttribute('data-depth')) || 0;
          layer.style.translate = (cx * depth).toFixed(2) + 'px ' + (cy * depth).toFixed(2) + 'px';
        });
        if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
          raf = window.requestAnimationFrame(applyParallax);
        } else {
          raf = null;
        }
      }
      function startParallax() {
        if (!raf) raf = window.requestAnimationFrame(applyParallax);
      }
      hero.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        var r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        startParallax();
      });
      hero.addEventListener('pointerleave', function () {
        tx = 0; ty = 0; startParallax();
      });
    }
  }
  initChrome();
})();
