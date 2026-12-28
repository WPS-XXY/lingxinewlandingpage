/* 栖屿空间 · 公司会议室与园区场地在线预约（本地演示，纯前端） */
'use strict';

/* ---------- 基础数据 ---------- */
const LS_KEY = 'qiyu-booking-v1';
const RESOURCES = [
  { id: 'qingsong', name: '青松厅', loc: 'A座 3F · A301', kind: '会议室', cap: 12, eq: ['视频会议', '双屏显示', '白板'], img: 'assets/room-qingsong.jpg', alt: '青松厅内景：浅橡木长桌、灰色座椅与墨绿吸音墙上的双屏' },
  { id: 'baihua', name: '白桦室', loc: 'B座 2F · B205', kind: '会议室', cap: 6, eq: ['白板', '无线投屏', '隔音'], img: 'assets/room-baihua.jpg', alt: '白桦室内景：圆形橡木桌与六把暖灰座椅，一侧为白板墙' },
  { id: 'hongshan', name: '红杉报告厅', loc: 'A座 1F · 报告厅', kind: '会议室', cap: 40, eq: ['舞台', '音响', '直播推流'], img: 'assets/room-hongshan.jpg', alt: '红杉报告厅内景：暖灰座椅面向木质舞台与墨绿背景墙' },
  { id: 'taiyuan', name: '苔原洽谈室', loc: 'C座 1F · C108', kind: '会议室', cap: 4, eq: ['软座', '书写玻璃', '自然光'], img: 'assets/room-taiyuan.jpg', alt: '苔原洽谈室内景：灰色沙发、木质矮桌与书写玻璃墙' },
  { id: 'lawn', name: '中央草坪', loc: '园区中轴 · 户外', kind: '园区场地', cap: 60, eq: ['户外电源', '夜间照明', '可搭帐篷'], img: 'assets/venue-lawn.jpg', alt: '中央草坪实景：矩形草坪与灰色步道，背景为灰白办公楼' },
  { id: 'rooftop', name: '屋顶露台', loc: 'A座 天台 · 户外', kind: '园区场地', cap: 20, eq: ['吧台', '绿植', '城市景观'], img: 'assets/venue-rooftop.jpg', alt: '屋顶露台实景：木质吧台与绿植花箱，远处为城市天际线' }
];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 08:00–20:00
const DAY_COUNT = 7;
const TOTAL_UNITS = RESOURCES.length * HOURS.length;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 工具 ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const pad2 = n => String(n).padStart(2, '0');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const delay = ms => new Promise(r => setTimeout(r, ms));
function fmtDate(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(base, n) { const d = new Date(base); d.setDate(d.getDate() + n); return d; }
const todayStr = () => fmtDate(new Date());
function dayWord(dateStr) {
  const t = todayStr();
  if (dateStr === t) return '今天';
  if (dateStr === fmtDate(addDays(new Date(), 1))) return '明天';
  if (dateStr === fmtDate(addDays(new Date(), 2))) return '后天';
  const d = parseDate(dateStr);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日';
}
function weekLabel(dateStr, offset) {
  if (offset === 0) return '今天';
  if (offset === 1) return '明天';
  return '周' + '日一二三四五六'[parseDate(dateStr).getDay()];
}
const slotLabel = h => pad2(h) + ':00–' + pad2(h + 1) + ':00';
function rangeLabel(slots) {
  if (!slots.length) return '';
  const s = [...slots].sort((a, b) => a - b);
  return pad2(s[0]) + ':00–' + pad2(s[s.length - 1] + 1) + ':00';
}
function relTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60e3) return '刚刚';
  if (diff < 3600e3) return Math.floor(diff / 60e3) + ' 分钟前';
  if (diff < 86400e3) return Math.floor(diff / 3600e3) + ' 小时前';
  const d = new Date(ts);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日';
}
function maskName(name) {
  const n = String(name || '');
  if (n.length <= 1) return n + '*';
  if (n.length === 2) return n[0] + '*';
  return n[0] + '*'.repeat(n.length - 2) + n[n.length - 1];
}
const resource = id => RESOURCES.find(r => r.id === id);
const nowHour = () => new Date().getHours();
function isPast(dateStr, h) {
  const t = todayStr();
  return dateStr < t || (dateStr === t && h <= nowHour());
}
function makeCode(dateStr, seq) { return 'QY-' + dateStr.replace(/-/g, '') + '-' + String(1000 + seq).slice(-4); }

/* ---------- 状态 ---------- */
let state = { bookings: [], favorites: [], draft: null, seedDay: null };
let sel = { roomId: RESOURCES[0].id, date: todayStr(), slots: [] };
let submitting = false, picking = false, storageWarned = false;
let draftTimer = null, formInView = true;
let firstPaint = true;
const popKeys = new Set();
const tweens = new Map();

/* 重建列表时把键盘焦点归还到对应新节点 */
function rebuild(el, html, keyAttr) {
  const act = document.activeElement;
  let key = null;
  if (act && el.contains(act)) { const k = act.closest('[' + keyAttr + ']'); if (k) key = k.getAttribute(keyAttr); }
  el.innerHTML = html;
  if (key !== null) { const n = el.querySelector('[' + keyAttr + '="' + key + '"]'); if (n && !n.disabled) n.focus({ preventScroll: true }); }
}
/* 数字滚动（240ms，reduced-motion 直接落定） */
function tweenNum(el, to, suffix) {
  const from = parseFloat(el.dataset.v || '0') || 0;
  el.dataset.v = to;
  if (REDUCED || from === to) { el.textContent = to + suffix; return; }
  cancelAnimationFrame(tweens.get(el));
  const t0 = performance.now();
  const step = t => {
    const p = Math.min(1, (t - t0) / 240);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * e) + suffix;
    if (p < 1) tweens.set(el, requestAnimationFrame(step));
  };
  tweens.set(el, requestAnimationFrame(step));
}

