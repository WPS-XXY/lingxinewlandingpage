/* 薪酬个税核算平台 · 年终奖计税测算模块（纯前端计算，无服务端依赖） */
(function () {
  'use strict';

  /* ===== 税率表 ===== */
  // 按月换算税率表（年终奖单独计税适用）：上限、税率、速算扣除数
  var MONTHLY = [
    { cap: 3000, rate: 0.03, quick: 0 },
    { cap: 12000, rate: 0.10, quick: 210 },
    { cap: 25000, rate: 0.20, quick: 1410 },
    { cap: 35000, rate: 0.25, quick: 2660 },
    { cap: 55000, rate: 0.30, quick: 4410 },
    { cap: 80000, rate: 0.35, quick: 7160 },
    { cap: Infinity, rate: 0.45, quick: 15160 }
  ];
  // 综合所得年度税率表
  var ANNUAL = [
    { cap: 36000, rate: 0.03, quick: 0 },
    { cap: 144000, rate: 0.10, quick: 2520 },
    { cap: 300000, rate: 0.20, quick: 16920 },
    { cap: 420000, rate: 0.25, quick: 31920 },
    { cap: 660000, rate: 0.30, quick: 52920 },
    { cap: 960000, rate: 0.35, quick: 85920 },
    { cap: Infinity, rate: 0.45, quick: 181920 }
  ];

  function lookup(table, amount) {
    for (var i = 0; i < table.length; i++) {
      if (amount <= table[i].cap) return { level: i, rate: table[i].rate, quick: table[i].quick };
    }
    return table[table.length - 1];
  }

  /* ===== 工具 ===== */
  function $(id) { return document.getElementById(id); }
  function fmtMoney(n) {
    var sign = n < 0 ? '－' : '';
    return sign + '¥' + Math.round(Math.abs(n)).toLocaleString('zh-CN');
  }
  function fmtSignedMoney(n) { return (n >= 0 ? '＋' : '－') + '¥' + Math.round(Math.abs(n)).toLocaleString('zh-CN'); }
  function fmtPct(n, digits) { return (n * 100).toFixed(digits === undefined ? 1 : digits) + '%'; }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  /* ===== 输入绑定 ===== */
  var FIELDS = [
    { num: 'numSalary', rng: 'rngSalary', key: 'salary', min: 3000, max: 150000 },
    { num: 'numSocial', rng: 'rngSocial', key: 'social', min: 0, max: 12000 },
    { num: 'numSpecial', rng: 'rngSpecial', key: 'special', min: 0, max: 10000 },
    { num: 'numBonus', rng: 'rngBonus', key: 'bonus', min: 0, max: 500000 }
  ];
  var DEFAULTS = { salary: 20000, social: 4000, special: 3000, bonus: 60000 };
  var values = { salary: 20000, social: 4000, special: 3000, bonus: 60000 };

  FIELDS.forEach(function (f) {
    var numEl = $(f.num), rngEl = $(f.rng);
    function paint() {
      var p = ((values[f.key] - f.min) / (f.max - f.min)) * 100;
      rngEl.style.setProperty('--fill', clamp(p, 0, 100) + '%');
    }
    numEl.addEventListener('input', function () {
      var v = parseFloat(numEl.value);
      if (isNaN(v)) { return; }
      values[f.key] = clamp(v, f.min, f.max);
      rngEl.value = values[f.key];
      paint();
      recalc();
    });
    numEl.addEventListener('blur', function () {
      numEl.value = values[f.key];
    });
    rngEl.addEventListener('input', function () {
      values[f.key] = parseFloat(rngEl.value);
      numEl.value = values[f.key];
      paint();
      recalc();
    });
    f._paint = paint;
  });

  $('btnReset').addEventListener('click', function () {
    FIELDS.forEach(function (f) {
      values[f.key] = DEFAULTS[f.key];
      $(f.num).value = DEFAULTS[f.key];
      $(f.rng).value = DEFAULTS[f.key];
      f._paint();
    });
    recalc();
  });

  /* ===== 核心测算 ===== */
  function calcAll(v) {
    var annualSalary = v.salary * 12;
    var annualSocial = v.social * 12;
    var annualSpecial = v.special * 12;
    var bonus = v.bonus;
    var income = annualSalary + bonus;

    // 方式一：年终奖单独计税
    var m = lookup(MONTHLY, bonus / 12);
    var bonusTax = Math.max(0, bonus * m.rate - m.quick);
    var salaryTaxable = Math.max(0, annualSalary - annualSocial - annualSpecial - 60000);
    var sa = lookup(ANNUAL, salaryTaxable);
    var salaryTax = Math.max(0, salaryTaxable * sa.rate - sa.quick);
    var aloneTax = bonusTax + salaryTax;
    var aloneHome = income - annualSocial - aloneTax;

    // 方式二：并入综合所得
    var combinedTaxable = Math.max(0, income - annualSocial - annualSpecial - 60000);
    var cb = lookup(ANNUAL, combinedTaxable);
    var combinedTax = Math.max(0, combinedTaxable * cb.rate - cb.quick);
    var combHome = income - annualSocial - combinedTax;

    return {
      income: income, bonus: bonus,
      bonusTax: bonusTax, bonusRateLvl: m,
      salaryTaxable: salaryTaxable, salaryRateLvl: sa, salaryTax: salaryTax,
      aloneTax: aloneTax, aloneHome: aloneHome,
      combinedTaxable: combinedTaxable, combRateLvl: cb,
      combinedTax: combinedTax, combHome: combHome
    };
  }

  /* ===== 渲染 ===== */
  window.tax33=()=>({v:values,r:calcAll(values)});function recalc() {
    var v = values;
    var r = calcAll(v);
    var diff = r.aloneHome - r.combHome; // >0 单独更优
    var aloneBest = diff > 0.5;
    var same = Math.abs(diff) <= 0.5;
    var bestHome = Math.max(r.aloneHome, r.combHome);

    // —— 统计卡 1：全年税前收入
    $('statIncome').textContent = fmtMoney(r.income);
    $('statIncomeFoot').textContent = '月薪 ' + fmtMoney(v.salary) + ' × 12 ＋ 年终奖 ' + fmtMoney(v.bonus);

    // —— 统计卡 2：节税环
    var saving = Math.abs(diff);
    var base = Math.max(r.aloneTax, r.combinedTax);
    var ratio = base > 0 ? clamp(saving / base, 0, 1) : 0;
    var C = 2 * Math.PI * 30; // 188.5
    $('ringFill').style.strokeDashoffset = (C * (1 - ratio)).toFixed(1);
    $('ringText').textContent = fmtPct(ratio);
    $('statSaving').textContent = fmtMoney(saving);
    $('statSavingFoot').textContent = base > 0 ? '占较高税负方案的比例' : '当前暂无应缴税额';

    // —— 统计卡 3：最优到手
    $('statTakeHome').textContent = fmtMoney(bestHome);
    $('statBestTag').textContent = same ? '两种相同' : (aloneBest ? '单独计税' : '合并计税');

    // —— 统计卡 4：税负率对比条
    var aloneRatePct = r.income > 0 ? clamp(r.aloneTax / r.income, 0, 1) : 0;
    var combRatePct = r.income > 0 ? clamp(r.combinedTax / r.income, 0, 1) : 0;
    $('barAlone').style.width = (aloneRatePct * 100).toFixed(1) + '%';
    $('barCombined').style.width = (combRatePct * 100).toFixed(1) + '%';
    $('barAloneVal').textContent = fmtPct(aloneRatePct);
    $('barCombinedVal').textContent = fmtPct(combRatePct);

    // —— 汇总面板
    $('sumIncome').textContent = fmtMoney(r.income);
    $('sumDeduct').textContent = fmtMoney(v.social * 12 + v.special * 12);

    // —— 结果卡：单独计税
    $('aloneTakeHome').textContent = fmtMoney(r.aloneHome);
    $('aloneBonusTax').textContent = fmtMoney(r.bonusTax);
    $('aloneBonusRate').textContent = fmtPct(r.bonusRateLvl.rate, 0) + ' 档（速算扣除 ' + fmtMoney(r.bonusRateLvl.quick) + '）';
    $('aloneSalaryTax').textContent = fmtMoney(r.salaryTax);
    $('aloneTotalTax').textContent = fmtMoney(r.aloneTax);

    // —— 结果卡：合并计税
    $('combTakeHome').textContent = fmtMoney(r.combHome);
    $('combTaxable').textContent = fmtMoney(r.combinedTaxable);
    $('combRate').textContent = fmtPct(r.combRateLvl.rate, 0) + ' 档（速算扣除 ' + fmtMoney(r.combRateLvl.quick) + '）';
    $('combTotalTax').textContent = fmtMoney(r.combinedTax);
    $('combExtra').textContent = same ? '两种方式相同' : (aloneBest ? '多缴 ' + fmtMoney(saving) : '少缴 ' + fmtMoney(saving));

    // —— 徽章与高亮
    $('badgeAlone').hidden = !(aloneBest && !same);
    $('badgeCombined').hidden = !(!aloneBest && !same);
    $('cardAlone').classList.toggle('is-best', aloneBest && !same);
    $('cardCombined').classList.toggle('is-best', !aloneBest && !same);

    // —— 首屏结论
    var bestName = same ? '' : (aloneBest ? '单独计税' : '合并计税');
    $('heroVerdictBadge').textContent = same ? '两种方式税额相同' : bestName + '更划算';
    $('heroVerdictText').innerHTML = same
      ? '按当前收入测算，两种申报方式缴税金额一致'
      : '按当前收入测算，全年可多到手 <strong>' + fmtMoney(saving) + '</strong>';

    // —— 解读条
    var reason;
    if (r.income === 0) {
      reason = '请先填入月薪或年终奖金额，即可开始对比两种计税方式。';
    } else if (same) {
      reason = '按你当前的收入结构，两种申报方式缴税金额相同，任选其一申报即可。';
    } else if (aloneBest) {
      reason = r.salaryRateLvl.rate > r.bonusRateLvl.rate
        ? '以你当前的收入结构，年终奖选择「单独计税」更划算，全年可多到手 ' + fmtMoney(saving) + '。你的工资部分已进入 ' + fmtPct(r.salaryRateLvl.rate, 0) + ' 税率档，而年终奖单独按 ' + fmtPct(r.bonusRateLvl.rate, 0) + ' 档计税，分开算避免了年终奖被推入更高档位。'
        : '以你当前的收入结构，年终奖选择「单独计税」更划算，全年可多到手 ' + fmtMoney(saving) + '。年终奖按月换算后落在较低税率档，整体税负低于并入综合所得。';
    } else {
      reason = r.salaryTaxable <= 0
        ? '以你当前的收入结构，选择「合并计税」更划算，全年可多到手 ' + fmtMoney(saving) + '。你的工资扣除各项减免后应纳税所得额为零，年终奖并入综合所得后基本无需额外缴税。'
        : '以你当前的收入结构，选择「合并计税」更划算，全年可多到手 ' + fmtMoney(saving) + '。并入综合所得后整体适用 ' + fmtPct(r.combRateLvl.rate, 0) + ' 税率档，低于年终奖单独跳档产生的税负。';
    }
    $('verdictText').textContent = reason;

    // —— 推导表、差额焦点条、档位试算表（同一数据源）
    renderChain(r);
    renderDelta(r, diff, aloneBest, same, saving);
    renderBrackets();

    // —— 税率表当前档高亮
    highlight('tbodyMonthly', r.bonus > 0 ? r.bonusRateLvl.level : -1);
    highlight('tbodyAnnual', r.combinedTaxable > 0 ? r.combRateLvl.level : -1);

    // —— 悬浮结果条
    $('dockHeadline').textContent = '最优方案到手 ' + fmtMoney(bestHome);
    $('dockDetail').textContent = same
      ? '两种计税方式税额相同'
      : (aloneBest ? '单独计税 · 比合并计税多拿 ' : '合并计税 · 比单独计税多拿 ') + fmtMoney(saving);
  }



    function highlight(tbodyId, level) {
    var rows = $(tbodyId).getElementsByTagName('tr');
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('active', i === level);
    }
  }

  /* ===== 推导表：从税前到实发 ===== */
  function renderChain(r) {
    var deduct = 60000 + values.social * 12 + values.special * 12;
    $('chainIncomeA').textContent = fmtMoney(r.income);
    $('chainIncomeB').textContent = fmtMoney(r.income);
    $('chainDeductA').textContent = fmtMoney(deduct);
    $('chainDeductB').textContent = fmtMoney(deduct);
    $('chainTaxableA').textContent = fmtMoney(r.salaryTaxable) + '（工资）＋ ' + fmtMoney(r.bonus) + '（年终奖单独）';
    $('chainTaxableB').textContent = fmtMoney(r.combinedTaxable) + '（含年终奖）';
    $('chainRateA').textContent = '工资 ' + fmtPct(r.salaryRateLvl.rate, 0) + ' 档；年终奖 ' + fmtPct(r.bonusRateLvl.rate, 0) + ' 档（速算 ' + fmtMoney(r.bonusRateLvl.quick) + '）';
    $('chainRateB').textContent = fmtPct(r.combRateLvl.rate, 0) + ' 档（速算 ' + fmtMoney(r.combRateLvl.quick) + '）';
    $('chainTaxA').textContent = fmtMoney(r.aloneTax);
    $('chainTaxB').textContent = fmtMoney(r.combinedTax);
    $('chainHomeA').textContent = fmtMoney(r.aloneHome);
    $('chainHomeB').textContent = fmtMoney(r.combHome);
  }

  /* ===== 差额焦点条：最大视觉权重给实发差额，推荐附依据 ===== */
  var lastDeltaSig = null;
  function renderDelta(r, diff, aloneBest, same, saving) {
    var tag = same ? '两种方式相同' : (aloneBest ? '单独计税更优' : '合并计税更优');
    var why;
    if (same) {
      why = '依据：两种申报方式的全年税额一致，任选其一申报即可';
    } else if (aloneBest) {
      why = r.salaryRateLvl.rate > r.bonusRateLvl.rate
        ? '依据：年终奖按 ' + fmtPct(r.bonusRateLvl.rate, 0) + ' 档单独计税，低于工资适用的 ' + fmtPct(r.salaryRateLvl.rate, 0) + ' 档'
        : '依据：年终奖按月换算后落在 ' + fmtPct(r.bonusRateLvl.rate, 0) + ' 低税率档，整体税负更低';
    } else {
      why = r.salaryTaxable <= 0
        ? '依据：工资减除后应纳税所得额为零，并入综合所得后年终奖几乎不产生额外税负'
        : '依据：并入综合所得后整体适用 ' + fmtPct(r.combRateLvl.rate, 0) + ' 档，低于年终奖单独跳档税负';
    }
    $('deltaTag').textContent = tag;
    $('deltaNum').textContent = same ? '±¥0' : fmtMoney(saving);
    $('deltaWhy').textContent = why;
    var focus = $('deltaFocus');
    var sig = tag + '|' + why;
    if (lastDeltaSig && lastDeltaSig !== sig) {
      focus.classList.remove('is-flash');
      void focus.offsetWidth;
      focus.classList.add('is-flash');
    }
    lastDeltaSig = sig;
  }
  $('deltaFocus').addEventListener('animationend', function () {
    this.classList.remove('is-flash');
  });

  /* ===== 年终奖档位试算表：筛选、占比、点行采用（同一数据源） ===== */
  var BRACKETS = [12000, 24000, 36000, 48000, 60000, 84000, 108000, 144000, 192000, 240000, 300000, 420000];
  var bracketFilter = 'all';
  function renderBrackets() {
    var counts = { alone: 0, comb: 0, same: 0 };
    var rows = BRACKETS.map(function (b) {
      var rr = calcAll({ salary: values.salary, social: values.social, special: values.special, bonus: b });
      var d = rr.aloneHome - rr.combHome;
      var kind = Math.abs(d) <= 0.5 ? 'same' : (d > 0 ? 'alone' : 'comb');
      counts[kind]++;
      return { b: b, alone: rr.aloneHome, comb: rr.combHome, diff: d, kind: kind };
    });
    var total = rows.length;
    $('shareAlone').style.width = (counts.alone / total * 100).toFixed(1) + '%';
    $('shareSame').style.width = (counts.same / total * 100).toFixed(1) + '%';
    $('shareComb').style.width = (counts.comb / total * 100).toFixed(1) + '%';
    $('shareAloneN').textContent = counts.alone;
    $('shareSameN').textContent = counts.same;
    $('shareCombN').textContent = counts.comb;
    var html = '';
    var shown = 0;
    rows.forEach(function (row) {
      if (bracketFilter !== 'all' && row.kind !== bracketFilter) return;
      shown++;
      var kindName = row.kind === 'same' ? '两种相同' : (row.kind === 'alone' ? '单独计税' : '合并计税');
      var kindCls = row.kind === 'same' ? 'p-same' : (row.kind === 'alone' ? 'p-alone' : 'p-comb');
      var isCur = row.b === values.bonus;
      html += '<tr data-b="' + row.b + '"' + (isCur ? ' class="is-current"' : '') + '>'
        + '<th scope="row" class="num">¥' + row.b.toLocaleString('zh-CN') + (isCur ? '（当前）' : '') + '</th>'
        + '<td class="num">' + fmtMoney(row.alone) + '</td>'
        + '<td class="num">' + fmtMoney(row.comb) + '</td>'
        + '<td class="num">' + fmtSignedMoney(row.diff) + '</td>'
        + '<td><span class="best-pill ' + kindCls + '">' + kindName + '</span></td>'
        + '<td><button type="button" class="use-btn"' + (isCur ? ' disabled' : '') + '>' + (isCur ? '测算中' : '采用此档') + '</button></td>'
        + '</tr>';
    });
    $('tbodyBrackets').innerHTML = html;
    $('bracketEmpty').hidden = shown > 0;
  }
  document.querySelector('.bracket-filter').addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    bracketFilter = btn.getAttribute('data-bf');
    this.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-on', c === btn); });
    try { history.replaceState(null, '', bracketFilter === 'all' ? location.pathname : '?bf=' + encodeURIComponent(bracketFilter)); } catch (err) { /* file 环境下静默降级 */ }
    renderBrackets();
  });
  $('tbodyBrackets').addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-b]');
    if (!tr) return;
    var b = parseFloat(tr.getAttribute('data-b'));
    if (isNaN(b) || b === values.bonus) return;
    values.bonus = b;
    $('numBonus').value = b;
    $('rngBonus').value = b;
    FIELDS[3]._paint();
    recalc();
  });

  /* ===== 顶部滚动进度条：随页面滚动填充 ===== */
  var progressEl = $('scrollProgress');
  function updateProgress() {
    var se = document.scrollingElement || document.documentElement;
    var max = se.scrollHeight - se.clientHeight;
    var ratio = max > 0 ? se.scrollTop / max : 0;
    progressEl.style.width = (Math.max(ratio, 0.01) * 100).toFixed(2) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* ===== 宽表滚动提示（仅在确实溢出时出现） ===== */
  function refreshScrollHints() {
    document.querySelectorAll('.table-card').forEach(function (card) {
      var ts = card.querySelector('.table-scroll');
      var hint = card.querySelector('.scroll-hint');
      if (ts && hint) hint.hidden = !(ts.scrollWidth > ts.clientWidth + 4);
    });
  }
  window.addEventListener('resize', refreshScrollHints);

/* ===== 悬浮条点击回到结果区 ===== */
  $('dockBtn').addEventListener('click', function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('calc').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ===== 初始化 ===== */
  FIELDS.forEach(function (f) { f._paint(); });
  recalc();
  refreshScrollHints();
})();
