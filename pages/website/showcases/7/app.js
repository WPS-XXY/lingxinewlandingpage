"use strict";

const priceList = [
  { code: "C01", name: "美式咖啡", category: "咖啡", price: 18 }, { code: "C02", name: "拿铁", category: "咖啡", price: 24 },
  { code: "C03", name: "生椰拿铁", category: "咖啡", price: 28 }, { code: "T01", name: "茉莉绿茶", category: "茶饮", price: 14 },
  { code: "T02", name: "柠檬红茶", category: "茶饮", price: 16 }, { code: "T03", name: "杨枝甘露", category: "茶饮", price: 22 },
  { code: "B01", name: "黄油可颂", category: "烘焙", price: 15 }, { code: "B02", name: "提拉米苏", category: "烘焙", price: 26 },
  { code: "B03", name: "肉桂卷", category: "烘焙", price: 18 }
];
const stores = ["朝阳大悦城店", "海淀中关村店", "西单更新场店"];
const categories = ["咖啡", "茶饮", "烘焙"];
const orderSeeds = [
  { no: "DD260501", date: "2026/11/03", store: "朝阳大悦城店", code: "C01", qty: 2 }, { no: "DD260502", date: "2026/11/03", store: "海淀中关村店", code: "C03", qty: 1 },
  { no: "DD260503", date: "2026/11/04", store: "西单更新场店", code: "B02", qty: 3 }, { no: "DD260504", date: "2026/11/04", store: "朝阳大悦城店", code: "T03", qty: 2 },
  { no: "DD260505", date: "2026/11/05", store: "海淀中关村店", code: "C02", qty: 4 }, { no: "DD260506", date: "2026/11/05", store: "西单更新场店", code: "T01", qty: 5 },
  { no: "DD260507", date: "2026/11/06", store: "朝阳大悦城店", code: "B01", qty: 6 }, { no: "DD260508", date: "2026/11/06", store: "海淀中关村店", code: "T02", qty: 3 },
  { no: "DD260509", date: "2026/11/07", store: "西单更新场店", code: "C03", qty: 2 }, { no: "DD260510", date: "2026/11/07", store: "朝阳大悦城店", code: "C02", qty: 1 },
  { no: "DD260511", date: "2026/11/08", store: "海淀中关村店", code: "B03", qty: 4 }, { no: "DD260512", date: "2026/11/08", store: "西单更新场店", code: "C01", qty: 2 }
];
const orders = orderSeeds.map(order => {
  const item = priceList.find(product => product.code === order.code);
  return { ...order, category: item.category, name: item.name, price: item.price, amount: item.price * order.qty };
});

