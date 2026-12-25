/* ===== 搭建立体大楼 · 三视图探究实验室 =====
 * 数据模型：blocks: Set("x,y,z")  x=列(东西 0..3) y=排(南北 0..3, 北=y大) z=层(0..2)
 * 三视图约定（与教材一致）：
 *  从前面看(南→北): 横轴=列x(左西右东), 纵轴=层z   |  front[x][z] = ∃y
 *  从上面看(上→下): 横轴=列x, 纵轴=排y(北在上)      |  top[x][y]   = ∃z
 *  从左面看(西→东): 观察者左手=北, 图左列=后排y大    |  left[y][z]  = ∃x
 * 分层数字图纸：1=该位置放1个正方体 0=不放（与俯视同方向：上北下南、左西右东）
 */
"use strict";

const GRID = 4;      // 4×4 底面
const MAXZ = 3;      // 最多 3 层
const key = (x, y, z) => `${x},${y},${z}`;
const unkey = k => k.split(",").map(Number);

/* ---------- 全局状态 ---------- */
const app = {
  mode: "free",            // free | demo | buildChal | drawChal
  tool: "build",           // build | erase
  blocks: new Set(),
  undoStack: [],
  locked: false,           // 3D 舞台锁定（演示 / 画图纸挑战）
  target: null,            // 挑战目标 Set
  fill: new Map(),         // 画图纸挑战填写 "z:x:y" -> 0/1
  viewBorn: new Map(),     // 三视图格子出生时间
  planBorn: new Set(),     // 图纸新 1 格
  falling: new Map(),      // 3D 下落动画 key -> t0
};

/* ---------- DOM ---------- */
const $ = s => document.querySelector(s);
const stageCanvas = $("#stage");
const hintEl = $("#hint");
const countEl = $("#countNum");
const plansWrap = $("#plans");
const chalPanel = $("#chalPanel");
const chalResult = $("#chalResult");
const demoProgress = $("#demoProgress");

/* ================================================================
 * 一、3D 引擎（Canvas 2D 透视投影 + 画家算法 + 面拾取）
 * ================================================================ */
const cam = {
  yaw: 40 * Math.PI / 180,
  pitch: 27 * Math.PI / 180,
  dist: 7.6,
  target: [GRID / 2 - .5, GRID / 2 - .5, 1.0],
  // 缓动目标
  anim: null, // {fromYaw,toYaw,fromPitch,toPitch,t0,dur}
};
const clampPitch = p => Math.min(88 * Math.PI / 180, Math.max(6 * Math.PI / 180, p));

function camEye() {
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  return [
    cam.target[0] + cam.dist * Math.sin(cam.yaw) * cp,
    cam.target[1] - cam.dist * Math.cos(cam.yaw) * cp,
    cam.target[2] + cam.dist * sp,
  ];
}
let viewBasis = null;
function updateBasis() {
  const eye = camEye();
  const f = norm3(sub3(cam.target, eye));
  let r = norm3(cross3(f, [0, 0, 1]));
  const u = cross3(r, f);
  viewBasis = { eye, f, r, u };
}
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

function project(p) {
  const { eye, f, r, u } = viewBasis;
  const d = sub3(p, eye);
  const vz = dot3(d, f);
  const s = stageCanvas.clientHeight * 1.06 / vz;   // 焦距
  return {
    x: stageCanvas.clientWidth / 2 + dot3(d, r) * s,
    y: stageCanvas.clientHeight * 0.52 - dot3(d, u) * s,
    depth: vz,
  };
}

/* 面方向定义：dir -> 法线 & 该面四角（占位 [x,x+1]×[y,y+1]×[z,z+1]） */
const FACE_DEFS = [
  { dir: "top",    n: [0, 0, 1],  corners: (x, y, z) => [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] },
  { dir: "bottom", n: [0, 0, -1], corners: (x, y, z) => [[x, y, z], [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z]] },
  { dir: "south",  n: [0, -1, 0], corners: (x, y, z) => [[x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1]] },
  { dir: "north",  n: [0, 1, 0],  corners: (x, y, z) => [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] },
  { dir: "east",   n: [1, 0, 0],  corners: (x, y, z) => [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]] },
  { dir: "west",   n: [-1, 0, 0], corners: (x, y, z) => [[x, y, z], [x, y + 1, z], [x, y + 1, z + 1], [x, y, z + 1]] },
];
const FACE_COLOR = {
  top: ["#FFCB66", "#FFCB66"], south: ["#F89E3F", "#F89E3F"],
  north: ["#F79A3F", "#F79A3F"], east: ["#E5822F", "#E5822F"],
  west: ["#DE7C2C", "#DE7C2C"], bottom: ["#C96A26", "#C96A26"],
};

/* 拾取面缓存（每帧重建） */
let pickFaces = [];