const isRoomPreview=window.frameElement?.dataset.motionCover==='1';
function save() {
  if(isRoomPreview)return;
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
  catch (e) {
    if (!storageWarned) { storageWarned = true; showToast('浏览器存储不可用，数据仅在本次会话内有效。', { type: 'warn', duration: 6000 }); }
  }
}

/* ---------- 示例数据（以当天为基准，共 12 条） ---------- */
function makeSeeds() {
  const today = new Date();
  const t = todayStr();
  const occ = new Set();
  const out = [];
  let seq = 1;
  const baseTs = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 5).getTime();
  const yestTs = baseTs - 86400e3 + 3600e3;

  function tryPlace(r, off, h, d) {
    const date = fmtDate(addDays(today, off));
    for (let k = h; k < h + d; k++) {
      if (k > 19 || occ.has(r + '|' + date + '|' + k)) return null;
    }
    for (let k = h; k < h + d; k++) occ.add(r + '|' + date + '|' + k);
    return { date, slots: Array.from({ length: d }, (_, i) => h + i) };
  }
  function place(item, off, isTodayItem, idx) {
    let spot = null;
    if (isTodayItem) {
      // 今天：优先原时刻；已过则顺延到未来空闲时刻；再不行移到后续日期
      if (item.h > nowHour()) spot = tryPlace(item.r, 0, item.h, item.d);
      if (!spot) {
        for (let h = Math.max(item.h, nowHour() + 1); h + item.d <= 20; h++) { spot = tryPlace(item.r, 0, h, item.d); if (spot) break; }
      }
      if (!spot) { for (let o = 1; o <= 6 && !spot; o++) spot = tryPlace(item.r, o, item.h, item.d); }
    } else {
      spot = tryPlace(item.r, off, item.h, item.d);
      if (!spot) { for (let o = off + 1; o <= 6 && !spot; o++) spot = tryPlace(item.r, o, item.h, item.d); }
    }
    if (!spot) return;
    out.push({
      id: 'seed-' + seq, code: makeCode(spot.date, seq), resourceId: item.r,
      date: spot.date, slots: spot.slots, title: item.title, name: item.name,
      dept: item.dept, people: item.people, phone: '',
      createdAt: isTodayItem ? baseTs + idx * 9 * 60e3 : yestTs + idx * 17 * 60e3,
      status: 'active', mine: false
    });
    seq++;
  }
  const todayItems = [
    { r: 'qingsong', h: 10, d: 1, title: '产品需求评审', name: '陈嘉怡', dept: '产品部', people: 10 },
    { r: 'hongshan', h: 14, d: 2, title: '新人入职培训', name: '吴倩', dept: '人事行政部', people: 32 },
    { r: 'rooftop', h: 16, d: 1, title: '设计灵感分享会', name: '李慕青', dept: '设计部', people: 12 }
  ];
  const futureItems = [
    { off: 1, r: 'baihua', h: 9, d: 1, title: '冲刺排期会', name: '林一舟', dept: '研发部', people: 6 },
    { off: 1, r: 'qingsong', h: 15, d: 1, title: '客户方案演示', name: '王思远', dept: '市场部', people: 8 },
    { off: 2, r: 'lawn', h: 15, d: 2, title: '部门团建筹备', name: '赵晗', dept: '市场部', people: 40 },
    { off: 2, r: 'taiyuan', h: 10, d: 1, title: '供应商洽谈', name: '郑晓峰', dept: '采购部', people: 4 },
    { off: 3, r: 'hongshan', h: 9, d: 2, title: '季度经营复盘', name: '何静姝', dept: '财务部', people: 36 },
    { off: 3, r: 'baihua', h: 14, d: 1, title: '技术方案讨论', name: '孙博文', dept: '研发部', people: 5 },
    { off: 4, r: 'qingsong', h: 11, d: 1, title: '项目启动会', name: '周子墨', dept: '产品部', people: 9 },
    { off: 5, r: 'rooftop', h: 16, d: 1, title: '露台读书会', name: '高睿', dept: '人事行政部', people: 10 },
    { off: 6, r: 'lawn', h: 10, d: 2, title: '园区市集筹备', name: '杜若飞', dept: '人事行政部', people: 25 }
  ];
  todayItems.forEach((it, i) => place(it, 0, true, i));
  futureItems.forEach((it, i) => place(it, it.off, false, i + 3));
  return out;
}

function loadState() {
  try {
    const raw = isRoomPreview ? null : localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.bookings)) state = Object.assign({ bookings: [], favorites: [], draft: null, seedDay: null }, s);
    }
  } catch (e) { /* 损坏数据按全新处理 */ }
  if (!Array.isArray(state.favorites)) state.favorites = [];
  if (state.seedDay !== todayStr()) {
    state.bookings = state.bookings.filter(b => b && b.mine);
    state.bookings = state.bookings.concat(makeSeeds());
    state.seedDay = todayStr();
    save();
  }
}

