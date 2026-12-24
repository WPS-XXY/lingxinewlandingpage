/* 经营罗盘 · 图表渲染（原生 SVG，无外部依赖） */
window.FINCharts = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svgEl(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }
  function htmlEl(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function niceTicks(min, max, count) {
    if (!isFinite(min) || !isFinite(max)) return { lo: 0, hi: 1, ticks: [0, 0.5, 1] };
    if (min === max) { min -= 1; max += 1; }
    const span = max - min;
    const raw = span / (count || 4);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    const step = (norm >= 7.5 ? 10 : norm >= 3.5 ? 5 : norm >= 1.5 ? 2 : 1) * mag;
    const lo = Math.floor(min / step) * step;
    const hi = Math.ceil(max / step) * step;
    const ticks = [];
    for (let v = lo; v <= hi + step * 0.001; v += step) ticks.push(Math.abs(v) < 1e-9 ? 0 : v);
    return { lo, hi, ticks };
  }

  /* 单调三次插值，避免曲线过冲 */
  function monotonePath(pts) {
    const n = pts.length;
    if (n === 0) return '';
    if (n === 1) return `M${pts[0].x},${pts[0].y}`;
    if (n === 2) return `M${pts[0].x},${pts[0].y}L${pts[1].x},${pts[1].y}`;
    const dx = [], dy = [], m = [];
    for (let i = 0; i < n - 1; i++) {
      dx[i] = pts[i + 1].x - pts[i].x;
      dy[i] = pts[i + 1].y - pts[i].y;
    }
    for (let i = 0; i < n; i++) {
      if (i === 0) m[i] = dy[0] / (dx[0] || 1);
      else if (i === n - 1) m[i] = dy[n - 2] / (dx[n - 2] || 1);
      else {
        const s0 = dy[i - 1] / (dx[i - 1] || 1);
        const s1 = dy[i] / (dx[i] || 1);
        if (s0 === 0 || s1 === 0 || (s0 < 0) !== (s1 < 0)) m[i] = 0;
        else m[i] = (s0 + s1) / 2;
      }
    }
    for (let i = 0; i < n - 1; i++) {
      const s = dy[i] / (dx[i] || 1);
      const limit = 3 * Math.min(Math.abs(m[i]), Math.abs(m[i + 1]));
      if (Math.abs(m[i]) > limit) m[i] = Math.sign(m[i]) * limit;
      if (Math.abs(m[i + 1]) > limit) m[i + 1] = Math.sign(m[i + 1]) * limit;
      if (Math.abs(m[i]) > Math.abs(s) * 3) m[i] = s * 3;
      if (Math.abs(m[i + 1]) > Math.abs(s) * 3) m[i + 1] = s * 3;
    }
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < n - 1; i++) {
      const t = dx[i] / 3;
      d += `C${(pts[i].x + t).toFixed(2)},${(pts[i].y + t * m[i]).toFixed(2)},${(pts[i + 1].x - t).toFixed(2)},${(pts[i + 1].y - t * m[i + 1]).toFixed(2)},${pts[i + 1].x},${pts[i + 1].y}`;
    }
    return d;
  }

  /* ---------------- 折线图 ---------------- */
  function renderLine(container, cfg) {
    const width = Math.max(280, container.clientWidth);
    const height = Math.max(180, container.clientHeight);
    const pad = { top: 20, right: 14, bottom: 26, left: width < 480 ? 40 : 48 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const n = cfg.points.length;

    const xAt = i => (n === 1 ? pad.left + plotW / 2 : pad.left + (plotW * i) / (n - 1));
    const step = n > 1 ? plotW / (n - 1) : plotW;

    const values = cfg.values;
    const visible = cfg.series.filter(s => s.visible !== false);
    let lo = Infinity, hi = -Infinity;
    visible.forEach(s => {
      (values[s.key] || []).forEach(v => {
        if (v == null || !isFinite(v)) return;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      });
    });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    if (cfg.zeroBased) lo = 0;
    if (hi === lo) hi = lo + 1;
    const padY = (hi - lo) * 0.14;
    if (!cfg.zeroBased) { lo = lo - padY; hi = hi + padY; } else { hi = hi + (hi - lo) * 0.08 || 1; }
    const scale = niceTicks(lo, hi, 4);
    container.__scale = scale;
    const yAt = v => pad.top + plotH - ((v - scale.lo) / (scale.hi - scale.lo)) * plotH;

    let svg = container.querySelector(':scope > svg');
    if (!svg) { svg = svgEl('svg'); container.appendChild(svg); }
    svg.innerHTML = '<defs><linearGradient id="totalWash" x2="0" y2="1"><stop stop-color="#47daff" stop-opacity=".45"/><stop offset="1" stop-color="#1093ff" stop-opacity=".02"/></linearGradient></defs>';
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', cfg.ariaLabel || '趋势折线图');

    // 网格与纵轴
    scale.ticks.forEach(t => {
      const y = yAt(t);
      svg.appendChild(svgEl('line', { x1: pad.left, x2: width - pad.right, y1: y, y2: y, stroke: '#eef1f6', 'stroke-width': 1 }));
      const label = svgEl('text', { x: pad.left - 8, y: y + 3.5, 'text-anchor': 'end', 'font-size': 10.5, fill: '#8b97a9', 'font-family': 'inherit' });
      label.textContent = cfg.axisFormat ? cfg.axisFormat(t) : t;
      svg.appendChild(label);
    });

    // 横轴标签
    const maxLabels = Math.max(2, Math.floor(plotW / 62));
    const labelStep = Math.max(1, Math.ceil(n / maxLabels));
    cfg.points.forEach((p, i) => {
      if (i % labelStep !== 0) return;
      const t = svgEl('text', { x: xAt(i), y: height - 8, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#8b97a9' });
      t.textContent = p.label;
      svg.appendChild(t);
    });

    // 季度高亮带
    const band = container.querySelector('.linechart__band');
    if (band) {
      const idxs = cfg.points.map((p, i) => (p.q === cfg.focusQ ? i : -1)).filter(i => i >= 0);
      if (cfg.focusQ != null && idxs.length) {
        const first = idxs[0], last = idxs[idxs.length - 1];
        const left = Math.max(pad.left, n === 1 ? pad.left + plotW / 2 - step / 2 : xAt(first) - step / 2);
        const right = Math.min(width - pad.right, n === 1 ? pad.left + plotW / 2 + step / 2 : xAt(last) + step / 2);
        band.classList.remove('is-hidden');
        band.style.width = (right - left) + 'px';
        band.style.transform = `translateX(${left}px)`;
        const lbl = band.querySelector('.linechart__band-label');
        if (lbl) lbl.textContent = cfg.focusLabel || '';
      } else {
        band.classList.add('is-hidden');
      }
    }

    const plotGroup = svgEl('g');
    svg.appendChild(plotGroup);

    const drawValues = vals => {
      plotGroup.innerHTML = '';
      cfg.series.forEach(s => {
        if (s.visible === false) return;
        const group = svgEl('g', { 'data-series': s.key });
        plotGroup.appendChild(group);
        const arr = vals[s.key] || [];
        const pts = [];
        arr.forEach((v, i) => { if (v != null && isFinite(v)) pts.push({ x: xAt(i), y: yAt(v) }); });
        if (!pts.length) return;
        const segs = [];
        let cur = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
          if (pts[i].x - pts[i - 1].x > step * 1.6) { segs.push(cur); cur = []; }
          cur.push(pts[i]);
        }
        segs.push(cur);
        segs.forEach(seg => {
          if (s.area) {
            const base = yAt(Math.max(scale.lo, 0));
            const area = svgEl('path', {
              d: `${monotonePath(seg)}L${seg[seg.length - 1].x},${base}L${seg[0].x},${base}Z`,
              fill: 'url(#totalWash)', stroke: 'none'
            });
            group.appendChild(area);
          }
          group.appendChild(svgEl('path', {
            d: monotonePath(seg),
            fill: 'none', stroke: s.color, 'stroke-width': s.width || 2,
            'stroke-linecap': 'round', 'stroke-linejoin': 'round',
            'stroke-opacity': s.opacity != null ? s.opacity : 1
          }));
          if (n <= 6) {
            seg.forEach(p => {
              group.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: s.width >= 2.5 ? 3.4 : 2.6, fill: '#fff', stroke: s.color, 'stroke-width': 2 }));
            });
          }
        });
      });
    };

    // 初次绘制或补间
    const last = container.__lastVals;
    const sameShape = last && last.n === n && last.keys === cfg.series.map(s => s.key).join('|');
    if (sameShape && !reduced && !cfg.instant) {
      const from = last.vals;
      const t0 = performance.now();
      const dur = 420;
      const frame = now => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        const tween = {};
        cfg.series.forEach(s => {
          const a = from[s.key] || [];
          const b = values[s.key] || [];
          tween[s.key] = b.map((v, i) => {
            const av = a[i];
            if (v == null && av == null) return null;
            if (v == null) return av * (1 - e);
            if (av == null) return v * e;
            return av + (v - av) * e;
          });
        });
        drawValues(tween);
        if (p < 1) requestAnimationFrame(frame);
        else container.__lastVals = { n, keys: cfg.series.map(s => s.key).join('|'), vals: values };
      };
      requestAnimationFrame(frame);
    } else {
      drawValues(values);
      container.__lastVals = { n, keys: cfg.series.map(s => s.key).join('|'), vals: values };
    }

    // 悬停
    const overlay = svgEl('rect', { x: pad.left, y: pad.top, width: plotW, height: plotH, fill: 'transparent' });
    svg.appendChild(overlay);
    const cursor = svgEl('line', { y1: pad.top, y2: pad.top + plotH, stroke: '#1d4ed8', 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0 });
    svg.appendChild(cursor);
    const dots = cfg.series.map(s => svgEl('circle', { r: 4, fill: '#fff', stroke: s.color, 'stroke-width': 2.5, opacity: 0 }));
    dots.forEach(d => svg.appendChild(d));

    const tip = container.querySelector('.linechart__tip');
    const hideTip = () => {
      cursor.setAttribute('opacity', 0);
      dots.forEach(d => d.setAttribute('opacity', 0));
      if (tip) tip.hidden = true;
    };
    const showAt = i => {
      if (i < 0 || i >= n) return;
      const x = xAt(i);
      cursor.setAttribute('x1', x); cursor.setAttribute('x2', x); cursor.setAttribute('opacity', .45);
      let k = 0;
      cfg.series.forEach(s => {
        if (s.visible === false) { dots[k].setAttribute('opacity', 0); k++; return; }
        const v = values[s.key] && values[s.key][i];
        if (v == null) { dots[k].setAttribute('opacity', 0); }
        else {
          dots[k].setAttribute('cx', x); dots[k].setAttribute('cy', yAt(v)); dots[k].setAttribute('opacity', 1);
        }
        k++;
      });
      if (tip) {
        const rows = cfg.series.filter(s => s.visible !== false).map(s => {
          const v = values[s.key] && values[s.key][i];
          return `<div class="linechart__tip-row"><i style="background:${s.color}"></i><span>${s.name}</span><b>${v == null ? '—' : cfg.valueFormat(v)}</b></div>`;
        }).join('');
        tip.innerHTML = `<div class="linechart__tip-title">${cfg.points[i].label} · ${cfg.tipYear || ''}</div>${rows}`;
        tip.hidden = false;
        const tw = tip.offsetWidth;
        const left = x + tw + 18 > width ? x - tw - 12 : x + 12;
        tip.style.left = Math.max(0, left) + 'px';
        tip.style.top = Math.max(0, pad.top + 4) + 'px';
      }
    };
    overlay.addEventListener('mousemove', e => {
      const rect = overlay.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * plotW + pad.left;
      let best = 0, bd = Infinity;
      for (let i = 0; i < n; i++) { const d = Math.abs(xAt(i) - px); if (d < bd) { bd = d; best = i; } }
      showAt(best);
    });
    overlay.addEventListener('mouseleave', hideTip);
    container.__hideTip = hideTip;
  }

  /* ---------------- 迷你趋势 ---------------- */
  function renderSpark(svg, current, prev, color) {
    const w = svg.clientWidth || 82, h = svg.clientHeight || 32;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = '';
    const all = (prev || []).concat(current || []).filter(v => v != null && isFinite(v));
    if (!all.length) return;
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    if (hi === lo) { hi += 1; lo -= 1; }
    lo -= (hi - lo) * 0.12; hi += (hi - lo) * 0.12;
    const n = (prev ? prev.length : 0) + (current ? current.length : 0);
    const xAt = i => (w * i) / Math.max(1, n - 1);
    const yAt = v => h - ((v - lo) / (hi - lo)) * h;
    const path = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${xAt(i + (prev ? prev.length - arr.length : 0)).toFixed(1)},${yAt(v).toFixed(1)}`).join('');
    if (prev && prev.length) {
      svg.appendChild(svgEl('path', { d: path(prev), fill: 'none', stroke: '#d5deeb', 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
    }
    if (current && current.length) {
      const off = prev ? prev.length : 0;
      const pts = current.map((v, i) => ({ x: xAt(i + off), y: yAt(v) }));
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('');
      const base = h - 0.5;
      svg.appendChild(svgEl('path', {
        d: `${d}L${pts[pts.length - 1].x},${base}L${pts[0].x},${base}Z`,
        fill: color === '#1d4ed8' ? 'rgba(29,78,216,.10)' : 'rgba(14,159,110,.10)', stroke: 'none'
      }));
      svg.appendChild(svgEl('path', { d, fill: 'none', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const lastP = pts[pts.length - 1];
      svg.appendChild(svgEl('circle', { cx: lastP.x, cy: lastP.y, r: 2.4, fill: '#fff', stroke: color, 'stroke-width': 1.6 }));
    }
  }

  /* ---------------- 环图 ---------------- */
  function renderDonut(container, items, center) {
    container.innerHTML = '';
    const size = 176, r = 66, cx = size / 2, cy = size / 2;
    const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': '区域营收占比环图' });
    const total = items.reduce((s, it) => s + (it.value || 0), 0);
    svg.appendChild(svgEl('circle', { cx, cy, r, fill: 'none', stroke: '#eef2f8', 'stroke-width': 20 }));
    const prev = container.__prevDonut || null;
    const offsets = [];
    let offset = 0;
    items.forEach((it, idx) => {
      const pct = total ? (it.value / total) * 100 : 0;
      const startAt = offset;
      offsets.push(startAt);
      const fromPct = prev && prev.pcts[idx] != null ? prev.pcts[idx] : pct;
      const fromOff = prev && prev.offsets[idx] != null ? prev.offsets[idx] : startAt;
      const c = svgEl('circle', {
        cx, cy, r, fill: 'none', stroke: it.color, 'stroke-width': 20,
        'stroke-linecap': 'butt', pathLength: 100,
        'stroke-dasharray': `${fromPct} ${100 - fromPct}`,
        'stroke-dashoffset': -fromOff,
        class: 'donut__seg', 'data-index': idx
      });
      c.style.transition = 'stroke-dasharray .55s cubic-bezier(.4,0,.2,1), stroke-dashoffset .55s cubic-bezier(.4,0,.2,1), opacity .18s';
      c.style.cursor = 'pointer';
      svg.appendChild(c);
      if (prev) {
        setTimeout(() => {
          c.setAttribute('stroke-dasharray', `${pct} ${100 - pct}`);
          c.setAttribute('stroke-dashoffset', -startAt);
        }, 20);
      }
      offset += pct;
      c.addEventListener('mouseenter', () => items.forEach((x, i) => {
        const seg = svg.querySelectorAll('.donut__seg')[i];
        if (seg) seg.style.opacity = i === idx ? 1 : .32;
      }));
      c.addEventListener('mouseleave', () => svg.querySelectorAll('.donut__seg').forEach(s => { s.style.opacity = 1; }));
    });
    container.__prevDonut = { pcts: items.map(i => (total ? i.value / total * 100 : 0)), offsets };
    const wrap = document.createElement('div');
    wrap.className = 'donut';
    wrap.appendChild(svg);
    const centerEl = document.createElement('div');
    centerEl.className = 'donut__center';
    centerEl.innerHTML = `<span class="donut__val">${center.value}</span><span class="donut__unit">${center.label}</span>`;
    wrap.appendChild(centerEl);
    container.appendChild(wrap);
  }

  /* ---------------- 横向柱状 ---------------- */
  function renderBars(container, items, unit) {
    container.innerHTML = '';
    const max = Math.max.apply(null, items.map(i => i.value || 0)) || 1;
    items.forEach(it => {
      const row = document.createElement('div');
      row.className = 'bar-row';
      row.innerHTML = `
        <div class="bar-row__top">
          <span class="bar-row__name"><i style="background:${it.color}"></i>${it.name}</span>
          <span class="bar-row__val"><b>${it.display}</b> ${unit} · ${it.share}%</span>
        </div>
        <div class="bar-row__track"><i style="width:0;background:${it.color}"></i></div>`;
      container.appendChild(row);
      const bar = row.querySelector('.bar-row__track i');
      bar.style.width = ((it.value / max) * 100).toFixed(1) + '%';
    });
  }

  return { renderLine, renderSpark, renderDonut, renderBars, niceTicks };
})();