function draw3D(hoverPt) {
  const c = stageCanvas;
  const dpr = window.devicePixelRatio || 1;
  const W = c.clientWidth, H = c.clientHeight;
  if (c.width !== W * dpr || c.height !== H * dpr) { c.width = W * dpr; c.height = H * dpr; }
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  updateBasis();

  // 背景：淡青天空（空间光源作用）
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#E8F4F7"); g.addColorStop(0.62, "#F2F1E6"); g.addColorStop(1, "#EFE9DA");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  pickFaces = [];
  const faces = [];

  // 地面 4×4 格
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    const cs = [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]].map(project);
    const depth = cs.reduce((s, p) => s + p.depth, 0) / 4;
    faces.push({ pts: cs, depth, kind: "ground", x, y, z: 0, dir: "ground" });
  }

  // 方块暴露面
  for (const k of app.blocks) {
    const [x, y, z] = unkey(k);
    let zr = z, squash = 0;
    const t0 = app.falling.get(k);
    if (t0 !== undefined) {
      const p = Math.min(1, (performance.now() - t0) / 420);
      zr = z + (1 - easeOutCubic(p)) * 2.0;
      squash = p < 1 ? 0 : 0;
      if (p >= 1) app.falling.delete(k);
    }
    for (const fd of FACE_DEFS) {
      if (fd.dir !== "bottom" && fd.dir !== "top") {
        const nb = neighborOf(x, y, z, fd.dir);
        if (app.blocks.has(key(nb.x, nb.y, nb.z))) continue;   // 被邻块挡住
      }
      if (fd.dir === "top" && app.blocks.has(key(x, y, z + 1))) continue;
      if (fd.dir === "bottom" && (z > 0)) continue;
      const cs = fd.corners(x, y, zr).map(project);
      const depth = cs.reduce((s, p) => s + p.depth, 0) / 4;
      faces.push({ pts: cs, depth, kind: "block", x, y, z, dir: fd.dir, k });
    }
  }

  faces.sort((a, b) => b.depth - a.depth);

  // 绘制
  const hoverTarget = hoverPt ? hoverPlaceTarget : null;
  const hoverErase = hoverPt ? hoverEraseTarget : null;
  for (const f of faces) {
    ctx.beginPath();
    f.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();

    if (f.kind === "ground") {
      const isHover = hoverTarget && hoverTarget.z === 0 && hoverTarget.x === f.x && hoverTarget.y === f.y;
      ctx.fillStyle = isHover ? (hoverTarget.ok ? "rgba(62,155,108,.30)" : "rgba(214,69,69,.28)") : "#F1EADB";
      ctx.fill();
      ctx.strokeStyle = "#C6D4D6"; ctx.lineWidth = 1; ctx.stroke();
    } else {
      ctx.fillStyle = FACE_COLOR[f.dir][0];
      ctx.fill();
      ctx.strokeStyle = "rgba(120,60,10,.42)"; ctx.lineWidth = 1.2; ctx.stroke();
      // 高光棱线（顶面）
      if (f.dir === "top") {
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1;
        ctx.stroke();
      }
      // 拆除悬停高亮
      if (hoverErase && hoverErase.k === f.k) {
        ctx.fillStyle = "rgba(214,69,69,.35)"; ctx.fill();
        ctx.strokeStyle = "#D64545"; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    pickFaces.push(f);
  }

  // 放置预览（半透明方块）
  if (hoverTarget) {
    drawGhost(ctx, hoverTarget);
  }
}

function drawGhost(ctx, t) {
  const [x, y, z] = [t.x, t.y, t.z];
  const ok = t.ok;
  const color = ok ? "rgba(62,155,108," : "rgba(214,69,69,";
  for (const fd of FACE_DEFS) {
    if (fd.dir === "bottom") continue;
    const cs = fd.corners(x, y, z).map(project);
    ctx.beginPath();
    cs.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = color + (fd.dir === "top" ? ".42)" : ".26)");
    ctx.fill();
    ctx.strokeStyle = ok ? "rgba(46,120,84,.9)" : "rgba(170,45,45,.9)";
    ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
  }
}

const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
const easeInOutCubic = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

function neighborOf(x, y, z, dir) {
  switch (dir) {
    case "top": return { x, y, z: z + 1 };
    case "bottom": return { x, y, z: z - 1 };
    case "south": return { x, y: y - 1, z };
    case "north": return { x, y: y + 1, z };
    case "east": return { x: x + 1, y, z };
    case "west": return { x: x - 1, y, z };
  }
}

/* ---------- 拾取 ---------- */
function pickFace(sx, sy) {
  // pickFaces 已按远→近排序；从近往远找第一个命中的
  for (let i = pickFaces.length - 1; i >= 0; i--) {
    if (pointInPoly(sx, sy, pickFaces[i].pts)) return pickFaces[i];
  }
  return null;
}
function pointInPoly(px, py, pts) {
  let sgn = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const cr = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
    if (cr !== 0) {
      const s = cr > 0 ? 1 : -1;
      if (sgn === 0) sgn = s; else if (s !== sgn) return false;
    }
  }
  return true;
}

/* ================================================================
 * 二、搭建逻辑
 * ================================================================ */
