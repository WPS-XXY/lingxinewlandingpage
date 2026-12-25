'use strict';

/* ================= DOM ================= */
const gSlices = document.getElementById('gSlices');
const gGuides = document.getElementById('gGuides');
const gAnnot  = document.getElementById('gAnnot');
const panelStep  = document.getElementById('panelStep');
const panelTitle = document.getElementById('panelTitle');
const panelText  = document.getElementById('panelText');
const panelHint  = document.getElementById('panelHint');
const formulaBox = document.getElementById('formulaBox');
const stepReadout= document.getElementById('stepReadout');
const btnPrev   = document.getElementById('btnPrev');
const btnNext   = document.getElementById('btnNext');
const btnReplay = document.getElementById('btnReplay');
const dotBtns   = Array.from(document.querySelectorAll('#dots .dot button'));

/* ================= 几何常量 ================= */
const SVGNS = 'http://www.w3.org/2000/svg';
const CX = 340, CY = 320, R = 185;   // 圆心与半径（画布坐标）
const CENTER_X = 470;                // 拼合态长方形中心 x
const MOVE_MS = 780;                 // 单片扇形移动时长
const COLLAPSE_MS = 620;             // 收拢回圆时长
const GUIDE_MS = 520;                // 分割虚线停留
const PAUSE_MS = 300;                // 分开与拼合之间的停顿
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 步骤文案（术语依据人教版六上：平均分、沿半径剪开、交错拼、近似的长方形、圆周长的一半） */
const STEPS = [
  { tag:'步骤 ①', title:'圆与半径',
    text:'这是一个圆，圆心是 O，半径是 r。圆是由曲线围成的图形。我们学平行四边形的面积时，是把它剪拼成长方形来推导的——那圆的面积，能不能也转化成学过的图形呢？' },
  { tag:'步骤 ②', title:'平均分成 8 份',
    text:'把圆平均分成 8 份，沿着半径剪开。你看，小扇形一片一片分开了！再把它们一上一下交错着拼起来——拼成了一个近似的平行四边形，不过上下两条边还是波浪形的。' },
  { tag:'步骤 ③', title:'平均分成 16 份',
    text:'还是这个圆，这次平均分成 16 份。每一份都变小了，再交错着拼起来——波浪边变平了许多，拼成的图形更接近长方形了。' },
  { tag:'步骤 ④', title:'平均分成 32 份',
    text:'平均分成 32 份，拼成的图形几乎就是一个长方形了！想一想：如果平均分成 64 份、100 份……分得越细，每一份就越小，拼成的图形就越接近长方形。' },
  { tag:'步骤 ⑤', title:'长、宽与面积公式',
    text:'把圆剪开再拼，形状变了，面积没有变。观察拼成的长方形：宽 ≈ 圆的半径 r，长 ≈ 圆周长的一半，也就是 C÷2 = πr。所以长方形面积 = 长 × 宽 = πr × r = πr²。' },
];
const PARTS = [0, 8, 16, 32, 32];    // 每步对应的份数（步骤⑤沿用32份做标注）

let current = -1;
let playing = false;
const timers = new Set();

function wait(ms){
  if (REDUCED) ms = 0;
  return new Promise(res => {
    if (!ms) { res(); return; }
    const t = setTimeout(() => { timers.delete(t); res(); }, ms);
    timers.add(t);
  });
}
function clearTimers(){ timers.forEach(clearTimeout); timers.clear(); }

/* ================= 几何计算 ================= */
function pt(a){ return [CX + R*Math.cos(a), CY + R*Math.sin(a)]; }
function phiOf(n, i){ return -Math.PI/2 + i*2*Math.PI/n + Math.PI/n; } // 扇形对称轴角

function slicePath(n, i){
  const a0 = -Math.PI/2 + i*2*Math.PI/n, a1 = a0 + 2*Math.PI/n;
  const p0 = pt(a0), p1 = pt(a1);
  return `M ${CX} ${CY} L ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A ${R} ${R} 0 0 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} Z`;
}

