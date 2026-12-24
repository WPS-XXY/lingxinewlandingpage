/* 灵犀产品研发团队 · 新人入职指南
   通勤线路图：清单进度驱动列车，搜索与分类，FAQ，预约 */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 顶栏滚动状态 ---------- */
  var topbar = document.getElementById("topbar");
  function syncTopbar() {
    if (!topbar) return;
    topbar.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", syncTopbar, { passive: true });
  syncTopbar();

  /* ---------- 移动导航 ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");

  function closeMenu() {
    if (!menuBtn || !nav) return;
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "打开导航菜单");
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeMenu();
    });
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(e.target) || menuBtn.contains(e.target)) return;
      closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* ---------- 首周清单与线路 ---------- */
  var CHECK_KEY = "lingxi.onboarding.checklist.v1";
  var TOTAL = 8;
  var allChecks = Array.prototype.slice.call(document.querySelectorAll(".task__check"));
  var progressBar = document.getElementById("progressBar");
  var progressPercent = document.getElementById("progressPercent");
  var progressCount = document.getElementById("progressCount");
  var progressHint = document.getElementById("progressHint");
  var doneNote = document.getElementById("doneNote");
  var resetBtn = document.getElementById("resetBtn");
  var heroProgressBar = document.getElementById("heroProgressBar");
  var heroProgressText = document.getElementById("heroProgressText");
  var metricDone = document.getElementById("metricDone");
  var metricDoneNote = document.getElementById("metricDoneNote");
  var CIRCUMFERENCE = 2 * Math.PI * 52;

  var STOPS = [
    { name: "设备与账号", tasks: [0, 2] },
    { name: "文档与安全", tasks: [1, 3] },
    { name: "目标与沟通", tasks: [4, 5] },
    { name: "工作台账", tasks: [6] },
    { name: "首周复盘", tasks: [7] },
    { name: "第二周", tasks: [], locked: true }
  ];
  var stopEls = Array.prototype.slice.call(document.querySelectorAll(".line-stop"));
  var cubeEls = Array.prototype.slice.call(document.querySelectorAll(".stop3d"));
  var badgeEls = Array.prototype.slice.call(document.querySelectorAll(".badge"));
  var lineProgress = document.getElementById("lineProgress");
  var lineTrain = document.getElementById("train3d");
  var xpValue = document.getElementById("xpValue");
  var xpLevel = document.getElementById("xpLevel");
  var badgeCount = document.getElementById("badgeCount");
  var confetti = document.getElementById("confetti");
  var lastDone = 0;
  var BADGE_NAMES = ["装备就位", "手册通关", "融入团队", "开始记录", "首周毕业"];
  function unlockedCount() {
    return document.querySelectorAll(".badge.is-unlocked").length;
  }
  var lineStation = document.getElementById("lineStation");
  var lineStationName = document.getElementById("lineStationName");

  var hints = [
    "从第一项开始，先去领门禁卡。",
    "设备与账号就绪后，再去读协作手册。",
    "账号都通了，接下来是信息安全学习。",
    "进度过半，记得和导师对一次首月需求。",
    "欢迎会别迟到，准备一分钟自我介绍。",
    "开始记工作台账，疑问也一起记下来。",
    "最后一步：和导师复盘这周。",
    "全部完成，和导师约下周的第一杯咖啡。"
  ];

  function readState() {
    try {
      var raw = window.localStorage.getItem(CHECK_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeState() {
    try {
      var state = [];
      for (var i = 0; i < TOTAL; i++) {
        var box = document.querySelector('.task__check[data-task="' + i + '"]');
        state.push(box ? !!box.checked : false);
      }
      window.localStorage.setItem(CHECK_KEY, JSON.stringify(state));
    } catch (err) {
      /* 隐私模式下忽略存储失败 */
    }
  }

  function syncTask(index, checked) {
    var boxes = document.querySelectorAll('.task__check[data-task="' + index + '"]');
    Array.prototype.forEach.call(boxes, function (box) {
      box.checked = checked;
      var host = box.closest(".task") || box.closest(".mini-task");
      if (host) host.classList.toggle("is-done", checked);
    });
  }

  function isTaskDone(index) {
    var box = document.querySelector('.task__check[data-task="' + index + '"]');
    return !!(box && box.checked);
  }

  function renderLine(done) {
    var completedStops = 0;
    var currentStop = 0;
    var unlocked = 0;

    stopEls.forEach(function (el, i) {
      var tasks = STOPS[i].tasks;
      var total = tasks.length;
      var doneCount = tasks.filter(isTaskDone).length;
      var countEl = el.querySelector(".line-stop__count");
      var full = total > 0 && doneCount === total;

      el.classList.toggle("is-done", full);
      el.classList.toggle("is-locked", !!STOPS[i].locked && doneCount < total);
      if (countEl) {
        countEl.textContent = total === 0 ? "待开启" : doneCount + "/" + total;
      }

      var cube = cubeEls[i];
      if (cube) {
        cube.classList.toggle("is-done", full);
        cube.classList.toggle("is-locked", !!STOPS[i].locked);
      }

      if (full) unlocked++;
      var badge = badgeEls[i];
      if (badge) badge.classList.toggle("is-unlocked", full);
    });

    for (var i = 0; i < STOPS.length - 1; i++) {
      if (STOPS[i].tasks.every(isTaskDone)) completedStops++;
      else break;
    }
    currentStop = Math.min(completedStops, STOPS.length - 1);

    stopEls.forEach(function (el, i) {
      el.classList.toggle("is-current", i === currentStop && completedStops < STOPS.length - 1);
    });
    cubeEls.forEach(function (el, i) {
      el.classList.toggle("is-current", i === currentStop && completedStops < STOPS.length - 1);
    });
    if (completedStops === STOPS.length - 1) {
      var last = stopEls[STOPS.length - 1];
      var lastCube = cubeEls[STOPS.length - 1];
      if (last) {
        last.classList.remove("is-locked");
        last.classList.add("is-current");
        var lastCount = last.querySelector(".line-stop__count");
        if (lastCount) lastCount.textContent = "已开启";
      }
      if (lastCube) {
        lastCube.classList.remove("is-locked");
        lastCube.classList.add("is-current");
      }
    }

    var lineRatio = (completedStops + 0.5) / STOPS.length;
    if (lineProgress) lineProgress.style.width = (lineRatio * 100) + "%";
    if (lineTrain) {
      var trainRatio = Math.max(0, lineRatio - 0.04);
      lineTrain.style.left = "calc(" + (trainRatio * 100) + "% - 13px)";
    }
    if (lineStation) {
      lineStation.textContent = completedStops >= STOPS.length - 1
        ? "终点站"
        : "第 " + (currentStop + 1) + " 站";
    }
    if (lineStationName) lineStationName.textContent = STOPS[currentStop].name;

    if (xpValue) xpValue.textContent = String(done * 10);
    if (xpLevel) {
      xpLevel.textContent = done * 10 >= 60 ? "独当一面" : done * 10 >= 30 ? "上手" : "见习";
    }
    if (badgeCount) badgeCount.textContent = unlocked + " / 5 已解锁";

    if (metricDoneNote) {
      metricDoneNote.textContent = completedStops === 0
        ? "列车停在始发站"
        : completedStops >= STOPS.length - 1
          ? "已抵达终点站，可以约导师复盘"
          : "列车已到第 " + (currentStop + 1) + " 站";
    }
  }

  function renderProgress() {
    var done = 0;
    for (var i = 0; i < TOTAL; i++) {
      if (isTaskDone(i)) done++;
    }
    var pct = Math.round((done / TOTAL) * 100);

    if (progressBar) {
      progressBar.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - done / TOTAL));
    }
    if (progressPercent) progressPercent.textContent = pct + "%";
    if (progressCount) progressCount.textContent = done + " / " + TOTAL;
    if (progressHint) progressHint.textContent = hints[Math.min(done, hints.length - 1)];
    if (doneNote) doneNote.hidden = done !== TOTAL;

    if (heroProgressBar) heroProgressBar.style.width = pct + "%";
    if (heroProgressText) heroProgressText.textContent = done + " / " + TOTAL;
    if (metricDone) metricDone.innerHTML = done + "<span>项</span>";

    renderLine(done);
  }

  function spawnFloat(host) {
    if (reduceMotion || !host) return;
    host.style.position = "relative";
    var el = document.createElement("span");
    el.className = "xp-float";
    el.textContent = "+10";
    host.appendChild(el);
    window.setTimeout(function () { el.remove(); }, 520);
  }

  function celebrate() {
    if (reduceMotion || !confetti) return;
    var colors = ["#9A3412", "#2F5D50", "#D99A2B", "#B23A48"];
    for (var i = 0; i < 48; i++) {
      var piece = document.createElement("i");
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 0.4 + "s";
      piece.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      confetti.appendChild(piece);
    }
    window.setTimeout(function () { confetti.innerHTML = ""; }, 2000);
  }

  allChecks.forEach(function (checkbox) {
    checkbox.addEventListener("change", function () {
      var index = Number(checkbox.getAttribute("data-task"));
      var before = unlockedCount();
      syncTask(index, checkbox.checked);
      writeState();
      renderProgress();
      var after = unlockedCount();
      if (after > before) {
        showToast("获得徽章：" + BADGE_NAMES[after - 1] + "，已点亮第 " + after + " 站");
      }

      if (checkbox.checked) {
        spawnFloat(checkbox.closest(".task") || checkbox.closest(".mini-task"));
      }

      var done = 0;
      for (var i = 0; i < TOTAL; i++) {
        if (isTaskDone(i)) done++;
      }
      if (done === TOTAL && lastDone < TOTAL) celebrate();
      lastDone = done;
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      for (var i = 0; i < TOTAL; i++) syncTask(i, false);
      writeState();
      renderProgress();
      showToast("已重置首周清单，列车回到始发站。");
    });
  }

  var saved = readState();
  if (saved.length) {
    for (var i = 0; i < TOTAL; i++) syncTask(i, !!saved[i]);
  }
  renderProgress();

  /* ---------- FAQ 折叠 ---------- */
  var triggers = Array.prototype.slice.call(document.querySelectorAll(".faq__trigger"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".faq__panel"));

  function setPanel(trigger, panel, open) {
    if (!trigger || !panel) return;
    trigger.setAttribute("aria-expanded", String(open));

    if (open) {
      panel.hidden = false;
      panel.style.maxHeight = panel.scrollHeight + "px";
      window.setTimeout(function () {
        if (trigger.getAttribute("aria-expanded") === "true") {
          panel.style.maxHeight = "none";
        }
      }, 360);
    } else {
      panel.style.maxHeight = panel.scrollHeight + "px";
      window.requestAnimationFrame(function () {
        panel.style.maxHeight = "0px";
      });
      window.setTimeout(function () {
        if (trigger.getAttribute("aria-expanded") === "false") {
          panel.hidden = true;
          panel.style.maxHeight = "";
        }
      }, 340);
    }
  }

  triggers.forEach(function (trigger, index) {
    var panel = document.getElementById(trigger.getAttribute("aria-controls"));
    trigger.addEventListener("click", function () {
      var isOpen = trigger.getAttribute("aria-expanded") === "true";
      if (!isOpen) {
        triggers.forEach(function (other, otherIndex) {
          if (other !== trigger && other.getAttribute("aria-expanded") === "true") {
            setPanel(other, panels[otherIndex], false);
          }
        });
      }
      setPanel(trigger, panel, !isOpen);
    });
  });

  /* ---------- 出口提示 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-system]"), function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      showToast(link.getAttribute("data-system") + " 暂未配置链接，请联系 IT 服务台。");
    });
  });

  /* ---------- 搜索与分类 ---------- */
  var searchInput = document.getElementById("siteSearch");
  var searchClear = document.getElementById("searchClear");
  var searchResult = document.getElementById("searchResult");
  var searchJump = document.getElementById("searchJump");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var linkCards = Array.prototype.slice.call(document.querySelectorAll("#linkList .link-card"));
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq__item"));
  var linksEmpty = document.getElementById("linksEmpty");
  var faqEmpty = document.getElementById("faqEmpty");
  var activeFilter = "all";

  function norm(text) {
    return (text || "").toLowerCase().replace(/\s+/g, "");
  }

  function applyFilters() {
    var q = norm(searchInput ? searchInput.value : "");
    var visibleLinks = 0;
    var visibleFaq = 0;

    linkCards.forEach(function (card) {
      var matchCat = activeFilter === "all" || card.getAttribute("data-category") === activeFilter;
      var haystack = norm(card.textContent + " " + (card.getAttribute("data-keywords") || ""));
      var show = matchCat && (!q || haystack.indexOf(q) !== -1);
      card.hidden = !show;
      if (show) visibleLinks++;
    });

    faqItems.forEach(function (item) {
      var haystack = norm(item.textContent + " " + (item.getAttribute("data-keywords") || ""));
      var show = !q || haystack.indexOf(q) !== -1;
      item.hidden = !show;
      if (show) visibleFaq++;
    });

    if (linksEmpty) linksEmpty.hidden = visibleLinks !== 0;
    if (faqEmpty) faqEmpty.hidden = visibleFaq !== 0 || !q;

    if (searchResult) {
      if (!q && activeFilter === "all") {
        searchResult.textContent = "共 " + visibleLinks + " 个出口，" + visibleFaq + " 条制度问答";
      } else if (visibleLinks === 0 && visibleFaq === 0) {
        searchResult.textContent = "没有匹配结果，试试「报销」「设备」或「考勤」";
      } else {
        searchResult.textContent = "找到 " + visibleLinks + " 个出口，" + visibleFaq + " 条制度问答";
      }
    }

    if (searchClear) searchClear.hidden = !q;
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        searchInput.value = "";
        applyFilters();
      }
    });
  }

  if (searchClear) {
    searchClear.addEventListener("click", function () {
      if (!searchInput) return;
      searchInput.value = "";
      applyFilters();
      searchInput.focus();
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter");
      chips.forEach(function (other) {
        var isActive = other === chip;
        other.classList.toggle("is-active", isActive);
        other.setAttribute("aria-pressed", String(isActive));
      });
      applyFilters();
    });
  });

  if (searchJump && searchInput) {
    searchJump.addEventListener("click", function () {
      window.setTimeout(function () {
        searchInput.focus({ preventScroll: true });
      }, 520);
    });
  }

  applyFilters();

  /* ---------- 站务员预约弹窗 ---------- */
  var modal = document.getElementById("bookModal");
  var bookForm = document.getElementById("bookForm");
  var bookName = document.getElementById("bookName");
  var bookTopic = document.getElementById("bookTopic");
  var bookSuccess = document.getElementById("bookSuccess");
  var bookSuccessText = document.getElementById("bookSuccessText");
  var lastFocus = null;
  var currentMentor = "站务员";

  function openModal(mentor) {
    if (!modal) return;
    currentMentor = mentor || "站务员";
    lastFocus = document.activeElement;
    if (bookName) bookName.textContent = currentMentor;
    if (bookForm) {
      bookForm.hidden = false;
      bookForm.reset();
    }
    if (bookSuccess) bookSuccess.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    window.setTimeout(function () {
      var first = modal.querySelector("input[type='text']");
      if (first) first.focus();
    }, 60);
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-book]"), function (btn) {
    btn.addEventListener("click", function () {
      openModal(btn.getAttribute("data-book"));
    });
  });

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Tab") {
        var focusables = modal.querySelectorAll(
          "button, input, [href], select, textarea, [tabindex]:not([tabindex='-1'])"
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  if (bookForm) {
    bookForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var slotNode = bookForm.querySelector("input[name='slot']:checked");
      var slot = slotNode ? slotNode.value : "待确认时段";
      var topic = bookTopic && bookTopic.value.trim() ? "「" + bookTopic.value.trim() + "」" : "入职适应";

      bookForm.hidden = true;
      if (bookSuccess) {
        bookSuccess.hidden = false;
        if (bookSuccessText) {
          bookSuccessText.textContent =
            "已记录你与" + currentMentor + "在 " + slot + " 沟通" + topic + "的意向。请到企业微信与" + currentMentor + "确认最终时间。";
        }
        var okBtn = bookSuccess.querySelector("button");
        if (okBtn) okBtn.focus();
      }
    });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-show");
    }, 3400);
  }

  /* ---------- 平滑滚动（尊重 reduced motion） ---------- */
  document.addEventListener("click", function (e) {
    var anchor = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    var href = anchor.getAttribute("href");
    if (!href || href === "#") return;
    var target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", href);
  });

  /* ---------- 线路导览与顶栏同步高亮 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var routeLinks = Array.prototype.slice.call(document.querySelectorAll(".stop"));

  function markSection(id) {
    navLinks.forEach(function (a) {
      a.style.color = a.getAttribute("href") === "#" + id ? "var(--accent)" : "";
    });
    routeLinks.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && routeLinks.length) {
    var sections = routeLinks
      .map(function (a) {
        var id = a.getAttribute("href");
        return id && id.length > 1 ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) markSection(entry.target.id);
      });
    }, { rootMargin: "-42% 0px -52% 0px" });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 车票与工牌的 3D 倾斜（仅桌面） ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    Array.prototype.forEach.call(document.querySelectorAll(".ticket, .badge-card"), function (el) {
      el.classList.add("tilt");
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(800px) rotateX(" + (-y * 3).toFixed(2) + "deg) rotateY(" + (x * 3).toFixed(2) + "deg)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }
})();