function canPlace(x, y, z) {
  if (x < 0 || y < 0 || z < 0 || x >= GRID || y >= GRID || z >= MAXZ) return false;
  if (app.blocks.has(key(x, y, z))) return false;
  if (z > 0 && !app.blocks.has(key(x, y, z - 1))) return false;   // 必须有支撑
  return true;
}
function placeTargetOf(face) {
  if (!face) return null;
  if (face.kind === "ground") return { x: face.x, y: face.y, z: 0 };
  if (face.dir === "top") return { x: face.x, y: face.y, z: face.z + 1 };
  const nb = neighborOf(face.x, face.y, face.z, face.dir);
  return { x: nb.x, y: nb.y, z: nb.z };
}
function targetOk(t) { return canPlace(t.x, t.y, t.z); }

function tryPlace(x, y, z, opts = {}) {
  if (!canPlace(x, y, z)) {
    if (z >= MAXZ) showHint("大楼最多搭到第 3 层，先想想图纸要几层吧！", true);
    else if (z > 0 && !app.blocks.has(key(x, y, z - 1))) showHint("第" + cnLayer(z) + "层要搭在第" + cnLayer(z - 1) + "层的上面，正方体不能悬空哦！", true);
    else if (x < 0 || y < 0 || x >= GRID || y >= GRID) showHint("这里超出舞台范围啦，往里面放吧！", true);
    return false;
  }
  app.blocks.add(key(x, y, z));
  app.undoStack.push({ type: "add", k: key(x, y, z) });
  app.falling.set(key(x, y, z), performance.now());
  markBorn(x, y, z);
  refreshDerived();
  if (!opts.silent) return true;
  return true;
}
function tryRemove(x, y, z) {
  const k = key(x, y, z);
  if (!app.blocks.has(k)) return false;
  if (app.blocks.has(key(x, y, z + 1))) {
    showHint("上面还摞着正方体呢，先拆上面的，大楼才不会塌！", true);
    return false;
  }
  app.blocks.delete(k);
  app.undoStack.push({ type: "remove", k });
  refreshDerived();
  return true;
}
function undo() {
  const op = app.undoStack.pop();
  if (!op) return;
  if (op.type === "add") app.blocks.delete(op.k);
  else if (op.type === "remove") app.blocks.add(op.k);
  else if (op.type === "clear") op.ks.forEach(k => app.blocks.add(k));
  refreshDerived();
}
function clearAll(silent) {
  if (app.blocks.size === 0) return;
  app.undoStack.push({ type: "clear", ks: [...app.blocks] });
  app.blocks.clear();
  app.falling.clear();
  refreshDerived();
  if (!silent) showHint("舞台清空啦，搭一座你自己的立体大楼吧！");
}
const cnLayer = z => ["一", "二", "三"][z] ?? (z + 1);
const cnNum = n => ["一", "二", "三", "四"][n] ?? (n + 1);

/* ---------- 派生刷新（三视图 + 图纸 + 计数） ---------- */
let invalidateViews = true, invalidatePlans = true;
function markBorn(x, y, z) {
  app.viewBorn.set("f" + x + "," + z, performance.now());
  app.viewBorn.set("t" + x + "," + y, performance.now());
  app.viewBorn.set("l" + y + "," + z, performance.now());
  app.planBorn.add(z + ":" + x + "," + y);
}
function refreshDerived() {
  invalidateViews = true; invalidatePlans = true;
  countEl.textContent = app.blocks.size;
}

/* ================================================================
 * 三、三视图渲染
 * ================================================================ */
const viewDefs = [
  { id: "front", kind: "f", title: "从前面看", color: "#EE7428", cols: GRID, rows: MAXZ,
    cellOf: (c, r) => ({ x: c, z: MAXZ - 1 - r }),            // canvas 行自上而下 = 层自高到低
    has: (x, z) => { for (let y = 0; y < GRID; y++) if (app.blocks.has(key(x, y, z))) return true; return false; },
    dim: () => `${usedCols()} 列 · ${usedLayers()} 层` },
  { id: "top", kind: "t", title: "从上面看", color: "#3E9B6C", cols: GRID, rows: GRID,
    cellOf: (c, r) => ({ x: c, y: GRID - 1 - r }),            // 北(y大)在图上方
    has: (x, y) => { for (let z = 0; z < MAXZ; z++) if (app.blocks.has(key(x, y, z))) return true; return false; },
    dim: () => `${usedCols()} 列 · ${usedRows()} 排` },
  { id: "left", kind: "l", title: "从左面看", color: "#3D7FB5", cols: GRID, rows: MAXZ,
    cellOf: (c, r) => ({ y: GRID - 1 - c, z: MAXZ - 1 - r }), // 图左列=后排(y大)
    has: (y, z) => { for (let x = 0; x < GRID; x++) if (app.blocks.has(key(x, y, z))) return true; return false; },
    dim: () => `${usedRows()} 排 · ${usedLayers()} 层` },
];
function usedCols() { const s = new Set(); for (const k of app.blocks) { s.add(unkey(k)[0]); } return s.size; }
function usedRows() { const s = new Set(); for (const k of app.blocks) { s.add(unkey(k)[1]); } return s.size; }
function usedLayers() { const s = new Set(); for (const k of app.blocks) { s.add(unkey(k)[2]); } return s.size; }

