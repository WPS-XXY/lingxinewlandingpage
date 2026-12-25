/* 乘法口诀快乐练习 — 逻辑
 * 出题范围：1~6 口诀（36 个组合），每轮随机抽 10 题不重复。
 * 判定与展示同源：正确答案一律由 a * b 计算，不存在第二套答案。
 */
(function () {
  "use strict";

  var TOTAL = 10;
  var STREAK_GOAL = 10;

  var state = {
    questions: [],
    idx: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    startTime: 0,
    timerId: null,
    locked: false,        // 本题已判定，防止重复提交
    waitingNext: false    // 答错后等待点击「下一题」
  };

  /* ---------- DOM ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var screens = {
    start: $("screen-start"),
    play: $("screen-play"),
    result: $("screen-result")
  };
  var dotsEl = $("dots");
  var streakEl = $("streak-badge");
  var timerEl = $("timer");
  var qLabel = $("q-label");
  var qExpr = $("q-expression");
  var feedback = $("feedback");
  var input = $("answer-input");
  var submitBtn = $("btn-submit");
  var celebrate = $("celebrate");
  var confettiBox = $("confetti-box");

  /* ---------- 工具 ---------- */
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function buildQuestions() {
    var combos = [];
    for (var a = 1; a <= 6; a++) {
      for (var b = 1; b <= 6; b++) combos.push([a, b, a * b]);
    }
    var seen=new Set();var pool=shuffle(combos).filter(function(pair){var id=pair.slice(0,2).sort().join(':');if(seen.has(id))return false;seen.add(id);return true})
    const hard=pool.filter(([x,y])=>x*y>=16).slice(0,4)
    return shuffle(hard.concat(pool.filter(p=>!hard.includes(p)).slice(0,TOTAL-hard.length)))
  }

  function fmtTime(ms) {
    var s = Math.round(ms / 1000);
    if (s < 60) return s + " 秒";
    return Math.floor(s / 60) + " 分 " + (s % 60) + " 秒";
  }

  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.toggle("active", k === name);
    });
  }

  /* ---------- 计时 ---------- */
  function startTimer() {
    state.startTime = Date.now();
    stopTimer();
    state.timerId = setInterval(function () {
      timerEl.textContent = "⏱ " + Math.floor((Date.now() - state.startTime) / 1000) + " 秒";
    }, 250);
  }
  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
  }

  /* ---------- 进度点 ---------- */
  var dotStates = []; // "right" | "wrong"

  function renderDots() {
    dotsEl.innerHTML = "";
    for (var i = 0; i < TOTAL; i++) {
      var d = document.createElement("span");
      d.className = "dot";
      dotsEl.appendChild(d);
    }
    refreshDots();
  }

  function refreshDots() {
    var dots = dotsEl.children;
    for (var i = 0; i < dots.length; i++) {
      dots[i].className = "dot";
      if (dotStates[i] === "right") dots[i].classList.add("right");
      if (dotStates[i] === "wrong") dots[i].classList.add("wrong-dot");
      if (i === state.idx && state.idx < TOTAL) dots[i].classList.add("current");
    }
  }

  /* ---------- 出题与渲染 ---------- */
  function chant([a,b,n]){
 const c='零一二三四五六七八九'
 return c[Math.min(a,b)]+c[Math.max(a,b)]+(n===10?'一十':n<10?'得'+c[n]:(n<20?'':c[Math.floor(n/10)])+'十'+(n%10?c[n%10]:''))
 }
 function renderQuestion() { window.harvest(...state.questions[state.idx]);
    var q = state.questions[state.idx];
    state.locked = false;
    state.waitingNext = false;
    dotStates.length = state.idx;
    refreshDots();
    qLabel.textContent = "第 " + (state.idx + 1) + " 题 / 共 " + TOTAL + " 题";
    qExpr.innerHTML = q[0] + " × " + q[1] + " = <span class='q-mark'>?</span>";
    feedback.className = "feedback";
    feedback.innerHTML = "";
    input.disabled = false;
    input.value = "";
    submitBtn.textContent = "提交 ✔";
    streakEl.textContent = "🔥 连对 " + state.streak;
    input.focus({ preventScroll: true });
  }

  /* ---------- 星星粒子 ---------- */
  function starBurst() {
    var card = document.querySelector(".question-card");
    var glyphs = ["⭐", "✨", "🌟", "💫"];
    for (var i = 0; i < 7; i++) {
      var s = document.createElement("span");
      s.className = "burst-star";
      s.textContent = glyphs[i % glyphs.length];
      s.style.setProperty("--dx", (Math.random() * 180 - 90).toFixed(0) + "px");
      s.style.setProperty("--dy", (-50 - Math.random() * 80).toFixed(0) + "px");
      s.style.setProperty("--rot", (Math.random() * 240 - 120).toFixed(0) + "deg");
      s.style.left = (35 + Math.random() * 30) + "%";
      card.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 1300); })(s);
    }
  }

  /* ---------- 判定 ---------- */
  function submitAnswer() {
    if (state.locked) {
      if (state.waitingNext) nextQuestion();
      return;
    }
    var raw = input.value.trim();
    if (raw === "") {
      input.classList.remove("shake");
      void input.offsetWidth; // 重启动画
      input.classList.add("shake");
      input.focus();
      return;
    }
    var q = state.questions[state.idx];
    var answer = parseInt(raw, 10);
    var isRight = answer === q[2]; // 判分同源：a*b

    state.locked = true;
    input.disabled = true;
    dotStates[state.idx] = isRight ? "right" : "wrong";

    if (isRight) {
      state.correct++;
      state.streak++;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      feedback.className = "feedback good";
      feedback.innerHTML = "<span class='mark'>✓</span><span class='say'>" + chant(q) + "<small>🔥 已连对 " + state.streak + " 题</small></span>";
      refreshDots();
      bumpStreak();
      starBurst();
      setTimeout(nextQuestion, 950);
    } else {
      state.streak = 0;
      feedback.className = "feedback bad";
      feedback.innerHTML = "<span class='mark'>✗</span><span class='say'>" + chant(q) + "<small>" + q[0] + " × " + q[1] + " = " + q[2] + "</small></span>";
      qExpr.innerHTML = q[0] + " × " + q[1] + " = <span class='true-answer'>" + q[2] + "</span>";
      refreshDots();
      bumpStreak();
      state.waitingNext = true;
      submitBtn.textContent = "下一题 ➜";
      submitBtn.focus({ preventScroll: true });
    }
  }

  function bumpStreak() {
    streakEl.textContent = "🔥 连对 " + state.streak;
    streakEl.classList.remove("hot");
    void streakEl.offsetWidth;
    streakEl.classList.add("hot");
  }

  function nextQuestion() {
    if (!state.locked || state.idx >= TOTAL) return;
    state.idx++;
    if (state.idx >= TOTAL) {
      finishRound();
    } else {
      renderQuestion();
    }
  }

  /* ---------- 连对 10 题庆祝 ---------- */
  function confettiRain() {
    var colors = ["#FF8A5C", "#FFD65C", "#58C08B", "#5BB8F5", "#B98CE0", "#FF8FAB"];
    var n = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 80;
    for (var i = 0; i < n; i++) {
      var p = document.createElement("i");
      p.className = "confetti";
      var w = 6 + Math.random() * 8;
      p.style.left = Math.random() * 100 + "%";
      p.style.width = w + "px";
      p.style.height = (Math.random() > 0.5 ? w : w * 0.45) + "px";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.9) + "s";
      p.style.animationDuration = (2.1 + Math.random() * 1.6) + "s";
      confettiBox.appendChild(p);
    }
  }

  function showCelebrate() {
    confettiBox.innerHTML = "";
    confettiRain();
    celebrate.classList.remove("hidden");
    setTimeout(function () {
      celebrate.classList.add("hidden");
      confettiBox.innerHTML = "";
      showResult();
    }, 2900);
  }

  /* ---------- 结算 ---------- */
  function finishRound() {
    stopTimer();
    var elapsed = Date.now() - state.startTime;
    if (state.streak >= STREAK_GOAL) {
      showCelebrate();
    } else {
      showResult();
    }
  }

  function showResult() {
    var elapsed = Date.now() - state.startTime;
    var rate = Math.round((state.correct / TOTAL) * 100);
    $("score-rate").textContent = rate + "%";
    $("stat-right").textContent = state.correct + " / " + TOTAL;
    $("stat-time").textContent = fmtTime(elapsed);

    var mascot = $("result-mascot");
    var stars = $("result-stars");
    var cheer = $("cheer-text");
    var fullCount, dimCount;
    if (rate === 100) {
      mascot.textContent = "🏆";
      fullCount = 3; dimCount = 0;
      cheer.textContent = "口诀小达人！全都答对啦！";
    } else if (rate >= 80) {
      mascot.textContent = "🎉";
      fullCount = 2; dimCount = 1;
      cheer.textContent = "真棒！再练一局就满分啦！";
    } else if (rate >= 60) {
      mascot.textContent = "😊";
      fullCount = 1; dimCount = 2;
      cheer.textContent = "进步中！每天练一练，越来越快！";
    } else {
      mascot.textContent = "🌱";
      fullCount = 0; dimCount = 3;
      cheer.textContent = "别灰心，多练几次就熟练啦，加油！";
    }
    stars.innerHTML = "";
    var i, s;
    for (i = 0; i < fullCount; i++) {
      s = document.createElement("span");
      s.textContent = "⭐";
      stars.appendChild(s);
    }
    for (i = 0; i < dimCount; i++) {
      s = document.createElement("span");
      s.textContent = "⭐";
      s.className = "dim";
      stars.appendChild(s);
    }
    let list=document.querySelector('.misses')||document.createElement('div');list.className='misses';$('btn-again').before(list)
 let errors=state.questions.filter((q,i)=>dotStates[i]==='wrong')
 list.textContent=errors.length?'再读一遍　'+errors.map(chant).join('　'):'全部答对'
 showScreen("result");
  }

  /* ---------- 开始 / 重开 ---------- */
  function startGame() {
    state.questions = buildQuestions();
    state.idx = 0;
    state.correct = 0;
    state.streak = 0;
    state.bestStreak = 0;
    dotStates = [];
    renderDots();
    showScreen("play");
    startTimer();
    renderQuestion();
  }

  /* ---------- 事件 ---------- */
  $("btn-start").addEventListener("click", startGame);
  $("btn-again").addEventListener("click", startGame);
  submitBtn.addEventListener("click", submitAnswer);

  input.addEventListener("input", function () {
    input.value = input.value.replace(/\D/g, "").slice(0, 3);
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation(); // 防止答错后焦点转移，同一按键冒泡到 document 误触跳题
      submitAnswer();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && state.waitingNext &&
        screens.play.classList.contains("active") && document.activeElement !== input) {
      e.preventDefault();
      nextQuestion();
    }
  });

  // 庆祝层点击可提前进入结算
  celebrate.addEventListener("click", function () {
    if (!celebrate.classList.contains("hidden")) {
      celebrate.classList.add("hidden");
      confettiBox.innerHTML = "";
      showResult();
    }
  });
})();