const lessons = [
  {
    kind: "lookup", title: "VLOOKUP 跨表匹配", task: "用 VLOOKUP 为订单匹配商品单价，再完成 3 道小测。",
    selectLabel: "选择订单", runLabel: "运行公式", resultLabel: "查找结果", secondTab: "价目表", secondCount: "9 项",
    secondHint: "从 A 列开始查找，C 列单价是第 3 列。", focus: [4, 7],
    legend: [["查找值", "本行商品编码"], ["A:C", "价目表查找区域"], ["3", "返回第 3 列单价"], ["0", "精确匹配"]],
    quiz: [
      { q: "「价目表」里 A 列是商品编码、B 列是商品名称、C 列是单价。公式 =VLOOKUP(E2,价目表!A:C,?,0) 的问号处应填几？", options: ["1", "2", "3", "4"], answer: 2, explain: "从查找列 A 数起，单价在 C 列，也就是第 3 列，所以填 3。" },
      { q: "VLOOKUP 最后一个参数填 0 表示什么？", options: ["近似匹配", "精确匹配", "只查找数字", "不复制格式"], answer: 1, explain: "0（或 FALSE）表示精确匹配：编码必须完全一致才返回值，否则返回 #N/A，这是最常用的写法。" },
      { q: "=VLOOKUP(\"C02\",价目表!A2:C10,2,0) 的计算结果是什么？", options: ["C02", "拿铁", "24", "#N/A"], answer: 1, explain: "C02 对应拿铁，第 2 列（商品名称）是「拿铁」；单价 24 在第 3 列。" }
    ]
  },
  {
    kind: "sumif", title: "SUMIF 条件汇总", task: "用 SUMIF 按门店和品类汇总销售额，再完成 3 道小测。",
    selectLabel: "选择汇总条件", runLabel: "运行公式", resultLabel: "汇总结果", secondTab: "门店汇总", secondCount: "3 店",
    secondHint: "汇总由同一订单明细计算，三店合计应等于订单总额。", focus: [2, 3, 8],
    legend: [["条件区域", "C 列门店或 D 列品类"], ["条件", "文字加英文双引号"], ["I:I", "销售额求和区域"], ["核对", "合计不能漏算"]],
    quiz: [
      { q: "要统计「海淀中关村店」的全部销售额，SUMIF 的条件区域应选择哪一列？", options: ["B 下单日期", "C 门店", "D 品类", "E 商品编码"], answer: 1, explain: "条件是按门店筛选，所以条件区域用 C 列（门店），公式：=SUMIF(C:C,\"海淀中关村店\",I:I)。" },
      { q: "在 12 条订单的「订单明细」里，=SUMIF(D:D,\"咖啡\",I:I) 的计算结果是？", options: ["¥162", "¥240", "¥276", "¥678"], answer: 2, explain: "咖啡类 6 笔订单：36 + 28 + 96 + 56 + 24 + 36 = ¥276。" },
      { q: "想统计单价大于 20 元的订单，COUNTIF 的条件应该怎么写？", options: ["\">20\"", "≥20", ">\"20\"", "20以上"], answer: 0, explain: "比较符号与数字一起放进英文双引号里写成 \">20\"，COUNTIF 才能识别为「大于 20」。" }
    ]
  },
  {
    kind: "if", title: "IF 嵌套判断", task: "用嵌套 IF 按订单金额自动分级，再完成 3 道小测。",
    selectLabel: "选择订单金额", runLabel: "运行公式", resultLabel: "分级结果", secondTab: "分级规则", secondCount: "3 档",
    secondHint: "先判断大数，再判断小数；文字结果必须加英文双引号。", focus: [8],
    legend: [["≥ ¥90", "A 类大单"], ["≥ ¥60", "B 类标准单"], ["< ¥60", "C 类小单"], ["顺序", "先大数后小数"]],
    quiz: [
      { q: "=IF(I2>=60,\"达标\",\"加油\")，当 I2 = 72 时，公式返回什么？", options: ["达标", "加油", "72", "#VALUE!"], answer: 0, explain: "72 >= 60 成立，返回第二个参数「达标」。" },
      { q: "下面哪个公式能正确地把 ¥90 以上评为 A 类、¥60 以上评为 B 类、其余评为 C 类？", options: ["=IF(I2>=60,\"B\",IF(I2>=90,\"A\",\"C\"))", "=IF(I2>=90,\"A\",IF(I2>=60,\"B\",\"C\"))", "=IF(I2>=90,A,IF(I2>=60,B,C))", "=IF(I2>=90,\"A\",\"B\",\"C\")"], answer: 1, explain: "先判断大数 90，再判断 60；文字结果都加英文双引号。选项 A 顺序反了，选项 C 没加引号，选项 D 参数个数不对。" },
      { q: "公式 =IF(I2>50,优秀,一般) 出现了 #NAME? 错误，最可能的原因是什么？", options: ["IF 不能判断数字", "I2 单元格是空的", "文字结果没有加英文双引号", "公式太长"], answer: 2, explain: "优秀、一般没有加引号，Excel 会当作未定义的名称，报 #NAME?。改成 \"优秀\"、\"一般\" 即可。" }
    ]
  },
  {
    kind: "pivot", title: "数据透视表上手", task: "组合行列字段生成销售矩阵，再完成 3 道小测。",
    selectLabel: "选择行列字段", runLabel: "生成透视表", resultLabel: "透视结果", secondTab: "透视预览", secondCount: "3 × 3",
    secondHint: "默认行=门店、列=品类、值=销售额求和。", focus: [2, 3, 8],
    legend: [["行", "决定纵向分组"], ["列", "决定横向分组"], ["值", "销售额默认求和"], ["刷新", "源数据更新后刷新"]],
    quiz: [
      { q: "想让「门店」作为透视表的每一行，应该把「门店」字段拖到哪个区域？", options: ["筛选", "列", "行", "值"], answer: 2, explain: "字段放到「行」区域，每个门店占一行；放到「列」区域，门店就会变成横向的列标题。" },
      { q: "把数字字段拖进「值」区域时，Excel 默认使用哪种汇总方式？", options: ["计数", "求和", "平均值", "最大值"], answer: 1, explain: "数字字段默认是「求和项」，文本字段才会默认「计数项」，可在「值字段设置」里修改。" },
      { q: "门店又上传了新订单，透视表数字没变化，应该怎么做？", options: ["重新打开文件", "右键透视表 → 刷新", "重新输入公式", "复制透视表"], answer: 1, explain: "透视表读取的是缓存，源数据变化后需要右键 → 刷新（或「分析」选项卡 → 刷新）才会重新计算。" }
    ]
  }
];

