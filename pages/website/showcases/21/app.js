/* =========================================================
   大理慢行记 · 交互脚本
   预算统计统一从页面预算表（DOM）汇总，图表与指标同源计算
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 预算分类（颜色与顺序） ---------- */
  var BUDGET_CATEGORIES = [
    { key: "stay", label: "住宿", color: "#0284C7" },
    { key: "food", label: "餐饮", color: "#38BDF8" },
    { key: "transport", label: "交通", color: "#8B5E3C" },
    { key: "ticket", label: "门票体验", color: "#C99A6B" },
    { key: "shop", label: "购物杂费", color: "#CBD5E1" }
  ];
  var budgetDays = [];

  /* ---------- 路线与地点数据 ---------- */
  var DAY_TITLES = { 1: "古城落日", 2: "喜洲稻田", 3: "洱海日出", 4: "古城慢早" };

  var DAY_FOODS = {
    1: ["烤饵块", "玫瑰乳扇", "凉鸡米线", "木瓜水"],
    2: ["破酥粑粑", "周城凉粉", "酸辣鱼", "喜洲粑粑"],
    3: ["海景咖啡", "酸辣鱼", "烤乳扇", "雕梅酒"],
    4: ["砂锅鱼", "烤乳扇", "凉鸡米线", "鲜花饼"]
  };

  var PLACES = [
    { id: "wuhualou", name: "五华楼城楼", days: [1], time: "18:00–19:00", note: "城楼二层西侧，苍山十九峰全景，落日时段最佳。", cost: 0, x: 35.5, y: 66.5 },
    { id: "erhai-gate", name: "洱海门城墙", days: [1, 4], time: "Day 1 17:30–18:00 / Day 4 15:30–16:00", timeByDay: { 1: "17:30–18:00", 4: "15:30–16:00" }, note: "城墙根仰拍，用门洞框住飞檐与远山；Day 4 下午再看一次苍山轮廓。", cost: 0, x: 39.5, y: 68 },
    { id: "renmin-road", name: "人民路中段", days: [1], time: "16:00–17:00", note: "下午侧光扫过石板路，适合拍人物剪影。", cost: 0, x: 31, y: 63 },
    { id: "xizhou-field", name: "喜洲稻田田埂", days: [2], time: "08:00–10:00", note: "顺光，白墙灰瓦与苍山同框，稻穗有细节。", cost: 0, x: 43, y: 29 },
    { id: "haishe", name: "海舌公园栈道", days: [2], time: "12:00–14:00", note: "侧逆光，水面出现星芒，栈道做前景。", cost: 0, x: 47, y: 32 },
    { id: "eco-corridor", name: "生态廊道 S 弯", days: [2], time: "17:00–18:00", note: "逆光剪影，湖面拉出一条金线。", cost: 0, x: 50, y: 38 },
    { id: "xiaoputuo", name: "小普陀观景台", days: [3], time: "06:30–07:30", note: "日出方向，长焦压缩岛阁与远山。", cost: 0, x: 67, y: 52 },
    { id: "shuanglang", name: "双廊玉几岛栈道", days: [3], time: "09:00–11:00", note: "侧光，湖面层次分明，栈道做引导线。", cost: 30, x: 64, y: 26 },
    { id: "wenbi", name: "文笔村水镜", days: [3], time: "14:00–16:00", note: "无风时倒影最完整，蹲低机位贴水面。", cost: 60, x: 71, y: 62 },
    { id: "bedsheet-factory", name: "床单厂红砖墙", days: [4], time: "09:00–11:00", note: "漫射光，适合人像与手作静物。", cost: 0, x: 29.5, y: 58.5 },
    { id: "market", name: "古城菜市场", days: [4], time: "12:00–13:00", note: "生活气最足，抓拍摊主与食材。", cost: 0, x: 33, y: 61.5 }
  ];

  /* ---------- 图片灯箱数据 ---------- */
  var LIGHTBOX_ITEMS = [
    {
      src: "assets/img/day1-old-town.jpg",
      alt: "大理古城的青瓦屋脊与远处的苍山，落日把云层染成暖色",
      caption: "大理古城 · 五华楼落日 — 苍山十九峰在落日里由蓝转粉，城楼二层是古城最好的观景位。"
    },
    {
      src: "assets/img/day2-xizhou.jpg",
      alt: "喜洲金黄稻田与白族民居",
      caption: "喜洲 · 稻田与白族民居 — 九月稻子转金，田埂步道从严家大院一直通到苍山脚下。"
    },
    {
      src: "assets/img/day3-sunrise.jpg",
      alt: "洱海小普陀日出与湖面渔船",
      caption: "洱海 · 小普陀日出 — 日出前二十分钟湖面起雾，渔船与岛阁只剩剪影。"
    },
    {
      src: "assets/img/day4-food.jpg",
      alt: "大理地道早餐：乳扇、饵块与砂锅鱼",
      caption: "大理 · 一桌在地早餐 — 烤乳扇、饵块、砂锅鱼与一壶普洱，是古城慢早的全部内容。"
    }
  ];

  const groupItinerary = () => (document.getElementById('groupEstimate').textContent || '')+'\n'+ITINERARY_TEXT;
  var ITINERARY_TEXT = [
    "大理 4 天 3 晚慢生活旅行指南（人均 ¥2,180，不含往返大交通）",
    "",
    "Day 1 古城落日｜人均 ¥520",
    "14:00 抵达大理站 → 15:00 人民路民宿入住 → 16:30 复兴路、人民路慢逛 → 18:00 五华楼看落日 → 19:30 人民路夜市晚餐",
    "机位：五华楼城楼（18:00–19:00）、洱海门城墙（17:30–18:00）、人民路中段（16:00–17:00）",
    "美食：烤饵块 ¥8、玫瑰乳扇 ¥12、凉鸡米线 ¥16、木瓜水 ¥6",
    "",
    "Day 2 喜洲稻田｜人均 ¥610",
    "07:30 古城租电动车 → 08:30 喜洲古镇 → 10:00 喜洲稻田 → 12:30 海舌公园 → 14:30 周城扎染坊 → 17:00 生态廊道骑行返程",
    "机位：喜洲稻田田埂（08:00–10:00）、海舌公园栈道（12:00–14:00）、生态廊道 S 弯（17:00–18:00）",
    "美食：破酥粑粑 ¥10、周城凉粉 ¥12、酸辣鱼 ¥68/锅、喜洲粑粑 ¥10",
    "",
    "Day 3 洱海日出｜人均 ¥580",
    "06:00 包车去挖色 → 06:40 小普陀日出 → 08:30 双廊玉几岛 → 11:00 双廊早午餐 → 14:00 文笔村天空之镜 → 16:30 挖色码头",
    "机位：小普陀观景台（06:30–07:30）、双廊玉几岛栈道（09:00–11:00）、文笔村水镜（14:00–16:00）",
    "美食：海景咖啡 ¥38、酸辣鱼 ¥68/锅、烤乳扇 ¥12、雕梅酒 ¥30/杯",
    "",
    "Day 4 古城慢早｜人均 ¥470",
    "08:30 床单厂艺术区 → 10:30 扎染体验课（¥190） → 12:30 古城菜市场 → 14:00 三月街集市 → 16:00 返程",
    "机位：床单厂红砖墙（09:00–11:00）、古城菜市场（12:00–13:00）、洱海门城楼（15:30–16:00）",
    "美食：砂锅鱼 ¥88/锅、烤乳扇 ¥12、凉鸡米线 ¥16、鲜花饼 ¥15/袋",
    "",
    "预算按双人分摊后的单价估算，不含往返大交通；价格为 2026 年春季参考价，旺季住宿需上浮 40%–60%。"
  ].join("\n");

  /* ---------- 工具 ---------- */
  var SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        node.setAttribute(key, attrs[key]);
      });
    }
    return node;
  }

  function svgText(x, y, content, attrs) {
    var t = svgEl("text", Object.assign({ x: x, y: y }, attrs || {}));
    t.textContent = content;
    return t;
  }

  function formatMoney(value) {
    return "¥" + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function getPlace(id) {
    for (var i = 0; i < PLACES.length; i += 1) {
      if (PLACES[i].id === id) return PLACES[i];
    }
    return null;
  }

  /* ---------- 从页面预算表汇总数据（唯一数据源） ---------- */
  function collectBudget() {
    var tables = Array.prototype.slice.call(document.querySelectorAll("[data-budget-table]"));
    budgetDays = tables.map(function (table) {
      var day = { label: table.getAttribute("data-label") || "", total: 0 };
      BUDGET_CATEGORIES.forEach(function (category) { day[category.key] = 0; });

      Array.prototype.forEach.call(table.querySelectorAll("tbody tr"), function (row) {
        var cat = row.getAttribute("data-cat");
        var amount = Number(row.getAttribute("data-amount")) || 0;
        if (Object.prototype.hasOwnProperty.call(day, cat)) day[cat] += amount;
        day.total += amount;
      });

      var totalCell = table.querySelector("[data-day-total]");
      if (totalCell) totalCell.textContent = formatMoney(day.total);
      return day;
    });

    var categoryTotals = {};
    BUDGET_CATEGORIES.forEach(function (category) { categoryTotals[category.key] = 0; });
    var grandTotal = 0;
    budgetDays.forEach(function (day) {
      grandTotal += day.total;
      BUDGET_CATEGORIES.forEach(function (category) {
        categoryTotals[category.key] += day[category.key];
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-bind='total']"), function (el) {
      el.textContent = formatMoney(grandTotal);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-cat-total]"), function (el) {
      var key = el.getAttribute("data-cat-total");
      el.textContent = String(categoryTotals[key] || 0);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-cat-bar]"), function (el) {
      var key = el.getAttribute("data-cat-bar");
      el.style.flex = String(categoryTotals[key] || 0);
    });
    budgetDays.forEach(function (day, index) {
      var label = document.querySelector('[data-day-total-label="' + (index + 1) + '"]');
      if (label) label.textContent = formatMoney(day.total);
    });

    return { days: budgetDays, grandTotal: grandTotal, categoryTotals: categoryTotals };
  }

  /* ---------- 堆叠条形图 ---------- */
  function renderBarChart() {
    var host = document.getElementById("barChart");
    if (!host || !budgetDays.length) return;

    var compact = host.clientWidth < 420;
    var W = compact ? 400 : 640;
    var H = compact ? 312 : 300;
    var margin = compact
      ? { top: 26, right: 10, bottom: 36, left: 36 }
      : { top: 24, right: 14, bottom: 38, left: 46 };
    var pw = W - margin.left - margin.right;
    var ph = H - margin.top - margin.bottom;
    var yMax = 700;
    var ticks = compact ? [0, 300, 600] : [0, 200, 400, 600];
    var axisFont = compact ? 11 : 10;
    var labelFont = compact ? 12 : 11;

    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-hidden": "true" });

    ticks.forEach(function (value) {
      var y = margin.top + ph - (value / yMax) * ph;
      svg.appendChild(svgEl("line", {
        x1: margin.left, x2: W - margin.right, y1: y, y2: y,
        stroke: value === 0 ? "#CBD5E1" : "#E3EDF4",
        "stroke-width": 1,
        "stroke-dasharray": value === 0 ? "none" : "3 4"
      }));
      svg.appendChild(svgText(margin.left - 8, y + 4, String(value), {
        "text-anchor": "end", "font-size": axisFont, fill: "#5F6E79"
      }));
    });

    var groupWidth = pw / budgetDays.length;
    var barWidth = compact ? 52 : 64;

    budgetDays.forEach(function (day, index) {
      var x = margin.left + groupWidth * index + (groupWidth - barWidth) / 2;
      var accumulated = 0;

      BUDGET_CATEGORIES.forEach(function (category) {
        var value = day[category.key];
        if (value <= 0) return;
        var height = (value / yMax) * ph;
        var y = margin.top + ph - ((accumulated + value) / yMax) * ph;
        svg.appendChild(svgEl("rect", {
          x: x, y: y, width: barWidth, height: height,
          fill: category.color, rx: 1
        }));
        accumulated += value;
      });

      var centerX = margin.left + groupWidth * index + groupWidth / 2;
      svg.appendChild(svgText(centerX, margin.top + ph + (compact ? 19 : 20), day.label, {
        "text-anchor": "middle", "font-size": labelFont, fill: "#44555F"
      }));
      svg.appendChild(svgText(centerX, margin.top + ph - (day.total / yMax) * ph - 8, formatMoney(day.total), {
        "text-anchor": "middle", "font-size": labelFont, "font-weight": 600, fill: "#17252E", "class": "val"
      }));
    });

    host.innerHTML = "";
    host.appendChild(svg);
    host.setAttribute(
      "aria-label",
      "Day 1 至 Day 4 每日人均预算堆叠条形图，总额分别为 " +
        budgetDays.map(function (day) { return day.total; }).join("、") + " 元"
    );
  }

  /* ---------- 折线图 ---------- */
  function renderLineChart() {
    var host = document.getElementById("lineChart");
    if (!host || !budgetDays.length) return;

    var compact = host.clientWidth < 420;
    var W = compact ? 400 : 640;
    var H = compact ? 312 : 300;
    var margin = compact
      ? { top: 28, right: 42, bottom: 36, left: 36 }
      : { top: 26, right: 54, bottom: 38, left: 46 };
    var pw = W - margin.left - margin.right;
    var ph = H - margin.top - margin.bottom;
    var kmMax = 30;
    var moneyMax = 2400;
    var kmTicks = compact ? [0, 15, 30] : [0, 10, 20, 30];
    var moneyTicks = compact ? [0, 1200, 2400] : [0, 800, 1600, 2400];
    var axisFont = compact ? 11 : 10;
    var labelFont = compact ? 11.5 : 11;

    var km = [9, 27, 17, 5];
    var money = [];
    var accumulated = 0;
    budgetDays.forEach(function (day) {
      accumulated += day.total;
      money.push(accumulated);
    });

    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-hidden": "true" });

    function yKm(value) { return margin.top + ph - (value / kmMax) * ph; }
    function yMoney(value) { return margin.top + ph - (value / moneyMax) * ph; }

    kmTicks.forEach(function (value) {
      var y = yKm(value);
      svg.appendChild(svgEl("line", {
        x1: margin.left, x2: W - margin.right, y1: y, y2: y,
        stroke: value === 0 ? "#CBD5E1" : "#E3EDF4",
        "stroke-width": 1,
        "stroke-dasharray": value === 0 ? "none" : "3 4"
      }));
      svg.appendChild(svgText(margin.left - 8, y + 4, String(value), {
        "text-anchor": "end", "font-size": axisFont, fill: "#5F6E79"
      }));
    });

    moneyTicks.forEach(function (value) {
      var y = yMoney(value);
      svg.appendChild(svgText(W - margin.right + 8, y + 4, String(value), {
        "text-anchor": "start", "font-size": axisFont, fill: "#A0714F"
      }));
    });

    svg.appendChild(svgText(margin.left, margin.top - 10, "公里", {
      "font-size": 10, fill: "#0369A1", "letter-spacing": "0.05em"
    }));
    svg.appendChild(svgText(W - margin.right, margin.top - 10, "元", {
      "text-anchor": "end", "font-size": 10, fill: "#A0714F", "letter-spacing": "0.05em"
    }));

    var step = pw / budgetDays.length;
    var xs = budgetDays.map(function (_, index) { return margin.left + step * (index + 0.5); });

    var areaPoints = [margin.left + " " + yKm(0)];
    xs.forEach(function (x, i) { areaPoints.push(x + " " + yKm(km[i])); });
    areaPoints.push((margin.left + pw) + " " + yKm(0));
    svg.appendChild(svgEl("polygon", {
      points: areaPoints.join(","),
      fill: "rgba(2, 132, 199, 0.10)",
      stroke: "none"
    }));

    var moneyPoints = xs.map(function (x, i) { return x + " " + yMoney(money[i]); });
    svg.appendChild(svgEl("polyline", {
      points: moneyPoints.join(","),
      fill: "none",
      stroke: "#8B5E3C",
      "stroke-width": 2,
      "stroke-dasharray": "6 5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }));

    var kmPoints = xs.map(function (x, i) { return x + " " + yKm(km[i]); });
    svg.appendChild(svgEl("polyline", {
      points: kmPoints.join(","),
      fill: "none",
      stroke: "#0284C7",
      "stroke-width": 2.4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }));

    xs.forEach(function (x, i) {
      svg.appendChild(svgEl("circle", {
        cx: x, cy: yMoney(money[i]), r: 3.6,
        fill: "#fff", stroke: "#8B5E3C", "stroke-width": 2
      }));
      svg.appendChild(svgText(x + (compact ? 7 : 9), yMoney(money[i]) + 14, formatMoney(money[i]), {
        "font-size": labelFont, fill: "#8B5E3C", "class": "val"
      }));

      svg.appendChild(svgEl("circle", {
        cx: x, cy: yKm(km[i]), r: 4,
        fill: "#0284C7", stroke: "#fff", "stroke-width": 2
      }));
      svg.appendChild(svgText(x, yKm(km[i]) - 11, String(km[i]), {
        "text-anchor": "middle", "font-size": labelFont, "font-weight": 600, fill: "#0369A1", "class": "val"
      }));

      svg.appendChild(svgText(x, margin.top + ph + 20, budgetDays[i].label, {
        "text-anchor": "middle", "font-size": labelFont, fill: "#44555F"
      }));
    });

    host.innerHTML = "";
    host.appendChild(svg);
    host.setAttribute(
      "aria-label",
      "四天移动里程与人均累计花费折线图，Day 2 移动里程最高，累计花费在 Day 4 达到 " + money[money.length - 1] + " 元"
    );
  }

  /* ---------- 天数切换 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".day-panel"));
  var currentDay = 1;

  function setRailActive(day) {
    Array.prototype.forEach.call(document.querySelectorAll(".rail-day"), function (item) {
      item.classList.toggle("is-active", Number(item.getAttribute("data-day")) === day);
    });
  }

  function activateDay(day, options) {
    var opts = options || {};
    currentDay = day;

    tabs.forEach(function (tab) {
      var selected = Number(tab.getAttribute("data-tab")) === day;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
      if (selected && opts.focus) tab.focus();
    });

    panels.forEach(function (panel) {
      var selected = Number(panel.getAttribute("data-panel")) === day;
      panel.hidden = !selected;
      panel.classList.remove("is-entering");
      if (selected) {
        void panel.offsetWidth;
        panel.classList.add("is-entering");
      }
    });

    setRailActive(day);

    if (opts.scroll) {
      var target = document.getElementById("itinerary");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activateDay(Number(tab.getAttribute("data-tab")));
    });
  });

  var tablist = document.querySelector(".tabs");
  if (tablist) {
    tablist.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      var direction = event.key === "ArrowRight" ? 1 : -1;
      var next = ((currentDay - 1 + direction) + tabs.length) % tabs.length + 1;
      activateDay(next, { focus: true });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-goto-day]"), function (button) {
    button.addEventListener("click", function () {
      activateDay(Number(button.getAttribute("data-goto-day")), { scroll: true });
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("a[data-day]"), function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      activateDay(Number(link.getAttribute("data-day")), { scroll: true });
      closeDrawer();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-scroll]"), function (link) {
    link.addEventListener("click", function (event) {
      var selector = link.getAttribute("data-scroll");
      var target = selector === "#top" ? document.body : document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      if (selector === "#top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      closeDrawer();
    });
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setRailActive(Number(entry.target.getAttribute("data-day")));
        }
      });
    }, { threshold: [0.55] });

    Array.prototype.forEach.call(document.querySelectorAll(".day-card"), function (card) {
      observer.observe(card);
    });
  }

  /* ---------- 手机抽屉 ---------- */
  var drawer = document.getElementById("mobileDrawer");
  var menuBtn = document.querySelector(".menu-btn");

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "打开菜单");
    }
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      var isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      menuBtn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      menuBtn.setAttribute("aria-label", isOpen ? "打开菜单" : "关闭菜单");
    });
  }

  /* ---------- 灯箱 ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var lightboxIndex = 0;
  var lightboxReturnFocus = null;

  function renderLightbox() {
    var item = LIGHTBOX_ITEMS[lightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = (lightboxIndex + 1) + " / " + LIGHTBOX_ITEMS.length;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lightboxIndex = (index + LIGHTBOX_ITEMS.length) % LIGHTBOX_ITEMS.length;
    lightboxReturnFocus = document.activeElement;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = lightbox.querySelector("[data-lightbox-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxReturnFocus && typeof lightboxReturnFocus.focus === "function") {
      lightboxReturnFocus.focus();
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-lightbox]"), function (img) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "放大查看：" + (img.alt || "行程图片"));
    img.addEventListener("click", function (event) {
      event.stopPropagation();
      openLightbox(Number(img.getAttribute("data-lightbox")));
    });
    img.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(Number(img.getAttribute("data-lightbox")));
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    Array.prototype.forEach.call(lightbox.querySelectorAll("[data-lightbox-close]"), function (btn) {
      btn.addEventListener("click", closeLightbox);
    });
    var prevBtn = lightbox.querySelector("[data-lightbox-prev]");
    var nextBtn = lightbox.querySelector("[data-lightbox-next]");
    if (prevBtn) prevBtn.addEventListener("click", function () { openLightbox(lightboxIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { openLightbox(lightboxIndex + 1); });
    lightbox.addEventListener("keydown", function (event) { trapFocus(lightbox, event); });
  }

  /* ---------- 预算口径弹窗 ---------- */
  var modal = document.getElementById("budgetModal");
  var modalReturnFocus = null;

  function openModal() {
    if (!modal) return;
    modalReturnFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (modalReturnFocus && typeof modalReturnFocus.focus === "function") {
      modalReturnFocus.focus();
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-open-budget]"), function (btn) {
    btn.addEventListener("click", function () {
      closeDrawer();
      openModal();
    });
  });

  if (modal) {
    Array.prototype.forEach.call(modal.querySelectorAll("[data-modal-close]"), function (btn) {
      btn.addEventListener("click", closeModal);
    });
    modal.addEventListener("keydown", function (event) { trapFocus(modal, event); });
  }

  /* ---------- 焦点圈定 ---------- */
  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    var nodes = container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- 收藏 ---------- */
  var FAV_KEY = "dali-slow-journal-favs";
  var favs = [];

  function readFavs() {
    try {
      var stored = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      favs = Array.isArray(stored) ? stored : [];
    } catch (err) {
      favs = [];
    }
  }

  function writeFavs() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    } catch (err) {
      /* 本地存储不可用时仅保留当前会话状态 */
    }
  }

  function isFav(id) {
    return favs.indexOf(id) > -1;
  }

  function toggleFav(id) {
    var place = getPlace(id);
    if (!place) return;
    var index = favs.indexOf(id);
    if (index > -1) {
      favs.splice(index, 1);
    } else {
      favs.push(id);
    }
    writeFavs();
    renderFavState();
    showToast((isFav(id) ? "已收藏：" : "已取消收藏：") + place.name);
  }

  function renderFavState() {
    var count = document.querySelector("[data-fav-count]");
    if (count) count.textContent = String(favs.length);

    Array.prototype.forEach.call(document.querySelectorAll("[data-fav]"), function (btn) {
      var active = isFav(btn.getAttribute("data-fav"));
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.textContent = active ? "★" : "☆";
    });

    Array.prototype.forEach.call(document.querySelectorAll(".map-point"), function (btn) {
      btn.classList.toggle("is-fav", isFav(btn.getAttribute("data-place")));
    });

    var modalFav = document.getElementById("placeModalFav");
    if (modalFav && currentPlaceId) {
      var active = isFav(currentPlaceId);
      modalFav.setAttribute("aria-pressed", active ? "true" : "false");
      modalFav.textContent = active ? "★ 已收藏" : "☆ 收藏地点";
    }
  }

  /* ---------- 打卡地图 ---------- */
  var currentMapDay = "all";

  function renderMap() {
    var host = document.getElementById("mapPoints");
    if (!host) return;
    try {
      host.innerHTML = "";
      PLACES.forEach(function (place) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map-point";
        btn.style.left = place.x + "%";
        btn.style.top = place.y + "%";
        btn.setAttribute("data-place", place.id);
        btn.setAttribute(
          "aria-label",
          "查看" + place.name + "详情，" + place.days.map(function (d) { return "Day " + d; }).join("、")
        );
        btn.innerHTML =
          '<span class="map-point__dot" aria-hidden="true"></span>' +
          '<span class="map-point__label">' + place.name + "</span>";
        btn.addEventListener("click", function () { openPlace(place.id, btn); });
        host.appendChild(btn);
      });
      applyMapFilter(currentMapDay);
    } catch (err) {
      var fallback = document.getElementById("mapFallback");
      if (fallback) fallback.hidden = false;
    }
  }

  function applyMapFilter(day) {
    currentMapDay = day;
    var map = document.getElementById("checkinMap");
    if (map) map.classList.toggle("is-filtered", day !== "all");

    Array.prototype.forEach.call(document.querySelectorAll(".map-point"), function (btn) {
      var place = getPlace(btn.getAttribute("data-place"));
      var show = day === "all" || (place && place.days.indexOf(Number(day)) > -1);
      btn.hidden = !show;
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-map-day]"), function (chip) {
      var active = chip.getAttribute("data-map-day") === String(day);
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-map-day]"), function (chip) {
    chip.addEventListener("click", function () {
      var day = chip.getAttribute("data-map-day");
      applyMapFilter(day);
      if (day !== "all") activateDay(Number(day));
    });
  });

  /* ---------- 离线行程清单 ---------- */
  function renderOfflineList() {
    var host = document.getElementById("offlineList");
    if (!host) return;
    host.innerHTML = "";

    [1, 2, 3, 4].forEach(function (day) {
      var group = document.createElement("li");
      group.className = "offline-group";

      var title = document.createElement("p");
      title.className = "offline-group__title";
      var dayTotal = budgetDays[day - 1] ? budgetDays[day - 1].total : 0;
      title.innerHTML =
        "<span>Day " + day + " · " + DAY_TITLES[day] + "</span><b>" + formatMoney(dayTotal) + "</b>";
      group.appendChild(title);

      var list = document.createElement("ul");
      list.className = "offline-items";
      PLACES.forEach(function (place) {
        if (place.days.indexOf(day) === -1) return;
        var item = document.createElement("li");
        item.className = "offline-item";
        item.innerHTML =
          '<span class="offline-item__time">' + (place.timeByDay && place.timeByDay[day] ? place.timeByDay[day] : place.time).split("–")[0] + "</span>" +
          '<span class="offline-item__name">' + place.name + "</span>" +
          '<span class="offline-item__cost">' + (place.cost ? "¥" + place.cost : "免费") + "</span>" +
          '<button type="button" class="fav-icon" data-fav="' + place.id + '" aria-pressed="false" aria-label="收藏 ' + place.name + '">☆</button>';
        list.appendChild(item);
      });
      group.appendChild(list);
      host.appendChild(group);
    });

    Array.prototype.forEach.call(host.querySelectorAll("[data-fav]"), function (btn) {
      btn.addEventListener("click", function () {
        toggleFav(btn.getAttribute("data-fav"));
      });
    });
  }

  /* ---------- 地点详情 ---------- */
  var currentPlaceId = null;
  var placeReturnFocus = null;
  var placeModal = document.getElementById("placeModal");

  function openPlace(id, trigger) {
    var place = getPlace(id);
    if (!place || !placeModal) return;
    currentPlaceId = id;
    placeReturnFocus = trigger || document.activeElement;

    document.getElementById("placeModalMeta").textContent =
      place.days.map(function (d) { return "Day " + d; }).join(" / ") + " · " + place.time;
    document.getElementById("placeModalTitle").textContent = place.name;
    document.getElementById("placeModalNote").textContent = place.note;
    document.getElementById("placeModalCost").textContent = place.cost ? "¥" + place.cost + " / 人" : "免费";
    document.getElementById("placeModalDay").textContent =
      "Day " + place.days[0] + " · " + DAY_TITLES[place.days[0]];
    document.getElementById("placeModalFood").textContent =
      DAY_FOODS[place.days[0]].slice(0, 2).join("、");

    placeModal.hidden = false;
    document.body.style.overflow = "hidden";
    renderFavState();
    var favBtn = document.getElementById("placeModalFav");
    if (favBtn) favBtn.focus();
  }

  function closePlace() {
    if (!placeModal || placeModal.hidden) return;
    placeModal.hidden = true;
    document.body.style.overflow = "";
    if (placeReturnFocus && typeof placeReturnFocus.focus === "function") {
      placeReturnFocus.focus();
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-place-close]"), function (btn) {
    btn.addEventListener("click", closePlace);
  });

  if (placeModal) {
    placeModal.addEventListener("keydown", function (event) { trapFocus(placeModal, event); });
  }

  var placeFavBtn = document.getElementById("placeModalFav");
  if (placeFavBtn) {
    placeFavBtn.addEventListener("click", function () {
      if (currentPlaceId) toggleFav(currentPlaceId);
    });
  }

  var placeRouteBtn = document.getElementById("placeModalRoute");
  if (placeRouteBtn) {
    placeRouteBtn.addEventListener("click", function () {
      var place = getPlace(currentPlaceId);
      if (!place) return;
      closePlace();
      activateDay(place.days[0], { scroll: true });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".spot-link"), function (btn) {
    btn.addEventListener("click", function () {
      openPlace(btn.getAttribute("data-place"), btn);
    });
  });

  /* ---------- 宽表滚动提示 ---------- */
  function renderTableHints() {
    Array.prototype.forEach.call(document.querySelectorAll(".table-wrap"), function (wrap) {
      var previous = wrap.previousElementSibling;
      if (previous && previous.classList.contains("table-hint")) previous.remove();

      if (wrap.scrollWidth > wrap.clientWidth + 2) {
        var hint = document.createElement("p");
        hint.className = "table-hint";
        hint.textContent = "左右滑动查看完整表格";
        wrap.parentNode.insertBefore(hint, wrap);
      }
    });
  }

  /* ---------- 全局键盘 ---------- */
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (placeModal && !placeModal.hidden) { closePlace(); return; }
      if (modal && !modal.hidden) { closeModal(); return; }
      if (lightbox && !lightbox.hidden) { closeLightbox(); return; }
      if (drawer && !drawer.hidden) { closeDrawer(); if (menuBtn) menuBtn.focus(); }
    }
    if (lightbox && !lightbox.hidden) {
      if (event.key === "ArrowRight") openLightbox(lightboxIndex + 1);
      if (event.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
    }
  });

  /* ---------- 复制行程清单 ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2400);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyItinerary() {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(groupItinerary()).then(function () {
        showToast("行程清单已复制，可粘贴到备忘录");
      }).catch(function () {
        if (fallbackCopy(groupItinerary())) {
          showToast("行程清单已复制，可粘贴到备忘录");
        } else {
          showToast("复制失败，请长按页面文字手动复制");
        }
      });
      return;
    }
    if (fallbackCopy(groupItinerary())) {
      showToast("行程清单已复制，可粘贴到备忘录");
    } else {
      showToast("复制失败，请长按页面文字手动复制");
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy-itinerary]"), function (btn) {
    btn.addEventListener("click", function () {
      closeDrawer();
      copyItinerary();
    });
  });

  /* ---------- 统计计数（与地点、美食数据同源） ---------- */
  function renderCounts() {
    var spots = PLACES.reduce(function (sum, place) { return sum + place.days.length; }, 0);
    var foods = Object.keys(DAY_FOODS).reduce(function (sum, key) { return sum + DAY_FOODS[key].length; }, 0);
    var spotsEl = document.querySelector('[data-bind="spots"]');
    var foodsEl = document.querySelector('[data-bind="foods"]');
    if (spotsEl) spotsEl.textContent = String(spots);
    if (foodsEl) foodsEl.textContent = String(foods);
  }

  /* ---------- 初始化 ---------- */
  function renderCharts() {
    renderBarChart();
    renderLineChart();
  }

  readFavs();
  collectBudget();
  renderCharts();
  renderMap();
  renderOfflineList();
  renderCounts();
  renderFavState();
  renderTableHints();
  activateDay(1);

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      renderCharts();
      renderTableHints();
    }, 180);
  });
})();
