/* 办公报修与工单跟进 · 纯前端本地演示
   数据仅存于 localStorage，不连接任何真实系统。
   测试参数：?fail=1 强制提交失败（验证重试路径）；?fail=0 关闭随机失败。 */
(function () {
  'use strict';

  /* ---------- 常量 ---------- */
  var LS_KEY = 'itdesk.v1';
  var SLA_MS = 24 * 3600 * 1000;
  var TYPES = {
    pc:     { label: '电脑',     icon: 'i-pc',     cls: 'tt-pc',     color: '#0369A1', group: '桌面运维组', eng: '陈工' },
    net:    { label: '网络',     icon: 'i-net',    cls: 'tt-net',    color: '#0F766E', group: '网络组',     eng: '王工' },
    door:   { label: '门禁',     icon: 'i-door',   cls: 'tt-door',   color: '#0E7490', group: '行政安保组', eng: '刘工' },
    device: { label: '办公设备', icon: 'i-device', cls: 'tt-device', color: '#475569', group: '设备资产组', eng: '赵工' }
  };
  var STATUS = {
    pending: { label: '待受理', color: '#D97706', badge: 'badge-pending' },
    working: { label: '处理中', color: '#0284C7', badge: 'badge-working' },
    done:    { label: '已完成', color: '#15803D', badge: 'badge-done' }
  };
  var PRI = { normal: 'P3 一般', urgent: 'P2 紧急', critical: 'P1 特急' };
  var PRI_SHORT = { normal: 'P3', urgent: 'P2', critical: 'P1' };
  var PRI_CLS = { normal: 'pri-p3', urgent: 'pri-p2', critical: 'pri-p1' };
  var FAIL_PARAM = new URLSearchParams(location.search).get('fail');

  /* ---------- 工具 ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pad(n, w) { return String(n).padStart(w || 2, '0'); }
  function yymmdd(t) { var d = new Date(t); return String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function clock(t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function isToday(t) { return yymmdd(t) === yymmdd(Date.now()); }
  function feedTime(t) { return isToday(t) ? clock(t) : (new Date(t).getMonth() + 1) + '-' + pad(new Date(t).getDate()) + ' ' + clock(t); }
  function fullTime(t) {
    var d = new Date(t);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + clock(t);
  }
  function relTime(t) {
    var s = Math.max(0, Date.now() - t);
    if (s < 60e3) return '刚刚';
    if (s < 3600e3) return Math.floor(s / 60e3) + ' 分钟前';
    if (s < 86400e3) return Math.floor(s / 3600e3) + ' 小时前';
    return Math.floor(s / 86400e3) + ' 天前';
  }
  function fmtSize(b) {
    if (!b && b !== 0) return '';
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }
  function maskStation(s) {
    var parts = String(s).split('-');
    if (parts.length < 2) return s.slice(0, 1) + '**';
    var last = parts[parts.length - 1];
    parts[parts.length - 1] = last.slice(0, 1) + '**';
    return parts.join('-');
  }
  function isOverdue(t) { return t.status !== 'done' && (Date.now() - t.createdAt) > SLA_MS; }
  function icon(id, cls) { return '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  /* ---------- 初始工单数据（12 条，虚构） ---------- */
  function seedTickets() {
    var now = Date.now();
    var H = 3600e3;
    var rows = [
      ['device', '碎纸机不启动', '行政角碎纸机通电后无任何反应，指示灯不亮，已尝试更换插座。', 'T3-9F-行政角', 'normal', 'done', 144, 142, 140, '周舟', '更换电源模块后恢复正常'],
      ['door', '会议室门禁时段调整', '申请将 12F 会议室B 门禁调整为工作日 8:00–20:00 可刷卡，便于跨部门评审。', 'T3-12F-会议室B', 'normal', 'done', 132, 130, 128, '吴倩', '已按申请调整门禁时段'],
      ['pc', '系统更新后蓝屏', '昨晚系统更新后开机约 10 分钟蓝屏一次，错误码 VIDEO_TDR_FAILURE，影响日常办公。', 'T2-9F-A12', 'urgent', 'done', 96, 94, 90, '李远', '回滚显卡驱动并暂停该版本更新'],
      ['door', '新员工门禁权限开通', '新入职同事需开通 8–12 层门禁与大堂闸机权限，工牌已发放。', 'T3-8F-HR', 'normal', 'done', 70, 68, 66, '何静', '已开通对应楼层门禁与闸机权限'],
      ['device', '前台平板无法充电', '前台访客登记平板放入底座后不充电，接口无松动，疑似底座故障。', 'T1-2F-前台', 'urgent', 'done', 52, 50, 47, '郑好', '更换充电底座与数据线后正常'],
      ['net', '有线网口无法获取 IP', '工位墙插网口连接后显示“未识别的网络”，更换网线与笔记本交叉验证仍无效。', 'T2-10F-D07', 'urgent', 'working', 50, 46, null, '孙磊', ''],
      ['door', '门禁卡无法刷开 12 层闸机', '工牌在 1 层闸机正常，12 层闸机刷卡红灯闪烁，其他同事可正常通行。', 'T3-1F-闸机02', 'normal', 'pending', 30, null, null, '钱进', ''],
      ['pc', '笔记本电池鼓包', '笔记本底壳明显鼓起，触控板被顶起，担心安全隐患，已停止充电使用。', 'T3-10F-C03', 'critical', 'working', 20, 18, null, '陈曦', ''],
      ['device', '打印机卡纸且异响', '11F 打印区打印机连续卡纸，进纸时伴随异响，已清理纸屑仍复现。', 'T3-11F-打印区', 'normal', 'pending', 8, null, null, '赵一鸣', ''],
      ['device', '投影仪偏色偏暗', '会议室B 投影画面整体偏黄且亮度不足，更换 HDMI 线后无改善。', 'T3-12F-会议室B', 'normal', 'working', 6, 5, null, '吴倩', ''],
      ['net', '会议室无线频繁掉线', '12F 会议室A 笔记本连接办公 Wi-Fi 每 5 分钟掉线一次，正在影响评审会。', 'T3-12F-会议室A', 'critical', 'pending', 5, null, null, '林悦', ''],
      ['pc', '台式机开机无显示', '主机按下电源后风扇转动，显示器无信号，已更换视频线仍无效。', 'T3-12F-B05', 'urgent', 'pending', 2, null, null, '张明', '']
    ];
    return rows.map(function (r, i) {
      var type = r[0], status = r[5];
      var createdAt = now - r[6] * H;
      var t = {
        id: 'IT-' + yymmdd(createdAt) + '-' + pad(i + 1, 3),
        type: type, subject: r[1], desc: r[2], station: r[3], urgency: r[4],
        files: [], status: status, createdAt: createdAt, updatedAt: createdAt,
        doneAt: null, mine: false, submitter: r[9], events: []
      };
      t.events.push({ t: createdAt, kind: 'created', text: '工单已提交，进入待受理队列', by: t.submitter });
      if (r[7] != null) {
        var at = now - r[7] * H;
        t.events.push({ t: at, kind: 'accepted', text: '已受理，分派至' + TYPES[type].group + '·' + TYPES[type].eng, by: '受理台' });
        t.updatedAt = at;
      }
      if (r[8] != null) {
        var dt = now - r[8] * H;
        t.events.push({ t: dt, kind: 'done', text: '处理完成：' + r[10], by: TYPES[type].eng });
        t.updatedAt = dt; t.doneAt = dt;
      }
      return t;
    });
  }

  /* ---------- 状态 ---------- */
  var state, storageOk = true, storageWarned = false;
  function freshState() { return { tickets: seedTickets(), seq: 13, favorites: [], draft: null }; }
  function loadState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.v === 1 && Array.isArray(o.tickets) && o.tickets.length && typeof o.seq === 'number') {
          o.tickets.forEach(function (t) {
            if (t.submitter === '我（本地演示）') t.submitter = '我';
            if (t.submitter && t.submitter.indexOf('演示·') === 0) t.submitter = t.submitter.slice(3);
            (t.events || []).forEach(function (e) {
              if (e.by === '我（本地演示）') e.by = '我';
              if (e.by && e.by.indexOf('演示·') === 0) e.by = e.by.slice(3);
            });
          });
          return { tickets: o.tickets, seq: o.seq, favorites: o.favorites || [], draft: o.draft || null };
        }
      }
    } catch (e) { /* 数据损坏时回退到演示种子 */ }
    return freshState();
  }
  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, tickets: state.tickets, seq: state.seq, favorites: state.favorites, draft: state.draft }));
    } catch (e) {
      storageOk = false;
      if (!storageWarned) { storageWarned = true; toast('当前浏览器无法保存本地数据，刷新后新增内容将丢失。', { kind: 'err' }); }
    }
  }
  function findTicket(id) { return state.tickets.find(function (t) { return t.id === id; }); }

  /* ---------- 筛选（同步到 hash） ---------- */
  var filters = { q: '', status: 'all', type: 'all', fav: false, sort: 'new' };
  var hashGuard = false;
  function writeHash() {
    var p = [];
    if (filters.q) p.push('q=' + encodeURIComponent(filters.q));
    if (filters.status !== 'all') p.push('status=' + filters.status);
    if (filters.type !== 'all') p.push('type=' + filters.type);
    if (filters.fav) p.push('fav=1');
    if (filters.sort === 'old') p.push('sort=old');
    var h = p.length ? '#' + p.join('&') : '';
    if (location.hash !== h) { hashGuard = true; location.hash = h; }
  }
  function readHash() {
    var h = location.hash.replace(/^#/, '');
    var o = { q: '', status: 'all', type: 'all', fav: false, sort: 'new' };
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('='); if (i < 0) return;
      var k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1));
      if (k === 'q') o.q = v;
      if (k === 'status' && ['pending', 'working', 'done', 'overdue'].indexOf(v) >= 0) o.status = v;
      if (k === 'type' && TYPES[v]) o.type = v;
      if (k === 'fav' && v === '1') o.fav = true;
      if (k === 'sort' && v === 'old') o.sort = 'old';
    });
    return o;
  }
  function filtersActive() { return filters.q || filters.status !== 'all' || filters.type !== 'all' || filters.fav; }
  function applyFilters(f) {
    filters = f;
    $('#searchInput').value = f.q;
    $('#typeFilter').value = f.type;
    $('#favFilter').setAttribute('aria-pressed', String(f.fav));
    $('#sortBtn').innerHTML = icon('i-clock') + '排序：' + (f.sort === 'old' ? '最早提交' : '最新提交');
    $$('#statusChips .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.status === f.status)); });
    $$('#statGrid .stat').forEach(function (s) { s.setAttribute('aria-pressed', String(s.dataset.status === f.status)); });
    $('#clearFilters').style.visibility = filtersActive() ? 'visible' : 'hidden';
    queueAnimate = true;
    renderQueue();
    writeHash();
  }

  /* ---------- 统计 ---------- */
  function counts() {
    var c = { pending: 0, working: 0, done: 0, overdue: 0 };
    state.tickets.forEach(function (t) { c[t.status]++; if (isOverdue(t)) c.overdue++; });
    return c;
  }
  var prevNums = {};
  function setNum(id, val) {
    var el = $(id);
    var prev = prevNums[id];
    if (prev !== undefined && prev !== val) {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
      if (window.matchMedia && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (el._raf) cancelAnimationFrame(el._raf);
        var start = performance.now(), dur = 300;
        var step = function (now) {
          var p = Math.min(1, (now - start) / dur);
          var e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(prev + (val - prev) * e);
          el._raf = p < 1 ? requestAnimationFrame(step) : null;
        };
        el._raf = requestAnimationFrame(step);
      } else {
        el.textContent = val;
      }
    } else {
      el.textContent = val;
    }
    prevNums[id] = val;
  }
  function renderStats() {
    var c = counts();
    setNum('#numPending', c.pending); setNum('#numWorking', c.working);
    setNum('#numDone', c.done); setNum('#numOverdue', c.overdue);
    $('.stat-overdue').classList.toggle('is-zero', c.overdue === 0);
    var open = c.pending + c.working;
    $('#slaLine').innerHTML = 'SLA 时限 <b>24 小时</b> · 超时率 <b>' + (open ? Math.round(c.overdue / open * 100) : 0) + '%</b>';

    var total = state.tickets.length || 1;
    var html = Object.keys(TYPES).map(function (k) {
      var n = state.tickets.filter(function (t) { return t.type === k; }).length;
      var pct = Math.round(n / total * 100);
      return '<div class="tbar">' +
        '<span class="tbar-head"><span class="tbar-name">' + icon(TYPES[k].icon) + TYPES[k].label + '</span>' +
        '<span class="tbar-val">' + n + ' 条 · ' + pct + '%</span></span>' +
        '<span class="tbar-track"><span class="tbar-fill" style="--p:' + (n / total) + ';background:' + TYPES[k].color + '"></span></span></div>';
    }).join('');
    $('#typeBars').innerHTML = html;

    var evs = [];
    state.tickets.forEach(function (t) {
      t.events.forEach(function (e) { evs.push({ t: e.t, id: t.id, kind: e.kind }); });
    });
    evs.sort(function (a, b) { return b.t - a.t; });
    var feedText = { created: '新工单待受理', accepted: '已受理，开始处理', done: '处理完成' };
    $('#activityFeed').innerHTML = evs.slice(0, 6).map(function (e) {
      return '<li><time>' + feedTime(e.t) + '</time><span class="feed-text" title="' + esc(e.id + ' ' + feedText[e.kind]) + '"><button type="button" class="feed-link" data-feed-id="' + esc(e.id) + '" aria-label="查看工单 ' + esc(e.id) + ' 的处理进度">' + esc(e.id) + '</button> ' + feedText[e.kind] + '</span></li>';
    }).join('') || '<li>暂无动态</li>';
  }

  /* ---------- 队列 ---------- */
  var highlightId = null, queueAnimate = false;
  function filteredTickets() {
    var q = filters.q.trim().toLowerCase();
    return state.tickets.filter(function (t) {
      if (filters.status === 'overdue') { if (!isOverdue(t)) return false; }
      else if (filters.status !== 'all' && t.status !== filters.status) return false;
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.fav && state.favorites.indexOf(t.id) < 0) return false;
      if (q) {
        var hay = (t.id + ' ' + t.subject + ' ' + t.station + ' ' + TYPES[t.type].label).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return filters.sort === 'old' ? a.createdAt - b.createdAt : b.createdAt - a.createdAt; });
  }
  function ticketRow(t, i) {
    var st = STATUS[t.status], od = isOverdue(t);
    var fav = state.favorites.indexOf(t.id) >= 0;
    var who = t.status === 'pending' ? '待分派' : TYPES[t.type].eng;
    var enter = (queueAnimate && i < 6 && t.id !== highlightId) ? ' enter' : '';
    var style = '--st:' + (od ? '#B91C1C' : st.color) + (enter ? ';--d:' + (i * 30) + 'ms' : '');
    return '<tr class="ticket' + (t.id === highlightId ? ' is-new' : '') + enter + '" style="' + style + '">' +
      '<td><button type="button" class="id-btn" data-open="' + esc(t.id) + '" aria-label="查看工单 ' + esc(t.id) + '">' + esc(t.id) + '</button></td>' +
      '<td><span class="type-cell">' + icon(TYPES[t.type].icon, 't-' + t.type) + TYPES[t.type].label + '</span></td>' +
      '<td class="sub-cell">' +
        '<button type="button" class="subject-btn" data-open="' + esc(t.id) + '" aria-label="' + esc(t.subject + '，' + st.label + '，查看工单详情') + '">' + esc(t.subject) + '</button>' +
        '<span class="meta-row"><span title="工位已脱敏">' + esc(maskStation(t.station)) + '</span><span class="m-who">' + who + '</span><span>' + relTime(t.createdAt) + '</span></span>' +
      '</td>' +
      '<td><span class="pri ' + PRI_CLS[t.urgency] + '">' + PRI_SHORT[t.urgency] + '</span></td>' +
      '<td><span class="badge ' + st.badge + '">' + st.label + '</span>' + (od ? '<span class="od-mark">超时</span>' : '') + '</td>' +
      '<td><button type="button" class="star-btn" data-fav="' + esc(t.id) + '" aria-pressed="' + fav + '" aria-label="' + (fav ? '取消收藏 ' : '收藏 ') + esc(t.id) + '">' + icon('i-star') + '</button></td>' +
    '</tr>';
  }
  function renderQueue() {
    var list = filteredTickets();
    $('#queueCount').textContent = '共 ' + state.tickets.length + ' 条 · 显示 ' + list.length + ' 条';
    $('#queueList').innerHTML = list.map(function (t, i) { return ticketRow(t, i); }).join('');
    queueAnimate = false;
    var empty = list.length === 0;
    $('#queueEmpty').hidden = !empty;
    $('#queueList').hidden = empty;
    $('#tableWrap').hidden = empty;
    highlightId = null;
    updateRailHint();
    updateTableHint();
  }
  function updateTableHint() {
    var w = $('#tableWrap');
    var can = w.scrollWidth > w.clientWidth + 12;
    $('#tableHint').hidden = !can || !$('#queueEmpty').hidden;
  }
  function updateRailHint() {
    var rail = $('#statusChips');
    var can = rail.scrollWidth > rail.clientWidth + 2;
    rail.parentElement.classList.toggle('can-scroll', can);
    $('#railHint').hidden = !can;
  }
  function renderAll() { renderStats(); renderQueue(); }

  /* ---------- Toast ---------- */
  function toast(msg, opts) {
    opts = opts || {};
    var root = $('#toastRoot');
    while (root.children.length >= 3) root.removeChild(root.firstChild);
    var el = document.createElement('div');
    el.className = 'toast ' + (opts.kind === 'err' ? 'toast-err' : 'toast-ok');
    el.innerHTML = icon(opts.kind === 'err' ? 'i-alert' : 'i-check') +
      '<span class="toast-msg">' + msg + '</span>' +
      (opts.undo ? '<button type="button" class="toast-undo">撤销</button>' : '') +
      '<button type="button" class="toast-x" aria-label="关闭提示">' + icon('i-x') + '</button>';
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    var life = opts.undo ? 5200 : 3200;
    var timer = setTimeout(dismiss, life);
    function dismiss() {
      clearTimeout(timer);
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 240);
    }
    $('.toast-x', el).addEventListener('click', dismiss);
    if (opts.undo) {
      $('.toast-undo', el).addEventListener('click', function () {
        dismiss(); opts.undo(); toast('已撤销上一步状态变更。');
      });
    }
    return dismiss;
  }

  /* ---------- 焦点圈闭 ---------- */
  function trapFocus(container, onEsc) {
    function handler(e) {
      if (e.key === 'Escape') { e.preventDefault(); onEsc(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', container)
        .filter(function (x) { return x instanceof HTMLElement && !x.disabled && x.getClientRects().length > 0; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    container.addEventListener('keydown', handler);
    return function () { container.removeEventListener('keydown', handler); };
  }

  /* ---------- 详情抽屉 ---------- */
  var drawerCtx = null;
  function openDrawer(id) {
    var t = findTicket(id); if (!t) return;
    closeDrawer(true);
    var opener = document.activeElement;
    var root = $('#drawerRoot');
    root.innerHTML =
      '<div class="drawer-backdrop"></div>' +
      '<aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">' +
        '<header class="drawer-head">' +
          '<span class="tid" id="drawerTitle">' + esc(t.id) + '</span>' +
          '<span id="drawerBadge"></span>' +
          '<button type="button" class="star-btn" id="drawerFav" aria-pressed="false" aria-label="收藏该工单">' + icon('i-star') + '</button>' +
          '<button type="button" class="drawer-close" id="drawerClose" aria-label="关闭详情">' + icon('i-x') + '</button>' +
        '</header>' +
        '<div class="drawer-body" id="drawerBody"></div>' +
        '<div class="drawer-actions" id="drawerActions"></div>' +
      '</aside>';
    var backdrop = $('.drawer-backdrop', root), panel = $('.drawer', root);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { backdrop.classList.add('show'); panel.classList.add('show'); });
    var release = trapFocus(panel, function () { closeDrawer(); });
    drawerCtx = { id: id, opener: opener, release: release, busy: false };
    backdrop.addEventListener('click', function () { closeDrawer(); });
    $('#drawerClose').addEventListener('click', function () { closeDrawer(); });
    $('#drawerFav').addEventListener('click', function () { toggleFav(id); });
    renderDrawerContent();
    $('#drawerClose').focus();
  }
  function renderDrawerContent() {
    if (!drawerCtx) return;
    var t = findTicket(drawerCtx.id); if (!t) { closeDrawer(); return; }
    var st = STATUS[t.status], od = isOverdue(t);
    $('#drawerBadge').innerHTML = '<span class="badge ' + st.badge + '">' + st.label + '</span>' +
      (od ? ' <span class="badge badge-overdue">超时</span>' : '');
    var fav = state.favorites.indexOf(t.id) >= 0;
    var favBtn = $('#drawerFav');
    favBtn.setAttribute('aria-pressed', String(fav));
    favBtn.setAttribute('aria-label', (fav ? '取消收藏 ' : '收藏 ') + t.id);

    var tl = t.events.map(function (e) {
      return '<li class="tl-item tl-' + e.kind + '"><span class="tl-dot" aria-hidden="true"></span>' +
        '<p class="tl-text">' + esc(e.text) + '</p>' +
        '<p class="tl-sub"><time>' + fullTime(e.t) + '</time> · ' + esc(e.by) + '</p></li>';
    }).join('');

    var detail;
    if (t.mine) {
      var files = t.files.length
        ? '<ul class="detail-files">' + t.files.map(function (f) {
            return '<li>' + icon('i-file') + '<span title="' + esc(f.name) + '">' + esc(f.name) + '</span><span class="fsize">' + fmtSize(f.size) + '</span></li>';
          }).join('') + '</ul>'
        : '<span>无</span>';
      detail = '<dl class="detail-grid">' +
        '<dt>提交人</dt><dd>我</dd>' +
        '<dt>工位</dt><dd>' + esc(t.station) + '</dd>' +
        '<dt>故障描述</dt><dd>' + esc(t.desc) + '</dd>' +
        '<dt>附件</dt><dd>' + files + '</dd></dl>';
    } else {
      detail = '<div class="detail-locked">' + icon('i-lock') +
        '<p>填报详情（问题描述、附件与完整工位）仅提交人可见。公开队列只展示主题、脱敏工位与处理进度。</p></div>';
    }

    $('#drawerBody').innerHTML =
      '<h3 class="drawer-subject">' + esc(t.subject) + '</h3>' +
      '<div class="drawer-meta">' +
        '<span class="meta-chip">' + icon(TYPES[t.type].icon) + TYPES[t.type].label + '</span>' +
        '<span class="meta-chip"><span class="pri ' + PRI_CLS[t.urgency] + '">' + PRI_SHORT[t.urgency] + '</span>' + PRI[t.urgency] + '</span>' +
        '<span class="meta-chip">' + icon('i-clock') + relTime(t.createdAt) + '提交</span>' +
      '</div>' +
      (od ? '<div class="overdue-note">' + icon('i-alert') + '<p>已超出 24 小时受理时限（SLA），请优先处理。</p></div>' : '') +
      '<section class="drawer-sec"><h3>工单属性</h3><dl class="attr-grid">' +
        '<dt>工单号</dt><dd>' + esc(t.id) + '</dd>' +
        '<dt>优先级</dt><dd>' + PRI[t.urgency] + '</dd>' +
        '<dt>状态</dt><dd>' + st.label + (od ? '（超时）' : '') + '</dd>' +
        '<dt>工位</dt><dd>' + esc(t.mine ? t.station : maskStation(t.station)) + '</dd>' +
        '<dt>提交人</dt><dd>' + esc(t.mine ? '我' : t.submitter) + '</dd>' +
        '<dt>提交时间</dt><dd>' + fullTime(t.createdAt) + '</dd>' +
        '<dt>处理组</dt><dd>' + TYPES[t.type].group + '</dd>' +
        '<dt>处理人</dt><dd>' + (t.status === 'pending' ? '待分派' : TYPES[t.type].eng) + '</dd>' +
        '<dt>SLA 时限</dt><dd>24 小时</dd>' +
        '<dt>完成时间</dt><dd>' + (t.doneAt ? fullTime(t.doneAt) : '—') + '</dd>' +
      '</dl></section>' +
      '<section class="drawer-sec"><h3>处理记录</h3><ol class="timeline">' + tl + '</ol></section>' +
      '<section class="drawer-sec"><h3>填报详情</h3>' + detail + '</section>';

    var act = $('#drawerActions');
    if (t.status === 'pending') {
      act.innerHTML = '<button type="button" class="btn btn-primary" id="actBtn">' + icon('i-check') + '受理工单</button>' +
        '<p class="demo-op-label">受理操作 · 状态变更可在提示中撤销</p>';
      $('#actBtn').addEventListener('click', function () { changeStatus(t.id, 'working'); });
    } else if (t.status === 'working') {
      act.innerHTML = '<button type="button" class="btn btn-primary" id="actBtn">' + icon('i-check') + '标记完成</button>' +
        '<p class="demo-op-label">受理操作 · 状态变更可在提示中撤销</p>';
      $('#actBtn').addEventListener('click', function () { changeStatus(t.id, 'done'); });
    } else {
      act.innerHTML = '<div class="done-note">' + icon('i-check') + '该工单已完成。如问题复现，请提交新工单。</div>';
    }
  }
  function closeDrawer(instant) {
    if (!drawerCtx) return;
    var ctx = drawerCtx; drawerCtx = null;
    ctx.release();
    var root = $('#drawerRoot');
    var panel = $('.drawer', root), backdrop = $('.drawer-backdrop', root);
    document.body.style.overflow = '';
    if (instant) { root.innerHTML = ''; }
    else {
      if (panel) panel.classList.remove('show');
      if (backdrop) backdrop.classList.remove('show');
      setTimeout(function () { if (!drawerCtx) root.innerHTML = ''; }, 260);
    }
    if (ctx.opener && document.contains(ctx.opener)) ctx.opener.focus();
  }

  /* ---------- 状态变更（异步 + 防重 + 撤销） ---------- */
  function changeStatus(id, next) {
    if (!drawerCtx || drawerCtx.busy) return;
    var t = findTicket(id); if (!t) return;
    drawerCtx.busy = true;
    var btn = $('#actBtn');
    btn.disabled = true;
    btn.innerHTML = icon('i-spin', 'spin') + (next === 'working' ? '受理中…' : '提交中…');
    delay(550).then(function () {
      var prev = { status: t.status, updatedAt: t.updatedAt, doneAt: t.doneAt, evLen: t.events.length };
      var now = Date.now();
      t.status = next; t.updatedAt = now;
      if (next === 'working') {
        t.events.push({ t: now, kind: 'accepted', text: '已受理，分派至' + TYPES[t.type].group + '·' + TYPES[t.type].eng, by: '受理台' });
      } else {
        t.doneAt = now;
        t.events.push({ t: now, kind: 'done', text: '处理完成，已回访确认', by: TYPES[t.type].eng });
      }
      save(); renderAll();
      if (drawerCtx) { drawerCtx.busy = false; renderDrawerContent(); }
      toast('单号 <b>' + esc(t.id) + '</b> 已更新为「' + STATUS[next].label + '」。', {
        undo: function () {
          t.status = prev.status; t.updatedAt = prev.updatedAt; t.doneAt = prev.doneAt;
          t.events.length = prev.evLen;
          save(); renderAll();
          if (drawerCtx && drawerCtx.id === id) renderDrawerContent();
        }
      });
    });
  }

  /* ---------- 收藏 ---------- */
  function toggleFav(id) {
    var i = state.favorites.indexOf(id);
    if (i >= 0) state.favorites.splice(i, 1); else state.favorites.push(id);
    save(); renderQueue();
    if (drawerCtx && drawerCtx.id === id) renderDrawerContent();
    var stars = $$('[data-fav="' + id + '"]');
    if (drawerCtx && drawerCtx.id === id) stars.push($('#drawerFav'));
    stars.forEach(function (b) {
      if (!b) return;
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      b.addEventListener('animationend', function h() { b.classList.remove('pop'); b.removeEventListener('animationend', h); });
    });
  }

  /* ---------- 表单 ---------- */
  var formFiles = [];
  var submitting = false, lastPayload = null, draftTimer = null;

  function formValues() {
    var typeEl = $('input[name=type]:checked');
    var urgEl = $('input[name=urgency]:checked');
    return {
      type: typeEl ? typeEl.value : '',
      station: $('#station').value.trim(),
      desc: $('#desc').value.trim(),
      urgency: urgEl ? urgEl.value : 'normal',
      files: formFiles.slice()
    };
  }
  function setFieldError(key, msg) {
    var err = $('#' + key + 'Err');
    if (err) { err.textContent = msg || ''; err.hidden = !msg; }
    var input = key === 'station' ? $('#station') : key === 'desc' ? $('#desc') : null;
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function clearErrors() { ['type', 'station', 'desc'].forEach(function (k) { setFieldError(k, ''); }); }
  function validate(v) {
    clearErrors();
    var first = null;
    if (!v.type) { setFieldError('type', '请选择工单类型。'); first = first || $('input[name=type]'); }
    if (!v.station) { setFieldError('station', '请填写工位位置，便于工程师定位。'); first = first || $('#station'); }
    if (v.desc.length < 8) { setFieldError('desc', '问题描述至少 8 个字，当前 ' + v.desc.length + ' 个字。'); first = first || $('#desc'); }
    if (first) first.focus();
    return !first;
  }
  function updateDescCount() { $('#descCount').textContent = $('#desc').value.length + '/200'; }
  function renderFileChips() {
    $('#fileList').innerHTML = formFiles.map(function (f, i) {
      return '<li class="file-chip">' + icon('i-file') +
        '<span class="fname" title="' + esc(f.name) + '">' + esc(f.name) + '</span>' +
        '<span class="fsize">' + fmtSize(f.size) + '</span>' +
        '<button type="button" class="file-remove" data-i="' + i + '" aria-label="移除附件 ' + esc(f.name) + '">' + icon('i-x') + '</button></li>';
    }).join('');
  }
  function setSubmitting(on) {
    submitting = on;
    $('#formFields').disabled = on;
    $('#sampleBtn').disabled = on;
    $('#clearBtn').disabled = on;
    var btn = $('#submitBtn');
    btn.disabled = on;
    btn.innerHTML = on ? icon('i-spin', 'spin') + '提交中…' : '提交工单';
  }
  var forceFailOnce = false;
  function shouldFail() {
    if (forceFailOnce) { forceFailOnce = false; return true; }
    if (FAIL_PARAM === '1') return true;
    if (FAIL_PARAM === '0') return false;
    return false;
  }
  function doSubmit(payload) {
    if (submitting) return;
    $('#formError').hidden = true;
    setSubmitting(true);
    delay(750).then(function () {
      if (shouldFail()) {
        setSubmitting(false);
        lastPayload = payload;
        $('#formErrorText').textContent = '提交未完成，填写内容已保留，可直接重试。';
        $('#formError').hidden = false;
        $('#retryBtn').focus();
        return;
      }
      var now = Date.now();
      var t = {
        id: 'IT-' + yymmdd(now) + '-' + pad(state.seq++, 3),
        type: payload.type,
        subject: payload.desc.length > 22 ? payload.desc.slice(0, 22) + '…' : payload.desc,
        desc: payload.desc, station: payload.station, urgency: payload.urgency,
        files: payload.files, status: 'pending', createdAt: now, updatedAt: now,
        doneAt: null, mine: true, submitter: '我',
        events: [{ t: now, kind: 'created', text: '工单已提交，进入待受理队列', by: '我' }]
      };
      state.tickets.unshift(t);
      state.draft = null;
      save();
      setSubmitting(false);
      highlightId = t.id;
      queueAnimate = true;
      renderAll();
      resetForm(true);
      showReceipt(t);
      toast('已提交，单号 <b>' + esc(t.id) + '</b>，当前待受理。');
    });
  }
  function resetForm(silent) {
    $('#ticketForm').reset();
    formFiles = [];
    renderFileChips();
    updateDescCount();
    clearErrors();
    $('#urgHint').hidden = true;
    $('#formError').hidden = true;
    $('#draftSaved').textContent = '';
    if (!silent) {
      state.draft = null; save();
      toast('已清空表单与本地草稿。');
    }
  }

  /* ---------- 草稿 ---------- */
  function scheduleDraftSave() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () {
      var v = formValues();
      var empty = !v.type && !v.station && !v.desc && !v.files.length && v.urgency === 'normal';
      if (empty) {
        if (state.draft) { state.draft = null; save(); }
        $('#draftSaved').textContent = '';
        return;
      }
      v.ts = Date.now();
      state.draft = v; save();
      $('#draftSaved').textContent = '草稿已保存 ' + clock(v.ts);
    }, 400);
  }
  function fillForm(v) {
    if (v.type) { var r = $('input[name=type][value=' + v.type + ']'); if (r) r.checked = true; }
    $('#station').value = v.station || '';
    $('#desc').value = v.desc || '';
    var u = $('input[name=urgency][value=' + (v.urgency || 'normal') + ']'); if (u) u.checked = true;
    $('#urgHint').hidden = (v.urgency !== 'critical');
    formFiles = (v.files || []).slice(0, 3);
    renderFileChips(); updateDescCount(); clearErrors();
  }
  function maybeShowDraftBanner() {
    var d = state.draft;
    if (d && (d.station || d.desc || d.type || (d.files && d.files.length))) {
      $('#draftBannerText').textContent = '检测到未提交的草稿（' + (d.ts ? clock(d.ts) : '此前') + ' 保存），是否恢复？';
      $('#draftBanner').hidden = false;
    } else {
      $('#draftBanner').hidden = true;
    }
  }

  /* ---------- 成功回执 ---------- */
  function showReceipt(t) {
    $('#formView').hidden = true;
    var rv = $('#receiptView');
    rv.hidden = false;
    var c = counts();
    var filesTxt = t.files.length ? t.files.map(function (f) { return f.name; }).join('、') : '无';
    rv.innerHTML =
      '<div class="receipt">' +
        '<div class="receipt-hero"><img src="assets/receipt-art.webp" alt="" width="200" height="150">' +
          '<h2>提交成功，已生成工单</h2><p>工单已进入待受理队列，可在右侧队列随时查看处理进度。</p></div>' +
        '<div class="receipt-id"><div><span class="rid-label">工单号（凭此查询进度）</span>' +
          '<span class="rid-num">' + esc(t.id) + '</span></div>' +
          '<button type="button" class="btn btn-outline btn-small" id="copyIdBtn">' + icon('i-copy') + '复制</button></div>' +
        '<dl class="receipt-meta">' +
          '<dt>类型</dt><dd>' + TYPES[t.type].label + '</dd>' +
          '<dt>工位</dt><dd>' + esc(t.station) + '</dd>' +
          '<dt>优先级</dt><dd>' + PRI[t.urgency] + '</dd>' +
          '<dt>附件</dt><dd>' + esc(filesTxt) + '</dd>' +
        '</dl>' +
        '<div class="receipt-next"><h3>后续处理流程</h3>' +
          '<div class="next-steps">' +
            '<span class="step now"><span class="dot d-pending" aria-hidden="true"></span>待受理</span>' + icon('i-arrow') +
            '<span class="step"><span class="dot d-working" aria-hidden="true"></span>工程师处理</span>' + icon('i-arrow') +
            '<span class="step"><span class="dot d-done" aria-hidden="true"></span>完成并回访</span>' +
          '</div></div>' +
        '<p class="receipt-stat">当前待受理 <b>' + c.pending + '</b> 条 · 最新提交优先展示</p>' +
        '<div class="receipt-actions">' +
          '<button type="button" class="btn btn-primary" id="continueBtn">继续提交</button>' +
          '<button type="button" class="btn btn-ghost" id="viewTicketBtn">查看该工单</button>' +
        '</div>' +
      '</div>';
    $('#copyIdBtn').addEventListener('click', function () {
      var b = this, old = b.innerHTML;
      copyText(t.id, function () {
        b.innerHTML = icon('i-check') + '已复制';
        setTimeout(function () { b.innerHTML = old; }, 1200);
      });
    });
    $('#continueBtn').addEventListener('click', function () {
      rv.hidden = true; $('#formView').hidden = false;
      maybeShowDraftBanner();
      $('#station').focus();
    });
    $('#viewTicketBtn').addEventListener('click', function () { openDrawer(t.id); });
  }
  function copyText(text, cb) {
    function done() { toast('单号已复制：<b>' + esc(text) + '</b>'); if (cb) cb(); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动记录单号。', { kind: 'err' }); }
      ta.remove();
    }
  }

  /* ---------- 快速填写场景 ---------- */
  var SAMPLES = [
    { type: 'pc', station: 'T3-12F-B05', urgency: 'urgent', desc: '台式机开机后显示器无信号，主机风扇正常转动，已更换视频线仍无效。' },
    { type: 'net', station: 'T3-12F-会议室A', urgency: 'critical', desc: '会议室无线每 5 分钟掉线一次，正在影响跨部门评审，请尽快处理。' },
    { type: 'door', station: 'T3-1F-闸机02', urgency: 'normal', desc: '工牌刷 12 层闸机红灯闪烁无法通行，其他楼层正常，疑似权限未同步。' },
    { type: 'device', station: 'T3-11F-打印区', urgency: 'normal', desc: '打印机连续卡纸并伴随异响，已清理纸屑后仍复现，影响日常打印。' },
    { type: 'pc', station: 'T2-10F-D07', urgency: 'normal', desc: '笔记本外接显示器频繁闪屏，更换扩展坞后问题依旧，怀疑接口故障。' },
    { type: 'net', station: 'T2-9F-A12', urgency: 'urgent', desc: '有线网口无法获取 IP，显示未识别的网络，交叉验证网线与电脑均正常。' },
    { type: 'door', station: 'T3-8F-HR', urgency: 'normal', desc: '新入职同事申请开通 8 至 12 层门禁权限，工牌已发放，望今日内生效。' },
    { type: 'device', station: 'T3-12F-会议室B', urgency: 'normal', desc: '投影仪画面偏黄且亮度不足，更换 HDMI 线后无改善，下午有客户演示。' }
  ];
  var sampling = false;
  function fillSample() {
    if (sampling || submitting) return;
    sampling = true;
    var btn = $('#sampleBtn');
    btn.disabled = true;
    btn.innerHTML = icon('i-spin', 'spin') + '填充中…';
    delay(380).then(function () {
      var cur = $('#desc').value;
      var pool = SAMPLES.filter(function (s) { return s.desc !== cur; });
      var s = pool[Math.floor(Math.random() * pool.length)];
      fillForm(s);
      scheduleDraftSave();
      sampling = false;
      btn.disabled = false;
      btn.textContent = '快速填写';
      toast('已填入常用报修内容，可修改后提交。');
    });
  }

  /* ---------- 重置弹窗 ---------- */
  var modalCtx = null;
  function openResetModal() {
    closeResetModal(true);
    var opener = document.activeElement;
    var root = $('#modalRoot');
    root.innerHTML =
      '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' +
        '<h2 id="modalTitle">重置工单数据？</h2>' +
        '<p>将恢复为初始的 12 条工单记录，并清除以下内容：</p>' +
        '<ul><li>本地新增的工单与状态变更</li><li>收藏记录与未提交草稿</li><li>工单号计数</li></ul>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" id="modalCancel">取消</button>' +
          '<button type="button" class="btn btn-danger" id="modalConfirm">确认重置</button>' +
        '</div></div></div>';
    var backdrop = $('.modal-backdrop', root);
    requestAnimationFrame(function () { backdrop.classList.add('show'); });
    var release = trapFocus($('.modal', root), function () { closeResetModal(); });
    modalCtx = { opener: opener, release: release };
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeResetModal(); });
    $('#modalCancel').addEventListener('click', function () { closeResetModal(); });
    $('#modalConfirm').addEventListener('click', function () {
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      state = freshState();
      save();
      formFiles = [];
      resetForm(true);
      $('#receiptView').hidden = true; $('#formView').hidden = false;
      $('#draftBanner').hidden = true;
      applyFilters({ q: '', status: 'all', type: 'all', fav: false, sort: 'new' });
      renderAll();
      closeResetModal();
      toast('工单数据已重置为初始 12 条记录。');
    });
    $('#modalCancel').focus();
  }
  function closeResetModal(instant) {
    if (!modalCtx) return;
    var ctx = modalCtx; modalCtx = null;
    ctx.release();
    var root = $('#modalRoot');
    var bd = $('.modal-backdrop', root);
    if (instant) root.innerHTML = '';
    else {
      if (bd) bd.classList.remove('show');
      setTimeout(function () { if (!modalCtx) root.innerHTML = ''; }, 220);
    }
    if (ctx.opener && document.contains(ctx.opener)) ctx.opener.focus();
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    $('#ticketForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitting) return;
      var v = formValues();
      if (!validate(v)) return;
      doSubmit(v);
    });
    $('#retryBtn').addEventListener('click', function () {
      if (lastPayload && !submitting) doSubmit(lastPayload);
    });
    $('#sampleBtn').addEventListener('click', fillSample);
    $('#clearBtn').addEventListener('click', function () { if (!submitting) resetForm(false); });
    $('#resetBtn').addEventListener('click', openResetModal);

    ['input', 'change'].forEach(function (evt) {
      $('#ticketForm').addEventListener(evt, function (e) {
        if (e.target.id === 'desc') updateDescCount();
        if (e.target.id === 'station') setFieldError('station', '');
        if (e.target.id === 'desc') setFieldError('desc', '');
        if (e.target.name === 'type') setFieldError('type', '');
        if (e.target.name === 'urgency') $('#urgHint').hidden = e.target.value !== 'critical';
        if (e.target.id !== 'files') scheduleDraftSave();
      });
    });
    $('#files').addEventListener('change', function () {
      var fl = Array.prototype.slice.call(this.files || []);
      fl.forEach(function (f) {
        if (formFiles.length >= 3) return;
        if (formFiles.some(function (x) { return x.name === f.name && x.size === f.size; })) return;
        formFiles.push({ name: f.name, size: f.size });
      });
      if (fl.length && formFiles.length >= 3) toast('最多记录 3 个附件文件名。');
      this.value = '';
      renderFileChips();
      scheduleDraftSave();
    });
    $('#fileList').addEventListener('click', function (e) {
      var b = e.target.closest('.file-remove');
      if (!b) return;
      formFiles.splice(Number(b.dataset.i), 1);
      renderFileChips(); scheduleDraftSave();
    });

    $('#draftRestoreBtn').addEventListener('click', function () {
      if (state.draft) { fillForm(state.draft); toast('草稿已恢复，可继续修改后提交。'); }
      $('#draftBanner').hidden = true;
      $('#station').focus();
    });
    $('#draftDiscardBtn').addEventListener('click', function () {
      state.draft = null; save();
      $('#draftBanner').hidden = true;
      $('#draftSaved').textContent = '';
      toast('已丢弃本地草稿。');
    });

    var searchTimer = null;
    $('#searchInput').addEventListener('input', function () {
      var v = this.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        filters.q = v; applyFilters(filters);
      }, 150);
    });
    $('#statusChips').addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      filters.status = c.dataset.status; applyFilters(filters);
    });
    $('#typeFilter').addEventListener('change', function () { filters.type = this.value; applyFilters(filters); });
    $('#favFilter').addEventListener('click', function () { filters.fav = !filters.fav; applyFilters(filters); });
    function clearAllFilters() { applyFilters({ q: '', status: 'all', type: 'all', fav: false, sort: 'new' }); }
    $('#clearFilters').addEventListener('click', clearAllFilters);
    $('#emptyClear').addEventListener('click', clearAllFilters);

    $('#statGrid').addEventListener('click', function (e) {
      var s = e.target.closest('.stat'); if (!s) return;
      filters.status = (filters.status === s.dataset.status) ? 'all' : s.dataset.status;
      applyFilters(filters);
      if (window.innerWidth < 800) $('.queue-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('#activityFeed').addEventListener('click', function (e) {
      var b = e.target.closest('.feed-link');
      if (b) openDrawer(b.dataset.feedId);
    });
    $('#sortBtn').addEventListener('click', function () {
      filters.sort = filters.sort === 'old' ? 'new' : 'old';
      applyFilters(filters);
    });
    $('#queueList').addEventListener('click', function (e) {
      var fav = e.target.closest('.star-btn');
      if (fav) { toggleFav(fav.dataset.fav); return; }
      var open = e.target.closest('[data-open]');
      if (open) openDrawer(open.dataset.open);
    });

    window.addEventListener('hashchange', function () {
      if (hashGuard) { hashGuard = false; return; }
      applyFilters(readHash());
    });
    window.addEventListener('resize', function () { updateRailHint(); updateTableHint(); });
  }

  /* ---------- 初始化 ---------- */
  state = loadState();
  save();
  bind();
  applyFilters(readHash());
  renderAll();
  maybeShowDraftBanner();
  updateDescCount();

  /* 只读测试钩子：便于自动化核对同源统计 */
  window.__ITDESK__ = {
    getState: function () { return state; },
    counts: counts,
    isOverdue: isOverdue,
    failNext: function () { forceFailOnce = true; }
  };
})();