const STORAGE_KEY = "excel-micro-course:full-course:v1";
const PREVIOUS_KEY = "excel-micro-course:lesson-1:v2";
const LEGACY_KEY = "excel-micro-course:lesson-1:v1";
let currentLessonIndex = 0;
let answersByLesson = lessons.map(() => Array(3).fill(-1));
let activityDates = [];

try {
  const full = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  const previous = JSON.parse(localStorage.getItem(PREVIOUS_KEY) || "null");
  const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
  lessons.forEach((lesson, lessonIndex) => {
    const source = Array.isArray(full?.answersByLesson?.[lessonIndex]) ? full.answersByLesson[lessonIndex] : lessonIndex === 0 ? (previous?.answers || legacy) : null;
    if (Array.isArray(source)) {
      answersByLesson[lessonIndex] = lesson.quiz.map((question, questionIndex) => {
        const value = source[questionIndex];
        return Number.isInteger(value) && value >= -1 && value < question.options.length ? value : -1;
      });
    }
  });
  const dates = full?.activityDates || previous?.activityDates || [];
  if (Array.isArray(dates)) activityDates = [...new Set(dates.filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date)))].sort();
  if (Number.isInteger(full?.currentLessonIndex)) currentLessonIndex = Math.max(0, Math.min(lessons.length - 1, full.currentLessonIndex));
} catch (_) {}

const yuan = value => `¥${value.toLocaleString("zh-CN")}`;
const escapeHtml = value => String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
const localDateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const currentLesson = () => lessons[currentLessonIndex];
const currentAnswers = () => answersByLesson[currentLessonIndex];
const isLessonComplete = index => answersByLesson[index].every((answer, questionIndex) => answer === lessons[index].quiz[questionIndex].answer);
const isUnlocked = index => index === 0 || isLessonComplete(index - 1);
const completedCount = () => lessons.filter((_, index) => isLessonComplete(index)).length;
if (!isUnlocked(currentLessonIndex)) currentLessonIndex = 0;

function saveLearningState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentLessonIndex, answersByLesson, activityDates })); } catch (_) {}
}
function recordActivity() {
  const today = localDateKey();
  if (!activityDates.includes(today)) activityDates = [...activityDates, today].sort();
  saveLearningState();
}
function calculateStreak() {
  if (!activityDates.length) return 0;
  const dateSet = new Set(activityDates);
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!dateSet.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dateSet.has(localDateKey(cursor))) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}
function getStats() {
  const answers = currentAnswers();
  const quiz = currentLesson().quiz;
  const answered = answers.filter(answer => answer >= 0).length;
  const correct = quiz.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);
  return { answered, correct, wrong: answered - correct, unanswered: quiz.length - answered, accuracy: answered ? Math.round(correct / answered * 100) : null, learningPercent: Math.round(answered / quiz.length * 100), masteryPercent: Math.round(correct / quiz.length * 100), streak: calculateStreak() };
}
function sumBy(key, value) {
  const hit = orders.filter(order => order[key] === value);
  return { count: hit.length, qty: hit.reduce((sum, order) => sum + order.qty, 0), total: hit.reduce((sum, order) => sum + order.amount, 0) };
}
const gradeOf = amount => amount >= 90 ? "A 类大单" : amount >= 60 ? "B 类标准单" : "C 类小单";

const quizRoot = document.getElementById("quiz-root");
const resetButton = document.getElementById("reset-quiz");
const completion = document.getElementById("completion");
const nextLessonButton = document.getElementById("next-lesson");
const trial = document.getElementById("trial");
const trialTitle = document.getElementById("trial-title");
const quizTitle = document.getElementById("quiz-title");
const firstLessonButton = document.getElementById("lesson-1-button");
const firstAction = document.querySelector("[data-first-action]");
const progressLabel = document.getElementById("progress-label");
const answeredLabel = document.getElementById("answered-label");
const progressBar = document.querySelector("[data-progressbar]");
const startPracticeButton = document.querySelector("[data-start-practice]");
const demoOrder = document.getElementById("demo-order");
const demoFormula = document.getElementById("demo-formula");
const demoOutput = document.getElementById("demo-output");
const demoResult = document.querySelector(".demo-result");
const demoResultLabel = demoResult.querySelector(":scope > span");
const heroLessonList = document.getElementById("hero-lesson-list");
const sidebarLessonList = document.getElementById("sidebar-lesson-list");
const letters = ["A", "B", "C", "D"];