function drawViews() {
  for (const vd of viewDefs) {
    const c = document.getElementById("view-" + vd.id);
    const dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cw = W / vd.cols, ch = H / vd.rows;
    // 网格底
    ctx.fillStyle = "#F7FAF9"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#E2ECEA"; ctx.lineWidth = 1;
    for (let i = 1; i < vd.cols; i++) { ctx.beginPath(); ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, H); ctx.stroke(); }
    for (let i = 1; i < vd.rows; i++) { ctx.beginPath(); ctx.moveTo(0, i * ch); ctx.lineTo(W, i * ch); ctx.stroke(); }

    // 占用格
    for (let r = 0; r < vd.rows; r++) for (let col = 0; col < vd.cols; col++) {
      const cc = vd.cellOf(col, r);
      const on = vd.has(cc.x ?? cc.y, cc.z ?? cc.y);
      const cellKey = vd.kind + (cc.x !== undefined ? cc.x : cc.y) + "," + (cc.z !== undefined ? cc.z : cc.y);
      if (on) {
        const born = app.viewBorn.get(cellKey);
        let sc = 1;
        if (born !== undefined) {
          const p = Math.min(1, (performance.now() - born) / 320);
          sc = p < 1 ? easeOutBack(p) : 1;
          if (p >= 1) app.viewBorn.delete(cellKey);
        }
        const cx0 = col * cw, cy0 = r * ch;
        const mx = cx0 + cw / 2, my = cy0 + ch / 2;
        const hw = cw / 2 * sc, hh = ch / 2 * sc;
        ctx.fillStyle = vd.color;
        roundRect(ctx, mx - hw + 1.2, my - hh + 1.2, hw * 2 - 2.4, hh * 2 - 2.4, Math.min(4, cw * .14));
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1;
        roundRect(ctx, mx - hw + 1.2, my - hh + 1.2, hw * 2 - 2.4, hh * 2 - 2.4, Math.min(4, cw * .14));
        ctx.stroke();
      }
    }
    // 外框
    ctx.strokeStyle = vd.color + "55"; ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, W - 1.5, H - 1.5);

    // dim 文本
    const dimEl = document.querySelector(`#vc-${vd.id} .dim`);
    if (dimEl && dimEl.dataset.v !== viewSignature()) { dimEl.textContent = vd.dim(); dimEl.dataset.v = viewSignature(); }
  }
}
function viewSignature() { return app.blocks.size + "|" + [...app.blocks].sort().join(";"); }
function easeOutBack(p) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ================================================================
 * 四、分层数字图纸
 * ================================================================ */
function layerCounts() {
  const per = [0, 0, 0];
  for (const k of app.blocks) per[unkey(k)[2]]++;
  return per;
}
function renderPlans() {
  const per = layerCounts();
  const groups = [];
  const wrapTitle = (cls, title, tag) =>
    `<div class="plan-group ${cls}"><div class="g-title">${title}<span class="tag">${tag}</span></div><div class="g-inner"></div></div>`;

  if (app.mode === "buildChal" && app.target) {
    groups.push({ html: wrapTitle("target", "目标图纸", "照着搭"), layers: layersOf(app.target), data: app.target, cls: "target-plan" });
    groups.push({ html: wrapTitle("mine", "我搭的大楼图纸", "实时同步"), layers: layersOf(app.blocks), data: app.blocks, cls: "" });
  } else if (app.mode === "drawChal" && app.target) {
    groups.push({ html: wrapTitle("mine", "填一填：大楼的分层图纸", "点击格子写 1 / 0"), layers: layersOf(app.target), data: null, cls: "fill" });
  } else {
    groups.push({ html: wrapTitle("mine", "分层图纸", "1 = 放正方体 · 0 = 不放"), layers: layersOf(app.blocks), data: app.blocks, cls: "" });
  }

  plansWrap.innerHTML = "";
  groups.forEach((g, gi) => {
    plansWrap.insertAdjacentHTML("beforeend", g.html);
    const inner = plansWrap.querySelectorAll(".plan-group")[gi].querySelector(".g-inner");
    let shown = 0;
    for (let z = 0; z < MAXZ; z++) {
      if (!g.layers[z]) continue;
      shown++;
      let cubes = 0;
      if (g.data) { for (const k of g.data) if (unkey(k)[2] === z) cubes++; }
      let html = `<div class="plan-card ${g.cls}" data-layer="${z}"><h5>第${cnLayer(z)}层图纸 ${g.data ? `<span class="cubes">· ${cubes} 个正方体</span>` : ""}</h5><div class="plan-table">`;
      for (let ry = GRID - 1; ry >= 0; ry--) {          // 上=北(y大)
        for (let x = 0; x < GRID; x++) {
          if (g.cls === "fill") {
            const v = app.fill.get(`${z}:${x},${ry}`) ?? 0;
            html += `<div class="plan-cell ${v ? "one" : ""}" data-fill="${z}:${x},${ry}">${v}</div>`;
          } else {
            const on = g.data.has(key(x, ry, z));
            const pop = on && app.planBorn.has(z + ":" + x + "," + ry) ? " pop" : "";
            html += `<div class="plan-cell ${on ? "one" + pop : ""}">${on ? 1 : 0}</div>`;
          }
        }
      }
      html += `</div></div>`;
      inner.insertAdjacentHTML("beforeend", html);
    }
    if (shown === 0) inner.innerHTML = `<div style="font-size:12.5px;color:var(--ink-soft);padding:8px 2px;">（还没有正方体，先搭第一层吧）</div>`;
  });
  app.planBorn.clear();

  // 填写交互
  plansWrap.querySelectorAll(".plan-cell[data-fill]").forEach(cell => {
    cell.addEventListener("click", () => {
      const id = cell.dataset.fill;
      const v = app.fill.get(id) ?? 0;
      app.fill.set(id, v ? 0 : 1);
      cell.textContent = app.fill.get(id);
      cell.classList.toggle("one", !!app.fill.get(id));
      cell.classList.remove("pop"); void cell.offsetWidth; cell.classList.add("pop");
    });
  });
}
function layersOf(set) {
  const per = [0, 0, 0];
  if (set) for (const k of set) per[unkey(k)[2]]++;
  return per;
}

