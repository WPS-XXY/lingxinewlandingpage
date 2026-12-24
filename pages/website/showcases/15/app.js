"use strict";

const TODAY = "2026-12-22";
const STORAGE_KEY = "hengce-crm-local-ledger-v1";
const OWNERS = ["林若岚", "陈景行", "周明远", "苏婉宁"];
const STAGES = [
  { id: "initial", name: "初步接洽", probability: 0.2, color: "#758195", description: "确认需求、预算与关键决策人" },
  { id: "proposal", name: "方案报价", probability: 0.45, color: "#4f6b8a", description: "方案已递交，等待客户评估" },
  { id: "negotiation", name: "商务谈判", probability: 0.75, color: "#64748b", description: "确认合同范围、价格与条款" },
  { id: "signed", name: "已签约", probability: 1, color: "#d97706", description: "合同已确认并计入签约业绩" }
];
const TIME_RANGES = {
  year: { label: "2026年度", short: "年度", start: "2026-01-01", end: "2026-12-31", target: 320, months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  half: { label: "2026年下半年", short: "半年度", start: "2026-07-01", end: "2026-12-31", target: 170, months: [6, 7, 8, 9, 10, 11] },
  quarter: { label: "2026年第四季度", short: "季度", start: "2026-10-01", end: "2026-12-31", target: 100, months: [9, 10, 11] },
  month: { label: "2026年12月", short: "月度", start: "2026-12-01", end: "2026-12-31", target: 55, months: [11] }
};
const COMPARISON_BASES = {
  year: { signed: [201, 224], pipeline: [398, 421], weighted: [182.4, 198.6], attainment: [62.8, 70] },
  half: { signed: [139, 145], pipeline: [338, 356], weighted: [151.2, 162.5], attainment: [81.8, 85.3] },
  quarter: { signed: [91, 86], pipeline: [245, 228], weighted: [108.5, 101.2], attainment: [91, 86] },
  month: { signed: [42, 50], pipeline: [118, 132], weighted: [52.4, 58.6], attainment: [76.4, 90.9] }
};
const CHART_COLORS = ["#1e293b", "#536b84", "#4f6b6a", "#7c8da6", "#a7b0bc", "#d1d7de"];
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DEFAULT_QUALIFIED_IDS = [13, 18];

function formatDate(dateString) {
  if (!dateString) return "暂未确定";
  const [year, month, day] = dateString.slice(0, 10).split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

function defineDeal(config) {
  return {
    expected: "2027-02-28",
    closeDate: null,
    activityTime: "16:40",
    qualified: config.qualified ?? config.stage !== "initial",
    quoted: config.quoted ?? config.stage !== "initial",
    ...config,
    activities: [
      { date: `${formatDate(config.updatedAt)} ${config.activityTime || "16:40"}`, text: config.activity, author: config.owner },
      { date: formatDate(config.createdAt), text: config.previous, author: config.owner }
    ]
  };
}

const INITIAL_DEALS = [
  defineDeal({ id: 1, company: "星河制造", project: "ERP 升级", industry: "智能制造", owner: "陈景行", stage: "negotiation", amount: 38, expected: "2027-01-20", createdAt: "2026-11-18", updatedAt: "2026-12-21", contact: "许文舟 · 信息化总监", nextStep: "12月23日确认接口改造范围与最终付款节点", activity: "完成 ERP 接口改造范围复核，客户认可分两阶段上线的交付安排。", previous: "完成财务、生产与仓储部门需求访谈，形成升级范围清单。" }),
  defineDeal({ id: 2, company: "启明教育", project: "智慧课堂", industry: "教育培训", owner: "林若岚", stage: "proposal", amount: 22, expected: "2027-02-10", createdAt: "2026-12-02", updatedAt: "2026-12-20", activityTime: "11:20", contact: "唐雪梅 · 教务主任", nextStep: "12月24日提交教室终端数量修订版报价", activity: "客户确认先在两个校区试点，要求补充教师培训与设备运维报价。", previous: "完成智慧课堂演示，教务处与信息中心共同参加评审。" }),
  defineDeal({ id: 3, company: "远航物流", project: "智能运输调度", industry: "物流运输", owner: "周明远", stage: "signed", amount: 46, expected: "2026-11-28", closeDate: "2026-11-28", createdAt: "2026-08-12", updatedAt: "2026-12-18", activityTime: "14:10", contact: "罗海峰 · 运营副总裁", nextStep: "12月28日召开华东区上线启动会", activity: "合同与首笔回款凭证完成归档，交付团队已接收项目实施资料。", previous: "双方确认调度算法、车载终端与三年运维服务范围。" }),
  defineDeal({ id: 4, company: "华厦医疗", project: "医疗数据治理平台", industry: "医疗健康", owner: "苏婉宁", stage: "signed", amount: 68, expected: "2026-12-12", closeDate: "2026-12-12", createdAt: "2026-06-18", updatedAt: "2026-12-22", activityTime: "10:26", contact: "沈嘉禾 · 数据中心主任", nextStep: "1月5日完成首批院区主数据盘点", activity: "合同已归档，68万元签约金额计入12月业绩，项目进入交付准备。", previous: "通过数据安全与院内集成评审，确认三期建设边界。" }),
  defineDeal({ id: 5, company: "山海能源", project: "设备预测性维护", industry: "能源化工", owner: "周明远", stage: "negotiation", amount: 55, expected: "2027-01-30", createdAt: "2026-10-09", updatedAt: "2026-12-22", activityTime: "09:12", contact: "高志远 · 设备管理部总经理", nextStep: "12月23日14:00确认服务范围与验收条款", activity: "客户接受按三个生产基地分批验收，待明确故障识别准确率口径。", previous: "完成关键机组数据采样，预测性维护方案通过技术初审。" }),
  defineDeal({ id: 6, company: "云杉零售", project: "全渠道会员运营", industry: "零售消费", owner: "林若岚", stage: "proposal", amount: 31, expected: "2027-02-26", createdAt: "2026-11-06", updatedAt: "2026-12-18", activityTime: "15:35", contact: "乔书瑶 · 会员运营负责人", nextStep: "12月27日核对门店导购激励与会员标签迁移工作量", activity: "已递交标准版与旗舰店版两档报价，客户倾向保留导购端移动应用。", previous: "梳理线上商城与线下门店会员数据，确认统一身份规则。" }),
  defineDeal({ id: 7, company: "北辰汽车", project: "供应链协同平台", industry: "汽车产业链", owner: "陈景行", stage: "initial", amount: 42, expected: "2027-03-15", createdAt: "2026-12-08", updatedAt: "2026-12-19", activityTime: "13:50", contact: "郑凯文 · 采购总监", nextStep: "12月29日邀请三家核心供应商参加需求访谈", activity: "客户确认优先解决零部件交付预测与供应商质量协同问题。", previous: "首次拜访采购与供应链团队，获取现有协同流程资料。" }),
  defineDeal({ id: 8, company: "澄光科技", project: "财务共享中心", industry: "智能制造", owner: "苏婉宁", stage: "signed", amount: 36, expected: "2026-08-22", closeDate: "2026-08-22", createdAt: "2026-03-12", updatedAt: "2026-12-10", activityTime: "17:05", contact: "孟清扬 · 财务总监", nextStep: "1月8日完成共享中心一期运营复盘", activity: "费用共享模块运行稳定，客户确认将资金计划纳入二期优化范围。", previous: "完成合同签署，覆盖费用、应付、总账与电子档案模块。" }),
  defineDeal({ id: 9, company: "瑞康医药", project: "质量追溯系统", industry: "医药流通", owner: "周明远", stage: "proposal", amount: 29, expected: "2027-02-05", createdAt: "2026-09-16", updatedAt: "2026-12-16", activityTime: "10:45", contact: "宋明玉 · 质量负责人", nextStep: "12月30日补充冷链仓储追溯接口说明", activity: "质量部门认可批次追溯方案，要求补充两个冷链仓库的接口明细。", previous: "完成质量管理制度访谈与现有追溯流程差距分析。" }),
  defineDeal({ id: 10, company: "中原食品", project: "经销商协同管理", industry: "零售消费", owner: "林若岚", stage: "initial", amount: 18, expected: "2027-03-08", createdAt: "2026-12-11", updatedAt: "2026-12-21", activityTime: "14:25", contact: "马春玲 · 渠道销售总监", nextStep: "1月6日确认首批试点区域与经销商名单", activity: "客户希望先覆盖河南与山东区域，春节前完成业务边界确认。", previous: "渠道团队提出订单、库存与促销费用一体化管理诉求。" }),
  defineDeal({ id: 11, company: "锦程文旅", project: "智慧票务一体化", industry: "文化旅游", owner: "陈景行", stage: "negotiation", amount: 26, expected: "2027-02-18", createdAt: "2026-07-22", updatedAt: "2026-12-15", activityTime: "16:05", contact: "顾云舟 · 景区运营总经理", nextStep: "1月7日确认节假日高并发保障服务等级", activity: "合同价格已基本达成一致，正在确认春节高峰期的现场保障人员配置。", previous: "完成闸机、线上购票与旅行社分销渠道的方案联调。" }),
  defineDeal({ id: 12, company: "南洲港航", project: "智能仓储改造", industry: "港航交通", owner: "周明远", stage: "signed", amount: 61, expected: "2026-06-30", closeDate: "2026-06-30", createdAt: "2026-01-15", updatedAt: "2026-12-08", activityTime: "09:45", contact: "梁镇海 · 港口运营总监", nextStep: "1月12日完成二号库自动化设备验收", activity: "一号库已完成吞吐效率复盘，二号库设备联调进入验收准备。", previous: "签署智能仓储改造合同，建设范围覆盖两个保税仓库。" }),
  defineDeal({ id: 13, company: "恒信新材", project: "经营分析驾驶舱", industry: "能源化工", owner: "苏婉宁", stage: "initial", qualified: true, amount: 33, expected: "2027-03-20", createdAt: "2026-10-26", updatedAt: "2026-12-13", activityTime: "11:30", contact: "何雨桐 · 经营管理部部长", nextStep: "1月5日统一毛利率与订单交付指标定义", activity: "客户确认首期聚焦销售、生产与库存三类经营指标。", previous: "完成管理层调研，收集六套现有经营报表与指标口径。" }),
  defineDeal({ id: 14, company: "博雅出版", project: "数字版权管理", industry: "出版传媒", owner: "林若岚", stage: "proposal", amount: 24, expected: "2027-01-28", createdAt: "2026-05-09", updatedAt: "2026-11-28", activityTime: "15:15", contact: "邹文静 · 数字出版中心主任", nextStep: "1月8日确认历史版权合同数字化整理数量", activity: "方案评审通过，客户要求将历史合同清点工作单独列示报价。", previous: "完成版权登记、授权与到期提醒流程梳理。" }),
  defineDeal({ id: 15, company: "联合精密", project: "生产质量追溯", industry: "智能制造", owner: "陈景行", stage: "signed", amount: 28, expected: "2026-03-18", closeDate: "2026-03-18", createdAt: "2026-01-08", updatedAt: "2026-11-30", activityTime: "14:50", contact: "韩志明 · 制造总监", nextStep: "1月15日评估二期设备联网扩展范围", activity: "系统已覆盖三条精密加工产线，客户提出扩展设备联网需求。", previous: "完成合同签署，首期覆盖质量批次与工序追溯。" }),
  defineDeal({ id: 16, company: "安澜保险", project: "代理人展业助手", industry: "金融服务", owner: "苏婉宁", stage: "negotiation", amount: 39, expected: "2027-01-15", createdAt: "2026-04-16", updatedAt: "2026-12-17", activityTime: "17:20", contact: "程思远 · 个险渠道部总经理", nextStep: "12月28日完成信息安全条款与数据边界确认", activity: "渠道部门接受订阅报价，法务正在核对客户数据使用边界。", previous: "完成两百名代理人试点复盘，确认展业资料推荐与合规提醒场景。" }),
  defineDeal({ id: 17, company: "瑞和化工", project: "安环一体化平台", industry: "能源化工", owner: "周明远", stage: "proposal", amount: 47, expected: "2027-02-22", createdAt: "2026-02-14", updatedAt: "2026-11-26", activityTime: "10:10", contact: "石国梁 · 安全环保总监", nextStep: "1月11日确认重大危险源监测数据接入清单", activity: "客户要求补充重大危险源监测与移动端隐患闭环的实施排期。", previous: "提交安环一体化建设方案与分厂区实施报价。" }),
  defineDeal({ id: 18, company: "青云航空", project: "航材库存优化", industry: "航空航天", owner: "陈景行", stage: "initial", qualified: true, amount: 52, expected: "2027-04-10", createdAt: "2026-11-30", updatedAt: "2026-12-22", activityTime: "08:55", contact: "叶承宇 · 航材保障总监", nextStep: "1月9日获取航材周转与缺件率历史数据", activity: "客户同意开放脱敏后的库存与维修需求数据，用于首次诊断分析。", previous: "完成首次业务交流，明确航材缺件与冗余库存双治理目标。" })
];

const state = {
  timeRange: "year", stage: "all", query: "", industry: "all", owner: "all",
  sortBy: "updatedDesc", dimension: "industry", trendMode: "monthly",
  selectedBucket: null, page: 1, pageSize: 8, activeDealId: null, notificationsRead: false,
  expandedStages: new Set()
};

let deals = loadDeals();
let trendChart = null;
let structureChart = null;
let expandedChart = null;
let expandedType = null;
let lastFocusedElement = null;
let draggedDealId = null;
let searchRenderTimer = null;
let lastStructureDimension = null;
let lastStructureEmpty = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const stageById = (id) => STAGES.find(stage => stage.id === id) || STAGES[0];
const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));