/* ---------- 派生数据 ---------- */
const activeOn = date => state.bookings.filter(b => b.status === 'active' && b.date === date);
function occupiedMap(date) {
  const m = new Map();
  activeOn(date).forEach(b => b.slots.forEach(h => m.set(b.resourceId + '|' + h, b)));
  return m;
}
window.room33=(n,len,eq)=>{for(let i=0;i<DAY_COUNT;i++){let d=fmtDate(addDays(new Date(),i));for(let h of HOURS){for(let r of RESOURCES.filter(x=>x.cap>=n&&(!eq||x.eq.includes(eq))).sort((a,b)=>a.cap-b.cap)){let hours=Array.from({length:len},(_,j)=>h+j),free=freeSlots(r.id,d);if(hours.every(t=>free.includes(t)))return {text:r.name+' · '+d.slice(5)+'　'+h+':00 – '+(h+len)+':00',pick(){sel.slots=[];setRoom(r.id);setDate(d);hours.forEach(toggleSlot)}}}}}};function freeSlots(rid, date) {
  const occ = occupiedMap(date);
  return HOURS.filter(h => !occ.has(rid + '|' + h) && !isPast(date, h));
}
function computeStats(date) {
  const act = activeOn(date);
  const occupied = act.reduce((n, b) => n + b.slots.length, 0);
  const free = RESOURCES.reduce((n, r) => n + freeSlots(r.id, date).length, 0);
  const rooms = RESOURCES.filter(r => freeSlots(r.id, date).length > 0).length;
  return { count: act.length, occupied, free, rooms, util: Math.round(occupied / TOTAL_UNITS * 100) };
}

/* ---------- 渲染 ---------- */
function renderRooms() {
  const list = $('#room-list');
  const favs = state.favorites;
  const sorted = [...RESOURCES].sort((a, b) => (favs.includes(b.id) ? 1 : 0) - (favs.includes(a.id) ? 1 : 0));
  rebuild(list, sorted.map((r, i) => {
    const selected = r.id === sel.roomId;
    const fav = favs.includes(r.id);
    return `<li data-cap="${r.cap}" class="room${selected ? ' is-selected' : ''}">
      <button type="button" class="room-pick" data-room="${r.id}" aria-pressed="${selected}">
        <img src="${r.img}" alt="${esc(r.alt)}" width="96" height="64" loading="${i < 3 ? 'eager' : 'lazy'}">
        <span class="room-info">
          <span class="room-name">${esc(r.name)}<span class="room-kind">${r.kind}</span></span>
          <span class="room-loc">${esc(r.loc)}</span>
          <span class="room-tags"><span class="tag tag-cap num">${r.cap}\u00A0人</span>${r.eq.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>
        </span>
      </button>
      <button type="button" class="fav${fav ? ' is-fav' : ''}" data-fav="${r.id}" aria-pressed="${fav}" aria-label="${fav ? '取消收藏' : '收藏'}${esc(r.name)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
      </button>
    </li>`;
  }).join(''), 'data-room');
}

function renderDates() {
  const strip = $('#date-strip');
  const today = new Date();
  rebuild(strip, Array.from({ length: DAY_COUNT }, (_, i) => {
    const d = addDays(today, i);
    const ds = fmtDate(d);
    const selected = ds === sel.date;
    return `<button type="button" class="date-chip${selected ? ' is-selected' : ''}" data-date="${ds}" aria-pressed="${selected}" aria-label="${weekLabel(ds, i)} ${(d.getMonth() + 1)}月${d.getDate()}日">
      <span class="dow">${weekLabel(ds, i)}</span>
      <span class="dnum num">${d.getMonth() + 1}/${d.getDate()}</span>
    </button>`;
  }).join(''), 'data-date');
}

function renderGrid() {
  const grid = $('#slot-grid');
  const occ = occupiedMap(sel.date);
  const r = resource(sel.roomId);
  rebuild(grid, HOURS.map(h => {
    const booked = occ.has(sel.roomId + '|' + h);
    const past = !booked && isPast(sel.date, h);
    const selected = sel.slots.includes(h);
    const cls = booked ? 'booked' : past ? 'past' : selected ? 'selected' : 'free';
    const stateText = booked ? '已约' : past ? '已结束' : selected ? '已选' : '可预约';
    const disabled = booked || past;
    return `<button type="button" class="slot ${cls}" data-h="${h}" ${disabled ? 'disabled' : ''} aria-pressed="${selected}" aria-label="${esc(r.name)} ${dayWord(sel.date)} ${slotLabel(h)} ${stateText}">
      <span class="slot-time">${slotLabel(h)}</span>
      <span class="slot-state">${selected ? '<svg class="tick" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5l2.5 2.5 4.5-5"/></svg>' : ''}${stateText}</span>
    </button>`;
  }).join(''), 'data-h');
  if (firstPaint && !REDUCED) {
    const cols = window.innerWidth < 880 ? 3 : 4;
    $$('.slot', grid).forEach((s, i) => { s.classList.add('enter'); s.style.animationDelay = (Math.floor(i / cols) * 70 + (i % cols) * 20) + 'ms'; });
    firstPaint = false;
  }
  if (popKeys.size) { $$('.slot', grid).forEach(s => { if (popKeys.has(Number(s.dataset.h))) s.classList.add('pop'); }); popKeys.clear(); }
  $('#room-strip-img').src = r.img; if(document.querySelector('.hero-img').dataset.changed) document.querySelector('.hero-img').src=r.img; document.querySelector('.hero-img').dataset.changed='1';
  $('#room-strip-cap').innerHTML = `<strong>${esc(r.name)}</strong><span class="rs-loc">${esc(r.loc)}</span><span class="rs-tags"><span class="tag tag-cap num">${r.cap}\u00A0人</span>${r.eq.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>`;
  const hint = $('#hint-people');
  hint.textContent = `上限 ${r.cap} 人`;
  $('#f-people').max = r.cap;
}

