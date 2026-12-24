/* 2026 智能办公与 AI 应用三条技术路线 · 交互脚本 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 厂商详情数据 ---------- */
  var vendors = {
    apple: {
      name: "苹果 Apple",
      summary: "以 A 系列芯片与 Apple Intelligence 为核心的端侧 AI 体系，覆盖 iPhone、iPad 与 Mac，是软硬协同最完整的厂商。",
      facts: [
        ["关键数据", "iPhone 17 系列已全线支持 GenAI 功能；Counterpoint 指出苹果与三星共同主导 GenAI 手机的早期市场。"],
        ["能力边界", "NPU 与软硬协同领先；Siri 的部分模型能力依赖谷歌 Gemini，AI 功能落地节奏偏慢。"],
        ["适用场景", "高端消费市场、已有苹果生态的用户、重视本地推理与隐私的场景。"],
        ["注意事项", "价格带集中在高端，中端覆盖有限；AI 功能在中国大陆的可用性需按版本单独确认。"]
      ],
      note: "评级依据公开产品资料与第三方研究，不代表苹果官方口径。"
    },
    samsung: {
      name: "三星 Samsung",
      summary: "以 Galaxy AI 与 Gemini 深度绑定的安卓阵营代表，在 AI 手机的功能部署上节奏最快。",
      facts: [
        ["关键数据", "与苹果共同占据 GenAI 手机早期市场的主要份额；Galaxy AI 已覆盖旗舰产品线。"],
        ["能力边界", "端侧算力与模型接入均衡，Agentic AI 功能部署领先；中国市场份额有限。"],
        ["适用场景", "海外高端市场、需要快速落地 AI 功能的运营商与公开渠道。"],
        ["注意事项", "国内行货与海外版本的功能差异较大，需按具体市场核对可用能力。"]
      ],
      note: "评级依据公开产品资料与第三方研究，不代表三星官方口径。"
    },
    huawei: {
      name: "华为 Huawei",
      summary: "自研芯片、盘古与小艺模型、鸿蒙生态三位一体，是国内端侧 AI 布局最完整的厂商之一。",
      facts: [
        ["关键数据", "2026 年 4 月发布首款拍摄类 AI 眼镜，售价 2,499 元起，镜架重量 35.5 克，内置自研芯片。"],
        ["能力边界", "端侧算力与生态协同强，国内高端市场站稳；海外出货仍受限制。"],
        ["适用场景", "国内政企与高端消费市场、需要鸿蒙全场景协同的用户。"],
        ["注意事项", "海外市场覆盖有限，跨生态迁移成本较高，采购前需确认行业应用的适配情况。"]
      ],
      note: "评级依据公开产品资料与发布会信息，不代表华为官方口径。"
    },
    xiaomi: {
      name: "小米 Xiaomi",
      summary: "以性价比和供应链效率快速铺开 AI 终端，是价格带覆盖最广、上新节奏最快的厂商。",
      facts: [
        ["关键数据", "AI 眼镜开售 12 小时销量超过 1 万台，开售 3 天接近 5 万台（第三方渠道追踪，非官方口径）。"],
        ["能力边界", "出货规模与价格带覆盖最强；端侧算力主要依赖高通等上游芯片。"],
        ["适用场景", "大众市场、价格敏感型用户、需要快速上量的新品类。"],
        ["注意事项", "高端品牌认知仍在建设，AI 功能深度依赖合作伙伴，复杂场景的表现需实测。"]
      ],
      note: "评级依据公开产品资料与渠道追踪，不代表小米官方口径。"
    },
    lenovo: {
      name: "联想 Lenovo",
      summary: "以 AI PC 与天禧 AI 为核心的端侧智能体系，是国内 AI PC 出货规模最大的厂商。",
      facts: [
        ["关键数据", "中国市场 AI PC 累计销量突破 700 万台；2026/27 财年上半年 PC 销售额份额 43.4%；AI 相关收入同比增长超过 140%，占总营收 32%。"],
        ["能力边界", "AI PC 出货第一，天禧 AI 覆盖 PC、平板与手机三端；手机品类竞争力相对薄弱。"],
        ["适用场景", "商用与政企采购、需要多端协同的办公与教学场景。"],
        ["注意事项", "跨生态体验依赖 Windows 与安卓的兼容性，手机端不建议作为主力设备评估。"]
      ],
      note: "评级依据公开产品资料与集团披露，不代表联想官方口径。"
    }
  };

  var dimText = {
    all: "五家厂商的端侧能力分布差异明显，没有一家在五个维度同时领先。",
    npu: "端侧算力：苹果、三星、华为具备自研或深度定制芯片，小米与联想主要依赖上游。",
    model: "模型接入：三星与联想接入最深，苹果仍以合作为主，小米处于自研与混用之间。",
    eco: "生态协同：苹果、三星、华为壁垒最高，联想跨 Windows 与安卓，小米依赖自有生态。",
    scale: "出货规模：小米与联想规模领先，苹果与三星集中在高端，华为受海外限制。",
    price: "价格带覆盖：小米覆盖最广，苹果集中在高端，其余三家在中高端分层。"
  };

  /* ---------- 章节导航高亮 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
  var chapters = Array.prototype.slice.call(document.querySelectorAll("[data-chapter]"));

  function centerNav(link) {
    var nav = link.parentElement;
    if (!nav || nav.scrollWidth <= nav.clientWidth) return;
    var left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    if (typeof nav.scrollTo === "function") {
      nav.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("data-nav") === id;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
        centerNav(link);
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.getAttribute("data-chapter"));
          }
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    chapters.forEach(function (section) { spy.observe(section); });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setActiveNav(link.getAttribute("data-nav"));
      if (window.innerWidth <= 720 && link.scrollIntoView) {
        link.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  });

  /* ---------- 数字滚动 ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function formatNumber(value, decimals) {
    return value.toLocaleString("zh-CN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function paintFinal(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    el.textContent = formatNumber(target, decimals);
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (reduceMotion) { paintFinal(el); return; }

    var duration = 900;
    var start = null;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(target * eased, decimals);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        paintFinal(el);
      }
    }
    window.requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(paintFinal);
  }

  /* ---------- 图表进入视口后绘制 ---------- */
  var chartBlocks = Array.prototype.slice.call(document.querySelectorAll(".chart-block"));

  if ("IntersectionObserver" in window) {
    var chartObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    chartBlocks.forEach(function (block) { chartObserver.observe(block); });
  } else {
    chartBlocks.forEach(function (block) { block.classList.add("in-view"); });
  }

  /* ---------- 竞品维度筛选 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-dim]"));
  var matrix = document.getElementById("matrixTable");
  var filterResult = document.getElementById("filterResult");
  var matrixCols = Array.prototype.slice.call(
    matrix.querySelectorAll("[data-col]")
  );

  function applyDimension(dim) {
    chips.forEach(function (chip) {
      var active = chip.getAttribute("data-dim") === dim;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });

    var isAll = dim === "all";
    matrix.classList.toggle("filtering", !isAll);

    matrixCols.forEach(function (cell) {
      cell.classList.toggle("is-focus", !isAll && cell.getAttribute("data-col") === dim);
    });

    Array.prototype.forEach.call(matrix.tBodies[0].rows, function (row) {
      row.classList.remove("is-top");
      if (isAll) return;
      var cell = row.querySelector('td[data-col="' + dim + '"]');
      if (cell && cell.querySelector(".r3")) {
        row.classList.add("is-top");
      }
    });

    filterResult.textContent = dimText[dim] || dimText.all;

    if (window.history && window.history.replaceState) {
      try {
        var next = dim === "all" ? window.location.pathname : "?dim=" + dim;
        window.history.replaceState(null, "", next);
      } catch (err) {
        /* file:// 等环境不支持改写地址时保持静默 */
      }
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      applyDimension(chip.getAttribute("data-dim"));
    });
  });

  var initialDim = null;
  try {
    initialDim = new URLSearchParams(window.location.search).get("dim");
  } catch (err) {
    initialDim = null;
  }
  if (initialDim && dimText[initialDim]) {
    applyDimension(initialDim);
  }

  /* ---------- 弹窗 ---------- */
  var lastFocused = null;
  var openModal = null;

  function showModal(modal) {
    lastFocused = document.activeElement;
    modal.hidden = false;
    openModal = modal;
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function hideModal(modal) {
    modal.hidden = true;
    document.body.style.overflow = "";
    openModal = null;
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-close-modal]"), function (el) {
    el.addEventListener("click", function () {
      var modal = el.closest(".modal");
      if (modal) hideModal(modal);
    });
  });

  function trapFocus(event) {
    if (event.key !== "Tab" || !openModal) return;
    var nodes = openModal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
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

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && openModal) {
      hideModal(openModal);
      return;
    }
    trapFocus(event);
  });

  /* 厂商详情 */
  var vendorModal = document.getElementById("vendorModal");
  var vendorTitle = document.getElementById("vendorTitle");
  var vendorSummary = document.getElementById("vendorSummary");
  var vendorFacts = document.getElementById("vendorFacts");
  var vendorNote = document.getElementById("vendorNote");

  function openVendor(key) {
    var data = vendors[key];
    if (!data) return;

    vendorTitle.textContent = data.name;
    vendorSummary.textContent = data.summary;
    vendorFacts.innerHTML = "";
    data.facts.forEach(function (pair) {
      var row = document.createElement("div");
      row.className = "fact-row";
      var dt = document.createElement("dt");
      dt.textContent = pair[0];
      var dd = document.createElement("dd");
      dd.textContent = pair[1];
      row.appendChild(dt);
      row.appendChild(dd);
      vendorFacts.appendChild(row);
    });
    vendorNote.textContent = data.note;
    showModal(vendorModal);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".vendor-btn"), function (btn) {
    btn.addEventListener("click", function () {
      openVendor(btn.getAttribute("data-vendor"));
    });
  });

  /* 数据口径 */
  var notesModal = document.getElementById("notesModal");
  Array.prototype.forEach.call(document.querySelectorAll("[data-open-notes]"), function (btn) {
    btn.addEventListener("click", function () {
      showModal(notesModal);
    });
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  /* ---------- 复制引用 ---------- */
  var citation = "灵犀产业研究. 2026 AI 终端硬件三条技术路线[R]. 2026-12."
  var copyBtn = document.getElementById("copyCitation");

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citation).then(
          function () { showToast("引用格式已复制到剪贴板"); },
          function () {
            if (fallbackCopy(citation)) {
              showToast("引用格式已复制到剪贴板");
            } else {
              showToast("复制失败，请手动选择文字复制");
            }
          }
        );
      } else if (fallbackCopy(citation)) {
        showToast("引用格式已复制到剪贴板");
      } else {
        showToast("复制失败，请手动选择文字复制");
      }
    });
  }

  /* ---------- 回到顶部 ---------- */
  var backTop = document.getElementById("backTop");

  function toggleBackTop() {
    var docHeight = document.documentElement.scrollHeight;
    var nearBottom = window.innerHeight + window.scrollY >= docHeight - 90;
    backTop.classList.toggle("is-visible", window.scrollY > 600 && !nearBottom);
  }

  window.addEventListener("scroll", toggleBackTop, { passive: true });
  toggleBackTop();

  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
})();
