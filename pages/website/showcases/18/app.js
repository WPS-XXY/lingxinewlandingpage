(() => {
  "use strict";

  const reportData = {
    activeTarget: 12000,
    activeTrend: [
      { month: "6 月", value: 8600 },
      { month: "7 月", value: 9250 },
      { month: "8 月", value: 9780 },
      { month: "9 月", value: 10460 },
      { month: "10 月", value: 10830 },
      { month: "11 月", value: 12840 }
    ],
    renewal: { current: 1286, previous: 1144, target: 1260, unit: "万元" },
    delivery: { previousRate: 85.2, targetRate: 90 },
    growthSources: [
      { label: "协同套件升级后的活跃回流", value: 1225 },
      { label: "新签企业完成首批激活", value: 785 }
    ],
    decemberTargets: { active: 13600, renewal: 1350, deliveryRate: 94 },
    supplementaryMatrix: [
      { dimension: "移动端激活率", target: 42, actual: 38.6, unit: "%", deltaType: "pp", action: "登录步骤由 5 步压至 3 步，开展分组实验" },
      { dimension: "30 分钟响应占比", target: 80, actual: 76.4, unit: "%", deltaType: "pp", action: "晚间时段增配 2 个坐席，按周校准排班" }
    ],
    projects: [
      { id: "suite-32", name: "协同套件 3.2 全量发布", deliverable: "跨端文档协同与版本冲突提醒", team: "产品体验组", planned: "2026-11-06", completed: "2026-11-06", evidence: "升级企业 7 日活跃提升 9.8%", outcome: "跨端协同与冲突提醒上线", key: true },
      { id: "workbench", name: "企业工作台改版", deliverable: "角色化首页与跨应用待办聚合", team: "产品体验组", planned: "2026-11-12", completed: "2026-11-12", evidence: "核心任务到达时长缩短 22%", outcome: "角色化首页与待办聚合", key: true },
      { id: "mobile-precheck", name: "移动端登录预检优化", deliverable: "登录异常前置检查与提示", team: "产品体验组", planned: "2026-11-18", completed: "2026-11-18", outcome: "异常提示覆盖率提升至 96%" },
      { id: "search-speed", name: "知识库检索提速", deliverable: "常见查询索引与缓存优化", team: "产品体验组", planned: "2026-11-27", completed: "2026-11-27", outcome: "常见查询响应缩短 31%" },
      { id: "customer-expansion", name: "重点客户扩容计划", deliverable: "席位扩容、使用诊断与增购方案", team: "商业增长组", planned: "2026-11-15", completed: "2026-11-15", evidence: "新增年化合同额 684 万元", outcome: "36 家客户完成席位扩容", key: true },
      { id: "industry-trial", name: "行业方案试用路径", deliverable: "制造业行业方案试用流程", team: "商业增长组", planned: "2026-11-21", completed: "2026-11-21", outcome: "制造业方案试用转化 12.8%" },
      { id: "channel-operations", name: "渠道伙伴联合运营", deliverable: "渠道伙伴联合运营机制", team: "商业增长组", planned: "2026-11-28", completed: "2026-11-28", outcome: "12 家伙伴进入联合运营名单" },
      { id: "renewal-risk", name: "续约风险分层机制", deliverable: "按健康度与到期时间分层触达", team: "客户成功组", planned: "2026-11-20", completed: "2026-11-20", evidence: "高风险客户触达率 100%", outcome: "覆盖 184 家到期客户", key: true },
      { id: "health-report", name: "管理员健康度周报", deliverable: "重点客户管理员健康度周报", team: "客户成功组", planned: "2026-11-26", completed: "2026-11-26", outcome: "周报触达 106 家重点客户" },
      { id: "customer-training", name: "重点客户培训营", deliverable: "企业管理员集中培训", team: "客户成功组", planned: "2026-11-29", completed: "2026-11-29", outcome: "覆盖 428 名企业管理员" },
      { id: "ticket-routing", name: "服务工单智能分派", deliverable: "按问题类型与客户等级自动路由", team: "运营效率组", planned: "2026-11-24", completed: "2026-11-24", evidence: "首次响应中位数降至 28 分钟", outcome: "首次响应中位数降至 28 分钟", key: true },
      { id: "metric-definitions", name: "经营数据指标统一", deliverable: "核心经营指标口径统一", team: "运营效率组", planned: "2026-11-27", completed: "2026-11-27", outcome: "18 项核心指标完成口径统一" },
      { id: "permission-governance", name: "数据权限治理二期", deliverable: "审计日志补测与外部客户联调", team: "运营效率组", planned: "2026-11-28", completed: null, due: "2026-12-04", evidence: "预计 12 月 04 日完成验收", outcome: "审计日志补测，预计 12 月 04 日验收", reason: "外部客户测试环境晚于约定 3 个工作日开放，联调阶段新增 2 项审计日志字段，导致验收顺延。", impact: "未影响现有权限控制与客户数据安全", key: true }
    ]
  };

  const dayInMilliseconds = 86400000;
  const teamOrder = ["产品体验组", "商业增长组", "客户成功组", "运营效率组"];

  function asDate(isoDate) {
    return new Date(`${isoDate}T00:00:00Z`);
  }

  function formatMonthDay(isoDate) {
    return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "2-digit", timeZone: "UTC" }).format(asDate(isoDate));
  }

  function formatFullDate(isoDate) {
    return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "2-digit", timeZone: "UTC" }).format(asDate(isoDate));
  }

  function projectState(project) {
    return project.completed && project.completed <= project.planned ? "ontime" : "delayed";
  }

  function delayDays(project) {
    return Math.round((asDate(project.due) - asDate(project.planned)) / dayInMilliseconds);
  }

  function deliveryStats() {
    const total = reportData.projects.length;
    const ontime = reportData.projects.filter(project => projectState(project) === "ontime").length;
    return { total, ontime, delayed: total - ontime, rate: (ontime / total) * 100 };
  }

  const growth = document.getElementById('growthBars');
  const peak = Math.max(...reportData.activeTrend.map(point=>point.value));
  growth.innerHTML = reportData.activeTrend.map(({month,value}) =>
    '<span><b>'+value.toLocaleString('zh-CN')+'</b><i style="height:'+Math.round(75*value/peak)+'px"></i>'+month+'</span>'
  ).join('');
  function trendValues() {
    const current = reportData.activeTrend[reportData.activeTrend.length - 1].value;
    const previous = reportData.activeTrend[reportData.activeTrend.length - 2].value;
    return { current, previous, net: current - previous };
  }

  function validateReportData() {
    const trend = trendValues();
    const sourceTotal = reportData.growthSources.reduce((sum, source) => sum + source.value, 0);
    const stats = deliveryStats();
    const groupedTotal = teamOrder.reduce((sum, team) => sum + reportData.projects.filter(project => project.team === team).length, 0);
    if (sourceTotal !== trend.net) throw new Error("活跃企业净增与来源明细不一致");
    if (groupedTotal !== stats.total) throw new Error("项目清单与业务线分组不一致");
    if (stats.ontime !== 12 || stats.total !== 13) throw new Error("项目交付统计与既定业务口径不一致");
  }

  function renderMetrics() {
    const trend = trendValues();
    const stats = deliveryStats();
    const configurations = {
      active: {
        target: `目标完成 ${((trend.current / reportData.activeTarget) * 100).toFixed(1)}%`,
        value: formatNumber(trend.current), unit: "家",
        positive: `较 10 月 +${(trend.net / trend.previous * 100).toFixed(1)}%`,
        note: `月目标 ${formatNumber(reportData.activeTarget)} 家`
      },
      renewal: {
        target: `目标完成 ${(reportData.renewal.current / reportData.renewal.target * 100).toFixed(1)}%`,
        value: formatNumber(reportData.renewal.current), unit: reportData.renewal.unit,
        positive: `较 10 月 +${((reportData.renewal.current - reportData.renewal.previous) / reportData.renewal.previous * 100).toFixed(1)}%`,
        note: `月目标 ${formatNumber(reportData.renewal.target)} ${reportData.renewal.unit}`
      },
      delivery: {
        target: `${stats.ontime} 项准时 / ${stats.total} 项计划`,
        value: stats.rate.toFixed(1), unit: "%",
        positive: `较 10 月 +${(stats.rate - reportData.delivery.previousRate).toFixed(1)} 个百分点`,
        note: `月目标 ${reportData.delivery.targetRate}%`
      }
    };
    Object.entries(configurations).forEach(([key, configuration]) => {
      const card = document.querySelector(`[data-metric="${key}"]`);
      if (!card) return;
      card.querySelector(".metric-top > span").textContent = configuration.target;
      card.querySelector(".metric-value strong").textContent = configuration.value;
      card.querySelector(".metric-value > span").textContent = configuration.unit;
      card.querySelector(".metric-bottom .positive").textContent = configuration.positive;
      card.querySelector(".metric-bottom > span:last-child").textContent = configuration.note;
    });
  }

  function renderGrowthSources() {
    const trend = trendValues();
    document.getElementById("net-increase").innerHTML = `+${formatNumber(trend.net)} <span>家</span>`;
    document.getElementById("growth-sources").innerHTML = reportData.growthSources.map(source => `
      <div><dt>${source.label}</dt><dd>${formatNumber(source.value)} 家 <span>${Math.round(source.value / trend.net * 100)}%</span></dd></div>
    `).join("");
  }

  function projectStatusMarkup(project) {
    return projectState(project) === "ontime"
      ? '<span class="status ontime">已按期</span>'
      : `<span class="status delayed">延期 ${delayDays(project)} 天</span>`;
  }

  function renderDeliveryTables() {
    const stats = deliveryStats();
    const keyBody = document.getElementById("key-delivery-body");
    const allBody = document.getElementById("all-delivery-body");
    keyBody.innerHTML = reportData.projects.filter(project => project.key).map(project => {
      const delayed = projectState(project) === "delayed";
      const date = delayed ? `计划 ${formatMonthDay(project.planned)}` : formatMonthDay(project.completed);
      return `<tr${delayed ? ' class="delayed-row"' : ""} data-project-id="${project.id}"><td data-label="项目与交付物"><strong>${project.name}</strong><small>${project.deliverable}</small></td><td data-label="责任组">${project.team}</td><td data-label="交付日期">${date}</td><td data-label="关键结果">${project.evidence}</td><td data-label="状态">${projectStatusMarkup(project)}</td></tr>`;
    }).join("");
    allBody.innerHTML = reportData.projects.map(project => {
      const delayed = projectState(project) === "delayed";
      const date = delayed ? `计划 ${formatMonthDay(project.planned)}` : formatMonthDay(project.completed);
      return `<tr data-state="${projectState(project)}" data-project-id="${project.id}"><td data-label="项目"><strong>${project.name}</strong></td><td data-label="责任组">${project.team}</td><td data-label="日期">${date}</td><td data-label="验收结果">${project.outcome}</td><td data-label="状态">${projectStatusMarkup(project)}</td></tr>`;
    }).join("");

    document.getElementById("delivery-dialog-title").textContent = `${stats.total} 项交付总清单`;
    const delayedProject = reportData.projects.find(project => projectState(project) === "delayed");
    document.getElementById("delivery-dialog-summary").textContent = `${stats.ontime} 项按期完成，${stats.delayed} 项延期至 ${formatMonthDay(delayedProject.due)}。`;
    document.querySelector('[data-filter="all"]').textContent = `全部 ${stats.total} 项`;
    document.querySelector('[data-filter="ontime"]').textContent = `已按期 ${stats.ontime} 项`;
    document.querySelector('[data-filter="delayed"]').textContent = `延期 ${stats.delayed} 项`;
    document.getElementById("filter-status").textContent = `正在显示全部 ${stats.total} 项`;

    document.querySelector(".exception-days").textContent = `延期 ${delayDays(delayedProject)} 天`;
    document.querySelector(".exception-note > p:not(.mini-label):not(.exception-days)").textContent = delayedProject.reason;
    const exceptionRows = document.querySelectorAll(".exception-note dl > div");
    exceptionRows[0].querySelector("dd").textContent = delayedProject.impact;
    exceptionRows[1].querySelector("dd").textContent = formatFullDate(delayedProject.due);
  }

  function renderBarChart() {
    const groupData = teamOrder.map(team => {
      const projects = reportData.projects.filter(project => project.team === team);
      return { team, planned: projects.length, actual: projects.filter(project => projectState(project) === "ontime").length };
    });
    const maximum = Math.max(...groupData.map(group => group.planned));
    const chart = document.getElementById("bar-chart");
    chart.innerHTML = groupData.map(group => `<div class="bar-row"><div class="bar-label">${group.team}</div><div class="bar-series"><div class="bar-line"><span class="bar plan" style="--bar-size:${group.planned / maximum * 100}%"></span><b>${group.planned}</b></div><div class="bar-line"><span class="bar actual" style="--bar-size:${group.actual / maximum * 100}%"></span><b>${group.actual}</b></div></div></div>`).join("");
    chart.setAttribute("aria-label", groupData.map(group => `${group.team}计划 ${group.planned} 项，实际按期 ${group.actual} 项`).join("；"));
  }

  function renderMatrix() {
    const trend = trendValues();
    const stats = deliveryStats();
    const rows = [
      { dimension: "活跃企业", target: reportData.activeTarget, actual: trend.current, unit: "家", deltaType: "percent", action: "承接升级企业扩容，按周跟踪激活质量" },
      { dimension: "续约金额", target: reportData.renewal.target, actual: reportData.renewal.current, unit: "万元", deltaType: "percent", action: "提前覆盖 2027 年第一季度到期客户" },
      { dimension: "准时交付率", target: reportData.delivery.targetRate, actual: stats.rate, unit: "%", deltaType: "pp", action: "双周依赖评审，风险提前 10 天升级" },
      ...reportData.supplementaryMatrix
    ];
    document.getElementById("matrix-body").innerHTML = rows.map(row => {
      const delta = row.deltaType === "percent" ? (row.actual - row.target) / row.target * 100 : row.actual - row.target;
      const achieved = delta >= 0;
      const deltaCopy = `${achieved ? "超目标" : "低于目标"} ${Math.abs(delta).toFixed(1)}${row.deltaType === "percent" ? "%" : " 个百分点"}`;
      const value = number => `${formatNumber(Number(number.toFixed(1)))}${row.unit === "%" ? "" : " "}${row.unit}`;
      return `<tr><td data-label="业务维度"><strong>${row.dimension}</strong></td><td data-label="11 月目标">≥${value(row.target)}</td><td data-label="实际结果" class="result-cell">${value(row.actual)}</td><td data-label="偏差判断"><span class="matrix-status ${achieved ? "achieved" : "missed"}">${deltaCopy}</span></td><td data-label="12 月修正动作">${row.action}</td></tr>`;
    }).join("");
  }

  function renderDecemberTargets() {
    const trend = trendValues();
    const configurations = {
      active: { value: reportData.decemberTargets.active, current: trend.current, unit: "家", target: reportData.decemberTargets.active },
      renewal: { value: reportData.decemberTargets.renewal, current: reportData.renewal.current, unit: "万元", target: reportData.decemberTargets.renewal }
    };
    Object.entries(configurations).forEach(([key, configuration]) => {
      const block = document.querySelector(`[data-target="${key}"]`);
      block.querySelector("dd").innerHTML = `≥${formatNumber(configuration.target)} <span>${configuration.unit}</span>`;
      block.querySelector("small").textContent = `较 11 月实际至少增长 ${((configuration.target - configuration.current) / configuration.current * 100).toFixed(1)}%`;
    });
    document.querySelector('[data-target="delivery"] dd').innerHTML = `≥${reportData.decemberTargets.deliveryRate}<span>%</span>`;
  }

  function renderReportCounts() {
    const counts = { metrics: 3, projects: reportData.projects.length, issues: document.querySelectorAll("details.issue").length };
    Object.entries(counts).forEach(([key, value]) => {
      const element = document.querySelector(`[data-report-count="${key}"]`);
      if (!element) return;
      const suffix = key === "metrics" ? "项核心成果" : key === "projects" ? "项计划交付" : "项待闭环问题";
      element.textContent = `${value} ${suffix}`;
    });
  }

  function renderReportData() {
    validateReportData();
    renderMetrics();
    renderGrowthSources();
    renderDeliveryTables();
    renderBarChart();
    renderMatrix();
    renderDecemberTargets();
    renderReportCounts();
    document.documentElement.dataset.reportRendered = "true";
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".site-header");
  const progressBar = document.getElementById("reading-progress-bar");
  const chapterButton = document.getElementById("chapter-button");
  const mobileMenu = document.getElementById("mobile-menu");
  const tooltip = document.getElementById("chart-tooltip");
  const chartContainer = document.getElementById("line-chart");
  const sectionIds = ["overview", "delivery", "risks", "plan"];
  const sections = sectionIds.map(id => document.getElementById(id));
  const navLinks = [...document.querySelectorAll("[data-section]")];
  const dialogTriggers = new Map();
  let scrollFrame = 0;

  function setMenu(open) {
    chapterButton.setAttribute("aria-expanded", String(open));
    mobileMenu.hidden = !open;
  }

  chapterButton.addEventListener("click", () => {
    setMenu(chapterButton.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("click", event => {
    if (!mobileMenu.hidden && !header.contains(event.target)) setMenu(false);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      setMenu(false);
      chapterButton.focus();
    }
    hideTooltip();
  });

  document.querySelectorAll("a[href^='#']").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });

  function updateScrollState() {
    scrollFrame = 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressBar.style.width = `${ratio * 100}%`;

    const threshold = header.getBoundingClientRect().height + 150;
    let current = "";
    sections.forEach(section => {
      if (section && section.getBoundingClientRect().top <= threshold) current = section.id;
    });
    navLinks.forEach(link => {
      if (link.dataset.section === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleScrollUpdate() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollUpdate, { passive: true });
  updateScrollState();

  function openDialog(dialog, trigger) {
    if (!dialog) return;
    setMenu(false);
    hideTooltip();
    dialogTriggers.set(dialog, trigger || document.activeElement);
    dialog.showModal();
    document.body.classList.add("dialog-open");
  }

  document.querySelectorAll("[data-dialog-target]").forEach(trigger => {
    trigger.addEventListener("click", () => openDialog(document.getElementById(trigger.dataset.dialogTarget), trigger));
  });

  document.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelectorAll("[data-close-dialog]").forEach(button => {
      button.addEventListener("click", () => dialog.close());
    });

    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) dialog.close();
    });

    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) document.body.classList.remove("dialog-open");
      const trigger = dialogTriggers.get(dialog);
      if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
    });
  });

  const deliveryDialog = document.getElementById("delivery-dialog");
  const filterButtons = [...deliveryDialog.querySelectorAll("[data-filter]")];
  const filterStatus = document.getElementById("filter-status");
  const filterCopy = {
    all: `正在显示全部 ${deliveryStats().total} 项`,
    ontime: `正在显示 ${deliveryStats().ontime} 项按期交付`,
    delayed: `正在显示 ${deliveryStats().delayed} 项延期交付`
  };

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      deliveryDialog.querySelectorAll("tbody tr[data-state]").forEach(row => { row.hidden = filter !== "all" && row.dataset.state !== filter; });
      filterStatus.textContent = filterCopy[filter];
    });
  });

  document.querySelectorAll("details.issue").forEach(issue => {
    const updateToggleCopy = () => {
      const toggle = issue.querySelector(".issue-toggle");
      if (toggle && toggle.firstChild) toggle.firstChild.nodeValue = issue.open ? "收起复盘" : "展开复盘";
    };
    issue.addEventListener("toggle", updateToggleCopy);
    updateToggleCopy();
  });

  let printOpenState = [];
  function preparePrint() {
    setMenu(false);
    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
    printOpenState = [...document.querySelectorAll("details.issue")].map(issue => issue.open);
    document.querySelectorAll("details.issue").forEach(issue => { issue.open = true; });
    hideTooltip();
  }

  function restoreAfterPrint() {
    document.querySelectorAll("details.issue").forEach((issue, index) => {
      if (typeof printOpenState[index] === "boolean") issue.open = printOpenState[index];
    });
    renderLineChart();
    scheduleScrollUpdate();
  }

  window.addEventListener("beforeprint", preparePrint);
  window.addEventListener("afterprint", restoreAfterPrint);

  document.querySelectorAll("[data-print]").forEach(button => {
    button.addEventListener("click", () => {
      const parentDialog = button.closest("dialog[open]");
      if (parentDialog) parentDialog.close();
      window.setTimeout(() => window.print(), reducedMotion.matches ? 0 : 80);
    });
  });

  const trendData = reportData.activeTrend;
  renderReportData();
  const svgNS = "http://www.w3.org/2000/svg";
  let chartWidth = 0;

  function svgElement(tag, attributes = {}, text = "") {
    const element = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    if (text) element.textContent = text;
    return element;
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("zh-CN").format(value);
  }

  function hideTooltip() {
    if (tooltip) tooltip.hidden = true;
  }

  function showTooltip(index, anchor) {
    const item = trendData[index];
    const previous = trendData[index - 1];
    const change = previous ? ((item.value - previous.value) / previous.value) * 100 : null;
    tooltip.innerHTML = `<strong>${item.month} · ${formatNumber(item.value)} 家</strong>${change === null ? "六个月趋势起点" : `较上月 +${change.toFixed(1)}%`}`;
    tooltip.hidden = false;
    const anchorRect = anchor.getBoundingClientRect();
    const tipRect = tooltip.getBoundingClientRect();
    const left = Math.min(window.innerWidth - tipRect.width - 8, Math.max(8, anchorRect.left + anchorRect.width / 2 - tipRect.width / 2));
    let top = anchorRect.top - tipRect.height - 12;
    if (top < 8) top = anchorRect.bottom + 12;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function renderLineChart() {
    if (!chartContainer) return;
    const width = Math.max(280, Math.round(chartContainer.getBoundingClientRect().width || 320));
    const height = width < 460 ? 280 : 320;
    const margin = {
      top: 30,
      right: width < 460 ? 22 : 36,
      bottom: 42,
      left: width < 460 ? 47 : 58
    };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const targetValue = reportData.activeTarget;
    const values = trendData.map(item => item.value);
    const minValue = Math.floor(Math.min(...values) / 2000) * 2000;
    const maxValue = Math.ceil(Math.max(...values, targetValue) / 2000) * 2000;
    const tickStep = (maxValue - minValue) / 3;
    const chartTicks = Array.from({ length: 4 }, (_, index) => minValue + tickStep * index);
    const x = index => margin.left + (plotWidth * index) / (trendData.length - 1);
    const y = value => margin.top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;

    chartContainer.replaceChildren();
    const svg = svgElement("svg", {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      role: "img",
      "aria-label": `${trendData.map(item => `${item.month} ${formatNumber(item.value)} 家`).join("、")}，十一月目标为 ${formatNumber(targetValue)} 家`
    });

    chartTicks.forEach(tick => {
      svg.appendChild(svgElement("line", {
        x1: margin.left, x2: width - margin.right, y1: y(tick), y2: y(tick),
        stroke: tick === 8000 ? "#AAA9A3" : "#D9D8D3", "stroke-width": 1
      }));
      svg.appendChild(svgElement("text", {
        x: margin.left - 10, y: y(tick) + 4, "text-anchor": "end",
        fill: "#60636A", "font-size": width < 460 ? 10 : 11
      }, formatNumber(tick)));
    });

    const targetY = y(targetValue);
    svg.appendChild(svgElement("line", {
      x1: margin.left, x2: width - margin.right, y1: targetY, y2: targetY,
      stroke: "#858A94", "stroke-width": 1.2, "stroke-dasharray": "5 5"
    }));
    svg.appendChild(svgElement("text", {
      x: margin.left + 8, y: targetY - 9, "text-anchor": "start",
      fill: "#60636A", "font-size": width < 460 ? 10 : 11
    }, `11 月目标 ${formatNumber(targetValue)}`));

    const points = trendData.map((item, index) => [x(index), y(item.value)]);
    const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point[0]},${point[1]}`).join(" ");
    const areaPath = `${linePath} L${points[points.length - 1][0]},${y(minValue)} L${points[0][0]},${y(minValue)} Z`;
    svg.appendChild(svgElement("path", { d: areaPath, fill: "#2563EB", opacity: .055 }));
    svg.appendChild(svgElement("path", {
      d: linePath, fill: "none", stroke: "#2563EB", "stroke-width": 2.6,
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }));

    trendData.forEach((item, index) => {
      svg.appendChild(svgElement("text", {
        x: x(index), y: height - 12, "text-anchor": "middle",
        fill: index === trendData.length - 1 ? "#17191D" : "#60636A",
        "font-size": width < 460 ? 10.5 : 11.5,
        "font-weight": index === trendData.length - 1 ? 650 : 400
      }, item.month.replace(" ", "")));

      const point = svgElement("circle", {
        cx: x(index), cy: y(item.value), r: index === trendData.length - 1 ? 6 : 4.5,
        fill: index === trendData.length - 1 ? "#2563EB" : "#F9F8F6",
        stroke: "#2563EB", "stroke-width": 2.2
      });
      svg.appendChild(point);

      const hit = svgElement("circle", {
        cx: x(index), cy: y(item.value), r: 16, fill: "transparent",
        tabindex: 0, role: "img",
        "aria-label": `${item.month}活跃企业 ${formatNumber(item.value)} 家`,
        style: "cursor:pointer"
      });
      hit.addEventListener("pointerenter", () => showTooltip(index, hit));
      hit.addEventListener("pointerleave", hideTooltip);
      hit.addEventListener("focus", () => {
        point.setAttribute("r", "7.5");
        showTooltip(index, hit);
      });
      hit.addEventListener("blur", () => {
        point.setAttribute("r", index === trendData.length - 1 ? "6" : "4.5");
        hideTooltip();
      });
      svg.appendChild(hit);
    });

    const lastIndex = trendData.length - 1;
    const lastPoint = points[lastIndex];
    svg.appendChild(svgElement("circle", {
      cx: lastPoint[0], cy: lastPoint[1], r: 11, fill: "none", stroke: "#2563EB", "stroke-width": 1, opacity: .3,
      "pointer-events": "none"
    }));
    svg.appendChild(svgElement("text", {
      x: lastPoint[0] - 2, y: lastPoint[1] - 19, "text-anchor": "end",
      fill: "#2563EB", "font-size": width < 460 ? 12 : 13, "font-weight": 700
    }, formatNumber(trendData[lastIndex].value)));

    chartContainer.appendChild(svg);
  }

  renderLineChart();
  if ("ResizeObserver" in window) {
    const chartObserver = new ResizeObserver(entries => {
      const nextWidth = Math.round(entries[0].contentRect.width);
      if (nextWidth > 0 && nextWidth !== chartWidth) {
        chartWidth = nextWidth;
        renderLineChart();
      }
    });
    chartObserver.observe(chartContainer);
  }
  function updateScrollableRegions() {
    document.querySelectorAll(".table-scroll-region").forEach(region => {
      const hint = document.getElementById(region.getAttribute("aria-describedby"));
      const scrollable = region.scrollWidth > region.clientWidth + 1;
      region.dataset.scrollable = String(scrollable);
      if (hint) hint.hidden = !scrollable;
    });
  }

  updateScrollableRegions();
  window.addEventListener("resize", updateScrollableRegions, { passive: true });
  window.addEventListener("scroll", hideTooltip, { passive: true });
})();