function formValues() {
  return {
    title: $('#f-title').value.trim(),
    name: $('#f-name').value.trim(),
    dept: $('#f-dept').value,
    people: $('#f-people').value.trim(),
    phone: $('#f-phone').value.trim()
  };
}
function validate(v) {
  const errs = {};
  const cap = resource(sel.roomId).cap;
  if (v.title.length < 2) errs.title = '请填写预约主题（至少 2 个字）';
  if (v.name.length < 2) errs.name = '请填写预约人姓名（至少 2 个字）';
  if (!v.dept) errs.dept = '请选择部门';
  const n = Number(v.people);
  if (!v.people || !Number.isInteger(n) || n < 1 || n > cap) errs.people = `人数需为 1–${cap} 之间的整数`;
  if (v.phone && !/^1[3-9]\d{9}$/.test(v.phone) && !/^0\d{2,3}-?\d{7,8}$/.test(v.phone)) errs.phone = '电话格式不正确（11 位手机号或区号-座机）';
  return errs;
}
function renderSummary() {
  const r = resource(sel.roomId);
  const rv = $('#sum-room-v');
  rv.textContent = r.name;
  rv.classList.remove('empty');
  const tv = $('#sum-time-v');
  if (sel.slots.length) {
    tv.textContent = `${dayWord(sel.date)} ${rangeLabel(sel.slots)}`;
    tv.classList.remove('empty');
  } else {
    tv.textContent = `${dayWord(sel.date)} · 未选时段`;
    tv.classList.add('empty');
  }
  const v = formValues();
  const infoDone = Object.keys(validate(v)).length === 0;
  const steps = [
    { label: '空间', done: true, goto: 'rail' },
    { label: '时段', done: sel.slots.length > 0, goto: 'grid' },
    { label: '信息', done: infoDone, goto: 'form' }
  ];
  const current = steps.findIndex(s => !s.done);
  $('#steps').innerHTML = steps.map((s, i) =>
    `<button type="button" class="step${s.done ? ' done' : ''}${i === current ? ' current' : ''}" data-goto="${s.goto}" aria-label="第${i + 1}步 ${s.label}${s.done ? ' 已完成' : ''}">
      <span class="dot" aria-hidden="true"></span>${i + 1} ${s.label}
    </button>`).join('');
}

function renderStats() {
  const s = computeStats(sel.date);
  tweenNum($('#stat-rooms'), s.rooms, '');
  tweenNum($('#stat-count'), s.count, '');
  tweenNum($('#stat-util'), s.util, '%');
  $('#stat-util-bar').style.transform = 'scaleX(' + (s.util / 100) + ')';
  tweenNum($('#stat-occupied'), s.occupied, '');
  tweenNum($('#stat-free'), s.free, '');
}

function renderChart() {
  const act = activeOn(sel.date);
  $('#chart-date').textContent = `按${dayWord(sel.date)}统计 · 共 ${act.length} 条`;
  const counts = RESOURCES.map(r => ({ r, n: act.filter(b => b.resourceId === r.id).length }));
  const max = Math.max(1, ...counts.map(c => c.n));
  if (act.length === 0) {
    $('#chart').innerHTML = '<p class="chart-empty">所选日期暂无预约，提交第一条后会在这里出现。</p>';
    return;
  }
  $('#chart').innerHTML = counts.map(c => {
    const units = act.filter(b => b.resourceId === c.r.id).reduce((n, b) => n + b.slots.length, 0);
    return `<div class="chart-row${c.r.id === sel.roomId ? ' is-selected' : ''}">
      <span class="chart-name">${esc(c.r.name)}</span>
      <span class="chart-track"><span class="chart-bar" style="transform:scaleX(${(c.n / max).toFixed(3)})"></span></span>
      <span class="chart-val num">${c.n}\u00A0条 · ${units}\u00A0时段</span>
    </div>`;
  }).join('');
}

function renderFeed() {
  const act = state.bookings.filter(b => b.status === 'active').sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const feed = $('#feed');
  if (!act.length) { feed.innerHTML = '<li class="feed-empty">暂无预约动态。</li>'; return; }
  feed.innerHTML = act.map(b => {
    const r = resource(b.resourceId);
    const who = b.mine ? '我' : esc(maskName(b.name));
    return `<li>
      <p class="feed-main">${who} 预约了 ${esc(r.name)}${b.mine ? '<span class="feed-tag">我的</span>' : ''}</p>
      <p class="feed-sub num">${dayWord(b.date)} ${rangeLabel(b.slots)} · ${relTime(b.createdAt)}</p>
    </li>`;
  }).join('');
}

