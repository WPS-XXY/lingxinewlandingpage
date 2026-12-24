(function () {
  'use strict';

  const byId = function (id) { return document.getElementById(id); };
  const TODAY = new Date(2026, 11, 22, 22, 0, 0);
  const DAY_MS = 86400000;
  const PAGE_SIZE = 8;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const integerFormatter = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 });
  const fullDateFormatter = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const monthDayFormatter = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' });
  const colors = {
    orange: '#EA580C', teal: '#0E9FBD', text: '#716B64', faint: '#756D64',
    grid: '#F0ECE7', previous: '#CBB9AA'
  };

  const branches = [
    { id: 'huafa', name: '华发商都店', code: '01', revenue: 21560, orders: 151, traffic: 2480, repurchase: 44.8 },
    { id: 'fuhuali', name: '富华里店', code: '02', revenue: 18340, orders: 135, traffic: 2210, repurchase: 42.1 },
    { id: 'youtehui', name: '优特汇店', code: '03', revenue: 14930, orders: 111, traffic: 1850, repurchase: 40.2 }
  ];

  const categoryDefinitions = [
    { name: '生鲜果蔬', base: 16450, color: '#6F927C' },
    { name: '休闲食品', base: 12080, color: '#D8A24A' },
    { name: '乳品烘焙', base: 9320, color: '#E7C98F' },
    { name: '日用百货', base: 8770, color: '#8B8F96' },
    { name: '酒水饮料', base: 8210, color: '#0E9FBD' }
  ];

  const products = [
    { name: '云南高山蓝莓125g', category: '生鲜果蔬', baseSales: 6842, baseUnits: 428, growth: 18.6 },
    { name: '有机水果番茄500g', category: '生鲜果蔬', baseSales: 3650, baseUnits: 292, growth: 11.2 },
    { name: '海南金钻凤梨1粒', category: '生鲜果蔬', baseSales: 3390, baseUnits: 165, growth: 8.7 },
    { name: '内蒙古贝贝南瓜750g', category: '生鲜果蔬', baseSales: 2890, baseUnits: 210, growth: 6.4 },
    { name: '每日鲜切蔬菜拼盘400g', category: '生鲜果蔬', baseSales: 2510, baseUnits: 156, growth: 14.3 },
    { name: '轻盐坚果混合装', category: '休闲食品', baseSales: 3984, baseUnits: 156, growth: 6.7 },
    { name: '黑麦海盐苏打饼', category: '休闲食品', baseSales: 3100, baseUnits: 180, growth: 9.5 },
    { name: '原切红薯干200g', category: '休闲食品', baseSales: 2750, baseUnits: 155, growth: 4.8 },
    { name: '低糖山楂条180g', category: '休闲食品', baseSales: 2260, baseUnits: 140, growth: 3.6 },
    { name: '酥脆海苔卷36g', category: '休闲食品', baseSales: 1980, baseUnits: 120, growth: 7.1 },
    { name: '鲜牛乳950ml', category: '乳品烘焙', baseSales: 5976, baseUnits: 312, growth: 12.4 },
    { name: '黑金芝士吐司', category: '乳品烘焙', baseSales: 4868, baseUnits: 286, growth: 9.8 },
    { name: '无添加酸奶三联杯', category: '乳品烘焙', baseSales: 2980, baseUnits: 180, growth: 13.5 },
    { name: '手作鲜肉包', category: '乳品烘焙', baseSales: 2760, baseUnits: 230, growth: 10.2 },
    { name: '法式黄油可颂', category: '乳品烘焙', baseSales: 2380, baseUnits: 110, growth: 5.9 },
    { name: '厨房压榨菜籽油900ml', category: '日用百货', baseSales: 3480, baseUnits: 87, growth: 4.3 },
    { name: '原生木浆抽纸18包', category: '日用百货', baseSales: 2490, baseUnits: 120, growth: 7.8 },
    { name: '酵素洗衣凝珠30颗', category: '日用百货', baseSales: 2190, baseUnits: 75, growth: 8.1 },
    { name: '竹纤维厨房纸4卷', category: '日用百货', baseSales: 1860, baseUnits: 92, growth: 3.9 },
    { name: '净味洗洁精1kg', category: '日用百货', baseSales: 1580, baseUnits: 68, growth: 2.8 },
    { name: '低温鲜橙果汁', category: '酒水饮料', baseSales: 4256, baseUnits: 224, growth: 23.1 },
    { name: '椰子水330ml', category: '酒水饮料', baseSales: 3190, baseUnits: 220, growth: 16.8 },
    { name: '冷萃咖啡液', category: '酒水饮料', baseSales: 2240, baseUnits: 96, growth: 12.6 },
    { name: '无糖乌龙茶500ml', category: '酒水饮料', baseSales: 2050, baseUnits: 190, growth: 10.4 },
    { name: '气泡矿泉水480ml', category: '酒水饮料', baseSales: 1760, baseUnits: 160, growth: 6.2 }
  ];

  const hourlyWeights = [0.025, 0.035, 0.045, 0.055, 0.06, 0.075, 0.085, 0.07, 0.065, 0.075, 0.09, 0.105, 0.095, 0.12];
  const hourlyLabels = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];
  const state = {
    period: 'today', branch: 'all', category: 'all', chartType: 'ring', trendType: 'line', compare: false,
    page: 1, sortKey: 'time', sortDirection: 'desc', rows: [], summary: null,
    categories: [], currentOrders: [], previousOrders: [], filteredOrders: [], toastTimer: null,
    trendChart: null, categoryChart: null, lastFocused: null
  };

  function random(seed) {
    const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  function pad(value) { return String(value).padStart(2, '0'); }
  function dateKey(date) { return String(date.getFullYear()) + pad(date.getMonth() + 1) + pad(date.getDate()); }
  function addDays(date, amount) { return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount, 12, 0, 0); }
  function fullDate(date) { return fullDateFormatter.format(date).replace(/日(?=星期)/, '日 '); }
  function monthDay(date) { return monthDayFormatter.format(date); }
  function shortDate(date) { return pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
  function formatInt(value) { return integerFormatter.format(Math.round(Number(value) || 0)); }
  function money(value) { return '¥' + formatInt(value); }
  function percent(value) { return Number(value).toFixed(1) + '%'; }
  function branchName(id) { return id === 'all' ? '全部门店' : branches.find(function (item) { return item.id === id; }).name; }
  function periodName(period) { return period === 'today' ? '今日' : '近 ' + period + ' 天'; }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#icon-' + name + '"></use></svg>'; }
  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function compactNumber(value) {
    const number = Number(value) || 0;
    if (Math.abs(number) >= 10000) return (number / 10000).toFixed(Math.abs(number) % 10000 === 0 ? 0 : 1) + '万';
    if (Math.abs(number) >= 1000) return (number / 1000).toFixed(Math.abs(number) % 1000 === 0 ? 0 : 1) + '千';
    return formatInt(number);
  }
  function compactMoney(value) { return '¥' + compactNumber(value); }

  function allocate(total, weights) {
    if (!weights.length) return [];
    const weightSum = weights.reduce(function (sum, value) { return sum + Math.max(0, value); }, 0) || 1;
    const raw = weights.map(function (value) { return Math.max(0, value) * total / weightSum; });
    const result = raw.map(function (value) { return Math.floor(value); });
    let remainder = Math.round(total) - result.reduce(function (sum, value) { return sum + value; }, 0);
    const order = raw.map(function (value, index) { return { index: index, fraction: value - Math.floor(value) }; })
      .sort(function (a, b) { return b.fraction - a.fraction; });
    let cursor = 0;
    while (remainder > 0) {
      result[order[cursor % order.length].index] += 1;
      remainder -= 1;
      cursor += 1;
    }
    return result;
  }

  function buildDailyData() {
    const output = {};
    branches.forEach(function (branch, branchIndex) {
      const rows = [];
      for (let index = 0; index < 60; index += 1) {
        const date = addDays(TODAY, index - 59);
        const key = dateKey(date);
        if (index === 59) {
          rows.push({ key: key, date: date, branch: branch.id, revenue: branch.revenue, orders: branch.orders, traffic: branch.traffic, repurchase: branch.repurchase });
          continue;
        }
        const seed = (branchIndex + 1) * 10000 + index * 37;
        const weekend = date.getDay() === 0 || date.getDay() === 6;
        const trend = 0.91 + index * 0.0014;
        const factor = (0.82 + random(seed) * 0.27 + (weekend ? 0.11 : 0)) * trend;
        const revenue = Math.max(1000, Math.round(branch.revenue * factor / 10) * 10);
        const baseAov = branch.revenue / branch.orders;
        const orders = Math.max(1, Math.round(revenue / (baseAov * (0.96 + random(seed + 1) * 0.09))));
        const traffic = Math.round(orders * (13.2 + random(seed + 2) * 5.4));
        const repurchase = Math.max(25, Math.min(60, branch.repurchase + (random(seed + 3) - 0.5) * 5));
        rows.push({ key: key, date: date, branch: branch.id, revenue: revenue, orders: orders, traffic: traffic, repurchase: repurchase });
      }
      output[branch.id] = rows;
    });
    return output;
  }

  const daily = buildDailyData();

  function aggregateRows(rows) {
    const revenue = rows.reduce(function (sum, row) { return sum + row.revenue; }, 0);
    const orders = rows.reduce(function (sum, row) { return sum + row.orders; }, 0);
    const traffic = rows.reduce(function (sum, row) { return sum + row.traffic; }, 0);
    const repurchase = orders ? rows.reduce(function (sum, row) { return sum + row.repurchase * row.orders; }, 0) / orders : 0;
    return { revenue: revenue, orders: orders, traffic: traffic, aov: orders ? Math.round(revenue / orders) : 0, repurchase: repurchase };
  }

  function getRows(period, branch, previous) {
    const count = period === 'today' ? 1 : Number(period);
    const end = 60 - (previous ? count : 0);
    const start = end - count;
    if (branch !== 'all') return daily[branch].slice(start, end);
    const rows = [];
    for (let index = start; index < end; index += 1) {
      const parts = branches.map(function (item) { return daily[item.id][index]; });
      const summary = aggregateRows(parts);
      rows.push(Object.assign({ key: parts[0].key, date: parts[0].date, branch: 'all' }, summary));
    }
    return rows;
  }

  function getComparison(current, previous) {
    const exactToday = state.period === 'today' && state.branch === 'all';
    const branchIndex = state.branch === 'all' ? 4 : branches.findIndex(function (item) { return item.id === state.branch; }) + 1;
    const seed = branchIndex * 100 + Number(state.period === 'today' ? 1 : state.period);
    function change(now, before) { return before ? (now - before) / before * 100 : 0; }
    return {
      revenueYoy: exactToday ? 12.8 : 7.2 + random(seed + 1) * 9,
      revenueQoq: change(current.revenue, previous.revenue),
      aovYoy: exactToday ? 4.2 : 1.5 + random(seed + 2) * 4.8,
      aovQoq: change(current.aov, previous.aov),
      ordersYoy: exactToday ? 8.7 : 5.1 + random(seed + 3) * 7.2,
      ordersQoq: change(current.orders, previous.orders),
      repurchaseYoy: exactToday ? 3.6 : 1.2 + random(seed + 4) * 3.3,
      repurchaseQoq: current.repurchase - previous.repurchase
    };
  }

  function badge(label, value, points) {
    const type = Math.abs(value) < 0.05 ? 'neutral' : value > 0 ? 'up' : 'down';
    const arrow = type === 'neutral' ? '' : value > 0 ? '↑' : '↓';
    const display = (value > 0 ? '+' : '') + value.toFixed(1) + (points ? '个点' : '%');
    return '<span class="badge ' + type + '" title="' + label + ' ' + display + '"><span class="badge-label">' + label + '</span>' + arrow + display + '</span>';
  }

  function animateValue(element, target, formatter) {
    const start = Number(element.dataset.value || 0);
    element.dataset.value = String(target);
    if (element._animation) cancelAnimationFrame(element._animation);
    if (reducedMotion || Math.abs(target - start) < 0.001) {
      element.innerHTML = formatter(target);
      return;
    }
    const started = performance.now();
    const duration = 280;
    function frame(now) {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.innerHTML = formatter(start + (target - start) * eased);
      if (progress < 1) element._animation = requestAnimationFrame(frame);
    }
    element._animation = requestAnimationFrame(frame);
  }

  function sparkline(values, color) {
    const data = values.length > 1 ? values : [values[0], values[0], values[0]];
    const min = Math.min.apply(null, data);
    const max = Math.max.apply(null, data);
    const range = max - min || 1;
    const points = data.map(function (value, index) {
      const x = data.length === 1 ? 37 : index * 74 / (data.length - 1);
      const y = 26 - (value - min) / range * 20;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<svg viewBox="0 0 74 30" aria-hidden="true"><polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline></svg>';
  }

  function getHourly(summary, branch, dayOffset) {
    const branchIndex = branch === 'all' ? -1 : branches.findIndex(function (item) { return item.id === branch; });
    const weights = hourlyWeights.map(function (weight, index) {
      if (branch === 'all') return weight;
      return weight * (0.91 + random((branchIndex + 2) * 300 + index * 11 + (dayOffset || 0)) * 0.18);
    });
    const orderWeights = weights.map(function (weight, index) { return weight * (0.94 + random(index + 71 + branchIndex * 19) * 0.12); });
    const trafficWeights = weights.map(function (weight, index) { return weight * (0.9 + random(index + 171 + branchIndex * 29) * 0.2); });
    return {
      labels: hourlyLabels.slice(),
      fullLabels: hourlyLabels.map(function (label, index) { return label + '–' + (index === hourlyLabels.length - 1 ? '22:00' : hourlyLabels[index + 1]); }),
      revenue: allocate(summary.revenue, weights),
      orders: allocate(summary.orders, orderWeights),
      traffic: allocate(summary.traffic, trafficWeights)
    };
  }

  function getTrend(rows, previousRows) {
    const isToday = state.period === 'today';
    const labels = isToday ? hourlyLabels.slice() : rows.map(function (row) { return shortDate(row.date); });
    const fullLabels = isToday ? hourlyLabels.map(function (label, index) { return label + '–' + (index === hourlyLabels.length - 1 ? '22:00' : hourlyLabels[index + 1]); }) : rows.map(function (row) { return fullDate(row.date); });
    const keys = rows.map(function (row) { return row.key; });
    const revenue = labels.map(function () { return 0; });
    const orderCounts = labels.map(function () { return 0; });
    const previousRevenue = labels.map(function () { return 0; });
    const memberBuckets = labels.map(function () { return []; });
    function group(orders, previous) {
      orders.forEach(function (order) {
        const index = isToday ? new Date(order.timestamp).getHours() - 8 : keys.indexOf(order.dayKey);
        if (index < 0 || index >= labels.length) return;
        if (!previous) memberBuckets[index].push(order);
        if (state.category !== 'all' && order.category !== state.category) return;
        if (previous) previousRevenue[index] += order.amount;
        else {
          revenue[index] += order.amount;
          orderCounts[index] += 1;
        }
      });
    }
    group(state.currentOrders, false);
    group(state.previousOrders, true);
    const traffic = isToday ? getHourly(aggregateRows(rows), state.branch, 0).traffic : rows.map(function (row) { return row.traffic; });
    return {
      labels: labels, fullLabels: fullLabels, revenue: revenue, orders: orderCounts,
      traffic: traffic, previousRevenue: previousRevenue,
      repurchase: memberBuckets.map(function (bucket) { return calculateRepurchase(bucket); })
    };
  }

  function buildCategories() {
    return categoryDefinitions.map(function (category) {
      const sales = state.currentOrders.reduce(function (sum, order) {
        return order.category === category.name ? sum + order.amount : sum;
      }, 0);
      return { name: category.name, sales: sales, share: state.summary.revenue ? sales / state.summary.revenue * 100 : 0, color: category.color };
    });
  }

  function getDayparts(trend) {
    const definitions = [
      { name: '早间', time: '08–11', start: 0, end: 3 },
      { name: '午峰', time: '11–14', start: 3, end: 6 },
      { name: '午后', time: '14–17', start: 6, end: 9 },
      { name: '晚峰', time: '17–22', start: 9, end: 14 }
    ];
    const total = trend.revenue.reduce(function (sum, value) { return sum + value; }, 0) || 1;
    return definitions.map(function (part) {
      const sales = trend.revenue.slice(part.start, part.end).reduce(function (sum, value) { return sum + value; }, 0);
      return Object.assign({}, part, { sales: sales, share: sales / total * 100 });
    });
  }

  function renderContext() {
    byId('contextText').textContent = branchName(state.branch) + ' · ' + periodName(state.period);
    const signalTrend = getTrend(state.rows, getRows(state.period, state.branch, true));
    if (state.period === 'today') {
      const parts = getDayparts(signalTrend);
      const peak = parts.reduce(function (best, part) { return part.sales > best.sales ? part : best; }, parts[0]);
      byId('headingSignalDetail').textContent = peak.name + '贡献 ' + percent(peak.share);
    } else {
      const peak = signalTrend.revenue.indexOf(Math.max.apply(null, signalTrend.revenue));
      byId('headingSignalDetail').textContent = monthDay(state.rows[peak].date) + '营收最高';
    }
    byId('toolbarNote').textContent = state.period === 'today' ? '数据截至今日 22:00' : monthDay(state.rows[0].date) + '—' + monthDay(state.rows[state.rows.length - 1].date);
    byId('activeCategoryTop').textContent = state.category === 'all' ? '' : '类目：' + state.category;
    byId('clearCategoryTop').hidden = state.category === 'all';
    byId('clearCategoryButton').hidden = state.category === 'all';
    byId('categoryFilter').value = state.category;
    byId('categoryNote').textContent = state.category === 'all' ? '全部类目 · 按营业额占比' : state.category + ' · ' + money(state.categories.find(function (item) { return item.name === state.category; }).sales);
  }

  function renderKpis(comparison) {
    const summary = state.summary;
    animateValue(byId('revenueValue'), summary.revenue, function (value) { return money(value); });
    byId('aovValue').dataset.value = String(summary.aov);
    byId('aovValue').innerHTML = money(summary.aov);
    byId('ordersValue').dataset.value = String(summary.orders);
    byId('ordersValue').innerHTML = formatInt(summary.orders) + ' <small>单</small>';
    byId('repurchaseValue').dataset.value = String(summary.repurchase);
    byId('repurchaseValue').innerHTML = Number(summary.repurchase).toFixed(1) + '<small>%</small>';
    byId('revenueBadges').innerHTML = badge('同比', comparison.revenueYoy, false) + badge('环比', comparison.revenueQoq, false);
    byId('aovBadges').innerHTML = badge('同比', comparison.aovYoy, false) + badge('环比', comparison.aovQoq, false);
    byId('ordersBadges').innerHTML = badge('同比', comparison.ordersYoy, false) + badge('环比', comparison.ordersQoq, false);
    byId('repurchaseBadges').innerHTML = badge('同比', comparison.repurchaseYoy, true) + badge('环比', comparison.repurchaseQoq, true);
    const trend = getTrend(state.rows, getRows(state.period, state.branch, true));
    byId('revenueSpark').innerHTML = sparkline(trend.revenue, colors.orange);
    const peakIndex = trend.revenue.indexOf(Math.max.apply(null, trend.revenue));
    byId('revenuePeak').textContent = '峰值 ' + trend.labels[peakIndex] + ' · ' + money(trend.revenue[peakIndex]);
  }

  function ensureCharts() {
    if (!window.echarts) {
      byId('trendChart').innerHTML = '<div class="chart-fallback">图表组件未能加载，请刷新页面重试。</div>';
      byId('categoryChart').innerHTML = '<div class="chart-fallback">图表组件未能加载，请刷新页面重试。</div>';
      return false;
    }
    if (!state.trendChart) state.trendChart = window.echarts.init(byId('trendChart'), null, { renderer: 'canvas' });
    if (!state.categoryChart) state.categoryChart = window.echarts.init(byId('categoryChart'), null, { renderer: 'canvas' });
    return true;
  }

  function renderDayparts(trend) {
    const rail = byId('daypartRail');
    rail.hidden = state.period !== 'today';
    if (state.period !== 'today') return;
    const parts = getDayparts(trend);
    const peak = Math.max.apply(null, parts.map(function (part) { return part.sales; }));
    rail.innerHTML = parts.map(function (part) {
      return '<div class="daypart-item' + (part.sales === peak ? ' peak' : '') + '"><div class="daypart-label"><strong>' + part.name + '</strong><span>' + part.time + ' 时</span></div><div class="daypart-value"><strong>' + money(part.sales) + '</strong><span>' + percent(part.share) + '</span></div></div>';
    }).join('');
  }

  function renderTrend() {
    if (!ensureCharts()) return;
    const trend = getTrend(state.rows, getRows(state.period, state.branch, true));
    const mobile = window.innerWidth < 640;
    const categoryPrefix = state.category === 'all' ? '' : state.category;
    renderDayparts(trend);
    const compactSubtitle = window.innerWidth < 640;
    byId('trendSubtitle').textContent = compactSubtitle
      ? (state.period === 'today' ? '按小时汇总' : '按自然日汇总') + (categoryPrefix ? ' · ' + categoryPrefix : '')
      : (state.period === 'today' ? '按小时汇总' : '按自然日汇总') + ' · ' + (categoryPrefix || '营业额') + '与进店客流';
    const legendData = state.compare ? ['营业额', '进店客流', '上期营业额'] : ['营业额', '进店客流'];
    const series = [
      {
        name: '营业额', type: state.trendType, smooth: state.trendType === 'line' ? 0.38 : 0, showSymbol: false, data: trend.revenue,
        lineStyle: { width: 3, color: colors.orange }, itemStyle: { color: colors.orange, borderRadius: state.trendType === 'bar' ? [4, 4, 0, 0] : 0 },
        barWidth: state.trendType === 'bar' ? '52%' : undefined,
        areaStyle: state.trendType === 'line' ? { color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(234,88,12,.20)' }, { offset: 1, color: 'rgba(234,88,12,.015)' }]) } : undefined,
        markArea: state.period === 'today' ? {
          silent: true,
          label: { show: true, position: 'insideTop', fontSize: 10, color: '#8A5A12' },
          data: [
            [{ name: '午峰', xAxis: '11:00', itemStyle: { color: 'rgba(216,162,74,.055)' } }, { xAxis: '13:00' }],
            [{ name: '晚峰', xAxis: '17:00', itemStyle: { color: 'rgba(234,88,12,.045)' }, label: { color: '#C2410C' } }, { xAxis: '21:00' }]
          ]
        } : undefined,
        emphasis: { focus: 'series', scale: 1.5 }, z: 3
      },
      {
        name: '进店客流', type: 'line', yAxisIndex: 1, smooth: 0.42, showSymbol: false, data: trend.traffic,
        lineStyle: { width: 2.2, color: colors.teal }, itemStyle: { color: colors.teal },
        emphasis: { focus: 'series' }, z: 2
      }
    ];
    if (state.compare) {
      series.push({ name: '上期营业额', type: 'line', smooth: 0.35, showSymbol: false, data: trend.previousRevenue, lineStyle: { width: 1.6, color: colors.previous, type: 'dashed' }, itemStyle: { color: colors.previous }, z: 1 });
    }
    state.trendChart.setOption({
      animation: !reducedMotion, animationDuration: 280, animationEasing: 'cubicOut',
      color: [colors.orange, colors.teal, colors.previous],
      tooltip: {
        trigger: 'axis', confine: true, backgroundColor: 'rgba(255,255,255,.98)', borderColor: '#E7DFD7',
        textStyle: { color: '#332E29', fontSize: 12, fontFamily: 'RetailSans, Noto Sans SC, PingFang SC, sans-serif' },
        axisPointer: { type: 'line', lineStyle: { color: '#CFC4BA', type: 'dashed' } },
        formatter: function (params) {
          const index = params[0].dataIndex;
          let html = '<div style="font-weight:700;margin-bottom:7px">' + trend.fullLabels[index] + '</div>';
          params.forEach(function (item) {
            const value = item.seriesName === '进店客流' ? formatInt(item.value) + ' 人次' : money(item.value);
            html += '<div style="display:flex;justify-content:space-between;gap:24px;margin:4px 0"><span>' + item.marker + item.seriesName + '</span><strong>' + value + '</strong></div>';
          });
          return html;
        }
      },
      legend: { data: legendData, top: 4, right: 0, itemWidth: 15, itemHeight: 3, icon: 'roundRect', textStyle: { color: colors.text, fontSize: 11 } },
      grid: { left: mobile ? 40 : 50, right: mobile ? 38 : 42, top: mobile ? 64 : 68, bottom: 46, containLabel: false },
      xAxis: {
        type: 'category', boundaryGap: false, data: trend.labels,
        axisLine: { lineStyle: { color: '#DED7D0' } }, axisTick: { show: false },
        axisLabel: { color: colors.faint, fontSize: 10, interval: state.period === '30' ? (mobile ? 6 : 4) : (mobile && state.period === 'today' ? 2 : 0), margin: 12 }
      },
      yAxis: [
        {
          type: 'value', scale: true, splitNumber: 4, name: '营业额（¥）', nameLocation: 'end', nameGap: 18,
          nameTextStyle: { align: 'left', color: '#9A3412', fontSize: 11, fontFamily: 'RetailSans, Noto Sans SC, PingFang SC, sans-serif' },
          axisLabel: { color: '#9A3412', fontSize: 10, formatter: function (value) { return compactMoney(value); } },
          axisLine: { show: true, lineStyle: { color: '#E7B9A1' } },
          splitLine: { lineStyle: { color: colors.grid, type: 'dashed' } }
        },
        {
          type: 'value', scale: true, splitNumber: 4, name: '客流（人次）', nameLocation: 'end', nameGap: 18,
          nameTextStyle: { align: 'right', color: '#0B7285', fontSize: 11, fontFamily: 'RetailSans, Noto Sans SC, PingFang SC, sans-serif' },
          axisLabel: { color: '#0B7285', fontSize: 10, formatter: function (value) { return compactNumber(value); } },
          axisLine: { show: true, lineStyle: { color: '#A8D3DD' } },
          splitLine: { show: false }
        }
      ],
      series: series
    }, true);
    state.trendChart.off('click');
    state.trendChart.on('click', function (params) {
      const index = params.dataIndex;
      byId('trendNote').textContent = trend.fullLabels[index] + ' · 营业额 ' + money(trend.revenue[index]) + ' · 客流 ' + formatInt(trend.traffic[index]) + ' 人次';
    });
    const peak = trend.revenue.indexOf(Math.max.apply(null, trend.revenue));
    const total = trend.revenue.reduce(function (sum, value) { return sum + value; }, 0) || 1;
    byId('trendNote').textContent = (state.period === 'today' ? '营收高峰 ' : '峰值日 ') + trend.labels[peak] + ' · ' + money(trend.revenue[peak]) + '，占当前趋势 ' + percent(trend.revenue[peak] / total * 100);
  }

  function renderCategory() {
    if (!ensureCharts()) return;
    const data = state.categories.map(function (category) {
      return { name: category.name, value: category.sales, itemStyle: { color: category.color }, selected: state.category === category.name };
    });
    const selected = state.categories.find(function (item) { return item.name === state.category; });
    let option;
    if (state.chartType === 'ring') {
      option = {
        animation: false,
        tooltip: { trigger: 'item', confine: true, backgroundColor: 'rgba(255,255,255,.98)', borderColor: '#E7DFD7', textStyle: { color: '#332E29', fontSize: 12 }, formatter: function (params) { const item = state.categories[params.dataIndex]; return '<strong>' + params.name + '</strong><br>营业额：' + money(params.value) + '<br>占比：' + percent(item.share); } },
        title: [
          { text: selected ? selected.name : '总营业额', left: 'center', top: '31%', textStyle: { fontSize: 11, fontWeight: 500, color: colors.text, fontFamily: 'RetailSans, Noto Sans SC, PingFang SC, sans-serif' } },
          { text: money(selected ? selected.sales : state.summary.revenue), left: 'center', top: '42%', textStyle: { fontSize: 19, fontWeight: 750, color: '#302A25', fontFamily: 'RetailSans, Noto Sans SC, PingFang SC, sans-serif' } }
        ],
        legend: { bottom: 0, left: 'center', itemWidth: 7, itemHeight: 7, itemGap: 8, icon: 'circle', textStyle: { color: colors.text, fontSize: 10 }, formatter: function (name) { const item = state.categories.find(function (category) { return category.name === name; }); return name + ' ' + percent(item.share); } },
        series: [{ type: 'pie', radius: ['45%', '66%'], center: ['50%', '43%'], avoidLabelOverlap: true, selectedMode: 'single', selectedOffset: 4, label: { show: false }, labelLine: { show: false }, itemStyle: { borderColor: '#FFFFFF', borderWidth: 3, borderRadius: 4 }, emphasis: { scale: true, scaleSize: 4 }, data: data }]
      };
    } else {
      option = {
        animation: false,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, confine: true, formatter: function (params) { const item = state.categories[params[0].dataIndex]; return '<strong>' + item.name + '</strong><br>营业额：' + money(item.sales) + '<br>占比：' + percent(item.share); } },
        grid: { left: 72, right: 52, top: 12, bottom: 24 },
        xAxis: { type: 'value', axisLabel: { color: colors.faint, fontSize: 10, formatter: function (value) { return compactMoney(value); } }, splitLine: { lineStyle: { color: colors.grid, type: 'dashed' } } },
        yAxis: { type: 'category', inverse: true, data: state.categories.map(function (item) { return item.name; }), axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: colors.text, fontSize: 11 } },
        series: [{ type: 'bar', barWidth: 15, data: data, label: { show: true, position: 'right', color: colors.text, fontSize: 10, formatter: function (params) { return compactMoney(params.value); } }, itemStyle: { borderRadius: [0, 5, 5, 0] }, emphasis: { focus: 'self' } }]
      };
    }
    state.categoryChart.setOption(option, true);
    state.categoryChart.off('click');
    state.categoryChart.on('click', function (params) {
      if (params.name) setCategory(params.name);
    });
  }

  function getProductRanking() {
    const current = {};
    const previous = {};
    state.currentOrders.forEach(function (order) {
      if (!current[order.productName]) current[order.productName] = { sales: 0, units: 0 };
      current[order.productName].sales += order.amount;
      current[order.productName].units += order.quantity;
    });
    state.previousOrders.forEach(function (order) {
      previous[order.productName] = (previous[order.productName] || 0) + order.amount;
    });
    return products.filter(function (product) {
      return current[product.name] && (state.category === 'all' || product.category === state.category);
    }).map(function (product) {
      const sales = current[product.name].sales;
      const previousSales = previous[product.name] || 0;
      const growth = previousSales ? (sales - previousSales) / previousSales * 100 : 0;
      return Object.assign({}, product, { sales: sales, units: current[product.name].units, currentGrowth: growth });
    }).sort(function (a, b) { return b.sales - a.sales; }).slice(0, 5);
  }

  function renderProducts() {
    const ranking = getProductRanking();
    const max = ranking.length ? ranking[0].sales : 1;
    byId('rankingSubtitle').textContent = (state.category === 'all' ? '全部类目' : state.category) + ' · 按销售额排序 · 点击商品查看关联订单';
    byId('topProducts').innerHTML = ranking.map(function (product, index) {
      const scale = Math.max(0.05, product.sales / max).toFixed(3);
      const down = product.currentGrowth < 0 ? ' down' : '';
      return '<button class="product-item" type="button" data-product="' + escapeHtml(product.name) + '" aria-label="查看' + escapeHtml(product.name) + '的关联订单">' +
        '<span class="product-rank">' + (index + 1) + '</span>' +
        '<span class="product-main"><span class="product-name-line"><span class="product-name">' + product.name + '</span><span class="product-category">' + product.category + '</span></span><span class="product-bar-track"><span class="product-bar" style="--bar-scale:' + scale + '"></span></span></span>' +
        '<span class="product-metric"><span class="product-sales">' + money(product.sales) + '</span><span class="product-meta"><span>' + formatInt(product.units) + ' 件</span><span class="product-growth' + down + '">' + (product.currentGrowth >= 0 ? '+' : '') + product.currentGrowth.toFixed(1) + '%</span></span></span></button>';
    }).join('');
    return ranking;
  }

  window.sales33=()=>branches.map(b=>({b,d:aggregateRows(getRows(state.period,b.id,false)).revenue-aggregateRows(getRows(state.period,b.id,true)).revenue}));function renderStoreComparison() {
    const summaries = branches.map(function (branch) {
      const summary = aggregateRows(getRows(state.period, branch.id, false));
      return { branch: branch, summary: summary };
    });
    const max = Math.max.apply(null, summaries.map(function (item) { return item.summary.revenue; })) || 1;
    byId('storeComparison').innerHTML = summaries.map(function (item) {
      const selected = state.branch === item.branch.id;
      const scale = (item.summary.revenue / max).toFixed(3);
      return '<button class="store-item' + (selected ? ' selected' : '') + '" type="button" data-store="' + item.branch.id + '" aria-pressed="' + String(selected) + '">' +
        '<span class="store-item-top"><strong>' + item.branch.name + '</strong><span>' + money(item.summary.revenue) + '</span></span>' +
        '<span class="store-item-metrics"><span>客单价 ' + money(item.summary.aov) + '</span><span>' + formatInt(item.summary.orders) + ' 单</span></span>' +
        '<span class="store-bar-track"><span class="store-bar" style="--store-scale:' + scale + '"></span></span></button>';
    }).join('');
    byId('allStoresButton').setAttribute('aria-pressed', String(state.branch === 'all'));
  }

  function renderInsights(ranking, trend) {
    const peak = trend.revenue.indexOf(Math.max.apply(null, trend.revenue));
    const peakShare = trend.revenue[peak] / (trend.revenue.reduce(function (sum, value) { return sum + value; }, 0) || 1) * 100;
    const topCategory = state.categories.slice().sort(function (a, b) { return b.sales - a.sales; })[0];
    const topProduct = ranking[0];
    const insights = [
      {
        icon: 'trend', title: state.period === 'today' ? '高峰时段需要重点保障' : '峰值经营日值得复盘',
        text: (state.period === 'today' ? trend.labels[peak] + ' 营收达到 ' : monthDay(state.rows[peak].date) + ' 营收达到 ') + money(trend.revenue[peak]) + '，贡献 ' + percent(peakShare) + '；建议提前安排收银与补货人手。'
      },
      {
        icon: 'bag', title: topCategory.name + '领跑商品结构',
        text: topCategory.name + '贡献营业额 ' + money(topCategory.sales) + '，占比 ' + percent(topCategory.share) + '；' + (topProduct ? topProduct.name + '是当前热销首位。' : '可继续观察商品动销。')
      },
      {
        icon: 'members', title: '会员经营仍有提升空间',
        text: '当前会员复购率 ' + percent(state.summary.repurchase) + '；可对首购会员进行 7 日内回访，并针对高频类目推送组合优惠。'
      }
    ];
    byId('insightsList').innerHTML = insights.map(function (item) {
      return '<div class="insight-item"><span class="insight-index">' + icon(item.icon) + '</span><div><h3>' + item.title + '</h3><p>' + item.text + '</p></div></div>';
    }).join('');
  }

  const productWeightTotal = products.reduce(function (sum, product) { return sum + product.baseSales; }, 0);

  function chooseProduct(seed) {
    const target = random(seed) * productWeightTotal;
    let cumulative = 0;
    for (let index = 0; index < products.length; index += 1) {
      cumulative += products[index].baseSales;
      if (target <= cumulative) return products[index];
    }
    return products[products.length - 1];
  }

  function generateDayOrders(branch, row) {
    const branchIndex = branches.findIndex(function (item) { return item.id === branch.id; });
    const seedBase = (branchIndex + 1) * 100000000 + Number(row.key) * 100;
    const chosen = [];
    const weights = [];
    for (let index = 0; index < row.orders; index += 1) {
      const seed = seedBase + index * 17;
      const product = chooseProduct(seed + 1);
      const quantity = 1 + Math.floor(random(seed + 2) * 3);
      chosen.push({ product: product, quantity: quantity, seed: seed });
      weights.push(0.45 + random(seed + 3) * 1.25 + product.baseSales / 100000);
    }
    const amounts = allocate(row.revenue, weights);
    return chosen.map(function (item, index) {
      const seed = item.seed;
      const minuteOfDay = 8 * 60 + Math.floor(random(seed + 4) * 14 * 60);
      const hour = Math.floor(minuteOfDay / 60);
      const minute = minuteOfDay % 60;
      const time = pad(hour) + ':' + pad(minute);
      const statusRandom = random(seed + 5);
      const status = statusRandom < 0.025 ? '已退款' : statusRandom < 0.055 ? '待核销' : '已完成';
      const paymentRandom = random(seed + 6);
      const payment = paymentRandom < 0.52 ? '微信支付' : paymentRandom < 0.81 ? '支付宝' : paymentRandom < 0.94 ? '银联卡' : '现金';
      const timestamp = new Date(row.date.getFullYear(), row.date.getMonth(), row.date.getDate(), hour, minute, 0).getTime();
      return {
        id: row.key + branch.code + String(index + 1).padStart(4, '0'),
        dayKey: row.key,
        timestamp: timestamp,
        dateTime: fullDate(row.date) + ' ' + time,
        shortTime: monthDay(row.date) + ' ' + time,
        branch: branch.name,
        product: item.product.name + (item.quantity > 1 ? ' ×' + item.quantity : ''),
        productName: item.product.name,
        quantity: item.quantity,
        category: item.product.category,
        payment: payment,
        amount: amounts[index],
        member: '非会员',
        memberId: null,
        status: status
      };
    });
  }

  function calculateRepurchase(orders) {
    const counts = {};
    orders.forEach(function (order) {
      if (order.memberId) counts[order.memberId] = (counts[order.memberId] || 0) + 1;
    });
    const members = Object.keys(counts);
    if (!members.length) return 0;
    const repeats = members.filter(function (memberId) { return counts[memberId] >= 2; }).length;
    return repeats / members.length * 100;
  }

  function assignMembership(orders, targetRate, seed) {
    if (!orders.length) return orders;
    const memberOrderTotal = Math.max(2, Math.round(orders.length * 0.65));
    const maxMembers = Math.max(1, Math.floor(memberOrderTotal / (1 + targetRate / 100)));
    let best = null;
    for (let memberCount = maxMembers; memberCount >= 1; memberCount -= 1) {
      const repeatCount = Math.max(1, Math.min(memberCount, Math.round(memberCount * targetRate / 100)));
      if (memberCount + repeatCount > memberOrderTotal) continue;
      const actual = repeatCount / memberCount * 100;
      const difference = Math.abs(actual - targetRate);
      if (!best || difference < best.difference) best = { memberCount: memberCount, repeatCount: repeatCount, difference: difference };
      if (Number(actual.toFixed(1)) === Number(targetRate.toFixed(1))) {
        best = { memberCount: memberCount, repeatCount: repeatCount, difference: difference };
        break;
      }
    }
    if (!best) best = { memberCount: 1, repeatCount: 1 };
    const memberIds = Array.from({ length: best.memberCount }, function (_, index) { return '本地会员' + String(index + 1).padStart(4, '0'); });
    const slots = [];
    memberIds.forEach(function (memberId, index) {
      slots.push(memberId);
      if (index < best.repeatCount) slots.push(memberId);
    });
    let extras = memberOrderTotal - slots.length;
    let cursor = 0;
    while (extras > 0) {
      slots.push(memberIds[cursor % best.repeatCount]);
      cursor += 1;
      extras -= 1;
    }
    while (slots.length < orders.length) slots.push(null);
    for (let index = slots.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random(seed + index * 31) * (index + 1));
      const value = slots[index];
      slots[index] = slots[swapIndex];
      slots[swapIndex] = value;
    }
    orders.forEach(function (order, index) {
      order.memberId = slots[index] || null;
      order.member = order.memberId ? '会员' : '非会员';
    });
    return orders;
  }

  function summarizeOrders(orders, rows) {
    const revenue = orders.reduce(function (sum, order) { return sum + order.amount; }, 0);
    return {
      revenue: revenue,
      orders: orders.length,
      traffic: aggregateRows(rows).traffic,
      aov: orders.length ? Math.round(revenue / orders.length) : 0,
      repurchase: calculateRepurchase(orders)
    };
  }

  function buildOrders(rows, branch) {
    const keys = new Set(rows.map(function (row) { return row.key; }));
    const selectedBranches = branch === 'all' ? branches : branches.filter(function (item) { return item.id === branch; });
    let orders = [];
    selectedBranches.forEach(function (item) {
      daily[item.id].forEach(function (row) {
        if (keys.has(row.key)) orders = orders.concat(generateDayOrders(item, row));
      });
    });
    const isSpecifiedToday = branch === 'all' && rows.length === 1 && rows[0].key === dateKey(TODAY);
    const targetRate = isSpecifiedToday ? 42.6 : aggregateRows(rows).repurchase;
    const seed = Number(state.period === 'today' ? 1 : state.period) * 1000 + (branch === 'all' ? 4 : branches.findIndex(function (item) { return item.id === branch; }) + 1) * 100 + rows.length;
    return assignMembership(orders, targetRate, seed);
  }

  function statusClass(status) {
    if (status === '已完成') return 'status-complete';
    if (status === '待核销') return 'status-pending';
    return 'status-refund';
  }

  function pageRange(current, total) {
    const values = new Set([1, total, current - 1, current, current + 1]);
    const pages = Array.from(values).filter(function (value) { return value >= 1 && value <= total; }).sort(function (a, b) { return a - b; });
    const result = [];
    pages.forEach(function (page, index) {
      if (index && page - pages[index - 1] > 1) result.push('…');
      result.push(page);
    });
    return result;
  }

  function renderOrders() {
    const query = byId('orderSearch').value.trim().toLowerCase();
    const status = byId('statusFilter').value;
    const payment = byId('paymentFilter').value;
    const filtered = state.currentOrders.filter(function (order) {
      const matchesCategory = state.category === 'all' || order.category === state.category;
      const matchesStatus = status === 'all' || order.status === status;
      const matchesPayment = payment === 'all' || order.payment === payment;
      const haystack = (order.id + ' ' + order.product + ' ' + order.branch + ' ' + order.payment + ' ' + order.member).toLowerCase();
      return matchesCategory && matchesStatus && matchesPayment && (!query || haystack.indexOf(query) !== -1);
    });
    filtered.sort(function (a, b) {
      const first = state.sortKey === 'amount' ? a.amount : a.timestamp;
      const second = state.sortKey === 'amount' ? b.amount : b.timestamp;
      return state.sortDirection === 'asc' ? first - second : second - first;
    });
    state.filteredOrders = filtered;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), totalPages);
    const start = (state.page - 1) * PAGE_SIZE;
    const pageOrders = filtered.slice(start, start + PAGE_SIZE);
    byId('orderSummary').textContent = periodName(state.period) + ' · ' + branchName(state.branch) + ' · 共 ' + formatInt(filtered.length) + ' 笔匹配订单';
    const refunded = filtered.filter(function (order) { return order.status === '已退款'; });
    const refundAmount = refunded.reduce(function (sum, order) { return sum + order.amount; }, 0);
    byId('refundSummary').textContent = refunded.length ? '当前明细退款 ' + formatInt(refunded.length) + ' 笔 · ' + money(refundAmount) + '（成交口径不冲减营业额）' : '当前明细无退款订单 · 营业额按成交总额统计';
    const conditions = [];
    if (state.category !== 'all') conditions.push(state.category);
    if (status !== 'all') conditions.push(status);
    if (payment !== 'all') conditions.push(payment);
    if (query) conditions.push('搜索“' + byId('orderSearch').value.trim() + '”');
    byId('filterResult').textContent = conditions.length ? '已应用：' + conditions.join(' · ') + '；金额按成交口径展示，退款不冲减。' : '按' + (state.sortKey === 'amount' ? '订单金额' : '成交时间') + (state.sortDirection === 'desc' ? '倒序' : '正序') + '展示，每页 8 笔；点击商品榜单可快速下钻。';

    byId('orderTableBody').innerHTML = pageOrders.map(function (order) {
      return '<tr><td title="' + order.dateTime + '">' + order.shortTime + '</td><td class="order-id">' + order.id + '</td><td>' + order.branch + '</td><td class="product-cell" title="' + order.product + '">' + order.product + '</td><td>' + order.category + '</td><td>' + order.payment + '</td><td class="amount-cell">' + money(order.amount) + '</td><td>' + order.member + '</td><td><span class="status-pill ' + statusClass(order.status) + '">' + order.status + '</span></td></tr>';
    }).join('');
    byId('orderCards').innerHTML = pageOrders.map(function (order) {
      return '<article class="order-card"><div class="order-card-top"><span class="order-card-time">' + order.shortTime + '</span><span class="status-pill ' + statusClass(order.status) + '">' + order.status + '</span></div><h3>' + order.product + '</h3><p class="order-card-store">' + order.branch + ' · ' + order.category + '</p><div class="order-card-bottom"><strong class="order-card-amount">' + money(order.amount) + '</strong><span class="order-card-meta">' + order.payment + ' · ' + order.member + '<br>订单号 ' + order.id + '</span></div></article>';
    }).join('');

    const empty = filtered.length === 0;
    byId('orderEmpty').hidden = !empty;
    byId('tableWrap').hidden = empty;
    byId('orderCards').hidden = empty;
    byId('pagination').hidden = empty;
    byId('tableViewToggle').disabled = empty;
    byId('pageSummary').textContent = empty ? '共 0 笔' : '第 ' + formatInt(start + 1) + '–' + formatInt(Math.min(start + PAGE_SIZE, filtered.length)) + ' 笔，共 ' + formatInt(filtered.length) + ' 笔';
    byId('prevPage').disabled = state.page <= 1;
    byId('nextPage').disabled = state.page >= totalPages;
    byId('pageNumbers').innerHTML = pageRange(state.page, totalPages).map(function (page) {
      if (page === '…') return '<span class="page-ellipsis">…</span>';
      return '<button class="page-number' + (page === state.page ? ' selected' : '') + '" type="button" data-page="' + page + '" aria-label="第 ' + page + ' 页" aria-current="' + (page === state.page ? 'page' : 'false') + '">' + page + '</button>';
    }).join('');
    document.querySelectorAll('.sort-button').forEach(function (button) {
      const active = button.dataset.sort === state.sortKey;
      button.querySelector('span').textContent = active ? (state.sortDirection === 'desc' ? '↓' : '↑') : '↕';
    });
  }

  function updateAll() {
    state.rows = getRows(state.period, state.branch, false);
    const previousRows = getRows(state.period, state.branch, true);
    state.currentOrders = buildOrders(state.rows, state.branch);
    state.previousOrders = buildOrders(previousRows, state.branch);
    state.summary = summarizeOrders(state.currentOrders, state.rows);
    const previous = summarizeOrders(state.previousOrders, previousRows);
    state.categories = buildCategories();
    const comparison = getComparison(state.summary, previous);
    renderContext();
    renderKpis(comparison);
    renderTrend();
    renderCategory();
    const ranking = renderProducts();
    renderStoreComparison();
    renderInsights(ranking, getTrend(state.rows, previousRows));
    renderOrders();
  }

  function setCategory(category) {
    state.category = state.category === category ? 'all' : category;
    state.page = 1;
    updateAll();
    if (state.category !== 'all') showToast('已联动筛选「' + state.category + '」，再次点击该类目可取消。');
  }

  function showToast(message, warning) {
    clearTimeout(state.toastTimer);
    byId('toastText').textContent = message;
    byId('toast').classList.toggle('warning', Boolean(warning));
    byId('toast').hidden = false;
    state.toastTimer = setTimeout(function () { byId('toast').hidden = true; }, 3200);
  }

  function resetFilters() {
    state.category = 'all';
    state.page = 1;
    state.sortKey = 'time';
    state.sortDirection = 'desc';
    byId('orderSearch').value = '';
    byId('statusFilter').value = 'all';
    byId('paymentFilter').value = 'all';
    updateAll();
    showToast('已清除类目、搜索、状态与支付方式筛选。');
  }

  function exportOrders() {
    if (!state.filteredOrders.length) {
      showToast('当前没有可导出的订单，请先调整筛选条件。', true);
      return;
    }
    const headers = ['成交时间', '订单号', '门店', '商品摘要', '商品类目', '支付方式', '订单金额（人民币）', '会员类型', '订单状态'];
    const rows = state.filteredOrders.map(function (order) {
      return [order.dateTime, order.id, order.branch, order.product, order.category, order.payment, order.amount, order.member, order.status];
    });
    function csvCell(value) {
      const text = String(value);
      return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }
    const content = [headers].concat(rows).map(function (row) { return row.map(csvCell).join(','); }).join('\r\n');
    const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const suffix = state.category === 'all' ? '' : '_' + state.category;
    link.href = url;
    link.download = '橙集零售_订单明细_' + periodName(state.period).replace(/ /g, '') + '_' + branchName(state.branch) + suffix + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('已导出 ' + formatInt(state.filteredOrders.length) + ' 笔订单，文件内容与当前筛选一致。');
  }

  function openMetrics() {
    state.lastFocused = document.activeElement;
    byId('metricsModal').hidden = false;
    document.body.style.overflow = 'hidden';
    byId('closeMetrics').focus();
  }

  function closeMetrics() {
    byId('metricsModal').hidden = true;
    document.body.style.overflow = '';
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') state.lastFocused.focus();
  }

  function trapModalFocus(event) {
    if (byId('metricsModal').hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMetrics();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(byId('metricsModal').querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])')).filter(function (element) { return !element.disabled; });
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function bindEvents() {
    document.querySelectorAll('[data-period]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.period = button.dataset.period;
        state.page = 1;
        document.querySelectorAll('[data-period]').forEach(function (item) {
          const selected = item === button;
          item.classList.toggle('selected', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        updateAll();
      });
    });
    byId('storeSelect').addEventListener('change', function (event) { state.branch = event.target.value; state.page = 1; updateAll(); });
    byId('storeComparison').addEventListener('click', function (event) {
      const button = event.target.closest('[data-store]');
      if (!button) return;
      state.branch = button.dataset.store;
      byId('storeSelect').value = state.branch;
      state.page = 1;
      updateAll();
      showToast('已切换至' + branchName(state.branch) + '，全部板块已同步更新。');
    });
    byId('allStoresButton').addEventListener('click', function () {
      state.branch = 'all';
      byId('storeSelect').value = 'all';
      state.page = 1;
      updateAll();
    });
    document.querySelectorAll('[data-trend-type]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.trendType = button.dataset.trendType;
        document.querySelectorAll('[data-trend-type]').forEach(function (item) {
          const selected = item === button;
          item.classList.toggle('selected', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        renderTrend();
      });
    });
    document.querySelectorAll('[data-chart-type]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.chartType = button.dataset.chartType;
        document.querySelectorAll('[data-chart-type]').forEach(function (item) {
          const selected = item === button;
          item.classList.toggle('selected', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        renderCategory();
      });
    });
    byId('compareButton').addEventListener('click', function () {
      state.compare = !state.compare;
      byId('compareButton').setAttribute('aria-pressed', String(state.compare));
      renderTrend();
    });
    byId('clearCategoryButton').addEventListener('click', function () { state.category = 'all'; state.page = 1; updateAll(); });
    byId('clearCategoryTop').addEventListener('click', function () { state.category = 'all'; state.page = 1; updateAll(); });
    byId('categoryFilter').addEventListener('change', function (event) {
      state.category = event.target.value;
      state.page = 1;
      updateAll();
    });
    byId('topProducts').addEventListener('click', function (event) {
      const button = event.target.closest('[data-product]');
      if (!button) return;
      byId('orderSearch').value = button.dataset.product;
      state.page = 1;
      renderOrders();
      byId('orders').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      showToast('已筛选包含「' + button.dataset.product + '」的订单。');
    });
    ['orderSearch', 'statusFilter', 'paymentFilter'].forEach(function (id) {
      byId(id).addEventListener(id === 'orderSearch' ? 'input' : 'change', function () { state.page = 1; renderOrders(); });
    });
    byId('resetFiltersButton').addEventListener('click', resetFilters);
    byId('emptyResetButton').addEventListener('click', resetFilters);
    byId('tableViewToggle').addEventListener('click', function () {
      const showTable = byId('orders').classList.toggle('show-mobile-table');
      byId('tableViewToggle').setAttribute('aria-pressed', String(showTable));
      byId('tableViewToggle').textContent = showTable ? '返回订单卡' : '切换宽表';
      if (showTable) byId('tableWrap').focus({ preventScroll: true });
      else byId('tableViewToggle').focus();
    });
    byId('prevPage').addEventListener('click', function () { state.page -= 1; renderOrders(); });
    byId('nextPage').addEventListener('click', function () { state.page += 1; renderOrders(); });
    byId('pageNumbers').addEventListener('click', function (event) {
      const button = event.target.closest('[data-page]');
      if (!button) return;
      state.page = Number(button.dataset.page);
      renderOrders();
    });
    document.querySelectorAll('.sort-button').forEach(function (button) {
      button.addEventListener('click', function () {
        if (state.sortKey === button.dataset.sort) state.sortDirection = state.sortDirection === 'desc' ? 'asc' : 'desc';
        else { state.sortKey = button.dataset.sort; state.sortDirection = 'desc'; }
        state.page = 1;
        renderOrders();
      });
    });
    byId('exportButton').addEventListener('click', exportOrders);
    byId('refreshButton').addEventListener('click', function () {
      const button = byId('refreshButton');
      button.disabled = true;
      button.classList.add('refreshing');
      requestAnimationFrame(function () {
        updateAll();
        button.disabled = false;
        button.classList.remove('refreshing');
        byId('updateTime').textContent = '数据更新 · 刚刚完成汇总';
        showToast('已按当前时间与分店条件重新汇总全部板块。');
      });
    });
    document.querySelectorAll('[data-open-metrics]').forEach(function (button) { button.addEventListener('click', openMetrics); });
    byId('closeMetrics').addEventListener('click', closeMetrics);
    byId('confirmMetrics').addEventListener('click', closeMetrics);
    byId('metricsModal').addEventListener('click', function (event) { if (event.target === byId('metricsModal')) closeMetrics(); });
    document.addEventListener('keydown', trapModalFocus);
    document.querySelectorAll('.topnav a').forEach(function (link) {
      link.addEventListener('click', function () {
        document.querySelectorAll('.topnav a').forEach(function (item) { item.classList.toggle('active', item === link); });
      });
    });
    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (state.trendChart) state.trendChart.resize();
        if (state.categoryChart) state.categoryChart.resize();
        renderTrend();
        renderCategory();
      }, 120);
    });
  }

  function initialize() {
    categoryDefinitions.forEach(function (category) {
      const option = document.createElement('option');
      option.value = category.name;
      option.textContent = category.name;
      byId('categoryFilter').appendChild(option);
    });
    byId('currentDate').textContent = fullDate(TODAY);
    bindEvents();
    updateAll();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        renderTrend();
        renderCategory();
      });
    }
  }

  initialize();
})();
