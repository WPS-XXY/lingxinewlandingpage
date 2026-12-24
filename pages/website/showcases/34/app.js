/* 2026 新年许愿书与匿名祝福墙 — 纯前端互动分享页
   所有数据只写入 localStorage，不联网、无账号、无多人同步。 */
(function () {
  'use strict';

  var SEED = window.__WISHBOOK_SEED__;
  var KEY = 'wishbook2026.v1';
  var MIN_TEXT = 4, MAX_TEXT = 120, MAX_AUTHOR = 12;
  var THEMES = SEED.themes;

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(id, small) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', small ? 'ic ic-sm' : 'ic');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pad(n) { return String(n).padStart(3, '0'); }
  function themeName(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i].name;
    return '其他';
  }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    var p = function (n) { return String(n).padStart(2, '0'); };
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------------- 状态与本机存储 ---------------- */
  var storageOK = true;
  var busy = false, inspireBusy = false, shareBusy = false;
  var filters = { theme: 'all', sort: 'new', fav: false };
  var expanded = {};
  var lastCreated = null;
  var lastInspire = -1;
  var draftTimer = null, toastTimer = null;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function seedState() {
    return {
      v: 1,
      seq: SEED.wishes.length,
      motion: 'auto',
      draft: { text: '', author: '', theme: '', at: 0 },
      wishes: SEED.wishes.map(function (w) {
        return Object.assign({}, w, { liked: false, fav: false, mine: false });
      })
    };
  }
  function loadState() {
    var base = seedState();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var p = JSON.parse(raw);
      if (!p || !Array.isArray(p.wishes)) return base;
      base.seq = Number(p.seq) || base.seq;
      base.motion = p.motion === 'reduced' ? 'reduced' : 'auto';
      if (p.draft && typeof p.draft === 'object') {
        base.draft = {
          text: String(p.draft.text || ''), author: String(p.draft.author || ''),
          theme: String(p.draft.theme || ''), at: Number(p.draft.at) || 0
        };
      }
      base.wishes = p.wishes.filter(function (w) { return w && typeof w.text === 'string'; }).map(function (w) {
        return {
          id: String(w.id || ('x' + Math.random().toString(36).slice(2))),
          no: Number(w.no) || 0,
          theme: String(w.theme || 'xinyi'),
          author: String(w.author || '匿名'),
          text: String(w.text),
          createdAt: String(w.createdAt || new Date().toISOString()),
          likes: Math.max(0, Number(w.likes) || 0),
          liked: !!w.liked, fav: !!w.fav, mine: !!w.mine
        };
      });
      return base;
    } catch (err) {
      storageOK = false;
      return base;
    }
  }
  function persist() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function tryPersist() {
    try { persist(); storageOK = true; return true; }
    catch (err) { storageOK = false; return false; }
  }
  var state = loadState();

  /* ---------------- 动效开关 ---------------- */
  function motionOff() { return state.motion === 'reduced' || mqReduce.matches; }
  function applyMotion() {
    document.documentElement.setAttribute('data-motion', motionOff() ? 'reduced' : 'auto');
    var b = $('#motionBtn');
    var manual = state.motion === 'reduced';
    b.setAttribute('aria-pressed', manual ? 'true' : 'false');
    b.querySelector('.icon-btn-label').textContent = manual ? '动效关' : '动效开';
    b.title = manual ? '打开装饰动效' : '关闭装饰动效';
  }

  /* ---------------- 弹窗焦点 ---------------- */
  var dialogOpener = null;
  function openDialog(dlg, opener) {
    dialogOpener = opener && opener.isConnected ? opener : document.activeElement;
    dlg.showModal();
  }
  function bindDialogReturn(dlg) {
    dlg.addEventListener('close', function () {
      if (dialogOpener && dialogOpener.isConnected) dialogOpener.focus();
      dialogOpener = null;
    });
  }

  /* ---------------- 提示条 ---------------- */
  function toast(text, opts) {
    opts = opts || {};
    var box = $('#toasts');
    clearTimeout(toastTimer);
    box.replaceChildren();
    var t = el('div', 'toast' + (opts.kind ? ' is-' + opts.kind : ''));
    t.appendChild(el('span', 'toast-text', text));
    if (opts.actionLabel && opts.onAction) {
      var b = el('button', 'mini-btn', opts.actionLabel);
      b.type = 'button';
      b.appendChild(icon('i-undo', true));
      b.addEventListener('click', function () {
        clearTimeout(toastTimer);
        box.replaceChildren();
        opts.onAction();
      });
      t.appendChild(b);
    }
    box.appendChild(t);
    toastTimer = setTimeout(function () { t.remove(); }, opts.duration || (opts.actionLabel ? 9000 : 3600));
  }

  /* ---------------- 表单：主题筹码 ---------------- */
  function buildThemeChips() {
    var box = $('#themeChips');
    box.replaceChildren();
    THEMES.forEach(function (t) {
      var label = el('label', 'chip');
      var input = document.createElement('input');
      input.type = 'radio'; input.name = 'theme'; input.value = t.id;
      label.appendChild(input);
      label.appendChild(el('span', null, t.name));
      box.appendChild(label);
    });
    box.addEventListener('change', function () {
      hideError('theme');
      scheduleDraft();
    });
  }
  function selectedTheme() {
    var c = document.querySelector('input[name="theme"]:checked');
    return c ? c.value : '';
  }
  function setTheme(id) {
    var c = document.querySelector('input[name="theme"][value="' + id + '"]');
    if (c) c.checked = true;
  }

  /* ---------------- 校验 ---------------- */
  function hideError(which) {
    var map = { wish: '#wishError', theme: '#themeError', author: '#authorError' };
    var n = $(map[which]);
    if (n) { n.hidden = true; n.textContent = ''; }
  }
  function showError(which, msg) {
    var map = { wish: '#wishError', theme: '#themeError', author: '#authorError' };
    var n = $(map[which]);
    if (n) { n.textContent = msg; n.hidden = false; }
  }
  function clearErrors() {
    ['wish', 'theme', 'author'].forEach(hideError);
    $('#formError').hidden = true;
  }
  function showFormError(msg) {
    $('#formErrorText').textContent = msg;
    $('#formError').hidden = false;
  }
  function focusField(which) {
    if (which === 'wish') $('#wishText').focus();
    else if (which === 'author') $('#authorInput').focus();
    else { var c = document.querySelector('input[name="theme"]'); if (c) c.focus(); }
  }
  function updateCounter() {
    var len = $('#wishText').value.trim().length;
    var c = $('#wishCounter');
    c.querySelector('.num').textContent = String(len);
    c.classList.toggle('is-over', len > MAX_TEXT);
  }

  /* ---------------- 草稿 ---------------- */
  function scheduleDraft() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 600);
  }
  function saveDraft() {
    state.draft = {
      text: $('#wishText').value,
      author: $('#authorInput').value,
      theme: selectedTheme(),
      at: Date.now()
    };
    var note = $('#draftNote');
    var empty = !state.draft.text && !state.draft.author;
    if (!tryPersist()) {
      note.textContent = '浏览器禁用了本地存储，内容只留在当前页面';
      note.classList.add('is-warn');
      return;
    }
    note.classList.remove('is-warn');
    if (empty) { note.textContent = '草稿会自动保存'; return; }
    var d = new Date(state.draft.at);
    note.textContent = '草稿已保存 · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  /* ---------------- 统计 ---------------- */
  function totals() {
    var w = state.wishes;
    return {
      wishes: w.length,
      likes: w.reduce(function (s, x) { return s + x.likes; }, 0),
      themes: new Set(w.map(function (x) { return x.theme; })).size,
      favs: w.filter(function (x) { return x.fav; }).length,
      mine: w.filter(function (x) { return x.mine; }).length,
      seed: w.filter(function (x) { return !x.mine; }).length
    };
  }
  function renderStats() {
    var t = totals();
    $$('[data-stat]').forEach(function (n) {
      var k = n.getAttribute('data-stat');
      if (t[k] != null) setNum(n, t[k]);
    });
    setNum($('#wallCount'), t.wishes);
    setNum($('#mineCount'), t.mine);
    setNum($('#favCount'), t.favs);
    $('#nextNo').textContent = pad(state.seq + 1);
  }
  function themeCounts() {
    var counts = {};
    THEMES.forEach(function (t) { counts[t.id] = 0; });
    state.wishes.forEach(function (w) { counts[w.theme] = (counts[w.theme] || 0) + 1; });
    return THEMES.map(function (t) { return { id: t.id, name: t.name, n: counts[t.id] || 0 }; })
      .sort(function (a, b) { return b.n - a.n; });
  }
  function renderDist() {
    var list = themeCounts();
    var total = state.wishes.length;
    var max = list.length ? list[0].n : 0;
    var ul = $('#distList');
    ul.replaceChildren();
    list.forEach(function (item) {
      var li = el('li', 'dist-item');
      li.appendChild(el('span', 'dist-name', item.name));
      var track = el('span', 'dist-track');
      var fill = el('span', 'dist-fill' + (item.n > 0 && item.n === max ? ' is-top' : ''));
      fill.style.width = (total ? Math.round(item.n / total * 100) : 0) + '%';
      track.appendChild(fill);
      li.appendChild(track);
      var val = el('span', 'dist-val');
      var b = el('b', 'num', String(item.n));
      val.appendChild(b);
      val.appendChild(document.createTextNode(' 封 · '));
      var pct = el('span', 'num', String(total ? Math.round(item.n / total * 100) : 0));
      val.appendChild(pct);
      val.appendChild(document.createTextNode('%'));
      li.appendChild(val);
      ul.appendChild(li);
    });
  }
  function renderTable() {
    var body = $('#ledgerBody');
    body.replaceChildren();
    var rows = state.wishes.slice().sort(function (a, b) { return b.no - a.no; });
    if (!rows.length) {
      var tr = el('tr');
      var td = el('td', null, '墙上还没有愿望，写第一封。');
      td.colSpan = 7;
      tr.appendChild(td); body.appendChild(tr);
      return;
    }
    rows.forEach(function (w) {
      var tr = el('tr');
      tr.appendChild(el('td', 'num', '№ ' + pad(w.no)));
      tr.appendChild(el('td', 'num', fmtTime(w.createdAt)));
      tr.appendChild(el('td', null, themeName(w.theme)));
      var a = el('td', 'cell-author', w.author); a.title = w.author;
      tr.appendChild(a);
      tr.appendChild(el('td', 'num', String(w.text.length)));
      tr.appendChild(el('td', 'num', String(w.likes)));
      tr.appendChild(el('td', null, w.fav ? '已收藏' : '—'));
      body.appendChild(tr);
    });
  }

  /* ---------------- 祝福墙 ---------------- */
  function visibleWishes() {
    var list = state.wishes.slice();
    if (filters.theme !== 'all') list = list.filter(function (w) { return w.theme === filters.theme; });
    if (filters.fav) list = list.filter(function (w) { return w.fav; });
    if (filters.sort === 'likes') list.sort(function (a, b) { return b.likes - a.likes || b.no - a.no; });
    else if (filters.sort === 'old') list.sort(function (a, b) { return a.no - b.no; });
    else list.sort(function (a, b) { return b.no - a.no; });
    return list;
  }
  function hashOf(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function cardEl(w, featured) {
    var card = el('article', 'card');
    card.dataset.id = w.id;
    var h = hashOf(w.id);
    card.style.setProperty('--tilt', ((h % 15) / 10 - 0.7).toFixed(2) + 'deg');
    card.style.setProperty('--dy', (h % 3) * 4 + 'px');
    card.style.setProperty('--tape-rot', (((h >> 3) % 13) / 2 - 3).toFixed(1) + 'deg');
    card.style.setProperty('--tape-x', (32 + (h % 36)) + '%');
    if (w.liked) card.classList.add('is-lit');
    if (featured) card.classList.add('is-featured');
    if (w.mine) card.appendChild(el('span', 'card-mine', '我写的'));
    var top = el('div', 'card-top');
    top.appendChild(el('span', 'tag', themeName(w.theme)));
    top.appendChild(el('span', 'card-no', '№ ' + pad(w.no)));
    card.appendChild(top);

    if (featured) {
      var rib = el('p', 'card-ribbon');
      rib.appendChild(icon('i-lantern', true));
      rib.appendChild(el('span', null, '墙上最多人点亮的一封'));
      card.appendChild(rib);
    }

    var p = el('p', 'card-text', w.text);
    if (!expanded[w.id]) p.classList.add('is-clamped');
    card.appendChild(p);

    var ex = el('button', 'expand-btn');
    ex.type = 'button';
    ex.hidden = true;
    ex.setAttribute('aria-expanded', expanded[w.id] ? 'true' : 'false');
    ex.appendChild(el('span', null, expanded[w.id] ? '收起' : '展开全文'));
    ex.appendChild(icon('i-chevron', true));
    card.appendChild(ex);

    var foot = el('div', 'card-foot');
    foot.appendChild(el('span', 'card-author', w.author));
    foot.appendChild(el('span', 'card-time', fmtTime(w.createdAt)));
    card.appendChild(foot);

    var acts = el('div', 'card-actions');
    var like = el('button', 'act-btn like-btn');
    like.type = 'button';
    like.setAttribute('aria-pressed', w.liked ? 'true' : 'false');
    like.setAttribute('aria-label', (w.liked ? '熄灭这盏灯' : '点亮') + '，编号 ' + pad(w.no) + '，当前 ' + w.likes + ' 次');
    like.appendChild(icon('i-lantern', true));
    like.appendChild(el('span', 'num', String(w.likes)));
    like.appendChild(el('span', 'like-word', w.liked ? '已点亮' : '点亮'));
    acts.appendChild(like);

    var fav = el('button', 'act-btn fav-btn');
    fav.type = 'button';
    fav.setAttribute('aria-pressed', w.fav ? 'true' : 'false');
    fav.appendChild(icon('i-bookmark', true));
    fav.appendChild(el('span', null, w.fav ? '已收藏' : '收藏'));
    acts.appendChild(fav);

    if (w.mine) {
      var del = el('button', 'act-btn del-btn');
      del.type = 'button';
      del.appendChild(icon('i-trash', true));
      del.appendChild(el('span', null, '撤回'));
      acts.appendChild(del);
    }
    card.appendChild(acts);
    return card;
  }
  /* 墙面排布：先算展开按钮，再按每张纸片的真实高度占行，短卡下面不留空洞 */
  var ROW_UNIT = 2, V_GAP = 24;
  function layoutWall() {
    var cards = $$('#cards .card');
    if (!cards.length) return;
    var needs = cards.map(function (c) {
      var p = c.querySelector('.card-text');
      return p ? p.scrollHeight - p.clientHeight > 2 : false;
    });
    cards.forEach(function (c, i) {
      var btn = c.querySelector('.expand-btn');
      if (btn) btn.hidden = !(needs[i] || expanded[c.dataset.id]);
    });
    var heights = cards.map(function (c) { return c.offsetHeight; });
    cards.forEach(function (c, i) {
      c.style.setProperty('--span', Math.ceil((heights[i] + V_GAP) / ROW_UNIT));
    });
  }
  function measureClamp() { layoutWall(); }
  function renderWall(focus) {
    var list = visibleWishes();
    var box = $('#cards');
    var top = null;
    if (list.length >= 4 && filters.theme === 'all' && !filters.fav && list[0].likes > 0) {
      var maxLikes = list.reduce(function (m, w) { return Math.max(m, w.likes); }, 0);
      if (list[0].likes === maxLikes) top = list[0];
    }
    box.replaceChildren.apply(box, list.map(function (w) {
      return cardEl(w, !!(top && top.id === w.id));
    }));
    $('#wallEmpty').hidden = list.length > 0;
    measureClamp();
    if (focus) {
      var target = box.querySelector('.card[data-id="' + focus.id + '"] ' + focus.sel);
      if (target) target.focus();
      else $('#favOnlyBtn').focus();
    }
  }
  function renderAll() {
    renderStats(); renderDist(); renderTable(); renderWall();
    syncToolbar();
    checkTableScroll();
  }
  function syncToolbar() {
    $$('#filterChips .filter-chip').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.theme === filters.theme ? 'true' : 'false');
    });
    $('#sortSel').value = filters.sort;
    $('#favOnlyBtn').setAttribute('aria-pressed', filters.fav ? 'true' : 'false');
  }
  function buildFilterChips() {
    var box = $('#filterChips');
    box.replaceChildren();
    [{ id: 'all', name: '全部' }].concat(THEMES).forEach(function (t) {
      var b = el('button', 'filter-chip', t.name);
      b.type = 'button';
      b.dataset.theme = t.id;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        filters.theme = t.id;
        writeHash(); syncToolbar(); renderWall();
      });
      box.appendChild(b);
    });
  }

  /* ---------------- URL 状态 ---------------- */
  function readHash() {
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf('=') < 0) return;
    var p = new URLSearchParams(h);
    var t = p.get('theme') || 'all';
    filters.theme = (t === 'all' || THEMES.some(function (x) { return x.id === t; })) ? t : 'all';
    var s = p.get('sort') || 'new';
    filters.sort = ['new', 'likes', 'old'].indexOf(s) >= 0 ? s : 'new';
    filters.fav = p.get('fav') === '1';
  }
  function writeHash() {
    var p = new URLSearchParams();
    if (filters.theme !== 'all') p.set('theme', filters.theme);
    if (filters.sort !== 'new') p.set('sort', filters.sort);
    if (filters.fav) p.set('fav', '1');
    var s = p.toString();
    try { history.replaceState(null, '', s ? '#' + s : '#'); } catch (e) { /* file:// 下忽略 */ }
  }

  /* ---------------- 卡片操作 ---------------- */
  function findWish(id) {
    for (var i = 0; i < state.wishes.length; i++) if (state.wishes[i].id === id) return state.wishes[i];
    return null;
  }
  function toggleLike(id) {
    var w = findWish(id); if (!w) return;
    var before = { liked: w.liked, likes: w.likes };
    w.liked = !w.liked;
    w.likes = Math.max(0, w.likes + (w.liked ? 1 : -1));
    if (!tryPersist()) {
      w.liked = before.liked; w.likes = before.likes;
      toast('没能保存这次点亮，请再试一次。', { kind: 'warn' });
      return;
    }
    renderStats(); renderTable();
    if (filters.sort === 'likes') renderWall({ id: id, sel: '.like-btn' });
    else {
      var card = $('#cards .card[data-id="' + id + '"]');
      if (card) {
        var btn = card.querySelector('.like-btn');
        btn.setAttribute('aria-pressed', w.liked ? 'true' : 'false');
        btn.setAttribute('aria-label', (w.liked ? '熄灭这盏灯' : '点亮') + '，编号 ' + pad(w.no) + '，当前 ' + w.likes + ' 次');
        btn.querySelector('.num').textContent = String(w.likes);
        btn.querySelector('.like-word').textContent = w.liked ? '已点亮' : '点亮';
        card.classList.toggle('is-lit', w.liked);
      }
    }
    pulse($('#cards .card[data-id="' + id + '"] .like-btn'), w.liked ? '+1' : '−1', !w.liked);
    toast(w.liked ? '已为 № ' + pad(w.no) + ' 点亮一盏灯，再点一次可熄灭。' : '已熄灭 № ' + pad(w.no) + ' 的灯。', { kind: w.liked ? 'ok' : '' });
  }
  function toggleFav(id) {
    var w = findWish(id); if (!w) return;
    var before = w.fav;
    w.fav = !w.fav;
    if (!tryPersist()) {
      w.fav = before;
      toast('没能保存这次收藏，请再试一次。', { kind: 'warn' });
      return;
    }
    renderStats(); renderTable();
    if (filters.fav) renderWall({ id: id, sel: '.fav-btn' });
    else {
      var card = $('#cards .card[data-id="' + id + '"]');
      if (card) {
        var btn = card.querySelector('.fav-btn');
        btn.setAttribute('aria-pressed', w.fav ? 'true' : 'false');
        btn.querySelector('span').textContent = w.fav ? '已收藏' : '收藏';
      }
    }
    pulse($('#cards .card[data-id="' + id + '"] .fav-btn'));
    toast(w.fav ? '已收藏 № ' + pad(w.no) + '，可在「只看收藏」里回看。' : '已取消收藏 № ' + pad(w.no) + '。', { kind: w.fav ? 'ok' : '' });
  }
  function removeWish(id) {
    var idx = state.wishes.findIndex(function (w) { return w.id === id; });
    if (idx < 0) return;
    var backup = clone(state.wishes[idx]);
    state.wishes.splice(idx, 1);
    if (!tryPersist()) {
      state.wishes.splice(idx, 0, backup);
      toast('没能撤回，请再试一次。', { kind: 'warn' });
      return;
    }
    delete expanded[id];
    renderAll();
    toast('已撤回 № ' + pad(backup.no) + '。', {
      actionLabel: '撤销',
      onAction: function () {
        state.wishes.splice(Math.min(idx, state.wishes.length), 0, backup);
        if (!tryPersist()) { state.wishes.splice(idx, 1); toast('没能撤销，请再试一次。', { kind: 'warn' }); return; }
        renderAll();
        toast('已恢复 № ' + pad(backup.no) + '。', { kind: 'ok' });
      }
    });
  }

  /* ---------------- 投递 ---------------- */
  function setBusy(on) {
    var btn = $('#submitBtn');
    btn.disabled = on;
    btn.classList.toggle('is-busy', on);
    $('#letterForm').inert = on;
    $('.letter-wrap').setAttribute('aria-busy', on ? 'true' : 'false');
    $('#submitText').textContent = on ? '正在封缄…' : '封缄并投递到祝福墙';
  }
  function showStage() {
    var st = $('#stage');
    st.hidden = false;
    st.classList.remove('s0', 's1', 's2');
    $$('#stageSteps li').forEach(function (li) { li.className = ''; });
  }
  function hideStage() { $('#stage').hidden = true; }
  function markStep(i, done) {
    var li = $('#stageSteps li[data-step="' + i + '"]');
    if (!li) return;
    li.className = done ? 'is-done' : 'is-active';
    if (!done) $('#stage').classList.add('s' + i);
  }

  /* 操作反馈：图标弹跳与 +1 / −1 浮字（减少动效时跳过） */
  function pulse(btn, deltaText, minus) {
    if (!btn || motionOff()) return;
    btn.classList.remove('pop');
    void btn.offsetWidth;
    btn.classList.add('pop');
    btn.addEventListener('animationend', function onEnd() {
      btn.classList.remove('pop');
      btn.removeEventListener('animationend', onEnd);
    });
    if (!deltaText) return;
    var d = el('span', 'delta' + (minus ? ' is-minus' : ''), deltaText);
    d.setAttribute('aria-hidden', 'true');
    btn.appendChild(d);
    d.addEventListener('animationend', function () { d.remove(); });
    setTimeout(function () { if (d.isConnected) d.remove(); }, 950);
  }

  /* 数字变化时轻微跳动 */
  function setNum(node, value) {
    if (!node) return;
    var next = String(value);
    if (node.textContent === next) return;
    node.textContent = next;
    if (motionOff()) return;
    node.classList.remove('tick');
    void node.offsetWidth;
    node.classList.add('tick');
    node.addEventListener('animationend', function onTick() {
      node.classList.remove('tick');
      node.removeEventListener('animationend', onTick);
    });
  }

  async function deliver() {
    clearErrors();
    var text = $('#wishText').value.trim();
    var author = $('#authorInput').value.trim();
    var theme = selectedTheme();
    var errs = [];
    if (!text) errs.push(['wish', '先写一句愿望，再封缄投递。']);
    else if (text.length < MIN_TEXT) errs.push(['wish', '愿望至少 ' + MIN_TEXT + ' 个字，现在 ' + text.length + ' 字。']);
    else if (text.length > MAX_TEXT) errs.push(['wish', '愿望最多 ' + MAX_TEXT + ' 字，现在 ' + text.length + ' 字，删掉 ' + (text.length - MAX_TEXT) + ' 字再投递。']);
    if (!theme) errs.push(['theme', '选一个主题，方便在墙上归类。']);
    if (!author) errs.push(['author', '留个署名，或点「匿名」。']);
    else if (author.length > MAX_AUTHOR) errs.push(['author', '署名最多 ' + MAX_AUTHOR + ' 个字，现在 ' + author.length + ' 字。']);
    if (errs.length) {
      errs.forEach(function (e) { showError(e[0], e[1]); });
      focusField(errs[0][0]);
      return;
    }

    busy = true; setBusy(true); showStage();
    var step = motionOff() ? 90 : 430;
    for (var i = 0; i < 3; i++) {
      markStep(i, false);
      await wait(step);
      markStep(i, true);
    }

    var w = {
      id: 'w' + Date.now().toString(36),
      no: state.seq + 1,
      theme: theme, author: author, text: text,
      createdAt: new Date().toISOString(),
      likes: 0, liked: false, fav: false, mine: true
    };
    var backup = clone(state);
    state.wishes.unshift(w);
    state.seq = w.no;
    state.draft = { text: '', author: '', theme: '', at: 0 };
    if (!tryPersist()) {
      state = backup;
      hideStage(); busy = false; setBusy(false);
      $('#submitText').textContent = '重试投递';
      showFormError('这封信没能贴上墙，信笺内容已经保留，可以直接重试。');
      return;
    }

    lastCreated = w;
    hideStage(); busy = false; setBusy(false);
    $('#wishText').value = '';
    $('#authorInput').value = '';
    var checked = document.querySelector('input[name="theme"]:checked');
    if (checked) checked.checked = false;
    updateCounter();
    $('#draftNote').textContent = '草稿会自动保存';
    $('#inspireBar').hidden = true;
    filters.theme = 'all'; filters.fav = false; filters.sort = 'new';
    writeHash();
    renderAll();
    showResult(w);
    var card = $('#cards .card[data-id="' + w.id + '"]');
    if (card) card.classList.add('is-new');
    toast('№ ' + pad(w.no) + ' 已贴上祝福墙。', { kind: 'ok' });
  }

  function showResult(w) {
    $('#letterForm').hidden = true;
    $('#result').hidden = false;
    $('#resultSub').textContent = '第 ' + w.no + ' 封 · 已贴上墙 · ' + fmtTime(w.createdAt);
    $('#rcNo').textContent = '№ ' + pad(w.no);
    $('#rcText').textContent = w.text;
    $('#rcTheme').textContent = themeName(w.theme);
    $('#rcLen').textContent = String(w.text.length);
    $('#rcTime').textContent = fmtTime(w.createdAt);
    $('#rcAuthor').textContent = w.author;
    var mini = $('#miniCard');
    mini.replaceChildren();
    var top = el('div', 'card-top');
    top.appendChild(el('span', 'tag', themeName(w.theme)));
    top.appendChild(el('span', 'card-no', '№ ' + pad(w.no)));
    mini.appendChild(top);
    mini.appendChild(el('p', 'card-text', w.text));
    var foot = el('div', 'card-foot');
    foot.appendChild(el('span', 'card-author', w.author));
    foot.appendChild(el('span', 'card-time', fmtTime(w.createdAt)));
    mini.appendChild(foot);
    $('#submitText').textContent = '封缄并投递到祝福墙';
    var heading = $('.result-title');
    if (heading) heading.focus({ preventScroll: true });
    var box = $('#result').getBoundingClientRect();
    if (box.bottom > window.innerHeight - 8) {
      $('#result').scrollIntoView({ behavior: motionOff() ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function backToForm() {
    $('#result').hidden = true;
    $('#letterForm').hidden = false;
    $('#wishText').focus();
  }

  /* ---------------- 画布分享图 ---------------- */
  function newCanvas(W, H) {
    var c = document.createElement('canvas');
    var s = 2;
    c.width = W * s; c.height = H * s;
    var x = c.getContext('2d');
    x.scale(s, s);
    x.textBaseline = 'alphabetic';
    return { c: c, x: x, W: W, H: H };
  }
  function wrap(x, text, maxW, maxLines) {
    var lines = [], line = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      var test = line + ch;
      if (x.measureText(test).width > maxW && line) { lines.push(line); line = ch; }
      else line = test;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, Math.max(0, lines[maxLines - 1].length - 1)) + '…';
    }
    return lines;
  }
  function paperBase(g, title, sub) {
    var x = g.x;
    x.fillStyle = '#FDFBF7'; x.fillRect(0, 0, g.W, g.H);
    x.strokeStyle = '#C0392B'; x.lineWidth = 2; x.strokeRect(20, 20, g.W - 40, g.H - 40);
    x.strokeStyle = '#E0D3C0'; x.lineWidth = 1; x.strokeRect(28, 28, g.W - 56, g.H - 56);
    x.fillStyle = '#3B1818';
    x.font = '600 30px "Songti SC","STSong",serif';
    x.fillText(title, 56, 92);
    x.fillStyle = '#6E4A3C';
    x.font = '14px "PingFang SC","Microsoft YaHei",sans-serif';
    x.fillText(sub, 56, 120);
    x.strokeStyle = '#E0D3C0';
    x.beginPath(); x.moveTo(56, 142); x.lineTo(g.W - 56, 142); x.stroke();
  }
  function waxStamp(x, cx, cy, r, label) {
    x.save();
    x.fillStyle = '#C0392B';
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(253,251,247,.85)'; x.lineWidth = 2;
    x.beginPath(); x.arc(cx, cy, r - 8, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#FDFBF7';
    x.font = '600 18px "Songti SC","STSong",serif';
    x.textAlign = 'center';
    x.fillText(label, cx, cy + 6);
    x.restore();
    x.textAlign = 'left';
  }
  function footNote(g, text) {
    var x = g.x;
    x.fillStyle = '#6E4A3C';
    x.font = '12px "PingFang SC","Microsoft YaHei",sans-serif';
    x.fillText(text, 56, g.H - 56);
  }
  function receiptCanvas(w) {
    var probe = newCanvas(720, 200).x;
    probe.font = '26px "Kaiti SC","STKaiti","Songti SC",serif';
    var lines = wrap(probe, w.text, 720 - 120, 11);
    var lastLine = 196 + (lines.length - 1) * 44;
    var authorY = lastLine + 46;
    var dashY = authorY + 34;
    var metaY = dashY + 34;
    var sealCy = metaY + 40 + 96;
    var need = sealCy + 54 + 64;
    var H = Math.max(620, need);
    var extra = H - need;
    dashY += extra; metaY += extra; sealCy += extra;
    var g = newCanvas(720, H), x = g.x;
    paperBase(g, '许愿回执', '2026 新年许愿书 · 匿名祝福墙');
    x.fillStyle = '#C0392B';
    x.font = '16px "Songti SC","STSong",serif';
    x.textAlign = 'right';
    x.fillText('№ ' + pad(w.no), g.W - 56, 92);
    x.textAlign = 'left';

    x.fillStyle = '#3B1818';
    x.font = '26px "Kaiti SC","STKaiti","Songti SC",serif';
    var y = 196;
    lines.forEach(function (ln) { x.fillText(ln, 60, y); y += 44; });
    x.font = '20px "Kaiti SC","STKaiti","Songti SC",serif';
    x.fillStyle = '#6E4A3C';
    x.textAlign = 'right';
    x.fillText('—— ' + w.author, g.W - 60, authorY);
    x.textAlign = 'left';

    x.strokeStyle = '#E0D3C0';
    x.setLineDash([5, 5]);
    x.beginPath(); x.moveTo(56, dashY); x.lineTo(g.W - 56, dashY); x.stroke();
    x.setLineDash([]);
    var meta = [['主题', themeName(w.theme)], ['字数', w.text.length + ' 字'], ['投递', fmtTime(w.createdAt)], ['署名', w.author]];
    meta.forEach(function (m, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var mx = 60 + col * 300, my = metaY + row * 40;
      x.fillStyle = '#6E4A3C';
      x.font = '14px "PingFang SC","Microsoft YaHei",sans-serif';
      x.fillText(m[0], mx, my);
      x.fillStyle = '#3B1818';
      x.font = '16px "PingFang SC","Microsoft YaHei",sans-serif';
      x.fillText(String(m[1]), mx + 52, my);
    });
    waxStamp(x, g.W - 130, sealCy, 54, '已投递');
    footNote(g, '2026 新年许愿书 · 匿名祝福墙');
    return g.c;
  }
  function overviewCanvas() {
    var g = newCanvas(720, 1000), x = g.x;
    var t = totals();
    paperBase(g, '祝福墙概览', '2026 新年许愿书 · ' + fmtTime(new Date().toISOString()));
    var stats = [['墙上愿望', t.wishes, '封'], ['被点亮', t.likes, '次'], ['我的收藏', t.favs, '封'], ['我写的', t.mine, '封']];
    stats.forEach(function (s, i) {
      var sx = 60 + (i % 2) * 310, sy = 200 + Math.floor(i / 2) * 92;
      x.fillStyle = '#6E4A3C';
      x.font = '13px "PingFang SC","Microsoft YaHei",sans-serif';
      x.fillText(s[0], sx, sy);
      x.fillStyle = '#3B1818';
      x.font = '600 40px "Songti SC","STSong",serif';
      x.fillText(String(s[1]), sx, sy + 46);
      var wNum = x.measureText(String(s[1])).width;
      x.fillStyle = '#6E4A3C';
      x.font = '14px "PingFang SC","Microsoft YaHei",sans-serif';
      x.fillText(s[2], sx + wNum + 8, sy + 46);
    });
    x.fillStyle = '#3B1818';
    x.font = '600 20px "Songti SC","STSong",serif';
    x.fillText('主题分布', 60, 430);
    var counts = themeCounts();
    var max = counts.length ? counts[0].n : 0;
    counts.forEach(function (c, i) {
      var by = 466 + i * 38;
      x.fillStyle = '#3B1818';
      x.font = '15px "PingFang SC","Microsoft YaHei",sans-serif';
      x.fillText(c.name, 60, by + 5);
      x.fillStyle = '#F0E7DA';
      x.fillRect(110, by - 9, 420, 12);
      x.fillStyle = (c.n > 0 && c.n === max) ? '#C0392B' : '#8A5A44';
      var wpx = t.wishes ? Math.round(c.n / t.wishes * 420) : 0;
      x.fillRect(110, by - 9, wpx, 12);
      x.fillStyle = '#6E4A3C';
      x.font = '14px "PingFang SC","Microsoft YaHei",sans-serif';
      x.fillText(c.n + ' 封 · ' + (t.wishes ? Math.round(c.n / t.wishes * 100) : 0) + '%', 545, by + 5);
    });
    x.fillStyle = '#3B1818';
    x.font = '600 20px "Songti SC","STSong",serif';
    x.fillText('最近三封', 60, 740);
    var recent = state.wishes.slice().sort(function (a, b) { return b.no - a.no; }).slice(0, 3);
    var ry = 776;
    x.font = '18px "Kaiti SC","STKaiti","Songti SC",serif';
    recent.forEach(function (w) {
      var ln = wrap(x, '№ ' + pad(w.no) + '　' + w.text, g.W - 120, 1)[0] || '';
      x.fillStyle = '#3B1818';
      x.fillText(ln, 60, ry);
      ry += 34;
    });
    if (!recent.length) {
      x.fillStyle = '#6E4A3C';
      x.fillText('墙上还没有愿望。', 60, ry);
    }
    footNote(g, '2026 新年许愿书 · 匿名祝福墙');
    return g.c;
  }
  function download(canvas, name) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) { reject(new Error('no blob')); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        resolve();
      }, 'image/png');
    });
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* 继续降级 */ }
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      if (ok) return true;
    } catch (e) { /* 继续降级 */ }
    $('#copyArea').value = text;
    openDialog($('#copyDialog'), document.activeElement);
    $('#copyArea').focus();
    $('#copyArea').select();
    return false;
  }
  function wishCopyText(w) {
    return '【2026 新年许愿书】' + w.text + ' —— ' + w.author + '（' + themeName(w.theme) + ' · 2026 新年许愿书）';
  }
  function overviewCopyText() {
    var t = totals();
    var counts = themeCounts().filter(function (c) { return c.n > 0; })
      .map(function (c) { return c.name + ' ' + c.n + ' 封'; }).join('、');
    return '【2026 新年许愿书 · 匿名祝福墙】共 ' + t.wishes + ' 封愿望，' + t.likes + ' 次点亮，我写了 ' + t.mine +
      ' 封、收藏 ' + t.favs + ' 封。主题分布：' + (counts || '暂无');
  }

  /* ---------------- 宽表滚动提示 ---------------- */
  function checkTableScroll() {
    var box = $('#tableScroll');
    $('#scrollHint').hidden = box.scrollWidth - box.clientWidth < 8;
  }

  /* ---------------- 事件绑定 ---------------- */
  function bind() {
    $('#letterForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      deliver();
    });
    $('#wishText').addEventListener('input', function () { updateCounter(); hideError('wish'); scheduleDraft(); });
    $('#authorInput').addEventListener('input', function () { hideError('author'); scheduleDraft(); });
    $('#anonBtn').addEventListener('click', function () {
      $('#authorInput').value = '匿名';
      hideError('author'); saveDraft();
      toast('署名已填「匿名」，墙上只显示这个称呼。');
    });
    $('#clearBtn').addEventListener('click', function () {
      var prev = { text: $('#wishText').value, author: $('#authorInput').value, theme: selectedTheme() };
      if (!prev.text && !prev.author && !prev.theme) { toast('信笺已经是空的。'); return; }
      $('#wishText').value = ''; $('#authorInput').value = '';
      var c = document.querySelector('input[name="theme"]:checked'); if (c) c.checked = false;
      clearErrors(); updateCounter(); saveDraft();
      toast('信笺已清空。', {
        actionLabel: '撤销',
        onAction: function () {
          $('#wishText').value = prev.text; $('#authorInput').value = prev.author;
          if (prev.theme) setTheme(prev.theme);
          updateCounter(); saveDraft();
        }
      });
    });

    $('#inspireBtn').addEventListener('click', async function () {
      if (inspireBusy) return;
      inspireBusy = true;
      var btn = $('#inspireBtn');
      btn.disabled = true;
      $('#inspireBtnText').textContent = '抽取中…';
      await wait(motionOff() ? 60 : 420);
      var i = Math.floor(Math.random() * SEED.inspirations.length);
      if (i === lastInspire) i = (i + 1) % SEED.inspirations.length;
      lastInspire = i;
      $('#inspireText').textContent = SEED.inspirations[i];
      $('#inspireBar').hidden = false;
      $('#inspireBtnText').textContent = '换一句灵感';
      btn.disabled = false;
      inspireBusy = false;
    });
    $('#useInspire').addEventListener('click', function () {
      var prev = $('#wishText').value;
      $('#wishText').value = $('#inspireText').textContent;
      updateCounter(); hideError('wish'); saveDraft();
      $('#inspireBar').hidden = true;
      if (prev.trim()) {
        toast('灵感已填入信笺，原内容被替换。', {
          actionLabel: '撤销',
          onAction: function () { $('#wishText').value = prev; updateCounter(); saveDraft(); }
        });
      } else toast('灵感已填入信笺，可以改成自己的话。', { kind: 'ok' });
      $('#wishText').focus();
    });
    $('#closeInspire').addEventListener('click', function () { $('#inspireBar').hidden = true; });

    $('#cards').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var card = e.target.closest('.card');
      if (!card) return;
      var id = card.dataset.id;
      if (btn.classList.contains('like-btn')) toggleLike(id);
      else if (btn.classList.contains('fav-btn')) toggleFav(id);
      else if (btn.classList.contains('del-btn')) removeWish(id);
      else if (btn.classList.contains('expand-btn')) {
        expanded[id] = !expanded[id];
        var p = card.querySelector('.card-text');
        p.classList.toggle('is-clamped', !expanded[id]);
        btn.setAttribute('aria-expanded', expanded[id] ? 'true' : 'false');
        btn.querySelector('span').textContent = expanded[id] ? '收起' : '展开全文';
        layoutWall();
      }
    });

    $('#sortSel').addEventListener('change', function () {
      filters.sort = this.value; writeHash(); renderWall();
    });
    $('#favOnlyBtn').addEventListener('click', function () {
      filters.fav = !filters.fav; writeHash(); syncToolbar(); renderWall();
    });
    $('#clearFilterBtn').addEventListener('click', function () {
      filters = { theme: 'all', sort: 'new', fav: false };
      writeHash(); syncToolbar(); renderWall();
    });
    window.addEventListener('hashchange', function () {
      var h = location.hash.replace(/^#/, '');
      if (h.indexOf('=') < 0) return;
      readHash(); syncToolbar(); renderWall();
    });
    var layoutTimer = null;
    window.addEventListener('resize', function () {
      checkTableScroll();
      clearTimeout(layoutTimer);
      layoutTimer = setTimeout(layoutWall, 140);
    });

    $('#againBtn').addEventListener('click', backToForm);
    $('#gotoWallBtn').addEventListener('click', function () {
      if (!lastCreated) return;
      filters = { theme: 'all', sort: 'new', fav: false };
      writeHash(); syncToolbar(); renderWall();
      var card = $('#cards .card[data-id="' + lastCreated.id + '"]');
      if (!card) return;
      card.scrollIntoView({ behavior: motionOff() ? 'auto' : 'smooth', block: 'center' });
      card.classList.add('is-flash');
      var b = card.querySelector('.like-btn'); if (b) b.focus({ preventScroll: true });
      setTimeout(function () { card.classList.remove('is-flash'); }, 2200);
    });

    $('#saveReceiptBtn').addEventListener('click', async function () {
      if (shareBusy || !lastCreated) return;
      shareBusy = true;
      var btn = $('#saveReceiptBtn');
      btn.disabled = true;
      $('#saveReceiptText').textContent = '生成中…';
      await wait(80);
      try {
        await download(receiptCanvas(lastCreated), '许愿回执-' + pad(lastCreated.no) + '.png');
        toast('回执图已生成并下载。', { kind: 'ok' });
      } catch (err) {
        toast('回执图生成失败，请再点一次重试。', { kind: 'warn' });
      } finally {
        btn.disabled = false;
        $('#saveReceiptText').textContent = '保存许愿回执图';
        shareBusy = false;
      }
    });
    $('#copyWishBtn').addEventListener('click', async function () {
      if (!lastCreated) return;
      var ok = await copyText(wishCopyText(lastCreated));
      if (ok) toast('祝福文案已复制到剪贴板。', { kind: 'ok' });
    });
    $('#saveOverviewBtn').addEventListener('click', async function () {
      if (shareBusy) return;
      shareBusy = true;
      var btn = $('#saveOverviewBtn');
      btn.disabled = true;
      $('#saveOverviewText').textContent = '生成中…';
      await wait(80);
      try {
        await download(overviewCanvas(), '祝福墙概览.png');
        toast('概览图已生成并下载。', { kind: 'ok' });
      } catch (err) {
        toast('概览图生成失败，请再点一次重试。', { kind: 'warn' });
      } finally {
        btn.disabled = false;
        $('#saveOverviewText').textContent = '保存祝福墙概览图';
        shareBusy = false;
      }
    });
    $('#copyOverviewBtn').addEventListener('click', async function () {
      var ok = await copyText(overviewCopyText());
      if (ok) toast('概览文案已复制到剪贴板。', { kind: 'ok' });
    });
    $('#copyClose').addEventListener('click', function () { $('#copyDialog').close(); });

    $('#motionBtn').addEventListener('click', function () {
      state.motion = state.motion === 'reduced' ? 'auto' : 'reduced';
      if (!tryPersist()) toast('浏览器禁用了本地存储，动效设置只在当前页面生效。', { kind: 'warn' });
      applyMotion();
    });
    mqReduce.addEventListener('change', applyMotion);

    function openReset(ev) {
      var t = totals();
      $('#resetDialogNote').textContent = '墙上现在有 ' + t.wishes + ' 封愿望（我写的 ' + t.mine + ' 封）、' +
        t.likes + ' 次点亮、' + t.favs + ' 封收藏。';
      openDialog($('#resetDialog'), (ev && ev.currentTarget) || document.activeElement);
    }
    $('#resetBtn').addEventListener('click', openReset);
    $('#resetBtn2').addEventListener('click', openReset);
    $('#resetCancel').addEventListener('click', function () { $('#resetDialog').close(); });
    $('#resetConfirm').addEventListener('click', function () {
      var backup = clone(state);
      var motion = state.motion;
      state = seedState();
      state.motion = motion;
      if (!tryPersist()) {
        state = backup;
        $('#resetDialog').close();
        toast('没能重置，请再试一次。', { kind: 'warn' });
        return;
      }
      expanded = {};
      lastCreated = null;
      $('#result').hidden = true;
      $('#letterForm').hidden = false;
      $('#wishText').value = ''; $('#authorInput').value = '';
      updateCounter(); clearErrors();
      $('#draftNote').textContent = '草稿会自动保存';
      $('#inspireBar').hidden = true;
      filters = { theme: 'all', sort: 'new', fav: false };
      writeHash(); renderAll(); applyMotion();
      $('#resetDialog').close();
      toast('祝福墙已恢复成最初的样子。', {
        kind: 'ok',
        actionLabel: '撤销',
        onAction: function () {
          state = backup;
          if (!tryPersist()) { toast('没能撤销，请再试一次。', { kind: 'warn' }); return; }
          $('#wishText').value = state.draft.text || '';
          $('#authorInput').value = state.draft.author || '';
          if (state.draft.theme) setTheme(state.draft.theme);
          updateCounter(); renderAll(); applyMotion();
          toast('已恢复到重置前的样子。', { kind: 'ok' });
        }
      });
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    buildThemeChips();
    buildFilterChips();
    bindDialogReturn($('#resetDialog'));
    bindDialogReturn($('#copyDialog'));
    readHash();
    applyMotion();
    if (state.draft.text) $('#wishText').value = state.draft.text;
    if (state.draft.author) $('#authorInput').value = state.draft.author;
    if (state.draft.theme) setTheme(state.draft.theme);
    updateCounter();
    if (state.draft.at && (state.draft.text || state.draft.author)) {
      var d = new Date(state.draft.at);
      $('#draftNote').textContent = '草稿已保存 · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    bind();
    renderAll();
    if (!storageOK) {
      $('#draftNote').textContent = '浏览器禁用了本地存储，内容只留在当前页面';
      $('#draftNote').classList.add('is-warn');
      toast('浏览器禁用了本地存储，这次写下的内容只保留在当前页面。', { kind: 'warn', duration: 7000 });
    }
    document.fonts && document.fonts.ready && document.fonts.ready.then(layoutWall);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
