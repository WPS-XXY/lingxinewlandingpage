/* 让人才与业务一起成长 · 2026 年度招聘成果复盘 · 交互脚本
   人物、企业与全部数字均为虚构演示数据；所有统计来自同一份 REPORT，
   首屏指标、构成图、周期图、渠道表、项目卡片、复盘弹窗与打印附录均由此计算。 */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     本地演示数据（虚构）
     ============================================================ */
  var REPORT = {
    meta: { name: '林悦', role: '招聘负责人，澄川科技', period: '2026 年 1 月至 12 月', date: '2026 年 12 月 22 日', source: '招聘系统与入职记录' },

    /* 入职人数：按季度 / 按岗位类别，两者合计一致 */
    hires: {
      byQuarter: [
        { label: '第一季度', count: 44 }, { label: '第二季度', count: 46 },
        { label: '第三季度', count: 47 }, { label: '第四季度', count: 49, key: true }
      ],
      byCategory: [
        { label: '研发', count: 78, key: true }, { label: '销售', count: 38 }, { label: '运营', count: 26 },
        { label: '产品', count: 24 }, { label: '职能', count: 20 }
      ],
      lastYearTotal: 160
    },

    /* 关键岗位 */
    keyRoles: { total: 36, filled: 33, cycleBefore: 68, cycleAfter: 54, lastYearRate: 81 },

    /* 平均招聘周期（天）：上年 / 本年 */
    cycle: {
      byQuarter: { lastYear: [58, 54, 50, 47], thisYear: [45, 41, 36, 31] },
      byCategory: {
        labels: ['研发', '销售', '运营', '产品', '职能'],
        lastYear: [62, 58, 55, 52, 48],
        thisYear: [41, 36, 33, 40, 30],
        keys: [true, false, false, false, false]
      },
      lastYearAvg: 52
    },

    probation: { passed: 175 },

    /* 渠道：入职人数、单人成本（万元）、试用期通过人数 */
    channels: [
      { label: '校园招聘', hires: 74, cost: 0.5, passed: 72, key: 'a' },
      { label: '内部推荐', hires: 52, cost: 0.4, passed: 49, key: 'b' },
      { label: '招聘网站', hires: 48, cost: 0.6, passed: 45, key: 'c' },
      { label: '猎头', hires: 12, cost: 4.8, passed: 9, key: 'd' }
    ],
    cost: { lastYearPerHire: 0.96, referralShareLastYear: 18, agencyShareLastYear: 15 },

    campus: { schools: 12, talks: 18, resumes: 4200, interviews: 620, offers: 96, hires: 74, acceptLastYear: 70, hiredLastYear: 52 },

    experience: {
      roundsBefore: 5, roundsAfter: 3, keyRoundsAfter: 4, feedbackHours: 48, feedbackRate: 86,
      acceptBefore: 72, acceptAfter: 85, scoreBefore: 4.1, scoreAfter: 4.6, nps: 41, interviewers: 60
    },

    issues: [
      { title: '关键岗位周期仍然偏长', text: '关键岗位平均 54 天，比整体的 38 天多 16 天；3 个新业务方向岗位截至 12 月仍未关闭。', tag: '对应计划：第一季度，人才地图常态化' },
      { title: '校招 offer 接受率 77%', text: '96 份 offer 流失 22 人，访谈显示主要原因是薪资竞争力与工作地点。', tag: '对应计划：第一至第二季度，校招品牌与接受率' },
      { title: '面试反馈时效未达标', text: '48 小时内反馈完成率 86%，距 95% 的目标仍有差距；落选候选人的反馈尚未全部覆盖。', tag: '对应计划：第二至第三季度，面试官体系' }
    ],

    plan: [
      { q: '第一季度', title: '关键岗位人才地图常态化', text: '把人才地图与岗位画像从专项变成常态，每半年更新一次，未关闭岗位先确认需求再启动。', goals: ['关键岗位平均周期 ≤45 天', '36 份岗位画像每半年更新', '3 个未关闭岗位与业务重新确认需求'] },
      { q: '第一至第二季度', title: '校招品牌与 offer 接受率', text: '从宣讲内容到入职伙伴全链路提升接受率，重点解决薪资与地点带来的流失。', goals: ['校招 offer 接受率 ≥85%', '入职伙伴覆盖 100%', '目标院校从 12 所扩展到 15 所'] },
      { q: '第二至第三季度', title: '面试官体系', text: '培训覆盖全员，反馈时效纳入面试官考核，补齐落选候选人反馈。', goals: ['面试官培训覆盖率 100%', '48 小时内反馈完成率 ≥95%', '落选候选人反馈覆盖 100%'] },
      { q: '第三至第四季度', title: '渠道结构与成本', text: '在保证关键岗位供给的前提下继续优化渠道配比，控制单人成本。', goals: ['单人招聘成本 ≤0.70 万元', '内推入职占比 ≥30%', '猎头配额按岗位类型年度复核'] }
    ],

    projects: [
      {
        id: 'p1', num: '壹', tag: '关键岗位 · 攻坚', period: '2026 年 Q1–Q4',
        title: '关键岗位攻坚',
        desc: '36 个关键岗位需求，用岗位画像、人才地图和周度复盘，把达成率从 81% 提到 92%，周期从 68 天缩到 54 天。',
        metrics: [ { label: '关键岗位达成率', value: '92', unit: '%' }, { label: '关键岗位平均周期', value: '54', unit: '天' } ],
        baseline: '上年关键岗位达成率 81%，平均周期 68 天，猎头占关键岗位入职的 15%',
        role: '主导岗位画像工作坊、人才地图与周度复盘机制',
        evidence: { type: 'progress', title: '关键岗位到岗进度' },
        bg: [
          '业务扩张带来 36 个关键岗位需求，集中在算法、销售总监与供应链方向，上年同类岗位的达成率只有 81%。',
          '关键岗位长期依赖猎头推荐，岗位要求停留在业务负责人的口头描述，候选人到岗后与预期偏差较大。'
        ],
        act: [
          '与业务负责人开 9 场岗位画像工作坊，产出 36 份岗位画像，明确必答题项与可培养项。',
          '建立目标公司人才地图，按方向梳理 1,200 名候选人，用高管推荐与定向触达替代被动等待简历。',
          '组建 24 人高管面试官池，关键岗位固定 4 轮面试，全部安排在 7 天内完成。',
          '周度复盘未关闭岗位：每周五更新进展卡，超过 30 天未到岗的岗位由我与业务负责人一对一跟进。'
        ],
        res: [
          '36 个关键岗位到岗 33 个，达成率 92%，高于上年的 81%。',
          '关键岗位平均招聘周期从 68 天缩短到 54 天；猎头渠道入职占比从 15% 降到 6%。'
        ],
        lessons: [
          '岗位画像比单纯加人手更有效：画像清晰的岗位，首轮面试通过率明显更高。',
          '周度复盘的价值在于提前暴露卡点，而不是汇报进度。',
          '3 个未达成岗位均来自新业务方向，需求本身仍在变化，已建议业务方先明确岗位职责再启动招聘。'
        ]
      },
      {
        id: 'p2', num: '贰', tag: '校园招聘', period: '2026 年 3 月至 11 月',
        title: '校园招聘',
        desc: '12 所目标院校、18 场宣讲会，74 名应届生入职，占全年入职的 40%，offer 接受率从 70% 提升到 77%。',
        metrics: [ { label: '校招入职', value: '74', unit: '人' }, { label: '宣讲会场次', value: '18', unit: '场' } ],
        baseline: '上年校招入职 52 人，offer 接受率 70%，不足计划的三分之二',
        role: '负责院校选择、宣讲内容策划与校招流程设计',
        evidence: { type: 'funnel', title: '校招转化漏斗' },
        bg: [
          '一线业务岗位与研发初级岗位需要稳定的应届生供给，上年校招入职 52 人，不足计划的三分之二。',
          '宣讲会场次分散、内容以公司介绍为主，学生投递后长时间没有反馈，offer 接受率只有 70%。'
        ],
        act: [
          '按 12 所目标院校的专业分布重新安排场次，宣讲内容改为业务案例加学长学姐分享，全年共 18 场。',
          '简历投递后 48 小时内完成初筛，面试安排压缩在两周内完成。',
          '为拿到 offer 的学生分配入职伙伴，提前三个月建立联系，寒暑假安排实习提前熟悉团队。'
        ],
        res: [
          '收到简历 4,200 份，面试 620 人，发出 offer 96 份，入职 74 人，占全年入职的 40%。',
          '校招 offer 接受率从 70% 提升到 77%；校招入职者试用期通过率 97%（74 人中 72 人通过）。'
        ],
        lessons: [
          '内容比场次重要：有业务案例和真实分享的场次，投递转化明显高于通用宣讲。',
          '接受率的瓶颈在发出 offer 之后，入职伙伴的提前介入是低成本且有效的手段。',
          '77% 的接受率仍有空间，主要流失原因是薪资竞争力与工作地点，需要与薪酬团队共同解决。'
        ]
      },
      {
        id: 'p3', num: '叁', tag: '招聘渠道 · 优化', period: '2026 年 Q2–Q4',
        title: '招聘渠道优化',
        desc: '重新分配渠道预算：内推占比从 18% 升到 28%，猎头占比从 15% 降到 6%，单人招聘成本从 0.96 万元降到 0.78 万元。',
        metrics: [ { label: '内推入职占比', value: '28', unit: '%' }, { label: '单人招聘成本', value: '0.78', unit: '万元' } ],
        baseline: '上年内推占比 18%，猎头占比 15%，单人招聘成本 0.96 万元',
        role: '负责渠道数据分析、内推机制改版与预算分配',
        evidence: { type: 'stack', title: '渠道入职构成', fromChannels: true },
        bg: [
          '上年猎头渠道贡献了 15% 的入职，却占用近六成渠道预算；内推荐功后奖励到账慢，员工参与度低。',
          '各渠道的入职、成本与试用期通过率分散在不同表格里，无法按周期比较，预算调整只能凭感觉。'
        ],
        act: [
          '搭建渠道数据表，按月记录各渠道的简历、面试、入职、成本与试用期通过率。',
          '内推机制改版：推荐成功后 7 天内发放首笔奖励，候选人入职满三个月再发第二笔，并在内网公示推荐榜。',
          '按岗位类型重新分配预算：关键岗位保留猎头配额，一线与初级岗位向内推和招聘网站倾斜。'
        ],
        res: [
          '内推入职 52 人，占比 28%（上年 18%）；猎头入职 12 人，占比 6%（上年 15%）。',
          '全年单人招聘成本 0.78 万元，较上年的 0.96 万元下降 19%。',
          '各渠道试用期通过率保持稳定：内推渠道 94%，校招渠道 97%。'
        ],
        lessons: [
          '渠道优化先要把数据放在一起，否则预算调整只能凭感觉。',
          '内推的关键是奖励时效与可见性，不是奖金金额。',
          '猎头不是越少越好，关键岗位仍需要保留配额，按岗位类型分配比一刀切更合理。'
        ]
      },
      {
        id: 'p4', num: '肆', tag: '候选人体验', period: '2026 年 Q2–Q4',
        title: '候选人体验提升',
        desc: '面试从 5 轮压到 3 轮、反馈 48 小时内给出、面试官先培训再上岗；候选人评分从 4.1 升到 4.6，offer 接受率 85%。',
        metrics: [ { label: '候选人评分', value: '4.6', unit: '/ 5' }, { label: 'offer 接受率', value: '85', unit: '%' } ],
        baseline: '流程平均 5 轮、反馈常超过一周，候选人评分 4.1，offer 接受率 72%',
        role: '负责流程改造、面试官培训与候选人调研',
        evidence: { type: 'facts', title: '措施前后', fromExperience: true },
        bg: [
          '候选人调研中，「流程太长」与「反馈慢」是两大抱怨：平均 5 轮面试，反馈常超过一周。',
          '面试官评价标准不一，同一位候选人在不同轮次得到相反结论，影响 offer 决策的效率与体验。'
        ],
        act: [
          '非关键岗位流程统一为 3 轮，关键岗位 4 轮，取消重复的业务交叉面。',
          '承诺 48 小时内反馈，面试官在系统内当天填写结构化评价，超时自动提醒。',
          '培训 60 名面试官，统一评分维度与追问方式，新面试官须旁听两场后才能独立面试。',
          '每月向落选与入职候选人发送 5 题问卷，结果纳入季度复盘。'
        ],
        res: [
          '候选人评分从 4.1 提升到 4.6（满分 5 分），净推荐值 +41。',
          '整体 offer 接受率从 72% 提升到 85%；反馈 48 小时内完成率 86%。',
          '平均招聘周期从上年的 52 天缩短到 38 天，流程精简是主要贡献之一。'
        ],
        lessons: [
          '流程精简需要配套面试官培训，否则轮次减少会带来判断质量下降的担忧。',
          '结构化评价既让反馈变快，也让复盘有据可依。',
          '48 小时反馈完成率 86% 还未达标，需要把提醒机制接入面试官的日程。'
        ]
      }
    ]
  };

  /* ---------- 派生统计 ---------- */
  function sum(arr, pick) { return arr.reduce(function (s, x) { return s + (pick ? pick(x) : x); }, 0); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function round(n) { return Math.round(n); }

  var totalHires = sum(REPORT.hires.byQuarter, function (q) { return q.count; });
  var keyRate = round(REPORT.keyRoles.filled / REPORT.keyRoles.total * 100);
  var weightedCycle = 0;
  REPORT.hires.byQuarter.forEach(function (q, i) { weightedCycle += q.count * REPORT.cycle.byQuarter.thisYear[i]; });
  var avgCycle = round(weightedCycle / totalHires);
  var probationRate = round(REPORT.probation.passed / totalHires * 100);
  var costPerHire = sum(REPORT.channels, function (c) { return c.hires * c.cost; }) / totalHires;
  var channelByKey = {};
  REPORT.channels.forEach(function (c) { channelByKey[c.key] = c; });

  var KPIS = [
    { value: totalHires, unit: '人', label: '年度入职人数', note: '上年 ' + REPORT.hires.lastYearTotal + ' 人；按各季度入职记录汇总' },
    { value: keyRate, unit: '%', label: '关键岗位达成率', note: REPORT.keyRoles.total + ' 个关键岗位需求到岗 ' + REPORT.keyRoles.filled + ' 个；上年 ' + REPORT.keyRoles.lastYearRate + '%' },
    { value: avgCycle, unit: '天', label: '平均招聘周期', note: '按季度入职人数加权；上年 ' + REPORT.cycle.lastYearAvg + ' 天' },
    { value: probationRate, unit: '%', label: '试用期通过率', note: totalHires + ' 名入职者中 ' + REPORT.probation.passed + ' 人通过试用期' }
  ];

  var SEG_CLASS = { a: 'seg-a', b: 'seg-b', c: 'seg-c', d: 'seg-d' };

  /* ---------- 小工具 ---------- */
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function svgArrow() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '14'); svg.setAttribute('height', '14'); svg.setAttribute('viewBox', '0 0 14 14');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M3 7h8M7.5 3.5 11 7l-3.5 3.5');
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.5');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);
    return svg;
  }
  function replayChart(chart) {
    chart.classList.remove('in');
    void chart.offsetWidth;
    requestAnimationFrame(function () { chart.classList.add('in'); });
  }

  /* ============================================================
     首屏指标带（数字进入视口后滚动到目标值）
     ============================================================ */
  var kpiValueNodes = [];
  function countUp(node, target) {
    if (reducedMotion) { node.textContent = fmt(target); return; }
    var start = null, duration = 900;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function renderKpis() {
    var host = document.getElementById('kpiCells');
    if (!host) return;
    KPIS.forEach(function (k) {
      var cell = el('div', 'kpi');
      var value = el('span', 'kpi-value', '0');
      value.appendChild(el('small', null, k.unit));
      cell.appendChild(value);
      cell.appendChild(el('span', 'kpi-label', k.label));
      cell.appendChild(el('span', 'kpi-note', k.note));
      host.appendChild(cell);
      kpiValueNodes.push({ node: value, target: k.value, done: false });
    });
    var band = document.querySelector('.kpi-band');
    function run() { kpiValueNodes.forEach(function (k) { if (!k.done) { k.done = true; countUp(k.node, k.target); } }); }
    function check() { if (band.getBoundingClientRect().top < window.innerHeight) { run(); window.removeEventListener('scroll', check); } }
    if (!('IntersectionObserver' in window)) { run(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(); io.disconnect(); window.removeEventListener('scroll', check); } });
    }, { threshold: 0 });
    io.observe(band);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('beforeprint', function () { kpiValueNodes.forEach(function (k) { k.node.firstChild.nodeValue = fmt(k.target); }); });
  }

  /* ============================================================
     入职构成图（可切换：按季度 / 按岗位类别）
     ============================================================ */
  var hiresMode = 'quarter';
  function renderHires() {
    var host = document.getElementById('hiresBars');
    if (!host) return;
    host.innerHTML = '';
    var data = hiresMode === 'quarter' ? REPORT.hires.byQuarter : REPORT.hires.byCategory;
    var max = Math.max.apply(null, data.map(function (d) { return d.count; }));
    data.forEach(function (d) {
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'bar-label', d.label));
      var track = el('div', 'bar-track');
      var fill = el('div', 'bar-fill' + (d.key ? ' is-key' : ''));
      fill.style.setProperty('--w', (d.count / max * 100) + '%');
      track.appendChild(fill);
      row.appendChild(track);
      var value = el('span', 'bar-value', fmt(d.count));
      value.appendChild(el('small', null, '人'));
      row.appendChild(value);
      host.appendChild(row);
    });
    var note = document.getElementById('hiresNote');
    if (note) {
      note.textContent = hiresMode === 'quarter'
        ? '口径：按入职日期所在季度统计，四个季度合计 ' + totalHires + ' 人，与首屏「年度入职人数」一致；第四季度为全年最高。'
        : '口径：按入职岗位类别统计，五类合计 ' + totalHires + ' 人；研发类 ' + REPORT.hires.byCategory[0].count + ' 人，占 ' + round(REPORT.hires.byCategory[0].count / totalHires * 100) + '%。';
    }
  }

  /* ============================================================
     平均招聘周期对比图（可切换：按季度 / 按岗位类别）
     ============================================================ */
  var cycleMode = 'quarter';
  function renderCycle() {
    var host = document.getElementById('cycleSteps');
    if (!host) return;
    host.innerHTML = '';
    var labels, last, now, keys;
    if (cycleMode === 'quarter') {
      labels = REPORT.hires.byQuarter.map(function (q) { return q.label; });
      last = REPORT.cycle.byQuarter.lastYear; now = REPORT.cycle.byQuarter.thisYear; keys = [false, false, false, true];
    } else {
      labels = REPORT.cycle.byCategory.labels;
      last = REPORT.cycle.byCategory.lastYear; now = REPORT.cycle.byCategory.thisYear; keys = REPORT.cycle.byCategory.keys;
    }
    var max = Math.max.apply(null, last.concat(now));
    host.style.gridTemplateColumns = 'repeat(' + labels.length + ', 1fr)';
    labels.forEach(function (label, i) {
      var step = el('div', 'gstep');
      var track = el('div', 'gtrack');
      [['gbar-last', last[i], '上年'], ['gbar-now' + (keys[i] ? ' is-key' : ''), now[i], '本年']].forEach(function (b) {
        var col = el('div', 'gcol');
        var val = el('span', 'gval', String(b[1]));
        val.appendChild(el('small', null, '天'));
        col.appendChild(val);
        var bar = el('div', 'gbar ' + b[0]);
        bar.style.height = (b[1] / max * 100) + '%';
        col.appendChild(bar);
        track.appendChild(col);
      });
      step.appendChild(track);
      step.appendChild(el('span', 'gstep-name', label));
      step.appendChild(el('span', 'gstep-desc', '较上年缩短 ' + (last[i] - now[i]) + ' 天'));
      host.appendChild(step);
    });
    var legend = document.getElementById('cycleLegend');
    if (legend) {
      legend.innerHTML = '';
      [['sw-last', '上年'], ['sw-now', '本年']].forEach(function (l) {
        var item = el('span');
        item.appendChild(el('i', 'sw ' + l[0]));
        item.appendChild(document.createTextNode(l[1]));
        legend.appendChild(item);
      });
    }
    var note = document.getElementById('cycleNote');
    if (note) {
      note.textContent = cycleMode === 'quarter'
        ? '口径：从需求确认到候选人入职的自然日；本年按各季度入职人数加权后为 ' + avgCycle + ' 天，与首屏指标一致，上年为 ' + REPORT.cycle.lastYearAvg + ' 天。'
        : '口径：按入职岗位类别统计；五类按入职人数加权后同样约为 ' + avgCycle + ' 天，研发类周期最长、降幅也最大。';
    }
  }

  /* ============================================================
     渠道对比表
     ============================================================ */
  function renderChannels() {
    var host = document.getElementById('channelRows');
    if (!host) return;
    REPORT.channels.forEach(function (c) {
      var tr = el('tr');
      [c.label, fmt(c.hires) + ' 人', round(c.hires / totalHires * 100) + '%', c.cost.toFixed(1) + ' 万元', round(c.passed / c.hires * 100) + '%'].forEach(function (v, i) {
        var td = el('td', i === 0 ? '' : null, v);
        td.setAttribute('data-label', ['渠道', '入职人数', '占比', '单人成本', '试用期通过率'][i]);
        tr.appendChild(td);
      });
      host.appendChild(tr);
    });
    var total = el('tr', 'is-total');
    ['合计', fmt(totalHires) + ' 人', '100%', costPerHire.toFixed(2) + ' 万元', probationRate + '%'].forEach(function (v, i) {
      var td = el('td', i === 0 ? '' : null, v);
      td.setAttribute('data-label', ['渠道', '入职人数', '占比', '单人成本', '试用期通过率'][i]);
      total.appendChild(td);
    });
    host.appendChild(total);
  }

  /* ============================================================
     项目卡片与证据条
     ============================================================ */
  function renderEvidence(p) {
    var box = el('div', 'pc-evidence');
    var ev = p.evidence;
    box.appendChild(el('span', 'ev-title', ev.title || '案例证据'));

    if (ev.type === 'progress') {
      var k = REPORT.keyRoles;
      var wrap = el('div', 'ev-progress');
      var top = el('div', 'ev-progress-top');
      top.appendChild(el('span', null, '已到岗 ' + k.filled + ' / ' + k.total + ' 个'));
      top.appendChild(el('strong', null, keyRate + '%'));
      wrap.appendChild(top);
      var track = el('div', 'ev-progress-track');
      var fill = el('div', 'ev-progress-fill');
      fill.style.width = (k.filled / k.total * 100) + '%';
      track.appendChild(fill);
      wrap.appendChild(track);
      var scale = el('div', 'ev-progress-scale');
      scale.appendChild(el('span', null, '0'));
      scale.appendChild(el('span', null, k.total + ' 个关键岗位需求'));
      wrap.appendChild(scale);
      box.appendChild(wrap);
      box.appendChild(el('p', 'ev-caption', '剩余 3 个岗位均为新业务方向，已建议先确认需求再启动招聘'));

    } else if (ev.type === 'funnel') {
      var c = REPORT.campus;
      var rows = [
        ['简历', c.resumes, null], ['面试', c.interviews, c.interviews / c.resumes],
        ['Offer', c.offers, c.offers / c.interviews], ['入职', c.hires, c.hires / c.offers]
      ];
      var widths = [100, 78, 56, 36];
      var funnel = el('div', 'ev-funnel');
      rows.forEach(function (r, i) {
        var row = el('div', 'ev-funnel-row');
        row.appendChild(el('span', 'ev-funnel-label', r[0]));
        var bar = el('div', 'ev-funnel-bar', fmt(r[1]));
        bar.style.width = widths[i] + '%';
        row.appendChild(bar);
        row.appendChild(el('span', 'ev-funnel-rate', r[2] ? '转化 ' + (r[2] * 100).toFixed(1) + '%' : '来自 12 所院校'));
        funnel.appendChild(row);
      });
      box.appendChild(funnel);
      box.appendChild(el('p', 'ev-caption', '条宽仅表示转化顺序，数字为实际人数；校招入职 ' + c.hires + ' 人，占全年 ' + round(c.hires / totalHires * 100) + '%'));

    } else if (ev.type === 'stack') {
      var stack = el('div', 'ev-stack');
      REPORT.channels.forEach(function (c) {
        var seg = el('span', 'ev-seg ' + SEG_CLASS[c.key], fmt(c.hires));
        seg.style.flexGrow = c.hires;
        stack.appendChild(seg);
      });
      box.appendChild(stack);
      box.appendChild(el('p', 'ev-caption', REPORT.channels.map(function (c) { return c.label + ' ' + c.hires + ' 人'; }).join('，') + '，合计 ' + totalHires + ' 人'));

    } else if (ev.type === 'facts') {
      var x = REPORT.experience;
      var facts = el('div', 'ev-facts');
      [
        ['面试轮次 ' + x.roundsBefore + ' → ' + x.roundsAfter + ' 轮', '关键岗位保留 ' + x.keyRoundsAfter + ' 轮'],
        ['反馈时效 ≤' + x.feedbackHours + ' 小时', '完成率 ' + x.feedbackRate + '%，仍有差距'],
        ['offer 接受率 ' + x.acceptBefore + '% → ' + x.acceptAfter + '%', '整体 offer 口径'],
        ['候选人评分 ' + x.scoreBefore + ' → ' + x.scoreAfter, '满分 5 分，净推荐值 +' + x.nps]
      ].forEach(function (f) {
        var d = el('div', 'ev-fact');
        d.appendChild(el('strong', null, f[0]));
        d.appendChild(el('span', null, f[1]));
        facts.appendChild(d);
      });
      box.appendChild(facts);
    }
    return box;
  }

  function renderProjects() {
    var host = document.getElementById('projectGrid');
    if (!host) return;
    REPORT.projects.forEach(function (p, i) {
      var card = el('article', 'project-card' + (i === 0 ? ' is-featured' : ''));
      card.setAttribute('data-project', p.id);
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-expanded', 'false');
      card.setAttribute('aria-label', '展开复盘：' + p.title);

      var main = el('div', 'pc-main');
      var top = el('div', 'pc-top');
      top.appendChild(el('span', 'pc-num', p.num)).setAttribute('aria-hidden', 'true');
      var tags = el('div', 'pc-tags');
      tags.appendChild(el('span', 'pc-tag', p.tag));
      tags.appendChild(el('span', 'pc-period', p.period));
      top.appendChild(tags);
      main.appendChild(top);
      main.appendChild(el('h3', null, p.title));
      main.appendChild(el('p', 'pc-sub', p.desc));
      var dl = el('dl', 'pc-metrics');
      p.metrics.forEach(function (m) {
        var d = el('div');
        d.appendChild(el('dt', null, m.label));
        var dd = el('dd', null, m.value);
        dd.appendChild(el('small', null, m.unit));
        d.appendChild(dd);
        dl.appendChild(d);
      });
      main.appendChild(dl);
      var foot = el('div', 'pc-foot');
      foot.appendChild(el('span', 'pc-hint', '背景 / 措施 / 成果 / 复盘'));
      var cta = el('span', 'pc-cta', '展开复盘');
      cta.appendChild(svgArrow());
      foot.appendChild(cta);
      main.appendChild(foot);
      card.appendChild(main);
      card.appendChild(renderEvidence(p));
      host.appendChild(card);
    });
  }

  /* ============================================================
     当前问题与行动计划
     ============================================================ */
  function renderIssues() {
    var host = document.getElementById('issueList');
    if (!host) return;
    REPORT.issues.forEach(function (it) {
      var li = el('li', 'issue');
      li.appendChild(el('h3', null, it.title));
      li.appendChild(el('p', null, it.text));
      li.appendChild(el('span', 'issue-tag', it.tag));
      host.appendChild(li);
    });
  }
  function renderPlan() {
    var host = document.getElementById('planTrack');
    if (!host) return;
    REPORT.plan.forEach(function (it) {
      var li = el('li', 'plan-item');
      li.appendChild(el('span', 'plan-q', it.q));
      li.appendChild(el('h3', null, it.title));
      li.appendChild(el('p', null, it.text));
      var ul = el('ul', 'plan-goals');
      it.goals.forEach(function (g) { ul.appendChild(el('li', null, g)); });
      li.appendChild(ul);
      host.appendChild(li);
    });
  }

  /* ============================================================
     打印版附录
     ============================================================ */
  function renderAppendix() {
    var host = document.getElementById('printAppendix');
    if (!host) return;
    host.appendChild(el('h2', null, '附录：重点项目复盘详情'));
    REPORT.projects.forEach(function (p) {
      var art = el('article');
      art.appendChild(el('h3', null, p.num + ' · ' + p.title));
      var meta = el('dl', 'pa-meta');
      [['统计周期', p.period], ['基线', p.baseline], ['我的角色', p.role], ['数据来源', REPORT.meta.source]].forEach(function (kv) {
        var d = el('div');
        d.appendChild(el('dt', null, kv[0]));
        d.appendChild(el('dd', null, kv[1]));
        meta.appendChild(d);
      });
      art.appendChild(meta);
      [['业务背景', p.bg], ['采取措施', p.act], ['成果数据', p.res], ['经验复盘', p.lessons]].forEach(function (blk) {
        var section = el('div', 'pa-block');
        section.appendChild(el('h4', null, blk[0]));
        var ul = el('ul');
        blk[1].forEach(function (t) { ul.appendChild(el('li', null, t)); });
        section.appendChild(ul);
        art.appendChild(section);
      });
      var metrics = el('dl', 'pa-metrics');
      p.metrics.forEach(function (m) {
        var d = el('div');
        d.appendChild(el('dt', null, m.label));
        d.appendChild(el('dd', null, m.value + ' ' + m.unit));
        metrics.appendChild(d);
      });
      art.appendChild(metrics);
      host.appendChild(art);
    });
    var h2b = el('h2', null, '附录：当前问题与 2027 年行动计划');
    host.appendChild(h2b);
    var pa = el('article');
    var ul = el('ul');
    ul.className = 'pa-simple';
    REPORT.issues.forEach(function (it) { ul.appendChild(el('li', null, it.title + '：' + it.text)); });
    pa.appendChild(el('h4', null, '当前问题'));
    pa.appendChild(ul);
    var ul2 = el('ul');
    ul2.className = 'pa-simple';
    REPORT.plan.forEach(function (it) { ul2.appendChild(el('li', null, it.q + ' · ' + it.title + '：' + it.goals.join('；'))); });
    pa.appendChild(el('h4', null, '2027 年行动计划'));
    pa.appendChild(ul2);
    host.appendChild(pa);
  }

  /* ============================================================
     复盘弹窗
     ============================================================ */
  var modal = document.getElementById('projectModal');
  var panel = modal.querySelector('.modal-panel');
  var elNum = document.getElementById('modalNum');
  var elTag = document.getElementById('modalTag');
  var elPeriod = document.getElementById('modalPeriod');
  var elTitle = document.getElementById('modalTitle');
  var elDesc = document.getElementById('modalDesc');
  var elMeta = document.getElementById('modalMeta');
  var elBg = document.getElementById('modalBg');
  var elAct = document.getElementById('modalAct');
  var elRes = document.getElementById('modalRes');
  var elLessons = document.getElementById('modalLessons');
  var elMetrics = document.getElementById('modalMetrics');
  var elPos = document.getElementById('modalPos');
  var btnPrev = document.getElementById('modalPrev');
  var btnNext = document.getElementById('modalNext');
  var currentId = null;
  var lastTrigger = null;
  var closeTimer = null;

  function fillList(ul, items) {
    ul.innerHTML = '';
    items.forEach(function (text) { ul.appendChild(el('li', null, text)); });
  }

  function renderModal(id) {
    var p = null;
    REPORT.projects.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    currentId = id;
    elNum.textContent = p.num;
    elTag.textContent = p.tag;
    elPeriod.textContent = p.period;
    elTitle.textContent = p.title;
    elDesc.textContent = p.desc;
    elMeta.innerHTML = '';
    [['统计周期', p.period], ['基线', p.baseline], ['我的角色', p.role], ['数据来源', REPORT.meta.source]].forEach(function (kv) {
      var d = el('div');
      d.appendChild(el('dt', null, kv[0]));
      d.appendChild(el('dd', null, kv[1]));
      elMeta.appendChild(d);
    });
    fillList(elBg, p.bg);
    fillList(elAct, p.act);
    fillList(elRes, p.res);
    fillList(elLessons, p.lessons);
    elMetrics.innerHTML = '';
    p.metrics.forEach(function (m) {
      var d = el('div');
      d.appendChild(el('dt', null, m.label));
      var dd = el('dd', null, m.value);
      dd.appendChild(el('small', null, m.unit));
      d.appendChild(dd);
      elMetrics.appendChild(d);
    });
    var idx = REPORT.projects.indexOf(p);
    elPos.textContent = (idx + 1) + ' / ' + REPORT.projects.length;
    modal.querySelector('.modal-body').scrollTop = 0;
    document.querySelectorAll('.project-card').forEach(function (card) {
      card.setAttribute('aria-expanded', card.getAttribute('data-project') === id ? 'true' : 'false');
    });
  }

  function openModal(id, trigger) {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    lastTrigger = trigger || null;
    renderModal(id);
    modal.hidden = false;
    modal.classList.remove('is-closing');
    document.body.classList.add('modal-open');
    modal.querySelector('.modal-close').focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.add('is-closing');
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      modal.classList.remove('is-closing');
      document.body.classList.remove('modal-open');
      document.querySelectorAll('.project-card').forEach(function (card) { card.setAttribute('aria-expanded', 'false'); });
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }, 180);
  }

  function step(delta) {
    var idx = 0;
    REPORT.projects.forEach(function (p, i) { if (p.id === currentId) idx = i; });
    var next = REPORT.projects[(idx + delta + REPORT.projects.length) % REPORT.projects.length];
    renderModal(next.id);
  }

  document.getElementById('projectGrid').addEventListener('click', function (e) {
    var card = e.target.closest('.project-card');
    if (!card || e.target.closest('a')) return;
    openModal(card.getAttribute('data-project'), card);
  });
  document.getElementById('projectGrid').addEventListener('keydown', function (e) {
    var card = e.target.closest('.project-card');
    if (!card) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      openModal(card.getAttribute('data-project'), card);
    }
  });

  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeModal();
  });
  btnPrev.addEventListener('click', function () { step(-1); });
  btnNext.addEventListener('click', function () { step(1); });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'ArrowLeft') { step(-1); return; }
    if (e.key === 'ArrowRight') { step(1); return; }
    if (e.key === 'Tab') {
      var focusables = panel.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ============================================================
     图表切换：季度 / 岗位类别
     ============================================================ */
  Array.prototype.forEach.call(document.querySelectorAll('.seg-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var chart = btn.getAttribute('data-chart');
      var mode = btn.getAttribute('data-mode');
      Array.prototype.forEach.call(document.querySelectorAll('.seg-btn[data-chart="' + chart + '"]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (chart === 'hires') { hiresMode = mode; renderHires(); replayChart(document.getElementById('chartHires')); }
      else { cycleMode = mode; renderCycle(); replayChart(document.getElementById('chartCycle')); }
    });
  });

  /* ============================================================
     导航：目录、当前章节、阅读进度
     ============================================================ */
  var menuBtn = document.querySelector('.menu-btn');
  var mobileMenu = document.getElementById('mobileMenu');
  if (menuBtn && mobileMenu) {
    mobileMenu.classList.remove('is-open');
    menuBtn.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mobileMenu.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
      var current = null;
      sections.forEach(function (s) { if (visible[s.id]) current = s.id; });
      navLinks.forEach(function (a) {
        if (current && a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  var progress = document.getElementById('scrollProgress');
  var ticking = false;
  function updateProgress() {
    ticking = false;
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateProgress); }
  }, { passive: true });
  updateProgress();

  /* 图表首次进入视口时生长 */
  var charts = Array.prototype.slice.call(document.querySelectorAll('.chart'));
  if ('IntersectionObserver' in window) {
    var chartIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); chartIo.unobserve(entry.target); }
      });
    }, { threshold: 0.3 });
    charts.forEach(function (c) { chartIo.observe(c); });
  } else {
    charts.forEach(function (c) { c.classList.add('in'); });
  }

  /* ---------- 宽表滑动提示 ---------- */
  function updateTableHints() {
    Array.prototype.forEach.call(document.querySelectorAll('.table-wrap'), function (wrap) {
      var hint = wrap.parentElement.querySelector('.table-hint');
      if (!hint) return;
      hint.classList.toggle('is-visible', wrap.scrollWidth > wrap.clientWidth + 1);
    });
  }
  window.addEventListener('resize', updateTableHints);

  /* ---------- 打印 / 返回顶部 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-print]'), function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });
  var backTop = document.getElementById('backToTop');
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 首次渲染 ---------- */
  renderKpis();
  renderHires();
  renderCycle();
  renderChannels();
  renderProjects();
  renderIssues();
  renderPlan();
  renderAppendix();
  updateTableHints();
})();