/* ================================================================
 * 五、提示条
 * ================================================================ */
const FREE_TIPS = [
  "点地面的格子，放下第一个正方体；点方块顶面，往上搭第二层。",
  "拖一拖画面，转着看大楼的每一个面；滚轮可以拉近拉远。",
  "想一想：从前面看是几列几层？从上面看是几列几排？",
  "图纸上的 1 表示这个位置放 1 个正方体，0 表示不放。",
  "上层的正方体要有下层的支撑，不能悬空摆放。",
];
let tipIdx = 0, tipTimer = null, warnUntil = 0;
function showHint(text, warn) {
  hintEl.textContent = text;
  hintEl.classList.toggle("warn", !!warn);
  if (warn) {
    warnUntil = performance.now() + 2600;
    hintEl.classList.remove("shake"); void hintEl.offsetWidth; hintEl.classList.add("shake");
  }
}
function tipLoop() {
  clearInterval(tipTimer);
  tipTimer = setInterval(() => {
    if (performance.now() < warnUntil || app.mode === "demo") return;
    showHint(FREE_TIPS[tipIdx++ % FREE_TIPS.length]);
  }, 7000);
}

/* ================================================================
 * 六、演示播放器（教材例题：两层、共 6 个正方体）
 * ================================================================ */
const CAM_PRESETS = {
  iso: { yaw: 40 * Math.PI / 180, pitch: 27 * Math.PI / 180 },
  front: { yaw: 0, pitch: 7 * Math.PI / 180 },
  top: { yaw: 0, pitch: 86 * Math.PI / 180 },
  left: { yaw: -90 * Math.PI / 180, pitch: 7 * Math.PI / 180 },
};
function buildDemoSteps() {
  const s = [];
  const msg = (t, d = 2800) => s.push({ type: "msg", text: t, dur: d });
  const plan = z => s.push({ type: "plan", z, dur: 2300 });
  const place = (x, y, z) => s.push({ type: "place", x, y, z, dur: 700 });
  const camera = (p, d = 1200) => s.push({ type: "camera", preset: p, dur: d });
  const view = id => s.push({ type: "view", id, dur: 1700 });

  camera("iso", 900);
  msg("这是立体大楼的图纸：1 表示这个位置放 1 个正方体，0 表示不放。");
  plan(0);
  msg("先搭第一层：图纸上有 4 个 1，就放 4 个正方体。");
  place(0, 0, 0); place(1, 0, 0); place(0, 1, 0); place(1, 1, 0);
  msg("第一层搭好啦！再看第二层的图纸。", 2200);
  plan(1);
  msg("第二层有 2 个 1：它们都要搭在第一层的正方体上面。");
  place(0, 0, 1); place(1, 1, 1);
  msg("大楼搭好了！数一数：一共用了 6 个正方体。", 2600);
  msg("现在从三个方向观察它——", 2000);
  camera("front"); view("front");
  msg("从前面看：能看到 2 列、2 层。", 2400);
  camera("top"); view("top");
  msg("从上面看：能看到 2 列、2 排。", 2400);
  camera("left"); view("left");
  msg("从左面看：能看到 2 排、2 层。", 2400);
  camera("iso", 900);
  msg("从前面、上面、左面看到的形状，合起来就叫立体图形的三视图。", 3200);
  msg("点下面的「自由搭建」，也来搭一座你自己的大楼吧！", 3200);
  return s;
}
const demo = { steps: [], idx: 0, playing: false, timer: null };

