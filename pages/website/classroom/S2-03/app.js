'use strict';

/* ===== 词库：6 组主题 × 4 对 ===== */
const GROUPS = [
  { name: '动物',   emoji: '🐾', words: [['cat', '猫', '🐱'], ['dog', '狗', '🐶'], ['fish', '鱼', '🐟'], ['bird', '鸟', '🐦']] },
  { name: '水果',   emoji: '🍇', words: [['apple', '苹果', '🍎'], ['banana', '香蕉', '🍌'], ['grape', '葡萄', '🍇'], ['peach', '桃子', '🍑']] },
  { name: '食物',   emoji: '🍽️', words: [['bread', '面包', '🍞'], ['milk', '牛奶', '🥛'], ['egg', '鸡蛋', '🥚'], ['cake', '蛋糕', '🍰']] },
  { name: '学习用品', emoji: '🎒', words: [['book', '书', '📚'], ['pencil', '铅笔', '✏️'], ['schoolbag', '书包', '🎒'], ['ruler', '尺子', '📏']] },
  { name: '天气',   emoji: '⛅', words: [['sun', '太阳', '☀️'], ['star', '星星', '⭐'], ['cloud', '云朵', '☁️'], ['rainbow', '彩虹', '🌈']] },
  { name: '交通',   emoji: '🚦', words: [['car', '小汽车', '🚗'], ['bus', '公交车', '🚌'], ['train', '火车', '🚂'], ['bike', '自行车', '🚲']] }
];
const WORD_MAP = {};
GROUPS.forEach(g => g.words.forEach(w => { WORD_MAP[w[0]] = { en: w[0], zh: w[1], emoji: w[2] }; }));

/* ===== 状态 ===== */
const S = {
  mode: 'full',            // full=完整练习 | review=只练错词
  rounds: [], roundIdx: 0,
  score: 0, pairsTotal: 0, firstTryPairs: 0,
  wrong: new Set(),        // 完整练习中出过错的词
  reviewWrong: new Set(),  // 错词练习中再次出错的词
  mistaken: new Set(),     // 本次会话出过错的词（用于 +10/+5 判定）
  selection: null, matchedInRound: 0, locked: false,
  startTs: 0, timerId: null,
  sound: localStorage.getItem('ewm_sound') !== '0'
};

const $ = id => document.getElementById(id);
const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== 工具 ===== */
function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function fmt(ms) {
  const s = Math.floor(ms / 1000);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function setScreen(name) {
  document.body.dataset.screen = name;
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  $('screen-' + name).classList.add('active');
  window.scrollTo(0, 0);
}

/* ===== 音效（WebAudio，无外部资源） ===== */
let audioCtx = null;
function ensureCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type, delay, vol) {
  const ctx = ensureCtx(); if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type || 'sine'; osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function playDing() { if (!S.sound) return; tone(660, 0.12, 'sine', 0, 0.15); tone(880, 0.18, 'sine', 0.09, 0.15); }
function playBuzz() { if (!S.sound) return; tone(150, 0.2, 'square', 0, 0.08); tone(110, 0.24, 'square', 0.08, 0.08); }

/* ===== 朗读 ===== */
let enVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  enVoice = vs.find(v => v.lang === 'en-US') || vs.find(v => v.lang && v.lang.indexOf('en') === 0) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}
function speak(text) {
  if (!S.sound || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.8;
    if (!enVoice) pickVoice();
    if (enVoice) u.voice = enVoice;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) { /* 忽略朗读失败 */ }
}