/* 拼合布局：交错排列，长 ≈ πR，宽 = R（保留真实锯齿边） */
function layout(n){
  const step = R * Math.sin(Math.PI/n);       // 相邻（交错）顶点的水平间距
  const totalW = (n + 1) * step;
  const left = CENTER_X - totalW/2;
  const top = CY - R/2;
  return { step, totalW, left, right: left + totalW, top, bottom: top + R };
}

function finalTransform(n, i){
  const L = layout(n);
  const down = i % 2 === 0;                    // 偶数片尖朝下（弧朝上），奇数片尖朝上
  const phiT = down ? -Math.PI/2 : Math.PI/2;  // 目标对称轴方向
  const xt = L.left + L.step * (i + 1);
  const yt = down ? L.bottom : L.top + R * (1 - Math.cos(Math.PI/n));
  const tx = xt - CX, ty = yt - CY;
  const deg = (phiT - phiOf(n, i)) * 180 / Math.PI;
  return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${deg.toFixed(2)}deg)`;
}

function explodeTransform(n, i){
  const phi = phiOf(n, i), d = 30;
  return `translate(${(d*Math.cos(phi)).toFixed(2)}px, ${(d*Math.sin(phi)).toFixed(2)}px)`;
}

/* ================= SVG 构建 ================= */
function el(name, attrs){
  const e = document.createElementNS(SVGNS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function clearGroup(g){ while (g.firstChild) g.removeChild(g.firstChild); }

function buildCircle(){
  clearGroup(gSlices);
  gSlices.appendChild(el('circle', { cx:CX, cy:CY, r:R, class:'disc' }));
}

function buildSlices(n){
  clearGroup(gSlices);
  for (let i = 0; i < n; i++){
    const p = el('path', { d: slicePath(n, i), class: 'slice ' + (i % 2 ? 'slice-b' : 'slice-a') });
    p.style.transformOrigin = `${CX}px ${CY}px`;
    p.style.transformBox = 'view-box';
    gSlices.appendChild(p);
  }
}

function buildAssembled(n){
  buildSlices(n);
  [...gSlices.children].forEach((p, i) => {
    p.style.transition = 'none';
    p.style.transform = finalTransform(n, i);
  });
}

function showGuides(n){
  clearGroup(gGuides);
  for (let i = 0; i < n; i++){
    const a = -Math.PI/2 + i*2*Math.PI/n;
    const [x2, y2] = pt(a);
    gGuides.appendChild(el('line', { x1:CX, y1:CY, x2:x2.toFixed(1), y2:y2.toFixed(1) }));
  }
  gGuides.appendChild(el('circle', { cx:CX, cy:CY, r:3.2 }));
  gGuides.classList.add('show');
}
function hideGuides(){ gGuides.classList.remove('show'); }

/* ================= 阶段动画 ================= */
async function collapseToCircle(){
  const paths = [...gSlices.children];
  paths.forEach(p => {
    p.style.transition = `transform ${REDUCED?0:COLLAPSE_MS}ms cubic-bezier(.4,0,.2,1)`;
    p.style.transform = '';
  });
  await wait(COLLAPSE_MS + 60);
}

async function explodeSlices(n){
  const paths = [...gSlices.children];
  const stag = REDUCED ? 0 : Math.max(18, 700/n);
  const dur  = REDUCED ? 0 : MOVE_MS;
  paths.forEach((p, i) => {
    p.style.transition = `transform ${dur}ms cubic-bezier(.3,.7,.3,1) ${i*stag}ms`;
    p.style.transform = explodeTransform(n, i);
  });
  await wait(dur + n*stag + 80);
}

async function assembleSlices(n){
  const paths = [...gSlices.children];
  const stag = REDUCED ? 0 : Math.max(18, 700/n);
  const dur  = REDUCED ? 0 : MOVE_MS + 80;
  paths.forEach((p, i) => {
    p.style.transition = `transform ${dur}ms cubic-bezier(.22,.8,.3,1) ${i*stag}ms`;
    p.style.transform = finalTransform(n, i);
  });
  await wait(dur + n*stag + 80);
}

/* 步骤①：圆弹出 + 半径画出 */
async function playIntro(){
  const disc = gSlices.firstChild;
  const a = -0.6;
  const x2 = CX + R*Math.cos(a), y2 = CY + R*Math.sin(a);
  const g = el('g', {});
  const line = el('line', { x1:CX, y1:CY, x2:x2.toFixed(1), y2:y2.toFixed(1), class:'intro-radius' });
  const dot  = el('circle', { cx:CX, cy:CY, r:3.5, class:'intro-dot' });
  const tO = el('text', { x:CX-32, y:CY+28, class:'intro-label' }); tO.textContent = 'O';
  const tR = el('text', { x:((CX+x2)/2+10).toFixed(1), y:((CY+y2)/2-8).toFixed(1), class:'intro-label' }); tR.textContent = 'r';
  g.append(line, dot, tO, tR);
  gSlices.appendChild(g);
  if (REDUCED) return;

  disc.style.transformOrigin = `${CX}px ${CY}px`;
  disc.style.transformBox = 'view-box';
  disc.style.transition = 'transform .7s cubic-bezier(.34,1.3,.5,1), opacity .5s ease';
  disc.style.transform = 'scale(.5)';
  disc.style.opacity = '0';
  [line, dot, tO, tR].forEach(e => { e.style.opacity = '0'; });
  g.getBoundingClientRect();
  requestAnimationFrame(() => { disc.style.transform = 'scale(1)'; disc.style.opacity = '1'; });
  await wait(760);

  const len = Math.hypot(x2-CX, y2-CY).toFixed(1);
  line.style.strokeDasharray = len;
  line.style.strokeDashoffset = len;
  line.getBoundingClientRect();
  line.style.transition = 'stroke-dashoffset .55s ease';
  line.style.strokeDashoffset = '0';
  [dot, tO, tR].forEach((e, k) => {
    e.style.transition = 'opacity .4s ease';
    e.style.transitionDelay = (0.25 + k*0.12) + 's';
    requestAnimationFrame(() => { e.style.opacity = '1'; });
  });
  await wait(1100);
}

/* 步骤⑤：长方形描边 + 长、宽测量标注 */
function buildAnnotation(n){
  clearGroup(gAnnot);
  const L = layout(n);

  const per = 2 * (L.totalW + R);
  const rect = el('rect', {
    x:L.left.toFixed(1), y:L.top.toFixed(1),
    width:L.totalW.toFixed(1), height:R, class:'annot-rect'
  });
  rect.style.strokeDasharray = per.toFixed(1);
  rect.style.strokeDashoffset = per.toFixed(1);

  const yA = L.top - 30;
  const arrowL = el('line', {
    x1:L.left.toFixed(1), y1:yA, x2:L.right.toFixed(1), y2:yA,
    class:'annot-arrow', 'marker-start':'url(#mArrow)', 'marker-end':'url(#mArrow)'
  });
  const textL = el('text', { x:((L.left+L.right)/2).toFixed(1), y:(yA-16).toFixed(1), class:'annot-text', 'text-anchor':'middle' });
  const ts1 = el('tspan', {}); ts1.textContent = '长 = 圆周长的一半  ';
  const ts2 = el('tspan', { 'font-style':'italic' }); ts2.textContent = 'C÷2 = πr';
  textL.append(ts1, ts2);

  const xW = L.right + 40;
  const arrowW = el('line', {
    x1:xW.toFixed(1), y1:L.top.toFixed(1), x2:xW.toFixed(1), y2:L.bottom.toFixed(1),
    class:'annot-arrow', 'marker-start':'url(#mArrow)', 'marker-end':'url(#mArrow)'
  });
  const textW = el('text', { x:(xW+14).toFixed(1), y:(L.top + R/2 - 6).toFixed(1), class:'annot-text' });
  const tw1 = el('tspan', { x:(xW+14).toFixed(1) }); tw1.textContent = '宽 =';
  const tw2 = el('tspan', { x:(xW+14).toFixed(1), dy:32, 'font-style':'italic' }); tw2.textContent = 'r';
  textW.append(tw1, tw2);

  gAnnot.append(rect, arrowL, textL, arrowW, textW);
}

async function showAnnotation(n){
  buildAnnotation(n);
  const [rect, arrowL, textL, arrowW, textW] = gAnnot.children;
  if (REDUCED){
    rect.style.strokeDashoffset = '0';
    [arrowL, textL, arrowW, textW].forEach(e => e.classList.add('on'));
    return;
  }
  rect.getBoundingClientRect();
  rect.style.transition = 'stroke-dashoffset .9s ease';
  requestAnimationFrame(() => { rect.style.strokeDashoffset = '0'; });
  await wait(950);
  arrowL.classList.add('on'); textL.classList.add('on');
  await wait(700);
  arrowW.classList.add('on'); textW.classList.add('on');
  await wait(500);
}

/* ================= 步骤引擎 ================= */
function resetScene(){
  clearTimers();
  clearGroup(gSlices); clearGroup(gGuides); clearGroup(gAnnot);
  formulaBox.classList.add('hidden');
  formulaBox.classList.remove('show');
}

async function runStep(idx){
  resetScene();
  if (idx === 0){ buildCircle(); await playIntro(); return; }

  const n = PARTS[idx];
  if (idx === 1){
    buildCircle();
  } else {
    buildAssembled(PARTS[idx - 1]);   // 前一步的拼合态
    await collapseToCircle();          // 先收拢还原成圆
  }

  showGuides(n);                       // 平均分成 n 份的分割虚线
  await wait(GUIDE_MS);
  buildSlices(n);                      // 沿分割线"剪开"为 n 个扇形
  hideGuides();
  await explodeSlices(n);              // 一片片分开
  await wait(PAUSE_MS);
  await assembleSlices(n);             // 一上一下交错拼合
  if (idx === 4){
    formulaBox.classList.remove('hidden');
    void formulaBox.offsetWidth;
    formulaBox.classList.add('show');
    await showAnnotation(n);
  }
}

/* ================= 界面同步 ================= */
function renderPanel(idx){
  const s = STEPS[idx];
  panelStep.textContent = s.tag;
  panelTitle.textContent = s.title;
  panelText.textContent = s.text;
  stepReadout.textContent = `第 ${idx+1} 步 · 共 ${STEPS.length} 步`;
  [panelStep, panelTitle, panelText].forEach(e => {
    e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap');
  });
}
function renderDots(idx){
  dotBtns.forEach((b, i) => {
    b.parentElement.classList.toggle('active', i === idx);
    b.parentElement.classList.toggle('visited', i < idx);
  });
}
function renderHint(idx){
  panelHint.textContent = idx === STEPS.length - 1
    ? '演示完成 · 点击上方任意步骤可回看，或按 ← / → 键翻页'
    : '提示：点击上方任意步骤可直接回看 · 按 ← / → 键翻页';
}
function setLock(b){
  [btnPrev, btnNext, btnReplay, ...dotBtns].forEach(x => { x.disabled = b; });
}

async function goTo(idx){
  if (playing || idx === current || idx < 0 || idx >= STEPS.length) return;
  playing = true;
  setLock(true);
  current = idx;
  renderPanel(idx);
  renderDots(idx);
  panelHint.textContent = '演示中，请稍候……';
  try {
    await runStep(idx);
  } finally {
    playing = false;
    setLock(false);
    renderHint(idx);
  }
}

/* ================= 事件 ================= */
btnNext.addEventListener('click', () => goTo(current + 1));
btnPrev.addEventListener('click', () => goTo(current - 1));
btnReplay.addEventListener('click', () => { const c = current; current = -1; goTo(c); });
dotBtns.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') goTo(current + 1);
  else if (e.key === 'ArrowLeft') goTo(current - 1);
});

goTo(0);
