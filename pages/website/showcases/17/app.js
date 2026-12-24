/* ============ 云启服务 · 全国网点经营驾驶舱 ============ */
(function () {
  'use strict';

  /* ---------------- 基础数据 ---------------- */
  const CITIES = [
    {
      id: 'shanghai', name: '上海', region: '华东', adcode: '310000',
      manager: '陈立群', managerTitle: '华东大区 · 上海城市经理',
      revenue: 1286.4, yoy: 18.6, mom: 4.2, branches: 9, orders: 6820, clients: 412, renewal: 93.2,
      note: '浦东与徐汇两区贡献 46%，企业客户续约率连续 3 个月高于 93%。12 月重点转向虹桥商务区 3 家待签约客户。',
      weights: [1.55, 1.28, 1.12, 0.96, 0.88, 0.82, 0.76, 0.70, 0.64],
      branchNames: ['浦东世纪大道网点', '徐汇漕河泾网点', '静安南京西路网点', '黄浦外滩网点', '闵行莘庄网点', '长宁中山公园网点', '杨浦五角场网点', '普陀长风网点', '闵行虹桥商务区网点'],
      managers: ['王思远', '李婧', '张涛', '徐文博', '刘畅', '赵敏', '孙浩然', '周倩', '陈立群'],
      yoyOverrides: { 3: 3.4 }
    },
    {
      id: 'beijing', name: '北京', region: '华北', adcode: '110000',
      manager: '赵明远', managerTitle: '华北大区 · 北京城市经理',
      revenue: 1092.7, yoy: 12.4, mom: 2.8, branches: 8, orders: 5780, clients: 368, renewal: 92.4,
      note: '海淀中关村与朝阳 CBD 合计贡献 51%，政府与科研类客户占比提升至 34%。回龙观网点受园区搬迁影响，增速暂时放缓。',
      weights: [1.42, 1.26, 1.10, 0.94, 0.86, 0.80, 0.74, 0.66],
      branchNames: ['朝阳CBD网点', '海淀中关村网点', '西城金融街网点', '东城王府井网点', '丰台科技园网点', '昌平回龙观网点', '通州运河网点', '大兴亦庄网点'],
      managers: ['李伟东', '王芳', '刘子墨', '陈曦', '杨帆', '黄志强', '吴静', '赵明远'],
      yoyOverrides: { 5: 1.8 }
    },
    {
      id: 'shenzhen', name: '深圳', region: '华南', adcode: '440000',
      manager: '林晓帆', managerTitle: '华南大区 · 深圳城市经理',
      revenue: 986.3, yoy: 21.3, mom: 6.1, branches: 7, orders: 5210, clients: 342, renewal: 90.8,
      note: '前海网点单月营收首次突破 180 万元，南山科技园工单量环比增长 11.6%。华南大区 12 月计划再增 1 个网点。',
      weights: [1.38, 1.22, 1.06, 0.92, 0.84, 0.78, 0.72],
      branchNames: ['福田CBD网点', '南山科技园网点', '罗湖国贸网点', '宝安中心网点', '龙岗中心网点', '龙华民治网点', '前海网点'],
      managers: ['何嘉俊', '郑晓东', '许诺', '罗文轩', '唐诗雨', '蔡明', '林晓帆'],
      yoyOverrides: {}
    },
    {
      id: 'chengdu', name: '成都', region: '西南', adcode: '510000',
      manager: '周雨桐', managerTitle: '西南大区 · 成都城市经理',
      revenue: 764.8, yoy: 27.9, mom: 8.4, branches: 6, orders: 4030, clients: 286, renewal: 88.6,
      note: '天府新区网点 11 月贡献营收 96.4 万元，是本月增速最高的城市。续约率 88.6% 低于全国均值，需在 12 月完成 42 家到期客户回访。',
      weights: [1.45, 1.20, 1.04, 0.92, 0.86, 0.74],
      branchNames: ['高新区网点', '锦江春熙路网点', '武侯桐梓林网点', '成华建设路网点', '天府新区网点', '金牛万达网点'],
      managers: ['黄莉', '蒋磊', '邓佳', '罗强', '唐薇', '周雨桐'],
      yoyOverrides: {}
    },
    {
      id: 'hangzhou', name: '杭州', region: '华东', adcode: '330000',
      manager: '吴思远', managerTitle: '华东大区 · 杭州城市经理',
      revenue: 712.5, yoy: 15.2, mom: 3.6, branches: 5, orders: 3760, clients: 254, renewal: 92.1,
      note: '余杭未来科技城网点营收占比 31%，电商与云服务客户订单稳定。拱墅武林网点同比仅 +2.9%，已安排店长专项复盘。',
      weights: [1.40, 1.18, 1.02, 0.90, 0.80],
      branchNames: ['西湖黄龙网点', '滨江网点', '拱墅武林网点', '余杭未来科技城网点', '萧山钱江世纪城网点'],
      managers: ['沈璐', '方文杰', '叶青', '董思成', '吴思远'],
      yoyOverrides: { 2: 2.9 }
    },
    {
      id: 'wuhan', name: '武汉', region: '华中', adcode: '420000',
      manager: '郑凯文', managerTitle: '华中大区 · 武汉城市经理',
      revenue: 598.2, yoy: 9.8, mom: -1.4, branches: 5, orders: 3040, clients: 218, renewal: 87.9,
      note: '汉口江汉路网点受商圈改造影响，11 月工单量下降 9.2%，营收环比 -8.6%。光谷网点保持 +12.4% 增长，部分对冲了老城区下滑。',
      weights: [1.36, 1.16, 1.04, 0.92, 0.78],
      branchNames: ['武昌中北路网点', '汉口江汉路网点', '光谷网点', '汉阳王家湾网点', '洪山街道口网点'],
      managers: ['马晓东', '胡蓉', '高峰', '袁媛', '郑凯文'],
      yoyOverrides: { 1: -6.8, 3: 2.1 }
    }
  ];

  const MONTHS = ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
  const MONTH_LABELS = ['12月', '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月'];
  const SEASON = [2.6, -3.4, 5.1, 2.2, 4.8, 3.1, -1.6, 4.2, 2.8, 5.6, 3.4, 0];

  const BRANCH_SERIES = {
    shanghai: [7, 7, 7, 7, 7, 7, 7, 8, 8, 8, 9, 9],
    beijing: [7, 7, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8],
    shenzhen: [6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7],
    chengdu: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6],
    hangzhou: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    wuhan: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]
  };

  // 反推 12 个月营收（11 月为准确值）
  CITIES.forEach(function (c) {
    const arr = new Array(12);
    arr[11] = c.revenue;
    arr[10] = c.revenue / (1 + c.mom / 100);
    for (let i = 9; i >= 0; i--) {
      arr[i] = arr[i + 1] / (1 + SEASON[i + 1] / 100);
    }
    c.revenueSeries = arr.map(function (v) { return Math.round(v * 10) / 10; });
    c.orderSeries = arr.map(function (v) { return Math.round(v * 5.3); });
    c.branchSeries = BRANCH_SERIES[c.id];
    c.renewalSeries = [89.6, 89.9, 89.4, 90.1, 90.3, 90.6, 90.0, 90.4, 90.6, 90.8, 90.4, c.renewal];
  });

  // 网点明细
  const BRANCHES = [];
  CITIES.forEach(function (c) {
    const sum = c.weights.reduce(function (a, b) { return a + b; }, 0);
    c.branchNames.forEach(function (name, i) {
      const revenue = Math.round(c.revenue * c.weights[i] / sum * 10) / 10;
      let yoy = Math.round((c.yoy + ((i * 7) % 13) - 6) * 10) / 10;
      if (c.yoyOverrides[i] !== undefined) yoy = c.yoyOverrides[i];
      let mom = Math.round((c.mom + ((i * 5) % 9) - 4) * 10) / 10;
      if (c.id === 'wuhan' && i === 1) mom = -9.2;
      if (c.id === 'wuhan' && i === 3) mom = -3.4;
      let status = 'normal';
      if (yoy < 0) status = 'risk';
      else if (yoy < 5) status = 'watch';
      BRANCHES.push({
        id: c.id + '-' + i, name: name, city: c.name, cityId: c.id,
        manager: c.managers[i], revenue: revenue, yoy: yoy, mom: mom,
        orders: Math.round(revenue * 5.3), status: status
      });
    });
  });

  const STATUS_TEXT = { normal: '正常', watch: '关注', risk: '待提升' };
  const STATUS_CLASS = { normal: 'tag-normal', watch: 'tag-watch', risk: 'tag-risk' };
  const CITY_COLORS = ['#16295C', '#1E3A8A', '#2B4FA8', '#17696B', '#0D9488', '#5B7C8D'];

  /* ---------------- 工具 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function svgEl(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }
  function fmt(n, d) {
    const digits = d === undefined ? 1 : d;
    return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }
  function fmtInt(n) { return Number(n).toLocaleString('zh-CN'); }
  function pct(n, digits) {
    const d = digits === undefined ? 1 : digits;
    const s = Number(n).toFixed(d);
    return (n > 0 ? '+' : '') + s + '%';
  }
  function pp(n) { return (n > 0 ? '+' : '') + Number(n).toFixed(1) + 'pp'; }
  function sum(arr) { return arr.reduce(function (a, b) { return a + b; }, 0); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function niceScale(min, max, count) {
    const range = max - min;
    if (!(range > 0)) return { min: min - 1, max: max + 1, step: 1, ticks: 2 };
    const raw = range / count;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    let step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
    step *= mag;
    const lo = Math.floor(min / step) * step;
    const hi = Math.ceil(max / step) * step;
    return { min: lo, max: hi, step: step, ticks: Math.max(2, Math.round((hi - lo) / step)) };
  }

  const TOTAL = {
    revenue: Math.round(sum(CITIES.map(function (c) { return c.revenue; })) * 10) / 10,
    branches: sum(CITIES.map(function (c) { return c.branches; })),
    orders: sum(CITIES.map(function (c) { return c.orders; })),
    clients: sum(CITIES.map(function (c) { return c.clients; }))
  };

  let keyboardMode = false;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' || e.key === 'ArrowUp' || e.key === 'ArrowDown') keyboardMode = true;
  });
  document.addEventListener('pointerdown', function () { keyboardMode = false; });

  const state = {
    region: 'all',
    city: null,
    range: 6,
    metric: 'revenue',
    search: '',
    cityFilter: 'all',
    statusFilter: 'all',
    sort: { key: 'revenue', dir: 'desc' },
    page: 1,
    pageSize: 8
  };

  /* ---------------- Toast ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200);
  }

  /* ---------------- 城市列表 ---------------- */
  const revenueCeiling = Math.max(...CITIES.map(city => city.revenue));
  function revenueColor(value) {
    const weight = value / revenueCeiling;
    return weight >= .75 ? '#193f82' : weight >= .5 ? '#20679b' : weight >= .25 ? '#238796' : '#449ba8';
  }
  function visibleCities() {
    if (state.region === 'all') return CITIES.slice();
    return CITIES.filter(function (c) { return c.region === state.region; });
  }

  function renderRanking() {
    const list = $('#rankList');
    const cities = visibleCities();
    const maxRev = Math.max.apply(null, CITIES.map(function (c) { return c.revenue; }));
    list.innerHTML = '';
    cities.forEach(function (c, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rank-item' + (state.city === c.id ? ' is-active' : '');
      btn.dataset.city = c.id;
      btn.setAttribute('aria-pressed', state.city === c.id ? 'true' : 'false');
      btn.innerHTML =
        '<div class="rank-top">' +
          '<span class="rank-no">' + (i + 1) + '</span>' +
          '<span class="rank-name">' + c.name + '</span>' +
          '<span class="rank-region">' + c.region + '</span>' +
          '<span class="rank-val">' + fmt(c.revenue) + '<span>万</span></span>' +
        '</div>' +
        '<div class="rank-sub">' +
          '<span class="rank-meta">' + c.branches + ' 个网点 · ' + c.manager + '</span>' +
          '<span class="rank-yoy ' + (c.yoy >= 0 ? 'up' : 'down') + '">' + pct(c.yoy) + '</span>' +
        '</div>' +
        '<div class="rank-bar"><i style="background:'+revenueColor(c.revenue)+';width:' + (c.revenue / maxRev * 100).toFixed(1) + '%"></i></div>';
      list.appendChild(btn);
    });
    const total = Math.round(sum(cities.map(function (c) { return c.revenue; })) * 10) / 10;
    $('#citySum').textContent = fmt(total) + ' 万元';
    $('#cityCount').textContent = cities.length + ' 城';
  }

  // 区域选中 -> 明细表城市筛选同步
  function syncTableCity() {
    state.cityFilter = state.city || 'all';
    state.page = 1;
    const sel = $('#cityFilter');
    if (sel) sel.value = state.cityFilter;
    renderTable();
  }

  /* ---------------- 地图 ---------------- */
  let mapReady = false;
  const NODE_OFFSET = { shanghai: [0, -4], hangzhou: [-30, 26] };

  function bubbleR(revenue) {
    // 面积与营收成正比：r = Rmax * sqrt(v / vmax)
    return 30 * Math.sqrt(revenue / 1286.4);
  }

  function updateMapViewBox() {
    const svg = $('#chinaMap');
    if (!svg) return;
    svg.setAttribute('viewBox', window.innerWidth <= 720 ? '320 175 392 400' : '0 0 692 586');
  }

  function renderMap() {
    const svg = $('#chinaMap');
    const MAP = window.CHINA_MAP;
    if (!MAP) {
      svg.style.display = 'none';
      const fb = $('#mapFallback');
      fb.hidden = false;
      $('#fallbackBody').innerHTML = CITIES.map(function (c) {
        return '<tr><td>' + c.name + '</td><td>' + fmt(c.revenue) + '</td><td>' + pct(c.yoy) + '</td></tr>';
      }).join('');
      mapReady = false;
      return;
    }
    updateMapViewBox();
    svg.innerHTML = '';

    const gProv = svgEl('g');
    MAP.provinces.forEach(function (p) {
      const path = svgEl('path', { d: p.d, 'class': 'province', 'data-adcode': p.adcode });
      gProv.appendChild(path);
    });
    svg.appendChild(gProv);

    // 南海诸岛插图（桌面端）
    const ins = MAP.inset;
    const gIns = svgEl('g');
    if (window.innerWidth <= 720) gIns.style.display = 'none';
    gIns.appendChild(svgEl('rect', {
      x: ins.x, y: ins.y, width: ins.w, height: ins.h, rx: 4,
      fill: 'rgba(251,254,255,.55)', stroke: '#E4EFF4', 'stroke-width': 1
    }));
    gIns.appendChild(svgEl('path', { d: ins.d, fill: '#F4FAFC', stroke: '#C9DBE3', 'stroke-width': .8 }));
    const insText = svgEl('text', {
      x: ins.x + ins.w / 2, y: ins.y + ins.h - 5, 'text-anchor': 'middle',
      fill: '#6B8290', 'font-size': 7.5, 'letter-spacing': .3
    });
    insText.textContent = '南海诸岛';
    gIns.appendChild(insText);
    svg.appendChild(gIns);

    // 城市节点
    const gCities = svgEl('g');
    const nodes = CITIES.slice().sort(function (a, b) {
      const pa = MAP.cities[a.id], pb = MAP.cities[b.id];
      return pa.y - pb.y;
    });
    nodes.forEach(function (c) {
      const p = MAP.cities[c.id];
      const off = NODE_OFFSET[c.id] || [0, 0];
      const x = p.x + off[0], y = p.y + off[1];
      const r = bubbleR(c.revenue);

      if (off[0] || off[1]) {
        gCities.appendChild(svgEl('path', {
          d: 'M' + p.x + ',' + p.y + 'L' + x + ',' + y,
          'class': 'node-leader'
        }));
      }

      const g = svgEl('g', {
        'class': 'city-node', 'data-city': c.id, style:'--revenue:'+revenueColor(c.revenue),
        transform: 'translate(' + x + ',' + y + ')',
        tabindex: '0', role: 'button',
        'aria-label': c.name + ' 11 月营收 ' + fmt(c.revenue) + ' 万元，同比 ' + pct(c.yoy)
      });

      g.appendChild(svgEl('circle', { 'class': 'node-hit', r: r + 16 }));
      g.appendChild(svgEl('circle', { 'class': 'node-halo', r: r + 11 }));
      g.appendChild(svgEl('circle', { 'class': 'node-pulse', r: r + 6 }));
      g.appendChild(svgEl('circle', { 'class': 'node-dot', r: r }));
      g.appendChild(svgEl('circle', { 'class': 'node-ring', r: r + 4, pathLength: 100 }));

      const labelUp = c.id === 'shanghai';
      const labelRight = c.id === 'hangzhou';
      const labelY = labelRight ? 26 : labelUp ? -r - 32 : r + 24;
      const labelX = labelRight ? r + 9 : 0;
      const anchor = labelRight ? 'start' : 'middle';
      const t1 = svgEl('text', { 'class': 'node-label', y: labelY, x: labelX, 'text-anchor': anchor });
      t1.textContent = c.name;
      const t2 = svgEl('text', { 'class': 'node-value', y: labelY + 15, x: labelX, 'text-anchor': anchor });
      t2.textContent = fmt(c.revenue) + ' 万';
      g.appendChild(t1);
      g.appendChild(t2);

      g.addEventListener('click', function (ev) {
        ev.stopPropagation();
        selectCity(c.id, true);
      });
      g.addEventListener('focus', function () {
        if (keyboardMode) g.classList.add('is-kbd-focus');
      });
      g.addEventListener('blur', function () { g.classList.remove('is-kbd-focus'); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectCity(c.id, true);
        }
      });
      g.addEventListener('mousemove', function (ev) { showMapTip(c, ev); });
      g.addEventListener('mouseleave', hideMapTip);

      gCities.appendChild(g);
    });
    svg.appendChild(gCities);
    mapReady = true;
    updateMapState();
  }

  function showMapTip(c, ev) {
    const tip = $('#mapTip');
    const wrap = $('.map-wrap').getBoundingClientRect();
    tip.innerHTML = '<strong>' + c.name + '</strong>　' + fmt(c.revenue) + ' 万元' +
      '<span>同比 ' + pct(c.yoy) + '　环比 ' + pct(c.mom) + '　' + c.branches + ' 个网点</span>';
    tip.style.left = clamp(ev.clientX - wrap.left, 60, wrap.width - 60) + 'px';
    tip.style.top = clamp(ev.clientY - wrap.top - 10, 34, wrap.height - 8) + 'px';
    tip.classList.add('is-on');
  }
  function hideMapTip() { $('#mapTip').classList.remove('is-on'); }

  function updateMapState() {
    if (!mapReady) return;
    const activeRegion = state.region;
    $$('#chinaMap .province').forEach(function (p) {
      p.classList.remove('is-hot', 'is-dim');
      if (activeRegion !== 'all') {
        const inRegion = CITIES.some(function (c) {
          return c.region === activeRegion && c.adcode === p.dataset.adcode;
        });
        if (!inRegion) p.classList.add('is-dim');
      }
      if (state.city) {
        const c = CITIES.filter(function (x) { return x.id === state.city; })[0];
        if (c && c.adcode === p.dataset.adcode) p.classList.add('is-hot');
      }
    });
    $$('#chinaMap .city-node').forEach(function (n) {
      const id = n.dataset.city;
      const c = CITIES.filter(function (x) { return x.id === id; })[0];
      n.classList.toggle('is-active', state.city === id);
      n.classList.toggle('is-dim', activeRegion !== 'all' && c.region !== activeRegion);
    });
  }

  /* ---------------- KPI 迷你图 ---------------- */
  function sparkline(id, values) {
    const svg = $(id);
    if (!svg) return;
    const w = 120, h = 44, pad = 3;
    const min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    const span = max - min || 1;
    const pts = values.map(function (v, i) {
      const x = pad + i * (w - pad * 2) / (values.length - 1);
      const y = h - pad - (v - min) / span * (h - pad * 2);
      return [x, y];
    });
    const line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    svg.innerHTML =
      '<path d="' + line + 'L' + (w - pad) + ',' + (h - pad) + 'L' + pad + ',' + (h - pad) + 'Z" fill="#0D9488" opacity=".10"></path>' +
      '<path d="' + line + '" fill="none" stroke="#0D9488" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"></path>' +
      '<circle cx="' + pts[pts.length - 1][0] + '" cy="' + pts[pts.length - 1][1] + '" r="2.4" fill="#0D9488"></circle>';
  }

  function renderKpis() {
    const rev = MONTHS.map(function (_, i) { return sum(CITIES.map(function (c) { return c.revenueSeries[i]; })); });
    const orders = MONTHS.map(function (_, i) { return sum(CITIES.map(function (c) { return c.orderSeries[i]; })); });
    const branches = MONTHS.map(function (_, i) { return sum(CITIES.map(function (c) { return c.branchSeries[i]; })); });
    const renewal = MONTHS.map(function (_, i) { return sum(CITIES.map(function (c) { return c.renewalSeries[i] * c.clients; })) / TOTAL.clients; });
    sparkline('#sparkRevenue', rev);
    sparkline('#sparkBranches', branches);
    sparkline('#sparkOrders', orders);
    sparkline('#sparkRenewal', renewal);
  }

  /* ---------------- 折线图 ---------------- */
  let lastPlot = null;
  let trendIntroDone = false;
  let trendRaf = null;

  function metricValue(c, i) {
    if (state.metric === 'revenue') return c.revenueSeries[i];
    if (state.metric === 'orders') return c.orderSeries[i];
    return c.branchSeries[i];
  }
  function metricUnit() {
    return state.metric === 'revenue' ? '万元' : state.metric === 'orders' ? '单' : '个';
  }

  function buildPlot(W, H) {
    const start = 12 - state.range;
    const idx = [];
    for (let i = start; i < 12; i++) idx.push(i);

    let min = Infinity, max = -Infinity;
    CITIES.forEach(function (c) {
      idx.forEach(function (i) {
        const v = metricValue(c, i);
        if (v < min) min = v;
        if (v > max) max = v;
      });
    });
    const scale = niceScale(min, max, 4);
    min = scale.min;
    max = scale.max;

    const L = 46, R = 16, T = 14, B = 30;
    const x = function (i) { return L + i * (W - L - R) / Math.max(1, idx.length - 1); };
    const y = function (v) { return T + (max - v) / (max - min) * (H - T - B); };

    const series = CITIES.map(function (c) {
      return { id: c.id, name: c.name, pts: idx.map(function (i) { return { x: x(idx.indexOf(i)), y: y(metricValue(c, i)), v: metricValue(c, i), m: i }; }) };
    });

    return { W: W, H: H, L: L, R: R, T: T, B: B, idx: idx, min: min, max: max, step: scale.step, ticks: scale.ticks, x: x, y: y, series: series };
  }

  function pathOf(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
  }
  function areaOf(pts, baseY) {
    if (!pts.length) return '';
    return pathOf(pts) + 'L' + pts[pts.length - 1].x.toFixed(1) + ',' + baseY + 'L' + pts[0].x.toFixed(1) + ',' + baseY + 'Z';
  }

  function resample(arr, n) {
    if (arr.length === n) return arr.slice();
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = arr.length === 1 ? 0 : i * (arr.length - 1) / (n - 1);
      const lo = Math.floor(t), hi = Math.min(arr.length - 1, lo + 1);
      out.push(arr[lo] + (arr[hi] - arr[lo]) * (t - lo));
    }
    return out;
  }

  function renderTrend(animate) {
    const svg = $('#trendChart');
    const wrap = svg.parentElement;
    const isMobile = window.innerWidth <= 720;
    const W = Math.max(320, Math.min(760, Math.floor(wrap.clientWidth)));
    const H = isMobile ? 246 : 292;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.height = H + 'px';
    const plot = buildPlot(W, H);
    svg.innerHTML = '';

    // 网格与坐标
    const gGrid = svgEl('g');
    for (let i = 0; i <= plot.ticks; i++) {
      const v = plot.min + plot.step * i;
      const yy = plot.y(v);
      gGrid.appendChild(svgEl('line', { x1: plot.L, x2: plot.W - plot.R, y1: yy, y2: yy, 'class': 'grid-line' + (i === 0 ? ' zero' : '') }));
      const t = svgEl('text', { x: plot.L - 8, y: yy + 3.5, 'text-anchor': 'end', 'class': 'axis-text' });
      t.textContent = Math.round(v).toLocaleString('zh-CN');
      gGrid.appendChild(t);
    }
    plot.idx.forEach(function (m, i) {
      const t = svgEl('text', { x: plot.x(i), y: plot.H - 8, 'text-anchor': 'middle', 'class': 'axis-text' });
      t.textContent = MONTH_LABELS[m];
      gGrid.appendChild(t);
    });
    svg.appendChild(gGrid);

    const baseY = plot.H - plot.B;
    const groups = {};
    plot.series.forEach(function (s) {
      const g = svgEl('g', { 'data-series': s.id });
      const area = svgEl('path', { 'class': 'trend-area', d: areaOf(s.pts, baseY), fill: CITY_COLORS[CITIES.map(function (c) { return c.id; }).indexOf(s.id)] });
      const line = svgEl('path', { 'class': 'trend-line', d: pathOf(s.pts), stroke: CITY_COLORS[CITIES.map(function (c) { return c.id; }).indexOf(s.id)] });
      g.appendChild(area);
      g.appendChild(line);
      const dot = svgEl('circle', { 'class': 'trend-point', r: 3, cx: s.pts[s.pts.length - 1].x, cy: s.pts[s.pts.length - 1].y, stroke: CITY_COLORS[CITIES.map(function (c) { return c.id; }).indexOf(s.id)] });
      g.appendChild(dot);
      svg.appendChild(g);
      groups[s.id] = { g: g, area: area, line: line, dot: dot, s: s };
    });

    // hover 竖线
    const hoverLine = svgEl('line', { 'class': 'trend-hover', y1: plot.T, y2: baseY });
    svg.appendChild(hoverLine);

    // 插值动画
    const targetPts = {};
    plot.series.forEach(function (s) { targetPts[s.id] = s.pts; });
    const animateFrom = (animate && lastPlot) ? lastPlot : null;
    let fromSeries = null;
    if (animateFrom) {
      fromSeries = {};
      Object.keys(animateFrom.series).forEach(function (id) {
        const src = animateFrom.series[id];
        const n = plot.series[0].pts.length;
        fromSeries[id] = {
          xs: resample(src.xs, n),
          ys: resample(src.ys, n)
        };
      });
    }

    function apply(k) {
      plot.series.forEach(function (s) {
        const g = groups[s.id];
        let pts = s.pts;
        // 首次渲染：折线描边生长
    if (!trendIntroDone) {
      trendIntroDone = true;
      plot.series.forEach(function (s) {
        const g = groups[s.id];
        const len = g.line.getTotalLength();
        g.line.style.strokeDasharray = len;
        g.line.style.strokeDashoffset = len;
        g.line.style.setProperty('--len', len);
        g.line.classList.add('is-drawing');
        setTimeout(function () {
          g.line.classList.remove('is-drawing');
          g.line.style.strokeDasharray = '';
          g.line.style.removeProperty('--len');
        }, 1000);
      });
    }

    if (fromSeries) {
          const f = fromSeries[s.id];
          pts = s.pts.map(function (p, i) {
            return { x: f.xs[i] + (p.x - f.xs[i]) * k, y: f.ys[i] + (p.y - f.ys[i]) * k };
          });
        }
        g.line.setAttribute('d', pathOf(pts));
        g.area.setAttribute('d', areaOf(pts, baseY));
        g.dot.setAttribute('cx', pts[pts.length - 1].x);
        g.dot.setAttribute('cy', pts[pts.length - 1].y);
      });
    }

    // 首次渲染：折线描边生长
    if (!trendIntroDone) {
      trendIntroDone = true;
      plot.series.forEach(function (s) {
        const g = groups[s.id];
        const len = g.line.getTotalLength();
        g.line.style.strokeDasharray = len;
        g.line.style.strokeDashoffset = len;
        g.line.style.setProperty('--len', len);
        g.line.classList.add('is-drawing');
        setTimeout(function () {
          g.line.classList.remove('is-drawing');
          g.line.style.strokeDasharray = '';
          g.line.style.removeProperty('--len');
        }, 1000);
      });
    }

    if (fromSeries) {
      const t0 = performance.now();
      cancelAnimationFrame(trendRaf);
      (function frame(now) {
        const k = easeOut(clamp((now - t0) / 300, 0, 1));
        apply(k);
        if (k < 1) trendRaf = requestAnimationFrame(frame);
      })(t0);
    } else {
      apply(1);
    }

    // 记录当前状态
    lastPlot = {
      series: plot.series.reduce(function (acc, s) {
        acc[s.id] = { xs: s.pts.map(function (p) { return p.x; }), ys: s.pts.map(function (p) { return p.y; }) };
        return acc;
      }, {})
    };

    // hover
    svg.onmousemove = function (ev) {
      const rect = svg.getBoundingClientRect();
      const px = (ev.clientX - rect.left) / rect.width * plot.W;
      let best = 0, bestD = Infinity;
      plot.series[0].pts.forEach(function (p, i) {
        const d = Math.abs(p.x - px);
        if (d < bestD) { bestD = d; best = i; }
      });
      const p = plot.series[0].pts[best];
      hoverLine.setAttribute('x1', p.x);
      hoverLine.setAttribute('x2', p.x);
      hoverLine.classList.add('is-on');

      const tip = $('#chartTip') || (function () {
        const d = document.createElement('div');
        d.className = 'chart-tip'; d.id = 'chartTip';
        $('.trend-body').appendChild(d);
        return d;
      })();
      const monthIdx = plot.idx[best];
      const rows = plot.series.map(function (s) {
        const v = metricValue(CITIES.filter(function (c) { return c.id === s.id; })[0], monthIdx);
        return '<em>' + s.name + '　' + (state.metric === 'branches' ? v : fmt(v)) + '</em>';
      }).join('<br>');
      tip.innerHTML = '<b>' + MONTHS[monthIdx].replace('-', ' 年 ') + ' 月 · ' + (state.metric === 'revenue' ? '营收（万元）' : state.metric === 'orders' ? '工单量（单）' : '网点数（个）') + '</b>' + rows;
      tip.style.left = (p.x / plot.W * 100) + '%';
      tip.style.top = (p.y / plot.H * 100) + '%';
      tip.style.transform = p.y < 86 ? 'translate(-50%,10px)' : 'translate(-50%,-112%)';
      tip.classList.add('is-on');
    };
    svg.onmouseleave = function () {
      hoverLine.classList.remove('is-on');
      const tip = $('#chartTip');
      if (tip) tip.classList.remove('is-on');
    };

    updateTrendState();
  }

  function updateTrendState() {
    $$('#trendChart [data-series]').forEach(function (g) {
      const id = g.dataset.series;
      const hot = state.city === id;
      const muted = state.city && !hot;
      g.querySelector('.trend-line').classList.toggle('is-hot', hot);
      g.querySelector('.trend-line').classList.toggle('is-muted', !!muted);
      g.querySelector('.trend-area').classList.toggle('is-hot', hot);
    });
    // 图例
    const legend = $('#trendLegend');
    legend.innerHTML = '';
    CITIES.forEach(function (c, i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'legend-city' + (state.city === c.id ? ' is-active' : '');
      b.innerHTML = '<i style="background:' + CITY_COLORS[i] + '"></i>' + c.name;
      b.addEventListener('click', function () { selectCity(c.id, false); });
      legend.appendChild(b);
    });
    const caption = state.metric === 'revenue' ? '营收' : state.metric === 'orders' ? '工单量' : '网点数';
    const unit = metricUnit();
    $('#trendCaption').textContent = '6 个城市近 ' + state.range + ' 个月' + caption + '走势，单位：' + unit;
  }

  /* ---------------- 环图 ---------------- */
  function renderDonut() {
    const svg = $('#donutChart');
    const R = 92, C = 2 * Math.PI * R;
    svg.innerHTML = '';
    let offset = 0;
    const total = TOTAL.revenue;

    CITIES.forEach(function (c, i) {
      const frac = c.revenue / total;
      const arc = svgEl('circle', {
        cx: 120, cy: 120, r: R, 'class': 'donut-arc', 'data-city': c.id,
        stroke: CITY_COLORS[i],
        'stroke-dasharray': (frac * C - 3).toFixed(2) + ' ' + (C - (frac * C - 3)).toFixed(2),
        'stroke-dashoffset': (-offset * C).toFixed(2),
        'stroke-linecap': 'butt'
      });
      arc.addEventListener('click', function (ev) {
        ev.stopPropagation();
        selectCity(c.id, false);
      });
      svg.appendChild(arc);
      offset += frac;
    });

    const list = $('#donutList');
    list.innerHTML = '';
    CITIES.forEach(function (c, i) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'donut-item' + (state.city === c.id ? ' is-active' : '');
      b.innerHTML = '<i style="background:' + CITY_COLORS[i] + '"></i>' +
        '<span class="dn-name">' + c.name + '</span>' +
        '<span class="dn-val">' + fmt(c.revenue) + '</span>' +
        '<span class="dn-pct">' + (c.revenue / total * 100).toFixed(1) + '%</span>';
      b.addEventListener('click', function () { selectCity(c.id, false); });
      li.appendChild(b);
      list.appendChild(li);
    });
    updateDonutCenter();
  }

  function updateDonutCenter() {
    if (state.city) {
      const c = CITIES.filter(function (x) { return x.id === state.city; })[0];
      $('#donutValue').textContent = fmt(c.revenue);
      $('#donutLabel').textContent = c.name + '占比 ' + (c.revenue / TOTAL.revenue * 100).toFixed(1) + '%';
    } else {
      $('#donutValue').textContent = fmt(TOTAL.revenue);
      $('#donutLabel').textContent = '全国营收（万元）';
    }
    $$('#donutChart .donut-arc').forEach(function (a) {
      a.classList.toggle('is-active', state.city === a.dataset.city);
      a.classList.toggle('is-dim', !!state.city && state.city !== a.dataset.city);
    });
    $$('.donut-item').forEach(function (b) {
      const name = b.querySelector('.dn-name').textContent;
      const c = CITIES.filter(function (x) { return x.name === name; })[0];
      b.classList.toggle('is-active', state.city === c.id);
    });
  }

  /* ---------------- 表格 ---------------- */
  function filteredBranches() {
    const q = state.search.trim();
    let rows = BRANCHES.filter(function (b) {
      if (state.cityFilter !== 'all' && b.cityId !== state.cityFilter) return false;
      if (state.statusFilter !== 'all' && b.status !== state.statusFilter) return false;
      if (q && b.name.indexOf(q) === -1 && b.manager.indexOf(q) === -1) return false;
      return true;
    });
    const key = state.sort.key, dir = state.sort.dir === 'desc' ? -1 : 1;
    rows.sort(function (a, b) {
      let va = a[key], vb = b[key];
      if (typeof va === 'string') return va.localeCompare(vb, 'zh-CN') * dir;
      return (va - vb) * dir;
    });
    return rows;
  }

  function renderTable() {
    const rows = filteredBranches();
    const pages = Math.max(1, Math.ceil(rows.length / state.pageSize));
    if (state.page > pages) state.page = pages;
    const start = (state.page - 1) * state.pageSize;
    const pageRows = rows.slice(start, start + state.pageSize);
    const body = $('#tableBody');
    body.innerHTML = '';

    pageRows.forEach(function (b) {
      const tr = document.createElement('tr');
      const yoyCls = b.yoy > 0 ? 'up' : b.yoy < 0 ? 'down' : 'flat';
      const momCls = b.mom > 0 ? 'up' : b.mom < 0 ? 'down' : 'flat';
      tr.innerHTML =
        '<td class="td-name" data-label="网点">' + b.name + '</td>' +
        '<td data-label="城市">' + b.city + '</td>' +
        '<td data-label="负责人">' + b.manager + '</td>' +
        '<td class="td-num" data-label="月度营收"><span class="rev"><strong>' + fmt(b.revenue) + '</strong> 万元</span></td>' +
        '<td class="td-yoy ' + yoyCls + '" data-label="同比">' + pct(b.yoy) + '</td>' +
        '<td class="td-yoy ' + momCls + '" data-label="环比">' + pct(b.mom) + '</td>' +
        '<td class="td-num" data-label="工单量">' + fmtInt(b.orders) + '</td>' +
        '<td data-label="状态"><span class="td-tag ' + STATUS_CLASS[b.status] + '"><i></i>' + STATUS_TEXT[b.status] + '</span></td>';
      body.appendChild(tr);
    });

    $('#emptyState').hidden = rows.length > 0;
    $('#pageInfo').textContent = rows.length
      ? '第 ' + state.page + ' / ' + pages + ' 页 · 共 ' + rows.length + ' 个网点'
      : '0 个网点';

    const pagerPages = $('#pagerPages');
    pagerPages.innerHTML = '';
    const maxShow = 5;
    let pStart = Math.max(1, Math.min(state.page - 2, pages - maxShow + 1));
    for (let p = pStart; p <= Math.min(pages, pStart + maxShow - 1); p++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p;
      b.className = p === state.page ? 'is-active' : '';
      b.addEventListener('click', function () { state.page = p; renderTable(); });
      pagerPages.appendChild(b);
    }
    $('#prevPage').disabled = state.page <= 1;
    $('#nextPage').disabled = state.page >= pages;

    // 表头状态
    $$('.th-sort').forEach(function (th) {
      const on = th.dataset.sort === state.sort.key;
      th.classList.toggle('is-sorted', on);
      let arrow = th.querySelector('.arrow');
      if (!arrow) {
        arrow = document.createElement('span');
        arrow.className = 'arrow';
        th.appendChild(arrow);
      }
      arrow.textContent = on ? (state.sort.dir === 'desc' ? '▼' : '▲') : '↕';
    });

    const activeFilters = [];
    if (state.search.trim()) activeFilters.push('「' + state.search.trim() + '」');
    if (state.cityFilter !== 'all') {
      const c = CITIES.filter(function (x) { return x.id === state.cityFilter; })[0];
      activeFilters.push(c.name);
    }
    if (state.statusFilter !== 'all') activeFilters.push(STATUS_TEXT[state.statusFilter]);
    $('#tableCaption').textContent = activeFilters.length
      ? '已筛选：' + activeFilters.join(' · ') + '，共 ' + rows.length + ' 个网点'
      : '共 ' + BRANCHES.length + ' 个网点 · 按月度营收从高到低排列';
  }

  /* ---------------- 选中城市 ---------------- */
  window.city33=CITIES;window.loc33=selectCity;function selectCity(id, openModal) {
    const changed = state.city !== id;
    state.city = changed ? id : null;
    syncTableCity();
    renderRanking();
    updateMapState();
    updateTrendState();
    updateDonutCenter();
    renderTrend(false);
    if (changed && openModal) {
      openCityModal(id);
    } else if (!changed && $('#modalBackdrop').classList.contains('is-on')) {
      closeModal();
    }
  }

  function setRegion(region) {
    state.region = region;
    state.city = null;
    syncTableCity();
    renderRanking();
    updateMapState();
    updateTrendState();
    updateDonutCenter();
    renderTrend(false);
    const label = region === 'all' ? '已显示全部 6 个城市' : '已筛选 ' + region + ' 大区，共 ' + visibleCities().length + ' 个城市';
    toast(label);
  }

  /* ---------------- 弹窗 ---------------- */
  function openCityModal(id) {
    const c = CITIES.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    $('#modalRegion').textContent = c.region;
    $('#modalTitle').textContent = c.name;
    $('#modalRevenue').innerHTML = fmt(c.revenue) + '<span>万元</span>';
    const yoyEl = $('#modalYoy'), momEl = $('#modalMom');
    yoyEl.className = 'badge ' + (c.yoy >= 0 ? 'badge-up' : 'badge-down');
    yoyEl.textContent = '同比 ' + pct(c.yoy);
    momEl.className = 'badge ' + (c.mom >= 0 ? 'badge-mom' : 'badge-down');
    momEl.textContent = '环比 ' + pct(c.mom);
    $('#modalBranches').textContent = c.branches + ' 个';
    $('#modalOrders').textContent = fmtInt(c.orders) + ' 单';
    $('#modalClients').textContent = c.clients + ' 家';
    $('#modalRenewal').textContent = c.renewal.toFixed(1) + '%';
    $('#modalManager').textContent = c.manager;
    $('#modalManagerTitle').textContent = c.managerTitle;
    $('#modalAvatar').textContent = c.manager.charAt(0);
    $('#modalNote').textContent = c.note;

    const rows = BRANCHES.filter(function (b) { return b.cityId === c.id; })
      .sort(function (a, b) { return b.revenue - a.revenue; })
      .slice(0, 5);
    const maxV = rows.length ? rows[0].revenue : 1;
    $('#modalBars').innerHTML = rows.map(function (b) {
      return '<div class="bar-row">' +
        '<span class="br-name" title="' + b.name + '">' + b.name.replace('网点', '') + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + (b.revenue / maxV * 100).toFixed(1) + '%"></span></span>' +
        '<span class="br-val">' + fmt(b.revenue) + '</span>' +
        '</div>';
    }).join('');

    $('#modalViewBranches').dataset.city = c.id;
    const backdrop = $('#modalBackdrop');
    backdrop.hidden = false;
    requestAnimationFrame(function () { backdrop.classList.add('is-on'); });
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }

  function closeModal() {
    const backdrop = $('#modalBackdrop');
    backdrop.classList.remove('is-on');
    document.body.style.overflow = '';
    setTimeout(function () { backdrop.hidden = true; }, 200);
  }

  /* ---------------- 导出 ---------------- */
  function exportCsv() {
    const head = ['网点名称', '所属城市', '负责人', '月度营收（万元）', '同比', '环比', '工单量（单）', '状态'];
    const lines = [head.join(',')];
    BRANCHES.slice().sort(function (a, b) { return b.revenue - a.revenue; }).forEach(function (b) {
      lines.push([b.name, b.city, b.manager, b.revenue.toFixed(1), b.yoy.toFixed(1) + '%', b.mom.toFixed(1) + '%', b.orders, STATUS_TEXT[b.status]].join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '云启服务_2026年11月_网点经营明细.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast('已导出 40 个网点的 11 月经营明细');
  }

  /* ---------------- 导航 ---------------- */
  function initNav() {
    const sections = ['overview', 'mapPanel', 'charts', 'tableSection'].map(function (id) { return document.getElementById(id); });
    $$('.nav-link').forEach(function (link) {
      link.addEventListener('click', function (ev) {
        ev.preventDefault();
        const target = document.getElementById(link.dataset.nav === 'map' ? 'mapPanel' : link.dataset.nav === 'charts' ? 'charts' : link.dataset.nav === 'table' ? 'tableSection' : 'overview');
        if (!target) return;
        const top = target.getBoundingClientRect().top + window.pageYOffset - 62;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        $$('.nav-link').forEach(function (l) { l.classList.remove('is-active'); });
        link.classList.add('is-active');
      });
    });
    let ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const y = window.pageYOffset + 90;
        let current = 'overview';
        sections.forEach(function (s) {
          if (s && s.offsetTop <= y) current = s.id;
        });
        $$('.nav-link').forEach(function (l) {
          const map = { overview: 'overview', mapPanel: 'map', charts: 'charts', tableSection: 'table' };
          l.classList.toggle('is-active', map[current] === l.dataset.nav);
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- 事件绑定 ---------------- */
  function initEvents() {
    $('#rankList').addEventListener('click', function (ev) {
      const item = ev.target.closest('.rank-item');
      if (!item) return;
      selectCity(item.dataset.city, true);
    });

    $('#regionFilter').addEventListener('change', function (ev) {
      if (state.region === ev.target.value) return;
      setRegion(ev.target.value);
    });

    $('#rangeSeg').addEventListener('click', function (ev) {
      const btn = ev.target.closest('.seg-btn');
      if (!btn || +btn.dataset.range === state.range) return;
      state.range = +btn.dataset.range;
      $$('#rangeSeg .seg-btn').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      renderTrend(true);
    });

    $('#metricSeg').addEventListener('click', function (ev) {
      const btn = ev.target.closest('.seg-btn');
      if (!btn || btn.dataset.metric === state.metric) return;
      state.metric = btn.dataset.metric;
      $$('#metricSeg .seg-btn').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      renderTrend(true);
      const names = { revenue: '营收', orders: '工单量', branches: '网点数' };
      toast('图表已切换为' + names[state.metric] + '视角');
    });

    // 表格
    $('#searchInput').addEventListener('input', function (ev) {
      state.search = ev.target.value;
      state.page = 1;
      renderTable();
    });
    $('#cityFilter').addEventListener('change', function (ev) {
      state.cityFilter = ev.target.value;
      state.page = 1;
      renderTable();
    });
    $('#statusFilter').addEventListener('change', function (ev) {
      state.statusFilter = ev.target.value;
      state.page = 1;
      renderTable();
    });
    $$('.th-sort').forEach(function (th) {
      th.addEventListener('click', function () {
        const key = th.dataset.sort;
        if (state.sort.key === key) {
          state.sort.dir = state.sort.dir === 'desc' ? 'asc' : 'desc';
        } else {
          state.sort = { key: key, dir: key === 'name' ? 'asc' : 'desc' };
        }
        renderTable();
      });
    });
    $('#prevPage').addEventListener('click', function () {
      if (state.page > 1) { state.page--; renderTable(); }
    });
    $('#nextPage').addEventListener('click', function () {
      state.page++;
      renderTable();
    });
    function resetFilters(showTip) {
      state.search = '';
      state.cityFilter = 'all';
      state.statusFilter = 'all';
      state.page = 1;
      state.city = null;
      $('#searchInput').value = '';
      $('#cityFilter').value = 'all';
      $('#statusFilter').value = 'all';
      renderTable();
      renderRanking();
      updateMapState();
      updateTrendState();
      updateDonutCenter();
      renderTrend(false);
      if (showTip !== false) toast('已清除搜索与筛选条件');
    }
    $('#resetFilters').addEventListener('click', function () { resetFilters(); });
    $('#emptyReset').addEventListener('click', function () { resetFilters(); });

    // 弹窗
    $('#modalClose').addEventListener('click', closeModal);
    $('#modalCloseFoot').addEventListener('click', closeModal);
    $('#modalBackdrop').addEventListener('click', function (ev) {
      if (ev.target === this) closeModal();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && $('#modalBackdrop').classList.contains('is-on')) closeModal();
    });
    $('#modalViewBranches').addEventListener('click', function () {
      const id = this.dataset.city;
      const c = CITIES.filter(function (x) { return x.id === id; })[0];
      closeModal();
      state.cityFilter = id;
      state.statusFilter = 'all';
      state.search = '';
      state.page = 1;
      $('#searchInput').value = '';
      $('#cityFilter').value = id;
      $('#statusFilter').value = 'all';
      renderTable();
      const top = $('#tableSection').getBoundingClientRect().top + window.pageYOffset - 62;
      window.scrollTo({ top: top, behavior: 'smooth' });
      toast('已筛选 ' + c.name + ' 的 ' + c.branches + ' 个网点');
    });

    // 地图空白取消
    $('#chinaMap').addEventListener('click', function () {
      if (state.city) selectCity(state.city, false);
    });

    $('#exportBtn').addEventListener('click', exportCsv);
    $('#avatarBtn').addEventListener('click', function () {
      toast('当前登录：向欣琰 · 区域运营中心');
    });

    // 城市筛选下拉
    const citySelect = $('#cityFilter');
    CITIES.forEach(function (c) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      citySelect.appendChild(opt);
    });
  }

  /* ---------------- 启动 ---------------- */
  let resizeTimer = null;
  function initResize() {
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        updateMapViewBox();
        renderTrend(false);
      }, 180);
    });
  }

  function init() {
    renderKpis();
    renderRanking();
    renderMap();
    renderDonut();
    renderTrend(false);
    renderTable();
    initEvents();
    initNav();
    initResize();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