/* ===== HUD ===== */
function updateHUD() { $('scoreVal').textContent = S.score; }
function renderDots() {
  const box = $('dots'); box.innerHTML = '';
  S.rounds.forEach((_, i) => {
    const d = document.createElement('i');
    if (i < S.roundIdx) d.className = 'done';
    else if (i === S.roundIdx && S.roundIdx < S.rounds.length) d.className = 'current';
    box.appendChild(d);
  });
}
function renderPips() {
  const n = S.rounds[S.roundIdx] ? S.rounds[S.roundIdx].words.length : 0;
  const box = $('pips'); box.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    if (i < S.matchedInRound) p.className = 'on';
    box.appendChild(p);
  }
}
let toastTimer = null;
function toast(msg, cls) {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'show' + (cls ? ' ' + cls : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, cls === 'good' ? 1100 : 1400);
}
function startTimer() {
  stopTimer();
  S.startTs = Date.now();
  $('timeVal').textContent = '00:00';
  S.timerId = setInterval(() => { $('timeVal').textContent = fmt(Date.now() - S.startTs); }, 500);
}
function stopTimer() { if (S.timerId) { clearInterval(S.timerId); S.timerId = null; } }

/* ===== 流程 ===== */
function buildRoundsFromSet(set) {
  const pairs = shuffle([...set]).map(en => [en, WORD_MAP[en].zh, WORD_MAP[en].emoji]);
  const rounds = [];
  for (let i = 0; i < pairs.length; i += 4) rounds.push({ name: '错词复习', emoji: '🔁', words: pairs.slice(i, i + 4) });
  return rounds;
}

function startGame(mode, sourceSet) {
  S.mode = mode;
  if (mode === 'full') {
    S.rounds = GROUPS;
    S.wrong = new Set();
  } else {
    const src = sourceSet || S.reviewWrong;
    S.rounds = buildRoundsFromSet(src);
    if (!S.rounds.length) { startGame('full'); return; }
  }
  S.reviewWrong = new Set();
  S.roundIdx = 0; S.score = 0; S.pairsTotal = S.rounds.reduce((n, r) => n + r.words.length, 0);
  S.firstTryPairs = 0; S.mistaken = new Set();
  S.locked = false; S.selection = null;
  updateHUD(); startTimer(); renderRound(); setScreen('game');
}

function renderRound() {
  const g = S.rounds[S.roundIdx];
  S.matchedInRound = 0; S.locked = false; S.selection = null;
  $('groupBadge').textContent = '第 ' + (S.roundIdx + 1) + '/' + S.rounds.length + ' 组';
  $('groupName').textContent = g.emoji + ' ' + g.name;
  renderDots(); renderPips();

  const wordsCol = $('wordsCol'), picsCol = $('picsCol');
  wordsCol.innerHTML = ''; picsCol.innerHTML = '';
  const left = shuffle(g.words), right = shuffle(g.words);
  left.forEach((w, i) => wordsCol.appendChild(makeCard(w[0], 'word', i)));
  right.forEach((w, i) => picsCol.appendChild(makeCard(w[0], 'pic', i)));
}

function makeCard(word, side, idx) {
  const meta = WORD_MAP[word];
  const btn = document.createElement('button');
  btn.className = 'card pop-in';
  btn.dataset.word = word; btn.dataset.side = side;
  btn.setAttribute('aria-pressed', 'false');
  btn.style.animationDelay = (idx * 60) + 'ms';
  btn.innerHTML = side === 'word'
    ? '<span class="word-txt">' + meta.en + '</span><span class="check">✓</span>'
    : '<span class="emoji" role="img" aria-label="' + meta.zh + '">' + meta.emoji + '</span><span class="check">✓</span>';
  const photos = {cat:'tabby',dog:'dog',bird:'robin',fish:'fish'};
  if(side==='pic' && Object.hasOwn(photos,word) && GROUPS[0].name==='动物'){
    const img=new Image();img.alt=meta.zh;img.src=photos[word]+'.jpg';
    btn.querySelector('.emoji').replaceWith(img);
  }
  btn.addEventListener('click', () => onCardClick(btn));
  return btn;
}

