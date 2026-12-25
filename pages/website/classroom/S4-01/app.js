'use strict';

/* ================= 工具 ================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVG_NS = 'http://www.w3.org/2000/svg';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const state = {
  scene: 's1',
  step: 0,
  playing: false,
  paused: false,
  steps: { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0 },
  answers: [null, null, null],
};

const SCENES = {
  s1: { steps: 3, dwell: [2200, 5400, 3600], name: '场景一·很远（列数字）' },
  s2: { steps: 3, dwell: [2400, 6200, 3800], name: '场景二·很大（作比较）' },
  s3: { steps: 3, dwell: [2400, 6200, 3800], name: '场景三·很热（列数字）' },
  s4: { steps: 4, dwell: [0, 0, 0, 0], name: '场景四·说明方法小侦探' },
  s5: { steps: 1, dwell: [0], name: '场景五·小结：准确具体清楚' },
};

/* ================= 通用动画器（可被暂停冻结） ================= */
let anims = [];
function animate(dur, onUpdate, onDone) {
  if (RM) { onUpdate(1); if (onDone) onDone(); return { cancel() {} }; }
  const item = { cancelled: false, raf: 0 };
  let elapsed = 0;
  let last = performance.now();
  item.cancel = () => { item.cancelled = true; cancelAnimationFrame(item.raf); };
  function loop(now) {
    if (item.cancelled) return;
    if (!state.paused) elapsed += now - last;
    last = now;
    const t = Math.min(1, elapsed / dur);
    onUpdate(t);
    if (t >= 1) { if (onDone) onDone(); return; }
    item.raf = requestAnimationFrame(loop);
  }
  item.raf = requestAnimationFrame(loop);
  anims.push(item);
  return item;
}
function clearAnims() { anims.forEach(a => a.cancel()); anims = []; }

/* ================= 各场景步骤视觉 ================= */
const enter = {
  /* 场景①：距离虚线延伸 + “约1.5亿千米”浮标 */
  s1(step, anim) {
    const line = $('#scene-s1 .dist-line');
    const box = $('#scene-s1 .figure-box');
    const X2 = 858;
    line.setAttribute('x2', '112');
    box.classList.remove('flag-on');
    if (step !== 1) return;
    if (anim) {
      animate(1500, t => {
        const e = easeInOut(t);
        line.setAttribute('x2', String(112 + (X2 - 112) * e));
      }, () => {
        line.setAttribute('x2', String(X2));
        box.classList.add('flag-on');
      });
    } else {
      line.setAttribute('x2', String(X2));
      box.classList.add('flag-on');
    }
  },

  /* 场景②：地球点阵填入 + 计数滚动到 130 万 */
  s2(step, anim) {
    const dots = $$('#dotField circle');
    const counter = $('#volCounter');
    dots.forEach(d => d.classList.remove('on'));
    counter.textContent = '× 1';
    if (step !== 1) return;
    const N = dots.length, TARGET = 1300000, DUR = 2600;
    const paint = e => {
      const shown = Math.floor(N * e);
      for (let i = 0; i < N; i++) dots[i].classList.toggle('on', i < shown);
      const v = Math.max(1, Math.round(Math.exp(Math.log(TARGET) * e)));
      counter.textContent = '× ' + v.toLocaleString('zh-CN');
    };
    if (anim) {
      animate(DUR, t => paint(easeOut(t)), () => {
        dots.forEach(d => d.classList.add('on'));
        counter.textContent = '× 130 万';
      });
    } else {
      paint(1);
      counter.textContent = '× 130 万';
    }
  },

  /* 场景③：温度标尺充填 + 刻度点亮 */
  s3(step, anim) {
    const fill = $('#thermoFill');
    const cur = $('#thermoCurrent');
    const tmSummer = $('.tm-summer'), tmBoil = $('.tm-boil'), tmSun = $('.tm-sun');
    [tmSummer, tmBoil, tmSun].forEach(m => m.classList.remove('lit'));
    cur.style.display = '';
    const setW = w => {
      const temp = 6000 * w * w; /* 刻度按 sqrt 定位，温度按平方还原 */
      fill.style.width = (w * 100) + '%';
      cur.style.left = 'auto';
      cur.textContent = Math.round(temp) + '℃';
      tmSummer.classList.toggle('lit', temp >= 35);
      tmBoil.classList.toggle('lit', temp >= 100);
      tmSun.classList.toggle('lit', temp >= 5700);
    };
    setW(0);
    if (step !== 1) return;
    if (anim) {
      animate(2800, t => setW(easeInOut(t)), () => { setW(1); cur.style.display = 'none'; });
    } else {
      setW(1); cur.style.display = 'none';
    }
  },

  s4() {},
  s5() {},
};

