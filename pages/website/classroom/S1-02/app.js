/* ===== 步骤文案 ===== */
const STEP_DATA = [
  {
    title: "平行四边形的面积",
    desc: "这是一个平行四边形。怎样才能求出它的面积呢？我们用「剪一剪、拼一拼」的办法来研究。点击「下一步」开始演示。"
  },
  {
    title: "① 认识底和高",
    desc: "底：平行四边形下面这条边，长 6 厘米。高：从左上方的顶点向底边作垂线，顶点到垂足之间的垂线段就是高，长 4 厘米。高与底互相垂直——斜边不是高！"
  },
  {
    title: "② 沿高剪下左侧三角形",
    desc: "沿着高剪开，剪下左边这个直角三角形。看，它被移出来了！"
  },
  {
    title: "③ 平移拼成长方形",
    desc: "把三角形向右平移 6 厘米，拼到右边，正好拼成一个长方形。只是平移，图形的面积没有变！"
  },
  {
    title: "④ 找出对应关系",
    desc: "长方形的长 = 平行四边形的底 = 6 厘米；长方形的宽 = 平行四边形的高 = 4 厘米。"
  },
  {
    title: "⑤ 得出面积公式",
    desc: "长方形面积 = 长 × 宽，所以：平行四边形面积 = 底 × 高 = 6 × 4 = 24（平方厘米）。学完了，到下面的练习卡挑战一下吧！"
  }
];
const CHIP_LABELS = ["认识底和高", "沿高剪开", "平移拼补", "找对应", "得出公式"];
/* 自动播放时，在第 i 步停留的时间（毫秒） */
const DWELL = [2600, 3400, 3600, 3200, 3400];

/* ===== 元素 ===== */
const svg = document.getElementById("stage");
const tri = document.getElementById("tri");
const scissors = document.getElementById("scissors");
const areaBadge = document.getElementById("areaBadge");
const chipsBox = document.getElementById("chips");
const stepTitle = document.getElementById("stepTitle");
const stepDesc = document.getElementById("stepDesc");
const caption = document.querySelector(".caption");
const formulaCard = document.getElementById("formulaCard");
const quizCard = document.getElementById("quizCard");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnReset = document.getElementById("btnReset");
const btnAuto = document.getElementById("btnAuto");

let cur = 0;
let playing = false;
let autoTimer = null;
let seqTimers = [];

/* ===== 工具 ===== */
function clearSeq() { seqTimers.forEach(clearTimeout); seqTimers = []; }
function later(fn, ms) { seqTimers.push(setTimeout(fn, ms)); }
function setTriX(x, delay) {
  const apply = () => { tri.style.transform = "translateX(" + x + "px)"; };
  if (delay) { later(apply, delay); } else { apply(); }
}
function replayScissors() {
  scissors.classList.remove("play");
  void scissors.getBoundingClientRect();
  scissors.classList.add("play");
}

/* ===== 步骤切换 ===== */
function goToStep(n, fromAuto) {
  n = Math.max(0, Math.min(5, n));
  if (!fromAuto) stopAuto();
  clearSeq();
  cur = n;

  svg.dataset.step = String(n);
  for (let i = 1; i <= 5; i++) svg.classList.toggle("ge" + i, n >= i);

  if (n <= 1) {
    setTriX(0);
  } else if (n === 2) {
    /* 先让剪刀沿高剪完（约 0.95s），三角形再平移出空隙 */
    setTriX(-46, 980);
    replayScissors();
  } else {
    setTriX(540);
  }

  /* 讲解文字 */
  stepTitle.textContent = STEP_DATA[n].title;
  stepDesc.textContent = STEP_DATA[n].desc;
  caption.classList.remove("fade");
  void caption.getBoundingClientRect();
  caption.classList.add("fade");

  /* 步骤圆片 */
  [...chipsBox.children].forEach((chip, i) => {
    const s = i + 1;
    chip.classList.toggle("active", s === n);
    chip.classList.toggle("done", s < n);
    chip.setAttribute("aria-selected", s === n ? "true" : "false");
  });

  /* 按钮 */
  btnPrev.disabled = n === 0;
  btnNext.disabled = n === 5;
  btnNext.textContent = n === 5 ? "已完成 ✓" : "下一步 →";

  /* 附属卡片 */
  areaBadge.hidden = n < 3;
  formulaCard.hidden = n < 5;
  const unlocked = n >= 5;
  if (unlocked && quizCard.classList.contains("locked")) {
    quizCard.classList.add("unlocked");
    later(() => quizCard.classList.remove("unlocked"), 2600);
  }
  quizCard.classList.toggle("locked", !unlocked);
}

