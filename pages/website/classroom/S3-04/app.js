/* 光的反射 · 交互课件脚本
   所有光路均按反射定律（∠r = ∠i）实时计算绘制，非贴图示意。 */
(function () {
'use strict';

var NS = 'http://www.w3.org/2000/svg';
var D2R = Math.PI / 180;
var COLORS = { inc: '#ff5147', ref: '#ffb340', grn: '#39d98a', blu: '#4da3ff', ink: '#edf2f8', dim: '#9db0c0' };
var uidCounter = 0;

/* ---------- SVG 基础工具 ---------- */
function el(tag, attrs, parent) {
  var n = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
function txt(svg, x, y, str, cls, parent, anchor, fill) {
  var t = el('text', { x: x, y: y, 'class': cls || 'sv-label' }, parent || svg);
  if (anchor) t.setAttribute('text-anchor', anchor);
  if (fill) t.setAttribute('fill', fill);
  t.textContent = str;
  return t;
}
function makeSVG(container, w, h) {
  container.innerHTML = '';
  var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, role: 'img' });
  container.appendChild(svg);
  addDefs(svg);
  return svg;
}
function addDefs(svg) {
  var uid = ++uidCounter;
  svg._mk = {};
  var defs = el('defs', null, svg);
  Object.keys(COLORS).forEach(function (key) {
    var id = 'arr_' + key + '_' + uid;
    var m = el('marker', {
      id: id, viewBox: '0 0 10 10', refX: '7.5', refY: '5',
      markerWidth: '6.5', markerHeight: '6.5', orient: 'auto-start-reverse'
    }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: COLORS[key] }, m);
    svg._mk[key] = id;
  });
  var g = el('radialGradient', { id: 'spot_' + uid }, defs);
  el('stop', { offset: '0%', 'stop-color': '#ffe9e6', 'stop-opacity': '1' }, g);
  el('stop', { offset: '35%', 'stop-color': '#ff5147', 'stop-opacity': '0.85' }, g);
  el('stop', { offset: '100%', 'stop-color': '#ff5147', 'stop-opacity': '0' }, g);
  svg._spot = 'spot_' + uid;
}
/* 光束：微光晕 + 芯线，可带箭头 */
function beam(svg, x1, y1, x2, y2, opt) {
  opt = opt || {};
  var color = COLORS[opt.color || 'inc'];
  var g = el('g', { 'class': 'el' }, svg);
  el('line', {
    x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
    'stroke-width': (opt.width || 3) * 2.8, 'stroke-linecap': 'round', opacity: 0.15, 'class': 'glow-line'
  }, g);
  var core = el('line', {
    x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
    'stroke-width': opt.width || 3, 'stroke-linecap': 'round', 'class': 'el'
  }, g);
  if (opt.dashed) core.setAttribute('stroke-dasharray', '7 7');
  var owner = svg.ownerSVGElement || svg;   // 传入 g 分组时向上找根 svg 上的 defs
  if (opt.arrow !== false) core.setAttribute('marker-end', 'url(#' + owner._mk[opt.color || 'inc'] + ')');
  return g;
}
/* 镜面（水平） */
function drawMirror(svg, x1, x2, y) {
  var g = el('g', null, svg);
  el('line', { x1: x1, y1: y, x2: x2, y2: y, 'class': 'mirror-line' }, g);
  var n = Math.floor((x2 - x1) / 30);
  for (var i = 0; i <= n; i++) {
    var x = x1 + (i * (x2 - x1)) / n;
    el('line', { x1: x, y1: y + 3, x2: x - 11, y2: y + 13, 'class': 'mirror-hatch' }, g);
  }
  return g;
}
/* 镜面（任意线段），hatchSign=1 斜向下侧 */
function drawMirrorSeg(svg, x1, y1, x2, y2, hatchSign) {
  var g = el('g', null, svg);
  el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': 'mirror-line' }, g);
  var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
  var ux = dx / len, uy = dy / len;           // 单位切向
  var nx = uy * hatchSign, ny = -ux * hatchSign; // 法向（画短线一侧）
  var n = Math.floor(len / 30);
  for (var i = 0; i <= n; i++) {
    var t = i / n, px = x1 + dx * t, py = y1 + dy * t;
    el('line', {
      x1: px, y1: py, x2: px + nx * 11 - ux * 0, y2: py + ny * 11,
      'class': 'mirror-hatch'
    }, g);
  }
  return g;
}
function drawNormal(svg, ox, oy, topY) {
  var g = el('g', { 'class': 'el' }, svg);
  el('line', { x1: ox, y1: oy, x2: ox, y2: topY, 'class': 'normal-line' }, g);
  return g;
}
/* 角弧线：法线(0°)到角 i，side=-1 左 / +1 右 */
function angleArc(svg, ox, oy, i, side, R, color) {
  var N = 24, pts = [];
  for (var k = 0; k <= N; k++) {
    var a = (i * k) / N * D2R;
    pts.push((ox + side * Math.sin(a) * R).toFixed(1) + ',' + (oy - Math.cos(a) * R).toFixed(1));
  }
  return el('polyline', { points: pts.join(' '), 'class': 'arc', stroke: color }, svg);
}
function angleLabelText(svg, ox, oy, i, side, R, str, color) {
  var a = (i / 2) * D2R;
  var x = ox + side * Math.sin(a) * R, y = oy - Math.cos(a) * R;
  return txt(svg, x, y, str, 'sv-angle', null, 'middle', color);
}
/* 任意两方向间的角弧（屏幕坐标系弧度） */
function arcVec(svg, ox, oy, a1, a2, R, color, w) {
  var N = 24, pts = [];
  for (var k = 0; k <= N; k++) {
    var a = a1 + (a2 - a1) * (k / N);
    pts.push((ox + Math.cos(a) * R).toFixed(1) + ',' + (oy + Math.sin(a) * R).toFixed(1));
  }
  return el('polyline', { points: pts.join(' '), 'class': 'arc', stroke: color, 'stroke-width': w || 2.5 }, svg);
}
function svgPoint(svg, cx, cy) {
  var p = svg.createSVGPoint();
  p.x = cx; p.y = cy;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function byId(id) { return document.getElementById(id); }

/* ================================================================
   页面导航
================================================================ */
(function nav() {
  var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
  var dotsBox = byId('dots');
  var cur = 0;
  pages.forEach(function (p, i) {
    var d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' on' : '');
    d.setAttribute('aria-label', '第' + (i + 1) + '页 ' + p.dataset.title);
    d.addEventListener('click', function () { go(i); });
    dotsBox.appendChild(d);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);
  function go(i) {
    cur = Math.max(0, Math.min(pages.length - 1, i));
    pages.forEach(function (p, k) { p.classList.toggle('active', k === cur); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); });
    byId('curNo').textContent = cur + 1;
    byId('curTitle').textContent = pages[cur].dataset.title;
    byId('prevBtn').disabled = cur === 0;
    byId('nextBtn').disabled = cur === pages.length - 1;
    window.scrollTo({ top: 0 });
  }
  byId('prevBtn').addEventListener('click', function () { go(cur - 1); });
  byId('nextBtn').addEventListener('click', function () { go(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
  });
  go(0);
})();

/* ================================================================
   第1页 情境引入：激光笔打墙 / 打平面镜
================================================================ */
(function p1() {
  var svg = makeSVG(byId('p1Scene'), 900, 480);
  var gScene = el('g', null, svg);
  var gBeam = el('g', null, svg);

  /* 房间：墙 + 地面 */
  el('rect', { x: 52, y: 60, width: 84, height: 360, fill: '#232c37', stroke: '#35414f', 'stroke-width': 1.5, rx: 3 }, gScene);
  for (var by = 100; by < 420; by += 44) el('line', { x1: 52, y1: by, x2: 136, y2: by, stroke: '#35414f', 'stroke-width': 1 }, gScene);
  txt(svg, 94, 446, '白墙', 'sv-label', null, 'middle');
  el('line', { x1: 0, y1: 420, x2: 900, y2: 420, stroke: '#2b3644', 'stroke-width': 2 }, gScene);

  /* 激光笔 */
  var laser = el('g', null, gScene);
  el('rect', { x: 634, y: 330, width: 72, height: 20, rx: 7, fill: '#26303c', stroke: '#3c4a5a', 'stroke-width': 1.5 }, laser);
  el('circle', { cx: 620, cy: 340, r: 4, fill: COLORS.inc }, laser);
  txt(svg, 670, 316, '激光笔', 'sv-label', null, 'middle');

  var S = { x: 616, y: 340 };
  var W = { x: 138, y: 240 };            // 打墙落点
  var M = { x: 450, y: 414 };            // 镜面入射点
  var W2 = { x: 140, y: 276.7 };           // 反射后墙上落点
  var mirrorG = null, segs = [];

  function spot(x, y, r) {
    var g = el('g', { 'class': 'spot' }, gBeam);
    el('circle', { cx: x, cy: y, r: r || 20, fill: 'url(#' + svg._spot + ')' }, g);
    el('circle', { cx: x, cy: y, r: 4.5, fill: '#ffe9e6' }, g);
    return g;
  }
  function fireBeam(x1, y1, x2, y2, delay) {
    var b = beam(svg, x1, y1, x2, y2, { color: 'inc', width: 3.5 });
    gBeam.appendChild(b);
    var lines = b.querySelectorAll('line');
    Array.prototype.forEach.call(lines, function (ln) {
      ln.setAttribute('pathLength', '100');
      ln.setAttribute('stroke-dasharray', '100');
      ln.setAttribute('stroke-dashoffset', '100');
      ln.style.transition = 'stroke-dashoffset .55s ease ' + (delay || 0) + 's';
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        Array.prototype.forEach.call(lines, function (ln) { ln.setAttribute('stroke-dashoffset', '0'); });
      });
    });
    return b;
  }
  function clear() {
    gBeam.innerHTML = '';
    if (mirrorG) { mirrorG.remove(); mirrorG = null; }
  }
  function fire(mode) {
    clear();
    var cap;
    if (mode === 'wall') {
      fireBeam(S.x, S.y, W.x + 4, W.y, 0);
      var sp = spot(W.x + 2, W.y, 22);
      setTimeout(function () { sp.classList.add('show'); }, 620);
      cap = '光射到墙上，一部分光被墙面反射回来，墙上出现一个光斑。墙面粗糙，反射光射向四面八方（漫反射），所以各个方向都能看见光斑。';
    } else {
      mirrorG = drawMirror(svg, 300, 540, 414);
      txt(mirrorG, 420, 446, '平面镜', 'sv-label');
      fireBeam(S.x, S.y, M.x, M.y, 0);
      fireBeam(M.x, M.y, W2.x + 2, W2.y, 0.5);
      var sp1 = spot(M.x, M.y - 3, 14);
      var sp2 = spot(W2.x + 2, W2.y, 22);
      setTimeout(function () { sp1.classList.add('show'); sp2.classList.add('show'); }, 1150);
      cap = '光射到平面镜上，沿另一个方向被反射出去——传播方向发生改变，最后又落到墙上。这就是光的反射。';
    }
    byId('p1Caption').textContent = cap;
  }
  function setMode(mode) {
    byId('p1TabWall').classList.toggle('active', mode === 'wall');
    byId('p1TabMirror').classList.toggle('active', mode === 'mirror');
    clear();
    byId('p1Caption').textContent = mode === 'wall'
      ? '点击「发射激光」，观察光落到墙上后发生了什么。'
      : '把一块平面镜放在光路上，再发射一次试试。';
  }
  byId('p1TabWall').addEventListener('click', function () { setMode('wall'); fire('wall'); });
  byId('p1TabMirror').addEventListener('click', function () { setMode('mirror'); fire('mirror'); });
  byId('p1Fire').addEventListener('click', function () {
    fire(byId('p1TabMirror').classList.contains('active') ? 'mirror' : 'wall');
  });
})();

