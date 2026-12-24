/* =========================================================
   云衡科技 · 项目服务报价 —— 数据、状态与交互
   状态规范：任务（单据）→ 输入（可编辑字段）→ 校验 → 结果（实时合计）→ 撤销
   ========================================================= */

"use strict";

/* ---------- 目录数据：真实中文服务明细，含内部成本 ---------- */
const CATS = {
  design:  { name: "设计服务", color: "#2B2926" },
  dev:     { name: "开发实施", color: "#5A554D" },
  cloud:   { name: "云与部署", color: "#7A6A4F" },
  train:   { name: "培训支持", color: "#A89C87" },
  custom:  { name: "自定义",   color: "#C9C0AE" }
};
const CATS_LIST = Object.entries(CATS).map(([key, v]) => ({ key, ...v }));

const SERVICES = [
  { id: "D-101", cat: "design", name: "UI 界面设计",      spec: "高保真视觉稿，含设计标注与切图，交付 Figma 源文件", unit: "人天", price: 1600,  cost: 1100, qty: 5,  warn: "档期紧张" },
  { id: "D-102", cat: "design", name: "交互原型设计",    spec: "可点击高保真原型，覆盖核心业务流程，含两轮走查修改", unit: "人天", price: 1400,  cost: 950,  qty: 3,  warn: "" },
  { id: "D-103", cat: "design", name: "品牌视觉规范",    spec: "标志应用规范、配色与字体规范手册，交付 PDF 及源文件", unit: "套",   price: 12000, cost: 8200, qty: 1,  warn: "" },
  { id: "E-201", cat: "dev",    name: "前端开发（Web）",  spec: "Vue3 / React 技术栈，含响应式适配与主流浏览器兼容", unit: "人天", price: 1800,  cost: 1250, qty: 10, warn: "" },
  { id: "E-202", cat: "dev",    name: "后端接口开发",    spec: "Spring Boot / Node 微服务架构，含接口文档与前后端联调", unit: "人天", price: 2000, cost: 1400, qty: 12, warn: "档期紧张" },
  { id: "E-203", cat: "dev",    name: "微信小程序开发",  spec: "小程序全端开发，含体验版发布、审核提交与上架协助", unit: "个",   price: 28000, cost: 19500, qty: 1, warn: "" },
  { id: "E-204", cat: "dev",    name: "软件测试",        spec: "功能 / 兼容性 / 回归测试，输出缺陷报告与验收测试报告", unit: "人天", price: 1200, cost: 800,  qty: 5,  warn: "" },
  { id: "C-301", cat: "cloud",  name: "云服务器 ECS",    spec: "4 核 8G 通用型实例，5Mbps 固定带宽，含基础安全加固", unit: "年",   price: 5600,  cost: 4900, qty: 1,  warn: "" },
  { id: "C-302", cat: "cloud",  name: "云数据库 RDS",    spec: "MySQL 8.0 高可用版，含每日自动备份与资源监控告警", unit: "年",   price: 4200,  cost: 3650, qty: 1,  warn: "" },
  { id: "C-303", cat: "cloud",  name: "HTTPS 域名证书",  spec: "通配符域名证书，含部署安装与到期续期提醒服务", unit: "年",   price: 1800,  cost: 1450, qty: 1,  warn: "" },
  { id: "C-304", cat: "cloud",  name: "CI/CD 流水线搭建", spec: "代码提交自动构建与部署，含测试环境隔离与失败回滚方案", unit: "次", price: 8000, cost: 5200, qty: 1, warn: "" },
  { id: "T-401", cat: "train",  name: "团队技术培训",    spec: "线下 6 学时专题培训，含定制课件、实操演练与答疑", unit: "场",   price: 3500,  cost: 2100, qty: 1,  warn: "需提前两周预约" },
  { id: "T-402", cat: "train",  name: "运维托管（基础版）", spec: "工作日 9:00–18:00 响应，一般故障 4 小时内处置恢复", unit: "月", price: 2400, cost: 1650, qty: 6, warn: "" }
];

/* ---------- 状态 ---------- */
const state = {
  items: SERVICES.map((s,index) => ({ ...s, discount: 0, checked: [0,1,4,7].includes(index), custom: false })),
  tax: 0.06,
  catFilter: "all",
  history: [],
  customSeq: 1
};