function bookingEndPast(b) {
  const last = Math.max(...b.slots);
  return isPast(b.date, last);
}
function renderMine() {
  const mine = state.bookings.filter(b => b.mine).sort((a, b) => b.createdAt - a.createdAt);
  const activeN = mine.filter(b => b.status === 'active').length;
  $('#mine-count').textContent = activeN ? `(${activeN})` : '';
  $('#mine-count-2').textContent = mine.length ? `共 ${mine.length} 条` : '';
  const body = $('#mine-body');
  const wrap = $('#mine-wrap');
  const empty = $('#mine-empty');
  if (!mine.length) {
    wrap.hidden = true; empty.hidden = false; $('#table-hint').hidden = true;
    body.innerHTML = '';
    return;
  }
  wrap.hidden = false; empty.hidden = true;
  body.innerHTML = mine.map(b => {
    const r = resource(b.resourceId);
    const cancelled = b.status === 'cancelled';
    const past = !cancelled && bookingEndPast(b);
    const statusCls = cancelled ? 'status-cancelled' : past ? 'status-past' : 'status-active';
    const statusText = cancelled ? '已取消' : past ? '已结束' : '已预约';
    const canCancel = !cancelled && !past;
    return `<tr>
      <td class="code num">${esc(b.code)}</td>
      <td>${esc(r.name)}</td>
      <td class="t-time num">${dayWord(b.date)}</td>
      <td class="t-time num">${rangeLabel(b.slots)}</td>
      <td class="t-title" title="${esc(b.title)}">${esc(b.title)}</td>
      <td class="num">${b.people}\u00A0人</td>
      <td><span class="status ${statusCls}">${statusText}</span></td>
      <td><span class="row-actions">
        <button type="button" class="act" data-voucher="${b.id}">凭证</button>
        ${canCancel ? `<button type="button" class="act act-danger" data-cancel="${b.id}">取消</button>` : ''}
      </span></td>
    </tr>`;
  }).join('');
  requestAnimationFrame(() => { $('#table-hint').hidden = wrap.scrollWidth <= wrap.clientWidth + 2; });
}

function renderDraftBanner() {
  const d = state.draft;
  const has = d && ((d.slots && d.slots.length) || (d.fields && (d.fields.title || d.fields.name)));
  $('#draft-banner').hidden = !has;
}

function syncHash() {
  const h = '#room=' + sel.roomId + '&date=' + sel.date;
  if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { /* file:// 下忽略 */ } }
}

function updateMobileBar() {
  const bar = $('#mobile-bar');
  const show = window.innerWidth < 880 && sel.slots.length > 0 && !formInView && $('#modal-root').hidden;
  bar.hidden = !show;
  if (show) {
    const r = resource(sel.roomId);
    $('#mobile-bar-text').textContent = `已选 ${r.name} · ${dayWord(sel.date)} ${rangeLabel(sel.slots)}`;
  }
}

function renderAll() {
  renderRooms(); renderDates(); renderGrid(); renderSummary();
  renderStats(); renderChart(); renderFeed(); renderMine();
  renderDraftBanner(); syncHash(); updateMobileBar();
}

/* ---------- 选择逻辑 ---------- */
function setRoom(id) {
  if (sel.roomId === id) return;
  sel.roomId = id; sel.slots = [];
  hideConflict(); renderAll(); scheduleDraft();
}
function setDate(ds) {
  if (sel.date === ds) return;
  sel.date = ds; sel.slots = [];
  hideConflict(); renderAll(); scheduleDraft();
}
function toggleSlot(h) {
  const occ = occupiedMap(sel.date);
  if (occ.has(sel.roomId + '|' + h) || isPast(sel.date, h)) return;
  const s = [...sel.slots].sort((a, b) => a - b);
  if (s.includes(h)) {
    if (h === s[0] || h === s[s.length - 1]) sel.slots = s.filter(x => x !== h);
    else sel.slots = [h];
  } else if (!s.length) {
    sel.slots = [h];
  } else if (h === s[0] - 1 || h === s[s.length - 1] + 1) {
    sel.slots = [...s, h];
  } else {
    sel.slots = [h];
    showToast('仅支持连续时段，已从该时段重新开始选择。');
  }
  popKeys.add(h);
  hideConflict();
  renderGrid(); renderSummary(); renderStats(); renderChart(); updateMobileBar(); scheduleDraft();
}
function showConflict(msg) { const el = $('#conflict-msg'); el.textContent = msg; el.hidden = false; }
function hideConflict() { $('#conflict-msg').hidden = true; }

/* ---------- 草稿 ---------- */
function scheduleDraft() {
  if(isRoomPreview)return;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    const v = formValues();
    if (!sel.slots.length && !v.title && !v.name) { state.draft = null; }
    else state.draft = { roomId: sel.roomId, date: sel.date, slots: [...sel.slots], fields: v, ts: Date.now() };
    save();
  }, 350);
}
function fillForm(v) {
  $('#f-title').value = v.title || '';
  $('#f-name').value = v.name || '';
  $('#f-dept').value = v.dept || '';
  $('#f-people').value = v.people || '';
  $('#f-phone').value = v.phone || '';
}
function restoreDraft() {
  const d = state.draft;
  if (!d) return;
  const dates = Array.from({ length: DAY_COUNT }, (_, i) => fmtDate(addDays(new Date(), i)));
  sel.roomId = resource(d.roomId) ? d.roomId : RESOURCES[0].id;
  sel.date = dates.includes(d.date) ? d.date : todayStr();
  const occ = occupiedMap(sel.date);
  const valid = (d.slots || []).filter(h => HOURS.includes(h) && !occ.has(sel.roomId + '|' + h) && !isPast(sel.date, h));
  const dropped = (d.slots || []).length - valid.length;
  sel.slots = valid;
  fillForm(d.fields || {});
  state.draft = null; save();
  renderAll();
  if (dropped > 0) showToast(`草稿中有 ${dropped} 个时段已被预约或已过期，已为你移除。`, { type: 'warn' });
  else showToast('已恢复草稿，可继续填写提交。');
  scrollToEl($('#booking-form-panel'));
}
function discardDraft() {
  state.draft = null; save();
  $('#draft-banner').hidden = true;
  showToast('已丢弃草稿。');
}