/* ================= 步进与播放控制 ================= */
let stepTimer = null;
function live(txt) { $('#liveRegion').textContent = txt; }

function setStep(n, anim) {
  const sc = SCENES[state.scene];
  n = Math.max(0, Math.min(sc.steps - 1, n));
  clearAnims();
  state.step = n;
  state.steps[state.scene] = n;
  $$('#scene-' + state.scene + ' .step').forEach(el => {
    el.classList.toggle('active', Number(el.dataset.step) === n);
  });
  (enter[state.scene] || (() => {}))(n, anim);
  renderDots();
  updateButtons();
  live('位于' + sc.name + '，第 ' + (n + 1) + ' 步，共 ' + sc.steps + ' 步');
}

function renderDots() {
  const sc = SCENES[state.scene];
  const box = $('#stepDots');
  box.innerHTML = '';
  for (let i = 0; i < sc.steps; i++) {
    const d = document.createElement('span');
    d.className = 'dot' + (i < state.step ? ' done' : i === state.step ? ' cur' : '');
    box.appendChild(d);
  }
}

function updateButtons() {
  const sc = SCENES[state.scene];
  const playing = state.playing && !state.paused;
  $('#btnPlay').hidden = playing;
  $('#btnPause').hidden = !playing;
  $('#btnPrev').disabled = state.step === 0;
  $('#btnNext').disabled = state.step >= sc.steps - 1;
}

function stopPlay() {
  state.playing = false;
  state.paused = false;
  clearTimeout(stepTimer);
  updateButtons();
}

function stepForward() {
  if (!state.playing) return;
  const sc = SCENES[state.scene];
  if (state.step >= sc.steps - 1) { stopPlay(); return; }
  setStep(state.step + 1, true);
  if (state.step >= sc.steps - 1 || (sc.dwell[state.step] || 0) <= 0) { stopPlay(); return; }
  stepTimer = setTimeout(stepForward, sc.dwell[state.step]);
}

function startPlay() {
  const sc = SCENES[state.scene];
  state.playing = true;
  state.paused = false;
  updateButtons();
  if (sc.steps === 1) { /* 小结：重播入场 */
    setStep(0, true);
    stepTimer = setTimeout(stopPlay, 1400);
    return;
  }
  if (state.step >= sc.steps - 1) setStep(0, false);
  stepTimer = setTimeout(stepForward, 500);
}

function togglePlay() {
  if (!state.playing) { startPlay(); return; }
  if (!state.paused) { /* → 暂停：冻结动画与后续步进 */
    state.paused = true;
    clearTimeout(stepTimer);
  } else { /* 恢复 */
    state.paused = false;
    const sc = SCENES[state.scene];
    if (state.step >= sc.steps - 1) { stopPlay(); }
    else { stepTimer = setTimeout(stepForward, sc.dwell[state.step] || 1200); }
  }
  updateButtons();
}

function goToScene(id) {
  stopPlay();
  state.scene = id;
  $$('.scene').forEach(s => s.classList.toggle('is-active', s.dataset.scene === id));
  $$('.scene-tab').forEach(t => t.classList.toggle('is-current', t.dataset.scene === id));
  setStep(state.steps[id] || 0, false);
}

/* ================= 场景②点阵生成 ================= */
(function buildDots() {
  const g = $('#dotField');
  const C = 320, R = 288, S = 34, r = 7;
  for (let y = C - R + 12; y <= C + R - 12; y += S) {
    for (let x = C - R + 12; x <= C + R - 12; x += S) {
      const dx = x - C, dy = y - C;
      if (dx * dx + dy * dy <= (R - 16) * (R - 16)) {
        const c = document.createElementNS(SVG_NS, 'circle');
        c.setAttribute('cx', String(x));
        c.setAttribute('cy', String(y));
        c.setAttribute('r', String(r));
        g.appendChild(c);
      }
    }
  }
})();

