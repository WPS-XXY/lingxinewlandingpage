/* 经营罗盘 · 数据层
   内置 2026 年度月度经营数据；所有汇总、同比、环比均由明细计算，不单独硬编码。 */
window.FINData = (function () {
  'use strict';

  const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const QUARTER_LABELS = ['Q1', 'Q2', 'Q3', 'Q4'];
  const REGION_COLORS = ['#42c9a3', '#ffae54', '#b7a1ff', '#0e9f6e', '#7c3aed', '#db2777'];
  const TOTAL_COLOR = '#1d4ed8';

  /* ---------------- 内置数据（万元 / %） ---------------- */
  const RAW = {
    rev: {
      total: [82.4, 88.1, 98.0, 96.3, 101.8, 107.1, 106.2, 110.4, 115.2, 121.6, 126.3, 131.2],
      east: [36.2, 38.9, 43.5, 41.5, 44.0, 46.9, 45.1, 47.0, 49.8, 50.6, 52.5, 55.1],
      south: [26.1, 28.4, 31.8, 31.9, 33.8, 36.0, 35.7, 37.4, 39.3, 42.4, 44.2, 46.2],
      north: [20.1, 20.8, 22.7, 22.9, 24.0, 24.2, 25.4, 26.0, 26.1, 28.6, 29.6, 29.9]
    },
    np: {
      total: [17.6, 19.2, 21.8, 22.4, 24.1, 26.4, 25.6, 27.3, 29.2, 30.4, 33.1, 35.3],
      east: [8.0, 8.8, 10.3, 10.2, 11.0, 12.4, 11.6, 12.4, 13.4, 13.5, 14.8, 15.9],
      south: [5.7, 6.3, 7.4, 7.4, 8.0, 8.9, 8.5, 9.2, 9.9, 10.3, 11.4, 12.2],
      north: [3.9, 4.1, 4.1, 4.8, 5.1, 5.1, 5.5, 5.7, 5.9, 6.6, 6.9, 7.2]
    },
    gm: {
      total: [36.1, 36.5, 37.1, 37.2, 37.6, 38.2, 38.4, 39.0, 39.8, 39.7, 40.3, 41.1],
      east: [37.0, 37.4, 38.0, 38.1, 38.5, 39.1, 39.3, 39.9, 40.7, 40.6, 41.2, 42.0],
      south: [36.2, 36.6, 37.2, 37.3, 37.7, 38.3, 38.5, 39.1, 39.9, 39.8, 40.4, 41.2],
      north: [34.4, 34.8, 35.4, 35.5, 35.9, 36.5, 36.7, 37.3, 38.1, 38.0, 38.6, 39.4]
    },
    rr: {
      total: [90.6, 91.9, 92.8, 92.8, 93.5, 94.4, 94.2, 95.0, 95.9, 94.8, 95.4, 96.2],
      east: [91.3, 92.6, 93.5, 93.5, 94.2, 95.1, 94.9, 95.7, 96.6, 95.5, 96.1, 96.9],
      south: [90.5, 91.8, 92.7, 92.7, 93.4, 94.3, 94.1, 94.9, 95.8, 94.7, 95.3, 96.1],
      north: [89.4, 90.7, 91.6, 91.6, 92.3, 93.2, 93.0, 93.8, 94.7, 93.6, 94.2, 95.0]
    }
  };

  const REGION_DEFS = [
    { id: 'east', name: '华东大区', short: '华东', color: '#42c9a3' },
    { id: 'south', name: '华南大区', short: '华南', color: '#ffae54' },
    { id: 'north', name: '华北大区', short: '华北', color: '#b7a1ff' }
  ];

  /* 2025 年同期（季度） */
  const PREV_RAW = {
    rev: { total: [236.4, 271.8, 298.6, 331.5], east: [104.3, 115.6, 126.3, 141.7], south: [71.2, 84.6, 92.8, 106.1], north: [60.9, 71.6, 79.5, 83.7] },
    np: { total: [49.8, 60.2, 71.5, 82.7], east: [23.1, 27.9, 32.6, 38.7], south: [16.2, 20.1, 23.2, 28.3], north: [10.5, 12.2, 15.7, 15.7] },
    gm: { total: [35.2, 36.4, 37.8, 38.6] },
    rr: { total: [88.4, 90.2, 92.6, 93.1] }
  };

  const round1 = v => Math.round(v * 10) / 10;

  /* ---------------- 通用计算 ---------------- */
  function sumAt(arr, idxs) {
    let s = 0;
    for (const i of idxs) {
      const v = arr[i];
      if (v != null && isFinite(v)) s += v;
    }
    return s;
  }

  function weightedAt(valArr, denArr, idxs) {
    let num = 0, den = 0;
    for (const i of idxs) {
      const d = denArr[i];
      if (d != null && valArr[i] != null && isFinite(d) && isFinite(valArr[i])) {
        num += valArr[i] * d;
        den += d;
      }
    }
    return den ? num / den : null;
  }

  function pointIndexes(model, periodKey) {
    if (periodKey === 'all') return model.points.map(p => p.i);
    const q = Number(String(periodKey).replace(/\D/g, '')) - 1;
    return model.points.filter(p => p.q === q).map(p => p.i);
  }

  function quarterIndexes(model, periodKey) {
    if (periodKey === 'all') return model.quarters.map(q => q.q);
    return [Number(String(periodKey).replace(/\D/g, '')) - 1];
  }

  function prevStats(model, qs) {
    if (!model.prev) return null;
    const p = model.prev;
    const idx = qs.filter(q => q >= 0 && q < 4);
    return {
      rev: sumAt(p.total.rev, idx),
      np: sumAt(p.total.np, idx),
      gm: weightedAt(p.total.gm, p.total.rev, idx),
      rr: weightedAt(p.total.rr, p.total.rev, idx)
    };
  }

  function statsFor(model, periodKey) {
    const idxs = pointIndexes(model, periodKey);
    const out = {
      rev: sumAt(model.total.rev, idxs),
      np: sumAt(model.total.np, idxs),
      gm: weightedAt(model.total.gm, model.total.rev, idxs),
      rr: weightedAt(model.total.rr, model.total.rev, idxs)
    };
    const qs = quarterIndexes(model, periodKey);
    out.prev = prevStats(model, qs);

    // 环比：季度与上一季度比较（Q1 取上年 Q4）；全年取最后一个季度对上一季度
    const qStat = q => {
      const idxs2 = model.points.filter(p => p.q === q).map(p => p.i);
      return {
        rev: sumAt(model.total.rev, idxs2),
        np: sumAt(model.total.np, idxs2),
        gm: weightedAt(model.total.gm, model.total.rev, idxs2),
        rr: weightedAt(model.total.rr, model.total.rev, idxs2)
      };
    };
    out.qoqLabel = '环比';
    if (periodKey === 'all') {
      const n = model.quarters.length;
      if (n >= 2) {
        out.qoq = { cur: qStat(model.quarters[n - 1].q), base: qStat(model.quarters[n - 2].q) };
        out.qoqLabel = 'Q' + n + ' 环比';
      } else {
        out.qoq = null;
      }
    } else {
      const q = Number(String(periodKey).replace(/\D/g, '')) - 1;
      if (q >= 1) {
        out.qoq = { cur: qStat(q), base: qStat(q - 1) };
      } else if (model.prev) {
        out.qoq = { cur: qStat(0), base: prevStats(model, [3]) };
      } else {
        out.qoq = null;
      }
    }
    return out;
  }

  function quarterAgg(model, metric) {
    return model.quarters.map(q => {
      const idxs = model.points.filter(p => p.q === q.q).map(p => p.i);
      if (metric === 'rev' || metric === 'np') return sumAt(model.total[metric], idxs);
      return weightedAt(model.total[metric], model.total.rev, idxs);
    });
  }

  function regionAgg(model, periodKey, metric) {
    const idxs = pointIndexes(model, periodKey);
    return model.regions.map(r => {
      if (metric === 'rev' || metric === 'np') return sumAt(r[metric], idxs);
      return weightedAt(r[metric], r.rev, idxs);
    });
  }

  function yoyPct(cur, prev) {
    if (cur == null || prev == null || prev === 0) return null;
    return (cur / prev - 1) * 100;
  }

  function yoyPp(cur, prev) {
    if (cur == null || prev == null) return null;
    return cur - prev;
  }

  /* ---------------- 内置模型 ---------------- */
  function buildBuiltin() {
    const points = MONTH_LABELS.map((label, i) => ({
      i,
      label,
      q: Math.floor(i / 3),
      month: i + 1
    }));
    const regions = REGION_DEFS.map((def, i) => ({
      _order: i,
      id: def.id,
      name: def.name,
      short: def.short,
      color: def.color,
      rev: RAW.rev[def.id].slice(),
      np: RAW.np[def.id].slice(),
      gm: RAW.gm[def.id].slice(),
      rr: RAW.rr[def.id].slice()
    }));
    const prevRegions = {};
    REGION_DEFS.forEach(def => {
      prevRegions[def.id] = {
        rev: PREV_RAW.rev[def.id].slice(),
        np: PREV_RAW.np[def.id].slice()
      };
    });
    return {
      granularity: 'month',
      yearLabel: '2026',
      prevYearLabel: '2025',
      points,
      quarters: QUARTER_LABELS.map((label, q) => ({ q, label })),
      total: {
        rev: RAW.rev.total.slice(),
        np: RAW.np.total.slice(),
        gm: RAW.gm.total.slice(),
        rr: RAW.rr.total.slice()
      },
      regions,
      prev: {
        total: {
          rev: PREV_RAW.rev.total.slice(),
          np: PREV_RAW.np.total.slice(),
          gm: PREV_RAW.gm.total.slice(),
          rr: PREV_RAW.rr.total.slice()
        },
        regions: prevRegions
      },
      meta: {
        title: '2026 年度集团经营分析',
        updated: '2026-12-22 09:30',
        source: '集团财务共享中心 · 管理报表',
        note: 'Q4 为 2026-12-20 快照数据，未经年终结账调整。',
        imported: false
      }
    };
  }

  /* ---------------- 导入：CSV 解析 ---------------- */
  function parseCSVText(text) {
    const src = String(text).replace(/^\uFEFF/, '');
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch === '"') {
          if (src[i + 1] === '"') { field += '"'; i++; }
          else quoted = false;
        } else field += ch;
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === ',') {
        row.push(field); field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && src[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.some(c => c.trim() !== '')) rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
    row.push(field);
    if (row.some(c => c.trim() !== '')) rows.push(row);
    return rows;
  }

  /* ---------------- 导入：xlsx 解析 ---------------- */
  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') throw new Error('当前浏览器不支持解压 xlsx');
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function readXlsx(buffer) {
    const dv = new DataView(buffer);
    let eocd = -1;
    for (let i = buffer.byteLength - 22; i >= 0; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('不是有效的 xlsx 文件');
    const count = dv.getUint16(eocd + 10, true);
    const cdOffset = dv.getUint32(eocd + 16, true);
    const entries = [];
    let p = cdOffset;
    for (let i = 0; i < count; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true);
      const elen = dv.getUint16(p + 30, true);
      const clen = dv.getUint16(p + 32, true);
      const lho = dv.getUint32(p + 42, true);
      const name = new TextDecoder('utf-8').decode(new Uint8Array(buffer, p + 46, nlen));
      entries.push({ name, method, csize, lho });
      p += 46 + nlen + elen + clen;
    }
    const read = async (name) => {
      const e = entries.find(x => x.name === name);
      if (!e) return null;
      const lh = e.lho;
      if (dv.getUint32(lh, true) !== 0x04034b50) throw new Error('xlsx 内部结构异常');
      const nlen = dv.getUint16(lh + 26, true);
      const elen = dv.getUint16(lh + 28, true);
      const start = lh + 30 + nlen + elen;
      const raw = new Uint8Array(buffer, start, e.csize);
      const data = e.method === 0 ? raw : await inflateRaw(raw);
      return new TextDecoder('utf-8').decode(data);
    };
    const sheetName = entries.map(e => e.name).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
    if (!sheetName) throw new Error('未找到工作表');
    const [sharedXml, sheetXml] = await Promise.all([read('xl/sharedStrings.xml'), read(sheetName)]);
    const shared = [];
    if (sharedXml) {
      const doc = new DOMParser().parseFromString(sharedXml, 'application/xml');
      doc.querySelectorAll('si').forEach(si => {
        shared.push(Array.from(si.querySelectorAll('t')).map(t => t.textContent).join(''));
      });
    }
    const doc = new DOMParser().parseFromString(sheetXml, 'application/xml');
    const rows = [];
    doc.querySelectorAll('row').forEach(rowEl => {
      const cells = [];
      rowEl.querySelectorAll('c').forEach(c => {
        const ref = c.getAttribute('r') || '';
        const m = ref.match(/([A-Z]+)(\d+)/);
        let col = 0;
        if (m) {
          for (const ch of m[1]) col = col * 26 + (ch.charCodeAt(0) - 64);
          col -= 1;
        }
        const type = c.getAttribute('t');
        let val = '';
        if (type === 'inlineStr') {
          val = Array.from(c.querySelectorAll('is t')).map(t => t.textContent).join('');
        } else {
          const v = c.querySelector('v');
          if (v) val = type === 's' ? (shared[Number(v.textContent)] ?? '') : v.textContent;
        }
        cells[col] = val;
      });
      for (let i = 0; i < cells.length; i++) if (cells[i] == null) cells[i] = '';
      rows.push(cells);
    });
    return rows;
  }

  /* ---------------- 导入：表格 → 记录 ---------------- */
  const HEADERS = [
    { key: 'year', test: h => /年度|年份|year/i.test(h) },
    { key: 'quarter', test: h => /季度|quarter/i.test(h) },
    { key: 'month', test: h => /月份|month/i.test(h) },
    { key: 'region', test: h => /区域|大区|地区|region/i.test(h) },
    { key: 'rev', test: h => /营收|营业收入|revenue|收入/i.test(h) },
    { key: 'np', test: h => /净利润|净利(?!率)|net\s*profit/i.test(h) },
    { key: 'gm', test: h => /毛利率|gross/i.test(h) },
    { key: 'rr', test: h => /回款率|回款(?!金额)|collection/i.test(h) }
  ];

  function toNum(v) {
    if (v == null) return null;
    let s = String(v).trim().replace(/[,，\s¥￥]/g, '').replace(/%/g, '');
    if (!s || s === '-' || s === '—' || s === '/') return null;
    const n = Number(s);
    return isFinite(n) ? n : null;
  }

  function parseQuarter(v) {
    if (v == null) return null;
    const s = String(v).trim();
    if (!s) return null;
    let m = s.match(/[Qq]\s*([1-4])/);
    if (m) return Number(m[1]);
    const cn = { 一: 1, 二: 2, 三: 3, 四: 4 };
    m = s.match(/([一二三四1-4])\s*季度/);
    if (m) return cn[m[1]] || Number(m[1]);
    m = s.match(/^([1-4])$/);
    if (m) return Number(m[1]);
    return null;
  }

  function parseYear(v) {
    if (v == null) return null;
    const m = String(v).match(/(20\d{2})/);
    return m ? Number(m[1]) : null;
  }

  function rowsToRecords(rows, defaultYear) {
    if (!rows.length) return { ok: false, errors: ['文件为空，未读取到数据行。'], records: [] };
    const head = rows[0].map(h => String(h).trim());
    const map = {};
    HEADERS.forEach(def => {
      const idx = head.findIndex(h => def.test(h));
      if (idx >= 0) map[def.key] = idx;
    });
    const errors = [];
    if (map.quarter == null && map.month == null) errors.push('缺少「季度」或「月份」列。');
    if (map.region == null) errors.push('缺少「区域」列。');
    if (map.rev == null) errors.push('缺少「营收」列。');
    if (errors.length) return { ok: false, errors, records: [] };

    const records = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.every(c => String(c).trim() === '')) continue;
      const region = map.region != null ? String(r[map.region] ?? '').trim() : '';
      if (!region) continue;
      const quarter = map.quarter != null ? parseQuarter(r[map.quarter]) : null;
      const month = map.month != null ? toNum(r[map.month]) : null;
      if (!quarter && !month) continue;
      records.push({
        year: parseYear(map.year != null ? r[map.year] : '') || defaultYear,
        quarter: quarter || (month ? Math.floor((month - 1) / 3) + 1 : null),
        month,
        region,
        rev: toNum(r[map.rev]),
        np: map.np != null ? toNum(r[map.np]) : null,
        gm: map.gm != null ? toNum(r[map.gm]) : null,
        rr: map.rr != null ? toNum(r[map.rr]) : null
      });
    }
    if (!records.length) return { ok: false, errors: ['未识别到有效数据行，请检查季度与区域列。'], records: [] };
    if (!records.some(r => r.rev != null)) return { ok: false, errors: ['「营收」列没有可识别的数值。'], records };
    return { ok: true, errors: [], records, map };
  }

  function buildFromRecords(records, metaExtra) {
    const years = Array.from(new Set(records.map(r => r.year))).filter(Boolean).sort();
    const curYear = years[years.length - 1] || 2026;
    const prevYear = years.length > 1 ? years[years.length - 2] : null;
    const cur = records.filter(r => r.year === curYear);
    const prevRecs = prevYear != null ? records.filter(r => r.year === prevYear) : [];
    const monthly = cur.some(r => r.month != null);

    const regions = [];
    cur.forEach(r => { if (!regions.some(x => x.name === r.region)) regions.push({ name: r.region }); });
    regions.forEach((r, i) => { r.color = REGION_COLORS[i % REGION_COLORS.length]; r.id = 'r' + i; });

    let points;
    if (monthly) {
      const months = Array.from(new Set(cur.map(r => r.month).filter(Boolean))).sort((a, b) => a - b);
      points = months.map(m => ({ label: m + '月', q: Math.floor((m - 1) / 3), month: m }));
    } else {
      const qs = Array.from(new Set(cur.map(r => r.quarter).filter(Boolean))).sort((a, b) => a - b);
      points = qs.map(q => ({ label: 'Q' + q, q: q - 1, quarter: q }));
    }
    points.forEach((p, i) => { p.i = i; });
    const quarterSet = Array.from(new Set(points.map(p => p.q))).sort((a, b) => a - b);
    const quarters = quarterSet.map(q => ({ q, label: 'Q' + (q + 1) }));

    const empty = () => points.map(() => null);
    const total = { rev: empty(), np: empty(), gm: empty(), rr: empty() };
    const regionSeries = regions.map((r, i) => ({
      id: r.id, name: r.name, short: r.name.replace(/大区|区域|地区$/, '') || r.name,
      color: r.color, _order: i, rev: empty(), np: empty(), gm: empty(), rr: empty()
    }));

    points.forEach(p => {
      const bucket = cur.filter(r => monthly ? r.month === p.month : r.quarter === p.quarter);
      let revSum = 0, npSum = 0, gmNum = 0, gmDen = 0, rrNum = 0, rrDen = 0, has = false;
      regionSeries.forEach(rs => {
        const rec = bucket.find(r => r.region === rs.name);
        if (!rec) return;
        rs.rev[p.i] = rec.rev;
        rs.np[p.i] = rec.np;
        rs.gm[p.i] = rec.gm;
        rs.rr[p.i] = rec.rr;
        if (rec.rev != null) { revSum += rec.rev; has = true; }
        if (rec.np != null) npSum += rec.np;
        if (rec.rev != null && rec.gm != null) { gmNum += rec.rev * rec.gm; gmDen += rec.rev; }
        if (rec.rev != null && rec.rr != null) { rrNum += rec.rev * rec.rr; rrDen += rec.rev; }
      });
      total.rev[p.i] = has ? revSum : null;
      total.np[p.i] = has ? npSum : null;
      total.gm[p.i] = gmDen ? gmNum / gmDen : null;
      total.rr[p.i] = rrDen ? rrNum / rrDen : null;
    });

    let prev = null;
    if (prevRecs.length) {
      const pq = [1, 2, 3, 4].map(q => prevRecs.filter(r => r.quarter === q));
      const pTotal = { rev: [], np: [], gm: [], rr: [] };
      pq.forEach(list => {
        const rev = list.reduce((s, r) => s + (r.rev || 0), 0);
        pTotal.rev.push(rev);
        pTotal.np.push(list.reduce((s, r) => s + (r.np || 0), 0));
        const g = list.filter(r => r.rev != null && r.gm != null);
        pTotal.gm.push(g.length ? g.reduce((s, r) => s + r.rev * r.gm, 0) / g.reduce((s, r) => s + r.rev, 0) : null);
        const c = list.filter(r => r.rev != null && r.rr != null);
        pTotal.rr.push(c.length ? c.reduce((s, r) => s + r.rev * r.rr, 0) / c.reduce((s, r) => s + r.rev, 0) : null);
      });
      const pRegions = {};
      regionSeries.forEach(rs => {
        pRegions[rs.id] = {
          rev: [1, 2, 3, 4].map(q => prevRecs.filter(r => r.quarter === q && r.region === rs.name).reduce((s, r) => s + (r.rev || 0), 0)),
          np: [1, 2, 3, 4].map(q => prevRecs.filter(r => r.quarter === q && r.region === rs.name).reduce((s, r) => s + (r.np || 0), 0))
        };
      });
      prev = { total: pTotal, regions: pRegions };
    }

    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    return {
      granularity: monthly ? 'month' : 'quarter',
      yearLabel: String(curYear),
      prevYearLabel: prevYear ? String(prevYear) : null,
      points,
      quarters,
      total,
      regions: regionSeries,
      prev,
      meta: Object.assign({
        title: curYear + ' 年度经营分析',
        updated: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
        source: '已导入',
        note: '数据由本地文件导入，口径以文件内容为准。',
        imported: true
      }, metaExtra || {})
    };
  }

  /* ---------------- 模板 / 导出 ---------------- */
  function toCSV(rows) {
    return '\uFEFF' + rows.map(r => r.map(c => {
      const s = c == null ? '' : String(c);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n');
  }

  function templateRows(model) {
    const head = ['年度', '季度', '区域', '营收(万元)', '净利润(万元)', '毛利率(%)', '回款率(%)'];
    const rows = [head];
    if (model.prev) {
      for (let q = 0; q < 4; q++) {
        model.regions.forEach(r => {
          const p = model.prev.regions[r.id];
          rows.push([model.prevYearLabel, 'Q' + (q + 1), r.name, p ? round1(p.rev[q]) : '', p ? round1(p.np[q]) : '', '', '']);
        });
      }
    }
    const qs = model.quarters.map(q => q.q);
    qs.forEach(q => {
      model.regions.forEach(r => {
        const idxs = model.points.filter(p => p.q === q).map(p => p.i);
        rows.push([
          model.yearLabel, 'Q' + (q + 1), r.name,
          round1(sumAt(r.rev, idxs)),
          round1(sumAt(r.np, idxs)),
          round1(weightedAt(r.gm, r.rev, idxs)),
          round1(weightedAt(r.rr, r.rev, idxs))
        ]);
      });
    });
    return rows;
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  return {
    MONTH_LABELS, QUARTER_LABELS, REGION_COLORS, TOTAL_COLOR,
    buildBuiltin, buildFromRecords, parseCSVText, readXlsx, rowsToRecords,
    statsFor, quarterAgg, regionAgg, pointIndexes, yoyPct, yoyPp,
    sumAt, weightedAt, round1, toCSV, templateRows, download
  };
})();