function loadDeals() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_DEALS.map(deal => ({ ...deal }));
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.length) return INITIAL_DEALS.map(deal => ({ ...deal }));
    const valid = parsed.filter(deal => deal && deal.company && STAGES.some(stage => stage.id === deal.stage));
    return valid.length ? valid.map(deal => ({
      ...deal,
      qualified: deal.qualified ?? (deal.stage !== "initial" || DEFAULT_QUALIFIED_IDS.includes(Number(deal.id))),
      quoted: deal.quoted ?? deal.stage !== "initial"
    })) : INITIAL_DEALS.map(deal => ({ ...deal }));
  } catch (error) {
    return INITIAL_DEALS.map(deal => ({ ...deal }));
  }
}

function saveDeals() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(deals)); }
  catch (error) { showToast("本地保存受限", "浏览器未允许本地存储，本次修改仅在当前页面有效。", "error"); }
}

function formatMoney(value, forceDecimal = false) {
  const number = Number(value) || 0;
  const hasDecimal = Math.abs(number % 1) > 0.001;
  return `¥${number.toLocaleString("zh-CN", { minimumFractionDigits: forceDecimal || hasDecimal ? 1 : 0, maximumFractionDigits: 1 })}万`;
}

function currentTimeLabel() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function inRange(date, range) { return Boolean(date && date >= range.start && date <= range.end); }

function getBuckets(rangeKey = state.timeRange) {
  const range = TIME_RANGES[rangeKey];
  if (rangeKey === "month") {
    return [
      { label: "12月1—7日", start: "2026-12-01", end: "2026-12-07" },
      { label: "12月8—14日", start: "2026-12-08", end: "2026-12-14" },
      { label: "12月15—21日", start: "2026-12-15", end: "2026-12-21" },
      { label: "12月22—31日", start: "2026-12-22", end: "2026-12-31" }
    ];
  }
  return range.months.map(month => ({
    label: `${month + 1}月`,
    start: `2026-${String(month + 1).padStart(2, "0")}-01`,
    end: `2026-${String(month + 1).padStart(2, "0")}-${String(new Date(2026, month + 1, 0).getDate()).padStart(2, "0")}`
  }));
}

function dealMatchesBucket(deal, bucket) { return inRange(deal.createdAt, bucket) || inRange(deal.closeDate, bucket); }

