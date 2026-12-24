/* 「今天中午吃什么」3D 灵感菜单盲选器 · 纯前端 */
(() => {
  'use strict';

  const SEED = [
    { id:'d01', name:'照烧鸡腿饭',   price:28, taste:'咸香', distance:320, reason:'出餐快、蛋白质够，下午连着开会也不容易犯困。', img:'assets/dish1.jpg' },
    { id:'d02', name:'番茄牛腩面',   price:32, taste:'浓香', distance:450, reason:'热汤面，赶稿日想吃点暖的，汤底浓但不腻。', img:'assets/dish2.jpg' },
    { id:'d03', name:'抹茶鸡胸沙拉', price:26, taste:'清爽', distance:180, reason:'轻食低负担，下午两点有评审时刚好。', img:'assets/dish3.jpg' },
    { id:'d04', name:'麻婆豆腐盖饭', price:22, taste:'辣口', distance:260, reason:'下饭又便宜，预算收紧时的稳妥选择。', img:'assets/dish4.jpg' },
    { id:'d05', name:'香煎三文鱼饭', price:46, taste:'鲜香', distance:600, reason:'想对自己好一点的日子，走远几步也愿意。', img:'assets/dish5.jpg' },
    { id:'d06', name:'酸汤肥牛米线', price:34, taste:'酸辣', distance:380, reason:'开胃解腻，上午连开三场会后回血。', img:'assets/dish6.jpg' },
    { id:'d07', name:'卤肉饭',       price:24, taste:'咸香', distance:210, reason:'熟悉的味道，不想动脑时点它最快。', img:'assets/dish7.jpg' },
    { id:'d08', name:'咖喱蛋包饭',   price:36, taste:'浓香', distance:520, reason:'有仪式感的一餐，适合奖励一下自己。', img:'assets/dish8.jpg' },
    { id:'d09', name:'手作牛肉汉堡', price:42, taste:'咸香', distance:700, reason:'想吃点扎实的，走路过去刚好消食。', img:'assets/dish9.jpg' },
    { id:'d10', name:'菌菇鸡汤定食', price:38, taste:'清爽', distance:490, reason:'汤和配菜齐全，胃不太舒服时选它。', img:'assets/dish10.jpg' }
  ];
  const TASTES = ['咸香','清爽','浓香','辣口','酸辣','鲜香'];
  const MOOD_NOTES = {
    '咸香':'今天走稳妥派，熟悉最省心',
    '清爽':'轻一点，下午也轻快',
    '浓香':'给这顿加点满足感',
    '辣口':'来点提神的，醒醒下午',
    '酸辣':'酸一点，把瞌睡赶走',
    '鲜香':'认真吃一顿，对自己好一点'
  };
  const KEY = 'lingxi-lunch-blind-picker-v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const emptyDraft = () => ({ name:'', price:'', taste:'咸香', distance:'', reason:'' });
  const defaults = () => ({
    custom:[], removed:[], favorites:[], picks:[], lastResult:null,
    draft:emptyDraft(), filters:{ budget:60, taste:'全部', onlyFav:false }, current:'d01'
  });

  function loadState(){
    const d = defaults();
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e) { raw = null; }
    if (!raw || typeof raw !== 'object') return d;
    for (const k of ['custom','removed','favorites','picks']) if (Array.isArray(raw[k])) d[k] = raw[k];
    if (raw.lastResult && typeof raw.lastResult === 'object') d.lastResult = raw.lastResult;
    if (raw.draft && typeof raw.draft === 'object') d.draft = Object.assign(emptyDraft(), raw.draft);
    if (raw.filters && typeof raw.filters === 'object') d.filters = Object.assign(d.filters, raw.filters);
    if (typeof raw.current === 'string') d.current = raw.current;
    return d;
  }
  let state = loadState();
  let saveFailed = false;
  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; return true; }
    catch(e){ saveFailed = true; toast('没保存上，改动还在当前页面，可以重试。', '重试', () => { if (save()) toast('已重新保存'); }); return false; }
  }

  /* ---------- 数据：所有统计都从同一份数据计算 ---------- */
  function allDishes(){
    return SEED.filter((d) => !state.removed.includes(d.id)).concat(state.custom.map((d) => Object.assign({custom:true}, d)));
  }
  let radius33=0;window.walk33=v=>{if(v!==undefined){radius33=v;render()}return [radius33,filtered().length]};function filtered(){
    const f = state.filters;
    return allDishes().filter((d) => (!radius33||d.distance<=radius33) &&
      (f.budget >= 60 || d.price <= f.budget) &&
      (f.taste === '全部' || d.taste === f.taste) &&
      (!f.onlyFav || state.favorites.includes(d.id))
    );
  }
  function existingFavorites(){
    return state.favorites.filter((id) => allDishes().some((d) => d.id === id));
  }

  /* ---------- 轻量反馈 ---------- */
  let toastTimer = null;
  function toast(msg, actionLabel, action){
    const el = $('toast'), act = $('toast-action');
    $('toast-msg').textContent = msg;
    if (actionLabel && action){
      act.hidden = false; act.textContent = actionLabel;
      act.onclick = () => { hideToast(); action(); };
    } else { act.hidden = true; act.onclick = null; }
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6500);
  }
  function hideToast(){ $('toast').hidden = true; clearTimeout(toastTimer); }
  function feedback(html, isError){
    const el = $('pick-feedback');
    el.innerHTML = html;
    el.classList.toggle('is-error', !!isError);
  }

  const effectsAllowed = () => !reduceMotion() && !document.documentElement.classList.contains('flat');
  let fxToken = 0;
  function spawnConfetti(){
    const layer = $('fx-layer'); layer.innerHTML = '';
    const token = ++fxToken;
    if (!effectsAllowed()) return;
    for (let i = 0; i < 22; i++){
      const piece = document.createElement('span');
      piece.className = 'confetti c' + (1 + i % 3) + (i % 4 === 0 ? ' round' : '');
      piece.style.left = (8 + Math.random() * 84).toFixed(1) + '%';
      piece.style.animationDelay = Math.round(Math.random() * 220) + 'ms';
      piece.style.animationDuration = Math.round(1000 + Math.random() * 500) + 'ms';
      layer.appendChild(piece);
    }
    setTimeout(() => { if (fxToken === token) layer.innerHTML = ''; }, 1700);
  }
  function popHeart(){
    if (!effectsAllowed()) return;
    const b = $('btn-fav'); b.classList.add('popped');
    setTimeout(() => b.classList.remove('popped'), 460);
  }

  /* ---------- 主视觉 3D 卡片 ---------- */
  const cardEls = new Map();
  function bowlSVG(taste){
    const fills = { '咸香':'#C98A4B','清爽':'#8FAE76','浓香':'#B4713B','辣口':'#C2683F','酸辣':'#C99A4A','鲜香':'#D49A6A' };
    const c = fills[taste] || '#C98A4B';
    return `<div class="svg-food" role="img" aria-label="自定义餐品插画"><svg viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="92" rx="66" ry="18" fill="${esc(c)}" opacity=".85"/>
      <path d="M34 92h132c0 42-29 70-66 70S34 134 34 92z" fill="#FFFDF8" stroke="#92400E" stroke-width="4"/>
      <ellipse cx="100" cy="92" rx="66" ry="18" fill="none" stroke="#92400E" stroke-width="4"/>
      <circle cx="80" cy="88" r="11" fill="#E7EDDE" stroke="#5B7A4B" stroke-width="2"/>
      <circle cx="112" cy="84" r="13" fill="#E7EDDE" stroke="#5B7A4B" stroke-width="2"/>
      <circle cx="98" cy="96" r="9" fill="${esc(c)}" opacity=".7"/>
      <path d="M141 30l34 42" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
      <path d="M153 24l34 42" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
      <path d="M64 40c-6 10 6 13 0 22M86 34c-6 10 6 13 0 22" fill="none" stroke="#5B7A4B" stroke-width="4" stroke-linecap="round"/>
    </svg></div>`;
  }
  function renderCards(){
    const wrap = $('cards'), list = filtered();
    wrap.innerHTML = ''; cardEls.clear();
    list.forEach((d) => {
      const card = document.createElement('div');
      card.className = 'dish-card'; card.dataset.pos = 'hide'; card.dataset.id = d.id;
      if (d.img){
        card.innerHTML = `<img src="${esc(d.img)}" width="1000" height="1000" alt="${esc(d.name)}的菜品图" decoding="async" draggable="false"><span class="card-name">${esc(d.name)}</span>`;
        const img = card.querySelector('img');
        img.addEventListener('error', () => { card.innerHTML = bowlSVG(d.taste) + `<span class="card-name">${esc(d.name)}</span>`; });
      } else {
        card.innerHTML = bowlSVG(d.taste) + `<span class="card-name">${esc(d.name)}</span>`;
      }
      card.addEventListener('click', () => {
        if (card.dataset.pos === '-1' || card.dataset.pos === '1') { if (!dragged) setCurrent(d.id); }
      });
      wrap.appendChild(card); cardEls.set(d.id, card);
    });
    $('empty-state').hidden = list.length > 0;
    updatePositions();
  }
  function updatePositions(forcedIndex){
    const list = filtered();
    const idx = forcedIndex == null ? Math.max(0, list.findIndex((d) => d.id === state.current)) : forcedIndex;
    list.forEach((d, i) => {
      let pos = i - idx;
      if (list.length >= 5){
        if (pos > 2 && pos >= list.length - 2) pos -= list.length;
        if (pos < -2 && pos <= -(list.length - 2)) pos += list.length;
      }
      const el = cardEls.get(d.id);
      if (!el) return;
      el.dataset.pos = (pos >= -2 && pos <= 2) ? String(pos) : 'hide';
      const img = el.querySelector('img');
      if (img) img.loading = Math.abs(pos) <= 1 ? 'eager' : 'lazy';
    });
  }

  /* ---------- 首屏文字 ---------- */
  function currentDish(){
    const list = filtered(), all = allDishes();
    return list.find((d) => d.id === state.current) || list[0] || all.find((d) => d.id === state.current) || all[0] || null;
  }
  function renderHero(){
    const d = currentDish(), all = allDishes(), list = filtered();
    const index = list.length ? Math.max(0, list.findIndex((x) => x.id === (d && d.id))) : -1;
    $('dish-index').textContent = String(Math.max(0, index) + 1).padStart(2,'0');
    $('dish-total').textContent = String(list.length).padStart(2,'0');
    if (!d){
      $('dish-title').textContent = '菜单空了';
      $('dish-price').textContent = '—'; $('dish-taste').textContent = '待添加';
      $('dish-distance').textContent = '—';
      $('dish-reason').textContent = all.length ? '当前筛选下没有餐品，点「清除筛选」看看全部。' : '点「添加餐品」或「重置菜单」重新开始。';
    } else {
      $('dish-title').textContent = d.name;
      $('dish-price').textContent = `¥${d.price}`;
      $('dish-taste').textContent = d.taste;
      $('dish-distance').textContent = `步行约 ${d.distance} 米`;
      $('dish-reason').textContent = d.reason;
      if (state.current !== d.id){ state.current = d.id; }
    }
    document.querySelector('.badge-local').textContent = all.length + ' 款工作餐';
    const fav = !!d && state.favorites.includes(d.id);
    $('btn-fav').setAttribute('aria-pressed', String(fav));
    $('fav-label').textContent = fav ? '已收藏' : '收藏';
  }

  /* ---------- 筛选 ---------- */
  function renderChips(){
    const wrap = $('taste-chips'); wrap.innerHTML = '';
    ['全部'].concat(TASTES).forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = t; b.dataset.taste = t;
      b.setAttribute('aria-pressed', String(state.filters.taste === t));
      b.addEventListener('click', () => {
        state.filters.taste = t; save(); render();
      });
      wrap.appendChild(b);
    });
  }
  function renderFilterNote(){
    const f = state.filters, parts = [];if(radius33)parts.push(radius33+' 米内');
    if (f.budget < 60) parts.push(`预算 ≤ ¥${f.budget}`);
    if (f.taste !== '全部') parts.push(f.taste);
    if (f.onlyFav) parts.push('只看收藏');
    $('budget-out').textContent = f.budget >= 60 ? '不限' : `≤ ¥${f.budget}`;
    $('budget').value = f.budget;
    $('only-fav').checked = !!f.onlyFav;
    const n = filtered().length, total = allDishes().length;
    $('filter-note').textContent = parts.length
      ? `已按 ${parts.join(' · ')} 筛选，命中 ${n} 款（菜单共 ${total} 款）。${n === 0 ? '可点「清除筛选」恢复。' : ''}`
      : `未设置筛选，展示全部 ${total} 款工作餐。`;
  }
  function clearFilters(){radius33=0;
    state.filters = { budget:60, taste:'全部', onlyFav:false };
    save(); render(); toast('已清除筛选'); feedback('');
  }

  /* ---------- 统计 ---------- */
  function renderStats(){
    const list = filtered();
    $('stat-count').textContent = `${list.length} 款`;
    $('stat-avg').textContent = list.length ? `¥${(list.reduce((s,d) => s + Number(d.price), 0) / list.length).toFixed(1)}` : '—';
    const favs = existingFavorites();
    $('stats-source').textContent = `来自 ${state.picks.length} 次选择与 ${favs.length} 个收藏`;
    const counts = {};
    state.picks.forEach((p) => { if (p.taste) counts[p.taste] = (counts[p.taste] || 0) + 1; });
    favs.forEach((id) => { const d = allDishes().find((x) => x.id === id); if (d) counts[d.taste] = (counts[d.taste] || 0) + 1; });
    const entries = Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0,4);
    const total = Object.values(counts).reduce((a,b) => a+b, 0);
    const box = $('pref-bars'); box.innerHTML = '';
    if (!total){ box.innerHTML = '<span class="pref-empty">还没有选择或收藏，先定一款看看。</span>'; return; }
    const max = entries[0][1];
    entries.forEach(([taste, count]) => {
      const item = document.createElement('div'); item.className = 'pref-item';
      item.innerHTML = `<span>${esc(taste)}</span><span class="pref-track"><span class="pref-fill" style="width:${Math.round(count/max*100)}%"></span></span><b class="num">${Math.round(count/total*100)}%</b>`;
      box.appendChild(item);
    });
  }

  /* ---------- 我的菜单 ---------- */
  function renderTable(){
    const body = $('menu-body'), all = allDishes(); body.innerHTML = '';
    $('empty-list').hidden = all.length > 0;
    all.forEach((d) => {
      const fav = state.favorites.includes(d.id);
      const tr = document.createElement('tr');
      if (d.id === state.current) tr.className = 'is-current';
      tr.innerHTML = `<td class="cell-name">${esc(d.name)}${d.custom?'<span class="custom-mark">自定义</span>':''}</td>
        <td class="num">¥${Number(d.price)}</td>
        <td><span class="mini-tag">${esc(d.taste)}</span></td>
        <td class="num">约 ${Number(d.distance)} m</td>
        <td class="cell-reason">${esc(d.reason)}</td>
        <td class="cell-actions">
          <button type="button" class="btn btn-text row-view" data-id="${esc(d.id)}">看这款</button>
          <button type="button" class="btn btn-outline row-fav" data-id="${esc(d.id)}" aria-pressed="${fav}">${fav?'已收藏':'收藏'}</button>
          <button type="button" class="btn btn-text row-del" data-id="${esc(d.id)}">删除</button>
        </td>`;
      body.appendChild(tr);
    });
  }
  function readDraft(){
    return { name:$('f-name').value.trim(), price:$('f-price').value.trim(), taste:$('f-taste').value,
             distance:$('f-distance').value.trim(), reason:$('f-reason').value.trim() };
  }
  function fillDraft(){
    const d = state.draft || emptyDraft();
    $('f-name').value = d.name || ''; $('f-price').value = d.price || '';
    $('f-taste').value = TASTES.includes(d.taste) ? d.taste : '咸香';
    $('f-distance').value = d.distance || ''; $('f-reason').value = d.reason || '';
  }
  function validate(v){
    const e = {};
    if (!v.name) e.name = '请填写餐品名称'; else if (v.name.length > 20) e.name = '名称不超过 20 字';
    if (!v.price || !/^\d+$/.test(v.price) || Number(v.price) < 5 || Number(v.price) > 200) e.price = '请填 5–200 的整数';
    if (!TASTES.includes(v.taste)) e.taste = '请选择口味';
    if (v.distance === '' || !/^\d+$/.test(v.distance) || Number(v.distance) > 2000) e.distance = '请填 0–2000 的整数';
    if (!v.reason) e.reason = '请填一句推荐理由'; else if (v.reason.length > 60) e.reason = '理由不超过 60 字';
    return e;
  }
  function showErrors(errors){
    ['name','price','taste','distance','reason'].forEach((k) => {
      $('e-'+k).textContent = errors[k] || '';
      $('f-'+k).setAttribute('aria-invalid', errors[k] ? 'true' : 'false');
    });
  }

  /* ---------- 结果与分享 ---------- */
  function shareText(r){
    if (!r) return '还没有可分享的结果。';
    return `今天中午吃什么 · 我选了${r.name}（¥${r.price} · ${r.taste} · 步行约 ${r.distance} m）。\n理由：${r.reason}\n—— 来自「今天中午吃什么」3D 灵感菜单盲选器`;
  }
  function renderResult(){
    const r = state.lastResult;
    $('result-name').textContent = r ? r.name : '还没有定过';
    $('result-meta').textContent = r ? `¥${r.price} · ${r.taste} · 约 ${r.distance} m · ${r.time}` : '点一次「随机定格」就有结论了';
    $('result-reason').textContent = r ? r.reason : '';
    const note = r ? MOOD_NOTES[r.taste] : null;
    $('ticket-stamp').hidden = !r;
    $('mood-note').textContent = note ? `今日口味签 · ${note}` : '';
    $('mood-note').hidden = !note;
    $('share-text').value = shareText(r);
    const ul = $('record-list'); ul.innerHTML = '';
    if (!state.picks.length){ ul.innerHTML = '<li class="record-empty">暂无记录</li>'; }
    else state.picks.slice(0,5).forEach((p) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${esc(p.name)} · ${esc(p.taste)}</span><span>${esc(p.time)}</span>`;
      ul.appendChild(li);
    });
    $('record-note').textContent = state.picks.length
      ? `共 ${state.picks.length} 次选择，这里显示最近 ${Math.min(state.picks.length, 5)} 次`
      : '还没有选择记录';
  }

  /* ---------- URL 状态（file:// 下用 hash 深链） ---------- */
  function syncHash(){
    const p = new URLSearchParams();
    if (state.filters.budget < 60) p.set('budget', state.filters.budget);
    if (state.filters.taste !== '全部') p.set('taste', state.filters.taste);
    if (state.filters.onlyFav) p.set('fav','1');
    if (radius33) p.set('radius', radius33);
    if (state.current) p.set('dish', state.current);
    try { history.replaceState(null, '', '#' + p.toString()); } catch(e){ /* 忽略不支持的环境 */ }
  }
  function readHash(){
    const p = new URLSearchParams(location.hash.replace(/^#/,''));
    if (p.has('budget')) { const b = Number(p.get('budget')); if (b >= 20 && b <= 60) state.filters.budget = b; }
    if (p.has('taste') && ['全部'].concat(TASTES).includes(p.get('taste'))) state.filters.taste = p.get('taste');
    if (p.has('fav')) state.filters.onlyFav = p.get('fav') === '1';
    if ([300,500].includes(+p.get('radius'))) radius33 = +p.get('radius');
    if (p.has('dish') && typeof p.get('dish') === 'string') state.current = p.get('dish');
  }

  /* ---------- 统一渲染 ---------- */
  function render(){window.refresh33?.();
    const list = filtered();
    if (!list.some((d) => d.id === state.current)) state.current = list.length ? list[0].id : (allDishes()[0] ? allDishes()[0].id : '');
    renderChips(); renderFilterNote(); renderHero(); renderCards(); renderStats(); renderTable(); renderResult(); syncHash();
  }

  /* ---------- 核心操作 ---------- */
  function setCurrent(id, automatic = false){
    state.current = id;
    const cover = window.frameElement?.hasAttribute('data-motion-cover');
    updatePositions(); renderHero();
    if (!automatic && !cover) save();
    if (!cover) renderTable();
    syncHash();
    document.dispatchEvent(new Event('dishchange'));
  }
  function browse(step){
    const list = filtered();
    if (!list.length){ toast('当前筛选下没有餐品，可清除筛选'); return; }
    const idx = Math.max(0, list.findIndex((d) => d.id === state.current));
    setCurrent(list[(idx + step + list.length) % list.length].id);
    feedback('');
  }
  let busy = false;
  function setBusy(on){
    busy = on;
    $('btn-random').disabled = on;
    $('btn-random').setAttribute('aria-busy', String(on));
    $('random-label').textContent = on ? '正在帮你定…' : '随机定格';
  }
  async function spin(list){
    if (!list.length || reduceMotion() || document.documentElement.classList.contains('flat')) { await delay(160); return; }
    $('cards').classList.add('spinning');
    for (let i = 0; i < 9; i++){
      updatePositions(i % list.length);
      await delay(78);
    }
    $('cards').classList.remove('spinning');
  }
  async function randomPick(){
    if (busy) return;
    setBusy(true);
    const pool = filtered();
    feedback('');
    try {
      await spin(pool);
      if (!pool.length){
        feedback('当前筛选下没有候选餐品。 <button type="button" data-fb="clear">清除筛选</button> <button type="button" data-fb="retry">重试</button>', true);
        return;
      }
      const d = pool[Math.floor(Math.random() * pool.length)];
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      state.picks.unshift({ id:d.id, name:d.name, taste:d.taste, time });
      if (state.picks.length > 60) state.picks.length = 60;
      state.lastResult = { id:d.id, name:d.name, price:d.price, taste:d.taste, distance:d.distance, reason:d.reason, time };
      state.current = d.id;
      save();
      updatePositions(); renderHero(); renderStats(); renderTable(); renderResult(); syncHash();
      feedback(`定好了：${esc(d.name)}。就吃这个。`);
      spawnConfetti();
      $('result-card').classList.add('just-picked');
      setTimeout(() => $('result-card').classList.remove('just-picked'), 420);
      toast(`已记下「${d.name}」，可在下方复制结论`);
    } finally { setBusy(false); }
  }
  function toggleFav(id){
    const d = allDishes().find((x) => x.id === id);
    if (!d) return;
    const had = state.favorites.includes(id);
    state.favorites = had ? state.favorites.filter((x) => x !== id) : state.favorites.concat(id);
    save(); render(); feedback('');
    if (!had) popHeart();
    toast(had ? `已取消收藏「${d.name}」` : `已收藏「${d.name}」`, '撤销', () => {
      state.favorites = had ? state.favorites.concat(id) : state.favorites.filter((x) => x !== id);
      save(); render(); toast('已撤销');
    });
  }
  function deleteDish(id){
    const d = allDishes().find((x) => x.id === id);
    if (!d) return;
    const snapshot = JSON.stringify({ custom:state.custom, removed:state.removed, favorites:state.favorites, current:state.current });
    if (d.custom) state.custom = state.custom.filter((x) => x.id !== id);
    else state.removed = state.removed.concat(id);
    state.favorites = state.favorites.filter((x) => x !== id);
    save(); render(); feedback('');
    toast(`已删除「${d.name}」`, '撤销', () => {
      Object.assign(state, JSON.parse(snapshot));
      save(); render(); toast('已撤销删除');
    });
  }
  async function copyResult(){
    if (!state.lastResult){ toast('先点「随机定格」生成结果'); return; }
    const ta = $('share-text');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(ta.value);
      else { ta.select(); if (!document.execCommand('copy')) throw new Error('copy failed'); }
      toast('已复制中文结论，可贴到任意聊天里');
    } catch(e){
      ta.focus(); ta.select();
      toast('复制未成功，文案已选中，可手动复制。', '重试', copyResult);
    }
  }

  /* ---------- 事件绑定 ---------- */
  $('btn-random').addEventListener('click', randomPick);
  $('btn-retry-pick').addEventListener('click', randomPick);
  $('btn-prev').addEventListener('click', () => browse(-1));
  $('btn-next').addEventListener('click', () => browse(1));
  $('btn-fav').addEventListener('click', () => { const d = currentDish(); if (d) toggleFav(d.id); });
  $('btn-clear').addEventListener('click', clearFilters);
  $('btn-empty-clear').addEventListener('click', clearFilters);
  $('budget').addEventListener('input', (e) => { state.filters.budget = Number(e.target.value); save(); render(); });
  $('only-fav').addEventListener('change', (e) => { state.filters.onlyFav = e.target.checked; save(); render(); });
  $('pick-feedback').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-fb]'); if (!b) return;
    if (b.dataset.fb === 'clear') clearFilters(); else randomPick();
  });
  $('btn-copy').addEventListener('click', copyResult);

  $('btn-toggle-add').addEventListener('click', () => {
    const form = $('add-form'), open = form.hidden;
    form.hidden = !open;
    $('btn-toggle-add').setAttribute('aria-expanded', String(open));
    if (open) $('f-name').focus();
  });
  $('btn-cancel-add').addEventListener('click', () => {
    $('add-form').hidden = true; $('btn-toggle-add').setAttribute('aria-expanded','false');
  });
  $('add-form').addEventListener('input', () => { state.draft = readDraft(); save(); $('draft-hint').textContent = '草稿已留着'; });
  let addBusy = false;
  $('add-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (addBusy) return;
    const v = readDraft(), errors = validate(v);
    showErrors(errors);
    if (Object.keys(errors).length){
      const first = Object.keys(errors)[0];
      $('f-'+first).focus();
      toast('还有几项没填对，改完可以重新提交');
      return;
    }
    addBusy = true;
    const btn = $('btn-add'); btn.disabled = true; btn.textContent = '正在添加…';
    await delay(300);
    const d = { id:'c' + Date.now().toString(36), name:v.name, price:Number(v.price), taste:v.taste,
                distance:Number(v.distance), reason:v.reason, custom:true };
    state.custom.push(d);
    state.draft = emptyDraft();
    state.current = d.id;
    save();
    fillDraft(); showErrors({}); render();
    addBusy = false; btn.disabled = false; btn.textContent = '加入菜单';
    $('draft-hint').textContent = '没填完也会留着';
    $('add-form').hidden = true; $('btn-toggle-add').setAttribute('aria-expanded','false');
    toast(`已加入「${d.name}」，统计已更新`);
  });

  $('menu-body').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const id = b.dataset.id;
    if (b.classList.contains('row-view')){
      setCurrent(id);
      $('dish-title').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block:'center' });
    } else if (b.classList.contains('row-fav')) toggleFav(id);
    else if (b.classList.contains('row-del')) deleteDish(id);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if ($('confirm-dialog').open) return;
    if (t.closest && t.closest('.table-wrap')) return;
    e.preventDefault(); browse(e.key === 'ArrowRight' ? 1 : -1);
  });

  let dragX = null, dragged = false;
  const stage = $('stage');
  stage.addEventListener('dragstart', (e) => e.preventDefault());
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragX = e.clientX; dragged = false; stage.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => { if (dragX !== null && Math.abs(e.clientX - dragX) > 12) dragged = true; });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || dragX !== null || !effectsAllowed()) return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    stage.style.setProperty('--tilt-y', (nx * 14).toFixed(2) + 'deg');
    stage.style.setProperty('--tilt-x', (-ny * 10).toFixed(2) + 'deg');
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.setProperty('--tilt-y', '0deg');
    stage.style.setProperty('--tilt-x', '0deg');
  });
  function endDrag(e){
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = null; stage.classList.remove('dragging');
    if (Math.abs(dx) > 40){ browse(dx < 0 ? 1 : -1); }
    setTimeout(() => { dragged = false; }, 30);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', () => { dragX = null; stage.classList.remove('dragging'); });

  /* 重置：确认弹窗 + 焦点归还（原生 dialog） */
  const dlg = $('confirm-dialog');
  $('btn-reset').addEventListener('click', () => {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else if (window.confirm('重置菜单？会清空新增、删除、收藏、草稿与选择记录。')) doReset();
  });
  $('confirm-cancel').addEventListener('click', () => dlg.close());
  $('confirm-ok').addEventListener('click', () => { dlg.close(); doReset(); });
  function doReset(){radius33=0;
    try { localStorage.removeItem(KEY); } catch(e){}
    state = defaults(); save(); render(); fillDraft(); showErrors({}); feedback('');
    toast('菜单已恢复最初的 10 款工作餐');
  }

  /* 静态降级与初始化 */
  if (!(window.CSS && CSS.supports && CSS.supports('transform-style','preserve-3d'))) document.documentElement.classList.add('flat');
  readHash(); fillDraft(); render();

  // Rotate the same real dishes in the idle page and in the gallery. Browsing never records a pick.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function stopRotation(){ clearInterval(timer); }
  if (!motion.matches) {
    timer = setInterval(() => {
      if (document.hidden || busy || motion.matches || dragX !== null) return;
      const list = filtered();
      if (list.length < 2) return;
      const current = list.findIndex(item => item.id === state.current);
      setCurrent(list[(current + 1) % list.length].id, true);
    }, 4800);
    for (const event of ['pointerdown','keydown','focusin','wheel','touchstart']) {
      document.addEventListener(event, stopRotation, {capture:true,once:true,passive:true});
    }
    motion.addEventListener('change', stopRotation, {once:true});
  }
})();