function onCardClick(el) {
  if (S.locked || el.disabled || el.classList.contains('matched')) return;
  ensureCtx(); // 首次交互解锁音频
  if (S.selection && S.selection.el === el) { deselect(); return; }
  if (!S.selection) { select(el); return; }
  if (S.selection.side === el.dataset.side) { deselect(); select(el); return; }
  attemptMatch(S.selection, el);
}

function select(el) {
  el.classList.add('selected');
  el.setAttribute('aria-pressed', 'true');
  if(el.dataset.side==='word') speak(el.dataset.word);
  S.selection = { side: el.dataset.side, word: el.dataset.word, el: el };
}
function deselect() {
  if (!S.selection) return;
  S.selection.el.classList.remove('selected');
  S.selection.el.setAttribute('aria-pressed', 'false');
  S.selection = null;
}

function attemptMatch(sel, target) {
  const wordA = sel.word, wordB = target.dataset.word;
  const wordEl = sel.side === 'word' ? sel.el : target;
  const picEl = sel.side === 'pic' ? sel.el : target;
  if (wordA === wordB) handleCorrect(wordEl, picEl, wordA);
  else handleWrong(sel, target);
}

function handleCorrect(wordEl, picEl, word) {
  deselect(); S.locked = true;
  const missedBefore = S.mistaken.has(word);
  const pts = missedBefore ? 5 : 10;
  S.score += pts;
  if (!missedBefore) S.firstTryPairs++;
  S.mistaken.add(word); // 记录该词已配对完成过（不影响 +10 判定，判定在配对前取值）

  [wordEl, picEl].forEach(el => {
    el.classList.remove('selected');
    el.setAttribute('aria-pressed', 'false');
    el.classList.add('matched');
    el.disabled = true;
  });

  S.matchedInRound++; renderPips(); updateHUD();
  playDing(); speak(word);
  // 正确分值由顶部提示统一展示。
  toast('配对成功！+' + pts + ' 分', 'good');

  const total = S.rounds[S.roundIdx].words.length;
  if (S.matchedInRound === total) roundComplete(); else setTimeout(()=>S.locked=false,550);
}

function handleWrong(sel, target) {
  S.locked=true;
  const word = sel.side === 'word' ? sel.word : target.dataset.word;
  S.mistaken.add(word);
  if (S.mode === 'full') S.wrong.add(word); else S.reviewWrong.add(word);

  [sel.el, target].forEach(el => el.classList.add('wrong'));
  playBuzz();
  toast('再想一想～', 'warn');
  // 首选卡片保持选中，抖动结束后可继续换另一张图
  setTimeout(() => {
    S.locked=false; deselect();
    [sel.el, target].forEach(el => el.classList.remove('wrong'));
  }, REDUCED ? 0 : 460);
}

function floatPts(el, text) {
  const board = $('board');
  const br = board.getBoundingClientRect(), r = el.getBoundingClientRect();
  const span = document.createElement('span');
  span.className = 'float-pts';
  span.textContent = text;
  span.style.left = (r.left - br.left + r.width / 2 - 16) + 'px';
  span.style.top = (r.top - br.top + 4) + 'px';
  board.appendChild(span);
  setTimeout(() => span.remove(), 950);
}

function roundComplete() {
  S.locked = true; deselect();
  const g = S.rounds[S.roundIdx];
  const last = S.roundIdx === S.rounds.length - 1;
  if (!last) toast(g.emoji + ' 第 ' + (S.roundIdx + 1) + ' 组配对完成！', 'good');
  setTimeout(() => {
    S.roundIdx++;
    if (S.roundIdx < S.rounds.length) renderRound();
    else finishGame();
  }, last ? 700 : 1250);
}

/* ===== 结算 ===== */
function finishGame() {
  stopTimer();
  renderDots();
  const elapsed = Date.now() - S.startTs;
  renderEnd(elapsed);
  setScreen('end');
}

function starCount(wrongN) { return wrongN === 0 ? 3 : (wrongN <= 4 ? 2 : 1); }