function enterDemo() {
  clearAll(true);
  app.undoStack.length = 0;
  refreshDerived();
  demo.steps = buildDemoSteps();
  demo.idx = 0;
  demo.playing = true;
  $("#btnPlay").textContent = "⏸";
  renderDemoProgress();
  scheduleStep(500);
  showHint("▶ 例题演示开始：看图纸 → 搭大楼 → 三个方向观察。");
}
function scheduleStep(delay) {
  clearTimeout(demo.timer);
  demo.timer = setTimeout(execCurStep, delay);
}
function execCurStep() {
  if (app.mode !== "demo") return;
  const st = demo.steps[demo.idx];
  if (!st) { demo.playing = false; renderDemoProgress(); return; }
  runStep(st);
  renderDemoProgress();
  if (demo.playing && demo.idx < demo.steps.length) scheduleStep(st.dur);
}
function runStep(st) {
  switch (st.type) {
    case "msg": showHint(st.text); break;
    case "plan": {
      const card = plansWrap.querySelector(`.plan-card[data-layer="${st.z}"]`);
      if (card) { card.classList.remove("pulse"); void card.offsetWidth; card.classList.add("pulse"); }
      break;
    }
    case "place": tryPlace(st.x, st.y, st.z); break;
    case "camera": flyCamera(CAM_PRESETS[st.preset], st.dur); break;
    case "view": spotView(st.id); break;
  }
  demo.idx++;
}
function flyCamera(to, dur) {
  cam.anim = { fromYaw: cam.yaw, toYaw: to.yaw, fromPitch: cam.pitch, toPitch: clampPitch(to.pitch), t0: performance.now(), dur };
}
function stepCamera() {
  if (!cam.anim) return;
  const a = cam.anim;
  const p = Math.min(1, (performance.now() - a.t0) / a.dur);
  const e = easeInOutCubic(p);
  cam.yaw = a.fromYaw + (a.toYaw - a.fromYaw) * e;
  cam.pitch = a.fromPitch + (a.toPitch - a.fromPitch) * e;
  if (p >= 1) cam.anim = null;
}
function spotView(id) {
  document.querySelectorAll(".view-card").forEach(v => v.classList.remove("spot"));
  const el = $("#vc-" + id);
  if (el) el.classList.add("spot");
  setTimeout(() => el && el.classList.remove("spot"), 2200);
}
function renderDemoProgress() {
  demoProgress.innerHTML = demo.steps.map((s, i) =>
    `<i class="${i < demo.idx ? "done" : ""} ${i === demo.idx && demo.playing ? "cur" : ""}"></i>`).join("");
}
function demoPrev() {
  if (app.mode !== "demo") return;
  clearTimeout(demo.timer);
  demo.playing = false;
  $("#btnPlay").textContent = "▶";
  const target = Math.max(-1, demo.idx - 2);
  replayTo(target);
}
function demoNext() {
  if (app.mode !== "demo") return;
  clearTimeout(demo.timer);
  demo.playing = false;
  $("#btnPlay").textContent = "▶";
  execCurStep();
}
function demoToggle() {
  if (app.mode !== "demo") return;
  demo.playing = !demo.playing;
  $("#btnPlay").textContent = demo.playing ? "⏸" : "▶";
  if (demo.playing) scheduleStep(300);
  else clearTimeout(demo.timer);
}
function demoReplay() {
  if (app.mode !== "demo") return;
  replayTo(-1);
  demo.playing = true;
  $("#btnPlay").textContent = "⏸";
  scheduleStep(400);
}
function replayTo(targetIdx) {
  clearAll(true);
  app.undoStack.length = 0;
  refreshDerived();
  demo.idx = 0;
  demo.playing = false;
  while (demo.idx <= targetIdx && demo.idx < demo.steps.length) {
    runStep(demo.steps[demo.idx]);   // 无动画瞬时重放（falling 动画视觉上无碍）
  }
  renderDemoProgress();
  if (demo.playing) scheduleStep(300);
}

/* ================================================================
 * 七、挑战模式
 * ================================================================ */