function renderTable({ columns, rows, className, label, focusColumns = [] }) {
  const head = columns.map((column, index) => `<th scope="col" class="${column.numeric ? "number" : ""} ${focusColumns.includes(index) ? "focus-column" : ""}"><span class="column-letter">${String.fromCharCode(65 + index)}</span>${escapeHtml(column.label)}</th>`).join("");
  const body = rows.map(row => `<tr>${row.map((cell, index) => `<td class="${columns[index].numeric ? "number" : ""} ${focusColumns.includes(index) ? "focus-column" : ""} ${columns[index].lookup ? "lookup-result" : ""}">${escapeHtml(columns[index].currency ? yuan(cell) : cell)}</td>`).join("")}</tr>`).join("");
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${escapeHtml(label)}"><table class="data-table ${className}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}
const orderColumns = [{ label: "订单号" }, { label: "下单日期" }, { label: "门店" }, { label: "品类" }, { label: "商品编码" }, { label: "商品名称" }, { label: "数量", numeric: true }, { label: "单价", numeric: true, currency: true }, { label: "销售额", numeric: true, currency: true }];
const orderRows = orders.map(order => [order.no, order.date, order.store, order.category, order.code, order.name, order.qty, order.price, order.amount]);

function pivotTableHTML(rowKey) {
  const columnKey = rowKey === "store" ? "category" : "store";
  const rowValues = rowKey === "store" ? stores : categories;
  const columnValues = columnKey === "store" ? stores : categories;
  const rowLabel = rowKey === "store" ? "门店" : "品类";
  const columnLabel = columnKey === "store" ? "门店" : "品类";
  const rows = rowValues.map(rowValue => {
    const cells = columnValues.map(columnValue => orders.filter(order => order[rowKey] === rowValue && order[columnKey] === columnValue).reduce((sum, order) => sum + order.amount, 0));
    return { rowValue, cells, total: cells.reduce((sum, value) => sum + value, 0) };
  });
  const columnTotals = columnValues.map((_, index) => rows.reduce((sum, row) => sum + row.cells[index], 0));
  return `<table class="pivot-table" aria-label="按${rowLabel}和${columnLabel}汇总的销售额"><thead><tr><th scope="col">${rowLabel} / ${columnLabel}</th>${columnValues.map(value => `<th scope="col">${value}</th>`).join("")}<th scope="col">合计</th></tr></thead><tbody>${rows.map(row => `<tr><th scope="row">${row.rowValue}</th>${row.cells.map(value => `<td>${yuan(value)}</td>`).join("")}<td><strong>${yuan(row.total)}</strong></td></tr>`).join("")}<tr class="total-row"><th scope="row">合计</th>${columnTotals.map(value => `<td>${yuan(value)}</td>`).join("")}<td>${yuan(orders.reduce((sum, order) => sum + order.amount, 0))}</td></tr></tbody></table>`;
}

function renderTables() {
  const lesson = currentLesson();
  document.getElementById("order-table").innerHTML = renderTable({ columns: orderColumns, rows: orderRows, className: "orders", label: "12 笔订单明细，可左右滚动查看九列", focusColumns: lesson.focus });
  document.getElementById("orders-tab").innerHTML = `订单明细 <span>12 笔</span>`;
  document.getElementById("price-tab").innerHTML = `${lesson.secondTab} <span>${lesson.secondCount}</span>`;
  document.querySelector("#orders-panel .table-hint").innerHTML = `${lesson.kind === "lookup" ? "E 列商品编码是查找值，H 列单价由公式带回。" : lesson.kind === "sumif" ? "C 列门店、D 列品类用于筛选，I 列销售额用于求和。" : lesson.kind === "if" ? "I 列销售额按 90 元和 60 元分界线自动分级。" : "门店和品类组成行列，销售额作为求和值。"}<span>左右滑动查看完整列</span>`;
  document.querySelector("#price-panel .table-hint").innerHTML = `${lesson.secondHint}<span>左右滑动查看完整列</span>`;
  let content = "";
  if (lesson.kind === "lookup") {
    content = renderTable({ columns: [{ label: "商品编码" }, { label: "商品名称" }, { label: "单价", numeric: true, currency: true }], rows: priceList.map(item => [item.code, item.name, item.price]), className: "price", label: "九项商品价目表", focusColumns: [2] });
  } else if (lesson.kind === "sumif") {
    const rows = stores.map(store => { const result = sumBy("store", store); return [store, result.count, result.qty, result.total]; });
    rows.push(["合计", orders.length, orders.reduce((sum, order) => sum + order.qty, 0), orders.reduce((sum, order) => sum + order.amount, 0)]);
    content = renderTable({ columns: [{ label: "门店" }, { label: "订单数", numeric: true }, { label: "销量", numeric: true }, { label: "销售额", numeric: true, currency: true }], rows, className: "price", label: "三家门店销售汇总", focusColumns: [3] });
  } else if (lesson.kind === "if") {
    content = renderTable({ columns: [{ label: "销售额条件" }, { label: "订单等级" }, { label: "示例" }], rows: [["≥ ¥90", "A 类大单", "DD260505 · ¥96"], ["≥ ¥60 且 < ¥90", "B 类标准单", "DD260503 · ¥78"], ["< ¥60", "C 类小单", "DD260504 · ¥44"]], className: "price", label: "三档订单分级规则", focusColumns: [1] });
  } else {
    content = `<div class="table-scroll" tabindex="0" role="region" aria-label="门店和品类销售透视预览">${pivotTableHTML("store")}</div>`;
  }
  document.getElementById("price-table").innerHTML = content;
}

