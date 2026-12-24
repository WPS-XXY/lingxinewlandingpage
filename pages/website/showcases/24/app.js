'use strict';
/* 产品使用体验调查 · 纯前端应用
   数据仅写入本机 localStorage；60 份基线为固定种子生成的初始数据。 */

const NS = 'lx-survey-v1';
const $ = s => document.querySelector(s);
const delay = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 题目与选项 ---------- */
const FEATURES = [
  { id: 'write', label: 'AI 写作与润色' },
  { id: 'ppt', label: 'AI 生成 PPT' },
  { id: 'image', label: 'AI 生图与编辑' },
  { id: 'data', label: '表格与数据分析' },
  { id: 'web', label: '网页生成' },
  { id: 'audio', label: '语音转写' },
  { id: 'translate', label: '翻译与多语言' },
  { id: 'kb', label: '知识库问答' },
];
const PAINS = [
  { id: 'slow', label: '生成速度偏慢' },
  { id: 'accuracy', label: '结果准确性不足' },
  { id: 'layout', label: '排版样式不理想' },
  { id: 'complex', label: '操作步骤偏复杂' },
  { id: 'credits', label: '积分消耗偏快' },
  { id: 'discover', label: '功能入口难找' },
  { id: 'mobile', label: '移动端体验欠佳' },
  { id: 'none', label: '暂无明显痛点' },
];
const STAR_LABELS = ['', '很不满意', '不满意', '一般', '满意', '非常满意'];
function moodMark(n) {
  const colors = ['','#f5a290','#ffbf93','#fadd95','#efcf77','#ffbe48'];
  const mouth = ['','M15 33 Q24 21 33 33','M18 31 Q24 26 30 31','M18 30 H30','M16 28 Q24 38 32 28','M15 27 H33 Q32 35 24 35 Q16 35 15 27Z'];
  const eyes = n===5 ? '<path d="M12 20 Q16 13 20 20 M28 20 Q32 13 36 20"/>' : '<path d="M16 19v2 M32 19v2"/>';
  return '<svg viewBox="0 0 48 48" fill="none" stroke="#4b2939" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="22" fill="'+colors[n]+'" stroke="none"/>'+ eyes + '<path d="'+mouth[n]+'" fill="'+ (n===5?'#fff7e7':'none') +'"/></svg>';
}
const MOODS = ['', '😞', '😕', '😐', '😊', '🤩'];
const STEP_CHEERS = ['开始啦', '继续～', '过半了', '快完成了', '最后一题'];
const npsCaption = n => n === null ? '点击分数，或用方向键 / 数字键。' : n <= 6 ? '感谢您的坦诚，我们会优先改进。' : n <= 8 ? '谢谢！再进一步就是满分推荐。' : '太棒了，感谢您的认可！';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function pop(el, from = 0.7) {
  if (!el || !el.animate || reducedMotion()) return;
  el.animate([{ transform: `scale(${from})` }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
}
const QUESTIONS = [
  { key: 'stars', kind: 'stars', short: '整体满意度', required: true,
    title: '您对灵犀产品的整体满意度如何？',
    help: '凭直觉选一个表情就好，没有标准答案。',
    err: '请先选择星级评分。' },
  { key: 'features', kind: 'checks', short: '常用功能', required: true, options: FEATURES,
    title: '您常用以下哪些功能？',
    help: '可多选，至少 1 项；键盘按字母键更快。',
    err: '请至少选择 1 项常用功能。' },
  { key: 'pains', kind: 'checks', short: '体验痛点', required: true, options: PAINS, max: 3, exclusive: 'none',
    title: '使用中遇到过哪些体验痛点？',
    help: '最多 3 项；没有明显问题选「暂无明显痛点」。',
    err: '请选择痛点，或选择「暂无明显痛点」。' },
  { key: 'nps', kind: 'nps', short: '推荐意愿', required: true,
    title: '您向朋友或同事推荐灵犀的可能性有多大？',
    help: '凭第一感觉打分，0 到 10 都可以。',
    err: '请先选择 0–10 的推荐分。' },
  { key: 'suggestion', kind: 'text', short: '开放建议', required: false,
    title: '还有什么想对我们说的？',
    help: '选填。吐槽和夸奖都欢迎，匿名计入统计。',
    err: '' },
];
const SUGGESTIONS = [
  '希望生成 PPT 时能选更多中文模板，排版更贴近汇报场景。',
  '生图速度再快一些就更好了，高峰期等待比较明显。',
  '表格分析希望支持更多图表类型，导出也更方便。',
  '移动端编辑体验需要加强，手机上按钮有点小。',
  '积分消耗有点快，希望有更清晰的用量提示。',
  '功能入口藏得比较深，建议首页给常用功能固定位置。',
  '长文档写作偶尔会跑题，希望上下文记忆更稳。',
  '语音转写准确率不错，希望支持方言。',
  '网页生成很惊喜，希望支持一键换配色。',
  '整体满意，期待知识库问答支持更多文件格式。',
  '希望夜间模式尽快上线。',
  '翻译质量不错，术语一致性可以再提升。',
];
const labelOf = (list, id) => (list.find(o => o.id === id) || {}).label || id;

/* ---------- 本地存储 ---------- */
let storageOK = true;
try { localStorage.setItem(NS + ':probe', '1'); localStorage.removeItem(NS + ':probe'); }
catch (e) { storageOK = false; }
function load(key, fallback) {
  try { const v = localStorage.getItem(NS + ':' + key); return v ? JSON.parse(v) : fallback; }
  catch (e) { return fallback; }
}
function save(key, val) { localStorage.setItem(NS + ':' + key, JSON.stringify(val)); }
function remove(key) { try { localStorage.removeItem(NS + ':' + key); } catch (e) {} }

/* ---------- 基线数据生成 ---------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function pickSome(rnd, list, min, max, weights) {
  const out = [];
  list.forEach((o, i) => { if (rnd() < (weights ? weights[i] : 0.4)) out.push(o.id); });
  while (out.length < min) {
    const o = list[Math.floor(rnd() * list.length)].id;
    if (!out.includes(o)) out.push(o);
  }
  return out.slice(0, max);
}
function makeRecord(rnd, stars, id, source, ts) {
  const features = pickSome(rnd, FEATURES, 1, 4, [0.72, 0.6, 0.55, 0.45, 0.3, 0.28, 0.25, 0.3]);
  let pains;
  if (stars >= 4 && rnd() < 0.45) pains = ['none'];
  else {
    const n = stars <= 2 ? 2 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 2);
    pains = pickSome(rnd, PAINS.slice(0, 7), n, 3);
  }
  const base = [1, 3, 5, 7, 9][stars - 1];
  let nps = base + (rnd() < 0.45 ? 1 : 0) + (rnd() < 0.15 ? 1 : 0) - (rnd() < 0.2 ? 1 : 0);
  nps = Math.max(0, Math.min(10, nps));
  const suggestion = rnd() < 0.55 ? SUGGESTIONS[Math.floor(rnd() * SUGGESTIONS.length)] : '';
  return { id, stars, features, pains, nps, suggestion, ts, source };
}
function buildBaseline() {
  const rnd = mulberry32(20261222);
  const starPlan = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]; // 2×1星 4×2星 11×3星
  for (let i = 0; i < 23; i++) starPlan.push(4);
  for (let i = 0; i < 20; i++) starPlan.push(5);
  const now = Date.now();
  return starPlan.map((s, i) => {
    const ts = now - Math.floor(rnd() * 14 * 86400000) - i * 60000;
    return makeRecord(rnd, s, 'base-' + String(i + 1).padStart(2, '0'), 'baseline', ts);
  });
}
function randomDemoRecord() {
  const rnd = Math.random;
  const r = rnd();
  const stars = r < 0.05 ? 1 : r < 0.15 ? 2 : r < 0.35 ? 3 : r < 0.72 ? 4 : 5;
  return makeRecord(rnd, stars, 'demo-' + Date.now() + '-' + Math.floor(rnd() * 1000), 'demo', Date.now());
}

/* ---------- 状态 ---------- */
const emptyAnswers = () => ({ stars: null, features: [], pains: [], nps: null, suggestion: '' });
const state = {
  phase: 'survey', step: 0,
  answers: emptyAnswers(),
  editing: false,
  submitting: false, simulating: false,
  dataset: [], receipt: null, favorite: false,
};
window.__survey = { failNextSubmit: false, failNextSim: false, getState: () => state }; // 仅测试钩子
let qDir = null; // 切题方向：next/prev，null 表示无入场动效

function initData() {
  let ds = load('dataset', null);
  if (!Array.isArray(ds) || ds.length === 0) { ds = buildBaseline(); if (storageOK) save('dataset', ds); }
  state.dataset = ds;
  state.receipt = load('receipt', null);
  state.favorite = load('favorite', false);
  if (state.receipt && !ds.some(r => r.id === state.receipt.recordId)) state.receipt = null;
}
const myRecord = () => state.receipt ? state.dataset.find(r => r.id === state.receipt.recordId) : null;
const answered = q => {
  const v = state.answers[q.key];
  if (q.kind === 'checks') return v.length > 0;
  if (q.kind === 'text') return true;
  return v !== null;
};
const fmtTime = ts => {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

/* ---------- 统计（同一数据集实时计算） ---------- */
function computeStats() {
  const ds = state.dataset, total = ds.length;
  const starCounts = [0, 0, 0, 0, 0, 0];
  const npsCounts = new Array(11).fill(0);
  const feat = {}, pain = {};
  let sum = 0, sugg = 0;
  ds.forEach(r => {
    starCounts[r.stars]++; sum += r.stars; npsCounts[r.nps]++;
    r.features.forEach(f => feat[f] = (feat[f] || 0) + 1);
    r.pains.forEach(p => pain[p] = (pain[p] || 0) + 1);
    if (r.suggestion && r.suggestion.trim()) sugg++;
  });
  const promoters = npsCounts[9] + npsCounts[10];
  const detractors = npsCounts.slice(0, 7).reduce((a, b) => a + b, 0);
  const pPct = total ? promoters / total * 100 : 0;
  const dPct = total ? detractors / total * 100 : 0;
  return {
    total, starCounts, npsCounts, feat, pain, sugg,
    avg: total ? sum / total : 0,
    nps: Math.round(pPct - dPct),
    pPct: Math.round(pPct), dPct: Math.round(dPct),
    extra: ds.filter(r => r.source !== 'baseline').length,
  };
}

/* ---------- 渲染 ---------- */
function render() {
  $('#view-survey').hidden = state.phase !== 'survey';
  $('#view-success').hidden = state.phase !== 'success';
  $('#view-stats').hidden = state.phase !== 'stats';
  renderFav();
  if (state.phase === 'survey') renderSurvey();
  if (state.phase === 'success') renderSuccess();
  if (state.phase === 'stats') renderStats();
}
function renderFav() {
  const b = $('#favBtn');
  b.setAttribute('aria-pressed', String(state.favorite));
  b.setAttribute('aria-label', state.favorite ? '取消收藏本问卷' : '收藏本问卷');
  $('#favText').textContent = state.favorite ? '已收藏' : '收藏问卷';
}
function renderSurvey() {
  const q = QUESTIONS[state.step];
  $('#progressFill').style.transform = 'scaleX(' + ((state.step + 1) / QUESTIONS.length) + ')';
  $('#qIndex').textContent = `第 ${state.step + 1} / ${QUESTIONS.length} 题`;
  $('#qCheer').textContent = STEP_CHEERS[state.step];
  const req = $('#qReq');
  req.textContent = q.required ? '必答' : '选填';
  req.classList.toggle('is-optional', !q.required);
  $('#qTitle').textContent = q.title;
  $('#qHelp').textContent = q.help;
  $('#editBanner').hidden = !state.editing;
  $('#qError').hidden = true;
  $('#submitError').hidden = true;
  renderStepList();
  renderQuestionBody(q);
  renderNav();
  $('#briefCount').textContent = `本机答卷 ${state.dataset.length} 份`;
  renderDraftLine();
}
function renderStepList() {
  const ol = $('#stepList');
  ol.innerHTML = '';
  QUESTIONS.forEach((q, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'step-btn' + (i === state.step ? ' is-current' : '') + (answered(q) && i !== state.step ? ' is-done' : '');
    btn.dataset.action = 'jump'; btn.dataset.step = i;
    btn.disabled = state.submitting;
    if (i === state.step) btn.setAttribute('aria-current', 'step');
    const done = answered(q) && i !== state.step && !(q.kind === 'text' && !state.answers.suggestion.trim());
    btn.innerHTML = `<span class="step-num">${done ? '<svg aria-hidden="true"><use href="#i-check"/></svg>' : i + 1}</span>
      <span>${q.short}</span><span class="step-state">${i === state.step ? '当前' : done ? '已答' : q.required ? '必答' : '选填'}</span>`;
    li.appendChild(btn); ol.appendChild(li);
  });
}
function renderQuestionBody(q) {
  const body = $('#qBody');
  body.innerHTML = '';
  const dir = qDir; qDir = null;
  if (dir && body.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    body.animate(
      [{ opacity: 0, transform: `translateX(${dir === 'next' ? 16 : -16}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 160, easing: 'cubic-bezier(0.16,1,0.3,1)' }
    );
  }
  if (q.kind === 'stars') {
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="mood-scale" role="radiogroup" aria-labelledby="qTitle" id="starGroup">
      ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="mood-btn" role="radio" data-action="star" data-value="${n}"
        aria-checked="${state.answers.stars === n}" tabindex="${(state.answers.stars ?? 1) === n ? 0 : -1}"
        aria-label="${n} 星，${STAR_LABELS[n]}">
        <span class="mood-face" aria-hidden="true">${moodMark(n)}</span>
        <span class="mood-cap">${n} 星</span><span class="mood-label">${STAR_LABELS[n]}</span></button>`).join('')}
      </div>
      <p class="picked-line" id="pickedLine">${state.answers.stars ? `已选：<strong>${state.answers.stars} 星 · ${STAR_LABELS[state.answers.stars]} <span aria-hidden="true">${MOODS[state.answers.stars]}</span></strong>` : '点击表情，或用方向键 / 数字键 1–5。'}</p>`;
    body.appendChild(wrap);
  } else if (q.kind === 'checks') {
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="opt-grid" role="group" aria-labelledby="qTitle" id="optGrid">
      ${q.options.map((o, i) => `<label class="opt" data-opt="${o.id}">
        <input type="checkbox" name="${q.key}" value="${o.id}" ${state.answers[q.key].includes(o.id) ? 'checked' : ''} aria-label="${o.label}">
        <span class="opt-box" aria-hidden="true"><svg><use href="#i-check"/></svg></span>
        <span class="opt-label">${o.label}</span>
        <kbd class="opt-key" aria-hidden="true">${String.fromCharCode(65 + i)}</kbd></label>`).join('')}
      </div><p class="opt-count" id="optCount"></p>`;
    body.appendChild(wrap);
    updateChecksUI(q);
  } else if (q.kind === 'nps') {
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="nps-grid" role="radiogroup" aria-labelledby="qTitle" id="npsGroup">
      ${Array.from({ length: 11 }, (_, n) => `<button type="button" class="nps-btn ${n <= 6 ? 'seg-low' : n <= 8 ? 'seg-mid' : 'seg-high'}" role="radio" data-action="nps" data-value="${n}"
        aria-checked="${state.answers.nps === n}" tabindex="${(state.answers.nps ?? 0) === n ? 0 : -1}"
        aria-label="${n} 分">${n}</button>`).join('')}
      </div>
      <div class="nps-ends"><span><span aria-hidden="true">😐</span> 0 · 完全不可能</span><span>10 · 非常愿意 <span aria-hidden="true">🤩</span></span></div>
      <p class="picked-line" id="pickedLine">${state.answers.nps !== null ? `已选：<strong>${state.answers.nps} 分</strong> · ${npsCaption(state.answers.nps)}` : npsCaption(null)}</p>`;
    body.appendChild(wrap);
  } else if (q.kind === 'text') {
    const wrap = document.createElement('div');
    wrap.innerHTML = `<label class="sr-only" for="suggestionInput">开放建议（选填，最多 300 字）</label>
      <textarea class="textarea" id="suggestionInput" name="suggestion" maxlength="300" rows="5"
        placeholder="例如：希望 PPT 生成支持更多模板风格…" autocomplete="off">${escapeHtml(state.answers.suggestion)}</textarea>
      <p class="text-count"><span id="textCount">${state.answers.suggestion.length}</span>/300 字</p>`;
    body.appendChild(wrap);
  }
}
function updateChecksUI(q) {
  const sel = state.answers[q.key];
  document.querySelectorAll('#optGrid .opt').forEach(lab => {
    const id = lab.dataset.opt;
    const input = lab.querySelector('input');
    const checked = sel.includes(id);
    input.checked = checked;
    lab.classList.toggle('is-checked', checked);
    const capped = q.max && sel.length >= q.max && !checked && !sel.includes(q.exclusive) && id !== q.exclusive;
    input.disabled = !!capped;
    lab.classList.toggle('is-disabled', !!capped);
  });
  const c = $('#optCount');
  if (q.max) {
    c.innerHTML = `已选 <strong>${sel.length}</strong> / ${q.max} 项${sel.length >= q.max ? ' · 已达上限，可取消后再选' : ''}`;
  } else {
    c.innerHTML = `已选 <strong>${sel.length}</strong> 项 · 按字母键快选`;
  }
}
function renderNav() {
  const prev = $('#prevBtn'), next = $('#nextBtn');
  prev.disabled = state.step === 0 || state.submitting;
  const last = state.step === QUESTIONS.length - 1;
  next.disabled = state.submitting;
  next.setAttribute('aria-busy', String(state.submitting));
  if (state.submitting) {
    next.innerHTML = '<svg class="spin" aria-hidden="true"><use href="#i-spin"/></svg>提交中…';
  } else if (last) {
    next.innerHTML = (state.editing ? '更新提交' : '提交问卷') + '<svg aria-hidden="true"><use href="#i-right"/></svg>';
  } else {
    next.innerHTML = '下一题<svg aria-hidden="true"><use href="#i-right"/></svg>';
  }
}
function renderDraftLine() {
  const d = load('draft', null);
  const line = $('#draftLine');
  if (d && (!state.receipt || state.editing)) { line.hidden = false; line.textContent = `草稿已保存 ${fmtTime(d.savedAt)}，刷新后自动恢复。`; }
  else line.hidden = true;
  $('#draftSaved').textContent = d ? `草稿已保存 ${fmtTime(d.savedAt).slice(11)}` : '填写后自动保存草稿';
}
function renderSuccess() {
  const r = myRecord();
  if (!r) { state.phase = 'survey'; render(); return; }
  $('#receiptCode').textContent = state.receipt.code;
  $('#receiptTime').textContent = fmtTime(state.receipt.ts);
  const dl = $('#recapList');
  dl.innerHTML = `
    <dt>整体满意度</dt><dd>${r.stars} 星 · ${STAR_LABELS[r.stars]}</dd>
    <dt>常用功能</dt><dd>${r.features.map(f => labelOf(FEATURES, f)).join('、')}</dd>
    <dt>体验痛点</dt><dd>${r.pains.map(p => labelOf(PAINS, p)).join('、')}</dd>
    <dt>推荐意愿</dt><dd>${r.nps} 分</dd>
    <dt>开放建议</dt><dd>${r.suggestion ? escapeHtml(r.suggestion) : '未填写'}</dd>`;
  const s = computeStats();
  $('#successStats').innerHTML = `
    <div class="ss-item"><div class="ss-value num">${s.total}<small>份</small></div><div class="ss-label">总答卷</div></div>
    <div class="ss-item"><div class="ss-value num">${s.avg.toFixed(1)}<small>分</small></div><div class="ss-label">平均满意度</div></div>
    <div class="ss-item"><div class="ss-value num">${s.nps >= 0 ? '+' : ''}${s.nps}</div><div class="ss-label">推荐净值</div></div>`;
  const lower = state.dataset.filter(x => x.stars < r.stars).length;
  const pct = s.total ? Math.round(lower / s.total * 100) : 0;
  const insight = r.stars >= 4
    ? `您的满意度高于 ${pct}% 的答卷 <span aria-hidden="true">${MOODS[r.stars]}</span>${r.nps >= 9 ? ' · 您是推荐者 🎉' : ''}`
    : '感谢坦诚反馈，您提到的问题会进入改进清单。';
  $('#successInsight').innerHTML = insight;
}
function celebrate() {
  if (reducedMotion()) return;
  const colors = ['#1F69E0', '#F5A623', '#6E93D4', '#B9D2F8', '#15803D'];
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:65;overflow:hidden';
  document.body.appendChild(host);
  const cx = innerWidth / 2, cy = Math.min(240, innerHeight * 0.3);
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('i');
    const size = 6 + Math.random() * 7;
    p.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:${size}px;height:${size * 1.4}px;background:${colors[i % colors.length]};border-radius:2px`;
    host.appendChild(p);
    const dx = (Math.random() - 0.5) * 560, dy = 160 + Math.random() * 340, rot = (Math.random() - 0.5) * 720;
    const anim = p.animate(
      [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 0 }],
      { duration: 950 + Math.random() * 550, easing: 'cubic-bezier(0.2,0.6,0.4,1)', fill: 'forwards' }
    );
    anim.onfinish = () => p.remove();
  }
  setTimeout(() => host.remove(), 1800);
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function hbarRows(items, total, soft) {
  const max = Math.max(1, ...items.map(i => i.count));
  return items.map(i => `<div class="hbar-row">
    <span class="hbar-label" title="${i.label}">${i.label}</span>
    <span class="hbar-track"><span class="hbar-fill${soft ? ' is-soft' : ''}" style="width:${(i.count / max * 100).toFixed(1)}%"></span></span>
    <span class="bar-count">${i.count}<small>份 · ${total ? Math.round(i.count / total * 100) : 0}%</small></span>
  </div>`).join('');
}
function renderStats() {
  const s = computeStats();
  $('#statsSub').textContent = `统计包含初始答卷与本机新增的回答，不与其他设备同步。`;
  $('#backLabel').textContent = state.receipt ? '返回凭证页' : '返回问卷';
  $('#kpiRow').innerHTML = `
    <div class="kpi"><div class="kpi-label">总答卷</div><div class="kpi-value is-primary num">${s.total}<small>份</small></div><div class="kpi-sub">其中新增 ${s.extra} 份</div></div>
    <div class="kpi"><div class="kpi-label">平均满意度</div><div class="kpi-value num">${s.avg.toFixed(1)}<small>分</small></div><div class="kpi-sub">满分 5 分</div></div>
    <div class="kpi"><div class="kpi-label">推荐净值</div><div class="kpi-value num">${s.nps >= 0 ? '+' : ''}${s.nps}</div><div class="kpi-sub">推荐者 ${s.pPct}% · 贬损者 ${s.dPct}%</div></div>
    <div class="kpi"><div class="kpi-label">文字建议</div><div class="kpi-value num">${s.sugg}<small>条</small></div><div class="kpi-sub">仅统计条数，不展示原文</div></div>`;
  $('#starChart').innerHTML = hbarRows([5, 4, 3, 2, 1].map(n => ({ label: `${n} 星`, count: s.starCounts[n] })), s.total);
  const maxNps = Math.max(1, ...s.npsCounts);
  $('#npsChart').innerHTML = `<div class="nps-cols" role="img" aria-label="推荐分分布：${s.npsCounts.map((c, n) => `${n} 分 ${c} 份`).join('，')}">
      ${s.npsCounts.map((c, n) => `<div class="nps-col"><span class="v">${c}</span><span class="b" style="height:${Math.max(3, Math.round(c / maxNps * 108))}px;background:${n <= 6 ? 'var(--nps-low)' : n <= 8 ? 'var(--nps-mid)' : 'var(--primary)'}"></span><span class="x">${n}</span></div>`).join('')}
    </div>
    <div class="nps-legend"><span><i style="background:var(--nps-low)"></i>贬损 0–6</span><span><i style="background:var(--nps-mid)"></i>中立 7–8</span><span><i style="background:var(--primary)"></i>推荐 9–10</span></div>`;
  $('#featureChart').innerHTML = hbarRows(FEATURES.map(f => ({ label: f.label, count: s.feat[f.id] || 0 })).sort((a, b) => b.count - a.count), s.total);
  $('#painChart').innerHTML = hbarRows(PAINS.map(p => ({ label: p.label, count: s.pain[p.id] || 0 })).sort((a, b) => b.count - a.count), s.total, true);
  const seg = r => r.nps <= 6 ? 0 : r.nps <= 8 ? 1 : 2;
  const cross = [5, 4, 3, 2, 1].map(n => {
    const rows = state.dataset.filter(r => r.stars === n);
    const c = [0, 0, 0]; rows.forEach(r => c[seg(r)]++);
    return { n, c, t: rows.length };
  });
  const tot = [0, 0, 0]; cross.forEach(r => r.c.forEach((v, i) => tot[i] += v));
  $('#crossTable').innerHTML = `<thead><tr><th scope="col">星级</th><th scope="col">贬损 0–6</th><th scope="col">中立 7–8</th><th scope="col">推荐 9–10</th><th scope="col">合计</th></tr></thead>
    <tbody>${cross.map(r => `<tr><td>${r.n} 星</td><td>${r.c[0]}</td><td>${r.c[1]}</td><td>${r.c[2]}</td><td>${r.t}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td>合计</td><td>${tot[0]}</td><td>${tot[1]}</td><td>${tot[2]}</td><td>${s.total}</td></tr></tfoot>`;
  requestAnimationFrame(checkTableOverflow);
}
function checkTableOverflow() {
  const sc = $('#tableScroll');
  if (!sc) return;
  $('#tableHint').hidden = !(sc.scrollWidth > sc.clientWidth + 2);
}

/* ---------- 导航与哈希 ---------- */
let applyingHash = false;
function currentHash() {
  if (state.phase === 'survey') return `#/survey/${state.step + 1}`;
  return `#/${state.phase}`;
}
function syncHash(replace) {
  if (applyingHash) return;
  const h = currentHash();
  if (replace) { if (location.hash !== h) history.replaceState(null, '', h); }
  else if (location.hash !== h) location.hash = h;
}
function applyHash() {
  const m = location.hash.match(/^#\/(survey|success|stats)(?:\/(\d+))?$/);
  if (!m) return;
  applyingHash = true;
  const phase = m[1];
  if (phase === 'success' && !state.receipt) { state.phase = 'survey'; }
  else state.phase = phase;
  if (phase === 'survey' && m[2]) state.step = Math.max(0, Math.min(4, parseInt(m[2], 10) - 1));
  render();
  applyingHash = false;
}
window.addEventListener('hashchange', applyHash);
window.addEventListener('resize', checkTableOverflow);

function goStep(i, focus = true) {
  qDir = i > state.step ? 'next' : i < state.step ? 'prev' : null;
  state.step = i;
  renderSurvey();
  syncHash(true);
  announce(`第 ${i + 1} 题，共 ${QUESTIONS.length} 题：${QUESTIONS[i].title}`);
  if (focus) $('#qTitle').focus({ preventScroll: false });
}
function goPhase(phase) {
  state.phase = phase;
  render();
  syncHash(false);
  if (phase === 'success') $('.success-title').focus();
  if (phase === 'stats') $('.stats-title').focus();
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function announce(msg) { $('#live').textContent = msg; }

/* ---------- 草稿 ---------- */
let draftTimer = null;
function scheduleDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    if (state.receipt && !state.editing) return;
    try {
      save('draft', { answers: state.answers, step: state.step, editing: state.editing, savedAt: Date.now() });
      renderDraftLine();
    } catch (e) {}
  }, 300);
}

/* ---------- 校验与提交 ---------- */
function showQError(q) {
  const el = $('#qError');
  el.textContent = q.err;
  el.hidden = false;
  const first = $('#qBody').querySelector('button[role="radio"],input,textarea');
  if (first) first.focus();
}
function next() {
  if (state.submitting) return;
  const q = QUESTIONS[state.step];
  if (q.required && !answered(q)) { showQError(q); return; }
  $('#qError').hidden = true;
  if (state.step < QUESTIONS.length - 1) goStep(state.step + 1);
  else submit();
}
function prev() {
  if (state.submitting || state.step === 0) return;
  goStep(state.step - 1);
}
async function submit() {
  if (state.submitting) return;
  for (let i = 0; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i];
    if (q.required && !answered(q)) { goStep(i, false); showQError(q); return; }
  }
  state.submitting = true;
  renderNav(); renderStepList();
  $('#submitError').hidden = true;
  announce('正在提交问卷');
  await delay(900);
  try {
    if (window.__survey.failNextSubmit) { window.__survey.failNextSubmit = false; throw new Error('提交失败，请重试'); }
    if (!storageOK) throw new Error('本地存储不可用');
    const a = state.answers;
    let recordId, code;
    if (state.editing && state.receipt) {
      recordId = state.receipt.recordId; code = state.receipt.code;
      const idx = state.dataset.findIndex(r => r.id === recordId);
      const updated = { id: recordId, stars: a.stars, features: [...a.features], pains: [...a.pains], nps: a.nps, suggestion: a.suggestion.trim(), ts: Date.now(), source: 'mine' };
      if (idx >= 0) state.dataset[idx] = updated; else state.dataset.push(updated);
    } else {
      recordId = 'mine-' + Date.now();
      const d = new Date();
      const p = n => String(n).padStart(2, '0');
      code = `LX-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
      state.dataset.push({ id: recordId, stars: a.stars, features: [...a.features], pains: [...a.pains], nps: a.nps, suggestion: a.suggestion.trim(), ts: Date.now(), source: 'mine' });
    }
    save('dataset', state.dataset);
    state.receipt = { code, recordId, ts: Date.now() };
    save('receipt', state.receipt);
    remove('draft');
    const wasEditing = state.editing;
    state.submitting = false; state.editing = false;
    goPhase('success');
    if (!wasEditing) celebrate();
    toast(wasEditing ? '已更新提交，总数不变' : '提交成功，已计入匿名汇总');
    announce('提交成功，答卷已保存');
  } catch (e) {
    state.submitting = false;
    renderNav(); renderStepList();
    $('#submitErrorMsg').textContent = '您的回答已保留，未计入汇总。请重试；若持续失败，请检查浏览器是否允许本地存储。';
    $('#submitError').hidden = false;
    $('#nextBtn').innerHTML = '重试提交<svg aria-hidden="true"><use href="#i-right"/></svg>';
    $('#nextBtn').focus();
    announce('提交失败，可重试');
  }
}
function editMine() {
  const r = myRecord();
  if (!r) return;
  state.answers = { stars: r.stars, features: [...r.features], pains: [...r.pains], nps: r.nps, suggestion: r.suggestion };
  state.editing = true;
  state.phase = 'survey'; state.step = 0;
  render(); syncHash(false);
  $('#qTitle').focus();
  toast('已载入您的回答，修改后重新提交即可');
}

/* ---------- 模拟 / 重置 / 收藏 ---------- */
async function simulate() {
  if (state.simulating) return;
  state.simulating = true;
  const btn = $('#simBtn');
  btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  $('#simBtnText').textContent = '正在生成新答卷…';
  btn.querySelector('svg').outerHTML = '<svg class="spin" aria-hidden="true"><use href="#i-spin"/></svg>';
  await delay(700);
  try {
    if (window.__survey.failNextSim) { window.__survey.failNextSim = false; throw new Error('操作失败，请重试'); }
    if (!storageOK) throw new Error('本地存储不可用');
    state.dataset.push(randomDemoRecord());
    save('dataset', state.dataset);
    renderStats();
    toast('已添加 1 份新答卷，总数 +1');
  } catch (e) {
    toast('未能保存，请重试');
  } finally {
    state.simulating = false;
    btn.disabled = false; btn.setAttribute('aria-busy', 'false');
    $('#simBtnText').textContent = '添加一份随机答卷';
    btn.querySelector('svg').outerHTML = '<svg aria-hidden="true"><use href="#i-plus"/></svg>';
  }
}
let modalReturnFocus = null;
function openModal() {
  modalReturnFocus = document.activeElement;
  $('#modalMask').hidden = false;
  $('#modalCancel').focus();
}
function closeModal() {
  $('#modalMask').hidden = true;
  if (modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus();
}
function doReset() {
  state.dataset = buildBaseline();
  try { save('dataset', state.dataset); } catch (e) {}
  remove('draft'); remove('receipt'); remove('favorite');
  state.receipt = null; state.favorite = false; state.editing = false;
  state.answers = emptyAnswers(); state.step = 0; state.phase = 'survey';
  closeModal();
  render(); syncHash(false);
  toast('已恢复最初的 60 份答卷');
  announce('数据已重置');
}
function toggleFavorite() {
  state.favorite = !state.favorite;
  try { save('favorite', state.favorite); } catch (e) {}
  renderFav();
  toast(state.favorite ? '已收藏本问卷，可随时回来继续填写' : '已取消收藏');
}

/* ---------- 提示 ---------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- 事件 ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) {
    if (e.target === $('#modalMask')) closeModal();
    return;
  }
  const action = el.dataset.action;
  if (action === 'next') next();
  else if (action === 'prev') prev();
  else if (action === 'jump') { if (!state.submitting) goStep(parseInt(el.dataset.step, 10)); }
  else if (action === 'star') selectStar(parseInt(el.dataset.value, 10));
  else if (action === 'nps') selectNps(parseInt(el.dataset.value, 10));
  else if (action === 'goto-stats') goPhase('stats');
  else if (action === 'back-from-stats') goPhase(state.receipt ? 'success' : 'survey');
  else if (action === 'edit-mine') editMine();
  else if (action === 'simulate') simulate();
  else if (action === 'open-reset') openModal();
  else if (action === 'close-modal') closeModal();
  else if (action === 'confirm-reset') doReset();
  else if (action === 'favorite') toggleFavorite();
});
window.survey33=v=>{if(v!==undefined){state.answers.suggestion=v;scheduleDraft()}return state.answers};function selectStar(n) {
  state.answers.stars = n;
  document.querySelectorAll('#starGroup [role="radio"]').forEach(b => {
    const v = parseInt(b.dataset.value, 10);
    b.setAttribute('aria-checked', String(v === n));
    b.tabIndex = v === n ? 0 : -1;
  });
  $('#pickedLine').innerHTML = `已选：<strong>${n} 星 · ${STAR_LABELS[n]} <span aria-hidden="true">${MOODS[n]}</span></strong>`;
  pop(document.querySelector(`#starGroup [data-value="${n}"] .mood-face`), 0.6);
  $('#qError').hidden = true;
  renderStepList(); scheduleDraft();
}
function selectNps(n) {
  state.answers.nps = n;
  document.querySelectorAll('#npsGroup [role="radio"]').forEach(b => {
    const v = parseInt(b.dataset.value, 10);
    b.setAttribute('aria-checked', String(v === n));
    b.tabIndex = v === n ? 0 : -1;
  });
  $('#pickedLine').innerHTML = `已选：<strong>${n} 分</strong> · ${npsCaption(n)}`;
  pop(document.querySelector(`#npsGroup [data-value="${n}"]`), 0.8);
  $('#qError').hidden = true;
  renderStepList(); scheduleDraft();
}
document.addEventListener('change', e => {
  const q = QUESTIONS[state.step];
  if (e.target.matches('#optGrid input[type="checkbox"]')) {
    const id = e.target.value;
    let sel = state.answers[q.key];
    if (e.target.checked) {
      if (q.exclusive === id) sel = [id];
      else {
        sel = sel.filter(x => x !== q.exclusive);
        if (q.max && sel.length >= q.max) { e.target.checked = false; return; }
        sel.push(id);
      }
    } else sel = sel.filter(x => x !== id);
    state.answers[q.key] = sel;
    updateChecksUI(q);
    if (e.target.checked) pop(e.target.closest('.opt').querySelector('.opt-box'), 0.5);
    $('#qError').hidden = true;
    renderStepList(); scheduleDraft();
  } else if (e.target.id === 'suggestionInput') {
    state.answers.suggestion = e.target.value;
    $('#textCount').textContent = e.target.value.length;
    scheduleDraft();
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'suggestionInput') {
    state.answers.suggestion = e.target.value;
    $('#textCount').textContent = e.target.value.length;
    scheduleDraft();
  }
});
document.addEventListener('keydown', e => {
  if (!$('#modalMask').hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      const focusables = $('#resetModal').querySelectorAll('button');
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    return;
  }
  if (state.phase !== 'survey') return;
  const radio = e.target.closest && e.target.closest('[role="radio"]');
  if (radio && ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
    e.preventDefault();
    const group = radio.closest('[role="radiogroup"]');
    const btns = [...group.querySelectorAll('[role="radio"]')];
    const i = btns.indexOf(radio);
    let j = i;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % btns.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + btns.length) % btns.length;
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = btns.length - 1;
    btns[j].focus();
    btns[j].click();
    return;
  }
  if (e.target.id === 'suggestionInput') return;
  if (e.key === 'Enter') {
    if (e.target.closest && e.target.closest('.btn,.icon-btn,.link-btn,.step-btn')) return;
    e.preventDefault();
    next();
    return;
  }
  if (!e.metaKey && !e.ctrlKey && !e.altKey) {
    const q = QUESTIONS[state.step];
    if (q.kind === 'stars' && /^[1-5]$/.test(e.key)) { selectStar(parseInt(e.key, 10)); }
    if (q.kind === 'nps' && /^[0-9]$/.test(e.key)) { selectNps(parseInt(e.key, 10)); }
    if (q.kind === 'checks' && /^[a-hA-H]$/.test(e.key)) {
      const input = document.querySelectorAll('#optGrid input')[e.key.toUpperCase().charCodeAt(0) - 65];
      if (input && !input.disabled) input.click();
    }
  }
});

/* ---------- 启动 ---------- */
initData();
const draft = load('draft', null);
if (draft && draft.answers && draft.editing) {
  state.answers = Object.assign(emptyAnswers(), draft.answers);
  state.step = Math.max(0, Math.min(4, draft.step || 0));
  state.editing = true;
  setTimeout(() => toast('已恢复修改中的问卷'), 400);
} else if (state.receipt) {
  state.phase = 'success';
} else if (draft && draft.answers) {
  state.answers = Object.assign(emptyAnswers(), draft.answers);
  state.step = Math.max(0, Math.min(4, draft.step || 0));
  setTimeout(() => toast('已恢复上次填写进度'), 400);
}
if (location.hash.match(/^#\/(survey|success|stats)/)) { applyHash(); syncHash(true); }
else { render(); syncHash(true); }
if (!storageOK) setTimeout(() => toast('当前浏览器无法写入本地存储，数据仅在本次会话内保留'), 800);