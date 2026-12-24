(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canReveal = !reduceMotion.matches && "IntersectionObserver" in window;

  // 所有性能指标与首屏演示共用这一份本地演示数据，数值口径保持不变。
  const releaseData = {
    barAxisMax: 14,
    tasks: [
      { id: "open", label: "打开工程", old: 3.8, current: 1.2 },
      { id: "search", label: "检索镜头", old: 12.6, current: 3.1 },
      { id: "review", label: "生成审阅链接", old: 8.4, current: 2.2 },
      { id: "cover", label: "导出封面", old: 4.8, current: 1.1 }
    ],
    batchExport: { oldSeconds: 496, currentSeconds: 108, count: 20 },
    trend: {
      fps: {
        unit: "帧/秒", max: 60, ticks: [0, 15, 30, 45, 60],
        old: [45, 42, 39, 35, 32, 29, 27],
        current: [60, 60, 59, 58, 58, 57, 56],
        summary: "连续工作 60 分钟，2.0 仍保持 56 帧/秒。",
        title: "1.9 与 2.0 的预览帧率趋势",
        description: "横轴为连续工作分钟数，纵轴为帧每秒。2.0 从 60 缓慢变化至 56，1.9 从 45 下降至 27。"
      },
      memory: {
        unit: "GB", max: 15, ticks: [0, 5, 10, 15],
        old: [10.0, 10.6, 11.3, 12.0, 12.6, 13.1, 13.5],
        current: [6.2, 6.3, 6.3, 6.4, 6.4, 6.5, 6.5],
        summary: "连续工作 60 分钟，2.0 内存仅从 6.2 增至 6.5 GB。",
        title: "1.9 与 2.0 的内存占用趋势",
        description: "横轴为连续工作分钟数，纵轴为 GB。2.0 从 6.2 缓慢增至 6.5，1.9 从 10.0 增至 13.5。"
      }
    },
    demo: {
      engine: { label: "实时预览峰值", value: 60, unit: "帧/秒", description: "预览、效果计算与导出统一调度，时间轴拖动即时反馈。" },
      library: { label: "素材库已编组", value: 128, unit: "项", description: "按场景、人物与色彩整理素材，原始文件保持不变。" },
      collaboration: { label: "可回溯版本节点", value: 3, unit: "个", description: "画面定位评论与分支版本同步查看，不覆盖历史。" }
    }
  };

  const openTask = releaseData.tasks.find(task => task.id === "open");
  const formatDuration = seconds => `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
  releaseData.demo.engine.value = releaseData.trend.fps.current[0];
  releaseData.metrics = {
    open: {
      value: openTask.current, decimals: 1, prefix: "", unit: "秒",
      delta: `比 1.9 快 ${Math.round((1 - openTask.current / openTask.old) * 100)}%`,
      detail: `打开 100 页工程，1.9 为 ${openTask.old.toFixed(1)} 秒`
    },
    export: {
      value: Number((releaseData.batchExport.oldSeconds / releaseData.batchExport.currentSeconds).toFixed(1)), decimals: 1, prefix: "", unit: "倍",
      delta: `${releaseData.batchExport.count} 段 4K 成片`,
      detail: `${formatDuration(releaseData.batchExport.oldSeconds)}缩短至 ${formatDuration(releaseData.batchExport.currentSeconds)}`
    },
    fps: {
      value: releaseData.trend.fps.current[0], decimals: 0, prefix: "", unit: "帧/秒",
      delta: "复杂时间轴即时反馈",
      detail: `1.9 峰值为 ${releaseData.trend.fps.old[0]} 帧/秒`
    },
    memory: {
      value: Math.round((1 - releaseData.trend.memory.current[0] / releaseData.trend.memory.old[0]) * 100), decimals: 0, prefix: "−", unit: "%",
      delta: "占用明显减少",
      detail: `从 ${releaseData.trend.memory.old[0].toFixed(1)} 降至 ${releaseData.trend.memory.current[0].toFixed(1)} GB`
    }
  };

  function hydrateMetrics() {
    Object.entries(releaseData.metrics).forEach(([id, metric]) => {
      const card = document.querySelector(`[data-metric="${id}"]`);
      if (!card) return;
      const valueNode = $("[data-count]", card);
      if (valueNode) {
        valueNode.dataset.count = String(metric.value);
        valueNode.dataset.decimals = String(metric.decimals);
        valueNode.dataset.prefix = metric.prefix;
        valueNode.textContent = `${metric.prefix}${metric.value.toFixed(metric.decimals)}`;
      }
      const unitNode = $(".metric-value small", card);
      const deltaNode = $(".metric-delta", card);
      const detailNode = $(".metric-detail", card);
      if (unitNode) unitNode.textContent = metric.unit;
      if (deltaNode) deltaNode.textContent = metric.delta;
      if (detailNode) detailNode.textContent = metric.detail;
    });
  }

  function renderTaskBars() {
    const chart = $("[data-bar-chart]");
    if (!chart) return;
    chart.replaceChildren();
    const summary = releaseData.tasks.map(task => `${task.label}由 ${task.old} 秒降至 ${task.current} 秒`).join("，");
    chart.setAttribute("aria-label", `耗时对比条形图，单位秒。${summary}。`);
    releaseData.tasks.forEach(task => {
      const group = document.createElement("div");
      group.className = "bar-group";
      group.innerHTML = `<h4>${task.label}</h4>
        <div class="bar-line"><span>1.9</span><div class="bar-track"><i class="bar-old" style="--bar:${(task.old / releaseData.barAxisMax * 100).toFixed(1)}%"></i></div><strong>${task.old.toFixed(1)} 秒</strong></div>
        <div class="bar-line"><span>2.0</span><div class="bar-track"><i class="bar-new" style="--bar:${(task.current / releaseData.barAxisMax * 100).toFixed(1)}%"></i></div><strong>${task.current.toFixed(1)} 秒</strong></div>`;
      chart.appendChild(group);
    });
    const axis = $("[data-bar-axis]");
    if (axis) {
      axis.replaceChildren();
      for (let index = 0; index <= 4; index += 1) {
        const tick = releaseData.barAxisMax / 4 * index;
        const label = Number.isInteger(tick) ? String(tick) : tick.toFixed(1);
        const span = document.createElement("span");
        span.textContent = index === 4 ? `${label} 秒` : label;
        axis.appendChild(span);
      }
    }
  }

  releaseData.demoAssets = [
    { name: "城市夜景", category: "scene", type: "场景", duration: "00:08" },
    { name: "棱镜特写", category: "product", type: "产品", duration: "00:12" },
    { name: "主创访谈", category: "person", type: "人物", duration: "00:24" },
    { name: "海面晨光", category: "scene", type: "场景", duration: "00:16" }
  ];

  function updateUrlParameter(key, value) {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get(key) === value) return;
      if (value === "all") url.searchParams.delete(key);
      else url.searchParams.set(key, value);
      window.history.replaceState(null, "", url);
    } catch (error) {
      // file:// 或受限浏览器不支持时，保持当前交互可用即可。
    }
  }

  hydrateMetrics();
  renderTaskBars();

  if (canReveal) document.documentElement.classList.add("motion-ready");

  const header = $("[data-header]");
  const progress = $("[data-scroll-progress]");
  let scrollFrame = 0;

  function updateScrollState() {
    scrollFrame = 0;
    const y = window.scrollY || document.documentElement.scrollTop;
    header?.classList.toggle("is-scrolled", y > 20);
    const available = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / available))})`;
  }

  function requestScrollUpdate() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateScrollState();

  // 移动端导航：打开、关闭、 Escape 与链接跳转都有明确状态。
  const menuToggle = $("[data-menu-toggle]");
  const mobileMenu = $("#mobile-menu");
  let menuOpen = false;

  function setMenu(open, returnFocus = false) {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    menuToggle.setAttribute("data-tooltip", open ? "关闭导航菜单" : "打开导航菜单");
    mobileMenu.hidden = !open;
    header?.classList.toggle("is-menu-open", open);
    document.body.classList.toggle("is-menu-open", open);
    if (returnFocus) menuToggle.focus();
  }

  menuToggle?.addEventListener("click", () => setMenu(!menuOpen));
  $$("a", mobileMenu || document.createElement("div")).forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuOpen) {
      event.preventDefault();
      setMenu(false, true);
    }
  });

  document.addEventListener("click", event => {
    if (menuOpen && header && !header.contains(event.target)) setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && menuOpen) setMenu(false);
  }, { passive: true });

  // 更新说明弹窗，记录触发按钮并在关闭后恢复焦点。
  const releaseDialog = $("#release-dialog");
  let releaseTrigger = null;

  function openRelease(event) {
    if (!releaseDialog) return;
    releaseTrigger = event.currentTarget;
    setMenu(false);
    if (typeof releaseDialog.showModal === "function") {
      if (!releaseDialog.open) releaseDialog.showModal();
    } else {
      releaseDialog.setAttribute("open", "");
    }
    document.body.classList.add("is-dialog-open");
    $("[data-close-release]", releaseDialog)?.focus({ preventScroll: true });
  }

  function closeRelease() {
    if (!releaseDialog) return;
    if (typeof releaseDialog.close === "function") releaseDialog.close();
    else {
      releaseDialog.removeAttribute("open");
      document.body.classList.remove("is-dialog-open");
      releaseTrigger?.focus({ preventScroll: true });
    }
  }

  $$('[data-open-release]').forEach(button => button.addEventListener("click", openRelease));
  $$('[data-close-release]').forEach(button => button.addEventListener("click", closeRelease));

  releaseDialog?.addEventListener("click", event => {
    if (event.target === releaseDialog) closeRelease();
  });

  releaseDialog?.addEventListener("close", () => {
    document.body.classList.remove("is-dialog-open");
    releaseTrigger?.focus({ preventScroll: true });
  });

  // 短暂操作反馈。
  const toast = $(".toast");
  const toastText = $("[data-toast-text]");
  let toastTimer = 0;

  function showToast(message, isError = false) {
    if (!toast || !toastText) return;
    window.clearTimeout(toastTimer);
    toastText.textContent = message;
    toast.classList.toggle("is-error", isError);
    const use = $("use", toast);
    if (use) use.setAttribute("href", isError ? "#icon-info" : "#icon-check");
    toast.hidden = false;
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, field.value.length);
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("copy-command-unavailable");
  }

  const copyButton = $("[data-copy-summary]");
  copyButton?.addEventListener("click", async () => {
    const summary = $("#release-summary-text")?.textContent.trim();
    if (!summary) return;
    copyButton.disabled = true;
    copyButton.setAttribute("aria-busy", "true");
    try {
      await copyText(summary);
      showToast("更新摘要已复制，可粘贴给团队成员");
      copyButton.textContent = "已复制更新摘要";
      window.setTimeout(() => {
        copyButton.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-copy"/></svg>复制更新摘要';
      }, 2200);
    } catch (error) {
      showToast("复制未完成，请选中摘要后手动复制", true);
    } finally {
      copyButton.disabled = false;
      copyButton.removeAttribute("aria-busy");
    }
  });

  // 滚动入场仅在支持时启用；不支持或减少动态效果时内容始终可见。
  const revealItems = $$('[data-reveal="story"]');
  if (canReveal) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -7% 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // 业务数字直接显示最终值，避免计数动画中的中间值被误读。
  const counters = $$('[data-count]');
  counters.forEach(node => {
    const target = Number(node.dataset.count);
    if (!Number.isFinite(target)) return;
    const decimals = Number(node.dataset.decimals || 0);
    const prefix = node.dataset.prefix || "";
    node.textContent = `${prefix}${target.toFixed(decimals)}`;
    node.dataset.counted = "true";
  });

  // 首屏演示与正文特性共用状态，支持鼠标、触控和键盘。
  const featureTabs = $$('[data-feature]');
  const demoTabs = $$('[data-demo-feature]');
  const featurePanels = $$('[data-feature-panel]');
  const demoState = { time: 12, filter: "all", resolved: false };

  function announceDemo(message) {
    const region = $("[data-demo-announcement]");
    if (region) region.textContent = message;
  }

  function updateEnginePlayhead(range) {
    const value = Number(range.value);
    demoState.time = value;
    const timeline = range.closest(".demo-timeline");
    if (timeline) timeline.style.setProperty("--play-position", `${value / 24 * 100}%`);
    const time = $("[data-demo-time]");
    if (time) time.textContent = `00:${String(value).padStart(2, "0")} / 00:24`;
    range.setAttribute("aria-valuetext", `第 ${value} 秒，共 24 秒`);
  }

  function updateDemoAssetView(root) {
    const assets = releaseData.demoAssets.filter(asset => demoState.filter === "all" || asset.category === demoState.filter);
    $$("[data-demo-filter]", root).forEach(button => {
      const active = button.dataset.demoFilter === demoState.filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const list = $("[data-demo-asset-list]", root);
    if (list) {
      list.innerHTML = assets.map(asset => `<div class="demo-asset-row"><span>${asset.name}</span><small>${asset.type}</small><time>${asset.duration}</time></div>`).join("");
    }
    const count = $("[data-demo-asset-count]", root);
    if (count) count.textContent = `显示 ${assets.length} 项代表素材`;
  }

  function renderHeroDemo(id) {
    const root = $("#demo-interactive");
    if (!root) return;
    const hint = $("[data-demo-hint]");
    if (id === "engine") {
      root.innerHTML = `<div class="demo-timeline" style="--play-position:${demoState.time / 24 * 100}%">
        <div class="demo-time-row"><span>品牌短片</span><strong data-demo-time>00:${String(demoState.time).padStart(2, "0")} / 00:24</strong></div>
        <div class="demo-track" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
        <label class="demo-range-label">拖动播放位置<input type="range" min="0" max="24" step="1" value="${demoState.time}" aria-label="时间轴播放位置" aria-valuetext="第 ${demoState.time} 秒，共 24 秒" data-demo-range></label>
      </div>`;
      const range = $("[data-demo-range]", root);
      range?.addEventListener("input", () => updateEnginePlayhead(range));
      if (hint) hint.textContent = "拖动时间轴，查看实时响应";
    } else if (id === "library") {
      root.innerHTML = `<div class="demo-asset-browser">
        <div class="demo-asset-filters" role="group" aria-label="筛选代表素材">
          <button type="button" data-demo-filter="all">全部</button><button type="button" data-demo-filter="scene">场景</button><button type="button" data-demo-filter="product">产品</button><button type="button" data-demo-filter="person">人物</button>
        </div>
        <p class="demo-asset-count" data-demo-asset-count></p><div class="demo-asset-list" data-demo-asset-list></div>
      </div>`;
      $$("[data-demo-filter]", root).forEach(button => button.addEventListener("click", () => {
        demoState.filter = button.dataset.demoFilter;
        updateDemoAssetView(root);
        announceDemo(`已筛选${button.textContent}素材`);
      }));
      updateDemoAssetView(root);
      if (hint) hint.textContent = "筛选代表素材，原始文件保持不变";
    } else {
      root.innerHTML = `<div class="demo-review${demoState.resolved ? " is-resolved" : ""}" data-demo-review>
        <div><span>导演 · 画面 00:12:08</span><p>棱镜高光再收一点，让产品轮廓更突出。</p></div>
        <strong data-demo-status>${demoState.resolved ? "已解决 1 条" : "待处理 1 条"}</strong>
        <button type="button" data-demo-resolve>${demoState.resolved ? "重新打开评论" : "标为已解决"}</button>
      </div>`;
      const resolve = $("[data-demo-resolve]", root);
      resolve?.addEventListener("click", () => {
        demoState.resolved = !demoState.resolved;
        renderHeroDemo("collaboration");
        const nextButton = $("[data-demo-resolve]", root);
        nextButton?.focus();
        announceDemo(demoState.resolved ? "评论已标为解决" : "评论已重新打开");
      });
      if (hint) hint.textContent = "切换评论状态，历史版本仍然保留";
    }
  }

  function activateFeature(id, focusTab = null, syncUrl = true) {
    const demo = releaseData.demo[id];
    if (!demo) return;
    [...featureTabs, ...demoTabs].forEach(tab => {
      const active = tab.dataset.feature === id || tab.dataset.demoFeature === id;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    featurePanels.forEach(panel => {
      const active = panel.dataset.featurePanel === id;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    const demoStage = $("#hero-demo-stage");
    if (demoStage) demoStage.setAttribute("aria-labelledby", `hero-demo-${id}`);
    const label = $("[data-demo-label]");
    const value = $("[data-demo-value]");
    const unit = $("[data-demo-unit]");
    const description = $("[data-demo-description]");
    if (label) label.textContent = demo.label;
    if (value) value.textContent = demo.value;
    if (unit) unit.textContent = demo.unit;
    if (description) description.textContent = demo.description;
    renderHeroDemo(id);
    announceDemo(`已切换到${demo.label}`);
    if (focusTab) focusTab.focus();
    if (syncUrl) updateUrlParameter("feature", id);
  }

  function bindFeatureTabs(tabs, dataKey) {
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateFeature(tab.dataset[dataKey]));
      tab.addEventListener("keydown", event => {
        let nextIndex = null;
        if (event.key === "ArrowRight" || (dataKey === "feature" && event.key === "ArrowDown")) nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft" || (dataKey === "feature" && event.key === "ArrowUp")) nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        activateFeature(tabs[nextIndex].dataset[dataKey], tabs[nextIndex]);
      });
    });
  }

  bindFeatureTabs(featureTabs, "feature");
  bindFeatureTabs(demoTabs, "demoFeature");
  const requestedFeature = new URLSearchParams(window.location.search).get("feature");
  activateFeature(releaseData.demo[requestedFeature] ? requestedFeature : "engine", null, false);

  // 当前版块导航状态。
  const navLinks = $$('[data-nav-link]');
  const observedSections = ["features", "performance", "compare", "changelog"]
    .map(id => document.getElementById(id)).filter(Boolean);

  function setCurrentNav(id) {
    navLinks.forEach(link => {
      const current = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-current", current);
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setCurrentNav(visible.target.id);
    }, { rootMargin: "-24% 0px -58% 0px", threshold: [0, 0.1, 0.25] });
    observedSections.forEach(section => sectionObserver.observe(section));
  }

  // 首屏产品特写有轻微视差，不干扰文字与按钮。
  const hero = $(".hero");
  const heroMedia = $("[data-hero-media]");

  reduceMotion.addEventListener("change", event => {
    if (!event.matches) return;
    if (heroMedia) heroMedia.style.translate = "none";
    revealItems.forEach(item => item.classList.add("is-visible"));
  });

  const heroImage = $(".hero-media img");
  heroImage?.addEventListener("error", () => {
    hero?.classList.add("hero-image-missing");
    heroImage.alt = "主视觉未能载入，页面文字与交互仍可正常使用";
  });

  // 更新手记筛选：保留所有原始条目，只改变当前视图。
  const changeFilterButtons = $$('[data-change-filter]');
  const changeItems = $$('[data-change-type]');

  function applyChangeFilter(filter, syncUrl = true) {
    const valid = ["all", "added", "optimized", "fixed"].includes(filter) ? filter : "all";
    const labels = { all: "全部", added: "新增", optimized: "优化", fixed: "修复" };
    let visibleCount = 0;
    changeItems.forEach(item => {
      const visible = valid === "all" || item.dataset.changeType === valid;
      item.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    $$('.timeline-item').forEach(item => {
      const hasVisibleChanges = $$('[data-change-type]', item).some(change => !change.hidden);
      item.hidden = !hasVisibleChanges;
    });
    changeFilterButtons.forEach(button => {
      const buttonFilter = button.dataset.changeFilter;
      const count = buttonFilter === "all" ? changeItems.length : changeItems.filter(item => item.dataset.changeType === buttonFilter).length;
      button.textContent = `${labels[buttonFilter]} ${count}`;
      const active = buttonFilter === valid;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const count = $("[data-change-count]");
    if (count) count.textContent = valid === "all" ? `显示全部 ${visibleCount} 条变更` : `显示${labels[valid]} ${visibleCount} 条变更`;
    if (syncUrl) updateUrlParameter("change", valid);
  }

  changeFilterButtons.forEach(button => button.addEventListener("click", () => applyChangeFilter(button.dataset.changeFilter)));
  const requestedChange = new URLSearchParams(window.location.search).get("change");
  applyChangeFilter(requestedChange || "all", false);

  $$('[data-print-release]').forEach(button => button.addEventListener("click", () => window.print()));

  // 无外部图表依赖的响应式 SVG 折线图。
  const trendSvg = $("#trend-chart");
  const trendWrap = $(".trend-chart-wrap");
  const trendTooltip = $("#chart-tooltip");
  const trendSummary = $("#trend-summary");
  const chartModeButtons = $$('[data-chart-mode]');
  const svgNS = "http://www.w3.org/2000/svg";
  const minutes = [0, 10, 20, 30, 40, 50, 60];
  const trendData = releaseData.trend;
  let currentTrendMode = "fps";
  let resizeFrame = 0;

  function svgElement(name, attributes = {}, text = "") {
    const node = document.createElementNS(svgNS, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (text !== "") node.textContent = text;
    return node;
  }

  function hideTrendTooltip() {
    if (trendTooltip) trendTooltip.hidden = true;
  }

  function showTrendTooltip(index, x, y, config, width) {
    if (!trendTooltip || !trendWrap) return;
    const format = value => config.unit === "GB" ? `${value.toFixed(1)} GB` : `${value} 帧/秒`;
    trendTooltip.innerHTML = `<strong>第 ${minutes[index]} 分钟</strong><span>1.9 <b>${format(config.old[index])}</b></span><span>2.0 <b>${format(config.current[index])}</b></span>`;
    trendTooltip.hidden = false;
    const safeX = Math.max(76, Math.min(width - 76, x));
    trendTooltip.style.left = `${safeX}px`;
    trendTooltip.style.top = `${y}px`;
    trendTooltip.style.transform = y < 88 ? "translate(-50%, 12px)" : "translate(-50%, calc(-100% - 10px))";
  }

  function renderTrend(mode = currentTrendMode, syncUrl = true) {
    if (!trendSvg || !trendWrap) return;
    currentTrendMode = mode;
    if (syncUrl) updateUrlParameter("chart", mode);
    const config = trendData[mode];
    const width = Math.max(260, Math.round(trendWrap.clientWidth));
    const height = Math.max(240, Math.round(trendWrap.clientHeight));
    const margin = {
      top: 22,
      right: width < 400 ? 12 : 24,
      bottom: 36,
      left: width < 400 ? 38 : 46
    };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const baseline = margin.top + innerHeight;
    const xAt = index => margin.left + (index / (minutes.length - 1)) * innerWidth;
    const yAt = value => margin.top + (1 - value / config.max) * innerHeight;

    trendSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    trendSvg.replaceChildren();
    trendSvg.appendChild(svgElement("title", { id: "trend-svg-title" }, config.title));
    trendSvg.appendChild(svgElement("desc", { id: "trend-svg-desc" }, config.description));

    const defs = svgElement("defs");
    const gradient = svgElement("linearGradient", { id: `trend-area-${mode}`, x1: "0", y1: "0", x2: "0", y2: "1" });
    gradient.appendChild(svgElement("stop", { offset: "0%", "stop-color": "#6366F1", "stop-opacity": "0.22" }));
    gradient.appendChild(svgElement("stop", { offset: "100%", "stop-color": "#6366F1", "stop-opacity": "0" }));
    defs.appendChild(gradient);
    trendSvg.appendChild(defs);

    config.ticks.forEach(tick => {
      const y = yAt(tick);
      trendSvg.appendChild(svgElement("line", {
        x1: margin.left, x2: width - margin.right, y1: y, y2: y,
        stroke: tick === 0 ? "rgba(244,244,245,0.16)" : "rgba(244,244,245,0.075)",
        "stroke-width": 1
      }));
      trendSvg.appendChild(svgElement("text", {
        x: margin.left - 10, y: y + 4, "text-anchor": "end",
        fill: "#8B8B93", "font-size": width < 400 ? 11 : 12
      }, String(tick)));
    });

    const labelStep = width < 430 ? 2 : 1;
    minutes.forEach((minute, index) => {
      if (index % labelStep !== 0 && index !== minutes.length - 1) return;
      trendSvg.appendChild(svgElement("text", {
        x: xAt(index), y: height - 10, "text-anchor": "middle",
        fill: "#8B8B93", "font-size": width < 400 ? 11 : 12
      }, `${minute} 分`));
    });

    const currentPoints = config.current.map((value, index) => `${xAt(index)},${yAt(value)}`).join(" ");
    const areaPath = `M ${xAt(0)} ${baseline} L ${config.current.map((value, index) => `${xAt(index)} ${yAt(value)}`).join(" L ")} L ${xAt(minutes.length - 1)} ${baseline} Z`;
    trendSvg.appendChild(svgElement("path", { d: areaPath, fill: `url(#trend-area-${mode})` }));

    const oldPoints = config.old.map((value, index) => `${xAt(index)},${yAt(value)}`).join(" ");
    trendSvg.appendChild(svgElement("polyline", {
      points: oldPoints, fill: "none", stroke: "#71717A", "stroke-width": 2,
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }));
    trendSvg.appendChild(svgElement("polyline", {
      points: currentPoints, fill: "none", stroke: "#6366F1", "stroke-width": 2.6,
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }));

    config.old.forEach((value, index) => {
      trendSvg.appendChild(svgElement("circle", {
        cx: xAt(index), cy: yAt(value), r: 3, fill: "#111116", stroke: "#71717A", "stroke-width": 1.7
      }));
    });
    config.current.forEach((value, index) => {
      trendSvg.appendChild(svgElement("circle", {
        cx: xAt(index), cy: yAt(value), r: 3.8, fill: "#111116", stroke: "#A5B4FC", "stroke-width": 2
      }));
    });

    // 每个时间点都有可悬停、可聚焦的透明热区，提示同时显示两个版本。
    minutes.forEach((minute, index) => {
      const band = innerWidth / (minutes.length - 1);
      const topValue = Math.min(yAt(config.old[index]), yAt(config.current[index]));
      const hit = svgElement("rect", {
        x: Math.max(margin.left, xAt(index) - band / 2),
        y: margin.top,
        width: Math.min(band, width - margin.right - Math.max(margin.left, xAt(index) - band / 2)),
        height: innerHeight,
        fill: "transparent",
        tabindex: "0",
        role: "img",
        "aria-label": `第 ${minute} 分钟，1.9 为 ${config.old[index]} ${config.unit}，2.0 为 ${config.current[index]} ${config.unit}`
      });
      hit.style.cursor = "crosshair";
      hit.addEventListener("pointerenter", () => showTrendTooltip(index, xAt(index), topValue, config, width));
      hit.addEventListener("pointerleave", hideTrendTooltip);
      hit.addEventListener("focus", () => showTrendTooltip(index, xAt(index), topValue, config, width));
      hit.addEventListener("blur", hideTrendTooltip);
      trendSvg.appendChild(hit);
    });

    if (trendSummary) trendSummary.textContent = config.summary;
    chartModeButtons.forEach(button => {
      const active = button.dataset.chartMode === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    hideTrendTooltip();
  }

  if (trendWrap && chartModeButtons.length) {
    trendWrap.id = "trend-panel";
    trendWrap.setAttribute("role", "tabpanel");
    chartModeButtons.forEach((button, index) => {
      button.id = `trend-tab-${button.dataset.chartMode}`;
      button.setAttribute("aria-controls", "trend-panel");
      button.addEventListener("click", () => {
        renderTrend(button.dataset.chartMode);
        trendWrap.setAttribute("aria-labelledby", button.id);
      });
      button.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === "ArrowRight") next = (index + 1) % chartModeButtons.length;
        if (event.key === "ArrowLeft") next = (index - 1 + chartModeButtons.length) % chartModeButtons.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = chartModeButtons.length - 1;
        const nextButton = chartModeButtons[next];
        renderTrend(nextButton.dataset.chartMode);
        trendWrap.setAttribute("aria-labelledby", nextButton.id);
        nextButton.focus();
      });
    });
    const requestedChart = new URLSearchParams(window.location.search).get("chart");
    const initialChart = trendData[requestedChart] ? requestedChart : "fps";
    const initialChartButton = chartModeButtons.find(button => button.dataset.chartMode === initialChart) || chartModeButtons[0];
    trendWrap.setAttribute("aria-labelledby", initialChartButton.id);
    renderTrend(initialChart, false);

    if ("ResizeObserver" in window) {
      const chartResizeObserver = new ResizeObserver(() => {
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
        resizeFrame = window.requestAnimationFrame(() => renderTrend(currentTrendMode, false));
      });
      chartResizeObserver.observe(trendWrap);
    } else {
      window.addEventListener("resize", () => renderTrend(currentTrendMode, false), { passive: true });
    }
  }
})();