function renderDemoOptions() {
  const kind = currentLesson().kind;
  if (kind === "sumif") {
    demoOrder.innerHTML = `<optgroup label="按门店">${stores.map(store => `<option value="store:${store}">${store}</option>`).join("")}</optgroup><optgroup label="按品类">${categories.map(category => `<option value="category:${category}">${category}</option>`).join("")}</optgroup>`;
    demoOrder.value = "store:海淀中关村店";
  } else if (kind === "pivot") {
    demoOrder.innerHTML = `<option value="store">行：门店 · 列：品类</option><option value="category">行：品类 · 列：门店</option>`;
  } else {
    demoOrder.innerHTML = orders.map(order => `<option value="${order.no}">${order.no} · ${order.store} · ${kind === "if" ? yuan(order.amount) : order.code}</option>`).join("");
    demoOrder.value = kind === "if" ? "DD260505" : orders[0].no;
  }
}

function runDemo(shouldRecord = false) {
  const lesson = currentLesson();
  const kind = lesson.kind;
  demoResult.classList.toggle("is-matrix", kind === "pivot");
  if (kind === "lookup") {
    const order = orders.find(item => item.no === demoOrder.value) || orders[0];
    const product = priceList.find(item => item.code === order.code);
    demoFormula.textContent = `=VLOOKUP("${order.code}",价目表!A:C,3,0)`;
    demoOutput.textContent = `${order.no} · ${order.code}：${product.name}，单价 ${yuan(product.price)}`;
  } else if (kind === "sumif") {
    const separator = demoOrder.value.indexOf(":");
    const key = demoOrder.value.slice(0, separator);
    const value = demoOrder.value.slice(separator + 1);
    const result = sumBy(key, value);
    demoFormula.textContent = `=SUMIF(${key === "store" ? "C:C" : "D:D"},"${value}",I:I)`;
    demoOutput.textContent = `${value}：${result.count} 笔订单，销量 ${result.qty}，销售额 ${yuan(result.total)}`;
  } else if (kind === "if") {
    const order = orders.find(item => item.no === demoOrder.value) || orders[4];
    const row = orders.indexOf(order) + 2;
    demoFormula.textContent = `=IF(I${row}>=90,"A 类大单",IF(I${row}>=60,"B 类标准单","C 类小单"))`;
    demoOutput.textContent = `${order.no} · 销售额 ${yuan(order.amount)} → ${gradeOf(order.amount)}`;
  } else {
    const rowKey = demoOrder.value || "store";
    const rowLabel = rowKey === "store" ? "门店" : "品类";
    const columnLabel = rowKey === "store" ? "品类" : "门店";
    demoFormula.textContent = `行=${rowLabel}　列=${columnLabel}　值=销售额（求和）`;
    demoOutput.innerHTML = `<div class="pivot-result">${pivotTableHTML(rowKey)}</div>`;
  }
  if (shouldRecord) { recordActivity(); updateStats(); }
}

