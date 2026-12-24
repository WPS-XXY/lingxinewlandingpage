/* ============================================================
   云枢工程运营台 · 交互脚本（2.7 任务工作区）
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 基础常量 ---------- */

  var TODAY = new Date(2026, 11, 22, 9, 30, 0);
  var demoClock = new Date(2026, 11, 22, 9, 30, 0);
  var PAGE_SIZE = 8;
  var STATUS_LABEL = { blocked: "阻塞", processing: "处理中", closed: "已闭环" };
  var STATUS_CLASS = { blocked: "badge--blocked", processing: "badge--processing", closed: "badge--closed" };
  var STATUS_ORDER = { blocked: 0, processing: 1, closed: 2 };
  var PRIORITY_ORDER = { "高": 0, "中": 1, "低": 2 };
  var TYPE_COLORS = {
    "设备故障": "#0369A1",
    "质量偏差": "#0E7490",
    "工艺参数": "#475569",
    "物料齐套": "#64748B",
    "能源供给": "#94A3B8"
  };

  var OWNERS = [
    { name: "陈立", dept: "设备动力部", role: "设备工程师" },
    { name: "周敏", dept: "质量工艺部", role: "质量工程师" },
    { name: "李海峰", dept: "制造工程部", role: "工艺工程师" },
    { name: "王静", dept: "供应链管理部", role: "物料计划员" },
    { name: "赵磊", dept: "设备动力部", role: "维修班长" }
  ];

  var PROJECTS = [
    { code: "P-01", name: "M23 新能源客车总装线技改", milestone: "总装线联调", progress: 72, due: "2027-01-16", status: "按期" },
    { code: "P-02", name: "H6 白车身焊装线产能提升", milestone: "机器人工作站改造", progress: 58, due: "2027-01-09", status: "风险" },
    { code: "P-03", name: "涂装二线废气治理改造", milestone: "烘房燃烧器更换", progress: 46, due: "2026-12-31", status: "风险" },
    { code: "P-04", name: "冲压车间 2400T 压机产线搬迁", milestone: "液压站管路恢复", progress: 81, due: "2026-12-28", status: "按期" },
    { code: "P-05", name: "电池包线二期扩产", milestone: "末端检测节拍提升", progress: 64, due: "2027-01-23", status: "按期" },
    { code: "P-06", name: "焊装车间机器人工作站改造", milestone: "3 号伺服系统复装", progress: 39, due: "2027-01-30", status: "阻塞" }
  ];

  var INITIAL_RECORDS = [
    {
      id: "AH-2612-018",
      description: "涂装二线烘干室温度漂移，面漆色差 ΔE 超差",
      project: "P-03",
      projectLine: "涂装二线 · 烘干工段",
      type: "设备故障",
      priority: "高",
      department: "设备动力部",
      owner: "陈立",
      due: "2026-12-24",
      status: "blocked",
      createdAt: "2026-12-18 08:42",
      closedAt: null,
      durationHours: null,
      impact: "涂装二线停线 35 分钟，日排产减少 12 台，H6 白车身交付存在顺延风险。",
      rootCause: "烘干室燃烧器比例阀反馈异常，温控回路出现 12℃ 周期性漂移。",
      tempAction: "已切换备用燃烧器，色差抽检加严至每 30 分钟一次，并记录烘干室温度曲线。",
      finalAction: "待比例阀备件到厂后更换，并增加温控回路冗余监测，计划 12月26日前完成。",
      timeline: [
        { time: "2026-12-18 08:42", title: "异常上报", text: "涂装二线巡检发现面漆色差 ΔE 超差，系统自动生成工单。" },
        { time: "2026-12-18 09:10", title: "临时措施确认", text: "切换备用燃烧器，色差抽检加严至每 30 分钟一次。" },
        { time: "2026-12-19 14:30", title: "根因初判", text: "设备动力部判定燃烧器比例阀反馈异常，备件预计 12月24日到厂。" }
      ]
    },
    {
      id: "AH-2612-017",
      description: "总装线拧紧枪扭矩标定超差，存在紧固质量风险",
      project: "P-01",
      projectLine: "总装线 · 底盘合装工位",
      type: "质量偏差",
      priority: "高",
      department: "质量工艺部",
      owner: "周敏",
      due: "2026-12-23",
      status: "processing",
      createdAt: "2026-12-19 10:15",
      closedAt: null,
      durationHours: null,
      impact: "3 台车身关键扭矩点超差，已隔离复检，影响总装线排产 2 小时。",
      rootCause: "拧紧枪伺服控制器参数漂移，标定周期超过 3 个月未校准。",
      tempAction: "更换备用拧紧枪，对当班 42 台车身关键扭矩点执行 100% 复检。",
      finalAction: "将拧紧枪标定周期由 3 个月缩短至 6 周，并在设备管理系统增加到期提醒。",
      timeline: [
        { time: "2026-12-19 10:15", title: "异常上报", text: "底盘合装工位扭矩曲线出现离散，当班质量员上报。" },
        { time: "2026-12-19 10:40", title: "临时措施确认", text: "更换备用拧紧枪，关键扭矩点 100% 复检。" },
        { time: "2026-12-19 15:20", title: "根因确认", text: "伺服控制器参数漂移，需在下次停机窗口重新标定。" }
      ]
    },
    {
      id: "AH-2612-016",
      description: "冲压 2400T 压机液压站压力波动，模具回程异常",
      project: "P-04",
      projectLine: "冲压车间 · 2400T 压机",
      type: "设备故障",
      priority: "中",
      department: "设备动力部",
      owner: "赵磊",
      due: "2026-12-26",
      status: "processing",
      createdAt: "2026-12-17 14:30",
      closedAt: null,
      durationHours: null,
      impact: "模具回程节拍增加 4 秒/次，小时产量下降 8%，模具存在异常磨损风险。",
      rootCause: "液压站比例溢流阀阀芯磨损，压力反馈信号出现周期性波动。",
      tempAction: "压机运行速度降低 10%，模具导柱润滑频次由每班 1 次增加至每 2 小时 1 次。",
      finalAction: "更换比例溢流阀阀芯，并增加液压站压力在线监测，计划 12月26日前完成。",
      timeline: [
        { time: "2026-12-17 14:30", title: "异常上报", text: "压机操作工发现回程异常，设备点检系统自动报警。" },
        { time: "2026-12-17 15:05", title: "临时措施确认", text: "降速运行并增加导柱润滑，安排夜班持续观察。" },
        { time: "2026-12-18 09:30", title: "根因确认", text: "比例溢流阀阀芯磨损，需更换备件。" }
      ]
    },
    {
      id: "AH-2612-015",
      description: "电池包线末端检测节拍低于设计值 12 秒/台",
      project: "P-05",
      projectLine: "电池包线 · 末端检测",
      type: "工艺参数",
      priority: "中",
      department: "制造工程部",
      owner: "李海峰",
      due: "2026-12-27",
      status: "closed",
      createdAt: "2026-12-12 09:20",
      closedAt: "2026-12-12 23:50",
      durationHours: 14.5,
      impact: "单班产能减少 36 台，影响电池包线二期爬产计划。",
      rootCause: "检测工装定位销磨损，导致视觉对位重复拍摄。",
      tempAction: "增加一名操作员手动辅助对位，节拍恢复至 78 秒/台。",
      finalAction: "更换定位销组件并优化视觉对位算法，节拍稳定在 66 秒/台。",
      timeline: [
        { time: "2026-12-12 09:20", title: "异常上报", text: "末端检测节拍持续低于设计值，制造工程部介入。" },
        { time: "2026-12-12 11:10", title: "临时措施确认", text: "增加手动辅助对位，优先保障当班交付。" },
        { time: "2026-12-12 23:50", title: "验证闭环", text: "更换定位销并优化算法，连续 3 批节拍稳定在 66 秒/台。" }
      ]
    },
    {
      id: "AH-2612-014",
      description: "焊装机器人工作站 3 号伺服电机过热报警",
      project: "P-06",
      projectLine: "焊装车间 · 机器人工作站",
      type: "设备故障",
      priority: "高",
      department: "设备动力部",
      owner: "赵磊",
      due: "2026-12-21",
      status: "blocked",
      createdAt: "2026-12-15 16:05",
      closedAt: null,
      durationHours: null,
      impact: "工作站降速运行，白车身焊装节拍下降 6%，夜班存在停线风险。",
      rootCause: "伺服电机冷却风扇轴承卡滞，绕组温升超过 85℃。",
      tempAction: "切换备用机器人工作站，降速运行并加强温度巡检。",
      finalAction: "更换伺服电机冷却风扇与轴承，备件预计今日 16:30 到厂。",
      timeline: [
        { time: "2026-12-15 16:05", title: "异常上报", text: "机器人工作站 3 号伺服电机过热报警，触发降速。" },
        { time: "2026-12-15 16:30", title: "临时措施确认", text: "切换备用工作站，安排夜班每 2 小时记录绕组温度。" },
        { time: "2026-12-20 11:15", title: "备件跟进", text: "冷却风扇与轴承备件预计今日 16:30 到厂。" }
      ]
    },
    {
      id: "AH-2612-013",
      description: "涂装前处理脱脂槽浓度低于工艺窗口",
      project: "P-03",
      projectLine: "涂装二线 · 前处理",
      type: "工艺参数",
      priority: "中",
      department: "质量工艺部",
      owner: "周敏",
      due: "2026-12-28",
      status: "closed",
      createdAt: "2026-12-11 11:40",
      closedAt: "2026-12-11 20:40",
      durationHours: 9.0,
      impact: "前处理除油效果下降，电泳漆膜出现轻微缩孔，已隔离 18 台车身。",
      rootCause: "脱脂剂补加泵流量计堵塞，实际补加量低于设定值 22%。",
      tempAction: "手动补加脱脂剂至工艺窗口上限，槽液浓度检测频次由每班 1 次增加至每 2 小时 1 次。",
      finalAction: "更换流量计并增加补加量低报警，已连续 3 天稳定在工艺窗口。",
      timeline: [
        { time: "2026-12-11 11:40", title: "异常上报", text: "前处理巡检发现脱脂槽浓度低于工艺下限。" },
        { time: "2026-12-11 13:00", title: "临时措施确认", text: "手动补加脱脂剂，隔离可疑车身并复检漆膜。" },
        { time: "2026-12-11 20:40", title: "验证闭环", text: "更换流量计，浓度连续 3 次检测合格。" }
      ]
    },
    {
      id: "AH-2612-012",
      description: "总装线内饰工位物料齐套率不足，影响排产",
      project: "P-01",
      projectLine: "总装线 · 内饰装配工位",
      type: "物料齐套",
      priority: "高",
      department: "供应链管理部",
      owner: "王静",
      due: "2026-12-21",
      status: "closed",
      createdAt: "2026-12-14 07:55",
      closedAt: "2026-12-15 09:55",
      durationHours: 26.0,
      impact: "齐套率降至 82%，两个班次停线 47 分钟，影响 M23 客车交付。",
      rootCause: "仪表台总成供应商发货延迟，线边安全库存低于 4 小时。",
      tempAction: "调拨线边库存并启用替代供应商，齐套率回升至 96%。",
      finalAction: "将仪表台总成安全库存由 4 小时提升至 12 小时，供应商每日两次同步发货计划。",
      timeline: [
        { time: "2026-12-14 07:55", title: "异常上报", text: "内饰工位齐套率跌破 85%，触发缺料预警。" },
        { time: "2026-12-14 08:20", title: "临时措施确认", text: "调拨线边库存，启用替代供应商补货。" },
        { time: "2026-12-15 09:55", title: "验证闭环", text: "齐套率回升至 96%，安全库存策略完成调整。" }
      ]
    },
    {
      id: "AH-2612-011",
      description: "H6 侧围外板焊装夹具定位块裂纹，备件待修复",
      project: "P-02",
      projectLine: "H6 白车身焊装线 · 侧围焊接工位",
      type: "设备故障",
      priority: "高",
      department: "设备动力部",
      owner: "陈立",
      due: "2026-12-25",
      status: "closed",
      createdAt: "2026-12-13 15:10",
      closedAt: "2026-12-14 22:40",
      durationHours: 31.5,
      impact: "侧围焊接工位停用 2 天，侧围外板库存仅够 1.5 天，存在停线风险。",
      rootCause: "夹具定位块热处理硬度不足，长期承受交变载荷产生裂纹。",
      tempAction: "启用备用夹具定位块，侧围焊接工位节拍下降 18%，优先保障白车身下线。",
      finalAction: "对定位块进行激光熔覆修复并增加表面硬度检测，已恢复原焊接节拍。",
      timeline: [
        { time: "2026-12-13 15:10", title: "异常上报", text: "侧围焊接工位点检发现夹具定位块裂纹，立即停用。" },
        { time: "2026-12-13 16:00", title: "临时措施确认", text: "启用备用定位块，工位节拍下降 18%，优先保障白车身下线。" },
        { time: "2026-12-14 22:40", title: "验证闭环", text: "激光熔覆修复完成，硬度检测合格并恢复原焊接节拍。" }
      ]
    },
    {
      id: "AH-2612-010",
      description: "电池包线激光焊接工装定位偏差 0.8 毫米",
      project: "P-05",
      projectLine: "电池包线 · 激光焊接",
      type: "工艺参数",
      priority: "中",
      department: "制造工程部",
      owner: "李海峰",
      due: "2026-12-29",
      status: "closed",
      createdAt: "2026-12-10 13:25",
      closedAt: "2026-12-11 01:25",
      durationHours: 12.0,
      impact: "焊缝偏移导致 12 件电池包气密性复检，返工工时增加 3.5 小时。",
      rootCause: "工装定位块磨损，重复定位精度由 ±0.2 毫米 下降至 ±0.8 毫米。",
      tempAction: "增加定位块补偿垫片，焊缝偏移控制在 0.3 毫米 内。",
      finalAction: "更换定位块并建立每 10 万件精度点检，已连续 5 批验证合格。",
      timeline: [
        { time: "2026-12-10 13:25", title: "异常上报", text: "激光焊接焊缝偏移，首件气密性复检不合格。" },
        { time: "2026-12-10 14:10", title: "临时措施确认", text: "增加补偿垫片，焊缝偏移控制在 0.3 毫米 内。" },
        { time: "2026-12-11 01:25", title: "验证闭环", text: "更换定位块，连续 5 批气密性检测合格。" }
      ]
    },
    {
      id: "AH-2612-009",
      description: "焊装线夹具气路泄漏，能耗与节拍异常",
      project: "P-06",
      projectLine: "焊装车间 · 焊装线夹具",
      type: "能源供给",
      priority: "低",
      department: "设备动力部",
      owner: "赵磊",
      due: "2026-12-30",
      status: "closed",
      createdAt: "2026-12-08 09:05",
      closedAt: "2026-12-09 03:35",
      durationHours: 18.5,
      impact: "压缩空气泄漏量约 12 立方米/小时，夹具动作节拍延长 1.2 秒。",
      rootCause: "夹具快换接头密封圈老化，气路存在 3 处泄漏点。",
      tempAction: "关闭不常用支路，使用检漏液标记泄漏点并临时包扎。",
      finalAction: "更换快换接头与密封圈，泄漏量降至 1.5 立方米/小时。",
      timeline: [
        { time: "2026-12-08 09:05", title: "异常上报", text: "能源管理平台发现焊装线压缩空气单耗异常。" },
        { time: "2026-12-08 10:30", title: "临时措施确认", text: "关闭不常用支路，标记 3 处泄漏点。" },
        { time: "2026-12-09 03:35", title: "验证闭环", text: "更换密封圈后泄漏量降至 1.5 立方米/小时。" }
      ]
    }
  ];

  var INITIAL_ACTIVITIES = [
    { time: "09:12", tone: "amber", title: "赵磊确认备用伺服电机到厂", text: "AH-2612-014 计划夜班复装，白班继续降速运行。", recordId: "AH-2612-014" },
    { time: "08:40", tone: "green", title: "周敏完成脱脂槽浓度闭环", text: "AH-2612-013 连续 3 天稳定在工艺窗口，根因对策已验证。", recordId: "AH-2612-013" },
    { time: "08:15", tone: "green", title: "王静解除内饰物料齐套阻塞", text: "AH-2612-012 齐套率回升至 96%，安全库存策略已调整。", recordId: "AH-2612-012" },
    { time: "昨天 16:50", tone: "green", title: "李海峰完成激光焊接工装永久对策", text: "AH-2612-010 连续 5 批验证合格，经验已沉淀至工艺案例库。", recordId: "AH-2612-010" },
    { time: "昨天 14:20", tone: "green", title: "赵磊完成夹具气路泄漏封堵", text: "AH-2612-009 泄漏量由 12 降至 1.5 立方米/小时。", recordId: "AH-2612-009" }
  ];

  /* ---------- 状态 ---------- */

  var state = {
    records: clone(INITIAL_RECORDS),
    activities: clone(INITIAL_ACTIVITIES),
    selectedId: null,
    assignId: null,
    filters: {
      search: "",
      priority: "all",
      owner: "all",
      dept: "all",
      due: "all",
      sort: "due",
      sortDir: "asc",
      project: null,
      page: 1
    },
    range: 14,
    dim: "type",
    typeFilter: null,
    activeDay: null,
    fsMode: "trend"
  };

  var el = {};
  var trendChart = null;
  var mixChart = null;
  var fsChart = null;
  var lastFocus = null;
  var openModalEl = null;
  var searchTimer = null;
  var resizeTimer = null;
  var dragId = null;
  var pendingFocus = null;

  /* ---------- 工具函数 ---------- */

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function pad3(n) {
    return n < 10 ? "00" + n : n < 100 ? "0" + n : String(n);
  }

  function parseDate(value) {
    if (!value) return null;
    var parts = value.split(" ")[0].split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function parseDateTime(value) {
    if (!value) return null;
    var parts = value.split(" ");
    var dateParts = parts[0].split("-");
    var timeParts = (parts[1] || "00:00").split(":");
    return new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]), Number(timeParts[0]), Number(timeParts[1]));
  }

  function formatDate(value) {
    var d = parseDate(value);
    return d ? (d.getMonth() + 1) + "月" + d.getDate() + "日" : "—";
  }

  function formatDateLong(value) {
    var d = parseDate(value);
    return d ? d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日" : "—";
  }

  function formatDateTimeDisplay(value) {
    if (!value) return "—";
    var parts = value.split(" ");
    return formatDateLong(parts[0]) + (parts[1] ? " " + parts[1] : "");
  }

  function addDays(date, days) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function dayDiff(from, to) {
    var a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    var b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
    return Math.round((b - a) / 86400000);
  }

  function demoNow() {
    demoClock = new Date(demoClock.getTime() + 60000);
    return new Date(demoClock);
  }

  function formatDateTime(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function nowString() {
    return formatDateTime(demoNow());
  }

  function formatNumber(value, decimals) {
    return Number(value).toFixed(decimals || 0);
  }

  function projectByCode(code) {
    for (var i = 0; i < PROJECTS.length; i += 1) {
      if (PROJECTS[i].code === code) return PROJECTS[i];
    }
    return null;
  }

  function ownerByName(name) {
    for (var i = 0; i < OWNERS.length; i += 1) {
      if (OWNERS[i].name === name) return OWNERS[i];
    }
    return null;
  }

  function ownerName(record) {
    return record && record.owner ? record.owner : "待指派";
  }

  function ownerInitial(record) {
    var name = ownerName(record);
    return name === "待指派" ? "待" : name.charAt(0);
  }

  function recordById(id) {
    for (var i = 0; i < state.records.length; i += 1) {
      if (state.records[i].id === id) return state.records[i];
    }
    return null;
  }

  function isOverdue(record) {
    if (record.status === "closed") return false;
    var due = parseDate(record.due);
    return due && dayDiff(due, TODAY) > 0;
  }

  function overdueDays(record) {
    var due = parseDate(record.due);
    return due ? Math.max(0, dayDiff(due, TODAY)) : 0;
  }

  function badgeHtml(status) {
    return '<span class="badge ' + STATUS_CLASS[status] + '">' + STATUS_LABEL[status] + "</span>";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function scrollBehavior() {
    return prefersReducedMotion() ? "auto" : "smooth";
  }

  function animateNumber(node, to, decimals) {
    if (!node) return false;
    var from = Number(node.dataset.value || node.textContent || 0);
    var target = Number(to);
    if (from === target) {
      node.textContent = formatNumber(target, decimals);
      node.dataset.value = target;
      return false;
    }
    var start = null;
    var duration = 420;
    node.dataset.value = target;
    if (prefersReducedMotion()) {
      node.textContent = formatNumber(target, decimals);
      return true;
    }
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = from + (target - from) * eased;
      node.textContent = formatNumber(value, decimals);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    return true;
  }

  function pulse(node) {
    if (!node || !node.animate) return;
    if (prefersReducedMotion()) return;
    node.animate(
      [
        { transform: "scale(1)", color: "inherit" },
        { transform: "scale(1.06)", color: "#0369A1" },
        { transform: "scale(1)", color: "inherit" }
      ],
      { duration: 360, easing: "ease-out" }
    );
  }

  function toast(title, message, tone) {
    var region = el.toastRegion;
    if (!region) return;
    var node = document.createElement("div");
    node.className = "toast" + (tone ? " toast--" + tone : "");
    node.innerHTML = "<span aria-hidden=\"true\">" +
      "<svg width=\"16\" height=\"16\" style=\"flex:0 0 auto;margin-top:1px\">" +
      "<use href=\"#i-" + (tone === "success" ? "check" : tone === "warn" ? "clock" : tone === "danger" ? "alert" : "check") + "\"/>" +
      "</svg></span><span><strong>" + escapeHtml(title) + "</strong>" + escapeHtml(message) + "</span>";
    region.appendChild(node);
    setTimeout(function () {
      node.classList.add("is-leaving");
      setTimeout(function () { node.remove(); }, 220);
    }, 3600);
  }

  function copyText(text, title, message) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (ok) toast(title, message, "success");
      else toast("复制失败", "请手动选择工单编号复制。", "warn");
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        toast(title, message, "success");
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function sparkline(values, color) {
    var w = 62, h = 22;
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var range = max - min || 1;
    var points = values.map(function (v, i) {
      var x = (i / (values.length - 1)) * (w - 4) + 2;
      var y = h - 3 - ((v - min) / range) * (h - 7);
      return [x, y];
    });
    var line = points.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    var area = "2," + h + " " + line + " " + (w - 2) + "," + h;
    return "<svg viewBox=\"0 0 62 22\" preserveAspectRatio=\"none\" aria-hidden=\"true\">" +
      "<polygon points=\"" + area + "\" fill=\"" + color + "\" opacity=\".10\"></polygon>" +
      "<polyline points=\"" + line + "\" fill=\"none\" stroke=\"" + color + "\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></polyline>" +
      "<circle cx=\"" + points[points.length - 1][0].toFixed(1) + "\" cy=\"" + points[points.length - 1][1].toFixed(1) + "\" r=\"1.8\" fill=\"" + color + "\"></circle>" +
      "</svg>";
  }

  /* ---------- 筛选与统计 ---------- */

  function dueWindowMatch(record, win) {
    if (!win || win === "all") return true;
    var due = parseDate(record.due);
    if (win === "overdue") return isOverdue(record);
    if (!due) return false;
    if (win === "week") {
      var start = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - ((TODAY.getDay() + 6) % 7));
      var end = addDays(start, 6);
      return due >= start && due <= end;
    }
    if (win === "month") {
      return due.getFullYear() === TODAY.getFullYear() && due.getMonth() === TODAY.getMonth();
    }
    return true;
  }

  function matchesScope(record) {
    var f = state.filters;
    if (f.priority !== "all" && record.priority !== f.priority) return false;
    if (f.owner !== "all" && ownerName(record) !== f.owner) return false;
    if (f.dept !== "all" && record.department !== f.dept) return false;
    if (f.project && record.project !== f.project) return false;
    if (!dueWindowMatch(record, f.due)) return false;
    if (f.search) {
      var project = projectByCode(record.project);
      var haystack = [
        record.id,
        record.description,
        record.projectLine,
        record.department,
        record.type,
        record.owner || "",
        project ? project.name : ""
      ].join(" ").toLowerCase();
      if (haystack.indexOf(f.search.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function scopeRecords() {
    return state.records.filter(matchesScope);
  }

  function sortRecords(list) {
    var key = state.filters.sort || "due";
    var dir = state.filters.sortDir === "desc" ? -1 : 1;
    return list.slice().sort(function (a, b) {
      if (key === "priority") {
        return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.due.localeCompare(b.due)) * dir;
      }
      if (key === "owner") {
        return (ownerName(a).localeCompare(ownerName(b), "zh-Hans-CN") || a.id.localeCompare(b.id)) * dir;
      }
      if (key === "status") {
        return (STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.due.localeCompare(b.due)) * dir;
      }
      if (key === "id") {
        return a.id.localeCompare(b.id) * dir;
      }
      var openA = a.status !== "closed" ? 0 : 1;
      var openB = b.status !== "closed" ? 0 : 1;
      if (openA !== openB) return openA - openB;
      return (a.due.localeCompare(b.due) || a.id.localeCompare(b.id)) * dir;
    });
  }

  function filteredRecords() {
    var list = scopeRecords().filter(function (r) {
      return !state.typeFilter || r.type === state.typeFilter;
    });
    return sortRecords(list);
  }

  function scopeStats() {
    var list = filteredRecords();
    var closed = list.filter(function (r) { return r.status === "closed"; }).length;
    var overdue = list.filter(isOverdue).length;
    return {
      total: list.length,
      closed: closed,
      open: list.length - closed,
      overdue: overdue,
      rate: list.length ? (closed / list.length) * 100 : 0
    };
  }

  function kpiData() {
    var total = state.records.length;
    var closed = state.records.filter(function (r) { return r.status === "closed"; });
    var open = total - closed.length;
    var overdue = state.records.filter(isOverdue);
    var durations = closed.filter(function (r) { return r.durationHours != null; }).map(function (r) { return r.durationHours; });
    var avg = durations.length ? durations.reduce(function (a, b) { return a + b; }, 0) / durations.length : 0;
    return {
      total: total,
      open: open,
      closed: closed.length,
      rate: total ? (closed.length / total) * 100 : 0,
      overdue: overdue.length,
      avg: avg
    };
  }

  function typeStats() {
    var types = ["设备故障", "质量偏差", "工艺参数", "物料齐套", "能源供给"];
    var list = scopeRecords();
    return types.map(function (type) {
      var items = list.filter(function (r) { return r.type === type; });
      return {
        name: type,
        value: items.length,
        closed: items.filter(function (r) { return r.status === "closed"; }).length,
        open: items.filter(function (r) { return r.status !== "closed"; }).length
      };
    }).filter(function (item) { return item.value > 0; });
  }

  function deptStats() {
    var depts = ["设备动力部", "质量工艺部", "制造工程部", "供应链管理部"];
    var list = scopeRecords().filter(function (r) { return !state.typeFilter || r.type === state.typeFilter; });
    return depts.map(function (dept) {
      var items = list.filter(function (r) { return r.department === dept; });
      return {
        name: dept,
        total: items.length,
        closed: items.filter(function (r) { return r.status === "closed"; }).length,
        blocked: items.filter(function (r) { return r.status === "blocked"; }).length,
        processing: items.filter(function (r) { return r.status === "processing"; }).length
      };
    }).filter(function (item) { return item.total > 0; }).sort(function (a, b) { return b.total - a.total; });
  }

  function dailySeries(days) {
    var end = TODAY;
    var start = addDays(end, -(days - 1));
    var scoped = filteredRecords();
    var before = scoped.filter(function (r) {
      var created = parseDateTime(r.createdAt);
      return created && created < start;
    });
    var cumNew = before.length;
    var cumClosed = before.filter(function (r) {
      if (!r.closedAt) return false;
      var closed = parseDateTime(r.closedAt);
      return closed && closed < start;
    }).length;
    var result = [];
    for (var i = 0; i < days; i += 1) {
      var day = addDays(start, i);
      var newCount = 0;
      var closedCount = 0;
      scoped.forEach(function (r) {
        var created = parseDateTime(r.createdAt);
        if (created && sameDay(created, day)) newCount += 1;
        if (r.closedAt) {
          var closed = parseDateTime(r.closedAt);
          if (closed && sameDay(closed, day)) closedCount += 1;
        }
      });
      cumNew += newCount;
      cumClosed += closedCount;
      var backlog = Math.max(0, cumNew - cumClosed);
      var rate = cumNew ? (cumClosed / cumNew) * 100 : 0;
      result.push({
        label: pad(day.getMonth() + 1) + "-" + pad(day.getDate()),
        fullDate: day.getFullYear() + "年" + (day.getMonth() + 1) + "月" + day.getDate() + "日",
        weekday: "周" + ["日", "一", "二", "三", "四", "五", "六"][day.getDay()],
        newCount: newCount,
        closedCount: closedCount,
        backlog: backlog,
        rate: rate
      });
    }
    return result;
  }

  /* ---------- 渲染：指标 ---------- */

  function renderKpis() {
    var data = kpiData();
    var changed = false;
    changed = animateNumber(el.kpiOpenValue, data.open, 0) || changed;
    changed = animateNumber(el.kpiRateValue, data.rate, 1) || changed;
    changed = animateNumber(el.kpiTimeValue, data.avg, 1) || changed;
    changed = animateNumber(el.kpiOverdueValue, data.overdue, 0) || changed;

    var longest = 0;
    state.records.forEach(function (r) {
      if (isOverdue(r)) longest = Math.max(longest, overdueDays(r) * 24);
    });
    el.kpiOverdueNote.textContent = longest ? "最长超期 " + longest + " 小时" : "暂无超期工单";

    if (el.sparkOpen && !el.sparkOpen.innerHTML) el.sparkOpen.innerHTML = sparkline([6, 5, 7, 5, 4], "#0369A1");
    if (el.sparkTime && !el.sparkTime.innerHTML) el.sparkTime.innerHTML = sparkline([24, 21, 22, 19, 18.6], "#64748B");

    if (changed) {
      [el.kpiOpenValue, el.kpiRateValue, el.kpiTimeValue, el.kpiOverdueValue].forEach(pulse);
    }
  }

  /* ---------- 渲染：筛选栏 ---------- */

  function renderFilterRail() {
    $all("#priorityChips [data-priority]").forEach(function (btn) {
      var active = btn.getAttribute("data-priority") === state.filters.priority;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    $all("#dueChips [data-due]").forEach(function (btn) {
      var active = btn.getAttribute("data-due") === state.filters.due;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    el.ownerFilter.value = state.filters.owner;
    el.deptFilter.value = state.filters.dept;
    el.clearSearch.hidden = !state.filters.search;
    el.clearTableSearch.hidden = !state.filters.search;

    var s = scopeStats();
    el.scopeSummary.innerHTML =
      "<div><strong>" + s.total + "</strong><span>当前范围异常</span></div>" +
      "<div><strong>" + s.rate.toFixed(1) + "%</strong><span>范围闭环率</span></div>" +
      "<div><strong>" + s.overdue + "</strong><span>超期未闭环</span></div>" +
      "<div><strong>" + s.open + "</strong><span>在办异常</span></div>";
    el.scopeSummaryMobile.textContent = "当前范围 " + s.total + " 项，闭环率 " + s.rate.toFixed(1) + "%";

    renderActiveFilters();
  }

  function renderActiveFilters() {
    var tags = [];
    if (state.typeFilter) {
      tags.push("<span class=\"filter-tag\">类型：" + escapeHtml(state.typeFilter) +
        "<button type=\"button\" data-clear=\"type\" aria-label=\"清除类型筛选\"><svg aria-hidden=\"true\"><use href=\"#i-close\"/></svg></button></span>");
    }
    if (state.filters.project) {
      var project = projectByCode(state.filters.project);
      tags.push("<span class=\"filter-tag\">项目：" + escapeHtml(project ? project.name : state.filters.project) +
        "<button type=\"button\" data-clear=\"project\" aria-label=\"清除项目筛选\"><svg aria-hidden=\"true\"><use href=\"#i-close\"/></svg></button></span>");
    }
    if (state.filters.search) {
      tags.push("<span class=\"filter-tag\">关键词：" + escapeHtml(state.filters.search) +
        "<button type=\"button\" data-clear=\"search\" aria-label=\"清除关键词\"><svg aria-hidden=\"true\"><use href=\"#i-close\"/></svg></button></span>");
    }
    if (tags.length) {
      el.activeFilters.hidden = false;
      el.activeFilters.innerHTML = tags.join("");
    } else {
      el.activeFilters.hidden = true;
      el.activeFilters.innerHTML = "";
    }
  }

  /* ---------- 渲染：看板 ---------- */

  function priorityBars(priority) {
    var level = PRIORITY_ORDER[priority] == null ? 2 : PRIORITY_ORDER[priority];
    var cls = level === 0 ? "high" : level === 1 ? "mid" : "low";
    return '<span class="priority priority--' + cls + '" aria-label="' + escapeHtml(priority) + '优先级">' +
      '<span class="priority__bars" aria-hidden="true">' +
      "<i class=\"" + (level <= 0 ? "is-on" : "") + "\"></i>" +
      "<i class=\"" + (level <= 1 ? "is-on" : "") + "\"></i>" +
      "<i class=\"" + (level <= 2 ? "is-on" : "") + "\"></i>" +
      "</span></span>";
  }

  function taskCardHtml(r) {
    var overdue = isOverdue(r);
    var selected = state.selectedId === r.id;
    var action = r.status === "closed"
      ? '<button type="button" class="task-card__advance task-card__advance--closed" data-advance="' + escapeHtml(r.id) + '">重新打开</button>'
      : '<button type="button" class="task-card__advance" data-advance="' + escapeHtml(r.id) + '">' +
        (r.status === "blocked" ? "推进到处理中" : "标记闭环") + "</button>";
    return '<article class="task-card task-card--' + r.status + (selected ? " is-selected" : "") + '" draggable="true" data-record="' + escapeHtml(r.id) + '">' +
      '<button type="button" class="task-card__select" data-select="' + escapeHtml(r.id) + '" aria-pressed="' + (selected ? "true" : "false") + '">' +
      '<span class="task-card__top"><span class="task-card__id">' + escapeHtml(r.id) + "</span>" + priorityBars(r.priority) + "</span>" +
      '<span class="task-card__desc">' + escapeHtml(r.description) + "</span>" +
      '<span class="task-card__meta"><span class="task-card__owner"><i class="owner-avatar" aria-hidden="true">' + escapeHtml(ownerInitial(r)) + "</i>" + escapeHtml(ownerName(r)) + "</span>" +
      '<span class="task-card__due' + (overdue ? " is-overdue" : "") + '">' +
      (overdue ? "超期 " + overdueDays(r) + " 天" : "截止 " + formatDate(r.due)) + "</span></span>" +
      "</button>" +
      '<div class="task-card__foot"><span class="task-card__state">' + escapeHtml(r.department) + "</span>" + action + "</div>" +
      "</article>";
  }

  function emptyColumnText(status) {
    if (status === "blocked") return "当前范围没有阻塞异常";
    if (status === "processing") return "当前范围没有处理中异常";
    return "当前范围还没有已闭环异常";
  }

  function renderKanban() {
    var list = filteredRecords();
    var groups = { blocked: [], processing: [], closed: [] };
    list.forEach(function (r) { groups[r.status].push(r); });

    el.kanban.innerHTML = ["blocked", "processing", "closed"].map(function (status) {
      var items = groups[status];
      var pct = list.length ? (items.length / list.length) * 100 : 0;
      return '<section class="kanban__column" data-status="' + status + '">' +
        '<div class="kanban__head"><i class="status-dot status-dot--' + status + '" aria-hidden="true"></i>' +
        "<h3>" + STATUS_LABEL[status] + "</h3>" +
        '<span class="kanban__count">' + items.length + "</span></div>" +
        '<div class="kanban__progress"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
        '<div class="kanban__list">' +
        (items.length ? items.map(taskCardHtml).join("") : '<p class="kanban__empty">' + emptyColumnText(status) + "</p>") +
        '<p class="kanban__drop-hint" aria-hidden="true">拖到这里</p>' +
        "</div></section>";
    }).join("");
  }

  /* ---------- 渲染：右侧详情 ---------- */

  function renderDetailPanel() {
    var r = recordById(state.selectedId);
    if (!r) {
      el.panelBody.innerHTML = '<div class="panel__empty"><p>从左侧看板选择一条异常，在这里查看影响范围、临时措施并推进状态。</p></div>';
      el.panelFoot.innerHTML = "";
      return;
    }
    var project = projectByCode(r.project);
    var timeline = r.timeline.slice(0, 3).map(function (t) {
      return '<div class="panel__timeline-item"><time>' + formatDateTimeDisplay(t.time) + "</time>" +
        "<strong>" + escapeHtml(t.title) + "</strong><p>" + escapeHtml(t.text) + "</p></div>";
    }).join("");

    el.panelBody.innerHTML =
      '<div class="panel__record-head"><span class="panel__id">' + escapeHtml(r.id) + "</span>" + badgeHtml(r.status) + "</div>" +
      '<p class="panel__desc">' + escapeHtml(r.description) + "</p>" +
      '<div class="panel__meta">' +
      "<div><span>责任人</span><strong>" + escapeHtml(ownerName(r)) + "</strong></div>" +
      "<div><span>责任部门</span><strong>" + escapeHtml(r.department) + "</strong></div>" +
      "<div><span>优先级</span><strong>" + escapeHtml(r.priority) + "优先级</strong></div>" +
      "<div><span>截止日</span><strong>" + formatDate(r.due) + (isOverdue(r) ? "，已超期" : "") + "</strong></div>" +
      "</div>" +
      '<div class="panel__impact"><strong>影响范围</strong><p>' + escapeHtml(r.impact) + "</p></div>" +
      '<div class="panel__section"><h3>根因分析</h3><p>' + escapeHtml(r.rootCause) + "</p></div>" +
      '<div class="panel__section"><h3>临时措施</h3><p>' + escapeHtml(r.tempAction) + "</p></div>" +
      '<div class="panel__section"><h3>最近记录</h3><div class="panel__timeline">' + timeline + "</div></div>" +
      '<div class="panel__section"><h3>所属项目</h3><p>' + escapeHtml(project ? project.name + "，" + r.projectLine : r.projectLine) + "</p></div>";

    el.panelFoot.innerHTML =
      (r.status === "closed"
        ? '<button type="button" class="btn btn--ghost" data-panel-action="reopen" data-id="' + escapeHtml(r.id) + '">重新打开</button>'
        : '<button type="button" class="btn btn--primary" data-panel-action="advance" data-id="' + escapeHtml(r.id) + '">' +
          (r.status === "blocked" ? "推进到处理中" : "标记为已闭环") + "</button>") +
      '<button type="button" class="btn btn--ghost" data-panel-action="assign" data-id="' + escapeHtml(r.id) + '">更换责任人</button>';
  }

  /* ---------- 渲染：图表 ---------- */

  function chartTheme() {
    return {
      textColor: "#3E5262",
      muted: "#687B8B",
      line: "#D9E1E8",
      split: "#EDF2F5"
    };
  }

  function buildTrendOption(range, activeDay) {
    var data = dailySeries(range);
    var theme = chartTheme();
    var labelInterval = range > 20 ? 2 : range > 10 ? 1 : 0;
    var maxBacklog = Math.max(6, Math.ceil(Math.max.apply(null, data.map(function (d) { return d.backlog; })) / 3) * 3);
    var maxCount = Math.max(2, Math.ceil(Math.max.apply(null, data.map(function (d) { return Math.max(d.newCount, d.closedCount); })) / 2) * 2);

    return {
      animationDuration: prefersReducedMotion() ? 0 : 620,
      animationDurationUpdate: prefersReducedMotion() ? 0 : 520,
      animationEasing: "cubicOut",
      color: ["#0369A1", "#15803D", "#64748B"],
      grid: { left: 6, right: 8, top: 34, bottom: 4, containLabel: true },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(3,105,161,.06)" } },
        backgroundColor: "#fff",
        borderColor: theme.line,
        borderWidth: 1,
        padding: [9, 11],
        textStyle: { color: theme.textColor, fontSize: 11 },
        extraCssText: "box-shadow:0 8px 20px rgba(16,32,48,.12);border-radius:6px;",
        formatter: function (params) {
          var idx = params[0].dataIndex;
          var d = data[idx];
          var rows = params.map(function (p) {
            return '<div style="display:flex;justify-content:space-between;gap:18px;margin-top:3px">' +
              '<span style="color:#687B8B">' + p.marker + p.seriesName + "</span>" +
              '<b style="color:#16232E">' + p.value + (p.seriesName === "在办存量" ? " 项" : "") + "</b></div>";
          }).join("");
          return '<div style="font-weight:650;color:#16232E;margin-bottom:2px">' + d.fullDate + " " + d.weekday + "</div>" +
            rows +
            '<div style="display:flex;justify-content:space-between;gap:18px;margin-top:5px;padding-top:4px;border-top:1px dashed #E2E9EF">' +
            '<span style="color:#687B8B">累计闭环率</span><b style="color:#0369A1">' + d.rate.toFixed(1) + "%</b></div>";
        }
      },
      xAxis: {
        type: "category",
        data: data.map(function (d) { return d.label; }),
        axisLine: { lineStyle: { color: theme.line } },
        axisTick: { show: false },
        axisLabel: { color: theme.muted, fontSize: 10.5, interval: labelInterval, margin: 9 }
      },
      yAxis: [
        {
          type: "value",
          minInterval: 1,
          max: maxCount,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: theme.muted, fontSize: 10.5 },
          splitLine: { lineStyle: { color: theme.split, type: "dashed" } }
        },
        {
          type: "value",
          minInterval: 1,
          max: maxBacklog,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: theme.muted, fontSize: 10.5 },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: "新增异常",
          type: "bar",
          data: data.map(function (d) { return d.newCount; }),
          barMaxWidth: 15,
          itemStyle: { color: "#0369A1", borderRadius: [3, 3, 0, 0] },
          emphasis: { itemStyle: { color: "#075985" } }
        },
        {
          name: "闭环数量",
          type: "bar",
          data: data.map(function (d) { return d.closedCount; }),
          barMaxWidth: 15,
          itemStyle: { color: "#15803D", borderRadius: [3, 3, 0, 0] },
          emphasis: { itemStyle: { color: "#166534" } }
        },
        {
          name: "在办存量",
          type: "line",
          yAxisIndex: 1,
          data: data.map(function (d) { return d.backlog; }),
          smooth: 0.35,
          symbol: "circle",
          symbolSize: 6,
          showSymbol: range <= 14,
          lineStyle: { width: 2.4, color: "#64748B" },
          itemStyle: { color: "#64748B", borderColor: "#fff", borderWidth: 2 },
          areaStyle: {
            color: {
              type: "linear", x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(100,116,139,.16)" },
                { offset: 1, color: "rgba(100,116,139,0)" }
              ]
            }
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: "#94A3B8", type: "dashed", width: 1 },
            label: { show: true, position: "insideEndTop", formatter: "存量目标 3 项", color: "#64748B", fontSize: 10.5, padding: [0, 6, 0, 0] },
            data: [{ yAxis: 3 }]
          },
          markArea: activeDay ? {
            silent: true,
            itemStyle: { color: "rgba(3,105,161,.10)" },
            data: [[{ xAxis: activeDay }, { xAxis: activeDay }]]
          } : undefined
        }
      ]
    };
  }

  function buildMixOption(dim, typeFilter) {
    var theme = chartTheme();
    if (dim === "dept") {
      var depts = deptStats();
      return {
        animationDuration: prefersReducedMotion() ? 0 : 600,
        animationDurationUpdate: prefersReducedMotion() ? 0 : 500,
        color: ["#15803D", "#C81E1E", "#D97706"],
        grid: { left: 6, right: 34, top: 8, bottom: 4, containLabel: true },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          backgroundColor: "#fff",
          borderColor: theme.line,
          textStyle: { color: theme.textColor, fontSize: 11 },
          extraCssText: "box-shadow:0 8px 20px rgba(16,32,48,.12);border-radius:6px;"
        },
        xAxis: {
          type: "value",
          minInterval: 1,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: theme.muted, fontSize: 10.5 },
          splitLine: { lineStyle: { color: theme.split, type: "dashed" } }
        },
        yAxis: {
          type: "category",
          data: depts.map(function (d) { return d.name; }),
          axisLine: { lineStyle: { color: theme.line } },
          axisTick: { show: false },
          axisLabel: { color: theme.textColor, fontSize: 11, width: 76, overflow: "truncate" }
        },
        series: [
          { name: "已闭环", type: "bar", stack: "total", barMaxWidth: 26, data: depts.map(function (d) { return d.closed; }), itemStyle: { color: "#15803D" } },
          { name: "阻塞", type: "bar", stack: "total", barMaxWidth: 26, data: depts.map(function (d) { return d.blocked; }), itemStyle: { color: "#C81E1E" } },
          { name: "处理中", type: "bar", stack: "total", barMaxWidth: 26, data: depts.map(function (d) { return d.processing; }), itemStyle: { color: "#D97706" } }
        ]
      };
    }

    var stats = typeStats();
    var total = stats.reduce(function (a, b) { return a + b.value; }, 0);
    var selected = typeFilter ? stats.filter(function (s) { return s.name === typeFilter; })[0] : null;
    var data = stats.map(function (item) {
      return {
        name: item.name,
        value: item.value,
        closed: item.closed,
        open: item.open,
        itemStyle: { color: TYPE_COLORS[item.name] || "#0369A1" }
      };
    });

    return {
      animationDuration: prefersReducedMotion() ? 0 : 620,
      animationDurationUpdate: prefersReducedMotion() ? 0 : 520,
      color: data.map(function (d) { return d.itemStyle.color; }),
      tooltip: {
        trigger: "item",
        backgroundColor: "#fff",
        borderColor: theme.line,
        textStyle: { color: theme.textColor, fontSize: 11 },
        extraCssText: "box-shadow:0 8px 20px rgba(16,32,48,.12);border-radius:6px;",
        formatter: function (p) {
          var item = data[p.dataIndex];
          return '<div style="font-weight:650">' + p.name + "</div>" +
            '<div style="margin-top:3px;color:#687B8B">工单 <b style="color:#16232E">' + item.value + '</b> 项</div>' +
            '<div style="color:#687B8B">已闭环 <b style="color:#15803D">' + item.closed + '</b>，在办 <b style="color:#16232E">' + item.open + "</b></div>" +
            '<div style="margin-top:4px;color:#8A9AA8;font-size:9.5px">点击可筛选明细</div>';
        }
      },
      series: [
        {
          type: "pie",
          radius: ["50%", "71%"],
          center: ["50%", "46%"],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: "#fff", borderWidth: 2 },
          label: {
            show: true,
            formatter: "{b}\n{c} 项",
            color: theme.textColor,
            fontSize: 10.5,
            lineHeight: 13,
            fontWeight: 500
          },
          labelLine: { length: 8, length2: 7, lineStyle: { color: "#C3CFDA" } },
          emphasis: {
            scale: true,
            scaleSize: 5,
            itemStyle: { shadowBlur: 12, shadowColor: "rgba(3,105,161,.18)" }
          },
          data: data.map(function (d) {
            return {
              name: d.name,
              value: d.value,
              closed: d.closed,
              open: d.open,
              itemStyle: { color: d.itemStyle.color, opacity: typeFilter && typeFilter !== d.name ? 0.28 : 1 },
              emphasis: { itemStyle: { color: d.itemStyle.color } }
            };
          })
        }
      ],
      graphic: [
        {
          type: "text",
          left: "center",
          top: "36%",
          style: {
            text: typeFilter && selected ? String(selected.value) : String(total),
            fill: "#16232E",
            fontSize: 25,
            fontWeight: 600,
            fontFamily: "DIN Alternate, Bahnschrift, Arial",
            textAlign: "center"
          }
        },
        {
          type: "text",
          left: "center",
          top: "46%",
          style: {
            text: typeFilter ? "项，当前类型" : "项，重点工单",
            fill: "#687B8B",
            fontSize: 10.5,
            textAlign: "center"
          }
        }
      ]
    };
  }

  function renderMixLegend() {
    if (!el.mixLegend) return;
    if (state.dim === "dept") {
      el.mixLegend.innerHTML =
        "<span><i style=\"background:#15803D\"></i>已闭环</span>" +
        "<span><i style=\"background:#C81E1E\"></i>阻塞</span>" +
        "<span><i style=\"background:#D97706\"></i>处理中</span>" +
        "<span class=\"mix-legend__hint\">点击部门条可筛选明细</span>";
    } else {
      var stats = typeStats();
      el.mixLegend.innerHTML = stats.map(function (d) {
        var active = state.typeFilter === d.name ? " is-active" : "";
        return "<button type=\"button\" data-type=\"" + escapeHtml(d.name) + "\" class=\"" + active.trim() + "\">" +
          "<i style=\"background:" + (TYPE_COLORS[d.name] || "#0369A1") + "\"></i>" + escapeHtml(d.name) +
          " <b>" + d.value + "</b><small>闭环 " + d.closed + "，在办 " + d.open + "</small></button>";
      }).join("");
    }
  }

  function renderCharts() {
    if (!window.echarts) {
      if (el.trendChart) el.trendChart.innerHTML = "<div class=\"chart-fallback\">图表组件加载失败，请刷新页面重试。</div>";
      if (el.mixChart) el.mixChart.innerHTML = "<div class=\"chart-fallback\">图表组件加载失败，请刷新页面重试。</div>";
      return;
    }
    if (!trendChart) trendChart = echarts.init(el.trendChart);
    if (!mixChart) mixChart = echarts.init(el.mixChart);
    bindMixEvents();
    trendChart.setOption(buildTrendOption(state.range, state.activeDay), true);
    mixChart.setOption(buildMixOption(state.dim, state.typeFilter), true);
    renderMixLegend();
    bindChartEvents();
  }

  function bindChartEvents() {
    if (!trendChart || trendChart.__bound) return;
    trendChart.__bound = true;
    trendChart.on("click", function (params) {
      if (params.componentType !== "series") return;
      var label = params.name;
      state.activeDay = state.activeDay === label ? null : label;
      state.typeFilter = null;
      renderAll();
    });
  }

  function bindMixEvents() {
    if (!mixChart || mixChart.__bound) return;
    mixChart.__bound = true;
    mixChart.on("click", function (params) {
      if (!params.name) return;
      if (state.dim === "type") {
        state.typeFilter = state.typeFilter === params.name ? null : params.name;
        state.activeDay = null;
        state.filters.page = 1;
        renderAll();
      } else {
        el.deptFilter.value = params.name;
        state.filters.dept = params.name;
        state.filters.page = 1;
        renderAll();
        toast("已按部门筛选", "看板与明细已切换到「" + params.name + "」，可在筛选栏中清除。", "success");
      }
    });
  }

  /* ---------- 渲染：明细表 ---------- */

  function tableRowHtml(r) {
    var project = projectByCode(r.project);
    var overdue = isOverdue(r);
    var selected = state.selectedId === r.id;
    var actionLabel = r.status === "closed" ? "重新打开" : r.status === "blocked" ? "推进" : "闭环";
    return '<tr data-record="' + escapeHtml(r.id) + '" tabindex="0" class="' + (selected ? "is-selected" : "") + '" aria-label="查看 ' + escapeHtml(r.id) + ' 详情">' +
      '<td class="cell-id">' + escapeHtml(r.id) + "</td>" +
      '<td class="cell-desc"><strong title="' + escapeHtml(r.description) + '">' + escapeHtml(r.description) + "</strong>" +
      "<small>" + escapeHtml(project ? project.name : r.project) + " · " + escapeHtml(r.projectLine) + "</small></td>" +
      '<td><span class="type-tag">' + escapeHtml(r.type) + "</span></td>" +
      "<td>" + priorityBars(r.priority) + "</td>" +
      '<td class="col-owner"><span class="owner"><i class="owner-avatar" aria-hidden="true">' + escapeHtml(ownerInitial(r)) + "</i>" + escapeHtml(ownerName(r)) + "</span></td>" +
      '<td class="cell-dept" title="' + escapeHtml(r.department) + '">' + escapeHtml(r.department) + "</td>" +
      '<td class="cell-due">' + formatDate(r.due) + (overdue ? "<small>超期 " + overdueDays(r) + " 天</small>" : "") + "</td>" +
      "<td>" + badgeHtml(r.status) + "</td>" +
      '<td><button type="button" class="row-action" data-action="advance" data-id="' + escapeHtml(r.id) + '">' + actionLabel + "</button></td>" +
      "</tr>";
  }

  function updateSortIndicators() {
    $all(".th-sort").forEach(function (btn) {
      var th = btn.closest("th");
      if (!th) return;
      var key = btn.getAttribute("data-sort");
      if (key !== state.filters.sort) {
        th.setAttribute("aria-sort", "none");
      } else {
        th.setAttribute("aria-sort", state.filters.sortDir === "desc" ? "descending" : "ascending");
      }
    });
  }

  function updateTableHint() {
    if (!el.tableHint) return;
    if (!el.tableScroll || el.tableScroll.hidden) {
      el.tableHint.hidden = true;
      return;
    }
    el.tableHint.hidden = el.tableScroll.scrollWidth <= el.tableScroll.clientWidth + 1;
  }

  function renderTable() {
    var filtered = filteredRecords();
    var pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.filters.page > pageCount) state.filters.page = pageCount;
    if (state.filters.page < 1) state.filters.page = 1;
    var start = (state.filters.page - 1) * PAGE_SIZE;
    var pageRecords = filtered.slice(start, start + PAGE_SIZE);

    el.totalCount.textContent = String(filtered.length);
    el.resultCount.textContent = "显示 " + filtered.length + " 条";

    if (!pageRecords.length) {
      el.anomalyTbody.innerHTML = "";
      el.emptyState.hidden = false;
      el.tableScroll.hidden = true;
      el.tableFoot.hidden = true;
      el.tableHint.hidden = true;
    } else {
      el.emptyState.hidden = true;
      el.tableScroll.hidden = false;
      el.tableFoot.hidden = false;
      el.anomalyTbody.innerHTML = pageRecords.map(tableRowHtml).join("");
      requestAnimationFrame(updateTableHint);
    }

    el.pageInfo.textContent = filtered.length
      ? "第 " + state.filters.page + " / " + pageCount + " 页，共 " + filtered.length + " 条"
      : "共 0 条";
    el.pageLabel.textContent = state.filters.page + " / " + pageCount;
    el.prevPage.disabled = state.filters.page <= 1;
    el.nextPage.disabled = state.filters.page >= pageCount;

    updateSortIndicators();
  }

  /* ---------- 渲染：项目与动态 ---------- */

  function renderProjects() {
    el.projectList.innerHTML = PROJECTS.map(function (p) {
      var records = state.records.filter(function (r) { return r.project === p.code; });
      var open = records.filter(function (r) { return r.status !== "closed"; }).length;
      var statusClass = p.status === "按期" ? "badge--closed" : p.status === "风险" ? "badge--processing" : "badge--blocked";
      var active = state.filters.project === p.code;
      return '<button type="button" class="project-row' + (active ? " is-active" : "") + '" data-project="' + escapeHtml(p.code) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="project-row__name"><strong>' + escapeHtml(p.name) + "</strong><small>" + escapeHtml(p.code) + "，里程碑：" + escapeHtml(p.milestone) + "</small></span>" +
        '<span class="project-row__bar"><span class="project-row__meta"><span>项目进度</span><b>' + p.progress + "%</b></span>" +
        '<span class="progress"><i style="width:' + p.progress + '%"></i></span></span>' +
        '<span class="project-row__right"><span class="badge ' + statusClass + '">' + escapeHtml(p.status) + "</span>" +
        '<span class="project-row__open' + (open ? " is-hot" : "") + '">' + (open ? open + " 项未闭环" : "异常已闭环") + "</span></span>" +
        "</button>";
    }).join("");
  }

  function renderActivities() {
    el.activityList.innerHTML = state.activities.map(function (a) {
      return '<button type="button" class="activity-item" data-record="' + escapeHtml(a.recordId) + '">' +
        "<time>" + escapeHtml(a.time) + "</time>" +
        '<span class="activity-item__rail"><span class="activity-item__dot activity-item__dot--' + (a.tone === "green" ? "green" : a.tone === "red" ? "red" : "") + '"></span></span>' +
        '<span class="activity-item__body"><strong>' + escapeHtml(a.title) + "</strong><small>" + escapeHtml(a.text) + "</small></span>" +
        "</button>";
    }).join("");
  }

  /* ---------- 渲染：联动条 ---------- */

  function rangeText() {
    return "近 " + state.range + " 天";
  }

  function mixInsightText() {
    if (state.dim === "type" && state.typeFilter) {
      var selected = typeStats().filter(function (s) { return s.name === state.typeFilter; })[0];
      if (selected) {
        return "已按「" + state.typeFilter + "」联动：" + selected.value + " 项，已闭环 " +
          selected.closed + " 项，在办 " + selected.open + " 项。";
      }
    }
    var stats = state.dim === "type" ? typeStats() : deptStats();
    var total = stats.reduce(function (a, b) { return a + (b.value || b.total); }, 0);
    var closed = stats.reduce(function (a, b) { return a + (b.closed || 0); }, 0);
    var prefix = state.typeFilter ? "已按「" + state.typeFilter + "」联动 · " : "";
    return prefix + "当前维度：按" + (state.dim === "type" ? "类型" : "部门") + " · 重点异常 " + total +
      " 项，已闭环 " + closed + " 项，在办 " + (total - closed) + " 项。";
  }

  function renderLinkBar() {
    var s = scopeStats();
    var data = dailySeries(state.range);
    var totalNew = data.reduce(function (a, b) { return a + b.newCount; }, 0);
    var totalClosed = data.reduce(function (a, b) { return a + b.closedCount; }, 0);
    var text;

    if (state.activeDay) {
      var day = data.filter(function (d) { return d.label === state.activeDay; })[0];
      if (day) {
        text = "已定位到 " + day.fullDate + " " + day.weekday + "：新增 " + day.newCount + " 项，闭环 " + day.closedCount +
          " 项，在办存量 " + day.backlog + " 项，累计闭环率 " + day.rate.toFixed(1) + "%。";
      } else {
        text = "当前视图：" + rangeText() + " · 全部类型。";
      }
    } else if (state.typeFilter) {
      text = "已按「" + state.typeFilter + "」联动：当前范围 " + s.total + " 项，已闭环 " + s.closed +
        " 项，闭环率 " + s.rate.toFixed(1) + "%；" + rangeText() + "区间新增 " + totalNew + " 项、闭环 " + totalClosed + " 项。";
    } else {
      text = "当前范围：" + s.total + " 项异常，已闭环 " + s.closed + " 项，闭环率 " + s.rate.toFixed(1) +
        "%，超期 " + s.overdue + " 项；" + rangeText() + "新增 " + totalNew + " 项、闭环 " + totalClosed + " 项。";
    }
    el.linkText.textContent = text;
    el.clearLink.hidden = !(state.typeFilter || state.activeDay);
    el.analysisScope.textContent = "当前范围 " + s.total + " 项，闭环率 " + s.rate.toFixed(1) + "%";
  }

  /* ---------- 全量渲染 ---------- */

  function ensureSelection() {
    var list = filteredRecords();
    if (state.selectedId && list.some(function (r) { return r.id === state.selectedId; })) return;
    var pick = list.slice().sort(function (a, b) {
      var oa = isOverdue(a) ? 0 : 1;
      var ob = isOverdue(b) ? 0 : 1;
      if (oa !== ob) return oa - ob;
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.due.localeCompare(b.due);
    })[0];
    state.selectedId = pick ? pick.id : null;
  }

  function restoreFocus() {
    if (!pendingFocus) return;
    var target = null;
    if (pendingFocus.area === "kanban") {
      target = el.kanban.querySelector('[data-record="' + pendingFocus.id + '"] [data-advance]');
    } else if (pendingFocus.area === "table") {
      target = el.anomalyTbody.querySelector('tr[data-record="' + pendingFocus.id + '"] [data-action]');
    } else if (pendingFocus.area === "panel") {
      target = el.detailPanel.querySelector("[data-panel-action]");
    }
    pendingFocus = null;
    if (!target) return;
    requestAnimationFrame(function () { target.focus({ preventScroll: false }); });
  }

  window.jobs33=filteredRecords;window.pick33=selectRecord;function renderAll() {
    ensureSelection();
    renderKpis();
    renderFilterRail();
    renderKanban();
    renderDetailPanel();
    renderCharts();
    renderTable();
    renderProjects();
    renderActivities();
    renderLinkBar();
    syncSegmented();
    restoreFocus();
  }

  function syncSegmented() {
    $all("#rangeTabs [data-range]").forEach(function (btn) {
      btn.setAttribute("aria-selected", Number(btn.getAttribute("data-range")) === state.range ? "true" : "false");
    });
    $all("#dimTabs [data-dim]").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.getAttribute("data-dim") === state.dim ? "true" : "false");
    });
    $all("#fsRangeTabs [data-range]").forEach(function (btn) {
      btn.setAttribute("aria-selected", Number(btn.getAttribute("data-range")) === state.range ? "true" : "false");
    });
    $all("#fsDimTabs [data-dim]").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.getAttribute("data-dim") === state.dim ? "true" : "false");
    });
  }

  /* ---------- 状态流转 ---------- */

  function addActivity(title, text, recordId, tone) {
    var t = demoNow();
    state.activities.unshift({
      time: pad(t.getHours()) + ":" + pad(t.getMinutes()),
      tone: tone,
      title: title,
      text: text,
      recordId: recordId
    });
    state.activities = state.activities.slice(0, 6);
  }

  function changeStatus(id, target, source) {
    var record = recordById(id);
    if (!record) return;
    if (record.status === target) {
      if (source === "drop") toast("状态未变化", id + " 已经在「" + STATUS_LABEL[target] + "」列。", "warn");
      return;
    }
    var previous = record.status;
    var now = demoNow();

    if (target === "closed") {
      var created = parseDateTime(record.createdAt);
      var hours = created ? Math.max(1, Math.round(((now - created) / 3600000) * 10) / 10) : 8;
      record.status = "closed";
      record.closedAt = formatDateTime(now);
      record.durationHours = hours;
      record.timeline.unshift({ time: formatDateTime(now), title: "确认闭环", text: "运营管理岗确认临时措施有效、根因对策已落实，工单闭环。闭环用时 " + hours.toFixed(1) + " 小时。" });
      addActivity("确认闭环 " + id, record.description, id, "green");
      toast("已闭环", id + " 已闭环，闭环用时 " + hours.toFixed(1) + " 小时。", "success");
    } else if (target === "processing" && previous === "closed") {
      record.status = "processing";
      record.closedAt = null;
      record.durationHours = null;
      record.timeline.unshift({ time: formatDateTime(now), title: "重新打开", text: "工单由运营管理岗重新打开，回到处理中，需责任部门更新临时措施。" });
      addActivity("重新打开 " + id, "责任人 " + ownerName(record) + " 需更新临时措施与根因进展。", id, "amber");
      toast("已重新打开", id + " 已回到「处理中」，闭环率同步下调。", "warn");
    } else if (target === "processing" && previous === "blocked") {
      record.status = "processing";
      record.timeline.unshift({ time: formatDateTime(now), title: "状态推进", text: "异常由阻塞推进到处理中，责任人 " + ownerName(record) + " 已确认临时措施。" });
      addActivity("推进异常 " + id, "已由阻塞进入处理中，责任人 " + ownerName(record) + " 跟进。", id, "amber");
      toast("已推进", id + " 已进入「处理中」。", "success");
    } else if (target === "blocked") {
      record.status = "blocked";
      record.timeline.unshift({ time: formatDateTime(now), title: "状态回退", text: "工单回退到阻塞，责任部门需重新确认阻塞原因与临时措施。" });
      addActivity("回退异常 " + id, "工单回退到阻塞，需责任部门重新确认。", id, "red");
      toast("已回退", id + " 已回到「阻塞」。", "warn");
    } else {
      record.status = target;
    }

    state.selectedId = id;
    if (source === "kanban" || source === "drop") pendingFocus = { id: id, area: "kanban" };
    else if (source === "table") pendingFocus = { id: id, area: "table" };
    else if (source === "panel") pendingFocus = { id: id, area: "panel" };
    renderAll();

    if (openModalEl && openModalEl.id === "detailModal" && el.detailBody.dataset.record === id) {
      openDetail(id, true);
    }
  }

  function advanceStatus(id, source) {
    var record = recordById(id);
    if (!record) return;
    var target = record.status === "blocked" ? "processing" : record.status === "processing" ? "closed" : "processing";
    changeStatus(id, target, source);
  }

  function selectRecord(id) {
    state.selectedId = id;
    renderKanban();
    renderDetailPanel();
    renderTable();
    var panelVisible = el.detailPanel && el.detailPanel.offsetParent !== null;
    if (!panelVisible) openDetail(id);
  }

  /* ---------- 详情抽屉 ---------- */

  function openDetail(id, keepOpen) {
    var r = recordById(id);
    if (!r) return;
    var project = projectByCode(r.project);
    el.detailTitle.textContent = r.id;
    el.detailBody.dataset.record = id;
    var timeline = r.timeline.map(function (t, index) {
      var tone = index === 0 && r.status === "closed" ? "green" : index === 0 && r.status === "blocked" ? "red" : "";
      return "<div class=\"timeline-item " + (tone ? "timeline-item--" + tone : "") + "\">" +
        "<time>" + formatDateTimeDisplay(t.time) + "</time><strong>" + escapeHtml(t.title) + "</strong><p>" + escapeHtml(t.text) + "</p></div>";
    }).join("");
    el.detailBody.innerHTML =
      '<div class="detail-status">' + badgeHtml(r.status) + "</div>" +
      '<div class="detail-desc">' + escapeHtml(r.description) + "</div>" +
      '<div class="detail-impact"><strong>影响范围：</strong>' + escapeHtml(r.impact) + "</div>" +
      '<div class="detail-meta">' +
      "<div><span>责任人</span><strong>" + escapeHtml(ownerName(r)) + "</strong></div>" +
      "<div><span>责任部门</span><strong>" + escapeHtml(r.department) + "</strong></div>" +
      "<div><span>所属项目</span><strong>" + escapeHtml(project ? project.name : r.project) + "</strong></div>" +
      "<div><span>产线 / 工段</span><strong>" + escapeHtml(r.projectLine) + "</strong></div>" +
      "<div><span>异常类型</span><strong>" + escapeHtml(r.type) + "</strong></div>" +
      "<div><span>优先级</span><strong>" + escapeHtml(r.priority) + "优先级</strong></div>" +
      "<div><span>要求完成</span><strong>" + formatDateLong(r.due) + (isOverdue(r) ? " · 已超期 " + overdueDays(r) + " 天" : "") + "</strong></div>" +
      "<div><span>上报时间</span><strong>" + formatDateTimeDisplay(r.createdAt) + "</strong></div>" +
      "<div><span>实际闭环</span><strong>" + (r.closedAt ? formatDateTimeDisplay(r.closedAt) : "尚未闭环") + "</strong></div>" +
      "</div>" +
      '<div class="detail-section"><h3>根因分析</h3><p>' + escapeHtml(r.rootCause) + "</p></div>" +
      '<div class="detail-section"><h3>临时措施</h3><p>' + escapeHtml(r.tempAction) + "</p></div>" +
      '<div class="detail-section"><h3>永久对策</h3><p>' + escapeHtml(r.finalAction) + "</p></div>" +
      '<div class="detail-section"><h3>闭环记录</h3><div class="timeline">' + timeline + "</div></div>";

    el.detailFoot.innerHTML =
      '<button type="button" class="btn btn--ghost btn--sm" data-copy-id="' + escapeHtml(r.id) + '">' +
      '<svg aria-hidden="true"><use href="#i-copy"/></svg>复制编号</button>' +
      (r.status === "closed"
        ? '<button type="button" class="btn btn--ghost" data-detail-action="reopen" data-id="' + escapeHtml(r.id) + '">重新打开</button>'
        : '<button type="button" class="btn btn--primary" data-detail-action="advance" data-id="' + escapeHtml(r.id) + '">' +
          (r.status === "blocked" ? "推进到处理中" : "标记为已闭环") + "</button>") +
      '<button type="button" class="btn btn--ghost" data-modal-close>关闭</button>';

    if (!keepOpen) openModal("detailModal");
  }

  /* ---------- 弹窗 ---------- */

  function modalId(name) {
    var map = {
      newAnomaly: "newAnomalyModal",
      detail: "detailModal",
      notifications: "notificationsModal",
      guide: "guideModal",
      definitions: "definitionsModal",
      changelog: "changelogModal",
      feedback: "feedbackModal",
      reset: "resetModal",
      assign: "assignModal"
    };
    return map[name] || name;
  }

  function openModal(name) {
    var node = typeof name === "string" ? document.getElementById(modalId(name)) : name;
    if (!node) return;
    lastFocus = document.activeElement;
    node.hidden = false;
    openModalEl = node;
    document.body.classList.add("no-scroll");
    requestAnimationFrame(function () {
      var focusTarget = node.querySelector("[data-autofocus]") || node.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
  }

  function closeModal(node) {
    var modal = typeof node === "string" ? document.getElementById(modalId(node)) : (node && node.closest ? node.closest(".modal") : node);
    if (!modal) return;
    if (modal.id === "chartModal" && fsChart) {
      fsChart.dispose();
      fsChart = null;
    }
    modal.hidden = true;
    openModalEl = null;
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function trapFocus(event) {
    if (!openModalEl || event.key !== "Tab") return;
    var focusables = $all("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])", openModalEl)
      .filter(function (node) { return node.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- 全屏图表 ---------- */

  function openChartModal(mode) {
    state.fsMode = mode;
    var isTrend = mode === "trend";
    el.chartModalTitle.textContent = isTrend ? "异常新增与闭环走势" : "异常结构分布";
    el.chartModalSub.textContent = isTrend ? "按日汇总新增工单、闭环数量与在办存量" : "按类型或责任部门查看重点异常结构";
    el.fsRangeTabs.hidden = !isTrend;
    el.fsDimTabs.hidden = isTrend;
    openModal("chartModal");
    requestAnimationFrame(function () {
      if (!el.fullscreenChart || !window.echarts) return;
      if (fsChart) {
        fsChart.dispose();
        fsChart = null;
      }
      fsChart = echarts.init(el.fullscreenChart);
      el.fsInsight.textContent = isTrend ? el.linkText.textContent : mixInsightText();
      renderFsLegend();
      if (isTrend) {
        fsChart.setOption(buildTrendOption(state.range, state.activeDay), true);
        fsChart.on("click", function (params) {
          if (params.componentType !== "series") return;
          state.activeDay = state.activeDay === params.name ? null : params.name;
          renderAll();
          fsChart.setOption(buildTrendOption(state.range, state.activeDay), true);
          el.fsInsight.textContent = el.linkText.textContent;
        });
      } else {
        fsChart.setOption(buildMixOption(state.dim, state.typeFilter), true);
        fsChart.on("click", function (params) {
          if (!params.name) return;
          if (state.dim === "type") {
            state.typeFilter = state.typeFilter === params.name ? null : params.name;
            state.activeDay = null;
            state.filters.page = 1;
            renderAll();
            fsChart.setOption(buildMixOption(state.dim, state.typeFilter), true);
            el.fsInsight.textContent = mixInsightText();
            renderFsLegend();
          } else {
            el.deptFilter.value = params.name;
            state.filters.dept = params.name;
            state.filters.page = 1;
            renderAll();
            fsChart.setOption(buildMixOption(state.dim, state.typeFilter), true);
            el.fsInsight.textContent = "已按部门筛选：" + params.name + "，看板与明细已同步更新。";
            toast("已按部门筛选", "看板与明细已切换到「" + params.name + "」。", "success");
          }
        });
      }
    });
  }

  function renderFsLegend() {
    if (!el.fsLegend) return;
    if (state.fsMode === "trend") {
      el.fsLegend.innerHTML =
        "<span><i class=\"legend-bar\"></i>新增异常</span>" +
        "<span><i class=\"legend-bar legend-bar--green\"></i>闭环数量</span>" +
        "<span><i class=\"legend-line legend-line--amber\"></i>在办存量</span>" +
        "<span><i class=\"legend-dash\"></i>存量目标 3 项</span>";
    } else {
      el.fsLegend.innerHTML = el.mixLegend ? el.mixLegend.innerHTML : "";
    }
  }

  function refreshFullscreen() {
    if (!fsChart || !openModalEl || openModalEl.id !== "chartModal") return;
    if (el.fsInsight) el.fsInsight.textContent = state.fsMode === "trend" ? el.linkText.textContent : mixInsightText();
    renderFsLegend();
    if (state.fsMode === "trend") {
      fsChart.setOption(buildTrendOption(state.range, state.activeDay), true);
    } else {
      fsChart.setOption(buildMixOption(state.dim, state.typeFilter), true);
    }
  }

  /* ---------- 导出 ---------- */

  function exportCsv() {
    var list = filteredRecords();
    if (!list.length) {
      toast("没有可导出的记录", "请先调整筛选条件，或新建一条异常工单。", "warn");
      return;
    }
    var headers = ["工单编号", "异常描述", "所属项目", "产线/工段", "异常类型", "优先级", "责任人", "责任部门", "截止日", "状态", "上报时间", "闭环时间"];
    var rows = list.map(function (r) {
      var project = projectByCode(r.project);
      return [
        r.id, r.description, project ? project.name : r.project, r.projectLine, r.type, r.priority,
        ownerName(r), r.department, formatDateLong(r.due), STATUS_LABEL[r.status],
        formatDateTimeDisplay(r.createdAt), r.closedAt ? formatDateTimeDisplay(r.closedAt) : ""
      ];
    });
    var csv = [headers].concat(rows).map(function (row) {
      return row.map(function (cell) {
        var text = String(cell == null ? "" : cell);
        return '"' + text.replace(/"/g, '""') + '"';
      }).join(",");
    }).join("\r\n");
    downloadFile("云枢工程运营台_异常工单_2026-12-22.csv", "\uFEFF" + csv);
    toast("导出成功", "已导出 " + list.length + " 条异常工单，文件为通用表格格式。", "success");
  }

  /* ---------- 表单 ---------- */

  function fillOwnerSelects() {
    var filterValue = el.ownerFilter ? el.ownerFilter.value : "all";
    var selectValue = el.ownerSelect ? el.ownerSelect.value : "";
    if (el.ownerFilter) {
      el.ownerFilter.innerHTML = '<option value="all">全部责任人</option>' + OWNERS.map(function (o) {
        return '<option value="' + o.name + '">' + o.name + " · " + o.dept + "</option>";
      }).join("");
      if (filterValue && filterValue !== "all") el.ownerFilter.value = filterValue;
    }
    if (el.ownerSelect) {
      el.ownerSelect.innerHTML = '<option value="">请选择责任人</option>' + OWNERS.map(function (o) {
        return '<option value="' + o.name + '">' + o.name + " · " + o.dept + " · " + o.role + "</option>";
      }).join("");
      if (selectValue) el.ownerSelect.value = selectValue;
    }
    if (el.assignOwner) {
      el.assignOwner.innerHTML = OWNERS.map(function (o) {
        return '<option value="' + o.name + '">' + o.name + " · " + o.dept + " · " + o.role + "</option>";
      }).join("");
    }
  }

  function fillProjectSelect() {
    el.projectSelect.innerHTML = '<option value="">请选择项目</option>' + PROJECTS.map(function (p) {
      return '<option value="' + p.code + '">' + p.name + "（" + p.code + "）</option>";
    }).join("");
  }

  function validateField(input) {
    var field = input.closest(".field");
    if (!field) return true;
    var valid = input.checkValidity();
    field.classList.toggle("is-invalid", !valid);
    return valid;
  }

  function resetNewForm() {
    el.newAnomalyForm.reset();
    var due = el.newAnomalyForm.querySelector("[name='due']");
    if (due) due.value = "2026-12-25";
    if (el.descCount) el.descCount.textContent = "0";
    if (el.formError) el.formError.hidden = true;
    $all(".field.is-invalid", el.newAnomalyForm).forEach(function (f) { f.classList.remove("is-invalid"); });
  }

  function setupNewForm() {
    fillProjectSelect();
    resetNewForm();

    el.descInput = el.newAnomalyForm.querySelector("[name='description']");
    el.descInput.addEventListener("input", function () {
      el.descCount.textContent = el.descInput.value.length;
      validateField(el.descInput);
    });

    var deptSelect = el.newAnomalyForm.querySelector("[name='department']");
    var ownerSelect = el.newAnomalyForm.querySelector("[name='owner']");
    deptSelect.addEventListener("change", function () {
      var owner = ownerByName(ownerSelect.value);
      if (owner && owner.dept !== deptSelect.value) ownerSelect.value = "";
    });
    ownerSelect.addEventListener("change", function () {
      var owner = ownerByName(ownerSelect.value);
      if (owner) deptSelect.value = owner.dept;
    });

    el.newAnomalyForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var form = el.newAnomalyForm;
      var fields = ["project", "line", "type", "description", "priority", "department", "owner", "due"];
      var valid = true;
      fields.forEach(function (name) {
        var input = form.querySelector("[name='" + name + "']");
        if (input && !validateField(input)) valid = false;
      });
      var description = form.querySelector("[name='description']").value.trim();
      if (description.length < 8) {
        valid = false;
        var descField = form.querySelector("[name='description']").closest(".field");
        descField.classList.add("is-invalid");
      }
      if (!valid) {
        el.formError.hidden = false;
        el.formError.textContent = "请补全必填项，异常描述至少 8 个字，并指定责任人，便于责任部门判断。";
        var firstInvalid = form.querySelector(".field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var data = {};
      fields.forEach(function (name) {
        var input = form.querySelector("[name='" + name + "']");
        data[name] = input.value.trim();
      });
      data.impact = (form.querySelector("[name='impact']").value || "").trim();
      var nextNumber = state.records.reduce(function (max, r) {
        var n = Number(r.id.split("-").pop());
        return Math.max(max, n);
      }, 8) + 1;
      var id = "AH-2612-" + pad3(nextNumber);
      var record = {
        id: id,
        description: data.description,
        project: data.project,
        projectLine: data.line,
        type: data.type,
        priority: data.priority,
        department: data.department,
        owner: data.owner,
        due: data.due,
        status: "processing",
        createdAt: nowString(),
        closedAt: null,
        durationHours: null,
        impact: data.impact || "影响范围尚未评估，请责任部门在 24 小时内确认并更新。",
        rootCause: "责任部门尚未完成根因分析，请在 24 小时内补充初判结论。",
        tempAction: "责任人已接单，临时措施待现场确认后更新。",
        finalAction: "永久对策待根因分析完成后制定，计划在下一检修窗口落实。",
        timeline: [
          { time: nowString(), title: "异常上报", text: "运营管理岗通过工作台新建工单，责任人 " + data.owner + "，状态为处理中。" }
        ]
      };
      state.records.unshift(record);
      addActivity("运营管理岗新建异常 " + id, record.description + "，责任人 " + data.owner + "。", id, "amber");
      state.filters.page = 1;
      state.selectedId = id;
      closeModal("newAnomalyModal");
      resetNewForm();
      pendingFocus = { id: id, area: "kanban" };
      renderAll();
      document.getElementById("workspace").scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      toast("工单已创建", id + " 已进入处理中，责任人 " + data.owner + "，闭环率同步更新。", "success");
    });
  }

  /* ---------- 筛选重置 ---------- */

  function resetFilters() {
    state.filters.search = "";
    state.filters.priority = "all";
    state.filters.owner = "all";
    state.filters.dept = "all";
    state.filters.due = "all";
    state.filters.sort = "due";
    state.filters.sortDir = "asc";
    state.filters.page = 1;
    state.filters.project = null;
    state.typeFilter = null;
    state.activeDay = null;
    el.searchInput.value = "";
    el.tableSearch.value = "";
    el.clearSearch.hidden = true;
    el.clearTableSearch.hidden = true;
    renderAll();
  }

  /* ---------- 事件绑定 ---------- */

  function bindEvents() {
    $all("[data-modal-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-modal-open");
        if (name === "newAnomaly") {
          fillProjectSelect();
          resetNewForm();
        }
        openModal(name);
        if (el.mobileNav && !el.mobileNav.hidden) toggleMenu(false);
      });
    });

    $all("[data-modal-close]").forEach(function (btn) {
      btn.addEventListener("click", function () { closeModal(btn); });
    });

    document.addEventListener("click", function (event) {
      var modalClose = event.target.closest("[data-modal-close]");
      if (modalClose) {
        closeModal(modalClose);
        return;
      }
      var panelAction = event.target.closest("[data-panel-action]");
      if (panelAction) {
        var pid = panelAction.getAttribute("data-id");
        var act = panelAction.getAttribute("data-panel-action");
        if (act === "assign") openAssign(pid);
        else if (act === "reopen") changeStatus(pid, "processing", "panel");
        else advanceStatus(pid, "panel");
        return;
      }
      var detailAction = event.target.closest("[data-detail-action]");
      if (detailAction) {
        var did = detailAction.getAttribute("data-id");
        if (detailAction.getAttribute("data-detail-action") === "reopen") changeStatus(did, "processing", "detail");
        else advanceStatus(did, "detail");
        return;
      }
      var advance = event.target.closest("[data-advance]");
      if (advance) {
        event.stopPropagation();
        advanceStatus(advance.getAttribute("data-advance"), "kanban");
        return;
      }
      var rowAction = event.target.closest("[data-action='advance']");
      if (rowAction) {
        event.stopPropagation();
        advanceStatus(rowAction.getAttribute("data-id"), "table");
        return;
      }
      var select = event.target.closest("[data-select]");
      if (select) {
        selectRecord(select.getAttribute("data-select"));
        return;
      }
      var copy = event.target.closest("[data-copy-id]");
      if (copy) {
        var copyId = copy.getAttribute("data-copy-id");
        copyText(copyId, "已复制", "工单编号 " + copyId + " 已复制到剪贴板。");
        return;
      }
      var typeBtn = event.target.closest("[data-type]");
      if (typeBtn) {
        state.typeFilter = state.typeFilter === typeBtn.getAttribute("data-type") ? null : typeBtn.getAttribute("data-type");
        state.activeDay = null;
        state.filters.page = 1;
        renderAll();
        return;
      }
      var clearTag = event.target.closest("[data-clear]");
      if (clearTag) {
        var what = clearTag.getAttribute("data-clear");
        if (what === "type") state.typeFilter = null;
        if (what === "project") state.filters.project = null;
        if (what === "search") {
          state.filters.search = "";
          el.searchInput.value = "";
          el.tableSearch.value = "";
        }
        state.filters.page = 1;
        renderAll();
        return;
      }
      var recordNode = event.target.closest("[data-record]");
      if (recordNode && !recordNode.classList.contains("task-card")) {
        openDetail(recordNode.getAttribute("data-record"));
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && openModalEl) {
        closeModal(openModalEl);
        return;
      }
      trapFocus(event);
      if (event.target.closest && event.target.closest("button, a, input, select, textarea")) return;
      var row = event.target.closest && event.target.closest("tr[data-record]");
      if (row && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openDetail(row.getAttribute("data-record"));
      }
    });

    el.priorityChips.addEventListener("click", function (event) {
      var chip = event.target.closest("[data-priority]");
      if (!chip) return;
      state.filters.priority = chip.getAttribute("data-priority");
      state.filters.page = 1;
      renderAll();
    });

    el.dueChips.addEventListener("click", function (event) {
      var chip = event.target.closest("[data-due]");
      if (!chip) return;
      state.filters.due = chip.getAttribute("data-due");
      state.filters.page = 1;
      renderAll();
    });

    el.ownerFilter.addEventListener("change", function () {
      state.filters.owner = el.ownerFilter.value;
      state.filters.page = 1;
      renderAll();
    });

    el.deptFilter.addEventListener("change", function () {
      state.filters.dept = el.deptFilter.value;
      state.filters.page = 1;
      renderAll();
    });

    function applySearch(value) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.filters.search = value;
        state.filters.page = 1;
        renderAll();
      }, 140);
    }

    el.searchInput.addEventListener("input", function () {
      var value = el.searchInput.value.trim();
      el.clearSearch.hidden = !value;
      if (el.tableSearch.value !== el.searchInput.value) el.tableSearch.value = el.searchInput.value;
      el.clearTableSearch.hidden = !value;
      applySearch(value);
    });

    el.clearSearch.addEventListener("click", function () {
      el.searchInput.value = "";
      el.tableSearch.value = "";
      state.filters.search = "";
      state.filters.page = 1;
      el.clearSearch.hidden = true;
      el.clearTableSearch.hidden = true;
      el.searchInput.focus();
      renderAll();
    });

    el.tableSearch.addEventListener("input", function () {
      var value = el.tableSearch.value.trim();
      el.clearTableSearch.hidden = !value;
      if (el.searchInput.value !== el.tableSearch.value) el.searchInput.value = el.tableSearch.value;
      el.clearSearch.hidden = !value;
      applySearch(value);
    });

    el.clearTableSearch.addEventListener("click", function () {
      el.tableSearch.value = "";
      el.searchInput.value = "";
      state.filters.search = "";
      state.filters.page = 1;
      el.clearTableSearch.hidden = true;
      el.clearSearch.hidden = true;
      el.tableSearch.focus();
      renderAll();
    });

    $all(".th-sort").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-sort");
        if (state.filters.sort === key) {
          state.filters.sortDir = state.filters.sortDir === "desc" ? "asc" : "desc";
        } else {
          state.filters.sort = key;
          state.filters.sortDir = "asc";
        }
        state.filters.page = 1;
        renderAll();
      });
    });

    el.prevPage.addEventListener("click", function () {
      if (state.filters.page > 1) {
        state.filters.page -= 1;
        renderTable();
      }
    });

    el.nextPage.addEventListener("click", function () {
      state.filters.page += 1;
      renderTable();
    });

    el.resetFilters.addEventListener("click", resetFilters);
    el.railReset.addEventListener("click", resetFilters);

    el.exportBtn.addEventListener("click", exportCsv);
    el.exportBtnBottom.addEventListener("click", exportCsv);

    el.rangeTabs.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-range]");
      if (!btn) return;
      state.range = Number(btn.getAttribute("data-range"));
      state.activeDay = null;
      renderAll();
      refreshFullscreen();
    });

    el.dimTabs.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-dim]");
      if (!btn) return;
      state.dim = btn.getAttribute("data-dim");
      renderCharts();
      renderLinkBar();
      syncSegmented();
      refreshFullscreen();
    });

    el.fsRangeTabs.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-range]");
      if (!btn) return;
      state.range = Number(btn.getAttribute("data-range"));
      state.activeDay = null;
      renderAll();
      refreshFullscreen();
    });

    el.fsDimTabs.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-dim]");
      if (!btn) return;
      state.dim = btn.getAttribute("data-dim");
      renderCharts();
      renderLinkBar();
      syncSegmented();
      refreshFullscreen();
    });

    $all("[data-fullscreen]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openChartModal(btn.getAttribute("data-fullscreen"));
      });
    });

    el.clearLink.addEventListener("click", function () {
      state.activeDay = null;
      state.typeFilter = null;
      state.filters.page = 1;
      renderAll();
    });

    el.projectList.addEventListener("click", function (event) {
      var row = event.target.closest("[data-project]");
      if (!row) return;
      var code = row.getAttribute("data-project");
      state.filters.project = state.filters.project === code ? null : code;
      state.filters.page = 1;
      renderAll();
      document.getElementById("workspace").scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      if (state.filters.project) {
        toast("已按项目筛选", "看板与明细已切换到「" + projectByCode(code).name + "」，再次点击可取消。", "success");
      }
    });

    el.activityList.addEventListener("click", function (event) {
      var item = event.target.closest("[data-record]");
      if (item) openDetail(item.getAttribute("data-record"));
    });

    el.panelFullDetail.addEventListener("click", function () {
      if (state.selectedId) openDetail(state.selectedId);
    });

    el.filterToggle.addEventListener("click", function () {
      var open = el.filterRail.classList.toggle("is-open");
      el.filterToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    el.filterClose.addEventListener("click", function () {
      el.filterRail.classList.remove("is-open");
      el.filterToggle.setAttribute("aria-expanded", "false");
      el.filterToggle.focus();
    });

    el.noticeList.addEventListener("click", function (event) {
      var notice = event.target.closest("[data-open-record]");
      if (!notice) return;
      closeModal("notificationsModal");
      openDetail(notice.getAttribute("data-open-record"));
    });

    el.markAllRead.addEventListener("click", function () {
      $all(".notice", el.noticeList).forEach(function (n) { n.classList.add("is-read"); });
      el.notifyDot.hidden = true;
      var sub = document.getElementById("notificationsSub");
      if (sub) sub.textContent = "3 条通知已全部标记为已读";
      var bell = document.querySelector('button[data-modal-open="notifications"]');
      if (bell) bell.setAttribute("aria-label", "通知中心，无未读");
      toast("通知已读", "3 条通知已全部标记为已读。", "success");
    });

    el.feedbackForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var message = el.feedbackForm.querySelector("[name='message']");
      if (message.value.trim().length < 10) {
        el.feedbackError.hidden = false;
        el.feedbackError.textContent = "请至少输入 10 个字，说明页面位置、操作步骤与期望结果。";
        message.focus();
        return;
      }
      el.feedbackError.hidden = true;
      closeModal("feedbackModal");
      el.feedbackForm.reset();
      toast("反馈已提交", "数字化中心已收到反馈，编号 FB-2612-014，将在 1 个工作日内响应。", "success");
    });

    el.confirmReset.addEventListener("click", function () {
      state.records = clone(INITIAL_RECORDS);
      state.activities = clone(INITIAL_ACTIVITIES);
      state.selectedId = null;
      state.assignId = null;
      state.typeFilter = null;
      state.activeDay = null;
      state.filters = { search: "", priority: "all", owner: "all", dept: "all", due: "all", sort: "due", sortDir: "asc", project: null, page: 1 };
      el.searchInput.value = "";
      el.tableSearch.value = "";
      el.clearSearch.hidden = true;
      el.clearTableSearch.hidden = true;
      closeModal("resetModal");
      renderAll();
      toast("数据已重置", "已恢复到初始 10 条异常工单与 5 条闭环动态。", "success");
    });

    el.menuBtn.addEventListener("click", function () {
      toggleMenu(el.mobileNav.hidden);
    });

    $all("#mobileNav a").forEach(function (link) {
      link.addEventListener("click", function () { toggleMenu(false); });
    });

    $all('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var id = link.getAttribute("href");
        if (!id || id === "#") return;
        var target = document.querySelector(id);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
        if (history.replaceState) history.replaceState(null, "", id);
      });
    });

    /* 拖动流转状态 */
    el.kanban.addEventListener("dragstart", function (event) {
      var card = event.target.closest(".task-card");
      if (!card) return;
      dragId = card.getAttribute("data-record");
      if (event.dataTransfer) {
        event.dataTransfer.setData("text/plain", dragId);
        event.dataTransfer.effectAllowed = "move";
      }
      card.classList.add("is-dragging");
      document.body.classList.add("is-dragging");
    });

    el.kanban.addEventListener("dragend", function () {
      dragId = null;
      document.body.classList.remove("is-dragging");
      $all(".task-card.is-dragging", el.kanban).forEach(function (c) { c.classList.remove("is-dragging"); });
      $all(".kanban__column.is-drop-target", el.kanban).forEach(function (c) { c.classList.remove("is-drop-target"); });
    });

    el.kanban.addEventListener("dragover", function (event) {
      var column = event.target.closest(".kanban__column");
      if (!column || !dragId) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      $all(".kanban__column.is-drop-target", el.kanban).forEach(function (c) {
        if (c !== column) c.classList.remove("is-drop-target");
      });
      column.classList.add("is-drop-target");
    });

    el.kanban.addEventListener("dragleave", function (event) {
      var column = event.target.closest(".kanban__column");
      if (!column) return;
      if (event.relatedTarget && column.contains(event.relatedTarget)) return;
      column.classList.remove("is-drop-target");
    });

    el.kanban.addEventListener("drop", function (event) {
      var column = event.target.closest(".kanban__column");
      if (!column) return;
      event.preventDefault();
      var id = dragId || (event.dataTransfer ? event.dataTransfer.getData("text/plain") : "");
      column.classList.remove("is-drop-target");
      document.body.classList.remove("is-dragging");
      if (id) changeStatus(id, column.getAttribute("data-status"), "drop");
    });

    el.assignForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var record = recordById(state.assignId);
      if (!record) {
        closeModal("assignModal");
        return;
      }
      var name = el.assignOwner.value;
      var owner = ownerByName(name);
      if (!owner) {
        el.assignError.hidden = false;
        el.assignError.textContent = "请选择一位责任人。";
        el.assignOwner.focus();
        return;
      }
      var previous = ownerName(record);
      record.owner = name;
      record.department = owner.dept;
      record.timeline.unshift({
        time: nowString(),
        title: "更换责任人",
        text: "责任人由 " + previous + " 变更为 " + name + "（" + owner.dept + "），责任部门同步更新。"
      });
      addActivity("更换责任人 " + record.id, record.id + " 的责任人变更为 " + name + "，责任部门同步为 " + owner.dept + "。", record.id, "amber");
      el.assignError.hidden = true;
      closeModal("assignModal");
      pendingFocus = { id: record.id, area: "panel" };
      renderAll();
      toast("责任人已更新", record.id + " 的责任人已变更为 " + name + "，责任部门同步为 " + owner.dept + "。", "success");
    });

    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (trendChart) trendChart.resize();
        if (mixChart) mixChart.resize();
        if (fsChart) fsChart.resize();
        updateTableHint();
      }, 120);
    });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        if (trendChart) trendChart.resize();
        if (mixChart) mixChart.resize();
      });
      if (el.trendChart) ro.observe(el.trendChart);
      if (el.mixChart) ro.observe(el.mixChart);
    }
  }

  function openAssign(id) {
    var record = recordById(id);
    if (!record) return;
    state.assignId = id;
    fillOwnerSelects();
    el.assignOwner.value = record.owner || OWNERS[0].name;
    el.assignError.hidden = true;
    openModal("assignModal");
  }

  function toggleMenu(open) {
    el.mobileNav.hidden = !open;
    el.menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    el.menuBtn.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
  }

  /* ---------- 初始化 ---------- */

  function cacheElements() {
    el.kpiOpenValue = $("#kpiOpenValue");
    el.kpiRateValue = $("#kpiRateValue");
    el.kpiTimeValue = $("#kpiTimeValue");
    el.kpiOverdueValue = $("#kpiOverdueValue");
    el.kpiOverdueNote = $("#kpiOverdueNote");
    el.sparkOpen = $("#sparkOpen");
    el.sparkTime = $("#sparkTime");

    el.trendChart = $("#trendChart");
    el.mixChart = $("#mixChart");
    el.mixLegend = $("#mixLegend");
    el.linkText = $("#linkText");
    el.clearLink = $("#clearLink");
    el.analysisScope = $("#analysisScope");

    el.filterRail = $("#filterRail");
    el.filterToggle = $("#filterToggle");
    el.filterClose = $("#filterClose");
    el.railReset = $("#railReset");
    el.searchInput = $("#searchInput");
    el.clearSearch = $("#clearSearch");
    el.priorityChips = $("#priorityChips");
    el.ownerFilter = $("#ownerFilter");
    el.deptFilter = $("#deptFilter");
    el.dueChips = $("#dueChips");
    el.scopeSummary = $("#scopeSummary");
    el.scopeSummaryMobile = $("#scopeSummaryMobile");
    el.activeFilters = $("#activeFilters");

    el.kanban = $("#kanban");
    el.detailPanel = $("#detailPanel");
    el.panelBody = $("#panelBody");
    el.panelFoot = $("#panelFoot");
    el.panelFullDetail = $("#panelFullDetail");

    el.tableSearch = $("#tableSearch");
    el.clearTableSearch = $("#clearTableSearch");
    el.tableHint = $("#tableHint");
    el.tableScroll = $("#tableScroll");
    el.tableFoot = $(".table-section .table-foot");
    el.totalCount = $("#totalCount");
    el.resultCount = $("#resultCount");
    el.anomalyTbody = $("#anomalyTbody");
    el.emptyState = $("#emptyState");
    el.pageInfo = $("#pageInfo");
    el.pageLabel = $("#pageLabel");
    el.prevPage = $("#prevPage");
    el.nextPage = $("#nextPage");
    el.resetFilters = $("#resetFilters");
    el.exportBtn = $("#exportBtn");
    el.exportBtnBottom = $("#exportBtnBottom");

    el.projectList = $("#projectList");
    el.activityList = $("#activityList");

    el.detailTitle = $("#detailTitle");
    el.detailBody = $("#detailBody");
    el.detailFoot = $("#detailFoot");

    el.newAnomalyForm = $("#newAnomalyForm");
    el.projectSelect = $("#projectSelect");
    el.descCount = $("#descCount");
    el.formError = $("#formError");
    el.ownerSelect = $("#ownerSelect");

    el.chartModalTitle = $("#chartModalTitle");
    el.chartModalSub = $("#chartModalSub");
    el.fullscreenChart = $("#fullscreenChart");
    el.fsRangeTabs = $("#fsRangeTabs");
    el.fsDimTabs = $("#fsDimTabs");
    el.fsInsight = $("#fsInsight");
    el.fsLegend = $("#fsLegend");

    el.assignOwner = $("#assignOwner");
    el.assignError = $("#assignError");
    el.assignForm = $("#assignForm");

    el.noticeList = $("#noticeList");
    el.markAllRead = $("#markAllRead");
    el.notifyDot = $("#notifyDot");
    el.feedbackForm = $("#feedbackForm");
    el.feedbackError = $("#feedbackError");
    el.confirmReset = $("#confirmReset");
    el.toastRegion = $("#toastRegion");

    el.rangeTabs = $("#rangeTabs");
    el.dimTabs = $("#dimTabs");
    el.menuBtn = $("#menuBtn");
    el.mobileNav = $("#mobileNav");
  }

  function init() {
    cacheElements();
    fillOwnerSelects();
    setupNewForm();
    bindEvents();
    renderAll();
    requestAnimationFrame(function () {
      if (trendChart) trendChart.resize();
      if (mixChart) mixChart.resize();
      updateTableHint();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
