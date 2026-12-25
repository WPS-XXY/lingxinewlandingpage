/* 口算速算挑战 — 出题 / 计时 / 判分（题目、判分、展示同源） */
(function () {
  'use strict';

  var DURATION_MS = 60000;      // 默认限时 60 秒，可用 ?t=秒数 覆盖（最小 5 秒）
  var durationParam = parseInt(new URLSearchParams(location.search).get('t'), 10);
  if (Number.isFinite(durationParam) && durationParam >= 5) DURATION_MS = durationParam * 1000;
  var SCORE_CORRECT = 10;       // 答对 +10
  var SCORE_WRONG = -5;         // 答错 −5
  var FEEDBACK_MS = 750;        // 对错反馈停留时长

  // DOM
  var views = {
    start: document.getElementById('view-start'),
    play: document.getElementById('view-play'),
    result: document.getElementById('view-result')
  };
  var btnStart = document.getElementById('btn-start');
  var btnRestart = document.getElementById('btn-restart');
  var btnSubmit = document.getElementById('btn-submit');
  var answerInput = document.getElementById('answer-input');
  var questionEl = document.getElementById('question');
  var quizCard = document.getElementById('quiz-card');
  var feedbackEl = document.getElementById('feedback');
  var timeLeftEl = document.getElementById('time-left');
  var timeFill = document.getElementById('time-fill');
  var hudTime = document.querySelector('.hud-time');
  var timeTrack = document.querySelector('.time-track');
  var scoreNowEl = document.getElementById('score-now');
  var scorePop = document.getElementById('score-pop');
  var finalScoreEl = document.getElementById('final-score');
  var resultTitleEl = document.getElementById('result-title');
  var statCorrectEl = document.getElementById('stat-correct');
  var statWrongEl = document.getElementById('stat-wrong');
  var statAccuracyEl = document.getElementById('stat-accuracy');

  // 游戏状态
  var state = {
    running: false,
    score: 0,
    correct: 0,
    wrong: 0,
    endTime: 0,
    timerId: null,
    current: null,      // { text, answer }
    seen: {},           // 题面去重
    locked: false       // 反馈期间锁定提交
  };

  /* ---------- 出题：20以内加减法 ----------
     加法：随机和 s∈[2,20]，拆成 a+b=s（a,b≥1，含进位与不进位）
     减法：随机差 d∈[1,19]，被减数 m∈[d+1,20]（含退位与不退位） */
  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function makeQuestion() {
    var isAdd = Math.random() < 0.5;
    var a, b, answer, op;
    if (isAdd) {
      // 加法：和 s∈[2,20]，a+b=s，a,b≥1
      var sum = randInt(2, 20);
      var lo = Math.max(1, sum - 19);
      var hi = Math.min(19, sum - 1);
      a = randInt(lo, hi);
      b = sum - a;
      answer = sum;
      op = '+';
    } else {
      // 减法：差 d∈[1,19]，被减数 m∈[d+1,20]，b 为减数
      var diff = randInt(1, 19);
      var minuend = randInt(diff + 1, 20);
      a = minuend;
      b = minuend - diff;
      answer = diff;
      op = '−';
    }
    if(window.mode10===1){a=randInt(2,9);b=randInt(11-a,9);op='+';answer=a+b}
    if(window.mode10===2){a=randInt(11,18);b=randInt(a-9,9);op='−';answer=a-b}
    return {a,b,op, text: a + ' ' + op + ' ' + b, answer: answer, key: a + op + b };
  }

  function nextQuestion() {
    var q = makeQuestion();
    var guard = 0;
    while (state.seen[q.key] && guard < 500) {
      q = makeQuestion();
      guard++;
    }
    state.seen[q.key] = true;
    state.current = q;window.showTen(q.a,q.b,q.op==='−');
    questionEl.textContent = q.text + ' = ?';
  }

  /* ---------- 视图切换 ---------- */
  function showView(name) {
    Object.keys(views).forEach(function (k) {
      views[k].classList.toggle('hidden', k !== name);
    });
  }

  /* ---------- HUD ---------- */
  function renderScore() {
    scoreNowEl.textContent = String(state.score);
  }

  function popScore(delta) {
    scorePop.textContent = (delta > 0 ? '+' : '−') + Math.abs(delta);
    scorePop.className = 'score-pop ' + (delta > 0 ? 'good' : 'bad-pop');
    // 强制 reflow 后再加 show，保证连续作答时动画重新触发
    void scorePop.offsetWidth;
    scorePop.classList.add('show');
  }

  /* ---------- 计时 ---------- */
  function tick() {
    var remaining = Math.max(0, state.endTime - Date.now());
    var seconds = Math.ceil(remaining / 1000);
    timeLeftEl.innerHTML = seconds + '<small>秒</small>';
    timeFill.style.width = (remaining / DURATION_MS * 100) + '%';

    var urgent = seconds <= 10;
    hudTime.classList.toggle('urgent', urgent);
    timeTrack.classList.toggle('urgent', urgent);

    if (remaining <= 0) {
      endGame();
    }
  }

  function startTimer() {
    state.endTime = Date.now() + DURATION_MS;
    tick();
    state.timerId = setInterval(tick, 100);
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  /* ---------- 判分 ---------- */
  function submitAnswer() {
    if (!state.running || state.locked) return;

    var raw = answerInput.value.trim();
    if (raw === '') {
      feedbackEl.textContent = '先填上得数再提交哦';
      feedbackEl.className = 'feedback hint';
      answerInput.focus();
      return;
    }

    var value = Number(raw);
    var isRight = Number.isFinite(value) && value === state.current.answer;

    state.locked = true;
    answerInput.disabled = true;
    btnSubmit.disabled = true;

    if (isRight) {
      state.correct++;
      state.score += SCORE_CORRECT;
      quizCard.classList.add('correct');
      feedbackEl.textContent = '回答正确，+10 分！';
      feedbackEl.className = 'feedback ok';
      popScore(SCORE_CORRECT);
    } else {
      state.wrong++;state.misses.push(state.current.text+" = "+state.current.answer+"（你的答案 "+value+"）");
      state.score = Math.max(0, state.score + SCORE_WRONG);
      quizCard.classList.add('wrong');
      feedbackEl.textContent = '正确答案是 ' + state.current.answer + '，−5 分，再接再厉！';
      feedbackEl.className = 'feedback no';
      popScore(SCORE_WRONG);
    }
    renderScore();

    setTimeout(function () {
      quizCard.classList.remove('correct', 'wrong');
      feedbackEl.textContent = '';
      feedbackEl.className = 'feedback';
      if (!state.running) return; // 时间到已结算
      answerInput.value = '';
      answerInput.disabled = false;
      btnSubmit.disabled = false;
      state.locked = false;
      nextQuestion();
      answerInput.focus();
    }, FEEDBACK_MS);
  }

  /* ---------- 局控制 ---------- */
  function startGame() {
    state.running = true;
    state.score = 0;
    state.correct = 0;
    state.wrong = 0; state.misses=[];
    state.seen = {};
    state.locked = false;

    hudTime.classList.remove('urgent');
    timeTrack.classList.remove('urgent');
    timeFill.style.width = '100%';
    renderScore();
    scorePop.className = 'score-pop';
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    answerInput.value = '';
    answerInput.disabled = false;
    btnSubmit.disabled = false;

    showView('play');
    nextQuestion();
    startTimer();
    answerInput.focus();
  }

  function endGame() {
    state.running = false;
    stopTimer();

    var total = state.correct + state.wrong;
    finalScoreEl.textContent = String(state.score);
    statCorrectEl.textContent = state.correct + ' 题';
    var rev=document.getElementById('review');if(!rev){rev=document.createElement('div');rev.id='review';document.getElementById('btn-restart').before(rev)}rev.innerText=state.misses.length?'错题回顾\n'+state.misses.join('\n'):'';statWrongEl.textContent = state.wrong + ' 题';
    statAccuracyEl.textContent = total > 0 ? Math.round(state.correct / total * 100) + '%' : '—';

    var title;
    if (state.score >= 150) title = '🏆 口算冠军，太厉害了！';
    else if (state.score >= 80) title = '⭐ 口算小达人，真棒！';
    else if (state.score >= 30) title = '🌱 进步之星，继续练！';
    else title = '💪 继续加油，下次更快！';
    resultTitleEl.textContent = title;

    showView('result');
  }

  /* ---------- 事件 ---------- */
  btnStart.addEventListener('click', startGame);
  btnRestart.addEventListener('click', startGame);
  btnSubmit.addEventListener('click', submitAnswer);
  answerInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') submitAnswer();
  });
  answerInput.addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '').slice(0, 2);
  });
})();