const RING_LEN = 100.53; /* 2π × r16 */
const FIELD_LABEL = { price: "单价", cost: "成本", discount: "折扣", qty: "数量", name: "名称", spec: "规格", unit: "单位" };

/* ---------- 工具 ---------- */
const $ = sel => document.querySelector(sel);
const fmt = n => n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInt = n => n.toLocaleString("zh-CN");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function toCNAmount(num) {
  const digits = "零壹贰叁肆伍陆柒捌玖";
  const units = ["", "拾", "佰", "仟"];
  const bigUnits = ["", "万", "亿"];
  const n = Math.round(num * 100) / 100;
  if (n === 0) return "零元整";
  let intPart = Math.floor(n);
  const dec = Math.round((n - Math.floor(n)) * 100);

  const sections = [];
  while (intPart > 0) { sections.push(intPart % 10000); intPart = Math.floor(intPart / 10000); }
  let intStr = "";
  let zeroSectionPending = false;
  for (let i = sections.length - 1; i >= 0; i--) {
    const g = sections[i];
    let gs = "";
    let zeroFlag = false;
    for (let j = 3; j >= 0; j--) {
      const d = Math.floor(g / Math.pow(10, j)) % 10;
      if (d === 0) { zeroFlag = true; }
      else {
        if (zeroFlag && gs) gs += "零";
        gs += digits[d] + units[j];
        zeroFlag = false;
      }
    }
    if (gs !== "") {
      if (intStr !== "" && (g < 1000 || zeroSectionPending)) gs = "零" + gs;
      intStr += gs + bigUnits[i];
      zeroSectionPending = false;
    } else if (intStr !== "") {
      zeroSectionPending = true;
    }
  }

  const jiao = Math.floor(dec / 10), fen = dec % 10;
  let decStr = "";
  if (jiao === 0 && fen === 0) {
    decStr = "整";
  } else {
    if (jiao > 0) decStr = digits[jiao] + "角";
    else if (fen > 0 && intStr) decStr = "零";
    if (fen > 0) decStr += digits[fen] + "分";
  }
  return (intStr ? intStr + "元" : "") + decStr;
}

/* ---------- 计算口径 ----------
   行未税金额 = 单价 × 数量 ×（1 − 折扣率）
   未税合计 = Σ 行未税金额；税额 = 未税合计 × 税率；价税合计 = 未税合计 + 税额
   内部利润率 =（未税合计 − 成本合计）÷ 未税合计，成本仅内部可见
------------------------- */
const lineNet = i => i.price * i.qty * (1 - i.discount / 100);
const lineCost = i => i.cost * i.qty;
const picked = () => state.items.filter(i => i.checked);

function totals() {
  const p = picked();
  const net = p.reduce((s, i) => s + lineNet(i), 0);
  const cost = p.reduce((s, i) => s + lineCost(i), 0);
  const tax = net * state.tax;
  const gross = net + tax;
  const profit = net - cost;
  return { net, cost, tax, gross, profit, margin: net > 0 ? profit / net : null, count: p.length };
}

/* ---------- 撤销栈 ---------- */
function pushHistory(label) {
  state.history.push({
    label,
    items: state.items.map(i => ({ ...i })),
    tax: state.tax,
    customSeq: state.customSeq
  });
  if (state.history.length > 60) state.history.shift();
}

function undo() {
  const snap = state.history.pop();
  if (!snap) return;
  state.items = snap.items;
  state.tax = snap.tax;
  state.customSeq = snap.customSeq;
  syncTaxUI();
  renderAll();
  toast(`已撤销：${snap.label}`);
}

/* ---------- 提示条 ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

/* ---------- 校验 ---------- */
function validate(field, raw) {
  if (raw === "" || raw === null) return "请输入数字";
  const v = typeof raw === "number" ? raw : parseFloat(raw);
  if (Number.isNaN(v)) return "请输入数字";
  if (field === "price" || field === "cost") {
    if (v < 0) return "金额不能为负";
    if (v > 9999999) return "金额超出上限 9,999,999";
    if (Math.round(v * 100) / 100 !== v) return "金额最多两位小数";
  }
  if (field === "discount") {
    if (v < 0 || v > 100) return "折扣需在 0 到 100 之间";
  }
  return null;
}

