(() => {
'use strict';
const $ = s => document.querySelector(s);
const svg = $('#scene');
const subtitleText = $('#subtitle-text');

const state = { paused: false, voiceOn: true };
let token = 0;

/* ================= 背景星 ================= */
(function makeBgStars() {
  const box = $('#bg-stars');
  for (let i = 0; i < 95; i++) {
    const s = document.createElement('i');
    s.className = 'bg-star';
    s.style.left = (Math.random() * 100).toFixed(2) + '%';
    s.style.top = (Math.random() * 66).toFixed(2) + '%';
    const z = 1 + Math.random() * 2.4;
    s.style.width = s.style.height = z.toFixed(1) + 'px';
    s.style.animationDelay = (-Math.random() * 6).toFixed(2) + 's';
    s.style.animationDuration = (2.6 + Math.random() * 4).toFixed(2) + 's';
    box.appendChild(s);
  }
})();

/* ================= 视窗适配 ================= */
function fitScene() {
  if (innerWidth / innerHeight > 1.05) svg.setAttribute('viewBox', '0 0 1200 700');
  else svg.setAttribute('viewBox', '280 0 690 700');
}
fitScene();
addEventListener('resize', fitScene);

/* ================= 可暂停等待 ================= */
function wait(ms) {
  return new Promise(res => {
    const my = token;
    let acc = 0, last = performance.now();
    function step(now) {
      if (my !== token) { res(false); return; }
      const dt = now - last; last = now;
      if (!state.paused) acc += dt;
      if (acc >= ms) { res(true); return; }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}
const dead = t => t !== token;

/* ================= 轻声朗读（TTS） ================= */
let zhVoice = null;
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    zhVoice = vs.find(v => /^zh/i.test(v.lang)) || null;
  } catch (e) { /* 忽略 */ }
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
  addEventListener('pointerdown', function unlock() {
    pickVoice();
    removeEventListener('pointerdown', unlock);
  }, { once: true });
}
const clips=["晚上，满天的星星像无数珍珠撒在碧玉盘里。", "一个孩子坐在院子里，靠着奶奶，仰起头，指着天空数星星。", "一直数到了几百颗。", "你看，那七颗星，连起来像一把勺子，叫北斗七星。", "勺口对着的那颗星，就是北极星。", "这个数星星的孩子名叫张衡，是汉朝人。", "他长大以后刻苦钻研天文，成了著名的天文学家。", "一颗，两颗，三颗……"];let audio=new Audio()
function speak(text) {
  if(!state.voiceOn||location.search)return;
  if(clips.includes(text)){audio.pause();audio.src=clips.indexOf(text)+'.m4a';audio.play().catch(()=>{});return}

  if (!state.voiceOn || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.72;   // 轻声慢读
    u.pitch = 0.95;
    u.volume = 0.9;
    if (zhVoice) u.voice = zhVoice;
    speechSynthesis.speak(u);
  } catch (e) { /* TTS 不可用时静默降级为字幕节拍 */ }
}
function stopSpeak() { audio.pause();
  if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) {} }
}

/* ================= 字幕（带停顿标记） ================= */
let segEls = [];
function renderSubtitle(segs) {
  subtitleText.innerHTML = '';
  segEls = [];
  segs.forEach((t, i) => {
    if (i > 0) {
      const sep = document.createElement('span');
      sep.className = 'sep'; sep.textContent = '/';
      subtitleText.appendChild(sep);
    }
    const sp = document.createElement('span');
    sp.className = 'seg'; sp.textContent = t;
    subtitleText.appendChild(sp);
    segEls.push(sp);
  });
}
function setSeg(i) { segEls.forEach((el, j) => el.classList.toggle('on', j === i)); }
function clearSubtitle() { subtitleText.innerHTML = ''; segEls = []; }
function lineDur(segs) {
  const chars = segs.join('').replace(/[，。、…？！]/g, '').length;
  return Math.max(4200, chars * 330 + segs.length * 450 + 900);
}
async function line(segs, plain) {
  renderSubtitle(segs);
  speak(plain);
  const per = lineDur(segs) / segs.length;
  for (let i = 0; i < segs.length; i++) {
    setSeg(i);
    const ok = await wait(per);
    if (!ok) return false;
  }
  return await wait(700);
}

/* ================= 场景动作 ================= */
const show = sel => { const el = document.querySelector(sel); if (el) el.classList.add('in'); };
const STARS = { a:[620,150], b:[655,225], c:[745,240], d:[735,165], e:[815,185], f:[875,235], g:[940,290] };

function lightStar(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('lit');
  void el.getBoundingClientRect();
  el.classList.add('lit');
}
function bubble(text) {
  const b = $('#bubble'), tx = $('#bubble-text'), inner = $('#bubble-inner');
  tx.textContent = text;
  b.style.opacity = '1';
  inner.classList.remove('pop');
  void inner.getBoundingClientRect();
  inner.classList.add('pop');
}
function hideBubble() { $('#bubble').style.opacity = '0'; }
function sightTo(id) {
  const l = $('#sight');
  const [x, y] = STARS[id];
  l.setAttribute('x2', x); l.setAttribute('y2', y);
  l.classList.remove('flash');
  void l.getBoundingClientRect();
  l.classList.add('flash');
}
function raiseArm() {
  $('#arm-down').style.opacity = '0';
  $('#arm-up').style.opacity = '1';
  $('#hand-point').style.opacity = '1';
}
function drawLine() { $('#dipper-line').classList.add('drawn'); }
function showDipper() {
  ['dipper-label', 'dipper-sub', 'polaris-dash'].forEach(id => document.getElementById(id).classList.add('in'));
}
function lightPolaris() {
  lightStar('star-polaris');
  document.getElementById('polaris-label').classList.add('in');
}
function brightenBg() { $('#bg-stars').classList.add('bright'); }
function traceChar(id) {
  const card = document.getElementById(id);
  card.classList.add('show');
  const my = token;
  (async () => {
    const ok = await wait(700);
    if (ok && my === token) card.classList.add('tracing');
  })();
}

/* ================= 动画时间轴（节奏慢） ================= */
async function timeline() {
  const t = token;
  clearSubtitle();

  await wait(2200); if (dead(t)) return;              // 夜空与星光渐现
  show('#lesson-title');
  await wait(2300); if (dead(t)) return;              // 课题浮现
  show('#yard'); show('#grandma'); show('#kid');
  await wait(1900); if (dead(t)) return;              // 院子里的孩子和奶奶

  // 句1：星星像珍珠
  if (await line(
    ['晚上，', '满天的星星', '像无数珍珠', '撒在碧玉盘里。'],
    '晚上，满天的星星像无数珍珠撒在碧玉盘里。'
  ) === false) return;

  // 句2：孩子仰起头数星星
  raiseArm();
  if (await line(
    ['一个孩子', '坐在院子里，', '靠着奶奶，', '仰起头，', '指着天空', '数星星。'],
    '一个孩子坐在院子里，靠着奶奶，仰起头，指着天空数星星。'
  ) === false) return;

  // 生字「数」描红
  traceChar('card-shu');
  await wait(4300); if (dead(t)) return;

  // 数星星：一颗、两颗、三颗（星星依次亮起）
  renderSubtitle(['一颗、', '两颗、', '三颗……']);
  speak('一颗，两颗，三颗……');
  traceChar('card-ke');
  const ids = ['a', 'b', 'c'], words = ['一颗', '两颗', '三颗'];
  for (let i = 0; i < 3; i++) {
    setSeg(i);
    bubble(words[i]);
    lightStar('star-' + ids[i]);
    sightTo(ids[i]);
    const ok = await wait(3500);
    if (!ok || dead(t)) return;
  }
  hideBubble();

  if (await line(['一直', '数到了', '几百颗。'], '一直数到了几百颗。') === false) return;
  brightenBg();
  await wait(1300); if (dead(t)) return;

  // 爷爷的话：北斗七星
  if (await line(
    ['你看，', '那七颗星，', '连起来', '像一把勺子，', '叫北斗七星。'],
    '你看，那七颗星，连起来像一把勺子，叫北斗七星。'
  ) === false) return;

  // 生字「星」描红，其余四颗星依次亮起
  traceChar('card-xing');
  for (const id of ['d', 'e', 'f', 'g']) {
    lightStar('star-' + id);
    const ok = await wait(1900);
    if (!ok || dead(t)) return;
  }
  drawLine();
  await wait(3400); if (dead(t)) return;
  showDipper();
  lightPolaris();

  if (await line(
    ['勺口对着的那颗星，', '就是北极星。'],
    '勺口对着的那颗星，就是北极星。'
  ) === false) return;

  // 结尾：张衡
  if (await line(
    ['这个数星星的孩子', '名叫张衡，', '是汉朝人。'],
    '这个数星星的孩子名叫张衡，是汉朝人。'
  ) === false) return;
  if (await line(
    ['他长大以后', '刻苦钻研天文，', '成了著名的', '天文学家。'],
    '他长大以后刻苦钻研天文，成了著名的天文学家。'
  ) === false) return;

  $('#end-hint').classList.add('in');
}

/* ================= 重置与控制 ================= */
function reset() {
  token++;
  stopSpeak();
  document.querySelectorAll('.in').forEach(el => el.classList.remove('in'));
  document.querySelectorAll('.star.lit').forEach(el => el.classList.remove('lit'));
  $('#dipper-line').classList.remove('drawn');
  document.querySelectorAll('.char-card').forEach(c => c.classList.remove('show', 'tracing'));
  $('#arm-down').style.opacity = '1';
  $('#arm-up').style.opacity = '0';
  $('#hand-point').style.opacity = '0';
  const sight = $('#sight');
  sight.classList.remove('flash');
  sight.style.opacity = '0';
  hideBubble();
  $('#bg-stars').classList.remove('bright');
  clearSubtitle();
  $('#end-hint').classList.remove('in');
}

$('#btn-play').addEventListener('click', () => {
  state.paused = !state.paused;if(state.paused)audio.pause();else if(audio.src&&state.voiceOn&&!audio.ended)audio.play().catch(()=>{});
  $('#btn-play').textContent = state.paused ? '▶' : '⏸';
  $('#btn-play').setAttribute('aria-label', state.paused ? '播放' : '暂停');
  if (state.paused) stopSpeak();
});
$('#btn-replay').addEventListener('click', () => {
  reset();
  state.paused = false;
  $('#btn-play').textContent = '⏸';
  $('#btn-play').setAttribute('aria-label', '暂停');
  timeline();
});
$('#btn-voice').addEventListener('click', () => {
  state.voiceOn = !state.voiceOn;
  $('#btn-voice').textContent = state.voiceOn ? '朗读 开' : '朗读 关';
  $('#btn-voice').classList.toggle('off', !state.voiceOn);
  if (!state.voiceOn) stopSpeak();
});

/* 自动开始（视觉部分；TTS 在首次交互后生效） */
setTimeout(() => { timeline(); }, 600);
})();