/* ---------- 提交流程 ---------- */
function setSubmitting(on) {
  submitting = on;
  const btn = $('#btn-submit');
  btn.disabled = on;
  $('#form-fields').disabled = on;
  btn.innerHTML = on
    ? '<svg class="spin" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="42" stroke-dashoffset="14" stroke-linecap="round"/></svg>提交中…'
    : '确认预约';
}
function showFieldErrors(errs) {
  ['title', 'name', 'dept', 'people', 'phone'].forEach(k => {
    const input = $('#f-' + k), err = $('#err-' + k);
    if (errs[k]) { input.classList.add('invalid'); input.setAttribute('aria-invalid', 'true'); err.textContent = errs[k]; err.hidden = false; }
    else { input.classList.remove('invalid'); input.removeAttribute('aria-invalid'); err.hidden = true; }
  });
  const first = ['title', 'name', 'dept', 'people', 'phone'].find(k => errs[k]);
  if (first) $('#f-' + first).focus();
}
async function submitBooking() {
  if (submitting) return;
  $('#submit-err').hidden = true;
  if (!sel.slots.length) {
    showConflict('请先在时段栅格中选择至少一个时段，再提交预约。');
    scrollToEl($('#slot-grid'));
    const firstFree = $('#slot-grid .slot.free');
    if (firstFree) firstFree.focus({ preventScroll: true });
    return;
  }
  const v = formValues();
  const errs = validate(v);
  if (Object.keys(errs).length) { showFieldErrors(errs); return; }
  showFieldErrors({});
  // 提交前冲突复核（含草稿恢复、跨标签页等情况）
  const occ = occupiedMap(sel.date);
  const bad = sel.slots.filter(h => occ.has(sel.roomId + '|' + h) || isPast(sel.date, h));
  if (bad.length) {
    showConflict(`所选时段 ${bad.map(slotLabel).join('、')} 已被预约或已过期，请重新选择后再提交。`);
    sel.slots = sel.slots.filter(h => !bad.includes(h));
    renderGrid(); renderSummary(); updateMobileBar();
    scrollToEl($('#slot-grid'));
    return;
  }
  setSubmitting(true);
  await delay(650);
  const fail = window.__qiyu.failNextSubmit;
  window.__qiyu.failNextSubmit = false;
  if (fail) {
    setSubmitting(false);
    $('#submit-err-text').textContent = '提交未完成：网络波动，填写内容已保留，请重试。';
    $('#submit-err').hidden = false;
    $('#btn-retry').focus();
    return;
  }
  const b = {
    id: 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    code: makeCode(sel.date, Math.floor(Math.random() * 9000) + 100),
    resourceId: sel.roomId, date: sel.date, slots: [...sel.slots].sort((a, b) => a - b),
    title: v.title, name: v.name, dept: v.dept, people: Number(v.people), phone: v.phone,
    createdAt: Date.now(), status: 'active', mine: true
  };
  state.bookings.push(b);
  state.draft = null;
  save();
  sel.slots = [];
  $('#f-title').value = ''; $('#f-people').value = '';
  setSubmitting(false);
  renderAll();
  openVoucher(b, 'success');
  showToast('预约成功，所选时段已锁定。');
}

/* ---------- 随机选择 ---------- */
async function pickRandom() {
  if (picking) return;
  picking = true;
  const btn = $('#btn-pick');
  btn.disabled = true;
  $('#btn-pick-text').textContent = '挑选中…';
  await delay(500);
  const fail = window.__qiyu.failNextPick;
  window.__qiyu.failNextPick = false;
  picking = false;
  btn.disabled = false;
  $('#btn-pick-text').textContent = '帮我选空闲时段';
  if (fail) {
    showToast('挑选失败：网络波动，请重试。', { type: 'warn', action: '重试', onAction: pickRandom, duration: 6000 });
    return;
  }
  const options = [];
  RESOURCES.forEach(r => freeSlots(r.id, sel.date).forEach(h => options.push({ rid: r.id, h })));
  if (!options.length) {
    showToast('所选日期已无空闲时段，试试切换其他日期。', { type: 'warn' });
    return;
  }
  const pick = options[Math.floor(Math.random() * options.length)];
  sel.roomId = pick.rid; sel.slots = [pick.h];
  popKeys.add(pick.h);
  hideConflict(); renderAll(); scheduleDraft();
  scrollToEl($('#slot-grid'));
  const r = resource(pick.rid);
  showToast(`已选中 ${r.name} · ${dayWord(sel.date)} ${slotLabel(pick.h)}，填写信息即可提交。`);
}