function showErr(inp, msg) {
  inp.setAttribute("aria-invalid", "true");
  let err = inp.nextElementSibling;
  if (!err || !err.classList.contains("cell-err")) {
    err = document.createElement("span");
    err.className = "cell-err";
    inp.insertAdjacentElement("afterend", err);
  }
  err.textContent = msg;
  err.hidden = false;
}

function clearErr(inp) {
  inp.removeAttribute("aria-invalid");
  const err = inp.nextElementSibling;
  if (err && err.classList.contains("cell-err")) err.hidden = true;
}

/* ---------- 左侧：行项编辑渲染 ---------- */
function rowHTML(i) {
  const nameCell = i.custom
    ? `<input class="cell-input cell-text" type="text" data-field="name" value="${esc(i.name)}" aria-label="行项名称" placeholder="行项名称">
       <input class="cell-input cell-text" type="text" data-field="spec" value="${esc(i.spec)}" aria-label="规格说明" placeholder="交付内容与验收标准" style="margin-top:6px">`
    : `<div class="svc-name">${esc(i.name)}${i.warn ? `<span class="svc-warn">${esc(i.warn)}</span>` : ""}</div>
       <div class="svc-spec">${esc(i.spec)}</div>`;

  const unitCell = i.custom
    ? `<input class="cell-input cell-unit" type="text" data-field="unit" value="${esc(i.unit)}" aria-label="计量单位">`
    : esc(i.unit);

  return `
    <tr class="${i.checked ? "is-checked" : ""}" data-id="${i.id}">
      <td class="td-check"><label class="check-wrap"><input type="checkbox" class="check" ${i.checked ? "checked" : ""}><span class="sr-only">将 ${esc(i.name)} 纳入报价</span></label></td>
      <td class="td-no">${i.id}</td>
      <td class="td-name">
        ${nameCell}
        <div class="svc-cost">
          <span>成本</span>
          <input class="cell-input" type="number" inputmode="decimal" min="0" step="100" data-field="cost" value="${i.cost}" aria-label="${esc(i.name)} 内部成本单价">
          <span>/ ${unitCell}</span>
        </div>
        ${i.custom ? `<button type="button" class="svc-del" data-act="del">删除此行</button>` : ""}
      </td>
      <td class="td-price">
        <input class="cell-input" type="number" inputmode="decimal" min="0" step="100" data-field="price" value="${i.price}" aria-label="${esc(i.name)} 单价">
      </td>
      <td class="td-disc">
        <input class="cell-input" type="number" inputmode="decimal" min="0" max="100" step="5" data-field="discount" value="${i.discount}" aria-label="${esc(i.name)} 折扣百分比">
      </td>
      <td class="td-qty">
        <span class="qty-step">
          <button type="button" data-act="minus" ${i.qty <= 1 ? "disabled" : ""} aria-label="减少 ${esc(i.name)} 数量">−</button>
          <output>${i.qty}</output>
          <button type="button" data-act="plus" aria-label="增加 ${esc(i.name)} 数量">＋</button>
        </span>
      </td>
      <td class="td-amount">¥${fmt(lineNet(i))}</td>
    </tr>`;
}

function renderLines() {
  const list = state.items.filter(i => state.catFilter === "all" || (i.custom ? state.catFilter === "custom" : i.cat === state.catFilter));
  $("#lineBody").innerHTML = list.map(rowHTML).join("");
  $("#mTotal").textContent = state.items.length;
  updateScrollHint();
}

function updateScrollHint() {
  const box = $("#tableScroll");
  $("#scrollHint").hidden = !(box.scrollWidth > box.clientWidth + 2);
}

/* 输入：实时更新计算，不重建表格（避免打断输入焦点） */
$("#lineBody").addEventListener("input", e => {
  const inp = e.target.closest(".cell-input");
  if (!inp) return;
  const tr = inp.closest("tr");
  const item = state.items.find(i => i.id === tr.dataset.id);
  const field = inp.dataset.field;

  if (field === "name" || field === "spec" || field === "unit") {
    if (inp.dataset.prev === undefined) { inp.dataset.prev = "1"; pushHistory(`修改${item.id} 的${FIELD_LABEL[field]}`); }
    item[field] = inp.value;
    renderMetrics(); renderPreview(); renderMobileBar();
    return;
  }

  const err = validate(field, inp.value);
  if (err) { showErr(inp, err); return; }
  clearErr(inp);
  if (inp.dataset.prev === undefined) { inp.dataset.prev = "1"; pushHistory(`修改${item.id} 的${FIELD_LABEL[field]}`); }
  item[field] = parseFloat(inp.value);
  tr.querySelector(".td-amount").textContent = "¥" + fmt(lineNet(item));
  renderMetrics(); renderPreview(); renderMobileBar();
});

