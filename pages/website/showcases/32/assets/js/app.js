/*
 * 雨夜电台 · 乐评金句与治愈系氛围展示页
 * 纯前端实现：数据来自 data.js；收藏、已读、草稿、记录与筛选只写入本机 localStorage，
 * 不上传任何服务器，也没有线上统计。唱片只是视觉，没有音频。
 */
(function () {
  'use strict';

  var DATA = window.LX_DATA;
  if (!DATA || !Array.isArray(DATA.quotes) || !DATA.quotes.length) return;

  var NS = 'lx-rainy-radio:v1:';
  var KEY = {
    favorites: NS + 'favorites',
    read: NS + 'read',
    current: NS + 'current',
    filter: NS + 'filter',
    draft: NS + 'draft',
    records: NS + 'records',
    motion: NS + 'motion'
  };

  var MOODS = DATA.moods.slice();
  var ALL = 'all';

  /* 每种情绪一张胶片剧照（AI 生成的虚构场景） */
  var STILLS = {
    '治愈': {
      key: 'heal',
      pos: 'center 45%',
      alt: '雨夜街景：一盏暖橘色路灯照着湿漉漉的路面，远处有一座空的公交站亭，画面中没有人物'
    },
    '怀旧': {
      key: 'nostalgia',
      pos: 'center 58%',
      alt: '雨夜的窗边：木桌上放着一盒旧磁带和一条胶片，窗外玻璃上挂着雨珠，左侧一盏暖橘色台灯'
    },
    '孤独': {
      key: 'solitude',
      pos: 'center 50%',
      alt: '雨夜的人行道：一盏路灯下的空长椅，湿漉漉的路面映出暖橘色的光，画面中没有人物'
    },
    '温柔': {
      key: 'tender',
      pos: 'center 45%',
      alt: '雨夜的门廊：一把收起的雨伞靠在门边，门里透出暖橘色的光，地面有积水倒影'
    },
    '释然': {
      key: 'release',
      pos: 'center 50%',
      alt: '雨刚停的街道：湿路面映着路灯的暖光，云层间露出一小片较亮的夜空，画面中没有人物'
    }
  };
  var FONT_DISPLAY = '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", serif';
  var FONT_BODY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  var FONT_NUM = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
  var HEART_SVG = '<svg class="icon icon-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>';

  var state = {
    filter: ALL,
    currentId: DATA.quotes[0].id,
    favorites: [],
    read: [],
    records: [],
    draft: { song: '', mood: MOODS[0], quote: '', author: '' },
    motion: true
  };

  var pending = { stage: false, submit: false, share: false };
  var reducedMotion = false;
  var lastStageAction = null;
  var lastSubmitData = null;
  var lastShareAction = null;
  var toastTimer = null;
  var draftTimer = null;
  var modalState = { onConfirm: null, returnTo: null };

  var els = {};

  /* ---------------- 工具 ---------------- */
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function isStr(v, max) {
    return typeof v === 'string' && v.length <= max;
  }

  function validMood(m) {
    return MOODS.indexOf(m) !== -1;
  }

  function keepFocus(container, fn) {
    var active = document.activeElement;
    var key = active && container.contains(active) ? active.getAttribute('data-key') : null;
    fn();
    if (key) {
      var next = container.querySelector('[data-key="' + key + '"]');
      if (next) next.focus();
    }
  }

  /* ---------------- 本机存储 ---------------- */
  var storage = (function () {
    var ok = false;
    try {
      var probe = NS + 'probe';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      ok = true;
    } catch (e) {
      ok = false;
    }
    return {
      ok: ok,
      get: function (key, fallback) {
        try {
          var raw = window.localStorage.getItem(key);
          if (raw === null) return fallback;
          var value = JSON.parse(raw);
          return value === null || value === undefined ? fallback : value;
        } catch (e) {
          return fallback;
        }
      },
      set: function (key, value) {
        window.localStorage.setItem(key, JSON.stringify(value));
      },
      remove: function (key) {
        try {
          window.localStorage.removeItem(key);
        } catch (e) {
          /* 忽略：重置时删不掉也不影响本次内存状态 */
        }
      }
    };
  })();

  function persist(name, value) {
    if (window.frameElement?.hasAttribute('data-motion-cover')) return;
    storage.set(KEY[name], value);
  }

  /* ---------------- 金句库（内置 10 条 + 我写的） ---------------- */
  function library() {
    return DATA.quotes.concat(state.records);
  }

  function byId(id) {
    var all = library();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function pool() {
    var all = library();
    if (state.filter === ALL) return all;
    return all.filter(function (q) {
      return q.mood === state.filter;
    });
  }

  function indexInPool(id) {
    var p = pool();
    for (var i = 0; i < p.length; i++) {
      if (p[i].id === id) return i;
    }
    return -1;
  }

  function isFav(id) {
    return state.favorites.indexOf(id) !== -1;
  }

  /* ---------------- 读取本机状态 ---------------- */
  function loadState() {
    var recs = storage.get(KEY.records, []);
    if (!Array.isArray(recs)) recs = [];
    state.records = recs
      .filter(function (r) {
        return (
          r &&
          typeof r.id === 'string' &&
          r.id.indexOf('local-') === 0 &&
          isStr(r.song, 20) &&
          r.song.trim() !== '' &&
          isStr(r.artist, 12) &&
          isStr(r.quote, 60) &&
          r.quote.trim() !== '' &&
          validMood(r.mood) &&
          typeof r.createdAt === 'number'
        );
      })
      .map(function (r) {
        return {
          id: r.id,
          song: r.song,
          artist: r.artist,
          year: null,
          mood: r.mood,
          quote: r.quote,
          local: true,
          createdAt: r.createdAt
        };
      });

    var ids = library().map(function (q) {
      return q.id;
    });

    function keep(list) {
      return (Array.isArray(list) ? list : []).filter(function (id) {
        return ids.indexOf(id) !== -1;
      });
    }

    state.favorites = keep(storage.get(KEY.favorites, []));
    state.read = keep(storage.get(KEY.read, []));

    var filter = storage.get(KEY.filter, ALL);
    state.filter = filter === ALL || validMood(filter) ? filter : ALL;

    var current = storage.get(KEY.current, null);
    state.currentId = ids.indexOf(current) !== -1 ? current : DATA.quotes[0].id;

    var draft = storage.get(KEY.draft, null);
    if (draft && typeof draft === 'object') {
      state.draft = {
        song: isStr(draft.song, 20) ? draft.song : '',
        mood: validMood(draft.mood) ? draft.mood : MOODS[0],
        quote: isStr(draft.quote, 60) ? draft.quote : '',
        author: isStr(draft.author, 12) ? draft.author : ''
      };
    }

    var motion = storage.get(KEY.motion, null);
    state.motion = typeof motion === 'boolean' ? motion : !reducedMotion;

    if (indexInPool(state.currentId) === -1) {
      var p = pool();
      state.currentId = p.length ? p[0].id : DATA.quotes[0].id;
    }
  }

  /* ---------------- 渲染 ---------------- */
  function motionOn() {
    return state.motion && !reducedMotion;
  }

  function stillSrcset(key) {
    return './assets/img/still-' + key + '-800.webp 800w, ./assets/img/still-' + key + '-1200.webp 1200w';
  }

  var stillOut = null;
  var stillToken = 0;

  /* 情绪变了就换一张剧照：旧帧向左滑出，新帧从右侧滑入（过片）。
     先把新图解码好再开始过片，避免剧照在换图瞬间不可见。 */
  function applyStill(mood, animate) {
    var info = STILLS[mood] || STILLS[MOODS[0]];
    if (!info || !els.filmImg || els.filmImg.getAttribute('data-still') === info.key) return;
    els.filmImg.setAttribute('data-still', info.key);
    els.filmMood.textContent = mood;
    var img = els.filmImg;
    var token = ++stillToken;

    var swap = function () {
      img.srcset = stillSrcset(info.key);
      img.src = './assets/img/still-' + info.key + '-1200.webp';
      img.alt = info.alt;
      img.style.objectPosition = info.pos;
    };

    var play = function () {
      if (token !== stillToken) return;
      if (stillOut) {
        stillOut.cancel();
        stillOut = null;
      }
      if (!animate || !motionOn() || !img.animate) {
        swap();
        return;
      }
      var out = img.animate(
        [
          { opacity: 1, transform: 'translateX(0)' },
          { opacity: 0, transform: 'translateX(-26px)' }
        ],
        { duration: 150, easing: 'ease-in', fill: 'forwards' }
      );
      stillOut = out;
      var settle = function () {
        if (stillOut !== out) return;
        swap();
        out.cancel();
        stillOut = null;
        var inAnim = img.animate(
          [
            { opacity: 0, transform: 'translateX(26px)' },
            { opacity: 1, transform: 'translateX(0)' }
          ],
          { duration: 280, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }
        );
        /* 兜底：浏览器迟迟不出帧时动画会停在 pending，剧照会一直停在透明首帧；
           超过入场时长仍没开始就取消动画，让剧照直接回到正常显示 */
        window.setTimeout(function () {
          if (inAnim.startTime === null) inAnim.cancel();
        }, 700);
      };
      out.finished.then(settle).catch(function () {
        /* 被更新的切换取代 */
      });
      window.setTimeout(settle, 420);
    };

    if (!animate || !motionOn()) {
      play();
      return;
    }

    var pre = new Image();
    pre.sizes = '(max-width: 899px) calc(100vw - 32px), 520px';
    pre.srcset = stillSrcset(info.key);
    pre.src = './assets/img/still-' + info.key + '-1200.webp';
    /* 一次切换只过片一次：解码完成、加载失败与兜底定时器谁先到谁触发，其余忽略 */
    var played = false;
    var ready = function () {
      if (played || token !== stillToken) return;
      played = true;
      play();
    };
    if (pre.complete && pre.naturalWidth > 0) {
      if (pre.decode) pre.decode().then(ready, ready);
      else ready();
    } else {
      pre.addEventListener(
        'load',
        function () {
          if (pre.decode) pre.decode().then(ready, ready);
          else ready();
        },
        { once: true }
      );
      pre.addEventListener('error', ready, { once: true });
      window.setTimeout(ready, 800);
    }
  }

  function flip(el) {
    if (!motionOn() || !el.animate) return;
    el.animate(
      [
        { transform: 'translateY(55%)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 }
      ],
      { duration: 240, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }
    );
  }

  function preloadStills() {
    MOODS.forEach(function (m) {
      var info = STILLS[m];
      if (!info) return;
      var img = new Image();
      img.sizes = '(max-width: 899px) calc(100vw - 32px), 520px';
      img.srcset = stillSrcset(info.key);
      img.src = './assets/img/still-' + info.key + '-1200.webp';
    });
  }

  function status(msg) {
    els.stageStatus.textContent = msg;
  }

  function busy(msg) {
    els.stageBusy.textContent = msg || '';
  }

  function setDisabled(btn, off) {
    btn.setAttribute('aria-disabled', off ? 'true' : 'false');
  }

  function updateControls() {
    var single = pool().length < 2;
    setDisabled(els.btnPrev, pending.stage || single);
    setDisabled(els.btnNext, pending.stage);
    setDisabled(els.btnRandom, pending.stage || single);
    setDisabled(els.btnFav, pending.stage);
    setDisabled(els.btnCopy, pending.share);
    setDisabled(els.btnCard, pending.share);
    els.stage.setAttribute('aria-busy', pending.stage ? 'true' : 'false');
  }

  function renderStage(animate) {
    var p = pool();
    var item = byId(state.currentId);
    if (!item) {
      item = p[0] || library()[0];
      state.currentId = item.id;
    }
    els.stage.dataset.quote = item.id;
    document.dispatchEvent(new Event('scenechange'));
    var idx = indexInPool(item.id);
    if (idx === -1) {
      p = library();
      idx = p.indexOf(item);
      if (idx === -1) idx = 0;
    }
    var no = pad(idx + 1);
    var prevNo = els.frameNo.textContent;
    els.frameNo.textContent = no;
    els.frameTotal.textContent = pad(p.length);
    els.stageMood.textContent = item.mood;
    els.quoteText.textContent = '「' + item.quote + '」';
    els.stageSong.textContent = '《' + item.song + '》';
    els.stageArtist.textContent = item.artist;
    els.stageYear.textContent = item.local ? '我写的' : item.year + ' 年';
    els.vinylNo.textContent = no;
    els.filmCode.textContent = no + 'A';
    var fav = isFav(item.id);
    els.btnFav.setAttribute('aria-pressed', fav ? 'true' : 'false');
    els.btnFavText.textContent = fav ? '已收藏' : '收藏这句';
    applyStill(item.mood, animate);
    if (prevNo !== no) flip(els.frameNo);
  }

  function renderChips() {
    var all = library();
    var counts = {};
    MOODS.forEach(function (m) {
      counts[m] = 0;
    });
    all.forEach(function (q) {
      counts[q.mood] = (counts[q.mood] || 0) + 1;
    });
    var items = [{ key: ALL, name: '全部', count: all.length }].concat(
      MOODS.map(function (m) {
        return { key: m, name: m, count: counts[m] };
      })
    );
    var html = '';
    items.forEach(function (it) {
      html +=
        '<button type="button" class="chip" data-mood="' +
        it.key +
        '" data-key="chip:' +
        it.key +
        '" aria-pressed="' +
        (state.filter === it.key ? 'true' : 'false') +
        '"><span>' +
        it.name +
        '</span><span class="chip-num">' +
        it.count +
        '<span class="sr-only"> 条</span></span></button>';
    });
    keepFocus(els.chips, function () {
      els.chips.innerHTML = html;
    });
  }

  function actionButton(label, key, handler, cls) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = cls || 'btn btn-sm btn-ghost';
    btn.setAttribute('data-key', key);
    btn.textContent = label;
    btn.addEventListener('click', handler);
    return btn;
  }

  function favButton(q) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-fav btn-fav-sm';
    btn.setAttribute('data-key', 'fav:' + q.id);
    btn.setAttribute('data-fav', q.id);
    btn.setAttribute('aria-pressed', isFav(q.id) ? 'true' : 'false');
    btn.setAttribute('aria-describedby', 'item-' + q.id);
    btn.innerHTML = HEART_SVG + '<span></span>';
    btn.lastChild.textContent = isFav(q.id) ? '已收藏' : '收藏';
    btn.addEventListener('click', function () {
      toggleFav(q.id);
    });
    return btn;
  }

  function buildItem(q, no, mode) {
    var li = document.createElement('li');
    li.className = 'quote-item';
    li.style.setProperty('--i', String(no - 1));
    var art = document.createElement('article');

    var noEl = document.createElement('p');
    noEl.className = 'item-no';
    noEl.textContent = pad(no);
    art.appendChild(noEl);

    var body = document.createElement('div');
    body.className = 'item-body';

    var h3 = document.createElement('h3');
    h3.className = 'item-song';
    h3.id = 'item-' + q.id;
    h3.textContent = '《' + q.song + '》';
    var artist = document.createElement('span');
    artist.className = 'item-artist';
    artist.textContent = q.artist + ' · ' + (q.local ? '我写的' : q.year + ' 年');
    h3.appendChild(artist);
    body.appendChild(h3);

    var quote = document.createElement('p');
    quote.className = 'item-quote';
    quote.textContent = '「' + q.quote + '」';
    body.appendChild(quote);

    var tags = document.createElement('p');
    tags.className = 'item-tags';
    var moodTag = document.createElement('span');
    moodTag.className = 'mood-tag';
    moodTag.textContent = q.mood;
    tags.appendChild(moodTag);
    if (q.local) {
      var localTag = document.createElement('span');
      localTag.className = 'demo-tag';
      localTag.textContent = '我写的';
      tags.appendChild(localTag);
    }
    body.appendChild(tags);
    art.appendChild(body);

    var actions = document.createElement('div');
    actions.className = 'item-actions';
    if (mode === 'library') {
      actions.appendChild(favButton(q));
      actions.appendChild(
        actionButton('放到首屏', 'show:' + q.id, function () {
          showInStage(q.id);
        })
      );
    } else if (mode === 'favorites') {
      actions.appendChild(
        actionButton(
          '取消收藏',
          'unfav:' + q.id,
          function () {
            removeFav(q.id);
          },
          'btn btn-sm btn-fav btn-fav-sm'
        )
      );
      actions.appendChild(
        actionButton('放到首屏', 'show:' + q.id, function () {
          showInStage(q.id);
        })
      );
    } else {
      actions.appendChild(
        actionButton(
          '删除这条记录',
          'del:' + q.id,
          function () {
            deleteRecord(q.id);
          },
          'btn btn-sm btn-danger-ghost'
        )
      );
    }
    art.appendChild(actions);
    li.appendChild(art);
    return li;
  }

  function renderLibrary() {
    var p = pool();
    els.libraryFilter.textContent = state.filter === ALL ? '全部' : state.filter;
    els.libraryCount.textContent = p.length;
    els.libraryClearWrap.hidden = state.filter === ALL;
    keepFocus(els.quoteList, function () {
      els.quoteList.innerHTML = '';
      p.forEach(function (q, i) {
        els.quoteList.appendChild(buildItem(q, i + 1, 'library'));
      });
    });
  }

  function syncFavButtons() {
    $$('[data-fav]').forEach(function (btn) {
      var on = isFav(btn.getAttribute('data-fav'));
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = btn.querySelector('span');
      if (label) label.textContent = on ? '已收藏' : '收藏';
    });
  }

  function renderFavorites() {
    var items = state.favorites.map(byId).filter(Boolean);
    var focusedIndex = -1;
    var active = document.activeElement;
    if (active && els.favList.contains(active)) {
      var li = active.closest('li');
      if (li) focusedIndex = Array.prototype.indexOf.call(els.favList.children, li);
    }
    els.favList.innerHTML = '';
    items.forEach(function (q, i) {
      els.favList.appendChild(buildItem(q, i + 1, 'favorites'));
    });
    els.favEmpty.hidden = items.length > 0;
    els.btnClearFav.hidden = items.length === 0;
    if (focusedIndex > -1) {
      var next = els.favList.children[Math.min(focusedIndex, items.length - 1)];
      var btn = next ? next.querySelector('button') : null;
      if (btn) btn.focus();
      else els.favTitle.focus();
    }
  }

  function renderStats() {
    var all = library();
    var total = all.length;
    els.navFavCount.textContent = state.favorites.length;
    els.statFav.textContent = state.favorites.length;
    els.statRead.textContent = state.read.length;
    els.statTotal.textContent = total;
    els.statLocal.textContent = state.records.length;
    els.distLocal.textContent = state.records.length;

    var counts = {};
    var favs = {};
    MOODS.forEach(function (m) {
      counts[m] = 0;
      favs[m] = 0;
    });
    all.forEach(function (q) {
      counts[q.mood] = (counts[q.mood] || 0) + 1;
      if (isFav(q.id)) favs[q.mood] = (favs[q.mood] || 0) + 1;
    });

    els.distList.innerHTML = '';
    MOODS.forEach(function (m) {
      var li = document.createElement('li');
      li.className = 'dist-row';
      var name = document.createElement('span');
      name.className = 'dist-name';
      name.textContent = m;
      var track = document.createElement('span');
      track.className = 'dist-track';
      track.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('span');
      fill.className = 'dist-fill';
      fill.style.width = (total ? (counts[m] / total) * 100 : 0) + '%';
      var fav = document.createElement('span');
      fav.className = 'dist-fav';
      fav.style.width = (total ? (favs[m] / total) * 100 : 0) + '%';
      track.appendChild(fill);
      track.appendChild(fav);
      var num = document.createElement('span');
      num.className = 'dist-num';
      num.textContent = counts[m] + ' 条 · 已收藏 ' + favs[m];
      li.appendChild(name);
      li.appendChild(track);
      li.appendChild(num);
      els.distList.appendChild(li);
    });
  }

  function renderRecords() {
    els.recordList.innerHTML = '';
    state.records.forEach(function (q, i) {
      els.recordList.appendChild(buildItem(q, i + 1, 'records'));
    });
    els.recordEmpty.hidden = state.records.length > 0;
  }

  function renderAll() {
    renderStage(false);
    renderChips();
    renderLibrary();
    renderFavorites();
    renderStats();
    renderRecords();
    updateControls();
  }

  /* ---------------- 切换金句（带处理中与防重） ---------------- */
  function goTo(id, opts) {
    opts = opts || {};
    if (pending.stage) return;
    var item = byId(id);
    if (!item) return;
    lastStageAction = function () {
      goTo(id, opts);
    };
    pending.stage = true;
    els.stage.classList.add('is-advancing');
    els.btnStageRetry.hidden = true;
    busy(opts.busyText || '过片中…');
    updateControls();

    window.setTimeout(function () {
      var prevId = state.currentId;
      var prevRead = state.read.slice();
      try {
        state.currentId = id;
        if (state.read.indexOf(id) === -1) state.read.push(id);
        persist('current', state.currentId);
        persist('read', state.read);
      } catch (err) {
        state.currentId = prevId;
        state.read = prevRead;
        pending.stage = false;
        els.stage.classList.remove('is-advancing');
        busy('');
        updateControls();
        status('切换失败：无法写入本机存储，句子没有切换。');
        els.btnStageRetry.hidden = false;
        return;
      }
      pending.stage = false;
      els.stage.classList.remove('is-advancing');
      busy('');
      renderStage(true);
      renderStats();
      updateControls();
      hideShareResult();
      status('已切到第 ' + els.frameNo.textContent + ' 格：《' + item.song + '》· ' + item.mood + '。');
    }, reducedMotion ? 60 : opts.delay || 200);
  }

  function step(delta) {
    var p = pool();
    if (p.length < 2) {
      status('当前范围只有一句，没有可切换的金句。');
      return;
    }
    var i = indexInPool(state.currentId);
    if (i === -1) i = 0;
    var n = (i + delta + p.length) % p.length;
    goTo(p[n].id, { delay: 200, busyText: '过片中…' });
  }

  function randomQuote() {
    var p = pool();
    if (p.length < 2) {
      status('当前范围只有一句，没有可随机的金句。');
      return;
    }
    var candidates = p.filter(function (q) {
      return q.id !== state.currentId;
    });
    var pick = candidates[Math.floor(Math.random() * candidates.length)];
    goTo(pick.id, { delay: 420, busyText: '抽取中…' });
  }

  function showInStage(id) {
    if (indexInPool(id) === -1) {
      state.filter = ALL;
      try {
        persist('filter', ALL);
      } catch (err) {
        /* 筛选只是视图状态，写不进去不阻断操作 */
      }
      renderChips();
      renderLibrary();
    }
    goTo(id, { delay: 200, busyText: '过片中…' });
    els.stage.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    try {
      els.stageQuote.focus({ preventScroll: true });
    } catch (err) {
      els.stageQuote.focus();
    }
  }

  function setFilter(mood) {
    if (mood !== ALL && !validMood(mood)) return;
    state.filter = mood;
    try {
      persist('filter', mood);
    } catch (err) {
      /* 同上：视图状态 */
    }
    var p = pool();
    if (p.length && indexInPool(state.currentId) === -1) {
      state.currentId = p[0].id;
      if (state.read.indexOf(p[0].id) === -1) state.read.push(p[0].id);
      try {
        persist('current', state.currentId);
        persist('read', state.read);
      } catch (err) {
        /* 忽略 */
      }
    }
    renderChips();
    renderLibrary();
    renderStage(true);
    renderStats();
    updateControls();
    status(
      mood === ALL
        ? '已显示全部 ' + p.length + ' 条。'
        : '已筛选「' + mood + '」，共 ' + p.length + ' 条。'
    );
  }

  /* ---------------- 收藏 ---------------- */
  function toggleFav(id) {
    var item = byId(id);
    if (!item) return;
    var index = state.favorites.indexOf(id);
    var added = index === -1;
    var backup = state.favorites.slice();
    if (added) state.favorites.push(id);
    else state.favorites.splice(index, 1);
    try {
      persist('favorites', state.favorites);
    } catch (err) {
      state.favorites = backup;
      status('收藏失败：无法写入本机存储。');
      lastStageAction = function () {
        toggleFav(id);
      };
      els.btnStageRetry.hidden = false;
      return;
    }
    els.btnStageRetry.hidden = true;
    renderStage(false);
    renderFavorites();
    renderStats();
    syncFavButtons();
    status(
      (added ? '已收藏《' : '已取消收藏《') +
        item.song +
        '》，共 ' +
        state.favorites.length +
        ' 条。'
    );
  }

  function removeFav(id) {
    var item = byId(id);
    toggleFav(id);
    if (item && !isFav(id)) {
      showToast('已取消收藏《' + item.song + '》', '撤销', function () {
        toggleFav(id);
        var btn = els.favList.querySelector('[data-key="unfav:' + id + '"]');
        if (btn) btn.focus();
      });
    }
  }

  function clearFavorites() {
    var backup = state.favorites.slice();
    state.favorites = [];
    try {
      persist('favorites', []);
    } catch (err) {
      state.favorites = backup;
      showToast('清空失败：无法写入本机存储。', null, null);
      return;
    }
    renderAll();
    status('已清空收藏。');
    showToast('已清空收藏', null, null);
  }

  /* ---------------- 写一句：草稿、校验、提交 ---------------- */
  function readFormRaw() {
    return {
      song: els.fSong.value,
      mood: els.fMood.value,
      quote: els.fQuote.value,
      author: els.fAuthor.value
    };
  }

  function readForm() {
    var raw = readFormRaw();
    return {
      song: raw.song.trim(),
      mood: raw.mood,
      quote: raw.quote.trim(),
      author: raw.author.trim()
    };
  }

  function updateQuoteCount() {
    els.fQuoteCount.textContent = els.fQuote.value.length;
  }

  function setFieldError(name, msg) {
    var input = name === 'song' ? els.fSong : els.fQuote;
    var err = name === 'song' ? els.errSong : els.errQuote;
    if (msg) {
      err.textContent = msg;
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    } else {
      err.textContent = '';
      err.hidden = true;
      input.removeAttribute('aria-invalid');
    }
  }

  function onFormInput() {
    updateQuoteCount();
    setFieldError('song', '');
    setFieldError('quote', '');
    els.draftStatus.textContent = '草稿保存中…';
    window.clearTimeout(draftTimer);
    draftTimer = window.setTimeout(function () {
      state.draft = readFormRaw();
      try {
        persist('draft', state.draft);
        els.draftStatus.textContent = '草稿已保存到这台设备。';
      } catch (err) {
        els.draftStatus.textContent = '草稿没有保存：无法写入本机存储。';
      }
    }, 350);
  }

  function clearDraft() {
    window.clearTimeout(draftTimer);
    state.draft = { song: '', mood: MOODS[0], quote: '', author: '' };
    writeFormFromDraft();
    try {
      persist('draft', state.draft);
      els.draftStatus.textContent = '草稿已清空。';
    } catch (err) {
      els.draftStatus.textContent = '草稿已清空，但没有写入本机存储。';
    }
  }

  function writeFormFromDraft() {
    els.fSong.value = state.draft.song;
    els.fMood.value = state.draft.mood;
    els.fQuote.value = state.draft.quote;
    els.fAuthor.value = state.draft.author;
    updateQuoteCount();
    setFieldError('song', '');
    setFieldError('quote', '');
  }

  function finishSubmit() {
    pending.submit = false;
    els.btnSubmit.setAttribute('aria-disabled', 'false');
    els.btnSubmit.textContent = '保存到本机';
  }

  function submitRecord(data) {
    if (pending.submit) return;
    pending.submit = true;
    els.formError.hidden = true;
    els.btnSubmit.setAttribute('aria-disabled', 'true');
    els.btnSubmit.textContent = '保存中…';
    els.draftStatus.textContent = '正在写入本机存储…';

    window.setTimeout(function () {
      var backup = {
        records: state.records.slice(),
        draft: state.draft,
        filter: state.filter,
        currentId: state.currentId,
        read: state.read.slice()
      };
      var rec = {
        id: 'local-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000000).toString(36),
        song: data.song,
        artist: data.author || '匿名听众',
        year: null,
        mood: data.mood,
        quote: data.quote,
        local: true,
        createdAt: Date.now()
      };
      try {
        state.records = [rec].concat(state.records);
        state.draft = { song: '', mood: data.mood, quote: '', author: '' };
        persist('records', state.records);
        persist('draft', state.draft);
        if (state.filter !== ALL && state.filter !== rec.mood) {
          state.filter = ALL;
          persist('filter', ALL);
        }
        state.currentId = rec.id;
        if (state.read.indexOf(rec.id) === -1) state.read.push(rec.id);
        persist('current', state.currentId);
        persist('read', state.read);
      } catch (err) {
        state.records = backup.records;
        state.draft = backup.draft;
        state.filter = backup.filter;
        state.currentId = backup.currentId;
        state.read = backup.read;
        els.formErrorText.textContent = '保存失败：无法写入本机存储。你写的内容还在，可以点「重试」。';
        els.formError.hidden = false;
        els.draftStatus.textContent = '没有保存。';
        finishSubmit();
        return;
      }
      writeFormFromDraft();
      renderAll();
      finishSubmit();
      status('已保存到本机，并切到第 ' + els.frameNo.textContent + ' 格：《' + rec.song + '》。');
      els.draftStatus.textContent = '已保存到本机金句库。';
      showToast('已保存《' + rec.song + '》到本机金句库', null, null);
    }, reducedMotion ? 80 : 380);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (pending.submit) return;
    var data = readForm();
    var errors = {};
    if (!data.song) errors.song = '请填写歌曲名。';
    else if (data.song.length > 20) errors.song = '歌曲名最多 20 个字。';
    if (!data.quote) errors.quote = '请写一句乐评金句。';
    else if (data.quote.length > 60) errors.quote = '乐评金句最多 60 个字。';

    setFieldError('song', errors.song || '');
    setFieldError('quote', errors.quote || '');

    if (errors.song || errors.quote) {
      (errors.song ? els.fSong : els.fQuote).focus();
      els.draftStatus.textContent = '还有必填项没有填。';
      return;
    }
    lastSubmitData = data;
    submitRecord(data);
  }

  function deleteRecord(id) {
    var index = -1;
    state.records.forEach(function (r, i) {
      if (r.id === id) index = i;
    });
    if (index === -1) return;
    var rec = state.records[index];
    var backup = {
      records: state.records.slice(),
      favorites: state.favorites.slice(),
      read: state.read.slice(),
      currentId: state.currentId
    };
    state.records.splice(index, 1);
    state.favorites = state.favorites.filter(function (x) {
      return x !== id;
    });
    state.read = state.read.filter(function (x) {
      return x !== id;
    });
    try {
      persist('records', state.records);
      persist('favorites', state.favorites);
      persist('read', state.read);
    } catch (err) {
      state.records = backup.records;
      state.favorites = backup.favorites;
      state.read = backup.read;
      showToast('删除失败：无法写入本机存储。', null, null);
      return;
    }
    if (state.currentId === id) {
      var p = pool();
      state.currentId = p.length ? p[0].id : DATA.quotes[0].id;
      try {
        persist('current', state.currentId);
      } catch (err) {
        /* 忽略 */
      }
    }
    renderAll();
    status('已删除《' + rec.song + '》。');
    showToast('已删除《' + rec.song + '》', '撤销', function () {
      restoreRecord(rec, index);
    });
    var nextBtn = els.recordList.querySelector('button');
    if (nextBtn) nextBtn.focus();
    else els.fSong.focus();
  }

  function restoreRecord(rec, index) {
    var backup = state.records.slice();
    var pos = Math.min(index, state.records.length);
    state.records.splice(pos, 0, rec);
    try {
      persist('records', state.records);
    } catch (err) {
      state.records = backup;
      showToast('撤销失败：无法写入本机存储。', null, null);
      return;
    }
    renderAll();
    var restored = els.recordList.querySelector('[data-key="del:' + rec.id + '"]');
    if (restored) restored.focus();
    status('已恢复《' + rec.song + '》。');
    showToast('已恢复《' + rec.song + '》', null, null);
  }

  /* ---------------- 分享结果：复制金句 / 保存金句卡 ---------------- */
  function shareText(item) {
    return (
      '「' +
      item.quote +
      '」\n——《' +
      item.song +
      '》' +
      item.artist +
      ' · ' +
      (item.local ? '我写的' : item.year + ' 年') +
      ' · ' +
      item.mood +
      '\n—— 雨夜电台'
    );
  }

  function hideShareResult() {
    var old = els.sharePreview.getAttribute('src');
    if (old && old.indexOf('blob:') === 0) URL.revokeObjectURL(old);
    els.sharePreview.removeAttribute('src');
    els.sharePreview.hidden = true;
    els.shareResult.hidden = true;
  }

  function showShareResult(o) {
    var old = els.sharePreview.getAttribute('src');
    if (old && old.indexOf('blob:') === 0) URL.revokeObjectURL(old);
    if (o.preview) els.sharePreview.src = o.preview;
    else els.sharePreview.removeAttribute('src');
    els.sharePreview.hidden = !o.preview;
    els.shareTitle.textContent = o.title;
    els.shareText.textContent = o.text || '';
    els.shareText.hidden = !o.text;
    els.shareNote.textContent = o.note;
    els.shareFallbackLabel.hidden = !o.fallback;
    els.shareFallback.hidden = !o.fallback;
    if (o.fallback) els.shareFallback.value = o.fallback;
    els.btnShareRetry.hidden = !o.retry;
    els.shareResult.hidden = false;
  }

  function legacyCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    done(ok);
  }

  function doCopy() {
    if (pending.share) return;
    var item = byId(state.currentId);
    if (!item) return;
    var text = shareText(item);
    lastShareAction = doCopy;
    pending.share = true;
    updateControls();
    busy('复制中…');

    var done = function (ok) {
      pending.share = false;
      busy('');
      updateControls();
      if (ok) {
        showShareResult({
          title: '已复制到剪贴板',
          text: text,
          note: '只写入本机剪贴板，没有上传服务器，也不会直接发送到任何聊天软件。'
        });
      } else {
        showShareResult({
          title: '没能自动复制',
          text: '',
          note: '浏览器没有给剪贴板权限。请手动复制下面的文字，或点「重试」。',
          fallback: text,
          retry: true
        });
      }
    };

    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          done(true);
        },
        function () {
          legacyCopy(text, done);
        }
      );
    } else {
      legacyCopy(text, done);
    }
  }

  function roundRectPath(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function wrapText(g, text, maxWidth) {
    var lines = [];
    var line = '';
    var closers = '，。！？；：、」』）';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var test = line + ch;
      if (line && g.measureText(test).width > maxWidth && closers.indexOf(ch) === -1) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCard(item) {
    var W = 1080;
    var H = 1350;
    var M = 96;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var g = canvas.getContext('2d');
    if (!g) throw new Error('canvas unavailable');

    g.fillStyle = '#111827';
    g.fillRect(0, 0, W, H);

    var glow = g.createRadialGradient(150, 190, 0, 150, 190, 700);
    glow.addColorStop(0, 'rgba(249,115,22,0.22)');
    glow.addColorStop(1, 'rgba(249,115,22,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#070A11';
    g.fillRect(0, 0, W, 60);
    g.fillRect(0, H - 60, W, 60);
    g.fillStyle = 'rgba(243,239,230,0.24)';
    for (var x = 26; x < W - 20; x += 46) {
      roundRectPath(g, x, 20, 22, 20, 5);
      g.fill();
      roundRectPath(g, x, H - 40, 22, 20, 5);
      g.fill();
    }

    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    g.fillStyle = '#F97316';
    g.font = '700 30px ' + FONT_NUM;
    g.fillText('第 ' + els.frameNo.textContent + ' / ' + els.frameTotal.textContent + ' 格', M, 190);
    g.textAlign = 'right';
    g.fillStyle = '#A8B3C4';
    g.font = '400 28px ' + FONT_BODY;
    g.fillText(item.mood, W - M, 190);
    g.textAlign = 'left';

    g.fillStyle = '#F3EFE6';
    g.font = '600 68px ' + FONT_DISPLAY;
    var lines = wrapText(g, '「' + item.quote + '」', W - 2 * M);
    var y = 470;
    for (var i = 0; i < lines.length; i++) {
      g.fillText(lines[i], M, y);
      y += 108;
    }

    var ay = Math.max(y + 40, 900);
    g.fillStyle = '#F3EFE6';
    g.font = '600 40px ' + FONT_BODY;
    g.fillText('《' + item.song + '》', M, ay);
    g.fillStyle = '#A8B3C4';
    g.font = '400 30px ' + FONT_BODY;
    g.fillText(item.artist + ' · ' + (item.local ? '我写的' : item.year + ' 年') + ' · ' + item.mood, M, ay + 54);

    g.fillStyle = 'rgba(243,239,230,0.2)';
    g.fillRect(M, H - 196, W - 2 * M, 2);
    g.fillStyle = '#A8B3C4';
    g.font = '400 26px ' + FONT_BODY;
    g.fillText('雨夜电台 · 本机生成', M, H - 134);
    return canvas;
  }

  function doCard() {
    if (pending.share) return;
    var item = byId(state.currentId);
    if (!item) return;
    lastShareAction = doCard;
    pending.share = true;
    updateControls();
    busy('生成中…');

    var fail = function () {
      pending.share = false;
      busy('');
      updateControls();
      showShareResult({
        title: '金句卡没有生成成功',
        text: '',
        note: '浏览器没能生成图片。可以点「重试」，或先改用「复制金句」。',
        retry: true
      });
    };

    window.setTimeout(function () {
      try {
        var canvas = drawCard(item);
        var name = 'rainy-radio-quote-' + els.frameNo.textContent + '.png';
        canvas.toBlob(function (blob) {
          if (!blob) {
            fail();
            return;
          }
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = name;
          document.body.appendChild(link);
          link.click();
          link.remove();
          pending.share = false;
          busy('');
          updateControls();
          showShareResult({
            title: '金句卡已保存到浏览器下载目录',
            text: '文件名：' + name + '（1080 × 1350 像素 PNG）',
            note: '卡片在本机生成并下载，没有上传服务器。',
            preview: url
          });
        }, 'image/png');
      } catch (err) {
        fail();
      }
    }, reducedMotion ? 60 : 260);
  }

  /* ---------------- 轻量提示 ---------------- */
  function hideToast() {
    els.toast.hidden = true;
  }

  function showToast(text, actionLabel, action) {
    window.clearTimeout(toastTimer);
    els.toastText.textContent = text;
    if (actionLabel && action) {
      els.toastAction.textContent = actionLabel;
      els.toastAction.hidden = false;
      els.toastAction.onclick = function () {
        window.clearTimeout(toastTimer);
        hideToast();
        action();
      };
    } else {
      els.toastAction.hidden = true;
      els.toastAction.onclick = null;
    }
    els.toast.hidden = false;
    toastTimer = window.setTimeout(hideToast, action ? 8000 : 4200);
  }

  /* ---------------- 确认弹窗 ---------------- */
  function openModal(opts) {
    modalState.onConfirm = opts.onConfirm;
    modalState.returnTo = document.activeElement;
    els.modalTitle.textContent = opts.title;
    els.modalDesc.textContent = opts.desc;
    els.modalConfirm.textContent = opts.confirmText;
    els.modal.hidden = false;
    document.body.classList.add('is-locked');
    els.modalPanel.focus();
  }

  function closeModal() {
    if (els.modal.hidden) return;
    els.modal.hidden = true;
    document.body.classList.remove('is-locked');
    var back = modalState.returnTo;
    modalState.onConfirm = null;
    modalState.returnTo = null;
    if (back && typeof back.focus === 'function' && document.contains(back)) back.focus();
  }

  function onKeydown(e) {
    if (els.modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key !== 'Tab') return;
    var focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', els.modalPanel).filter(
      function (el) {
        return !el.disabled && el.offsetParent !== null;
      }
    );
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === els.modalPanel)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function resetAll() {
    ['favorites', 'read', 'current', 'filter', 'draft', 'records', 'motion'].forEach(function (name) {
      storage.remove(KEY[name]);
    });
    state.filter = ALL;
    state.currentId = DATA.quotes[0].id;
    state.favorites = [];
    state.read = [DATA.quotes[0].id];
    state.records = [];
    state.draft = { song: '', mood: MOODS[0], quote: '', author: '' };
    state.motion = !reducedMotion;
    window.clearTimeout(draftTimer);
    writeFormFromDraft();
    els.formError.hidden = true;
    hideShareResult();
    els.draftStatus.textContent = '草稿会自动保存在这台设备上。';
    renderAll();
    applyMotion();
    status('已清空：收藏、已读、草稿、你写的乐评和筛选都恢复为初始状态。');
    showToast('已清空我的数据', null, null);
  }

  /* ---------------- 唱片转动（纯视觉，可暂停） ---------------- */
  function applyMotion() {
    document.documentElement.classList.toggle('motion-off', !state.motion);
    els.btnSpin.textContent = state.motion ? '暂停动效' : '恢复动效';
  }

  /* ---------------- 初始化 ---------------- */
  function bindEvents() {
    els.btnPrev.addEventListener('click', function () {
      step(-1);
    });
    els.btnNext.addEventListener('click', function () {
      step(1);
    });
    els.btnRandom.addEventListener('click', randomQuote);
    els.btnFav.addEventListener('click', function () {
      toggleFav(state.currentId);
    });
    els.btnCopy.addEventListener('click', doCopy);
    els.btnCard.addEventListener('click', doCard);
    els.btnShareRetry.addEventListener('click', function () {
      if (lastShareAction) lastShareAction();
    });
    els.btnStageRetry.addEventListener('click', function () {
      if (lastStageAction) lastStageAction();
    });
    els.btnSpin.addEventListener('click', function () {
      state.motion = !state.motion;
      try {
        persist('motion', state.motion);
      } catch (err) {
        /* 偏好写不进去不影响本次操作 */
      }
      applyMotion();
    });

    els.chips.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (btn) setFilter(btn.getAttribute('data-mood'));
    });
    els.libraryClear.addEventListener('click', function () {
      setFilter(ALL);
    });

    els.btnClearFav.addEventListener('click', function () {
      openModal({
        title: '清空收藏？',
        desc: '会移除这台设备上已收藏的 ' + state.favorites.length + ' 条金句。这个操作不能撤销。',
        confirmText: '确认清空',
        onConfirm: clearFavorites
      });
    });
    els.btnReset.addEventListener('click', function () {
      openModal({
        title: '清空我的数据？',
        desc: '会清空这台设备上的收藏、已读、草稿、你写的乐评和当前筛选，恢复到初始内容。这个操作不能撤销。',
        confirmText: '确认清空',
        onConfirm: resetAll
      });
    });
    els.modal.addEventListener('click', function (e) {
      if (e.target && e.target.hasAttribute('data-modal-close')) closeModal();
    });
    els.modalConfirm.addEventListener('click', function () {
      var fn = modalState.onConfirm;
      closeModal();
      if (fn) fn();
    });
    document.addEventListener('keydown', onKeydown);

    els.toast.addEventListener('mouseenter', function () {
      window.clearTimeout(toastTimer);
    });
    els.toast.addEventListener('mouseleave', function () {
      toastTimer = window.setTimeout(hideToast, 3000);
    });
    els.toast.addEventListener('focusin', function () {
      window.clearTimeout(toastTimer);
    });
    els.toast.addEventListener('focusout', function () {
      toastTimer = window.setTimeout(hideToast, 3000);
    });

    els.form.addEventListener('input', onFormInput);
    els.form.addEventListener('change', onFormInput);
    els.form.addEventListener('submit', onSubmit);
    els.btnClearDraft.addEventListener('click', clearDraft);
    els.btnRetry.addEventListener('click', function () {
      if (lastSubmitData) submitRecord(lastSubmitData);
    });
  }

  function collectElements() {
    els = {
      stage: $('#stage'),
      stageQuote: $('.stage-quote'),
      frameNo: $('#frame-no'),
      frameTotal: $('#frame-total'),
      stageMood: $('#stage-mood'),
      quoteText: $('#stage-quote-text'),
      stageSong: $('#stage-song'),
      stageArtist: $('#stage-artist'),
      stageYear: $('#stage-year'),
      vinylNo: $('.vinyl-no'),
      filmCode: $('#film-code'),
      filmImg: $('#film-img'),
      filmMood: $('#film-mood'),
      sharePreview: $('#share-preview'),
      btnPrev: $('#btn-prev'),
      btnNext: $('#btn-next'),
      btnRandom: $('#btn-random'),
      btnFav: $('#btn-fav'),
      btnFavText: $('#btn-fav-text'),
      btnCopy: $('#btn-copy'),
      btnCard: $('#btn-card'),
      btnSpin: $('#btn-spin'),
      stageBusy: $('#stage-busy'),
      stageStatus: $('#stage-status'),
      btnStageRetry: $('#btn-stage-retry'),
      shareResult: $('#share-result'),
      shareTitle: $('#share-result-title'),
      shareText: $('#share-result-text'),
      shareNote: $('#share-result-note'),
      shareFallbackLabel: $('#share-fallback-label'),
      shareFallback: $('#share-fallback'),
      btnShareRetry: $('#btn-share-retry'),
      chips: $('#chips'),
      vinylRow: $('.vinyl-row'),
      libraryFilter: $('#library-filter'),
      libraryCount: $('#library-count'),
      libraryClearWrap: $('#library-clear-wrap'),
      libraryClear: $('#library-clear'),
      quoteList: $('#quote-list'),
      navFavCount: $('#nav-fav-count'),
      statFav: $('#stat-fav'),
      statRead: $('#stat-read'),
      statTotal: $('#stat-total'),
      statLocal: $('#stat-local'),
      distLocal: $('#dist-local'),
      distList: $('#dist-list'),
      favList: $('#fav-list'),
      favEmpty: $('#fav-empty'),
      favTitle: $('#favorites-title'),
      btnClearFav: $('#btn-clear-fav'),
      form: $('#write-form'),
      fSong: $('#f-song'),
      fMood: $('#f-mood'),
      fQuote: $('#f-quote'),
      fAuthor: $('#f-author'),
      fQuoteCount: $('#f-quote-count'),
      errSong: $('#err-song'),
      errQuote: $('#err-quote'),
      btnSubmit: $('#btn-submit'),
      btnClearDraft: $('#btn-clear-draft'),
      draftStatus: $('#draft-status'),
      formError: $('#form-error'),
      formErrorText: $('#form-error-text'),
      btnRetry: $('#btn-retry'),
      recordList: $('#record-list'),
      recordEmpty: $('#record-empty'),
      btnReset: $('#btn-reset'),
      modal: $('#modal'),
      modalPanel: $('#modal-panel'),
      modalTitle: $('#modal-title'),
      modalDesc: $('#modal-desc'),
      modalConfirm: $('#modal-confirm'),
      toast: $('#toast'),
      toastText: $('#toast-text'),
      toastAction: $('#toast-action')
    };
  }

  function init() {
    collectElements();

    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    reducedMotion = !!(mq && mq.matches);
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', function (e) {
        reducedMotion = e.matches;
        if (reducedMotion && state.motion) {
          state.motion = false;
          applyMotion();
        }
      });
    }

    loadState();
    var initial = new URLSearchParams(location.search).get('quote');
    if (initial && indexInPool(initial) !== -1) state.currentId = initial;
    if (state.read.indexOf(state.currentId) === -1) {
      state.read.push(state.currentId);
      try {
        persist('read', state.read);
      } catch (err) {
        /* 首次记录已读失败不影响浏览 */
      }
    }

    writeFormFromDraft();
    bindEvents();
    renderAll();
    applyMotion();
    window.setTimeout(preloadStills, 600);
    // Let the reel run while unattended. Passive frames never write progress or favorites.
    var idle = true;
    var timer = window.setInterval(function () {
      if (!idle || document.hidden || !motionOn() || pending.stage || els.stage.getBoundingClientRect().bottom <= 0) return;
      var reel = pool().filter(function (q) { return !q.local; });
      var i = reel.findIndex(function (q) { return q.id === state.currentId; });
      if (i < 0 || reel.length < 2) return;
      state.currentId = reel[(i+1)%reel.length].id;
      renderStage(true);
    }, 7800);
    ['pointerdown','keydown','focusin','click'].forEach(function (event) {
      document.addEventListener(event, function (e) {
        if (els.btnSpin.contains(e.target)) return;
        idle = false;
        window.clearInterval(timer);
      }, true);
    });

    if (!storage.ok) {
      status('这台设备的浏览器不允许本机存储：可以浏览和切换，但收藏与草稿不会被保存。');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