/* ================================================================
   第2页 认识光路：五个名词大图
================================================================ */
(function p2() {
  var svg = makeSVG(byId('p2Fig'), 900, 560);
  var ox = 450, oy = 470, L = 310, i = 45;
  var ax = ox - Math.sin(i * D2R) * L, ay = oy - Math.cos(i * D2R) * L;
  var bx = ox + Math.sin(i * D2R) * L, byy = oy - Math.cos(i * D2R) * L;

  drawMirror(svg, 90, 810, oy);
  txt(svg, 700, 505, '平面镜', 'sv-label', null, 'middle');

  var gNormal = drawNormal(svg, ox, oy, 110);
  txt(svg, 492, 102, '法线 ON', 'sv-term', null, 'start', COLORS.blu);
  txt(svg, 492, 124, '（过入射点，垂直于镜面，画虚线）', 'sv-note');

  var gInc = beam(svg, ax, ay, ox, oy, { color: 'inc', width: 3.5 });
  var gRef = beam(svg, ox, oy, bx, byy, { color: 'ref', width: 3.5 });

  /* 引导线 + 名称 */
  function callout(label, lx, ly, tx, ty, anchor, color) {
    el('line', { x1: lx, y1: ly, x2: tx, y2: ty, 'class': 'leader' }, svg);
    txt(svg, lx, ly - 10, label, 'sv-term', null, anchor || 'middle', color);
  }
  callout('入射光线 A', 190, 200, 330, 356, 'middle', COLORS.inc);
  callout('反射光线 B', 712, 200, 566, 356, 'middle', COLORS.ref);

  var gSpot = el('g', null, svg);
  el('circle', { cx: ox, cy: oy, r: 5.5, fill: '#fff' }, gSpot);
  txt(svg, ox, 505, '入射点 O', 'sv-term', null, 'middle');

  var gI = el('g', null, svg);
  angleArc(gI, ox, oy, i, -1, 95, COLORS.inc);
  angleLabelText(gI, ox, oy, i, -1, 150, '∠i = 45°', COLORS.inc);
  txt(gI, 388, 305, '入射角', 'sv-label', null, 'end');

  var gR = el('g', null, svg);
  angleArc(gR, ox, oy, i, 1, 95, COLORS.ref);
  angleLabelText(gR, ox, oy, i, 1, 150, '∠r = 45°', COLORS.ref);
  txt(gR, 512, 305, '反射角', 'sv-label', null, 'start');

  var MAP = {
    incident: [gInc], spot: [gSpot], normal: [gNormal],
    iangle: [gI], rangle: [gRef], rangle2: [gR]
  };
  var cards = Array.prototype.slice.call(document.querySelectorAll('.term-card'));
  var current = null;
  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      var key = card.dataset.term;
      if (current === key) {
        card.classList.remove('hot');
        Object.keys(MAP).forEach(function (k) { MAP[k].forEach(function (e) { e.classList.remove('hot-el'); }); });
        current = null;
        return;
      }
      cards.forEach(function (c) { c.classList.remove('hot'); });
      card.classList.add('hot');
      Object.keys(MAP).forEach(function (k) {
        MAP[k].forEach(function (e) { e.classList.toggle('hot-el', k === key); });
      });
      current = key;
    });
  });
})();