function getFilteredDeals(options = {}) {
  const range = TIME_RANGES[state.timeRange];
  const bucket = state.selectedBucket === null ? null : getBuckets()[state.selectedBucket];
  const query = state.query.trim().toLowerCase();
  return deals.filter(deal => {
    if (!options.ignoreTime && !inRange(deal.createdAt, range) && !inRange(deal.closeDate, range)) return false;
    if (!options.ignoreBucket && bucket && !dealMatchesBucket(deal, bucket)) return false;
    if (!options.ignoreStage && state.stage !== "all" && deal.stage !== state.stage) return false;
    if (!options.ignoreIndustry && state.industry !== "all" && deal.industry !== state.industry) return false;
    if (!options.ignoreOwner && state.owner !== "all" && deal.owner !== state.owner) return false;
    if (query) {
      const haystack = [deal.company, deal.project, deal.owner, deal.industry, deal.contact, deal.nextStep].join(" ").toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function sortDeals(list) {
  return [...list].sort((a, b) => {
    if (state.sortBy === "amountDesc") return b.amount - a.amount;
    if (state.sortBy === "amountAsc") return a.amount - b.amount;
    if (state.sortBy === "expectedAsc") return a.expected.localeCompare(b.expected);
    return b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id;
  });
}

function getMetrics(list) {
  const signedDeals = list.filter(deal => deal.stage === "signed");
  const openDeals = list.filter(deal => deal.stage !== "signed");
  const signed = signedDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const pipeline = openDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const weighted = openDeals.reduce((sum, deal) => sum + Number(deal.amount) * stageById(deal.stage).probability, 0);
  const target = TIME_RANGES[state.timeRange].target;
  const attainment = target ? signed / target * 100 : 0;
  return { signed, pipeline, weighted, attainment, target, signedCount: signedDeals.length, openCount: openDeals.length };
}

function isQualified(deal) {
  if (typeof deal.qualified === "boolean") return deal.qualified;
  return deal.stage !== "initial" || DEFAULT_QUALIFIED_IDS.includes(Number(deal.id));
}

function isQuoted(deal) {
  if (typeof deal.quoted === "boolean") return deal.quoted;
  return deal.stage !== "initial";
}

function ratioText(numerator, denominator) {
  return denominator > 0 ? `${(numerator / denominator * 100).toFixed(1)}%` : "—";
}

function renderFocus(list) {
  const metrics = getMetrics(list);
  const range = TIME_RANGES[state.timeRange];
  const gap = metrics.target - metrics.signed;
  const negotiationCount = list.filter(deal => deal.stage === "negotiation").length;
  $("#focusRangeLabel").textContent = `${range.label}签约目标`;
  $("#focusAttainment").textContent = `${metrics.attainment.toFixed(1)}%`;
  $("#focusSignedAmount").textContent = formatMoney(metrics.signed);
  $("#focusTargetAmount").textContent = formatMoney(metrics.target);
  $("#focusSignedCount").textContent = `${metrics.signedCount} 笔已签约`;
  $("#focusGap").textContent = gap > 0 ? `还差 ${formatMoney(gap)}` : `已超目标 ${formatMoney(Math.abs(gap))}`;
  $("#focusProgressBar").style.width = `${Math.min(100, metrics.attainment)}%`;
  $("#focusProgress").setAttribute("aria-valuenow", String(Math.min(100, metrics.attainment).toFixed(1)));
  $("#focusProgress").setAttribute("aria-valuetext", `目标达成率 ${metrics.attainment.toFixed(1)}%，已签约 ${formatMoney(metrics.signed)}，目标 ${formatMoney(metrics.target)}`);
  $("#focusNote").textContent = !list.length
    ? "当前筛选没有客户，调整条件后恢复目标与漏斗分析。"
    : gap <= 0
      ? "已达到当前周期目标，继续复盘签约客户交付与增购机会。"
      : negotiationCount
        ? `当前有 ${negotiationCount} 笔商务谈判客户，优先确认合同范围与付款条款。`
        : "当前无商务谈判客户，优先推动方案报价进入合同确认。";

  const qualified = list.filter(isQualified);
  const quoted = list.filter(isQuoted);
  const signed = list.filter(deal => deal.stage === "signed");
  const sumAmount = items => items.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const steps = [
    { name: "线索入库", items: list, color: "#cbd5e1", conversion: "筛选起点" },
    { name: "有效商机", items: qualified, color: "#94a3b8", conversion: "线索→商机" },
    { name: "已报价", items: quoted, color: "#64748b", conversion: "商机→报价" },
    { name: "已签约", items: signed, color: "#d97706", conversion: "报价→签约" }
  ];
  $("#funnelTotal").textContent = `${list.length} 家线索`;
  $("#funnelSummary").textContent = `整体签约转化 ${ratioText(signed.length, list.length)}，签约 ${formatMoney(metrics.signed)}`;
  if (!list.length) {
    $("#salesFunnel").innerHTML = `<div class="funnel-empty"><strong>暂无可转化客户</strong><span>清除部分筛选后，漏斗将按同一客户列表重新计算。</span></div>`;
    return;
  }
  $("#salesFunnel").innerHTML = `<div class="funnel-rows" role="list" aria-label="客户转化漏斗">${steps.map((step, index) => {
    const width = list.length ? step.items.length / list.length * 100 : 0;
    const conversion = index === 0 ? "100%" : ratioText(step.items.length, steps[index - 1].items.length);
    return `<div class="funnel-row" role="listitem" aria-label="${step.name}，${step.items.length}家，金额${formatMoney(sumAmount(step.items))}，转化率${conversion}">
      <div class="funnel-label"><span>${step.name}</span><strong>${step.items.length}<small>家</small></strong></div>
      <div class="funnel-bar-cell"><div class="funnel-bar-track" aria-hidden="true"><i style="width:${width}%;background:${step.color}"></i></div><span>${formatMoney(sumAmount(step.items))}</span></div>
      <div class="funnel-rate"><span>${step.conversion}</span><strong>${conversion}</strong></div>
    </div>`;
  }).join("")}</div>`;
}

function comparisonBadge(metric, value, index, label) {
  const base = COMPARISON_BASES[state.timeRange][metric][index];
  const isPoints = metric === "attainment";
  const rawDifference = isPoints ? value - base : (base === 0 ? 0 : (value - base) / base * 100);
  const difference = Math.abs(rawDifference) < 0.05 ? 0 : rawDifference;
  const className = difference > 0 ? "positive" : difference < 0 ? "negative" : "neutral";
  const arrow = difference > 0 ? "↗" : difference < 0 ? "↘" : "—";
  const valueLabel = isPoints ? `${Math.abs(difference).toFixed(1)}点` : `${Math.abs(difference).toFixed(1)}%`;
  return `<span class="metric-badge ${className}">${label}<i>${arrow}</i>${valueLabel}</span>`;
}

function renderKpis(list) {
  const metrics = getMetrics(list);
  const range = TIME_RANGES[state.timeRange];
  const gap = Math.max(0, metrics.target - metrics.signed);
  const average = metrics.openCount ? metrics.pipeline / metrics.openCount : 0;
  const cards = [
    { key: "signed", className: "signed", iconName: "wallet", title: "签约总业绩", value: formatMoney(metrics.signed), subtitle: `${range.label}目标 ${formatMoney(metrics.target)}，${metrics.signedCount} 笔已签约` },
    { key: "pipeline", className: "", iconName: "layers", title: "在途商机规模", value: formatMoney(metrics.pipeline), subtitle: `${metrics.openCount} 笔待推进，平均 ${formatMoney(average)}` },
    { key: "weighted", className: "", iconName: "chart", title: "加权预测金额", value: formatMoney(metrics.weighted), subtitle: "按阶段成交概率 20% / 45% / 75% 折算" },
    { key: "attainment", className: "attainment", iconName: "target", title: "目标达成率", value: `${metrics.attainment.toFixed(1)}%`, subtitle: gap > 0 ? `距离目标还差 ${formatMoney(gap)}` : `已超目标 ${formatMoney(metrics.signed - metrics.target)}` }
  ];
  $("#kpiGrid").innerHTML = cards.map(card => `
    <article class="kpi-card ${card.className}">
      <div class="kpi-top"><span>${icon(card.iconName)}${card.title}</span><span class="kpi-period">${range.short}口径</span></div>
      <div class="kpi-value">${card.value}</div>
      <p class="kpi-subtitle" title="${escapeHTML(card.subtitle)}">${escapeHTML(card.subtitle)}</p>
      <div class="kpi-badges">${comparisonBadge(card.key, metrics[card.key], 0, "同比")}${comparisonBadge(card.key, metrics[card.key], 1, "环比")}</div>
    </article>`).join("");

  const priorityDeal = deals.filter(deal => deal.stage === "negotiation").sort((a, b) => b.amount - a.amount)[0];
  const priorityButton = $(".sidebar-focus-link");
  if (priorityDeal) {
    $("#sidebarSigned").textContent = priorityDeal.company;
    $("#sidebarPercent").textContent = formatMoney(priorityDeal.amount);
    $("#sidebarGap").textContent = priorityDeal.nextStep;
    priorityButton.dataset.openDeal = priorityDeal.id;
    priorityButton.disabled = false;
    priorityButton.textContent = "查看跟进详情";
  } else {
    $("#sidebarSigned").textContent = "暂无谈判客户";
    $("#sidebarPercent").textContent = "—";
    $("#sidebarGap").textContent = "可先从方案报价客户中推进下一笔重点商机。";
    priorityButton.disabled = true;
    priorityButton.textContent = "暂无可跟进客户";
  }
}

function getTrendData() {
  const buckets = getBuckets();
  const list = getFilteredDeals({ ignoreBucket: true });
  const signed = buckets.map(bucket => list.filter(deal => deal.stage === "signed" && inRange(deal.closeDate, bucket)).reduce((sum, deal) => sum + Number(deal.amount), 0));
  const added = buckets.map(bucket => list.filter(deal => inRange(deal.createdAt, bucket)).reduce((sum, deal) => sum + Number(deal.amount), 0));
  const monthlyTarget = TIME_RANGES[state.timeRange].target / buckets.length;
  const target = buckets.map(() => Number(monthlyTarget.toFixed(1)));
  if (state.trendMode === "cumulative") {
    const accumulate = values => values.reduce((result, value, index) => {
      result.push(Number(((result[index - 1] || 0) + value).toFixed(1)));
      return result;
    }, []);
    return { buckets, signed: accumulate(signed), added: accumulate(added), target: accumulate(target) };
  }
  return { buckets, signed, added, target };
}

function getTrendOption(expanded = false) {
  const data = getTrendData();
  const labels = data.buckets.map(bucket => bucket.label);
  const isCumulative = state.trendMode === "cumulative";
  return {
    animation: !REDUCED_MOTION,
    animationDuration: REDUCED_MOTION ? 0 : 240,
    animationDurationUpdate: REDUCED_MOTION ? 0 : 220,
    animationEasingUpdate: "cubicOut",
    backgroundColor: "transparent",
    aria: { enabled: true, description: `${TIME_RANGES[state.timeRange].label}${isCumulative ? "累计" : "周期"}签约金额、新增商机与目标进度趋势图，单位为人民币万元。` },
    grid: { left: expanded ? 58 : 42, right: expanded ? 28 : 12, top: expanded ? 44 : 29, bottom: expanded ? 46 : 31, containLabel: false },
    tooltip: {
      trigger: "axis", backgroundColor: "rgba(30,41,59,.96)", borderWidth: 0, padding: [10, 12],
      textStyle: { color: "#fff", fontSize: 12 },
      formatter: params => `<strong>${escapeHTML(params[0].axisValue)}</strong><br>${params.map(item => `${item.marker}${escapeHTML(item.seriesName)}　<b>${formatMoney(item.value)}</b>`).join("<br>")}`
    },
    xAxis: {
      type: "category", boundaryGap: false, data: labels,
      axisLine: { lineStyle: { color: "#e2e3df" } }, axisTick: { show: false },
      axisLabel: {
        color: "#667085", fontSize: expanded ? 14 : 12, interval: 0,
        formatter: (value, index) => index === state.selectedBucket ? `{selected|${value}}` : value,
        rich: { selected: { color: "#1e293b", fontWeight: "bold", fontSize: expanded ? 14 : 12 } }
      }
    },
    yAxis: {
      type: "value", name: expanded ? "人民币 · 万元" : "万元",
      nameTextStyle: { color: "#667085", fontSize: 9, padding: [0, 0, 4, 0] }, splitNumber: 3,
      axisLabel: { color: "#667085", fontSize: expanded ? 14 : 12 },
      splitLine: { lineStyle: { color: "#efeee9", type: "dashed" } }
    },
    series: [
      {
        name: isCumulative ? "累计签约金额" : "签约金额", type: "line", data: data.signed, smooth: 0.28,
        symbol: "circle", symbolSize: expanded ? 8 : 6, showSymbol: expanded || data.buckets.length <= 6,
        lineStyle: { color: "#d97706", width: expanded ? 3 : 2.5 }, itemStyle: { color: "#d97706", borderColor: "#fff", borderWidth: 2 },
        areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(217,119,6,.16)" }, { offset: 1, color: "rgba(217,119,6,.015)" }] } },
        emphasis: { focus: "series" }
      },
      {
        name: isCumulative ? "累计新增商机" : "新增商机", type: "line", data: data.added, smooth: 0.28,
        symbol: "circle", symbolSize: expanded ? 7 : 5, showSymbol: expanded || data.buckets.length <= 6,
        lineStyle: { color: "#475569", width: 2 }, itemStyle: { color: "#475569", borderColor: "#fff", borderWidth: 2 }, emphasis: { focus: "series" }
      },
      {
        name: isCumulative ? "累计目标进度" : "目标进度", type: "line", data: data.target, smooth: false, symbol: "none",
        lineStyle: { color: "#94a3b8", width: 1.5, type: "dashed" }, itemStyle: { color: "#94a3b8" }, emphasis: { focus: "series" }
      }
    ]
  };
}

function aggregateStructure(list) {
  const map = new Map();
  list.forEach(deal => {
    const key = state.dimension === "industry" ? deal.industry : state.dimension === "owner" ? deal.owner : stageById(deal.stage).name;
    map.set(key, (map.get(key) || 0) + Number(deal.amount));
  });
  const sorted = Array.from(map, ([name, value]) => ({ name, value: Number(value.toFixed(1)) })).sort((a, b) => b.value - a.value);
  if (state.dimension === "industry" && sorted.length > 6) {
    const top = sorted.slice(0, 5);
    const otherValue = sorted.slice(5).reduce((sum, item) => sum + item.value, 0);
    top.push({ name: "其他行业", value: Number(otherValue.toFixed(1)) });
    return top;
  }
  return sorted;
}

function structureColor(name, index) {
  if (state.dimension === "stage") {
    const stage = STAGES.find(item => item.name === name);
    return stage ? stage.color : CHART_COLORS[index % CHART_COLORS.length];
  }
  if (state.dimension === "owner") return ["#1e293b", "#536b84", "#7c8da6", "#a7b0bc"][index % 4];
  return CHART_COLORS[index % CHART_COLORS.length];
}

function getStructureOption(expanded = false) {
  const list = getFilteredDeals();
  const data = aggregateStructure(list).map((item, index) => ({ ...item, itemStyle: { color: structureColor(item.name, index) } }));
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (!data.length) {
    return {
      backgroundColor: "transparent",
      graphic: [{ type: "text", left: "center", top: "middle", style: { text: "当前筛选条件下暂无图表数据", fill: "#667085", fontSize: expanded ? 18 : 12 } }],
      xAxis: { show: false }, yAxis: { show: false }, series: []
    };
  }
  if (state.dimension === "owner") {
    const ordered = [...data].reverse();
    return {
      animation: !REDUCED_MOTION, animationDurationUpdate: REDUCED_MOTION ? 0 : 220, backgroundColor: "transparent",
      aria: { enabled: true, description: "按负责人统计的商机金额排名，单位为人民币万元。" },
      grid: { left: expanded ? 100 : 58, right: expanded ? 80 : 53, top: expanded ? 30 : 11, bottom: expanded ? 35 : 16 },
      tooltip: { trigger: "item", backgroundColor: "rgba(30,41,59,.96)", borderWidth: 0, textStyle: { color: "#fff", fontSize: 12 }, formatter: params => `${escapeHTML(params.name)}<br>负责商机　<b>${formatMoney(params.value)}</b>` },
      xAxis: { type: "value", show: false },
      yAxis: { type: "category", data: ordered.map(item => item.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: "#687386", fontSize: expanded ? 14 : 12 } },
      series: [{
        name: "负责商机", type: "bar",
        data: ordered.map(item => ({ ...item, itemStyle: { color: structureColor(item.name, data.findIndex(d => d.name === item.name)), borderRadius: [0, 3, 3, 0] } })),
        barWidth: expanded ? 24 : 12,
        label: { show: true, position: "right", color: "#3c4d65", fontSize: expanded ? 14 : 12, fontWeight: 600, formatter: params => formatMoney(params.value) },
        emphasis: { itemStyle: { color: "#475569" } }
      }]
    };
  }
  return {
    animation: !REDUCED_MOTION, animationDuration: REDUCED_MOTION ? 0 : 240, animationDurationUpdate: REDUCED_MOTION ? 0 : 220, backgroundColor: "transparent",
    aria: { enabled: true, description: `${state.dimension === "industry" ? "行业" : "阶段"}商机金额占比环图，单位为人民币万元。` },
    tooltip: {
      trigger: "item", backgroundColor: "rgba(30,41,59,.96)", borderWidth: 0, padding: [10, 12], textStyle: { color: "#fff", fontSize: 12 },
      formatter: params => `${escapeHTML(params.name)}<br>商机金额　<b>${formatMoney(params.value)}</b><br>金额占比　<b>${params.percent}%</b>`
    },
    title: [
      { text: formatMoney(total), left: "center", top: expanded ? "39%" : "33%", textStyle: { color: "#1e293b", fontSize: expanded ? 26 : 17, fontWeight: 700 } },
      { text: `${list.length} 笔商机`, left: "center", top: expanded ? "49%" : "52%", textStyle: { color: "#667085", fontSize: expanded ? 14 : 12, fontWeight: 400 } }
    ],
    series: [{
      name: state.dimension === "industry" ? "行业金额" : "阶段金额", type: "pie",
      radius: expanded ? ["48%", "68%"] : ["47%", "68%"], center: ["50%", expanded ? "50%" : "45%"], avoidLabelOverlap: true, padAngle: 1.2,
      itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 3 },
      label: { show: expanded, color: "#687386", fontSize: 12, formatter: "{b}  {d}%" },
      labelLine: { length: 14, length2: 10, lineStyle: { color: "#c6c9ca" } },
      emphasis: { scale: true, scaleSize: 5, itemStyle: { shadowBlur: 14, shadowColor: "rgba(30,41,59,.16)" } }, data
    }]
  };
}

function renderStructureFootnote(list) {
  const data = aggregateStructure(list);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (!data.length) {
    $("#structureFootnote").innerHTML = "<span>清除部分筛选后可恢复结构分析</span>";
    return;
  }
  $("#structureFootnote").innerHTML = data.map((item, index) => {
    const percent = total ? Math.round(item.value / total * 100) : 0;
    if (item.name === "其他行业") return `<span class="structure-static"><i style="background:${structureColor(item.name, index)}"></i><span>其他行业</span><strong>${percent}%</strong></span>`;
    return `<button data-structure-name="${escapeHTML(item.name)}" title="点击筛选${escapeHTML(item.name)}"><i style="background:${structureColor(item.name, index)}"></i><span>${escapeHTML(item.name)}</span><strong>${percent}%</strong></button>`;
  }).join("") + `<span class="structure-hint">点击图元筛选</span>`;
}

function chartOptionWithMotion(option, animate) {
  if (animate) return option;
  return { ...option, animation: false, animationDuration: 0, animationDurationUpdate: 0 };
}

function renderCharts(animate = true) {
  const list = getFilteredDeals();
  if (typeof echarts === "undefined") {
    $("#trendChart").innerHTML = "<div class='empty-state'><p>图表组件未能加载，请检查本地资源后重新打开。</p></div>";
    $("#structureChart").innerHTML = "<div class='empty-state'><p>图表组件未能加载，明细列表仍可正常使用。</p></div>";
    return;
  }
  if (!trendChart) trendChart = echarts.init($("#trendChart"), null, { renderer: "canvas" });
  if (!structureChart) structureChart = echarts.init($("#structureChart"), null, { renderer: "canvas" });
  const structureEmpty = list.length === 0;
  const resetStructure = lastStructureDimension !== state.dimension || lastStructureEmpty !== structureEmpty;
  trendChart.setOption(chartOptionWithMotion(getTrendOption(), animate), false);
  structureChart.setOption(chartOptionWithMotion(getStructureOption(), animate), resetStructure);
  lastStructureDimension = state.dimension;
  lastStructureEmpty = structureEmpty;
  trendChart.off("click");
  trendChart.on("click", params => {
    if (typeof params.dataIndex !== "number") return;
    state.selectedBucket = state.selectedBucket === params.dataIndex ? null : params.dataIndex;
    state.page = 1;
    renderAll();
  });
  structureChart.off("click");
  structureChart.on("click", params => { if (params.name) applyStructureFilter(params.name); });
  renderStructureFootnote(list);
  const metrics = getMetrics(list);
  const selected = state.selectedBucket === null ? null : getBuckets()[state.selectedBucket];
  $("#trendInsight").textContent = selected ? `已选中${selected.label}，其余模块同步显示该周期数据` : `${TIME_RANGES[state.timeRange].label}签约 ${formatMoney(metrics.signed)}，点击数据点查看单期表现`;
  if (expandedChart && expandedType) expandedChart.setOption(chartOptionWithMotion(expandedType === "trend" ? getTrendOption(true) : getStructureOption(true), animate), true);
}

function applyStructureFilter(name) {
  if (state.dimension === "industry") state.industry = state.industry === name ? "all" : name;
  else if (state.dimension === "owner") state.owner = state.owner === name ? "all" : name;
  else {
    const stage = STAGES.find(item => item.name === name);
    if (stage) state.stage = state.stage === stage.id ? "all" : stage.id;
  }
  state.page = 1;
  syncControls();
  renderAll();
  showToast("结构筛选已联动", `当前按${state.dimension === "industry" ? "行业" : state.dimension === "owner" ? "负责人" : "阶段"}查看：${name}。再次点击可取消。`);
}

function stageOptions(current) {
  return STAGES.map(stage => `<option value="${stage.id}" ${stage.id === current ? "selected" : ""}>${stage.name}</option>`).join("");
}

function dealCardTemplate(deal) {
  const stage = stageById(deal.stage);
  const isSigned = deal.stage === "signed";
  const isBigDeal = isSigned && deal.amount >= 40;
  return `
    <article class="deal-card ${isSigned ? "signed-card" : ""}" draggable="true" data-deal-id="${deal.id}" tabindex="0" aria-label="${escapeHTML(deal.company)}${escapeHTML(deal.project)}，${formatMoney(deal.amount)}，${stage.name}">
      <div class="card-topline"><span class="industry-label">${escapeHTML(deal.industry)}</span>${isBigDeal ? "<span class='big-deal-badge'>重点签约大单</span>" : `<span class="industry-label">${Math.round(stage.probability * 100)}%</span>`}</div>
      <h3>${escapeHTML(deal.company)}<span>${escapeHTML(deal.project)}</span></h3>
      <div class="card-amount">${formatMoney(deal.amount)}</div>
      <p class="card-next">${escapeHTML(deal.nextStep)}</p>
      <div class="card-meta"><span class="card-owner"><i class="mini-avatar">${escapeHTML(deal.owner.slice(0, 1))}</i>${escapeHTML(deal.owner)}</span><span class="card-date">${isSigned ? "签约" : "预计"} ${formatDate(isSigned ? deal.closeDate : deal.expected)}</span></div>
      <select class="card-stage-select" data-card-stage="${deal.id}" aria-label="调整${escapeHTML(deal.company)}商机阶段">${stageOptions(deal.stage)}</select>
    </article>`;
}

function renderBoard(list) {
  const visibleStages = state.stage === "all" ? STAGES : STAGES.filter(stage => stage.id === state.stage);
  const board = $("#kanbanBoard");
  board.style.gridTemplateColumns = window.innerWidth > 960 ? `repeat(${visibleStages.length}, minmax(0, 1fr))` : "";
  board.innerHTML = visibleStages.map(stage => {
    const stageDeals = sortDeals(list.filter(deal => deal.stage === stage.id));
    const total = stageDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
    const expanded = state.stage !== "all" || state.expandedStages.has(stage.id);
    const visibleLimit = window.innerWidth <= 760 ? 1 : 3;
    const visibleDeals = expanded ? stageDeals : stageDeals.slice(0, visibleLimit);
    const remaining = Math.max(0, stageDeals.length - visibleDeals.length);
    return `
      <section class="kanban-column ${stage.id === "signed" ? "signed-column" : ""}" data-stage-drop="${stage.id}" aria-label="${stage.name}阶段">
        <header class="kanban-column-header">
          <div class="column-title-row"><span class="column-title"><i style="background:${stage.color}"></i>${stage.name}</span><span class="column-count">${stageDeals.length} 笔</span></div>
          <div class="column-total">${formatMoney(total)}</div>
          <p class="column-description">${stage.description}</p>
        </header>
        <div class="kanban-cards">${stageDeals.length ? visibleDeals.map(dealCardTemplate).join("") : `<div class="column-empty">${list.length ? "当前阶段暂无商机，可拖入卡片" : "当前筛选条件下暂无商机"}</div>`}</div>
        ${stageDeals.length > visibleLimit && state.stage === "all" ? `<button class="stage-more-button" data-toggle-stage="${stage.id}" aria-expanded="${expanded}">${expanded ? "收起列表" : `查看其余 ${remaining} 笔`}</button>` : ""}
      </section>`;
  }).join("");
  $("#boardResultCount").textContent = `${list.length} 笔商机`;
  const countList = getFilteredDeals({ ignoreStage: true });
  $("#stageAllCount").textContent = countList.length;
  STAGES.forEach(stage => {
    const element = $(`#stage${stage.id.charAt(0).toUpperCase() + stage.id.slice(1)}Count`);
    if (element) element.textContent = countList.filter(deal => deal.stage === stage.id).length;
  });
  $$("[data-stage-filter]").forEach(button => button.classList.toggle("active", button.dataset.stageFilter === state.stage));
}

function tableRowTemplate(deal) {
  const isSigned = deal.stage === "signed";
  return `
    <tr class="${isSigned ? "signed-row" : ""}" data-row-id="${deal.id}">
      <td data-label="客户与项目"><div class="client-cell"><button data-open-deal="${deal.id}" title="${escapeHTML(deal.company)} · ${escapeHTML(deal.project)}">${escapeHTML(deal.company)} · ${escapeHTML(deal.project)}</button><span>${escapeHTML(deal.contact)}</span></div></td>
      <td data-label="行业">${escapeHTML(deal.industry)}</td>
      <td data-label="负责人">${escapeHTML(deal.owner)}</td>
      <td data-label="商机金额" class="numeric amount-cell">${formatMoney(deal.amount)}</td>
      <td data-label="当前阶段"><select class="table-stage-select ${isSigned ? "signed" : ""}" data-table-stage="${deal.id}" aria-label="调整${escapeHTML(deal.company)}商机阶段">${stageOptions(deal.stage)}</select></td>
      <td data-label="预计签约" class="date-cell">${formatDate(isSigned ? deal.closeDate : deal.expected)}</td>
      <td data-label="下一步行动" class="next-step-cell"><span title="${escapeHTML(deal.nextStep)}">${escapeHTML(deal.nextStep)}</span></td>
      <td data-label="操作" class="action-col"><button class="row-detail-btn" data-open-deal="${deal.id}" aria-label="查看${escapeHTML(deal.company)}详情"><span>详情</span>${icon("arrow")}</button></td>
    </tr>`;
}

function renderTable(list) {
  const sorted = sortDeals(list);
  const totalPages = Math.max(1, Math.ceil(sorted.length / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * state.pageSize;
  const visible = sorted.slice(start, start + state.pageSize);
  $("#dealRows").innerHTML = visible.map(tableRowTemplate).join("");
  $("#emptyState").hidden = sorted.length !== 0;
  $(".table-scroll").hidden = sorted.length === 0;
  $("#tablePagination").hidden = sorted.length === 0;
  $("#tableResultCount").textContent = `${sorted.length} 条记录`;
  $("#paginationSummary").textContent = sorted.length ? `显示 ${start + 1}—${Math.min(start + state.pageSize, sorted.length)} 条，共 ${sorted.length} 条` : "暂无记录";
  $("#prevPage").disabled = state.page <= 1;
  $("#nextPage").disabled = state.page >= totalPages;
  $("#pageNumbers").innerHTML = Array.from({ length: totalPages }, (_, index) => `<button data-page="${index + 1}" class="${state.page === index + 1 ? "active" : ""}" aria-label="第${index + 1}页" ${state.page === index + 1 ? 'aria-current="page"' : ""}>${index + 1}</button>`).join("");
}

function renderFilterSummary() {
  const chips = [];
  if (state.query.trim()) chips.push({ key: "query", label: `关键词：${state.query.trim()}` });
  if (state.stage !== "all") chips.push({ key: "stage", label: `阶段：${stageById(state.stage).name}` });
  if (state.industry !== "all") chips.push({ key: "industry", label: `行业：${state.industry}` });
  if (state.owner !== "all") chips.push({ key: "owner", label: `负责人：${state.owner}` });
  if (state.selectedBucket !== null) chips.push({ key: "bucket", label: `趋势周期：${getBuckets()[state.selectedBucket].label}` });
  $("#activeFilterRow").hidden = chips.length === 0;
  $("#activeFilterChips").innerHTML = chips.map(chip => `<span class="filter-chip">${escapeHTML(chip.label)}<button data-clear-filter="${chip.key}" aria-label="清除${escapeHTML(chip.label)}">${icon("close")}</button></span>`).join("");
  const list = getFilteredDeals();
  $("#pageSubtitle").textContent = `先看目标完成与销售漏斗，再处理今天需要跟进的客户（${list.length} 笔）。`;
  $("#navDealCount").textContent = deals.length;
}

window.deals33=getFilteredDeals;window.drawer33=openDrawer;function renderAll(options = {}) {
  const list = getFilteredDeals();
  renderFocus(list);
  renderKpis(list);
  renderCharts(options.animateCharts !== false);
  renderBoard(list);
  renderTable(list);
  renderFilterSummary();
}

function syncControls() {
  $("#timeRange").value = state.timeRange;
  $("#industryFilter").value = state.industry;
  $("#ownerFilter").value = state.owner;
  $("#sortBy").value = state.sortBy;
  $$('[data-search]').forEach(input => { if (input.value !== state.query) input.value = state.query; });
}

function populateFilters() {
  const industries = [...new Set(deals.map(deal => deal.industry))].sort((a, b) => a.localeCompare(b, "zh-CN"));
  $("#industryFilter").innerHTML = `<option value="all">全部行业</option>${industries.map(industry => `<option value="${escapeHTML(industry)}">${escapeHTML(industry)}</option>`).join("")}`;
  $("#ownerFilter").innerHTML = `<option value="all">全部负责人</option>${OWNERS.map(owner => `<option value="${owner}">${owner}</option>`).join("")}`;
}

function clearFilters(resetTime = true) {
  clearTimeout(searchRenderTimer);
  if (resetTime) state.timeRange = "year";
  state.stage = "all";
  state.query = "";
  state.industry = "all";
  state.owner = "all";
  state.selectedBucket = null;
  state.page = 1;
  syncControls();
  renderAll();
}

function updateDealStage(id, newStage) {
  const deal = deals.find(item => item.id === Number(id));
  if (!deal || !STAGES.some(stage => stage.id === newStage) || deal.stage === newStage) return;
  const oldStage = stageById(deal.stage);
  const nextStage = stageById(newStage);
  deal.qualified = isQualified(deal) || newStage !== "initial";
  deal.quoted = isQuoted(deal) || ["proposal", "negotiation", "signed"].includes(newStage);
  deal.stage = newStage;
  deal.updatedAt = TODAY;
  if (newStage === "signed") {
    deal.closeDate = TODAY;
    deal.expected = TODAY;
  } else {
    deal.closeDate = null;
    if (deal.expected <= TODAY) deal.expected = "2027-02-28";
  }
  deal.activities = deal.activities || [];
  deal.activities.unshift({ date: `${formatDate(TODAY)} ${currentTimeLabel()}`, text: `商机阶段由「${oldStage.name}」调整为「${nextStage.name}」，${newStage === "signed" ? `${formatMoney(deal.amount)}已计入签约总业绩。` : "经营指标与加权预测已同步重算。"}`, author: "林若岚" });
  saveDeals();
  state.page = 1;
  renderAll();
  if (state.activeDealId === deal.id && !$("#drawerBackdrop").hidden) renderDrawer(deal.id);
  showToast(newStage === "signed" ? "签约业绩已更新" : "商机阶段已更新", `${deal.company} · ${deal.project} 已由「${oldStage.name}」推进至「${nextStage.name}」。`, newStage === "signed" ? "signed" : "");
}

function renderDrawer(id) {
  const deal = deals.find(item => item.id === Number(id));
  if (!deal) return;
  const stage = stageById(deal.stage);
  const isSigned = deal.stage === "signed";
  state.activeDealId = deal.id;
  $("#drawerContent").innerHTML = `
    <header class="drawer-header ${isSigned ? "signed" : ""}">
      <button class="icon-btn drawer-close" data-close-drawer aria-label="关闭商机详情">${icon("close")}</button>
      <div class="drawer-company">${escapeHTML(deal.company)} · ${escapeHTML(deal.industry)}</div>
      <h2 id="drawerTitle">${escapeHTML(deal.project)}</h2>
      <div class="drawer-amount">${formatMoney(deal.amount)}</div>
      <span class="drawer-stage-badge ${isSigned ? "signed" : ""}"><i></i>${stage.name}${isSigned && deal.amount >= 40 ? " · 重点签约大单" : ` · 成交概率 ${Math.round(stage.probability * 100)}%`}</span>
    </header>
    <div class="drawer-body">
      <div class="drawer-info-grid">
        <div class="drawer-info-item"><span>客户联系人</span><strong>${escapeHTML(deal.contact)}</strong></div>
        <div class="drawer-info-item"><span>商机负责人</span><strong>${escapeHTML(deal.owner)}</strong></div>
        <div class="drawer-info-item"><span>${isSigned ? "实际签约日期" : "预计签约日期"}</span><strong>${formatDate(isSigned ? deal.closeDate : deal.expected)}</strong></div>
        <div class="drawer-info-item"><span>最近更新</span><strong>${formatDate(deal.updatedAt)}</strong></div>
      </div>
      <section class="drawer-section"><h3>${icon("target")}下一步行动</h3><div class="next-action-box">${escapeHTML(deal.nextStep)}</div></section>
      <section class="drawer-section"><h3>${icon("kanban")}更新商机阶段</h3><div class="stage-update-row"><select id="drawerStageSelect" aria-label="商机阶段">${stageOptions(deal.stage)}</select><button class="btn btn-primary" data-save-drawer-stage="${deal.id}">保存阶段</button></div><p class="stage-help">保存后，顶部总业绩、达成率、图表、看板与明细将同步更新。</p></section>
      <section class="drawer-section"><h3>${icon("note")}跟进记录</h3><div class="timeline">${(deal.activities || []).map(item => `<div class="timeline-item"><p>${escapeHTML(item.text)}</p><span>${escapeHTML(item.date)} · ${escapeHTML(item.author)}</span></div>`).join("")}</div></section>
      <section class="drawer-section"><h3>${icon("plus")}补充一次跟进</h3><textarea class="followup-textarea" id="followupNote" placeholder="记录客户反馈、已确认事项或下一步安排…"></textarea><div class="followup-actions"><span>记录人：林若岚 · ${formatDate(TODAY)}</span><button class="btn btn-secondary" data-add-followup="${deal.id}">保存跟进</button></div></section>
    </div>`;
}

function openDrawer(id) {
  lastFocusedElement = document.activeElement;
  renderDrawer(id);
  $("#drawerBackdrop").hidden = false;
  document.body.style.overflow = "hidden";
  $("#notificationPanel").hidden = true;
  setTimeout(() => $("[data-close-drawer]")?.focus(), 40);
}

function closeDrawer() {
  $("#drawerBackdrop").hidden = true;
  state.activeDealId = null;
  document.body.style.overflow = "";
  lastFocusedElement?.focus?.();
}

function openModal(id) {
  lastFocusedElement = document.activeElement;
  const modal = $(`#${id}`);
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  if (id === "newDealModal") {
    $("#newStage").value = state.stage === "all" ? "initial" : state.stage;
    setTimeout(() => $("#newCompany")?.focus(), 40);
  }
}

function closeModal(id) {
  const modal = $(`#${id}`);
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  if (id === "chartModal" && expandedChart) {
    expandedChart.dispose();
    expandedChart = null;
    expandedType = null;
  }
  lastFocusedElement?.focus?.();
}

function showToast(title, message, type = "") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "signed" ? "signed-toast" : type === "error" ? "error-toast" : ""}`;
  toast.innerHTML = `<span class="toast-icon">${icon(type === "error" ? "info" : "check")}</span><div><strong>${escapeHTML(title)}</strong><p>${escapeHTML(message)}</p></div>`;
  $("#toastRegion").appendChild(toast);
  setTimeout(() => {
    toast.classList.add("removing");
    setTimeout(() => toast.remove(), 220);
  }, 3600);
}

function openExpandedChart(type) {
  if (typeof echarts === "undefined") return;
  expandedType = type;
  $("#chartModalTitle").textContent = type === "trend" ? "业绩趋势" : "结构洞察";
  $("#chartModalSubtitle").textContent = `${TIME_RANGES[state.timeRange].label} · ${state.dimension === "industry" && type === "structure" ? "行业占比" : state.dimension === "stage" && type === "structure" ? "阶段占比" : type === "structure" ? "负责人排名" : state.trendMode === "monthly" ? "周期趋势" : "累计趋势"}`;
  openModal("chartModal");
  requestAnimationFrame(() => {
    expandedChart = echarts.init($("#expandedChart"), null, { renderer: "canvas" });
    expandedChart.setOption(type === "trend" ? getTrendOption(true) : getStructureOption(true), true);
  });
}

const INFO_CONTENT = {
  definitions: `
    <p>所有金额均以人民币万元计，页面各模块使用同一筛选口径。拖动看板卡片、修改表格阶段或新增商机后，指标会立即重算。</p>
    <div class="definition-list">
      <div class="definition-row"><strong>签约总业绩</strong><span>当前筛选范围内，阶段为「已签约」的商机金额合计；移出已签约后会相应扣减。</span></div>
      <div class="definition-row"><strong>在途商机规模</strong><span>初步接洽、方案报价与商务谈判三个阶段的商机金额合计，不含已签约。</span></div>
      <div class="definition-row"><strong>加权预测金额</strong><span>初步接洽按 20%、方案报价按 45%、商务谈判按 75% 折算，已签约不重复计入。</span></div>
      <div class="definition-row"><strong>目标达成率</strong><span>签约总业绩 ÷ 当前统计周期目标。年度目标为 ¥320万，下半年为 ¥170万，第四季度为 ¥100万，12月为 ¥55万。</span></div>
      <div class="definition-row"><strong>有效商机与已报价</strong><span>有效商机为已确认需求并继续推进的客户；已报价为当前处于方案报价、商务谈判、已签约，或历史上已递交报价的客户。</span></div>
      <div class="definition-row"><strong>漏斗转化率</strong><span>各环节数量与客户跟进列表使用同一筛选结果。宽度按各环节客户数 ÷ 线索数绘制；相邻环节转化率的分母为零时显示“—”。</span></div>
      <div class="definition-row"><strong>同比与环比</strong><span>同比对照上年同期经营口径，环比对照上一统计周期；达成率使用百分点差值，其余指标使用变化率。</span></div>
    </div>
    <div class="info-callout">趋势图点击月份或周区间后，KPI、结构图、阶段看板和明细表会联动到该周期；再次点击同一数据点即可取消。</div>`,
  shortcuts: `
    <p>键盘操作可用于快速查找与录入，输入框编辑期间不会触发字母快捷键。</p>
    <div class="shortcut-grid">
      <div class="shortcut-item"><span>聚焦商机搜索</span><kbd>⌘ / Ctrl + K</kbd></div>
      <div class="shortcut-item"><span>新建商机</span><kbd>N</kbd></div>
      <div class="shortcut-item"><span>关闭弹窗或抽屉</span><kbd>Esc</kbd></div>
      <div class="shortcut-item"><span>打开选中的商机卡片</span><kbd>Enter</kbd></div>
    </div>
    <div class="info-callout">手机端不支持拖拽时，可使用商机卡片底部的阶段选择框，或打开详情后保存新阶段。</div>`,
  privacy: `
    <p>企业名称为化名。</p>
    <div class="definition-list">
      <div class="definition-row"><strong>数据保存位置</strong><span>新增商机、阶段调整与跟进记录仅保存在当前浏览器的本地存储中，不会自动上传或同步到其他设备。</span></div>
      <div class="definition-row"><strong>导出内容</strong><span>导出操作仅将当前筛选结果生成中文 CSV 文件，文件由浏览器直接下载到本机。</span></div>
      <div class="definition-row"><strong>恢复说明</strong><span>清除此页面的浏览器站点数据后，本地修改会被移除，再次打开时恢复为初始账套。</span></div>
    </div>`
};

function openInfo(key) {
  const titles = { definitions: "指标与数据口径", shortcuts: "键盘与移动端操作", privacy: "记录管理" };
  $("#infoModalTitle").textContent = titles[key] || "使用帮助";
  $("#infoModalContent").innerHTML = INFO_CONTENT[key] || INFO_CONTENT.definitions;
  openModal("infoModal");
}

function exportCsv() {
  const list = sortDeals(getFilteredDeals());
  if (!list.length) {
    showToast("暂无可导出记录", "请先清除部分筛选条件，再导出商机明细。", "error");
    return;
  }
  const headers = ["企业名称", "项目名称", "所属行业", "负责人", "商机金额（万元）", "当前阶段", "成交概率", "预计或实际签约日期", "客户联系人", "下一步行动", "最近更新"];
  const rows = list.map(deal => [deal.company, deal.project, deal.industry, deal.owner, deal.amount, stageById(deal.stage).name, `${Math.round(stageById(deal.stage).probability * 100)}%`, deal.stage === "signed" ? deal.closeDate : deal.expected, deal.contact, deal.nextStep, deal.updatedAt]);
  const csv = [headers, ...rows].map(row => row.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `衡策商机明细-${TODAY}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("中文明细已导出", `已按当前筛选条件导出 ${list.length} 条商机记录。`);
}

function validateNewDeal() {
  const rules = [
    { id: "newCompany", message: "请输入企业中文名称。" },
    { id: "newProject", message: "请输入项目名称。" },
    { id: "newAmount", message: "请输入 1—10000 之间的商机金额。", validate: value => Number(value) >= 1 && Number(value) <= 10000 },
    { id: "newContact", message: "请输入客户联系人及职务。" },
    { id: "newNextStep", message: "请写清下一步行动，便于团队继续推进。" }
  ];
  let firstInvalid = null;
  rules.forEach(rule => {
    const input = $(`#${rule.id}`);
    const valid = input.value.trim() && (!rule.validate || rule.validate(input.value));
    input.closest(".form-field").classList.toggle("invalid", !valid);
    $(`[data-error-for="${rule.id}"]`).textContent = valid ? "" : rule.message;
    if (!valid && !firstInvalid) firstInvalid = input;
  });
  firstInvalid?.focus();
  return !firstInvalid;
}

function createDeal(event) {
  event.preventDefault();
  if (!validateNewDeal()) return;
  const stage = $("#newStage").value;
  const id = Math.max(...deals.map(deal => Number(deal.id)), 0) + 1;
  const company = $("#newCompany").value.trim();
  const project = $("#newProject").value.trim();
  const owner = $("#newOwner").value;
  const nextStep = $("#newNextStep").value.trim();
  const newDeal = {
    id, company, project,
    industry: $("#newIndustry").value,
    owner, stage,
    qualified: stage !== "initial",
    quoted: stage !== "initial",
    amount: Number($("#newAmount").value),
    expected: stage === "signed" ? TODAY : $("#newExpected").value,
    closeDate: stage === "signed" ? TODAY : null,
    createdAt: TODAY, updatedAt: TODAY,
    contact: $("#newContact").value.trim(), nextStep,
    activities: [{ date: `${formatDate(TODAY)} ${currentTimeLabel()}`, text: `创建「${company} · ${project}」商机，当前阶段为${stageById(stage).name}。下一步：${nextStep}`, author: owner }]
  };
  deals.push(newDeal);
  saveDeals();
  state.timeRange = "year";
  state.stage = "all";
  state.query = "";
  state.industry = "all";
  state.owner = "all";
  state.sortBy = "updatedDesc";
  state.selectedBucket = null;
  state.page = 1;
  $("#newDealForm").reset();
  $$(".form-field.invalid").forEach(field => field.classList.remove("invalid"));
  $$(".field-error").forEach(error => { error.textContent = ""; });
  populateFilters();
  syncControls();
  closeModal("newDealModal");
  renderAll();
  showToast(stage === "signed" ? "签约商机已计入业绩" : "新商机已加入看板", `${company} · ${project} · ${formatMoney(newDeal.amount)}，全页经营数据已同步更新。`, stage === "signed" ? "signed" : "");
  setTimeout(() => $("#pipeline").scrollIntoView({ behavior: "smooth", block: "start" }), 120);
}

function addFollowup(id) {
  const note = $("#followupNote").value.trim();
  if (!note) {
    showToast("请先填写跟进内容", "可记录客户反馈、已确认事项或下一步安排。", "error");
    $("#followupNote").focus();
    return;
  }
  const deal = deals.find(item => item.id === Number(id));
  if (!deal) return;
  deal.activities = deal.activities || [];
  deal.activities.unshift({ date: `${formatDate(TODAY)} ${currentTimeLabel()}`, text: note, author: "林若岚" });
  deal.updatedAt = TODAY;
  saveDeals();
  renderAll();
  renderDrawer(deal.id);
  showToast("跟进记录已保存", `${deal.company}的最近更新时间和跟进时间线已同步。`);
}

function toggleSidebar(open) {
  $("#sidebar").classList.toggle("mobile-open", open);
  $("#sidebarOverlay").hidden = !open;
}

function closeNotifications() {
  $("#notificationPanel").hidden = true;
  $("#notificationBtn").setAttribute("aria-expanded", "false");
}

function bindEvents() {
  $("#timeRange").addEventListener("change", event => {
    state.timeRange = event.target.value;
    state.selectedBucket = null;
    state.page = 1;
    renderAll();
  });
  $("#industryFilter").addEventListener("change", event => {
    state.industry = event.target.value;
    state.page = 1;
    renderAll();
  });
  $("#ownerFilter").addEventListener("change", event => {
    state.owner = event.target.value;
    state.page = 1;
    renderAll();
  });
  $("#sortBy").addEventListener("change", event => {
    state.sortBy = event.target.value;
    state.page = 1;
    renderTable(getFilteredDeals());
  });
  $$('[data-search]').forEach(input => input.addEventListener("input", event => {
    state.query = event.target.value;
    state.page = 1;
    $$('[data-search]').forEach(other => { if (other !== event.target) other.value = state.query; });
    clearTimeout(searchRenderTimer);
    searchRenderTimer = setTimeout(() => renderAll({ animateCharts: false }), 140);
  }));
  $("#prevPage").addEventListener("click", () => { if (state.page > 1) { state.page--; renderTable(getFilteredDeals()); } });
  $("#nextPage").addEventListener("click", () => {
    const pages = Math.ceil(getFilteredDeals().length / state.pageSize);
    if (state.page < pages) { state.page++; renderTable(getFilteredDeals()); }
  });
  $("#mobileFilterToggle").addEventListener("click", () => {
    const toolbar = $(".table-toolbar");
    const open = toolbar.classList.toggle("filters-open");
    $("#mobileFilterToggle").setAttribute("aria-expanded", String(open));
    $("#mobileFilterToggle span").textContent = open ? "收起筛选与排序" : "筛选与排序";
  });
  $("#newDealForm").addEventListener("submit", createDeal);
  $$("#newDealForm input, #newDealForm textarea").forEach(input => input.addEventListener("input", () => {
    input.closest(".form-field").classList.remove("invalid");
    const error = $(`[data-error-for="${input.id}"]`);
    if (error) error.textContent = "";
  }));
  $("#mobileMenuBtn").addEventListener("click", () => toggleSidebar(true));
  $("#sidebarOverlay").addEventListener("click", () => toggleSidebar(false));
  $("#notificationBtn").addEventListener("click", event => {
    event.stopPropagation();
    const panel = $("#notificationPanel");
    panel.hidden = !panel.hidden;
    $("#notificationBtn").setAttribute("aria-expanded", String(!panel.hidden));
  });
  $("#notificationPanel").addEventListener("click", event => event.stopPropagation());
  document.addEventListener("click", () => closeNotifications());
  $("#markAllRead").addEventListener("click", () => {
    state.notificationsRead = true;
    $("#notificationPanel").classList.add("read");
    $("#notificationBadge").hidden = true;
    $("#notificationSummary").textContent = "全部已读";
    $("#markAllRead").disabled = true;
    $("#notificationBtn").setAttribute("aria-label", "查看业务提醒，全部已读");
  });
  $("#exportSidebarBtn").addEventListener("click", exportCsv);
  $("#exportTableBtn").addEventListener("click", exportCsv);
  $("#dataDefinitionBtn").addEventListener("click", () => openInfo("definitions"));
  $("#clearAllFilters").addEventListener("click", () => clearFilters(true));
  $("#emptyClearBtn").addEventListener("click", () => clearFilters(true));

  document.addEventListener("click", event => {
    const focusSignedButton = event.target.closest("[data-focus-signed]");
    if (focusSignedButton) {
      state.stage = "signed";
      state.page = 1;
      syncControls();
      renderAll();
      $("#details").scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "start" });
      return;
    }
    const newButton = event.target.closest("[data-open-new]");
    if (newButton) { openModal("newDealModal"); return; }
    const closeButton = event.target.closest("[data-close-modal]");
    if (closeButton) { closeModal(closeButton.dataset.closeModal); return; }
    const infoButton = event.target.closest("[data-info]");
    if (infoButton) { openInfo(infoButton.dataset.info); return; }
    const toggleStageButton = event.target.closest("[data-toggle-stage]");
    if (toggleStageButton) {
      const stageId = toggleStageButton.dataset.toggleStage;
      if (state.expandedStages.has(stageId)) state.expandedStages.delete(stageId);
      else state.expandedStages.add(stageId);
      renderBoard(getFilteredDeals());
      return;
    }
    const stageButton = event.target.closest("[data-stage-filter]");
    if (stageButton) {
      state.stage = stageButton.dataset.stageFilter;
      state.page = 1;
      syncControls();
      renderAll();
      return;
    }
    const trendButton = event.target.closest("[data-trend-mode]");
    if (trendButton) {
      state.trendMode = trendButton.dataset.trendMode;
      $$('[data-trend-mode]').forEach(button => button.classList.toggle("active", button === trendButton));
      renderCharts();
      return;
    }
    const dimensionButton = event.target.closest("[data-dimension]");
    if (dimensionButton) {
      state.dimension = dimensionButton.dataset.dimension;
      $$('[data-dimension]').forEach(button => button.classList.toggle("active", button === dimensionButton));
      renderCharts();
      return;
    }
    const expandButton = event.target.closest("[data-expand-chart]");
    if (expandButton) { openExpandedChart(expandButton.dataset.expandChart); return; }
    const openDealButton = event.target.closest("[data-open-deal]");
    if (openDealButton) { openDrawer(openDealButton.dataset.openDeal); return; }
    const notificationDeal = event.target.closest("[data-notification-deal]");
    if (notificationDeal) { openDrawer(notificationDeal.dataset.notificationDeal); return; }
    const closeDrawerButton = event.target.closest("[data-close-drawer]");
    if (closeDrawerButton) { closeDrawer(); return; }
    const saveStageButton = event.target.closest("[data-save-drawer-stage]");
    if (saveStageButton) { updateDealStage(saveStageButton.dataset.saveDrawerStage, $("#drawerStageSelect").value); return; }
    const followupButton = event.target.closest("[data-add-followup]");
    if (followupButton) { addFollowup(followupButton.dataset.addFollowup); return; }
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) { state.page = Number(pageButton.dataset.page); renderTable(getFilteredDeals()); return; }
    const clearFilterButton = event.target.closest("[data-clear-filter]");
    if (clearFilterButton) {
      const key = clearFilterButton.dataset.clearFilter;
      if (key === "query") state.query = "";
      if (key === "stage") state.stage = "all";
      if (key === "industry") state.industry = "all";
      if (key === "owner") state.owner = "all";
      if (key === "bucket") state.selectedBucket = null;
      state.page = 1;
      syncControls();
      renderAll();
      return;
    }
    const structureButton = event.target.closest("[data-structure-name]");
    if (structureButton) { applyStructureFilter(structureButton.dataset.structureName); return; }
    const nav = event.target.closest("[data-nav]");
    if (nav) {
      $$(".nav-item[data-nav]").forEach(item => item.classList.toggle("active", item.dataset.nav === nav.dataset.nav));
      toggleSidebar(false);
      return;
    }
    const card = event.target.closest(".deal-card");
    if (card && !event.target.closest("select, button")) openDrawer(card.dataset.dealId);
  });

  document.addEventListener("change", event => {
    const cardStage = event.target.closest("[data-card-stage]");
    if (cardStage) { updateDealStage(cardStage.dataset.cardStage, cardStage.value); return; }
    const tableStage = event.target.closest("[data-table-stage]");
    if (tableStage) updateDealStage(tableStage.dataset.tableStage, tableStage.value);
  });

  $$(".modal-backdrop").forEach(backdrop => backdrop.addEventListener("mousedown", event => {
    if (event.target === backdrop) closeModal(backdrop.id);
  }));
  $("#drawerBackdrop").addEventListener("mousedown", event => {
    if (event.target === $("#drawerBackdrop")) closeDrawer();
  });

  const board = $("#kanbanBoard");
  board.addEventListener("dragstart", event => {
    const card = event.target.closest(".deal-card");
    if (!card) return;
    draggedDealId = card.dataset.dealId;
    card.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", draggedDealId);
  });
  board.addEventListener("dragend", event => {
    event.target.closest(".deal-card")?.classList.remove("dragging");
    $$(".kanban-column").forEach(column => column.classList.remove("drag-over"));
    draggedDealId = null;
  });
  board.addEventListener("dragover", event => {
    const column = event.target.closest("[data-stage-drop]");
    if (!column) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    $$(".kanban-column").forEach(item => item.classList.toggle("drag-over", item === column));
  });
  board.addEventListener("drop", event => {
    const column = event.target.closest("[data-stage-drop]");
    if (!column) return;
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain") || draggedDealId;
    updateDealStage(id, column.dataset.stageDrop);
  });

  document.addEventListener("keydown", event => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      const search = $("[data-search]");
      $("#pipeline").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => search.focus(), 250);
    } else if (!typing && event.key.toLowerCase() === "n" && $$(".modal-backdrop:not([hidden]), .drawer-backdrop:not([hidden])").length === 0) {
      event.preventDefault();
      openModal("newDealModal");
    } else if (event.key === "Escape") {
      if (!$("#chartModal").hidden) closeModal("chartModal");
      else if (!$("#infoModal").hidden) closeModal("infoModal");
      else if (!$("#newDealModal").hidden) closeModal("newDealModal");
      else if (!$("#drawerBackdrop").hidden) closeDrawer();
      else { closeNotifications(); toggleSidebar(false); }
    } else if (event.key === "Enter" && document.activeElement?.classList.contains("deal-card")) {
      openDrawer(document.activeElement.dataset.dealId);
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      trendChart?.resize();
      structureChart?.resize();
      expandedChart?.resize();
      const visibleStages = state.stage === "all" ? STAGES : STAGES.filter(stage => stage.id === state.stage);
      $("#kanbanBoard").style.gridTemplateColumns = window.innerWidth > 960 ? `repeat(${visibleStages.length}, minmax(0, 1fr))` : "";
      renderBoard(getFilteredDeals());
    }, 120);
  });
}

populateFilters();
syncControls();
bindEvents();
renderAll();