function genChallenge() {
  const t = new Set();
  const ox = 1, oy = 1;                     // 底盘居中 2×2
  for (let x = ox; x < ox + 2; x++) for (let y = oy; y < oy + 2; y++) t.add(key(x, y, 0));
  // 底层随机外延 1~2 格
  const rim = [];
  for (let x = 0; x < GRID; x++) for (let y = 0; y < GRID; y++) {
    if (x >= ox && x < ox + 2 && y >= oy && y < oy + 2) continue;
    const near = Math.abs(x - (ox + .5)) <= 1.6 && Math.abs(y - (oy + .5)) <= 1.6;
    if (near) rim.push(key(x, y, 0));
  }
  rim.sort(() => Math.random() - .5);
  const extra = 1 + (Math.random() < .5 ? 1 : 0);
  rim.slice(0, extra).forEach(k => t.add(k));
  // 第二层：从底层里挑 2~3 个
  const base = [...t];
  base.sort(() => Math.random() - .5);
  const n2 = 2 + (Math.random() < .5 ? 1 : 0);
  base.slice(0, n2).forEach(k => { const [x, y] = unkey(k); t.add(key(x, y, 1)); });
  // 小概率第三层 1 个
  if (Math.random() < .28) {
    const l2 = [...t].filter(k => unkey(k)[2] === 1);
    const pick = l2[Math.floor(Math.random() * l2.length)];
    const [x, y] = unkey(pick);
    t.add(key(x, y, 2));
  }
  return t;
}
function enterBuildChal() {
  app.target = genChallenge();
  clearAll(true);
  app.undoStack.length = 0;
  refreshDerived();
  chalPanel.classList.add("show");
  chalResult.className = "chal-result";
  $("#chalTitle").textContent = "挑战：照着图纸搭大楼";
  $("#chalDesc").innerHTML = "右边绿框是<b>目标图纸</b>（1 = 放正方体，0 = 不放）。先搭第一层，再搭第二层，搭好后点「对一对」。";
  $("#btnCheck").disabled = false;
  showHint("看清楚目标图纸，先搭第一层，再搭第二层！");
}
function enterDrawChal() {
  app.target = genChallenge();
  app.blocks = new Set(app.target);
  app.fill.clear();
  app.locked = true;
  app.undoStack.length = 0;
  refreshDerived();
  chalPanel.classList.add("show");
  chalResult.className = "chal-result";
  $("#chalTitle").textContent = "挑战：看大楼画图纸";
  $("#chalDesc").innerHTML = "舞台上有座立体大楼（不能改）。数一数每一层哪些位置有正方体，在右边的图纸上<b>点击格子填 1 或 0</b>，再点「对一对」。";
  $("#btnCheck").disabled = false;
  showHint("数一数每层的 1 和 0，把图纸填完整！");
}
function checkChallenge() {
  if (!app.target) return;
  const ok = app.mode === "buildChal"
    ? setsEqual(app.target, app.blocks)
    : fillMatches(app.target, app.fill);
  if (ok) {
    chalResult.className = "chal-result show ok";
    chalResult.innerHTML = `<span class="stars">⭐⭐⭐</span><br>完全一样！你不但会照图纸搭大楼，还会看大楼画图纸，真是搭建小达人！`;
    showHint("🎉 挑战成功！点「换一题」再来一次。");
    $("#btnCheck").disabled = true;
  } else {
    chalResult.className = "chal-result show bad";
    chalResult.innerHTML = "还差一点点，看看哪里不一样：<ul>" + diffItems().slice(0, 4).map(d => `<li>${d}</li>`).join("") +
      (diffItems().length > 4 ? `<li>……还有 ${diffItems().length - 4} 处，仔细数一数～</li>` : "") + "</ul>";
    showHint("对照图纸找一找不同的位置，改一改再对一对！", true);
  }
}
function setsEqual(a, b) { if (a.size !== b.size) return false; for (const k of a) if (!b.has(k)) return false; return true; }
function fillMatches(target, fill) {
  for (const k of target) {
    const [x, y, z] = unkey(k);
    if ((fill.get(`${z}:${x},${y}`) ?? 0) !== 1) return false;
  }
  // 填了 1 但目标没有 → 不匹配
  for (const [id, v] of fill) {
    if (!v) continue;
    const [z, xy] = id.split(":");
    const [x, y] = xy.split(",").map(Number);
    if (!target.has(key(x, y, +z))) return false;
  }
  return true;
}
function diffItems() {
  const out = [];
  const posName = (x, y) => `第 ${GRID - y} 行 第 ${x + 1} 格（第${y + 1}排）`;
  if (app.mode === "buildChal") {
    const layers = [app.target, app.blocks];
    for (let z = 0; z < MAXZ; z++) {
      for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
        const t1 = app.target.has(key(x, y, z)), t2 = app.blocks.has(key(x, y, z));
        if (t1 && !t2) out.push(`第${cnLayer(z)}层图纸 ${posName(x, y)}：图纸上要放 1 个，这里还没有`);
        if (!t1 && t2) out.push(`第${cnLayer(z)}层图纸 ${posName(x, y)}：图纸上是 0，这里多放了 1 个`);
      }
    }
  } else {
    for (const k of app.target) {
      const [x, y, z] = unkey(k);
      if ((app.fill.get(`${z}:${x},${y}`) ?? 0) !== 1) out.push(`第${cnLayer(z)}层图纸 ${posName(x, y)}：这里应该填 1`);
    }
    for (const [id, v] of app.fill) {
      if (!v) continue;
      const [z, xy] = id.split(":");
      const [x, y] = xy.split(",").map(Number);
      if (!app.target.has(key(x, y, +z))) out.push(`第${cnLayer(+z)}层图纸 ${posName(x, y)}：这里应该填 0`);
    }
  }
  return out;
}
function newChallenge() {
  if (app.mode === "buildChal") enterBuildChal();
  else if (app.mode === "drawChal") enterDrawChal();
}

/* ================================================================
 * 八、模式切换 & 事件
 * ================================================================ */
function enterMode(m) {
  clearTimeout(demo.timer);
  cam.anim = null;
  spotView(null);
  chalPanel.classList.remove("show");
  chalResult.className = "chal-result";
  app.mode = m;
  app.locked = false;
  app.target = null;
  app.fill.clear();
  stageCard.classList.toggle("demo", m === "demo");
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.mode === m));
  $("#btnPlay").textContent = (m === "demo" && demo.playing) ? "⏸" : "▶";

  if (m === "free") {
    clearAll(true); app.undoStack.length = 0;
    presetExample();
    setTool("build");
    showHint("这是例题里的立体大楼（6 个正方体）。点方块搭一搭，或点「清空」自己来！");
  } else if (m === "demo") {
    setTool("build");
    enterDemo();
  } else if (m === "buildChal") {
    setTool("build");
    enterBuildChal();
  } else if (m === "drawChal") {
    enterDrawChal();
  }
  refreshDerived();
}
function presetExample() {
  [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 1, 1]].forEach(([x, y, z]) => app.blocks.add(key(x, y, z)));
}
function setTool(t) {
  app.tool = t;
  $("#toolBuild").classList.toggle("active", t === "build");
  $("#toolErase").classList.toggle("active", t === "erase");
}