/* ================================================================
   第3页 可拖动反射定律演示
================================================================ */
(function p3() {
  var svg = makeSVG(byId('p3Fig'), 900, 560);
  var ox = 450, oy = 470, L = 330;
  var gStatic = el('g', null, svg);
  var gDyn = el('g', null, svg);

  drawMirror(gStatic, 90, 810, oy);
  txt(gStatic, 750, 505, '平面镜', 'sv-label', null, 'middle');
  drawNormal(gStatic, ox, oy, 105);
  txt(gStatic, 462, 100, '法线 N', 'sv-label', null, 'start', COLORS.blu);

  /* 量角器：刻度弧 */
  (function () {
    var pts = [], R = 385;
    for (var k = 0; k <= 48; k++) {
      var phi = (80 * k) / 48 * D2R;
      pts.push((ox - Math.sin(phi) * R).toFixed(1) + ',' + (oy - Math.cos(phi) * R).toFixed(1));
    }
    for (k = 48; k >= 0; k--) {
      var phi2 = (80 * k) / 48 * D2R;
      pts.push((ox + Math.sin(phi2) * R).toFixed(1) + ',' + (oy - Math.cos(phi2) * R).toFixed(1));
    }
    el('polyline', { points: pts.join(' '), 'class': 'guide', fill: 'none' }, gStatic);
    [15, 30, 45, 60, 75].forEach(function (d) {
      [-1, 1].forEach(function (s) {
        var a = d * D2R;
        el('line', {
          x1: ox + s * Math.sin(a) * 376, y1: oy - Math.cos(a) * 376,
          x2: ox + s * Math.sin(a) * 394, y2: oy - Math.cos(a) * 394,
          stroke: '#4a5a6a', 'stroke-width': 1.5
        }, gStatic);
      });
    });
    [30, 45, 60].forEach(function (d) {
      [-1, 1].forEach(function (s) {
        var a = d * D2R;
        txt(gStatic, ox + s * Math.sin(a) * 418, oy - Math.cos(a) * 418 + 4, d + '°',
          'sv-note', null, 'middle', '#6b7c8c');
      });
    });
  })();

  var angle = 45;
  var mode = 'normal'; // normal | reversed
  var gHandle = el('g', null, svg);

  function posA(a) { return { x: ox - Math.sin(a * D2R) * L, y: oy - Math.cos(a * D2R) * L }; }
  function posB(a) { return { x: ox + Math.sin(a * D2R) * L, y: oy - Math.cos(a * D2R) * L }; }

  function render() {
    gDyn.innerHTML = '';
    gHandle.innerHTML = '';
    var A = posA(angle), B = posB(angle);

    if (mode === 'normal') {
      beam(gDyn, A.x, A.y, ox, oy, { color: 'inc', width: 3.5 });
      beam(gDyn, ox, oy, B.x, B.y, { color: 'ref', width: 3.5 });
      angleArc(gDyn, ox, oy, angle, -1, 95, COLORS.inc);
      angleArc(gDyn, ox, oy, angle, 1, 95, COLORS.ref);
      angleLabelText(gDyn, ox, oy, angle, -1, 148, '∠i = ' + Math.round(angle) + '°', COLORS.inc);
      angleLabelText(gDyn, ox, oy, angle, 1, 148, '∠r = ' + Math.round(angle) + '°', COLORS.ref);
      txt(gDyn, A.x - 26, A.y - 10, 'A', 'sv-term', null, 'middle', COLORS.inc);
      txt(gDyn, B.x + 26, B.y - 10, 'B', 'sv-term', null, 'middle', COLORS.ref);

      var ring = el('circle', { cx: A.x, cy: A.y, r: 15, fill: 'rgba(255,81,71,.25)', stroke: COLORS.inc, 'stroke-width': 2, 'class': 'drag-ring' }, gHandle);
      var knob = el('circle', { cx: A.x, cy: A.y, r: 9, 'class': 'drag-handle' }, gHandle);
      var hit = el('circle', { cx: A.x, cy: A.y, r: 30, fill: 'transparent', style: 'cursor:grab' }, gHandle);
      [ring, knob, hit].forEach(function (c) { c.style.touchAction = 'none'; });
      hit.addEventListener('pointerdown', startDrag);
      knob.addEventListener('pointerdown', startDrag);
    } else {
      beam(gDyn, A.x, A.y, ox, oy, { color: 'inc', width: 2.5, dashed: true, arrow: false });
      beam(gDyn, ox, oy, B.x, B.y, { color: 'ref', width: 2.5, dashed: true, arrow: false });
      beam(gDyn, B.x, B.y, ox, oy, { color: 'grn', width: 3.5 });
      beam(gDyn, ox, oy, A.x, A.y, { color: 'grn', width: 3.5 });
      angleArc(gDyn, ox, oy, angle, -1, 95, COLORS.grn);
      angleArc(gDyn, ox, oy, angle, 1, 95, COLORS.grn);
      angleLabelText(gDyn, ox, oy, angle, -1, 148, Math.round(angle) + '°', COLORS.grn);
      angleLabelText(gDyn, ox, oy, angle, 1, 148, Math.round(angle) + '°', COLORS.grn);
      txt(gDyn, 770, 70, '光路可逆', 'sv-term', null, 'middle', COLORS.grn);
      txt(gDyn, B.x + 26, B.y - 10, 'B', 'sv-term', null, 'middle', COLORS.grn);
      txt(gDyn, A.x - 26, A.y - 10, 'A', 'sv-term', null, 'middle', COLORS.grn);
    }
    const reverse=mode==='reversed';
    byId('p3Rev').setAttribute('aria-pressed',String(reverse));
    byId('p3Eq').textContent=reverse?'B → O → A　光路可逆':'∠r = ∠i ✔';
    byId('p3i').textContent = Math.round(angle) + '°';
    byId('p3r').textContent = Math.round(angle) + '°';
  }

  function startDrag(e) {
    if (mode !== 'normal') return;
    e.preventDefault();
    var target = e.target;
    target.setPointerCapture && target.setPointerCapture(e.pointerId);
    function move(ev) {
      var p = svgPoint(svg, ev.clientX, ev.clientY);
      var dx = ox - p.x, dy = oy - p.y;      // 限定在法线左侧拖动
      if (dy <= 4) dy = 4;
      var a = Math.atan2(dx, dy) / D2R;
      if (a < 0) a = Math.min(85, -a);       // 拖到右侧时镜像回来
      a = Math.max(5, Math.min(85, a));
      [30, 45, 60].forEach(function (s) { if (Math.abs(a - s) < 2.2) a = s; });
      angle = Math.round(a);
      render();
    }
    function up() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  byId('p3Rev').addEventListener('click', function () {
    mode = (mode === 'normal') ? 'reversed' : 'normal';
    byId('p3Rev').textContent = mode === 'reversed' ? '退出可逆演示' : '演示光路可逆 ⟲';
    render();
  });
  byId('p3Reset').addEventListener('click', function () {
    mode = 'normal'; angle = 45;
    byId('p3Rev').textContent = '演示光路可逆 ⟲';
    render();
  });
  render();
})();

/* ================================================================
   第4页 探究实验三步
================================================================ */
/* —— 第 1 步：折转纸板 —— */
(function p4s1() {
  var svg = makeSVG(byId('p4s1'), 900, 400);
  var oy = 340, ox = 450;
  /* 纸板 E / F */
  var gBoards = el('g', null, svg);
  var eRect = el('rect', { x: 250, y: 170, width: 188, height: 170, 'class': 'board', rx: 3 }, gBoards);
  var fGhost = el('rect', { x: 462, y: 170, width: 188, height: 170, fill: 'none', stroke: '#5a6b7a', 'stroke-width': 1.2, 'stroke-dasharray': '6 6', rx: 3 }, gBoards);
  var fRect = el('rect', { x: 462, y: 170, width: 188, height: 170, 'class': 'board', rx: 3 }, gBoards);
  fRect.style.transition = 'x .7s ease, width .7s ease, fill .7s ease';
  txt(svg, 344, 158, '纸板 E', 'sv-label', null, 'middle', '#cbbf9d');
  var fLabel = txt(svg, 556, 158, '纸板 F', 'sv-label', null, 'middle', '#cbbf9d');

  drawMirror(svg, 230, 670, oy);
  txt(svg, 600, 372, '平面镜', 'sv-label', null, 'middle');
  drawNormal(svg, ox, oy, 128);
  txt(svg, 462, 118, '转轴 ON（法线）', 'sv-label', null, 'start', COLORS.blu);

  var gRays = el('g', null, svg);
  var incB = beam(gRays, 150, 190, ox, oy, { color: 'inc', width: 3 });
  var refB = beam(gRays, ox, oy, 740, 190, { color: 'ref', width: 3 });
  refB.style.transition = 'opacity .55s ease';
  txt(svg, 132, 176, '激光', 'sv-label', null, 'middle', COLORS.inc);

  var folded = false;
  byId('p4Fold').addEventListener('click', function () {
    folded = !folded;
    if (folded) {
      fRect.style.x = '462px';
      fRect.style.width = '26px';
      fRect.classList.add('board-folded');
      refB.style.opacity = '0.05';
      fLabel.setAttribute('opacity', '0.3');
      byId('p4c1').innerHTML = '折转后，<b>F 上看不到反射光线</b>——反射光线不在折转后的 F 平面内。';
      byId('p4Fold').textContent = '把纸板 F 转回来';
    } else {
      fRect.style.x = '462px';
      fRect.style.width = '188px';
      fRect.classList.remove('board-folded');
      refB.style.opacity = '1';
      fLabel.setAttribute('opacity', '1');
      byId('p4c1').innerHTML = '现象：纸板 F 上<b>呈现出反射光线</b>。E、F 未折转时三线在同一平面。';
      byId('p4Fold').textContent = '向后折转纸板 F';
    }
  });
})();

/* —— 第 2 步：多次测量 —— */
(function p4s2() {
  var svg = makeSVG(byId('p4s2'), 900, 420);
  var ox = 450, oy = 370, L = 290;
  var angles = [30, 45, 60];
  var idx = 1;
  var gDyn = el('g', null, svg);

  drawMirror(svg, 140, 760, oy);
  txt(svg, 680, 402, '平面镜', 'sv-label', null, 'middle');
  drawNormal(svg, ox, oy, 80);
  txt(svg, 462, 76, 'N', 'sv-label', null, 'start', COLORS.blu);

  (function protractor() {
    var pts = [], R = 260;
    for (var k = 0; k <= 40; k++) {
      var phi = (80 * k) / 40 * D2R;
      pts.push((ox - Math.sin(phi) * R).toFixed(1) + ',' + (oy - Math.cos(phi) * R).toFixed(1));
    }
    for (k = 40; k >= 0; k--) {
      var phi2 = (80 * k) / 40 * D2R;
      pts.push((ox + Math.sin(phi2) * R).toFixed(1) + ',' + (oy - Math.cos(phi2) * R).toFixed(1));
    }
    el('polyline', { points: pts.join(' '), 'class': 'guide', fill: 'none' }, svg);
    [30, 45, 60].forEach(function (d) {
      [-1, 1].forEach(function (s) {
        var a = d * D2R;
        txt(svg, ox + s * Math.sin(a) * 284, oy - Math.cos(a) * 284 + 4, d + '°', 'sv-note', null, 'middle', '#6b7c8c');
      });
    });
  })();

  function render() {
    gDyn.innerHTML = '';
    var a = angles[idx];
    var ax = ox - Math.sin(a * D2R) * L, ay = oy - Math.cos(a * D2R) * L;
    var bx = ox + Math.sin(a * D2R) * L, byy = oy - Math.cos(a * D2R) * L;
    beam(gDyn, ax, ay, ox, oy, { color: 'inc', width: 3 });
    beam(gDyn, ox, oy, bx, byy, { color: 'ref', width: 3 });
    angleArc(gDyn, ox, oy, a, -1, 80, COLORS.inc);
    angleArc(gDyn, ox, oy, a, 1, 80, COLORS.ref);
    angleLabelText(gDyn, ox, oy, a, -1, 128, '∠i = ' + a + '°', COLORS.inc);
    angleLabelText(gDyn, ox, oy, a, 1, 128, '∠r = ' + a + '°', COLORS.ref);
    /* 数据表高亮对应列 */
    [1, 2, 3].forEach(function (n) {
      ['p4row1', 'p4row2'].forEach(function (rid) {
        var cell = byId(rid).children[n];
        cell.classList.toggle('hot', n - 1 === idx);
      });
    });
  }
  byId('p4Angle').addEventListener('click', function () {
    idx = (idx + 1) % angles.length;
    render();
  });
  render();
})();

/* —— 第 3 步：光路可逆 —— */
(function p4s3() {
  var svg = makeSVG(byId('p4s3'), 900, 400);
  var ox = 450, oy = 340, L = 280;
  var ax = ox - Math.sin(45 * D2R) * L, ay = oy - Math.cos(45 * D2R) * L;
  var bx = ox + Math.sin(45 * D2R) * L, byy = oy - Math.cos(45 * D2R) * L;

  drawMirror(svg, 230, 670, oy);
  txt(svg, 600, 372, '平面镜', 'sv-label', null, 'middle');
  drawNormal(svg, ox, oy, 120);
  txt(svg, 462, 112, 'N', 'sv-label', null, 'start', COLORS.blu);

  beam(svg, ax, ay, ox, oy, { color: 'inc', width: 2.5, dashed: true, arrow: false });
  beam(svg, ox, oy, bx, byy, { color: 'ref', width: 2.5, dashed: true, arrow: false });
  txt(svg, ax - 24, ay - 10, 'A（原入射）', 'sv-note', null, 'middle', COLORS.inc);
  txt(svg, bx + 24, byy - 10, 'B（原反射）', 'sv-note', null, 'middle', COLORS.ref);

  var played = false;
  var gNew = null;
  byId('p4Rev').addEventListener('click', function () {
    if (gNew) { gNew.remove(); gNew = null; }
    played = !played;
    if (!played) {
      byId('p4c3').innerHTML = '虚线为原来的光路。点击按钮，让光逆着原反射光线射入。';
      byId('p4Rev').textContent = '让光逆着原反射光射入 ▶';
      return;
    }
    gNew = el('g', null, svg);
    var b1 = beam(gNew, bx, byy, ox, oy, { color: 'grn', width: 3.5 });
    var b2 = beam(gNew, ox, oy, ax, ay, { color: 'grn', width: 3.5 });
    txt(gNew, bx + 30, byy - 26, '新入射光', 'sv-label', null, 'middle', COLORS.grn);
    txt(gNew, ax - 30, ay - 26, '新反射光', 'sv-label', null, 'middle', COLORS.grn);
    [b1, b2].forEach(function (g, k) {
      var core = g.querySelectorAll('line')[1];
      core.setAttribute('pathLength', '100');
      core.setAttribute('stroke-dasharray', '100');
      core.setAttribute('stroke-dashoffset', '100');
      core.style.transition = 'stroke-dashoffset .6s ease ' + k * 0.7 + 's';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { core.setAttribute('stroke-dashoffset', '0'); });
      });
    });
    byId('p4c3').innerHTML = '新的反射光<b>沿原入射光线的方向</b>射出——在反射现象中，<b>光路是可逆的</b>。';
    byId('p4Rev').textContent = '还原';
  });
})();

