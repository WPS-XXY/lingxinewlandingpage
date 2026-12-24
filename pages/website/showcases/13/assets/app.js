/* 经营罗盘 · 应用逻辑 */
(function () {
  'use strict';
  const D = window.FINData;
  const C = window.FINCharts;
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const METRICS = {
    rev: { label: '营收', unit: '万元', kind: 'money' },
    np: { label: '净利润', unit: '万元', kind: 'money' },
    gm: { label: '毛利率', unit: '%', kind: 'pct' },
    rr: { label: '回款率', unit: '%', kind: 'pct' }
  };

  const KPIS = [
    { key: 'rev', label: '营业收入', unit: '万元', kind: 'money', tip: '按交付确认口径统计，金额为不含税收入' },
    { key: 'np', label: '净利润', unit: '万元', kind: 'money', tip: '扣除非经常性损益后的归母净利润' },
    { key: 'gm', label: '毛利率', unit: '%', kind: 'pct', tip: '（营业收入 − 营业成本）/ 营业收入' },
    { key: 'rr', label: '回款率', unit: '%', kind: 'pct', tip: '当期回款金额 / 当期营业收入' }
  ];

  const state = {
    model: D.buildBuiltin(),
    period: 'all',
    metric: 'rev',
    mix: 'donut',
    visible: new Set(),
    search: '',
    region: 'all',
    growth: 'all',
    sort: { key: 'q', dir: 'asc' },
    page: 1,
    pageSize: 6,
    pending: null,
    highlight: null
  };

  /* ---------------- 格式化 ---------------- */
  const fmtNum = (v, dec) => {
    if (v == null || !isFinite(v)) return '—';
    return Number(v).toLocaleString('zh-CN', { minimumFractionDigits: dec == null ? 1 : dec, maximumFractionDigits: dec == null ? 1 : dec });
  };
  const fmtSigned = (v, suffix) => {
    if (v == null || !isFinite(v)) return '—';
    return (v > 0 ? '+' : '') + v.toFixed(1) + (suffix || '%');
  };
  const fmtValue = (v, kind) => (kind === 'pct' ? (v == null ? '—' : v.toFixed(1) + '%') : fmtNum(v));

  function badgeHTML(label, value, kind, shortLabel) {
    const key = shortLabel
      ? `<span class="k-full">${label}</span><span class="k-short">${shortLabel}</span>`
      : label;
    if (value == null || !isFinite(value)) {
      return `<span class="badge badge--neutral"><span class="badge__k">${key}</span><span class="badge__v">—</span></span>`;
    }
    const v = Math.round(value * 10) / 10;
    const cls = v > 0 ? 'pos' : v < 0 ? 'neg' : 'neutral';
    const arrow = v > 0 ? '▲' : v < 0 ? '▼' : '';
    const txt = v === 0 ? '0.0' + (kind === 'pp' ? 'pp' : '%') : fmtSigned(v, kind === 'pp' ? 'pp' : '%');
    return `<span class="badge badge--${cls}"><span class="badge__k">${key}</span><span class="badge__arrow">${arrow}</span><span class="badge__v">${txt}</span></span>`;
  }

  function animateNumber(el, value, formatter) {
    const from = Number(el.dataset.raw);
    const to = Number(value);
    el.dataset.raw = String(to);
    const token = (el.__anim = (el.__anim || 0) + 1);
    if (!isFinite(to)) { el.textContent = '—'; return; }
    if (reduced || !isFinite(from)) { el.textContent = formatter(to); return; }
    const t0 = performance.now();
    const dur = 460;
    const step = now => {
      if (el.__anim !== token) return;
      const p = Math.max(0, Math.min(1, (now - t0) / dur));
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = formatter(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2800);
  }

  /* ---------------- 周期选择 ---------------- */
  function renderPeriodTrack() {
    const track = $('#periodTrack');
    track.querySelectorAll('.period__btn').forEach(b => b.remove());
    const items = [{ key: 'all', label: '全年' }].concat(
      state.model.quarters.map(q => ({ key: 'Q' + (q.q + 1), label: 'Q' + (q.q + 1) }))
    );
    items.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'period__btn' + (state.period === it.key ? ' is-active' : '');
      b.dataset.period = it.key;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', state.period === it.key ? 'true' : 'false');
      b.textContent = it.label;
      if (it.key === 'Q' + state.model.quarters.length && /快照/.test(state.model.meta.note || '')) {
        const s = document.createElement('span');
        s.className = 'snap';
        s.textContent = '快照';
        b.appendChild(s);
      }
      b.addEventListener('click', () => setPeriod(it.key));
      track.appendChild(b);
    });
    moveThumb();
  }

  function moveThumb() {
    const btn = $('#periodTrack .period__btn.is-active');
    const thumb = $('#periodThumb');
    if (!btn || !thumb) return;
    thumb.style.width = btn.offsetWidth + 'px';
    thumb.style.transform = `translateX(${Math.max(0, btn.offsetLeft - 3)}px)`;
  }

  function setPeriod(key) {
    if (state.period === key) return;
    state.period = key;
    state.page = 1;
    $$('#periodTrack .period__btn').forEach(b => {
      const on = b.dataset.period === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    moveThumb();
    renderKpis();
    renderChart();
    renderMix();
    renderTable(true);
    updateTexts();
  }

  /* ---------------- KPI ---------------- */
  function renderKpis() {
    const host = $('#kpis');
    const stats = D.statsFor(state.model, state.period);
    if (!host.children.length) {
      host.innerHTML = KPIS.map(k => `
        <article class="kpi${k.key === 'rev' ? ' kpi--hero' : ''}" data-kpi="${k.key}">
          <div class="kpi__top">
            <button class="kpi__label jump" aria-pressed="${state.metric===k.key}">${k.label}</button>
            <button class="hint" type="button" data-tip="${k.tip}" aria-label="${k.label}口径">?</button>
          </div>
          <div class="kpi__body">
            <div class="kpi__value"><span class="kpi__num" data-raw="">—</span><span class="kpi__unit">${k.unit}</span></div>
            <svg class="kpi__spark" aria-hidden="true"></svg>
          </div>
          <div class="kpi__badges"></div>
        </article>`).join('');
      host.querySelectorAll('.hint').forEach(h => {
        h.addEventListener('mouseenter', e => showTip(e.currentTarget, h.dataset.tip));
        h.addEventListener('mouseleave', hideTip);
        h.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          const tip = document.getElementById('floatTip');
          if (tip && !tip.hidden) hideTip(); else showTip(h, h.dataset.tip);
        });
      });
    }
    KPIS.forEach(k => {
      const card = host.querySelector(`[data-kpi="${k.key}"]`);
      const numEl = card.querySelector('.kpi__num');
      animateNumber(numEl, stats[k.key], v => fmtNum(v));
      card.querySelector('.kpi__unit').textContent = k.unit;
      const yoy = k.kind === 'pct' ? D.yoyPp(stats[k.key], stats.prev && stats.prev[k.key]) : D.yoyPct(stats[k.key], stats.prev && stats.prev[k.key]);
      const qoq = stats.qoq ? (k.kind === 'pct' ? D.yoyPp(stats.qoq.cur[k.key], stats.qoq.base[k.key]) : D.yoyPct(stats.qoq.cur[k.key], stats.qoq.base[k.key])) : null;
      card.querySelector('.kpi__badges').innerHTML =
        badgeHTML('同比', yoy, k.kind === 'pct' ? 'pp' : 'pct') +
        badgeHTML(stats.qoqLabel || '环比', qoq, k.kind === 'pct' ? 'pp' : 'pct', '环比');
      const cur = D.quarterAgg(state.model, k.key);
      const prev = state.model.prev ? state.model.prev.total[k.key] : null;
      C.renderSpark(card.querySelector('.kpi__spark'), cur, prev, '#1d4ed8');
    });
  }

  function showTip(anchor, text) {
    let tip = document.getElementById('floatTip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'floatTip';
      tip.className = 'float-tip';
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    tip.hidden = false;
    const r = anchor.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - 220, Math.max(8, r.left - 60)) + 'px';
    tip.style.top = r.bottom + 8 + 'px';
  }
  function hideTip() {
    const tip = document.getElementById('floatTip');
    if (tip) tip.hidden = true;
  }

  /* ---------------- 趋势图 ---------------- */
  function chartSeries() {
    const m = state.model;
    return [{ key: 'total', name: '合计', color: '#62e1ff', width: 3.5, area: true }]
      .concat(m.regions.map(r => ({ key: r.id, name: r.short, color: r.color, width: 1.8 })));
  }

  function renderChart(instant) {
    const m = state.model;
    const met = METRICS[state.metric];
    const series = chartSeries();
    const values = { total: m.total[state.metric].slice() };
    m.regions.forEach(r => { values[r.id] = r[state.metric].slice(); });
    series.forEach(s => { s.visible = state.visible.has(s.key); });

    const pts = m.points.map(p => ({ label: p.label, q: p.q }));
    const focusQ = state.period === 'all' ? null : Number(state.period.replace(/\D/g, '')) - 1;
    const focusLabel = state.period === 'all' ? '' : state.period + (m.granularity === 'month' ? ' · ' + m.points.filter(p => p.q === focusQ).map(p => p.label).join('–') : '');

    C.renderLine($('#lineChart'), {
      points: pts,
      series,
      values,
      focusQ,
      focusLabel,
      zeroBased: met.kind === 'money',
      instant: !!instant,
      axisFormat: v => (met.kind === 'pct' ? v.toFixed(0) + '%' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v)),
      valueFormat: v => fmtValue(v, met.kind),
      tipYear: m.yearLabel,
      ariaLabel: `${met.label}趋势对比图`
    });

    const stats = D.statsFor(m, state.period);
    const idxs = D.pointIndexes(m, state.period);
    const regionVals = m.regions.map(r => ({ r, v: D.sumAt(r.rev, idxs) }));
    const totalRev = regionVals.reduce((s, x) => s + x.v, 0);
    const top = regionVals.slice().sort((a, b) => b.v - a.v)[0];
    const foot = [];
    foot.push(['期间合计', met.kind === 'pct' ? fmtValue(stats[state.metric], 'pct') : fmtNum(stats[state.metric]) + ' 万']);
    if (stats.qoq) {
      const qv = met.kind === 'pct' ? D.yoyPp(stats.qoq.cur[state.metric], stats.qoq.base[state.metric]) : D.yoyPct(stats.qoq.cur[state.metric], stats.qoq.base[state.metric]);
      foot.push([stats.qoqLabel, fmtSigned(qv, met.kind === 'pct' ? 'pp' : '%')]);
    }
    if (top && totalRev) foot.push(['营收占比最高', `${top.r.short} ${(top.v / totalRev * 100).toFixed(1)}%`]);
    if (met.kind === 'pct' && $('#lineChart').__scale) {
      foot.push(['纵轴起点', `自 ${Math.round($('#lineChart').__scale.lo)}% 起`]);
    }
    if (m.granularity === 'month' && state.metric === 'rev') {
      let peak = 0;
      m.total.rev.forEach((v, i) => { if (v > (m.total.rev[peak] || 0)) peak = i; });
      foot.push(['单月峰值', `${m.points[peak].label} ${fmtNum(m.total.rev[peak])} 万`]);
    }
    $('#chartFoot').innerHTML = foot.map(f => `<span class="chart-foot__item">${f[0]}<b>${f[1]}</b></span>`).join('');
  }

  function renderLegend() {
    const host = $('#legend');
    const series = chartSeries();
    host.innerHTML = '';
    series.forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.visible.has(s.key) ? '' : ' is-off');
      b.dataset.series = s.key;
      b.setAttribute('aria-pressed', state.visible.has(s.key) ? 'true' : 'false');
      b.innerHTML = `<i class="chip__dot" style="background:${s.color}"></i>${s.name}`;
      b.addEventListener('click', () => {
        if (state.visible.has(s.key) && state.visible.size === 1) { toast('至少保留一个数据系列'); return; }
        if (state.visible.has(s.key)) state.visible.delete(s.key); else state.visible.add(s.key);
        renderLegend();
        renderChart(true);
      });
      b.addEventListener('mouseenter', () => setHighlight(s.key));
      b.addEventListener('mouseleave', () => setHighlight(null));
      b.addEventListener('focus', () => setHighlight(s.key));
      b.addEventListener('blur', () => setHighlight(null));
      host.appendChild(b);
    });
  }

  function setHighlight(key) {
    state.highlight = key;
    $$('#lineSvg [data-series]').forEach(g => {
      g.style.opacity = key && g.dataset.series !== key ? .16 : 1;
      g.style.transition = 'opacity .16s ease';
    });
    $$('.mix-list__row').forEach(r => r.classList.toggle('is-hot', !!key && r.dataset.region === key));
    if (key && $('#lineChart').__hideTip) $('#lineChart').__hideTip();
  }

  /* ---------------- 区域结构 ---------------- */
  function renderMix() {
    const m = state.model;
    const idxs = D.pointIndexes(m, state.period);
    const qs = state.period === 'all' ? m.quarters.map(q => q.q) : [Number(state.period.replace(/\D/g, '')) - 1];
    const items = m.regions.map(r => {
      const value = D.sumAt(r.rev, idxs);
      let prev = null;
      if (m.prev && m.prev.regions[r.id]) prev = qs.reduce((s, q) => s + (m.prev.regions[r.id].rev[q] || 0), 0);
      return {
        id: r.id, name: r.short, full: r.name, color: r.color, value,
        yoy: prev ? (value / prev - 1) * 100 : null
      };
    });
    const total = items.reduce((s, i) => s + i.value, 0);
    items.forEach(i => { i.share = total ? i.value / total * 100 : 0; });
    const sorted = items.slice().sort((a, b) => b.value - a.value);

    $('#mixSub').textContent = `${state.period === 'all' ? '全年' : state.period}营收占比（${m.yearLabel} 年）`;
    const host = $('#mixView');
    if (state.mix === 'donut') {
      host.innerHTML = '<div class="donut-wrap"><div class="donut" id="donutHost"></div><ul class="mix-list" id="mixList"></ul></div>';
      C.renderDonut($('#donutHost'), items, { value: fmtNum(total), label: '万元 · 合计' });
      const list = $('#mixList');
      sorted.forEach(it => {
        const li = document.createElement('li');
        li.className = 'mix-list__row';
        li.dataset.region = it.id;
        li.innerHTML = `<i class="mix-list__dot" style="background:${it.color}"></i>
          <span class="mix-list__name">${it.full}</span>
          <span class="mix-list__val">${fmtNum(it.value)}</span>
          <span class="mix-list__share">${it.share.toFixed(1)}%</span>
          <span class="mix-list__yoy">${badgeHTML('', it.yoy, 'pct')}</span>`;
        li.addEventListener('mouseenter', () => setHighlight(it.id));
        li.addEventListener('mouseleave', () => setHighlight(null));
        list.appendChild(li);
      });
    } else {
      host.innerHTML = '<div class="bars" id="barsHost"></div>';
      C.renderBars($('#barsHost'), sorted.map(it => ({
        name: it.full, value: it.value, color: it.color,
        display: fmtNum(it.value), share: it.share.toFixed(1)
      })), '万元');
    }
  }

  /* ---------------- 明细表 ---------------- */
  function allRows() {
    const m = state.model;
    const qs = state.period === 'all' ? m.quarters.map(q => q.q) : [Number(state.period.replace(/\D/g, '')) - 1];
    const rows = [];
    qs.forEach(q => {
      m.regions.forEach(r => {
        const idxs = m.points.filter(p => p.q === q).map(p => p.i);
        const rev = D.sumAt(r.rev, idxs);
        const np = D.sumAt(r.np, idxs);
        const gm = D.weightedAt(r.gm, r.rev, idxs);
        const rr = D.weightedAt(r.rr, r.rev, idxs);
        const prevRev = m.prev && m.prev.regions[r.id] ? m.prev.regions[r.id].rev[q] : null;
        rows.push({
          q, qLabel: 'Q' + (q + 1), region: r, rev, np, gm, rr,
          yoy: prevRev ? (rev / prevRev - 1) * 100 : null
        });
      });
    });
    return rows;
  }

  function filteredRows() {
    let rows = allRows();
    const q = state.search.trim().toLowerCase();
    if (q) {
      rows = rows.filter(r => (`${r.qLabel} ${r.region.name} ${r.region.short}`).toLowerCase().includes(q));
    }
    if (state.region !== 'all') rows = rows.filter(r => r.region.id === state.region);
    if (state.growth === 'pos') rows = rows.filter(r => r.yoy != null && r.yoy > 0);
    if (state.growth === 'neg') rows = rows.filter(r => r.yoy != null && r.yoy < 0);
    if (state.growth === 'na') rows = rows.filter(r => r.yoy == null);

    const { key, dir } = state.sort;
    const mul = dir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      if (key === 'q') return (a.q - b.q) * mul || a.region._order - b.region._order;
      if (key === 'region') return a.region.name.localeCompare(b.region.name, 'zh-CN') * mul;
      const av = a[key], bv = b[key];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return (av - bv) * mul;
    });
    return rows;
  }

  function renderRegionFilter() {
    const host = $('#regionFilter');
    host.innerHTML = '';
    const mk = (label, value) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip--filter chip' + (state.region === value ? ' is-active' : '');
      b.textContent = label;
      b.addEventListener('click', () => { state.region = value; state.page = 1; renderRegionFilter(); renderTable(); });
      host.appendChild(b);
    };
    mk('全部区域', 'all');
    state.model.regions.forEach(r => mk(r.short, r.id));
  }

  window.rows33=filteredRows;function renderTable(animate) {
    const rows = filteredRows();
    const pages = Math.max(1, Math.ceil(rows.length / state.pageSize));
    state.page = Math.min(Math.max(1, state.page), pages);
    const start = (state.page - 1) * state.pageSize;
    const slice = rows.slice(start, start + state.pageSize);
    const maxRev = Math.max(1, ...rows.map(r => r.rev || 0));
    const body = $('#tableBody');
    body.classList.toggle('is-anim', !!animate);
    if (animate) {
      clearTimeout(body.__animTimer);
      body.__animTimer = setTimeout(() => body.classList.remove('is-anim'), 460);
    }
    if (!slice.length) {
      body.innerHTML = `<tr class="empty-row"><td colspan="8"><div class="empty"><b>没有符合条件的明细</b>试试清除搜索词，或切换区域与增长状态筛选。</div></td></tr>`;
    } else {
      body.innerHTML = slice.map(r => {
        const status = r.yoy == null ? '<span class="badge badge--neutral">同比待补充</span>'
          : r.yoy > 0 ? '<span class="badge badge--pos">正增长</span>'
          : r.yoy < 0 ? '<span class="badge badge--neg">负增长</span>'
          : '<span class="badge badge--neutral">持平</span>';
        return `<tr tabindex="0" data-region="${r.region.id}" data-q="${r.qLabel}" data-title="${r.qLabel} · ${r.region.name}" style="--rc:${r.region.color}">
          <td data-label="季度">${r.qLabel}</td>
          <td data-label="区域"><span class="cell-region"><i style="background:${r.region.color}"></i>${r.region.name}</span></td>
          <td data-label="营收（万元）"><span class="cell-strong cell-mono">${fmtNum(r.rev)}</span><span class="cell-bar"><i style="width:${((r.rev || 0) / maxRev * 100).toFixed(1)}%"></i></span></td>
          <td data-label="净利润（万元）"><span class="cell-mono">${fmtNum(r.np)}</span></td>
          <td data-label="毛利率">${fmtValue(r.gm, 'pct')}</td>
          <td data-label="回款率">${fmtValue(r.rr, 'pct')}</td>
          <td data-label="营收同比">${badgeHTML('', r.yoy, 'pct')}</td>
          <td data-label="状态">${status}</td>
        </tr>`;
      }).join('');
      body.querySelectorAll('tr').forEach((tr, i) => {
        const open = () => openDetail(slice[i]);
        tr.addEventListener('click', open);
        tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      });
    }
    const from = rows.length ? start + 1 : 0;
    const to = Math.min(rows.length, start + state.pageSize);
    $('#tableCount').textContent = `显示 ${from}–${to} 条，共 ${rows.length} 条`;
    $('#pagerPage').textContent = `${state.page} / ${pages}`;
    $('#pagerPrev').disabled = state.page <= 1;
    $('#pagerNext').disabled = state.page >= pages;
    $('#tableSub').textContent = `共 ${rows.length} 条，按季度与区域汇总${state.period === 'all' ? '' : '（' + state.period + '）'}`;
    updateScrollHint();

    $$('thead th.is-sortable').forEach(th => {
      const on = th.dataset.sort === state.sort.key;
      th.setAttribute('aria-sort', on ? (state.sort.dir === 'asc' ? 'ascending' : 'descending') : 'none');
    });
  }

  function updateScrollHint() {
    const wrap = document.querySelector('.table-wrap');
    const hint = document.getElementById('tableScrollHint');
    if (!wrap || !hint) return;
    hint.hidden = !(wrap.scrollWidth > wrap.clientWidth + 2);
  }

  function openDetail(row) {
    const m = state.model;
    $('#detailTitle').textContent = `${row.region.name} · ${row.qLabel}`;
    const items = [
      ['营业收入', fmtNum(row.rev), '万元'],
      ['净利润', fmtNum(row.np), '万元'],
      ['毛利率', fmtValue(row.gm, 'pct'), ''],
      ['回款率', fmtValue(row.rr, 'pct'), '']
    ];
    const prevRev = m.prev && m.prev.regions[row.region.id] ? m.prev.regions[row.region.id].rev[row.q] : null;
    const prevNp = m.prev && m.prev.regions[row.region.id] ? m.prev.regions[row.region.id].np[row.q] : null;
    $('#detailBody').innerHTML = `
      <div class="detail-grid">
        ${items.map(it => `<div class="detail-item"><span>${it[0]}</span><b>${it[1]}${it[2] ? `<small>${it[2]}</small>` : ''}</b></div>`).join('')}
      </div>
      <p class="detail-note">${row.region.name}${row.qLabel}营业收入同比 ${fmtSigned(row.yoy, '%')}，净利润同比 ${fmtSigned(prevNp ? (row.np / prevNp - 1) * 100 : null, '%')}；上年同期营收 ${prevRev != null ? fmtNum(prevRev) + ' 万元' : '—'}。数据口径见页面底部说明。</p>`;
    openModal($('#detailModal'));
  }

  /* ---------------- 洞察 ---------------- */
  function renderInsights() {
    const m = state.model;
    const stats = D.statsFor(m, 'all');
    const idxs = D.pointIndexes(m, 'all');
    const regionRows = m.regions.map(r => {
      const rev = D.sumAt(r.rev, idxs);
      const prev = m.prev && m.prev.regions[r.id] ? m.prev.regions[r.id].rev.reduce((s, v) => s + (v || 0), 0) : null;
      return { r, rev, prev, yoy: prev ? (rev / prev - 1) * 100 : null, share: stats.rev ? rev / stats.rev * 100 : 0 };
    });
    const best = regionRows.slice().sort((a, b) => (b.yoy == null ? -999 : b.yoy) - (a.yoy == null ? -999 : a.yoy))[0];
    const overallYoy = D.yoyPct(stats.rev, stats.prev && stats.prev.rev);

    const gmQ = D.quarterAgg(m, 'gm');
    const rrQ = D.quarterAgg(m, 'rr');
    const gmMaxI = gmQ.reduce((mi, v, i) => (v > (gmQ[mi] || -999) ? i : mi), 0);
    const rrMaxI = rrQ.reduce((mi, v, i) => (v > (rrQ[mi] || -999) ? i : mi), 0);
    const gmMin = Math.min.apply(null, gmQ.filter(v => v != null));
    const rrAnnual = stats.rr;
    const rrYoy = D.yoyPp(stats.rr, stats.prev && stats.prev.rr);

    const cards = [];
    cards.push({
      no: '区域增速',
      title: best ? best.r.name : '区域结构',
      value: best && best.yoy != null ? fmtSigned(best.yoy, '%') : best ? best.share.toFixed(1) + '%' : '—',
      text: best && best.yoy != null
        ? `全年营收 <b>${fmtNum(best.rev)} 万元</b>，同比增长 <b>${best.yoy.toFixed(1)}%</b>，高出集团整体 <b>${(best.yoy - overallYoy).toFixed(1)} 个百分点</b>，贡献 <b>${best.share.toFixed(1)}%</b> 的营收。`
        : `全年营收 <b>${fmtNum(best.rev)} 万元</b>，占集团 <b>${best.share.toFixed(1)}%</b>，为营收规模最大的区域。`
    });
    cards.push({
      no: '盈利质量',
      title: `第 ${gmMaxI + 1} 季度毛利率`,
      value: fmtValue(gmQ[gmMaxI], 'pct'),
      text: `第 ${gmMaxI + 1} 季度毛利率 <b>${fmtValue(gmQ[gmMaxI], 'pct')}</b>，较全年低点提升 <b>${(gmQ[gmMaxI] - gmMin).toFixed(1)} 个百分点</b>；全年毛利率 <b>${fmtValue(stats.gm, 'pct')}</b>，净利润 <b>${fmtNum(stats.np)} 万元</b>。`
    });
    cards.push({
      no: '回款质量',
      title: `第 ${rrMaxI + 1} 季度回款率`,
      value: fmtValue(rrQ[rrMaxI], 'pct'),
      text: `全年回款率 <b>${fmtValue(rrAnnual, 'pct')}</b>${rrYoy != null ? `，较上年提升 <b>${rrYoy.toFixed(1)} 个百分点</b>` : ''}；第 ${rrMaxI + 1} 季度 <b>${fmtValue(rrQ[rrMaxI], 'pct')}</b>，为全年最高。`
    });
    $('#insights').innerHTML = cards.map(c => `
      <article class="insight">
        <span class="insight__no">${c.no}</span>
        <div class="insight__head"><h3>${c.title}</h3><span class="insight__value">${c.value}</span></div>
        <p>${c.text}</p>
      </article>`).join('');
  }

  /* ---------------- 本期结论 ---------------- */
  function renderConclusion() {
    const m = state.model;
    const s = D.statsFor(m, state.period);
    const yoy = D.yoyPct(s.rev, s.prev && s.prev.rev);
    const label = state.period === 'all' ? '全年' : state.period;
    let html = `${label}营收 <b>${fmtNum(s.rev)} 万元</b>${yoy != null ? `，同比增长 <b>${yoy.toFixed(1)}%</b>` : ''}；毛利率 <b>${fmtValue(s.gm, 'pct')}</b>，回款率 <b>${fmtValue(s.rr, 'pct')}</b>。`;
    if (state.period === 'all') {
      const gmQ = D.quarterAgg(m, 'gm');
      let bi = -1, bv = -Infinity;
      gmQ.forEach((v, i) => { if (v != null && v > bv) { bv = v; bi = i; } });
      if (bi >= 0) html += `<span class="lede__extra"><br>第 ${bi + 1} 季度毛利率 <b>${fmtValue(bv, 'pct')}</b>，为全年最高。</span>`;
    }
    $('#ledeText').innerHTML = html;
  }

  /* ---------------- 文案 ---------------- */
  function updateTexts() {
    const m = state.model;
    const met = METRICS[state.metric];
    const range = m.granularity === 'month'
      ? `${m.yearLabel} 年 ${m.points[0].label}–${m.points[m.points.length - 1].label}`
      : `${m.yearLabel} 年 ${m.points[0].label}–${m.points[m.points.length - 1].label}`;
    const focus = state.period === 'all' ? '' : `，高亮 ${state.period}`;
    $('#chartSub').textContent = `${range}${focus}，单位：${met.unit}`;
    $('#updatedText').textContent = m.meta.updated;
    $('#yearTag').textContent = `${m.yearLabel} 年度`;
    $('#demoTag').textContent = m.meta.imported ? '已导入' : '季度合并报表';
    renderConclusion();
    $('#footerSource').textContent = m.meta.imported
      ? `${m.meta.source}，导入时间 ${m.meta.updated}`
      : `${m.meta.source}，每日 09:30 更新`;
    $('#noteImport').textContent = m.meta.imported
      ? `当前看板数据由本地文件导入，共 ${m.points.length} 个期间、${m.regions.length} 个区域。如需回到内置数据，可在导入面板中点击「恢复初始数据」。`
      : '支持导入 CSV 与 Excel（.xlsx）替换当前数据，需包含「季度」「区域」「营收」三列，可选「年度」「净利润」「毛利率」「回款率」。Q4 为 2026-12-20 快照数据。';
  }

  /* ---------------- 导入 ---------------- */
  function openModal(el) {
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length) setTimeout(() => focusable[0].focus(), 30);
    el.__trap = e => {
      if (e.key === 'Escape') { closeModal(el); return; }
      if (e.key !== 'Tab') return;
      const list = Array.from(el.querySelectorAll('button:not([disabled]), [href], input, select, [tabindex]:not([tabindex="-1"])')).filter(x => x.offsetParent !== null);
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', el.__trap);
  }

  function closeModal(el) {
    el.hidden = true;
    document.body.style.overflow = '';
    if (el.__trap) document.removeEventListener('keydown', el.__trap);
  }

  function resetImportUI() {
    state.pending = null;
    $('#importPreview').hidden = true;
    $('#importPreview').innerHTML = '';
    $('#importError').hidden = true;
    $('#importError').textContent = '';
    $('#confirmImport').disabled = true;
    $('#fileInput').value = '';
  }

  async function handleFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showImportError('文件超过 5 MB，请精简数据后重试。');
      return;
    }
    const name = file.name.toLowerCase();
    try {
      let rows;
      if (name.endsWith('.csv') || name.endsWith('.txt')) {
        rows = D.parseCSVText(await readText(file));
      } else if (name.endsWith('.xlsx')) {
        rows = await D.readXlsx(await file.arrayBuffer());
      } else {
        showImportError('暂不支持该格式，请使用 .csv 或 .xlsx 文件（.xls 请先另存为 .xlsx）。');
        return;
      }
      const res = D.rowsToRecords(rows, Number(state.model.yearLabel) || 2026);
      if (!res.ok) {
        showImportError(res.errors.join(' '));
        return;
      }
      const years = Array.from(new Set(res.records.map(r => r.year)));
      const quarters = Array.from(new Set(res.records.map(r => r.quarter)));
      const regions = Array.from(new Set(res.records.map(r => r.region)));
      state.pending = res.records;
      $('#importError').hidden = true;
      const preview = $('#importPreview');
      preview.hidden = false;
      const cols = ['年度', '季度', '区域', '营收', '净利润', '毛利率', '回款率'];
      preview.innerHTML = `
        <div class="import-preview__title">已读取文件：${file.name}</div>
        <table>
          <thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${res.records.slice(0, 5).map(r => `<tr>
            <td>${r.year}</td><td>${r.quarter ? 'Q' + r.quarter : '—'}</td><td>${r.region}</td>
            <td>${r.rev == null ? '—' : r.rev}</td><td>${r.np == null ? '—' : r.np}</td>
            <td>${r.gm == null ? '—' : r.gm}</td><td>${r.rr == null ? '—' : r.rr}</td>
          </tr>`).join('')}</tbody>
        </table>
        <div class="import-summary" style="padding:10px 12px 2px">
          <span class="summary-pill">共 <b>${res.records.length}</b> 行</span>
          <span class="summary-pill"><b>${years.length}</b> 个年度</span>
          <span class="summary-pill"><b>${quarters.length}</b> 个季度</span>
          <span class="summary-pill"><b>${regions.length}</b> 个区域</span>
        </div>
        <div class="import-ok">✓ 数据校验通过，可替换当前看板数据。</div>`;
      $('#confirmImport').disabled = false;
    } catch (err) {
      showImportError('文件解析失败：' + (err && err.message ? err.message : '未知错误') + '。可先下载模板核对列名。');
    }
  }

  function showImportError(msg) {
    state.pending = null;
    const box = $('#importError');
    box.textContent = msg;
    box.hidden = false;
    $('#importPreview').hidden = true;
    $('#confirmImport').disabled = true;
  }

  async function readText(file) {
    const buf = await file.arrayBuffer();
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch (e) {
      try { return new TextDecoder('gbk').decode(buf); }
      catch (e2) { return new TextDecoder('utf-8').decode(buf); }
    }
  }

  function applyModel(model) {
    state.model = model;
    state.period = 'all';
    state.metric = 'rev';
    state.mix = 'donut';
    state.visible = new Set(['total'].concat(model.regions.map(r => r.id)));
    state.search = '';
    state.region = 'all';
    state.growth = 'all';
    state.sort = { key: 'q', dir: 'asc' };
    state.page = 1;
    $('#tableSearch').value = '';
    $('#growthFilter').value = 'all';
    renderPeriodTrack();
    renderRegionFilter();
    renderLegend();
    renderAll();
  }

  function renderAll() {
    renderKpis();
    renderChart(true);
    renderMix();
    renderTable(true);
    renderInsights();
    updateTexts();
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    $('#kpis').addEventListener('click',e=>{
      const box=e.target.closest('[data-kpi]');
      if(box&&!e.target.closest('button:not(.jump)')) $('#metricTabs [data-metric="'+box.dataset.kpi+'"]')?.click();
    });
    $('#metricTabs').addEventListener('click', e => {
      const b = e.target.closest('[data-metric]');
      if (!b) return;
      state.metric = b.dataset.metric;
      $$('.jump').forEach(el=>el.setAttribute('aria-pressed',String(el.closest('[data-kpi]').dataset.kpi===state.metric)));
      $$('#metricTabs .seg__btn').forEach(x => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderChart();
      updateTexts();
    });

    $('#mixTabs').addEventListener('click', e => {
      const b = e.target.closest('[data-mix]');
      if (!b) return;
      state.mix = b.dataset.mix;
      $$('#mixTabs .seg__btn').forEach(x => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderMix();
    });

    $('#tableSearch').addEventListener('input', e => {
      state.search = e.target.value;
      state.page = 1;
      renderTable();
    });

    $('#growthFilter').addEventListener('change', e => {
      state.growth = e.target.value;
      state.page = 1;
      renderTable();
    });

    $('#detailTable').querySelectorAll('thead th.is-sortable').forEach(th => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        if (state.sort.key === key) state.sort.dir = state.sort.dir === 'asc' ? 'desc' : 'asc';
        else state.sort = { key, dir: key === 'q' || key === 'region' ? 'asc' : 'desc' };
        renderTable();
      });
    });

    $('#pagerPrev').addEventListener('click', () => { state.page -= 1; renderTable(true); });
    $('#pagerNext').addEventListener('click', () => { state.page += 1; renderTable(true); });

    $('#exportBtn').addEventListener('click', exportRows);

    $('#importBtn').addEventListener('click', () => { resetImportUI(); openModal($('#importModal')); });
    $('#footerImport').addEventListener('click', () => { resetImportUI(); openModal($('#importModal')); });

    $$('.modal [data-close]').forEach(el => el.addEventListener('click', () => closeModal(el.closest('.modal'))));

    const drop = $('#dropZone');
    drop.addEventListener('click', () => $('#fileInput').click());
    drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#fileInput').click(); } });
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('is-over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
    drop.addEventListener('drop', e => {
      e.preventDefault();
      drop.classList.remove('is-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
    $('#fileInput').addEventListener('change', e => {
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    });

    $('#downloadTpl').addEventListener('click', () => {
      const rows = D.templateRows(state.model);
      D.download(`经营数据模板_${state.model.yearLabel}.csv`, D.toCSV(rows));
      toast('已下载 CSV 模板');
    });

    $('#resetDemo').addEventListener('click', () => {
      applyModel(D.buildBuiltin());
      closeModal($('#importModal'));
      toast('已恢复初始数据');
    });

    $('#confirmImport').addEventListener('click', () => {
      if (!state.pending || !state.pending.length) return;
      const model = D.buildFromRecords(state.pending);
      applyModel(model);
      closeModal($('#importModal'));
      toast(`已导入 ${state.pending.length} 行数据，看板已刷新`);
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.hint')) hideTip();
    });

    window.addEventListener('resize', () => {
      moveThumb();
      clearTimeout(window.__resizeTimer);
      window.__resizeTimer = setTimeout(() => { renderChart(true); renderKpis(); updateScrollHint(); }, 160);
    });
  }

  function exportRows() {
    const rows = filteredRows();
    const head = ['季度', '区域', '营收(万元)', '净利润(万元)', '毛利率(%)', '回款率(%)', '营收同比(%)'];
    const body = rows.map(r => [
      r.qLabel, r.region.name, D.round1(r.rev), D.round1(r.np),
      r.gm == null ? '' : D.round1(r.gm), r.rr == null ? '' : D.round1(r.rr),
      r.yoy == null ? '' : D.round1(r.yoy)
    ]);
    D.download(`经营数据_${state.model.yearLabel}_${state.period}.csv`, D.toCSV([head].concat(body)));
    toast(`已导出 ${rows.length} 条明细`);
  }

  /* ---------------- 启动 ---------------- */
  bind();
  applyModel(state.model);
})();