/* 失焦提交：非法值恢复原值并提示 */
$("#lineBody").addEventListener("change", e => {
  if (e.target.matches(".check")) return;
  const inp = e.target.closest(".cell-input");
  if (!inp) return;
  const tr = inp.closest("tr");
  const item = state.items.find(i => i.id === tr.dataset.id);
  const field = inp.dataset.field;
  delete inp.dataset.prev;

  if (field === "name" || field === "spec" || field === "unit") {
    if (!inp.value.trim()) { inp.value = item[field]; toast(`${FIELD_LABEL[field]}不能为空，已恢复原值`); return; }
    renderAll();
    return;
  }
  const err = validate(field, inp.value);
  if (err) {
    inp.value = item[field];
    clearErr(inp);
    toast(`${err}，已恢复为 ${item[field]}`);
    return;
  }
  renderAll();
});

/* 勾选、步进、删除 */
$("#lineBody").addEventListener("click", e => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const tr = btn.closest("tr");
  const item = state.items.find(i => i.id === tr.dataset.id);
  const act = btn.dataset.act;
  if (act === "plus") { pushHistory(`增加 ${item.id} 数量`); item.qty += 1; }
  if (act === "minus" && item.qty > 1) { pushHistory(`减少 ${item.id} 数量`); item.qty -= 1; }
  if (act === "del") {
    pushHistory(`删除 ${item.id}`);
    state.items = state.items.filter(i => i.id !== item.id);
    toast(`已删除 ${item.id}，可点「撤销」恢复`);
  }
  renderAll();
});

$("#lineBody").addEventListener("change", e => {
  if (!e.target.matches(".check")) return;
  const tr = e.target.closest("tr");
  const item = state.items.find(i => i.id === tr.dataset.id);
  pushHistory(`${e.target.checked ? "纳入" : "移出"} ${item.id}`);
  item.checked = e.target.checked;
  renderAll();
});

/* 分类筛选 */
$("#catTabs").addEventListener("click", e => {
  const tab = e.target.closest(".cat-tab");
  if (!tab) return;
  state.catFilter = tab.dataset.cat;
  document.querySelectorAll(".cat-tab").forEach(t => {
    const on = t === tab;
    t.classList.toggle("is-on", on);
    t.setAttribute("aria-selected", String(on));
  });
  renderLines();
});

/* 新增自定义行项 */
$("#btnAddRow").addEventListener("click", () => {
  pushHistory("新增自定义行项");
  const id = `Z-${String(state.customSeq++).padStart(3, "0")}`;
  state.items.push({
    id, cat: "custom", name: "自定义服务项", spec: "请填写交付内容与验收标准",
    unit: "项", price: 0, cost: 0, qty: 1, discount: 0, warn: "", checked: true, custom: true
  });
  if (state.catFilter !== "all" && state.catFilter !== "custom") state.catFilter = "all";
  syncCatUI();
  renderAll();
  const row = document.querySelector(`#lineBody tr[data-id="${id}"]`);
  if (row) row.querySelector('[data-field="name"]').focus();
  toast(`已新增 ${id}，请填写名称、单价与成本`);
});

/* 清空已选（可撤销） */
$("#btnClear").addEventListener("click", () => {
  if (picked().length === 0) return;
  pushHistory("清空已选行项");
  state.items.forEach(i => { i.checked = false; });
  renderAll();
  toast("已清空已选行项，可点「撤销」恢复");
});

/* 撤销按钮与快捷键 */
$("#btnUndo").addEventListener("click", undo);
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
    if (document.activeElement && document.activeElement.matches(".cell-input")) return;
    e.preventDefault();
    undo();
  }
  if (e.key === "Escape" && !$("#previewModal").hidden) closeModal();
});