/* ---------- 取消 / 撤销 / 重置 ---------- */
function cancelBooking(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b || b.status !== 'active') return;
  const r = resource(b.resourceId);
  openConfirm({
    title: '取消这条预约？',
    body: `${r.name} · ${dayWord(b.date)} ${rangeLabel(b.slots)}（${b.code}）。取消后时段立即释放，短时间内可撤销。`,
    confirmText: '取消预约', danger: true,
    onConfirm() {
      b.status = 'cancelled'; save(); renderAll();
      showToast('已取消预约，时段已释放。', {
        action: '撤销', duration: 6000,
        onAction() {
          const occ = occupiedMap(b.date);
          const clash = b.slots.some(h => occ.has(b.resourceId + '|' + h));
          if (clash) { showToast('该时段已被新的预约占用，无法撤销。', { type: 'warn' }); return; }
          b.status = 'active'; save(); renderAll();
          showToast('已恢复预约，时段重新锁定。');
        }
      });
    }
  });
}
function resetDemo() {
  openConfirm({
    title: '重置数据？',
    body: '将清除你新增的预约、收藏与草稿，恢复初始排期。此操作不可撤销。',
    confirmText: '重置', danger: true,
    onConfirm() {
      try { localStorage.removeItem(LS_KEY); } catch (e) { }
      state = { bookings: [], favorites: [], draft: null, seedDay: null };
      loadState();
      sel = { roomId: RESOURCES[0].id, date: todayStr(), slots: [] };
      if (RESOURCES.every(r => freeSlots(r.id, sel.date).length === 0)) sel.date = fmtDate(addDays(new Date(), 1));
      fillForm({});
      hideConflict(); renderAll();
      showToast('已恢复初始数据。');
    }
  });
}

/* ---------- 弹窗 ---------- */
let lastFocus = null;
function openModal(html) {
  lastFocus = document.activeElement;
  const root = $('#modal-root');
  $('#modal-content').innerHTML = html;
  root.hidden = false;
  document.body.style.overflow = 'hidden';
  updateMobileBar();
  const f = $$('.modal button, .modal [href], .modal input, .modal select', root);
  (f[0] || $('.modal', root)).focus();
}
function closeModal() {
  const root = $('#modal-root');
  root.hidden = true;
  $('#modal-content').innerHTML = '';
  document.body.style.overflow = '';
  updateMobileBar();
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}
function openConfirm(opt) {
  openModal(`
    <h3 id="modal-title"><span class="modal-icon warn" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 8v5M12 16.6v.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M10.3 3.9L2.8 17a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
    </span>${esc(opt.title)}</h3>
    <p class="modal-body">${esc(opt.body)}</p>
    <div class="modal-actions">
      <button type="button" class="btn btn-outline" data-modal-close>再想想</button>
      <button type="button" class="btn ${opt.danger ? 'btn-danger' : 'btn-primary'}" id="modal-confirm">${esc(opt.confirmText)}</button>
    </div>`);
  $('#modal-confirm').addEventListener('click', () => { closeModal(); opt.onConfirm(); });
}
function openVoucher(b, mode) {
  const r = resource(b.resourceId);
  const rows = [
    ['空间', `${r.name} · ${r.loc}`],
    ['日期', `${b.date}（${dayWord(b.date)}）`],
    ['时段', rangeLabel(b.slots)],
    ['主题', b.title],
    ['预约人', `${b.name} · ${b.dept}`],
    ['人数', `${b.people}\u00A0人`]
  ];
  if (b.phone) rows.push(['联系电话', b.phone]);
  openModal(`
    <h3 id="modal-title"><span class="modal-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>${mode === 'success' ? '预约成功' : '预约凭证'}</h3>
    <div class="voucher-code${mode === 'success' ? ' shine' : ''}"><p class="vc-label">凭证号</p><p class="vc-code num">${esc(b.code)}</p></div>
    <dl class="voucher-rows">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <p class="modal-note">到前台出示凭证号即可核对签到。</p>
    <div class="modal-actions">
      <button type="button" class="btn btn-outline" data-rebook="${b.id}">再订一场</button>
      <button type="button" class="btn btn-primary" data-goto-mine>查看我的预约</button>
    </div>`);
}

/* ---------- Toast ---------- */
function showToast(msg, opt) {
  opt = opt || {};
  const root = $('#toast-root');
  while (root.children.length >= 3) root.removeChild(root.firstChild);
  const t = document.createElement('div');
  t.className = 'toast' + (opt.type === 'warn' ? ' warn' : '');
  const span = document.createElement('span');
  span.className = 'toast-text';
  span.textContent = msg;
  t.appendChild(span);
  let timer;
  if (opt.action) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'toast-act'; btn.textContent = opt.action;
    btn.addEventListener('click', () => { clearTimeout(timer); t.remove(); opt.onAction && opt.onAction(); });
    t.appendChild(btn);
  }
  root.appendChild(t);
  timer = setTimeout(() => {
    t.classList.add('leaving');
    setTimeout(() => t.remove(), REDUCED ? 0 : 220);
  }, opt.duration || 4200);
}

/* ---------- 滚动与导航 ---------- */
function scrollToEl(el) {
  if (!el) return;
  el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
}
function gotoArea(name) {
  if (name === 'rail') { scrollToEl($('.rail')); const b = $('#room-list .room.is-selected .room-pick'); if (b) b.focus({ preventScroll: true }); }
  else if (name === 'grid') { scrollToEl($('.schedule')); const b = $('#slot-grid .slot.selected') || $('#slot-grid .slot.free'); if (b) b.focus({ preventScroll: true }); }
  else if (name === 'form') { scrollToEl($('#booking-form-panel')); $('#f-title').focus({ preventScroll: true }); }
}