function renderEnd(elapsed) {
  const isFull = S.mode === 'full';
  const wrongSet = isFull ? S.wrong : S.reviewWrong;
  const max = S.pairsTotal * 10;

  $('endTitle').textContent = isFull ? '练习完成！' : '错词练习完成！';
  $('endMax').textContent = '/ ' + max;

  const sc = $('endScore');
  if (REDUCED) sc.textContent = S.score;
  else {
    const t0 = performance.now();
    (function step(t) {
      const p = Math.min(1, (t - t0) / 900);
      sc.textContent = Math.round(S.score * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  const n = starCount(wrongSet.size);
  $('stars').innerHTML = [1, 2, 3].map(i =>
    '<span' + (i > n ? ' class="off"' : '') + '>' + (i > n ? '☆' : '★') + '</span>').join('');

  $('statFirst').textContent = S.firstTryPairs + '/' + S.pairsTotal;
  $('statAcc').textContent = Math.round(S.firstTryPairs / S.pairsTotal * 100) + '%';
  $('statTime').textContent = fmt(elapsed);

  const list = $('wrongList');
  if (wrongSet.size === 0) {
    $('reviewBox').querySelector('h3').style.display = 'none';
    list.innerHTML = '<div class="all-right">🎉 全部一次配对成功，一个错词都没有，太厉害了！</div>';
  } else {
    $('reviewBox').querySelector('h3').style.display = '';
    list.innerHTML = '';
    shuffle([...wrongSet]).forEach(en => {
      const m = WORD_MAP[en];
      const chip = document.createElement('button');
      chip.className = 'wrong-chip';
      chip.title = '点击听发音';
      chip.innerHTML = '<span class="we">' + m.emoji + '</span><span class="wen">' + m.en +
        '</span><span class="wzh">' + m.zh + '</span><span class="we" aria-hidden="true">🔊</span>';
      chip.addEventListener('click', () => speak(en));
      list.appendChild(chip);
    });
  }

  const btnRetry = $('btnRetry'), btnReview = $('btnReview');
  if (isFull) {
    btnRetry.textContent = '再练一遍';
    btnRetry.onclick = () => startGame('full');
    btnReview.style.display = wrongSet.size > 0 ? '' : 'none';
    btnReview.onclick = () => startGame('review', S.wrong);
  } else {
    btnRetry.textContent = wrongSet.size > 0 ? '再练一遍错词' : '再玩一次（全部单词）';
    btnRetry.onclick = () => wrongSet.size > 0 ? startGame('review', S.reviewWrong) : startGame('full');
    btnReview.style.display = 'none';
  }
  $('btnHome').onclick = () => { stopTimer(); setScreen('start'); };

  if (n === 3 && !REDUCED) confetti();
}

function confetti() {
  const card = document.querySelector('.end-card');
  const colors = ['#FF8A3D', '#2FB877', '#4BA3E3', '#FFC53D', '#EF5350', '#9B6BE0'];
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = (4 + Math.random() * 92) + '%';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = (1.9 + Math.random() * 1.3) + 's';
    c.style.animationDelay = (Math.random() * 0.5) + 's';
    card.appendChild(c);
    setTimeout(() => c.remove(), 4000);
  }
}

/* ===== 音效开关 ===== */
function renderSoundBtn() {
  const b = $('soundBtn');
  b.textContent = S.sound ? '🔊' : '🔇';
  b.setAttribute('aria-pressed', String(S.sound));
}
$('soundBtn').addEventListener('click', () => {
  S.sound = !S.sound;
  localStorage.setItem('ewm_sound', S.sound ? '1' : '0');
  renderSoundBtn();
  if (S.sound) { ensureCtx(); playDing(); }
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
});

/* ===== 启动 ===== */
$('btnStart').addEventListener('click', () => startGame('full'));
renderSoundBtn();
updateHUD();