/* 税率切换 */
function syncTaxUI() {
  document.querySelectorAll(".tax-opt").forEach(b => {
    const on = parseFloat(b.dataset.tax) === state.tax;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-checked", String(on));
  });
}
document.querySelectorAll(".tax-opt").forEach(btn => {
  btn.addEventListener("click", () => {
    const next = parseFloat(btn.dataset.tax);
    if (next === state.tax) return;
    pushHistory(`切换税率至 ${Math.round(next * 100)}%`);
    state.tax = next;
    syncTaxUI();
    renderAll();
  });
});

function syncCatUI() {
  document.querySelectorAll(".cat-tab").forEach(t => {
    const on = t.dataset.cat === state.catFilter;
    t.classList.toggle("is-on", on);
    t.setAttribute("aria-selected", String(on));
  });
}

/* ---------- 指标条 ---------- */
function renderMetrics() {
  const t = totals();
  const total = state.items.length;
  $("#mCount").textContent = t.count;
  $("#mTotal").textContent = total;

  const ratio = total ? t.count / total : 0;
  $("#mRate").textContent = Math.round(ratio * 100) + "%";
  $("#ringBar").style.strokeDashoffset = (RING_LEN * (1 - ratio)).toFixed(2);

  const warns = state.items.filter(i => i.warn);
  $("#mWarn").textContent = warns.filter(i => !i.checked).length;

  $("#mNet").textContent = "¥" + fmt(t.net);
  $("#mMargin").textContent = t.margin === null ? "—" : (t.margin * 100).toFixed(1) + "%";
  $("#mMargin").classList.toggle("num-wine", t.margin !== null && t.margin < 0.15);

  const bar = $("#stackBar");
  const legend = $("#stackLegend");
  if (t.count === 0 || t.net <= 0) {
    bar.innerHTML = "";
    legend.innerHTML = `<li class="stack-hint">勾选行项后显示分类构成</li>`;
    return;
  }
  const byCat = {};
  picked().forEach(i => {
    const k = i.custom ? "custom" : i.cat;
    byCat[k] = (byCat[k] || 0) + lineNet(i);
  });
  bar.innerHTML = CATS_LIST.filter(c => byCat[c.key])
    .map(c => `<span class="stack-seg" style="width:${(byCat[c.key] / t.net * 100).toFixed(2)}%;background:${c.color}"></span>`).join("");
  legend.innerHTML = CATS_LIST.filter(c => byCat[c.key])
    .map(c => `<li><i style="background:${c.color}"></i>${c.name} ¥${fmt(byCat[c.key])}（${Math.round(byCat[c.key] / t.net * 100)}%）</li>`).join("");
}

/* ---------- 右侧：报价预览（客户视角，不含成本与利润率） ---------- */
function renderPreview() {
  const p = picked();
  const t = totals();

  $("#pvLines").innerHTML = p.length
    ? p.map((i, idx) => `
      <li class="pv-line">
        <span class="pv-idx">${String(idx + 1).padStart(2, "0")}</span>
        <span class="pv-name">${esc(i.name)}</span>
        <span class="pv-amt">¥${fmt(lineNet(i))}</span>
        <span class="pv-detail">${i.id}，¥${fmtInt(i.price)} × ${i.qty} ${esc(i.unit)}${i.discount ? `，折扣 ${i.discount}%` : ""}</span>
      </li>`).join("")
    : `<li class="pv-empty">勾选左侧行项，开始生成报价</li>`;

  $("#pvNet").textContent = "¥" + fmt(t.net);
  $("#pvTaxPct").textContent = Math.round(state.tax * 100);
  $("#pvTax").textContent = "¥" + fmt(t.tax);
  $("#pvGross").textContent = "¥" + fmt(t.gross);
  $("#pvCap").textContent = toCNAmount(t.gross);

  const empty = p.length === 0;
  ["#btnPreview", "#btnPreviewTop", "#btnPrintDirect"].forEach(sel => { $(sel).disabled = empty; });
}

/* ---------- 弹窗：客户版正式单据（打印目标） ---------- */
function fillDocMeta() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const no = `QT-${y}${m}${d}-001`;
  const dateStr = `${y} 年 ${m} 月 ${d} 日`;
  ["#docNo", "#pvNo", "#docNo2"].forEach(s => { $(s).textContent = no; });
  ["#docDate", "#pvDate", "#docDate2"].forEach(s => { $(s).textContent = dateStr; });
}