function renderLessonContent() {
  const lesson = currentLesson();
  document.title = `${lesson.title}｜函数小课`;
  document.querySelector(".lesson-heading .lesson-kicker").innerHTML = `第 ${currentLessonIndex + 1} 课 · ${lesson.title} <span>5 分钟</span>`;
  document.getElementById("course-page-title").textContent = lesson.title;
  document.querySelector(".lesson-focus").innerHTML = `<strong>本节任务</strong>${lesson.task}`;
  trial.setAttribute("aria-label", `第 ${currentLessonIndex + 1} 课 ${lesson.title} 学习区`);
  trialTitle.textContent = lesson.kind === "pivot" ? "透视操作区" : "公式操作区";
  quizTitle.textContent = lesson.kind === "pivot" ? "操作小测" : "公式小测";
  document.querySelector("label[for=demo-order]").textContent = lesson.selectLabel;
  document.getElementById("run-demo").textContent = lesson.runLabel;
  demoResultLabel.textContent = lesson.resultLabel;
  document.querySelector(".formula-legend").innerHTML = lesson.legend.map(([title, text]) => `<li><strong>${title}</strong><span>${text}</span></li>`).join("");
  renderTables();
  renderDemoOptions();
  runDemo(false);
  activateSheet("orders");
}

function formatQuestion(text) {
  return escapeHtml(text).replace(/VLOOKUP|SUMIF|COUNTIF|IF|#N\/A|#NAME\?|#VALUE!/g, match => `<code>${match}</code>`);
}
function buildQuiz() {
  quizRoot.innerHTML = currentLesson().quiz.map((question, questionIndex) => `<article class="question" data-question="${questionIndex}"><div class="question-title" id="question-${questionIndex}-title"><span class="question-number" data-question-number>${questionIndex + 1}</span><span>${formatQuestion(question.q)}</span></div><div class="quiz-options" role="group" aria-labelledby="question-${questionIndex}-title">${question.options.map((option, optionIndex) => `<button class="quiz-option" type="button" data-question="${questionIndex}" data-option="${optionIndex}" aria-pressed="false"><span class="option-letter">${letters[optionIndex]}</span><span class="option-copy">${escapeHtml(option)}</span></button>`).join("")}</div><p class="question-feedback" data-feedback aria-live="polite"></p></article>`).join("");
}

function renderLessonLists() {
  const markup = lessons.map((lesson, index) => {
    const unlocked = isUnlocked(index);
    const complete = isLessonComplete(index);
    const current = index === currentLessonIndex;
    const status = !unlocked ? "完成上一课解锁" : complete ? (current ? "当前 · 已完成" : "已完成") : current ? "正在学习" : "可学习";
    const action = !unlocked ? "待解锁" : current ? "当前" : complete ? "复习" : "学习";
    return `<li><button class="lesson-row ${current ? "lesson-first" : ""} ${complete ? "is-complete" : ""}" type="button" data-lesson-nav="${index}" ${!unlocked ? "disabled" : ""} ${current ? "aria-current=\"step\"" : ""} aria-label="第 ${index + 1} 课 ${lesson.title}，${status}"><span class="lesson-number">${complete ? "✓" : String(index + 1).padStart(2, "0")}</span><span class="lesson-copy"><strong>${lesson.title}</strong><span>${status} · 5 分钟</span></span><span class="lesson-action">${action}</span></button></li>`;
  }).join("");
  heroLessonList.innerHTML = markup;
  sidebarLessonList.innerHTML = markup;
}

function firstIncompleteIndex() {
  const index = lessons.findIndex((_, lessonIndex) => isUnlocked(lessonIndex) && !isLessonComplete(lessonIndex));
  return index === -1 ? 0 : index;
}
function updateCourseCtas() {
  const complete = completedCount();
  const hasProgress = complete > 0 || answersByLesson.some(answers => answers.some(answer => answer >= 0));
  const next = firstIncompleteIndex();
  const label = complete === lessons.length ? "复习完整课程" : hasProgress ? `继续第 ${next + 1} 课` : "进入第一课";
  document.querySelectorAll("[data-course-cta]").forEach(button => {
    if (button.classList.contains("card-cta")) button.innerHTML = `${label}<span aria-hidden="true">→</span>`;
    else button.textContent = label;
  });
}

function updateStats() {
  const stats = getStats();
  const setText = (selector, value) => document.querySelectorAll(selector).forEach(element => { element.textContent = value; });
  const setWidth = (selector, value) => document.querySelectorAll(selector).forEach(element => { element.style.width = `${value}%`; });
  progressLabel.textContent = `已答对 ${stats.correct} / 3`;
  answeredLabel.textContent = `已作答 ${stats.answered} / 3`;
  progressBar.setAttribute("aria-valuenow", String(stats.correct));
  setWidth("[data-progress-fill]", stats.masteryPercent);

  const overallPercent = Math.round(completedCount() / lessons.length * 100);
  setText("[data-course-progress]", `已完成 ${completedCount()} / ${lessons.length} 节`);
  setText("[data-course-percent]", `${overallPercent}%`);
  setWidth("[data-course-progress-fill]", overallPercent);
  document.getElementById("accuracy-value").textContent = stats.accuracy === null ? "—" : `${stats.accuracy}%`;
  document.getElementById("accuracy-note").textContent = stats.answered ? `${stats.correct} 题答对 · ${stats.answered} 题已作答` : "尚未作答";
  document.getElementById("streak-value").textContent = String(stats.streak);
  document.getElementById("streak-note").textContent = stats.streak ? "坚持学习，保持节奏" : "完成练习后开始记录";
  document.getElementById("mastery-value").textContent = `${stats.masteryPercent}%`;
  document.getElementById("mastery-note").textContent = `已答对 ${stats.correct} / 3 题`;
  document.querySelector("[data-mastery-bar]").setAttribute("aria-valuenow", String(stats.masteryPercent));
  setWidth("[data-mastery-fill]", stats.masteryPercent);
  setText("[data-learning-percent]", `${stats.learningPercent}%`);
  setText("[data-learning-note]", `已作答 ${stats.answered} / 3 题`);
  setText("[data-learning-label]", `已学 ${stats.answered} / 3 题`);
  document.querySelector("[data-learning-bar]").setAttribute("aria-valuenow", String(stats.learningPercent));
  setWidth("[data-learning-fill]", stats.learningPercent);
  setWidth("[data-chart-correct]", stats.correct / 3 * 100);
  setWidth("[data-chart-wrong]", stats.wrong / 3 * 100);
  setWidth("[data-chart-unanswered]", stats.unanswered / 3 * 100);
  setText("[data-chart-correct-count]", `${stats.correct} 题`);
  setText("[data-chart-wrong-count]", `${stats.wrong} 题`);
  setText("[data-chart-unanswered-count]", `${stats.unanswered} 题`);
  document.getElementById("feedback-bar").setAttribute("aria-label", `已答对 ${stats.correct} 题，待订正 ${stats.wrong} 题，未作答 ${stats.unanswered} 题`);
  resetButton.disabled = !stats.answered;

  const solvedAll = stats.correct === 3;
  completion.hidden = !solvedAll;
  if (solvedAll) {
    const finalLesson = currentLessonIndex === lessons.length - 1;
    completion.querySelector("strong").textContent = finalLesson ? "全部课程已完成" : `第 ${currentLessonIndex + 1} 课已完成`;
    completion.querySelector("p").textContent = finalLesson ? "你已完成 4 节微课和 12 道小测，可以回到任意一课复习。" : `下一课「${lessons[currentLessonIndex + 1].title}」已解锁，继续完成整套课程。`;
    nextLessonButton.textContent = finalLesson ? "回到第 1 课复习" : `继续下一课：${lessons[currentLessonIndex + 1].title} →`;
  }
  const nextIndex = currentAnswers().findIndex((answer, index) => answer !== currentLesson().quiz[index].answer);
  startPracticeButton.textContent = nextIndex === -1 ? "查看答题解析" : `${stats.answered ? "继续" : "开始"}第 ${nextIndex + 1} 题`;
  renderLessonLists();
  updateCourseCtas();
}

function updateQuiz() {
  currentLesson().quiz.forEach((question, questionIndex) => {
    const selected = currentAnswers()[questionIndex];
    const solved = selected === question.answer;
    const wrong = selected >= 0 && !solved;
    const questionElement = quizRoot.querySelector(`.question[data-question="${questionIndex}"]`);
    const number = questionElement.querySelector("[data-question-number]");
    const feedback = questionElement.querySelector("[data-feedback]");
    number.textContent = solved ? "✓" : String(questionIndex + 1);
    number.classList.toggle("solved", solved);
    questionElement.querySelectorAll(".quiz-option").forEach((button, optionIndex) => {
      const isSelected = selected === optionIndex;
      button.disabled = solved;
      button.setAttribute("aria-pressed", String(isSelected));
      button.classList.toggle("is-correct", solved && isSelected);
      button.classList.toggle("is-wrong", wrong && isSelected);
    });
    feedback.className = `question-feedback${solved ? " success" : wrong ? " error" : ""}`;
    feedback.innerHTML = solved ? `<strong>答对了！</strong>${escapeHtml(question.explain)}` : wrong ? "这个选项不对，再想想公式里每一段的意思。" : "";
  });
  updateStats();
}

quizRoot.addEventListener("click", event => {
  const button = event.target.closest(".quiz-option");
  if (!button) return;
  const questionIndex = Number(button.dataset.question);
  const optionIndex = Number(button.dataset.option);
  if (currentAnswers()[questionIndex] === currentLesson().quiz[questionIndex].answer) return;
  currentAnswers()[questionIndex] = optionIndex;
  recordActivity();
  updateQuiz();
  const solved = currentAnswers()[questionIndex] === currentLesson().quiz[questionIndex].answer;
  const focusTarget = solved ? quizRoot.querySelector(`.question[data-question="${questionIndex}"] [data-feedback]`) : quizRoot.querySelector(`.quiz-option[data-question="${questionIndex}"][data-option="${optionIndex}"]`);
  if (solved) focusTarget.setAttribute("tabindex", "-1");
  focusTarget.focus({ preventScroll: true });
});
resetButton.addEventListener("click", () => {
  answersByLesson[currentLessonIndex] = Array(3).fill(-1);
  saveLearningState();
  updateQuiz();
  quizRoot.querySelector(".quiz-option").focus({ preventScroll: true });
  progressLabel.textContent = "已重置，已答对 0 / 3";
});
nextLessonButton.addEventListener("click", () => {
  const nextIndex = currentLessonIndex < lessons.length - 1 ? currentLessonIndex + 1 : 0;
  switchLesson(nextIndex, true);
});
document.getElementById("run-demo").addEventListener("click", () => runDemo(true));
demoOrder.addEventListener("change", () => runDemo(true));

function activateSheet(name, moveFocus = false) {
  document.querySelectorAll("[data-sheet]").forEach(button => {
    const active = button.dataset.sheet === name;
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
    if (active && moveFocus) button.focus();
  });
  document.getElementById("orders-panel").hidden = name !== "orders";
  document.getElementById("price-panel").hidden = name !== "price";
}
document.querySelectorAll("[data-sheet]").forEach((button, index, tabs) => {
  button.addEventListener("click", () => { activateSheet(button.dataset.sheet); recordActivity(); updateStats(); });
  button.addEventListener("keydown", event => {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex !== null) { event.preventDefault(); activateSheet(tabs[nextIndex].dataset.sheet, true); recordActivity(); updateStats(); }
  });
});

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function setTrialOpen(open) {
  trial.hidden = !open;
  firstLessonButton.setAttribute("aria-expanded", String(open));
  firstAction.textContent = open ? "收起" : "展开";
}
function scrollToTrial() {
  trialTitle.focus({ preventScroll: true });
  trial.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
}
function openTrial() { setTrialOpen(true); updateStats(); requestAnimationFrame(scrollToTrial); }
function switchLesson(index, shouldScroll = false) {
  if (!isUnlocked(index)) return;
  currentLessonIndex = index;
  setTrialOpen(true);
  buildQuiz();
  renderLessonContent();
  updateQuiz();
  saveLearningState();
  if (shouldScroll) requestAnimationFrame(scrollToTrial);
}
function continueCourse() { switchLesson(firstIncompleteIndex(), true); }

firstLessonButton.addEventListener("click", () => {
  if (trial.hidden) openTrial();
  else { setTrialOpen(false); firstLessonButton.focus({ preventScroll: true }); }
});
document.querySelectorAll("[data-open-trial]").forEach(button => button.addEventListener("click", openTrial));
document.querySelectorAll("[data-course-cta]").forEach(button => button.addEventListener("click", continueCourse));
document.addEventListener("click", event => {
  const button = event.target.closest("[data-lesson-nav]");
  if (button && !button.disabled) switchLesson(Number(button.dataset.lessonNav), true);
});
startPracticeButton.addEventListener("click", () => {
  setTrialOpen(true);
  const nextIndex = currentAnswers().findIndex((answer, index) => answer !== currentLesson().quiz[index].answer);
  requestAnimationFrame(() => {
    if (nextIndex === -1) { quizTitle.focus({ preventScroll: true }); quizTitle.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }); return; }
    const question = quizRoot.querySelector(`.question[data-question="${nextIndex}"]`);
    const option = question.querySelector(".quiz-option:not(:disabled)");
    option.focus({ preventScroll: true });
    question.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
  });
});

buildQuiz();
renderLessonContent();
updateQuiz();