/* ================================================================
   第5页 镜面反射 / 漫反射
================================================================ */
(function p5() {
  /* 镜面反射 */
  (function () {
    var svg = makeSVG(byId('p5Spec'), 460, 300);
    drawMirror(svg, 30, 430, 210);
    txt(svg, 230, 248, '平滑表面', 'sv-label', null, 'middle');
    [150, 215, 280].forEach(function (hx) {
      beam(svg, hx - 88, 210 - 88, hx, 210, { color: 'inc', width: 2.6 });
      beam(svg, hx, 210, hx + 88, 210 - 88, { color: 'ref', width: 2.6 });
    });
    drawNormal(svg, 215, 210, 128);
    txt(svg, 92, 92, '平行入射', 'sv-note', null, 'middle', '#c9d6e2');
    txt(svg, 352, 92, '反射光仍平行', 'sv-note', null, 'middle', COLORS.ref);
  })();

  /* 漫反射：局部法线各不相同，但每条光仍遵守反射定律 */
  (function () {
    var svg = makeSVG(byId('p5Diff'), 460, 300);
    var surf = [[30, 210], [80, 196], [130, 218], [180, 200], [230, 222], [280, 198], [330, 216], [380, 200], [430, 212]];
    el('polyline', { points: surf.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: '#c9d6e2', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    txt(svg, 230, 252, '粗糙表面（放大示意）', 'sv-label', null, 'middle');

    var hits = [
      { x: 130, y: 218, tilt: -25 },
      { x: 230, y: 222, tilt: 18 },
      { x: 330, y: 216, tilt: -8 }
    ];
    hits.forEach(function (h) {
      beam(svg, h.x - 88, h.y - 88, h.x, h.y, { color: 'inc', width: 2.6 });
      var t = h.tilt * D2R;
      var n = { x: Math.sin(t), y: -Math.cos(t) };          // 局部法线（指向表面上侧）
      var v = { x: Math.SQRT1_2, y: Math.SQRT1_2 };          // 入射方向：右下 45°
      var dot = v.x * n.x + v.y * n.y;
      var r = { x: v.x - 2 * dot * n.x, y: v.y - 2 * dot * n.y };
      var len = 88 / Math.sqrt(r.x * r.x + r.y * r.y);
      beam(svg, h.x, h.y, h.x + r.x * len, h.y + r.y * len, { color: 'ref', width: 2.6 });
      /* 局部法线 */
      var nl = 30;
      el('line', {
        x1: h.x, y1: h.y, x2: h.x + n.x * nl, y2: h.y + n.y * nl,
        stroke: COLORS.blu, 'stroke-width': 1.6, 'stroke-dasharray': '4 4', opacity: 0.9
      }, svg);
    });
    txt(svg, 88, 92, '平行入射', 'sv-note', null, 'middle', '#c9d6e2');
    txt(svg, 360, 88, '反射向四面八方', 'sv-note', null, 'middle', COLORS.ref);
    txt(svg, 258, 168, '蓝色虚线＝各自的法线', 'sv-note', null, 'start', COLORS.blu);
  })();
})();

/* ================================================================
   第6页 四道作图题
================================================================ */
(function p6() {
  var ox = 230, oy = 290;

  function base(svg) {
    drawMirror(svg, 60, 400, oy);
  }
  /* 答案元素：线用 pathLength 动画，其余随组淡入 */
  function ansLine(svg, x1, y1, x2, y2, opt) {
    opt = opt || {};
    var g = beam(svg, x1, y1, x2, y2, opt);
    g.classList.add('ans');
    var core = g.querySelectorAll('line')[1];
    if (!opt.dashed) {
      core.setAttribute('pathLength', '100');
      core.setAttribute('stroke-dasharray', '100');
      core.classList.add('ans-line');
    }
    return g;
  }
  function ansArc(svg, ox2, oy2, a1, a2, R, color) {
    var p = arcVec(svg, ox2, oy2, a1, a2, R, color);
    p.classList.add('ans');
    return p;
  }
  function ansText(svg, x, y, str, color, anchor, cls) {
    var t = txt(svg, x, y, str, cls || 'sv-angle', null, anchor || 'middle', color);
    t.classList.add('ans');
    return t;
  }
  function ansNormal(svg, tx, ty) {
    var g = el('g', { 'class': 'ans el' }, svg);
    el('line', { x1: ox, y1: oy, x2: tx, y2: ty, 'class': 'normal-line' }, g);
    return g;
  }

  /* —— 题1 —— */
  (function () {
    var svg = makeSVG(byId('q1fig'), 460, 360);
    base(svg);
    var L = 190, i = 60;
    var ax = ox - Math.sin(i * D2R) * L, ay = oy - Math.cos(i * D2R) * L;
    beam(svg, ax, ay, ox, oy, { color: 'inc', width: 3 });
    /* 已知：入射光线与镜面夹角 30° */
    arcVec(svg, ox, oy, -Math.PI, -Math.PI + Math.PI / 6, 46, '#c9d6e2');
    txt(svg, ox - 72, oy - 14, '30°', 'sv-angle', null, 'middle', '#c9d6e2');
    txt(svg, ax - 20, ay - 12, '入射光线', 'sv-note', null, 'middle', COLORS.inc);

    var ans = makeSVG(byId('q1ans'), 460, 360);
    base(ans);
    beam(ans, ax, ay, ox, oy, { color: 'inc', width: 2, dashed: true, arrow: false }).setAttribute('opacity', '0.35');
    ansNormal(ans, ox, 118);
    ansText(ans, ox + 10, 128, 'N', COLORS.blu, 'start', 'sv-label');
    ansLine(ans, ox, oy, ox + Math.sin(i * D2R) * L, oy - Math.cos(i * D2R) * L, { color: 'ref', width: 3 });
    ansArc(ans, ox, oy, -Math.PI + Math.PI / 6, -Math.PI / 2, 64, COLORS.inc);
    ansText(ans, ox - 46, oy - 80, '∠i = 60°', COLORS.inc);
    ansArc(ans, ox, oy, -Math.PI / 2, -Math.PI / 6, 64, COLORS.ref);
    ansText(ans, ox + 46, oy - 80, '∠r = 60°', COLORS.ref);
  })();

  /* —— 题2 —— */
  (function () {
    var svg = makeSVG(byId('q2fig'), 460, 360);
    base(svg);
    var L = 190, r = 45;
    var bx = ox + Math.sin(r * D2R) * L, byy = oy - Math.cos(r * D2R) * L;
    beam(svg, ox, oy, bx, byy, { color: 'ref', width: 3 });
    arcVec(svg, ox, oy, -Math.PI / 4, 0, 46, '#c9d6e2');
    txt(svg, ox + 66, oy - 24, '45°', 'sv-angle', null, 'middle', '#c9d6e2');
    txt(svg, bx + 24, byy - 12, '反射光线', 'sv-note', null, 'middle', COLORS.ref);

    var ans = makeSVG(byId('q2ans'), 460, 360);
    base(ans);
    beam(ans, ox, oy, bx, byy, { color: 'ref', width: 2, dashed: true, arrow: false }).setAttribute('opacity', '0.35');
    ansNormal(ans, ox, 118);
    ansText(ans, ox + 10, 128, 'N', COLORS.blu, 'start', 'sv-label');
    ansLine(ans, ox - Math.sin(r * D2R) * L, oy - Math.cos(r * D2R) * L, ox, oy, { color: 'inc', width: 3 });
    ansArc(ans, ox, oy, -Math.PI + Math.PI / 4, -Math.PI / 2, 64, COLORS.inc);
    ansText(ans, ox - 46, oy - 84, '∠i = 45°', COLORS.inc);
    ansArc(ans, ox, oy, -Math.PI / 2, -Math.PI / 4, 64, COLORS.ref);
    ansText(ans, ox + 46, oy - 84, '∠r = 45°', COLORS.ref);
  })();

  /* —— 题3 ——（本图镜面待求，基线仅画入射/反射光线） */
  (function () {
    var svg = makeSVG(byId('q3fig'), 460, 380);
    var oy3 = 250;
    beam(svg, 55, oy3, ox, oy3, { color: 'inc', width: 3 });
    beam(svg, ox, oy3, ox, 60, { color: 'ref', width: 3 });
    el('circle', { cx: ox, cy: oy3, r: 5, fill: '#fff' }, svg);
    txt(svg, ox + 12, oy3 + 22, 'O', 'sv-term', null, 'start');
    txt(svg, 92, oy3 - 14, '入射光线（水平）', 'sv-note', null, 'middle', COLORS.inc);
    txt(svg, ox + 60, 84, '反射光线（竖直）', 'sv-note', null, 'start', COLORS.ref);

    var ans = makeSVG(byId('q3ans'), 460, 380);
    beam(ans, 55, oy3, ox, oy3, { color: 'inc', width: 2, dashed: true, arrow: false }).setAttribute('opacity', '0.35');
    beam(ans, ox, oy3, ox, 60, { color: 'ref', width: 2, dashed: true, arrow: false }).setAttribute('opacity', '0.35');
    el('circle', { cx: ox, cy: oy3, r: 5, fill: '#fff' }, ans);
    /* 法线＝∠AOB 的角平分线（指向左上 135°） */
    var gN = el('g', { 'class': 'ans el' }, ans);
    el('line', { x1: ox, y1: oy3, x2: ox - 99, y2: oy3 - 99, 'class': 'normal-line' }, gN);
    ansText(ans, ox - 112, oy3 - 104, 'N', COLORS.blu, 'middle', 'sv-label');
    /* 镜面：过 O 垂直于法线（方向 45°） */
    var gM = el('g', { 'class': 'ans' }, ans);
    drawMirrorSeg(ans, ox + 106, oy3 - 106, ox - 106, oy3 + 106, 1).classList.add('ans');
    ansText(ans, ox + 118, oy3 - 112, '平面镜', '#c9d6e2', 'start', 'sv-label');
    ansArc(ans, ox, oy3, -Math.PI, -3 * Math.PI / 4, 52, COLORS.inc);
    ansText(ans, ox - 76, oy3 - 20, '∠i=45°', COLORS.inc);
    ansArc(ans, ox, oy3, -3 * Math.PI / 4, -Math.PI / 2, 52, COLORS.ref);
    ansText(ans, ox - 30, oy3 - 74, '∠r=45°', COLORS.ref);
  })();

  /* —— 题4 —— */
  (function () {
    var svg = makeSVG(byId('q4fig'), 460, 360);
    base(svg);
    beam(svg, ox, 80, ox, oy, { color: 'inc', width: 3 });
    txt(svg, ox + 14, 110, '垂直射向', 'sv-note', null, 'start', COLORS.inc);

    var ans = makeSVG(byId('q4ans'), 460, 360);
    base(ans);
    var gN = el('g', { 'class': 'ans el' }, ans);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 126, 'class': 'normal-line' }, gN);
    ansText(ans, ox + 10, 136, 'N', COLORS.blu, 'start', 'sv-label');
    beam(ans, ox, 80, ox, oy, { color: 'inc', width: 2.5 });
    /* 反射光与入射光、法线三线重合，右移 8px 显示 */
    ansLine(ans, ox + 9, oy, ox + 9, 80, { color: 'ref', width: 3 });
    ansText(ans, ox - 18, 200, '∠i = 0°', COLORS.inc, 'end');
    ansText(ans, ox + 28, 200, '∠r = 0°', COLORS.ref, 'start');
    ansText(ans, ox + 9, 66, '沿原路返回', COLORS.ref, 'middle', 'sv-label');
    txt(ans, ox, 330, '（图中将反射光右移少许，实际与入射光线重合）', 'sv-note', null, 'middle');
  })();

  /* 答案显隐 */
  Array.prototype.forEach.call(document.querySelectorAll('.btn-ans'), function (btn) {
    btn.addEventListener('click', function () {
      var q = btn.dataset.q;
      var card = btn.closest('.q-card');
      var on = !card.classList.contains('answered');
      card.classList.toggle('answered', on);
      btn.textContent = on ? '隐藏答案' : '显示答案';
      var tip = byId(q + 'tip');
      if (on) {
        var tips = {
          q1: '答案：先过入射点作法线（虚线）；入射角 = 90° − 30° = 60°；反射角等于入射角 = 60°，据此画出反射光线。',
          q2: '答案：先作法线（虚线）；反射角 = 90° − 45° = 45°；入射角 = 反射角 = 45°，在法线另一侧画出入射光线。',
          q3: '答案：法线是 ∠AOB 的角平分线（虚线）；过入射点 O 作法线的垂线，即平面镜的位置；此时 ∠i = ∠r = 45°。',
          q4: '答案：垂直入射时，反射光线沿原路返回，与入射光线、法线重合；∠i = ∠r = 0°。'
        };
        tip.textContent = tips[q];
        tip.style.color = '#8af0bd';
      } else {
        var hints = {
          q1: '提示：先画法线，入射角 = 90° − 30° = ?',
          q2: '提示：先画法线，反射角是多少？入射角呢？',
          q3: '提示：法线是 ∠AOB 的角平分线，镜面垂直于法线。',
          q4: '提示：反射光线沿哪个方向？入射角是多少度？'
        };
        tip.textContent = hints[q];
        tip.style.color = '';
      }
    });
  });
})();

})();