/* ================= 小侦探测验 ================= */
const QUIZ = [
  {
    answer: 'liezishu',
    right: '用“约 50 米”这个准确数字把距离说清楚——这是列数字。句中没有拿别的事物来比，也不是讲一件事。',
    wrong: '正确答案是“列数字”：句中的“约 50 米”用具体数字说明了大致高度。它没有和别的事物比较（不是作比较），也没有讲一件具体的事（不是举例子）。',
  },
  {
    answer: 'zuobijiao',
    right: '拿大家熟悉的“三层楼”和樟树比高度——这是作比较。句中没有准确数字，也不是讲一件事。',
    wrong: '正确答案是“作比较”：拿熟悉的“三层楼”作参照，高度立刻能想象。它没有准确数字（不是列数字），也没有讲一件具体的事（不是举例子）。',
  },
  {
    answer: 'juzi',
    right: '“蜜蜂围着花儿打转”是讲一件具体的事，用事例把特点说清楚——这是举例子。句中没有准确数字，也没有比较对象。',
    wrong: '正确答案是“举例子”：用“蜜蜂打转”这件具体的事来说明。它没有准确数字（不是列数字），也没有比较对象（不是作比较）。',
  },
];

$$('.quiz-card').forEach(card => {
  const qi = Number(card.dataset.q);
  const buttons = $$('.quiz-options button', card);
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (card.classList.contains('locked')) return;
      card.classList.add('locked');
      const right = btn.dataset.choice === QUIZ[qi].answer;
      btn.classList.add(right ? 'pick-right' : 'pick-wrong');
      if (!right) {
        $(`[data-choice="${QUIZ[qi].answer}"]`, card).classList.add('reveal-right');
      }
      buttons.forEach(b => { b.disabled = true; });
      const ex = $('.quiz-explain', card);
      ex.innerHTML =
        `<span class="verdict ${right ? 'ok' : 'no'}">${right ? '答对啦！' : '再想想！'}</span>` +
        (right ? QUIZ[qi].right : QUIZ[qi].wrong);
      ex.hidden = false;
      state.answers[qi] = right;
      maybeShowScore();
    });
  });
});

function maybeShowScore() {
  if (!state.answers.every(a => a !== null)) return;
  const n = state.answers.filter(Boolean).length;
  $('#scoreBadge').textContent = n === 3 ? '金牌小侦探' : n === 2 ? '细心小侦探' : '继续加油';
  $('#scoreLine').textContent = '答对 ' + n + ' / 3 题' + (n === 3 ? ' · 三位说明方法朋友都认识你啦' : '');
  $('#quizScore').hidden = false;
}

$('#redoQuiz').addEventListener('click', () => {
  state.answers = [null, null, null];
  $$('.quiz-card').forEach(card => {
    card.classList.remove('locked');
    $$('.quiz-options button', card).forEach(b => {
      b.disabled = false;
      b.classList.remove('pick-right', 'pick-wrong', 'reveal-right');
    });
    $('.quiz-explain', card).hidden = true;
  });
  $('#quizScore').hidden = true;
  setStep(0, false);
});

/* 练笔示例 */
$('#showSample').addEventListener('click', () => {
  const card = $('#sampleCard');
  const open = card.hidden;
  card.hidden = !open;
  $('#showSample').setAttribute('aria-expanded', String(open));
  $('#showSample').textContent = open ? '收起示例' : '看看示例';
});

/* 小结卡跳回场景 */
$$('.sum-card').forEach(card => {
  card.addEventListener('click', () => goToScene(card.dataset.goto));
});

/* ================= 事件绑定 ================= */
$$('.scene-tab').forEach(t => t.addEventListener('click', () => goToScene(t.dataset.scene)));
$('#btnPrev').addEventListener('click', () => { stopPlay(); setStep(state.step - 1, false); });
$('#btnNext').addEventListener('click', () => { stopPlay(); setStep(state.step + 1, true); });
$('#btnPlay').addEventListener('click', togglePlay);
$('#btnPause').addEventListener('click', togglePlay);
$('#btnReset').addEventListener('click', () => { stopPlay(); setStep(0, false); });

document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;
  if (e.key === 'ArrowRight') { stopPlay(); setStep(state.step + 1, true); }
  else if (e.key === 'ArrowLeft') { stopPlay(); setStep(state.step - 1, false); }
  else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
});

/* ================= 启动 ================= */
goToScene('s1');