/* ---------- 事件绑定 ---------- */
function bindEvents() {
  $('#room-list').addEventListener('click', e => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const id = fav.dataset.fav;
      const i = state.favorites.indexOf(id);
      if (i >= 0) { state.favorites.splice(i, 1); showToast(`已取消收藏 ${resource(id).name}。`); }
      else { state.favorites.push(id); showToast(`已收藏 ${resource(id).name}，会排在空间列表前面。`); }
      save(); renderRooms();
      const again = $(`[data-fav="${id}"]`); if (again) again.focus({ preventScroll: true });
      return;
    }
    const pick = e.target.closest('[data-room]');
    if (pick) setRoom(pick.dataset.room);
  });
  $('#date-strip').addEventListener('click', e => {
    const chip = e.target.closest('[data-date]');
    if (chip) setDate(chip.dataset.date);
  });
  $('#slot-grid').addEventListener('click', e => {
    const slot = e.target.closest('.slot');
    if (slot && !slot.disabled) toggleSlot(Number(slot.dataset.h));
  });
  $('#slot-grid').addEventListener('keydown', e => {
    const slot = e.target.closest('.slot');
    if (!slot) return;
    const cols = window.innerWidth < 880 ? 3 : 4;
    const map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };
    if (!(e.key in map)) return;
    e.preventDefault();
    const slots = $$('#slot-grid .slot');
    let i = slots.indexOf(slot) + map[e.key];
    while (i >= 0 && i < slots.length) {
      if (!slots[i].disabled) { slots[i].focus(); break; }
      i += map[e.key] > 0 ? 1 : -1;
    }
  });
  $('#booking-form').addEventListener('submit', e => { e.preventDefault(); submitBooking(); });
  $('#btn-retry').addEventListener('click', () => { $('#submit-err').hidden = true; submitBooking(); });
  $('#booking-form').addEventListener('input', e => {
    const input = e.target;
    if (input.classList.contains('invalid')) {
      input.classList.remove('invalid'); input.removeAttribute('aria-invalid');
      const err = $('#err-' + input.name); if (err) err.hidden = true;
    }
    renderSummary(); scheduleDraft();
  });
  $('#btn-pick').addEventListener('click', pickRandom);
  $('#btn-reset').addEventListener('click', resetDemo);
  $('#btn-reset-2').addEventListener('click', resetDemo);
  $('#btn-draft-restore').addEventListener('click', restoreDraft);
  $('#btn-draft-discard').addEventListener('click', discardDraft);
  $('#mine-body').addEventListener('click', e => {
    const v = e.target.closest('[data-voucher]');
    if (v) { const b = state.bookings.find(x => x.id === v.dataset.voucher); if (b) openVoucher(b, 'view'); return; }
    const c = e.target.closest('[data-cancel]');
    if (c) cancelBooking(c.dataset.cancel);
  });
  document.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      e.preventDefault();
      const target = $(nav.getAttribute('href'));
      scrollToEl(target);
      return;
    }
    const go = e.target.closest('[data-goto]');
    if (go) { gotoArea(go.dataset.goto); return; }
  });
  $('#mobile-bar-btn').addEventListener('click', () => gotoArea('form'));
  // 弹窗
  const root = $('#modal-root');
  root.addEventListener('click', e => {
    if (e.target.closest('[data-close]') || e.target.closest('[data-modal-close]')) { closeModal(); return; }
    const mine = e.target.closest('[data-goto-mine]');
    if (mine) { closeModal(); scrollToEl($('#mine')); return; }
    const rebook = e.target.closest('[data-rebook]');
    if (rebook) {
      const b = state.bookings.find(x => x.id === rebook.dataset.rebook);
      if (b) {
        const dates = Array.from({ length: DAY_COUNT }, (_, i) => fmtDate(addDays(new Date(), i)));
        sel.roomId = b.resourceId;
        sel.date = dates.includes(b.date) && !bookingEndPast(b) ? b.date : todayStr();
        sel.slots = [];
        fillForm({ title: b.title, name: b.name, dept: b.dept, people: String(b.people), phone: b.phone });
        closeModal(); hideConflict(); renderAll(); scheduleDraft();
        gotoArea('grid');
        showToast('已带入上次的预约信息，选择时段即可再次提交。');
      }
      return;
    }
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('.modal button, .modal [href], .modal input, .modal select').filter(el => !el.disabled);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // 移动底栏可见性
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      formInView = entries[0].isIntersecting;
      updateMobileBar();
    }, { threshold: 0.15 }).observe($('#booking-form-panel'));
  }
  window.addEventListener('resize', updateMobileBar);
  // 每分钟刷新时段过期状态与统计
  setInterval(() => { if (document.visibilityState === 'visible') { renderGrid(); renderStats(); renderMine(); renderSummary(); } }, 60e3);
}

/* ---------- 初始化 ---------- */
function parseHash() {
  const m = location.hash.match(/room=([a-z]+).*?date=(\d{4}-\d{2}-\d{2})/);
  if (!m) return;
  if (resource(m[1])) sel.roomId = m[1];
  const dates = Array.from({ length: DAY_COUNT }, (_, i) => fmtDate(addDays(new Date(), i)));
  if (dates.includes(m[2])) sel.date = m[2];
}
function init() {
  loadState();
  parseHash();
  // 今天已无可约时段时默认切到明天
  if (sel.date === todayStr() && RESOURCES.every(r => freeSlots(r.id, sel.date).length === 0)) {
    sel.date = fmtDate(addDays(new Date(), 1));
  }
  bindEvents();
  renderAll();
}
window.__qiyu = {
  get state() { return state; },
  get sel() { return sel; },
  failNextSubmit: false,
  failNextPick: false,
  submit: () => $('#booking-form').requestSubmit(),
  pick: pickRandom,
  reset: resetDemo,
  version: '1.0.0'
};
init();