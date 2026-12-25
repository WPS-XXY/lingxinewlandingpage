/* ============================================================
   课题3 制取氧气 · 交互逻辑：翻页 / 判分测验 / 气密性演示
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- 分页导航 ---------------- */
  const pages = Array.from(document.querySelectorAll(".page"));
  const total = pages.length;
  const dotsBox = document.getElementById("dots");
  const pageNumEl = document.getElementById("pageNum");
  const navTitleEl = document.getElementById("navTitle");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progressBar = document.getElementById("progressBar");
  let current = 0;

  pages.forEach(function (p, i) {
    const d = document.createElement("button");
    d.className = "dot-btn" + (i === 0 ? " active" : "");
    d.setAttribute("aria-label", "第" + (i + 1) + "页：" + (p.dataset.title || ""));
    d.addEventListener("click", function () { goTo(i); });
    dotsBox.appendChild(d);
  });
  const dots = Array.from(dotsBox.children);

  function goTo(i) {
    if (i < 0 || i >= total) return;
    current = i;
    pages.forEach(function (p, k) { p.classList.toggle("active", k === i); });
    dots.forEach(function (d, k) { d.classList.toggle("active", k === i); });
    pageNumEl.textContent = String(i + 1).padStart(2, "0");
    navTitleEl.textContent = pages[i].dataset.title || "";
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === total - 1;
    progressBar.style.width = ((i + 1) / total * 100) + "%";
    pages[i].scrollTop = 0;
    if (history.replaceState) history.replaceState(null, "", "#p" + (i + 1));
  }
  prevBtn.addEventListener("click", function () { goTo(current - 1); });
  nextBtn.addEventListener("click", function () { goTo(current + 1); });
  document.getElementById("startBtn").addEventListener("click", function () { goTo(1); });
  document.addEventListener("keydown", function (e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { if (current < total - 1) { goTo(current + 1); e.preventDefault(); } }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { if (current > 0) { goTo(current - 1); e.preventDefault(); } }
  });

  const hashMatch = location.hash.match(/^#p(\d)$/);
  if (hashMatch) goTo(Math.min(total - 1, Math.max(0, parseInt(hashMatch[1], 10) - 1)));
  else goTo(0);

  /* ---------------- 判分测验（题目、答案、解析同源） ---------------- */
  const QUESTIONS = [
    {
      q: "实验室用高锰酸钾制取氧气，应选用的发生装置是（　）",
      opts: ["固体加热型装置", "固液常温型装置", "液体加热型装置"],
      answer: 0,
      explain: "高锰酸钾是<b>固体</b>，反应条件是<b>加热</b>——「固体＋加热」选固体加热型。注意试管口还要略向下倾斜并放一团棉花。"
    },
    {
      q: "用过氧化氢溶液和二氧化锰制取氧气，应选用的发生装置是（　）",
      opts: ["固体加热型装置", "固液常温型装置", "排水集气装置"],
      answer: 1,
      explain: "过氧化氢是<b>液体</b>、二氧化锰是<b>固体</b>，常温即可反应，不需加热——「固＋液、不加热」选固液常温型。排水装置是收集装置，不是发生装置。"
    },
    {
      q: "加热高锰酸钾制氧气时，试管口放一团棉花的目的是（　）",
      opts: ["防止试管受热不均而炸裂", "防止氧气从管口逸出", "防止加热时高锰酸钾粉末进入导管"],
      answer: 2,
      explain: "加热时高锰酸钾粉末会随氧气流冲向管口，进入导管会造成<b>堵塞</b>，还会使水槽中的水变红。放一团棉花就能挡住粉末。"
    },
    {
      q: "用向上排空气法收集氧气时，导气管口应伸到（　）",
      opts: ["集气瓶口", "集气瓶中部", "集气瓶底部"],
      answer: 2,
      explain: "氧气密度<b>比空气略大</b>，导管伸到<b>瓶底</b>，氧气从底部逐渐充满全瓶，把空气从瓶口排尽，收集到的氧气更纯净。"
    },
    {
      q: "用排水法收集氧气时，开始收集的适宜时机是（　）",
      opts: ["导管口刚有气泡冒出时", "气泡连续并比较均匀地冒出时", "气泡全部冒完时"],
      answer: 1,
      explain: "刚冒出的气泡主要是<b>装置内原有的空气</b>，立即收集会使氧气不纯；要等气泡<b>连续、均匀</b>地冒出时再收集。"
    },
    {
      q: "固液常温型装置中，长颈漏斗下端管口必须伸入液面以下，目的是（　）",
      opts: ["防止生成的气体从长颈漏斗口逸出", "防止过氧化氢溶液挥发", "增大二氧化锰的催化作用"],
      answer: 0,
      explain: "下端管口伸入液面以下形成<b>液封</b>，气体无法从漏斗逃走，只能经导管进入收集装置；否则氧气会直接从漏斗口跑掉。"
    }
  ];

  const quizList = document.getElementById("quizList");
  const quizDoneEl = document.getElementById("quiz-done");
  const quizRightEl = document.getElementById("quiz-right");
  const quizResult = document.getElementById("quizResult");
  const quizResultText = document.getElementById("quizResultText");
  const LETTERS = ["A", "B", "C", "D"];
  let answered = 0, right = 0;

  QUESTIONS.forEach((item,i)=>item.opts.push(["气体加热型装置","固体加热并排水收集","防止氧气溶于水","水槽底部","导管还没有气泡时","使氧气更容易溶解"][i]));
  function renderQuiz() {
    answered = 0; right = 0;
    quizDoneEl.textContent = "0"; quizRightEl.textContent = "0";
    quizResult.className = "quiz-result";
    quizList.innerHTML = "";
    QUESTIONS.forEach(function (item, qi) {
      const card = document.createElement("article");
      card.className = "qq";
      const title = document.createElement("div");
      title.className = "qq-title";
      title.innerHTML = '<span class="qn">' + (qi + 1) + '</span><span>' + item.q + "</span>";
      card.appendChild(title);
      const opts = document.createElement("div");
      opts.className = "opts";
      item.opts.forEach(function (text, oi) {
        const b = document.createElement("button");
        b.className = "opt";
        b.innerHTML = '<span class="ol">' + LETTERS[oi] + '.</span><span>' + text + "</span>";
        b.addEventListener("click", function () { pick(card, item, oi); });
        opts.appendChild(b);
      });
      card.appendChild(opts);
      const ex = document.createElement("div");
      ex.className = "explain";
      ex.innerHTML = "<b>解析：</b>" + item.explain;
      card.appendChild(ex);
      quizList.appendChild(card);
    });
  }

  function pick(card, item, oi) {
    if (card.classList.contains("answered")) return;
    card.classList.add("answered");
    const btns = card.querySelectorAll(".opt");
    btns.forEach(function (b, i) {
      b.disabled = true;
      if (i === item.answer) b.classList.add("correct");
      else if (i === oi) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    answered += 1;
    const isRight = oi === item.answer;
    if (isRight) right += 1;
    else card.classList.add("wrong-pick");
    quizDoneEl.textContent = String(answered);
    quizRightEl.textContent = String(right);
    if (answered === QUESTIONS.length) {
      let cls = "low", msg = "别灰心！回到第 3、4、5 页，把两套装置图和五个「为什么」再看一遍，再来挑战。";
      if (right === QUESTIONS.length) { cls = "good"; msg = "满分！装置选择与细节已经通关，可以放心进考场。"; }
      else if (right >= 4) { cls = "mid"; msg = "不错！错题的解析再看一遍，注意「瓶口 / 瓶底 / 液封」这些关键词。"; }
      quizResult.className = "quiz-result show " + cls;
      quizResultText.innerHTML = "成绩：<b>" + right + " / " + QUESTIONS.length + "</b>　" + msg;
    }
  }

  document.getElementById("quizRetry").addEventListener("click", renderQuiz);
  renderQuiz();

  /* ---------------- 气密性检查演示引擎 ---------------- */
  function makeDemo(cfg) {
    const root = document.querySelector(cfg.root);
    const stepList = root.querySelector(cfg.steps);
    const statusEl = root.querySelector(cfg.status);
    const prevB = root.querySelector(cfg.prev);
    const nextB = root.querySelector(cfg.next);
    const playB = root.querySelector(cfg.play);
    const resetB = root.querySelector(cfg.reset);
    let idx = 0, timer = null;
    const items = cfg.data;

    const li = items.map(function () {
      const n = document.createElement("li");
      const sn = document.createElement("span");
      sn.className = "sn";
      stepList.appendChild(n);
      return n;
    });
    items.forEach(function (it, i) {
      li[i].innerHTML = '<span class="sn">' + (i + 1) + "</span><span>" + it.t + "</span>";
      if (it.result) li[i].classList.add("result");
    });

    function apply() {
      li.forEach(function (n, i) {
        n.classList.toggle("current", i === idx);
        n.classList.toggle("done", i < idx);
      });
      statusEl.innerHTML = "<b>" + items[idx].t.replace(/^第[^：]*：|^现象[①②]：/, "") + "</b>　" + items[idx].s;
      prevB.disabled = idx === 0;
      nextB.disabled = idx === items.length - 1;
      if (cfg.apply) cfg.apply(root, idx, items.length);
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; playB.textContent = "▶ 自动播放"; }
    }
    function play() {
      if (timer) { stop(); return; }
      playB.textContent = "⏸ 暂停";
      timer = setInterval(function () {
        if (idx >= items.length - 1) { stop(); return; }
        idx += 1; apply();
      }, 1700);
    }
    prevB.addEventListener("click", function () { stop(); if (idx > 0) { idx -= 1; apply(); } });
    nextB.addEventListener("click", function () { stop(); if (idx < items.length - 1) { idx += 1; apply(); } });
    playB.addEventListener("click", play);
    resetB.addEventListener("click", function () { stop(); idx = 0; apply(); });
    apply();
    return { stop: stop };
  }

  /* 手握法：步骤与画面状态绑定 */
  const handDemo = makeDemo({
    root: "#demo-hand",
    steps: "#hand-steps",
    status: "#hand-status",
    prev: "#hand-prev",
    next: "#hand-next",
    play: "#hand-play",
    reset: "#hand-reset",
    data: [
      { t: "第一步：组装仪器，把导管口放入水中", s: "连接试管、橡皮塞和导管，先把导管口浸到水面以下，再开始检查。" },
      { t: "第二步：双手紧握试管外壁", s: "用手掌温度加热试管内的空气，管内气体受热、体积膨胀。" },
      { t: "现象①：导管口有气泡冒出", s: "管内气压变大把气体「顶」出来——有气泡冒出，说明装置不漏气（若漏气，气泡会从漏气处跑掉）。" },
      { t: "第三步：松开双手，让试管冷却", s: "移开双手，管内气体遇冷收缩，压强变小、小于外界大气压。" },
      { t: "现象②：导管内形成一段稳定的水柱", s: "水被大气压压入导管并保持不落、不缩——结论：该装置的气密性良好。", result: true }
    ],
    apply: function (root, idx) {
      const hands = [root.querySelector("#hand-left"), root.querySelector("#hand-right")];
      const bubbles = root.querySelectorAll(".bubble");
      const colV = root.querySelector(".watercol");
      const colH = root.querySelector("#hand-col-h");
      const holdHands = idx === 1 || idx === 2;
      hands.forEach(function (h) { h.classList.toggle("on", holdHands); });
      bubbles.forEach(function (b) { b.classList.toggle("on", idx === 2); });
      const water = idx === 4;
      colV.classList.toggle("on", water);
      colH.classList.toggle("on", water);
    }
  });

  /* 液差法 */
  const liqDemo = makeDemo({
    root: "#demo-liquid",
    steps: "#liquid-steps",
    status: "#liq-status",
    prev: "#liq-prev",
    next: "#liq-next",
    play: "#liq-play",
    reset: "#liq-reset",
    data: [
      { t: "第一步：用弹簧夹夹紧导管", s: "先封闭气体唯一的出口，装置变成一个密闭系统——这是液差法的前提。" },
      { t: "第二步：从长颈漏斗向瓶内注水", s: "水沿漏斗流下，直到浸没下端管口；继续注水，瓶内气体被逐渐压缩。" },
      { t: "现象：漏斗内液面高于瓶内液面", s: "停止注水后，被压缩的瓶内气体「托住」了漏斗里高出的那段水柱，形成稳定的液面差。" },
      { t: "静置片刻：液面差保持不变", s: "若装置漏气，液面差会慢慢下降；液面差长时间不变——结论：该装置的气密性良好。", result: true }
    ],
    apply: function (root, idx) {
      const cup = root.querySelector("#liq-funnel-cup");
      const stem = root.querySelector("#liq-funnel-stem");
      const diff = root.querySelector("#liq-diff");
      const water = idx >= 1;
      cup.classList.toggle("on", water);
      stem.classList.toggle("on", water);
      diff.classList.toggle("on", idx >= 2);
    }
  });

  /* 演示方法切换 */
  const tabHand = document.getElementById("tab-hand");
  const tabLiq = document.getElementById("tab-liquid");
  const demoHand = document.getElementById("demo-hand");
  const demoLiq = document.getElementById("demo-liquid");
  function switchDemo(toLiq) {
    tabHand.classList.toggle("active", !toLiq);
    tabLiq.classList.toggle("active", toLiq);
    tabHand.setAttribute("aria-selected", String(!toLiq));
    tabLiq.setAttribute("aria-selected", String(toLiq));
    demoHand.hidden = toLiq;
    demoLiq.hidden = !toLiq;
    if (toLiq) handDemo.stop(); else liqDemo.stop();
  }
  tabHand.addEventListener("click", function () { switchDemo(false); });
  tabLiq.addEventListener("click", function () { switchDemo(true); });
})();