const stageCard = $("#stageCard");
document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => enterMode(t.dataset.mode)));
$("#toolBuild").addEventListener("click", () => { if (!app.locked) setTool("build"); });
$("#toolErase").addEventListener("click", () => { if (!app.locked) setTool("erase"); });
$("#btnUndo").addEventListener("click", () => { if (!app.locked) undo(); });
$("#btnClear").addEventListener("click", () => { if (!app.locked) clearAll(); });
$("#btnPlay").addEventListener("click", demoToggle);
$("#btnPrev").addEventListener("click", demoPrev);
$("#btnNext").addEventListener("click", demoNext);
$("#btnReplay").addEventListener("click", demoReplay);
$("#btnCheck").addEventListener("click", checkChallenge);
$("#btnNew").addEventListener("click", newChallenge);

/* ---------- 指针交互 ---------- */
const stageState = { down: false, moved: false, sx: 0, sy: 0, lx: 0, ly: 0 };
let hoverPlaceTarget = null, hoverEraseTarget = null;

function canvasPos(e) {
  const r = stageCanvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (stageCanvas.clientWidth / r.width), y: (e.clientY - r.top) * (stageCanvas.clientHeight / r.height) };
}
stageCanvas.addEventListener("pointerdown", e => {
  if (app.mode === "demo" && demo.playing) return;
  const p = canvasPos(e);
  stageState.down = true; stageState.moved = false;
  stageState.sx = stageState.lx = p.x; stageState.sy = stageState.ly = p.y;
  stageCanvas.classList.add("dragging");
  stageCanvas.setPointerCapture(e.pointerId);
});
stageCanvas.addEventListener("pointermove", e => {
  const p = canvasPos(e);
  if (stageState.down) {
    const dx = p.x - stageState.lx, dy = p.y - stageState.ly;
    if (Math.abs(p.x - stageState.sx) + Math.abs(p.y - stageState.sy) > 6) stageState.moved = true;
    if (stageState.moved && !app.locked) {
      cam.yaw -= dx * 0.0085;
      cam.pitch = clampPitch(cam.pitch + dy * 0.0065);
      cam.anim = null;
    }
    stageState.lx = p.x; stageState.ly = p.y;
  } else if (app.mode !== "demo" && !app.locked) {
    updateHover(p.x, p.y);
  }
});
function endPointer(e) {
  stageCanvas.classList.remove("dragging");
  if (!stageState.down) return;
  stageState.down = false;
  if (!stageState.moved && app.mode !== "demo" && !app.locked) {
    const p = canvasPos(e);
    updateHover(p.x, p.y);
    const hit = pickFace(p.x, p.y);
    if (!hit) return;
    if (app.tool === "erase") {
      if (hit.kind === "block") tryRemove(hit.x, hit.y, hit.z);
    } else {
      const t = placeTargetOf(hit);
      if (t) tryPlace(t.x, t.y, t.z);
    }
  }
}
stageCanvas.addEventListener("pointerup", endPointer);
stageCanvas.addEventListener("pointercancel", () => { stageState.down = false; stageCanvas.classList.remove("dragging"); });
stageCanvas.addEventListener("pointerleave", () => { hoverPlaceTarget = null; hoverEraseTarget = null; });
stageCanvas.addEventListener("wheel", e => {
  if (app.mode === "demo" && demo.playing) return;
  e.preventDefault();
  cam.dist = Math.min(18, Math.max(7.5, cam.dist + e.deltaY * 0.008));
}, { passive: false });

function updateHover(sx, sy) {
  const hit = pickFace(sx, sy);
  hoverPlaceTarget = null; hoverEraseTarget = null;
  if (!hit) return;
  if (app.tool === "erase") {
    if (hit.kind === "block") hoverEraseTarget = hit;
  } else {
    const t = placeTargetOf(hit);
    if (t) { t.ok = targetOk(t); hoverPlaceTarget = t; }
  }
}

/* ---------- 主循环 ---------- */
function loop() {
  stepCamera();
  draw3D(hoverPlaceTarget || hoverEraseTarget ? true : false);
  if (invalidateViews || app.viewBorn.size || app.mode === "demo") { drawViews(); invalidateViews = false; }
  if (invalidatePlans) { renderPlans(); invalidatePlans = false; }
  requestAnimationFrame(loop);
}

/* ---------- 初始化 ---------- */
viewDefs.forEach(vd => {
  const dim = document.querySelector(`#vc-${vd.id} .dim`);
  dim.textContent = "—";
});
refreshDerived();
enterMode("free");
tipLoop();
requestAnimationFrame(loop);