/* ===== 自动播放 ===== */
function scheduleAuto() {
  if (!playing || cur >= 5) { finishAuto(); return; }
  autoTimer = setTimeout(() => {
    goToStep(cur + 1, true);
    scheduleAuto();
  }, DWELL[cur]);
}
function startAuto() {
  playing = true;
  btnAuto.textContent = "⏸ 停止播放";
  btnAuto.classList.add("playing");
  if (cur >= 5) {
    goToStep(0, true);
    later(() => scheduleAuto(), 700);
  } else {
    scheduleAuto();
  }
}
function stopAuto() {
  if (!playing) return;
  playing = false;
  clearTimeout(autoTimer);
  btnAuto.textContent = "▶ 自动播放";
  btnAuto.classList.remove("playing");
}
function finishAuto() {
  playing = false;
  btnAuto.textContent = "▶ 自动播放";
  btnAuto.classList.remove("playing");
}

/* ===== 控件事件 ===== */
btnNext.addEventListener("click", () => { if (cur < 5) goToStep(cur + 1); });
btnPrev.addEventListener("click", () => { if (cur > 0) goToStep(cur - 1); });
btnReset.addEventListener("click", () => goToStep(0));
btnAuto.addEventListener("click", () => { playing ? stopAuto() : startAuto(); });

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { e.preventDefault(); if (cur < 5) goToStep(cur + 1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); if (cur > 0) goToStep(cur - 1); }
  else if (e.key === "r" || e.key === "R") { goToStep(0); }
});

/* ===== 步骤圆片 ===== */
CHIP_LABELS.forEach((label, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.textContent = (i + 1) + " " + label;
  b.addEventListener("click", () => goToStep(i + 1));
  chipsBox.appendChild(b);
});

/* ===== 课堂练习（判分与解析同源） ===== */
const QUIZ = {
  options: [
    { key: "A", text: "30 平方厘米", correct: false,
      why: "你算的是 6 × 5 = 30。5 厘米是斜边的长，斜边不是高，不能用它求面积。" },
    { key: "B", text: "24 平方厘米", correct: true,
      why: "答对了！🎉 S = 底 × 高 = 6 × 4 = 24（平方厘米）。斜边 5 厘米在这里用不上。" },
    { key: "C", text: "20 平方厘米", correct: false,
      why: "你算的是 5 × 4 = 20，把斜边当成了底。求面积要用「底 × 高」，再想一想！" }
  ]
};
const optionsBox = document.getElementById("options");
const feedback = document.getElementById("feedback");
let solved = false;

function renderQuiz() {
  solved = false;
  optionsBox.innerHTML = "";
  feedback.hidden = true;
  feedback.className = "feedback";
  QUIZ.options.forEach((o) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt";
    b.innerHTML = '<span class="key">' + o.key + '</span><span>' + o.text + "</span>";
    b.addEventListener("click", () => pick(o, b));
    optionsBox.appendChild(b);
  });
}

function pick(option, btn) {
  if (solved) return;
  if (option.correct) {
    solved = true;
    btn.classList.add("correct");
    [...optionsBox.children].forEach((x) => (x.disabled = true));
    feedback.className = "feedback ok";
    feedback.textContent = option.why;
    feedback.hidden = false;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "retry-btn";
    retry.textContent = "↺ 再答一次";
    retry.addEventListener("click", renderQuiz);
    feedback.appendChild(document.createElement("br"));
    feedback.appendChild(retry);
  } else {
    btn.classList.remove("shake");
    void btn.getBoundingClientRect();
    btn.classList.add("shake");
    btn.classList.add("wrong");
    feedback.className = "feedback err";
    feedback.textContent = option.why + " 再试一次！";
    feedback.hidden = false;
  }
}

/* ===== 初始化 ===== */
renderQuiz();
goToStep(0);
