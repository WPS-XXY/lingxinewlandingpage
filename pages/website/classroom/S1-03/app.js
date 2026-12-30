'use strict';

/* ===== 常量与状态 ===== */
const SVGNS = 'http://www.w3.org/2000/svg';
const UNIT = 40;            // 1 个单位 = 40px
const CX = 350, CY = 270;   // 原点在 viewBox 中的位置
const X_LIM = 8, Y_LIM = 6; // 可点击的数学坐标范围
const AXIS_X = 8.2, AXIS_Y = 6.2; // 轴线延伸长度

const COLORS = { p: '#2563eb', px: '#ea580c', py: '#059669' };

const svg = document.getElementById('plane');
const coordList = document.getElementById('coordList');
const noteBlock = document.getElementById('noteBlock');
const noteText = document.getElementById('noteText');
const clearBtn = document.getElementById('clearBtn');

let point = null; // 当前点 {x, y}
let dyn = null, cursor = null;

const sx = x => CX + x * UNIT;
const sy = y => CY - y * UNIT;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const snap = v => Math.round(v * 2) / 2; // 吸附到 0.5

function fmt(n) {
  if (Object.is(n, -0)) n = 0;
  return String(n).replace(/-/g, '−');
}

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(SVGNS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

/* ===== 构建静态坐标系 ===== */
function buildPlane() {
  const defs = el('defs', {}, svg);
  const marker = el('marker', {
    id: 'arrow', viewBox: '0 0 10 10', refX: 8.5, refY: 5,
    markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse',
  }, defs);
  el('path', { d: 'M0.5,1 L9,5 L0.5,9 z', fill: '#3b4654' }, marker);

  // 网格
  const grid = el('g', {}, svg);
  for (let x = -X_LIM; x <= X_LIM; x++) {
    if (x !== 0) el('line', {
      x1: sx(x), y1: sy(AXIS_Y), x2: sx(x), y2: sy(-AXIS_Y),
      stroke: '#e8e5dc', 'stroke-width': 1,
    }, grid);
  }
  for (let y = -Y_LIM; y <= Y_LIM; y++) {
    if (y !== 0) el('line', {
      x1: sx(-AXIS_X), y1: sy(y), x2: sx(AXIS_X), y2: sy(y),
      stroke: '#e8e5dc', 'stroke-width': 1,
    }, grid);
  }

  // 象限标注
  const quads = [
    [7.1, 5.35, 'Ⅰ', 'start'], [-7.1, 5.35, 'Ⅱ', 'end'],
    [-7.1, -5.35, 'Ⅲ', 'end'], [7.1, -5.35, 'Ⅳ', 'start'],
  ];
  for (const [qx, qy, label, anchor] of quads) {
    const t = el('text', { x: sx(qx), y: sy(qy), 'text-anchor': anchor, class: 'quad-label' }, svg);
    t.textContent = label;
  }

  // 坐标轴（带箭头）
  el('line', {
    x1: sx(-AXIS_X), y1: CY, x2: sx(AXIS_X), y2: CY,
    stroke: '#3b4654', 'stroke-width': 1.6, 'marker-end': 'url(#arrow)',
  }, svg);
  el('line', {
    x1: CX, y1: sy(AXIS_Y), x2: CX, y2: sy(-AXIS_Y),
    stroke: '#3b4654', 'stroke-width': 1.6, 'marker-end': 'url(#arrow)',
  }, svg);

  // 刻度与数字
  for (let x = -X_LIM; x <= X_LIM; x++) {
    if (x === 0) continue;
    el('line', { x1: sx(x), y1: CY - 3.5, x2: sx(x), y2: CY + 3.5, stroke: '#3b4654', 'stroke-width': 1.2 }, svg);
    const t = el('text', { x: sx(x), y: CY + 17, 'text-anchor': 'middle', class: 'tick-label' }, svg);
    t.textContent = fmt(x);
  }
  for (let y = -Y_LIM; y <= Y_LIM; y++) {
    if (y === 0) continue;
    el('line', { x1: CX - 3.5, y1: sy(y), x2: CX + 3.5, y2: sy(y), stroke: '#3b4654', 'stroke-width': 1.2 }, svg);
    const t = el('text', { x: CX - 8, y: sy(y) + 4, 'text-anchor': 'end', class: 'tick-label' }, svg);
    t.textContent = fmt(y);
  }

  // 原点与轴标签
  const o = el('text', { x: CX - 8, y: CY + 18, 'text-anchor': 'end', class: 'axis-label', 'font-size': 13 }, svg);
  o.textContent = 'O';
  const xl = el('text', { x: sx(AXIS_X) + 6, y: CY + 14, class: 'axis-label' }, svg);
  xl.textContent = 'x';
  const yl = el('text', { x: CX + 10, y: sy(AXIS_Y) + 2, class: 'axis-label' }, svg);
  yl.textContent = 'y';

  // 动态层：cursor 为悬停预览层，dyn 为点与对称线层
  cursor = el('g', { id: 'cursor' }, svg);
  dyn = el('g', { id: 'dyn' }, svg);

  // 空状态提示
  const empty = el('g', { id: 'emptyNote' }, svg);
  const t1 = el('text', { x: CX + 145, y: CY - 143, 'text-anchor': 'middle', class: 'empty-note' }, empty);
  t1.textContent = '点击坐标系中的任意位置';
  const t2 = el('text', { x: CX + 145, y: CY - 116, 'text-anchor': 'middle', class: 'empty-note' }, empty);
  t2.textContent = '放置点 P 并观察它的对称点';
}

/* ===== 标签防重叠与防出界 ===== */
function labelOpts(x, y, kind) {
  let h, v;
  switch (kind) {
    case 'p':      h = x < 0 ? 'end' : 'start'; v = y < 0 ? 'below' : 'above'; break;
    case 'p1':     h = x < 0 ? 'end' : 'start'; v = y > 0 ? 'below' : 'above'; break;
    case 'p2':     h = x < 0 ? 'end' : 'start'; v = 'above'; break;
    case 'mergeX': h = x < 0 ? 'end' : 'start'; v = 'above'; break;
    case 'mergeY': h = 'start'; v = y < 0 ? 'below' : 'above'; break;
    default:       h = 'start'; v = 'above'; break; // origin
  }
  if (x > 6.3) h = 'end'; else if (x < -6.3) h = 'start';
  if (y > 5.4) v = 'below'; else if (y < -5.4) v = 'above';
  return { anchor: h, dx: h === 'start' ? 10 : -10, dy: v === 'above' ? -10 : 21 };
}

function drawPoint(x, y, color, text, kind, rings, animate) {
  const g = el('g', { class: animate ? 'pt anim' : 'pt' }, dyn);
  if (rings) {
    for (const rc of rings) {
      el('circle', {
        cx: sx(x), cy: sy(y), r: 10.5, fill: 'none',
        stroke: rc, 'stroke-width': 2, 'stroke-dasharray': '3.5 2.5', class: 'ring',
      }, g);
    }
  }
  el('circle', {
    cx: sx(x), cy: sy(y), r: 6, fill: color,
    stroke: '#fffefb', 'stroke-width': 1.6, class: 'dot',
  }, g);
  const o = labelOpts(x, y, kind);
  const t = el('text', {
    x: sx(x) + o.dx, y: sy(y) + o.dy,
    'text-anchor': o.anchor, class: 'pt-label', fill: color,
  }, g);
  t.textContent = text;
}

/* ===== 渲染 ===== */
function render(animate = true) {
  dyn.innerHTML = '';
  document.getElementById('emptyNote').style.display = point ? 'none' : '';
  clearBtn.disabled = !point;

  if (point) {
    const { x, y } = point;
    if(window.hideMirrors){drawPoint(x,y,COLORS.p,'P('+fmt(x)+', '+fmt(y)+')','p',null,animate); updatePanel();return}
    const onX = y === 0, onY = x === 0;

    // 对称虚线与垂足
    if (!onX) {
      el('line', {
        x1: sx(x), y1: sy(y), x2: sx(x), y2: sy(-y),
        stroke: COLORS.px, 'stroke-width': 1.6, 'stroke-dasharray': '5 4', opacity: .8,
      }, dyn);
      el('circle', { cx: sx(x), cy: CY, r: 3, fill: '#fffefb', stroke: COLORS.px, 'stroke-width': 1.5 }, dyn);
    }
    if (!onY) {
      el('line', {
        x1: sx(x), y1: sy(y), x2: sx(-x), y2: sy(y),
        stroke: COLORS.py, 'stroke-width': 1.6, 'stroke-dasharray': '5 4', opacity: .8,
      }, dyn);
      el('circle', { cx: CX, cy: sy(y), r: 3, fill: '#fffefb', stroke: COLORS.py, 'stroke-width': 1.5 }, dyn);
    }

    // 三个点（处理点在轴上时的重合）
    if (onX && onY) {
      drawPoint(x, y, COLORS.p, `P = P₁ = P₂(${fmt(x)}, ${fmt(y)})`, 'origin', [COLORS.px, COLORS.py], animate);
    } else if (onX) {
      drawPoint(x, y, COLORS.p, `P = P₁(${fmt(x)}, ${fmt(y)})`, 'mergeX', [COLORS.px], animate);
      drawPoint(-x, y, COLORS.py, `P₂(${fmt(-x)}, ${fmt(y)})`, 'p2', null, animate);
    } else if (onY) {
      drawPoint(x, y, COLORS.p, `P = P₂(${fmt(x)}, ${fmt(y)})`, 'mergeY', [COLORS.py], animate);
      drawPoint(x, -y, COLORS.px, `P₁(${fmt(x)}, ${fmt(-y)})`, 'p1', null, animate);
    } else {
      drawPoint(x, y, COLORS.p, `P(${fmt(x)}, ${fmt(y)})`, 'p', null, animate);
      drawPoint(x, -y, COLORS.px, `P₁(${fmt(x)}, ${fmt(-y)})`, 'p1', null, animate);
      drawPoint(-x, y, COLORS.py, `P₂(${fmt(-x)}, ${fmt(y)})`, 'p2', null, animate);
    }
  }
  updatePanel();
}

/* ===== 侧栏 ===== */
function quadrantName(x, y) {
  if (x === 0 && y === 0) return '原点';
  if (y === 0) return 'x 轴上';
  if (x === 0) return 'y 轴上';
  if (x > 0 && y > 0) return '第一象限';
  if (x < 0 && y > 0) return '第二象限';
  if (x < 0 && y < 0) return '第三象限';
  return '第四象限';
}

function coordRow(color, name, val, note) {
  return `<div class="coord-row">`
    + `<span class="dot-mark" style="background:${color}"></span>`
    + `<span class="coord-name">${name}</span>`
    + `<span class="coord-val">${val}</span>`
    + `<span class="coord-note">${note}</span>`
    + `</div>`;
}

function updatePanel() {
  if (!point) {
    coordList.innerHTML = '<p class="empty-text">尚未选择点<br>点击左侧坐标系开始探索</p>';
    noteBlock.hidden = true;
    return;
  }
  const { x, y } = point;
  const onX = y === 0, onY = x === 0;

  if(window.hideMirrors){coordList.innerHTML=coordRow(COLORS.p,'P','('+fmt(x)+', '+fmt(y)+')',quadrantName(x,y))+'<p class="guess">关于 x 轴对称的点在哪？<br>关于 y 轴呢？</p>';noteBlock.hidden=true;return}
  let html = coordRow(COLORS.p, 'P', `(${fmt(x)}, ${fmt(y)})`, quadrantName(x, y));
  html += onX
    ? coordRow(COLORS.px, 'P₁', `(${fmt(x)}, 0)`, '与 P 重合')
    : coordRow(COLORS.px, 'P₁', `(${fmt(x)}, ${fmt(-y)})`, '关于 x 轴对称');
  html += onY
    ? coordRow(COLORS.py, 'P₂', `(0, ${fmt(y)})`, '与 P 重合')
    : coordRow(COLORS.py, 'P₂', `(${fmt(-x)}, ${fmt(y)})`, '关于 y 轴对称');
  coordList.innerHTML = html;

  if (onX && onY) {
    noteText.textContent = '点 P 位于原点，它关于 x 轴和 y 轴的对称点都与它自身重合。';
    noteBlock.hidden = false;
  } else if (onX) {
    noteText.textContent = '点 P 在 x 轴上，它关于 x 轴的对称点 P₁ 与它自身重合。';
    noteBlock.hidden = false;
  } else if (onY) {
    noteText.textContent = '点 P 在 y 轴上，它关于 y 轴的对称点 P₂ 与它自身重合。';
    noteBlock.hidden = false;
  } else {
    noteBlock.hidden = true;
  }
}

/* ===== 交互 ===== */
function toMath(e) {
  const ctm = svg.getScreenCTM();
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
  return { x: (pt.x - CX) / UNIT, y: (CY - pt.y) / UNIT };
}

svg.addEventListener('click', e => {
  const m = toMath(e);
  point = { x: clamp(snap(m.x), -X_LIM, X_LIM), y: clamp(snap(m.y), -Y_LIM, Y_LIM) };
  render();
});

// 悬停预览：十字线 + 吸附位置提示
svg.addEventListener('mousemove', e => {
  const m = toMath(e);
  const gx = clamp(snap(m.x), -X_LIM, X_LIM);
  const gy = clamp(snap(m.y), -Y_LIM, Y_LIM);
  cursor.innerHTML = '';
  el('line', {
    x1: sx(gx), y1: sy(AXIS_Y), x2: sx(gx), y2: sy(-AXIS_Y),
    stroke: '#a8a294', 'stroke-width': 1, 'stroke-dasharray': '2 4',
  }, cursor);
  el('line', {
    x1: sx(-AXIS_X), y1: sy(gy), x2: sx(AXIS_X), y2: sy(gy),
    stroke: '#a8a294', 'stroke-width': 1, 'stroke-dasharray': '2 4',
  }, cursor);
  el('circle', { cx: sx(gx), cy: sy(gy), r: 4.5, fill: 'none', stroke: '#a8a294', 'stroke-width': 1.5 }, cursor);
  const anchor = gx > 6 ? 'end' : 'start';
  const tx = sx(gx) + (anchor === 'start' ? 9 : -9);
  const ty = gy < -5.2 ? sy(gy) + 18 : sy(gy) - 9;
  const t = el('text', { x: tx, y: ty, 'text-anchor': anchor, class: 'cursor-label' }, cursor);
  t.textContent = `(${fmt(gx)}, ${fmt(gy)})`;
});
svg.addEventListener('mouseleave', () => { cursor.innerHTML = ''; });

// 键盘微调（0.5 步进）
svg.addEventListener('keydown', e => {
  const moves = {
    ArrowUp: [0, .5], ArrowDown: [0, -.5],
    ArrowLeft: [-.5, 0], ArrowRight: [.5, 0],
  };
  const d = moves[e.key];
  if (!d) return;
  e.preventDefault();
  if (!point) point = { x: 0, y: 0 };
  point = { x: clamp(point.x + d[0], -X_LIM, X_LIM), y: clamp(point.y + d[1], -Y_LIM, Y_LIM) };
  render(false);
});

clearBtn.addEventListener('click', () => {
  point = null;
  cursor.innerHTML = '';
  render(false);
});

/* ===== 初始化 ===== */
buildPlane();
render(false);