function renderDoc() {
  const p = picked();
  const t = totals();
  const pct = Math.round(state.tax * 100);

  $("#docRows").innerHTML = p.length
    ? p.map((i, idx) => `
      <tr>
        <td class="c-idx">${String(idx + 1).padStart(2, "0")}</td>
        <td class="c-no">${i.id}</td>
        <td class="c-name"><b>${esc(i.name)}</b><div class="svc-spec">${esc(i.spec)}</div></td>
        <td class="c-unit">${esc(i.unit)}</td>
        <td class="c-num">${fmtInt(i.price)}</td>
        <td class="c-num">${i.discount ? i.discount + "%" : "—"}</td>
        <td class="c-qty">${i.qty}</td>
        <td class="c-num">${fmt(lineNet(i))}</td>
      </tr>`).join("")
    : `<tr><td colspan="8" style="text-align:center;color:var(--ink-2)">尚未纳入行项</td></tr>`;

  $("#docNet").textContent = "¥" + fmt(t.net);
  $("#docTax").textContent = `${pct}% / ¥${fmt(t.tax)}`;
  $("#docGross").textContent = "¥" + fmt(t.gross);
  $("#docCap").textContent = toCNAmount(t.gross);
}

/* 弹窗开关 */
const modal = $("#previewModal");
function openModal() {
  if (picked().length === 0) return;
  renderDoc();
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $("#btnModalClose").focus();
}
function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
}
$("#btnPreview").addEventListener("click", openModal);
$("#btnPreviewTop").addEventListener("click", openModal);
$("#btnModalClose").addEventListener("click", closeModal);
$("#modalMask").addEventListener("click", closeModal);
$("#btnPrint").addEventListener("click", () => window.print());
$("#btnPrintDirect").addEventListener("click", () => { openModal(); setTimeout(() => window.print(), 120); });

/* ---------- 移动端底部条 ---------- */
function renderMobileBar() {
  const t = totals();
  $("#mobileCount").textContent = `已纳入 ${t.count} 项`;
  $("#mobileSum").textContent = "¥" + fmt(t.gross);
}
$("#mobileOpen").addEventListener("click", () => {
  $(".preview").scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---------- 汇总渲染 ---------- */
function renderAll() {
  renderLines();
  renderMetrics();
  renderPreview();
  renderMobileBar();
  $("#btnUndo").disabled = state.history.length === 0;
  $("#btnUndo").textContent = state.history.length ? `撤销（${state.history.length}）` : "撤销";
  if (!modal.hidden) renderDoc();
}

window.addEventListener("resize", updateScrollHint);
$("#tableScroll").addEventListener("scroll", updateScrollHint);

/* ---------- 印章：一次定义，两处复用 ---------- */
function stampSVG(prefix) {
  return `<svg viewBox="0 0 160 160" aria-hidden="true">
    <defs>
      <path id="${prefix}Top" d="M 80 80 m -58 0 a 58 58 0 1 1 116 0"></path>
      <path id="${prefix}Bottom" d="M 80 80 m -50 0 a 50 50 0 1 0 100 0"></path>
    </defs>
    <circle cx="80" cy="80" r="74" fill="none" stroke="currentColor" stroke-width="4"></circle>
    <circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" stroke-width="1.5"></circle>
    <text font-size="15" letter-spacing="4" fill="currentColor">
      <textPath href="#${prefix}Top" startOffset="50%" text-anchor="middle">云衡科技有限公司</textPath>
    </text>
    <text font-size="14" letter-spacing="3" fill="currentColor">
      <textPath href="#${prefix}Bottom" startOffset="50%" text-anchor="middle">核价专用章</textPath>
    </text>
    <path fill="currentColor" d="M80 62 L84.7 74.2 L97.7 74.9 L87.7 83.1 L91.1 95.7 L80 88.6 L68.9 95.7 L72.3 83.1 L62.3 74.9 L75.3 74.2 Z"></path>
  </svg>`;
}
$(".pv-stamp").innerHTML = stampSVG("pvArc");
$(".doc-stamp").innerHTML = stampSVG("docArc");

/* ---------- 初始化 ---------- */
fillDocMeta();
syncTaxUI();
renderAll();
