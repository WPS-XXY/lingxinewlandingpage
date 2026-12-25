/* ============================================================
   节日发光粒子树互动祝福贺卡 · 纯前端，无外部依赖
   粒子树为程序实时绘制的 3D 点云（Canvas 2D 投影），非静态图片。
   数据仅存本机 localStorage；分享链接把贺卡内容编码进 URL。
   ============================================================ */
'use strict';

/* ---------- 小工具 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const delay = ms => new Promise(r => setTimeout(r, ms));
const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const fmtDate = ts => { const d = new Date(ts); return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`; };
const fmtShort = ts => { const d = new Date(ts); return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtRel = ts => {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return '刚刚'; if (s < 3600) return `${Math.floor(s / 60)} 分钟前`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小时前`; return `${Math.floor(s / 86400)} 天前`;
};
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const b64urlEncode = obj => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlDecode = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
const svgIcon = (path, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const ICON = {
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.3 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3.4 1-4.5 2.5C10.9 4 9.3 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.2 1.5 4 3 5.5l7 7Z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
};

/* ---------- 主题与文案数据 ---------- */
const THEMES = {
  gold: { label: '暖金', sig: '#F6C667', grad: ['#8A5A16', '#C98F2E', '#F6C667', '#FFE3A3'], tip: '#FFF3D6', light: '#FFE3A3', ornament: '#FFB347', garland: '#FFD98A', star: '#FFF0C4', trunk: '#6B4A2A', ground: '#F6C667', glow: '#F6C667' },
  pink: { label: '粉白', sig: '#F2A9C4', grad: ['#8E4A63', '#C76E92', '#F2A9C4', '#FFD3E2'], tip: '#FFF0F5', light: '#FFD3E2', ornament: '#FF8FB8', garland: '#FFC2D8', star: '#FFF5FA', trunk: '#6E4455', ground: '#F2A9C4', glow: '#F2A9C4' },
  cyan: { label: '极光青', sig: '#74E0D2', grad: ['#14555A', '#2E9C96', '#74E0D2', '#B9F4EB'], tip: '#EAFBF8', light: '#B9F4EB', ornament: '#4CC9F0', garland: '#9BE8DE', star: '#F0FFFC', trunk: '#2A5A5E', ground: '#74E0D2', glow: '#74E0D2' },
  classic: { label: '经典绿金', sig: '#5FC97E', grad: ['#0E3B1E', '#1E6B34', '#3FA45B', '#F6C667'], tip: '#FFF3D6', light: '#FFD98A', ornament: '#E23B3B', garland: '#F6C667', star: '#FFF0C4', trunk: '#5A3A22', ground: '#3FA45B', glow: '#4CAF6E' },
  rose: { label: '玫瑰金', sig: '#F2A9A0', grad: ['#7E3B4E', '#C76E7E', '#F2A9A0', '#FFD9C2'], tip: '#FFF0EA', light: '#FFD9C2', ornament: '#F2A9C4', garland: '#FFC2B0', star: '#FFF0EA', trunk: '#6E4444', ground: '#F2A9A0', glow: '#F2A9A0' },
  ice: { label: '星辉蓝白', sig: '#8FB8F6', grad: ['#1E3A6E', '#3A6BC7', '#7FB0F2', '#EAF4FF'], tip: '#FFFFFF', light: '#EAF4FF', ornament: '#9BD0FF', garland: '#BBD9FF', star: '#FFFFFF', trunk: '#3A4A6E', ground: '#7FB0F2', glow: '#7FB0F2' },
  violet: { label: '紫罗兰星云', sig: '#B99BF6', grad: ['#3A1E6E', '#6E3AC7', '#A97FF2', '#E2CCFF'], tip: '#F5EEFF', light: '#E2CCFF', ornament: '#C77FF2', garland: '#B99BFF', star: '#F5EEFF', trunk: '#4A3A6E', ground: '#A97FF2', glow: '#A97FF2' },
  rainbow: { label: '彩虹糖', sig: '#F2A93B', grad: ['#E23B3B', '#F2A93B', '#F6E05E', '#5FC97E', '#4CC9F0', '#A97FF2'], tip: '#FFFFFF', light: '#FFFFFF', ornament: '#F2A9C4', garland: '#FFD98A', star: '#FFFFFF', trunk: '#6E5A4A', ground: '#F6C667', glow: '#F2A93B' },
};
const THEME_ORDER = ['gold', 'pink', 'cyan', 'classic', 'rose', 'ice', 'violet', 'rainbow'];
const PRESETS = [
  '愿这个冬天的每一盏灯，都为你留一束暖光。',
  '今年的最后一场雪，想和你走回家。绕远一点，去买两只热红薯。',
  '谢谢你接住我每一次临时起意。明年的第一趟列车，也给你留了靠窗的位置。',
  '这一年最开心的是，每次说“下次见”，我们真的又见了。',
  '把今年的疲惫折成星星挂上树梢，明年只摘甜的。',
  '雪落无声，祝福有光，愿你所盼皆如愿。',
  '新的一年，愿你有热汤、有暖被、有说不完的好消息。',
  '愿所有等待都有回音，所有出发都有归途。',
  '愿你被世界温柔以待，也有余力温柔别人。',
];
const STAR_PHRASES = [
  '星光落在你肩上，好运也是。', '今夜的风，替我抱了抱你。', '这颗星星替你存了一个愿望。',
  '愿你抬头时，总有光回应。', '把烦恼呼出去，把星光吸进来。', '冬天从这里夺走的，春天会还给你。',
  '你点亮的那颗星，正在替你发光。', '慢一点也没关系，光会等你。',
];
const DEMO_SEED = [
  { to: '阿岚', msg: PRESETS[0], theme: 'gold', ago: 3 * 864e5 + 5 * 36e5, fav: true },
  { to: '小满', msg: PRESETS[1], theme: 'pink', ago: 3 * 864e5 + 2 * 36e5 },
  { to: '陈默', msg: PRESETS[2], theme: 'cyan', ago: 2 * 864e5 + 7 * 36e5 },
  { to: '周雨彤', msg: PRESETS[3], theme: 'gold', ago: 2 * 864e5 + 36e5 },
  { to: '老周', msg: PRESETS[4], theme: 'gold', ago: 864e5 + 4 * 36e5 },
  { to: '林一', msg: PRESETS[5], theme: 'pink', ago: 864e5 + 36e5 },
  { to: '苏苏', msg: '祝你眉目舒展，顺问冬安。', theme: 'cyan', ago: 8 * 36e5 },
  { to: '阿哲', msg: '愿新年的第一缕光，先照进你最在意的那件事。', theme: 'gold', ago: 2 * 36e5 },
];

/* ---------- 本机存储 ---------- */
const STORE_KEY = 'ptc.v1';
const MAX_RECORDS = 60;
let store = null;
function seedStore() {
  const now = Date.now();
  return {
    records: DEMO_SEED.map((d, i) => ({ id: 'demo-' + (i + 1), to: d.to, msg: d.msg, theme: d.theme, ts: now - d.ago, fav: !!d.fav, demo: true, yaw: 0.6 + i * 0.7, thumb: null })),
    draft: { to: '', msg: '' },
    settings: { theme: 'gold', motion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'static' : 'auto', snow: true },
  };
}
function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && Array.isArray(s.records) && s.settings) return s; }
  } catch (e) { /* 损坏则重建 */ }
  const s = seedStore(); persist(s); return s;
}
function persist(s = store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); return true; }
  catch (e) { toast('存储空间不足，本次改动可能无法保存', { type: 'err' }); return false; }
}
function makeThumb(cardCanvas) {
  const t = document.createElement('canvas'); t.width = 108; t.height = 144;
  t.getContext('2d').drawImage(cardCanvas, 0, 0, 108, 144);
  try { return t.toDataURL('image/jpeg', 0.7); } catch (e) { return null; }
}

/* ---------- toast ---------- */
const toastBox = $('#toasts');
function toast(msg, { type = 'info', action = null, duration } = {}) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = type === 'ok' ? '✓' : type === 'err' ? '✕' : '✦';
  el.innerHTML = `<span class="t-icon" aria-hidden="true">${icon}</span><span></span>`;
  el.lastElementChild.textContent = msg;
  if (action) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label;
    b.addEventListener('click', () => { el.remove(); action.fn(); });
    el.appendChild(b);
  }
  toastBox.appendChild(el);
  while (toastBox.children.length > 3) toastBox.firstChild.remove();
  setTimeout(() => el.remove(), duration || (type === 'err' ? 5200 : 3200));
}

/* ============================================================
   粒子树引擎
   ============================================================ */
const canvas = $('#scene');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1;
const scene = { yaw: 0.6, time: 0, motion: true, snow: true, theme: 'gold', sparks: [], ripples: [], inertia: 0, yawAnim: null, morph: 0, morphTarget: 0, rockets: [], fwSparks: [], grow: 0, sweep: null };
const drag = { active: false, moved: false, x: 0, y: 0, lastX: 0, lastT: 0, vel: 0 };
let lightHits = [];

/* 几何：固定种子，贺卡快照与场景一致 */
const particles = [];
(function buildGeometry() {
  const rnd = mulberry32(20261222);
  const H = 3.2, R = 1.3;
  const push = (x, y, z, kind, size, a, tw, ph, spark) => particles.push({ x, y, z, kind, size, a, tw: tw || 0, ph: ph || 0, spark: !!spark, gy: y / H });
  // 枝桠分层波（参考爆款：层层枝桠 + 底部更密）
  const branchR = (h, base) => base * Math.pow(1 - h, 1.08) * (1 + 0.55 * Math.max(0, Math.sin((h * 5.8 + 0.15) * 6.283)));
  // 70% 螺旋灯带针叶
  const SN = 2100;
  for (let i = 0; i < SN; i++) {
    const u = rnd(), h = Math.pow(u, 1.6);
    const y = H * h + (rnd() - .5) * .06;
    const ang = u * 9 * 6.283 + (rnd() - .5) * .4;
    const r = branchR(h, R) * (0.86 + rnd() * .24);
    const kind = rnd() < .1 ? 'tip' : 'needle';
    push(Math.cos(ang) * r, y, Math.sin(ang) * r, kind, 2.6 + rnd() * 2.2, .45 + rnd() * .4, 1 + rnd() * 2, rnd() * 6.28);
  }
  // 30% 蓬松填充
  for (let i = 0; i < 900; i++) {
    const h = Math.pow(rnd(), 1.9);
    const y = H * h + (rnd() - .5) * .08;
    const rr = branchR(h, R * 1.18) * Math.sqrt(rnd());
    const ang = rnd() * 6.283;
    push(Math.cos(ang) * rr, y, Math.sin(ang) * rr, 'needle', 2.2 + rnd() * 1.8, .35 + rnd() * .3, .8 + rnd(), rnd() * 6.28);
  }
  // 星光（可点击，部分带十字星芒）
  for (let i = 0; i < 64; i++) {
    const h = .08 + rnd() * .86, y = h * H;
    const r = branchR(h, R) * 1.04;
    const ang = rnd() * 6.283;
    push(Math.cos(ang) * r, y, Math.sin(ang) * r, 'light', 6.5 + rnd() * 3.5, .9, 2.2 + rnd() * 2.4, rnd() * 6.28, i % 5 === 0);
  }
  // 彩球
  for (let i = 0; i < 34; i++) {
    const h = .1 + rnd() * .8, y = h * H;
    const r = branchR(h, R) * .97;
    const ang = rnd() * 6.283;
    push(Math.cos(ang) * r, y, Math.sin(ang) * r, i % 2 ? 'ornament' : 'light', 5 + rnd() * 2.2, .85, .8, rnd() * 6.28);
  }
  // 灯带螺旋
  for (let i = 0; i < 150; i++) {
    const t = i / 150, y = t * H * .96 + .05;
    const r = branchR(t, R) * 1.06;
    const ang = t * 5 * Math.PI;
    push(Math.cos(ang) * r, y, Math.sin(ang) * r, 'garland', 2.4 + rnd() * 1.3, .8, 1.4, rnd() * 6.28);
  }
  // 树干
  for (let i = 0; i < 46; i++) {
    const ang = rnd() * 6.283, r = .12 + rnd() * .1;
    push(Math.cos(ang) * r, -.42 + rnd() * .45, Math.sin(ang) * r, 'trunk', 3.2 + rnd() * 1.8, .55, 0, 0);
  }
  // 地面法阵：多圈同心光环（高斯散布，参考仓库 4000 点密度）
  const rings = [1.5, 1.9, 2.3, 2.7, 3.1, 3.5];
  for (let i = 0; i < 680; i++) {
    const ring = rings[Math.floor(rnd() * rings.length)];
    const r = ring + (rnd() + rnd() + rnd() - 1.5) * .12;
    const ang = rnd() * 6.283;
    push(Math.cos(ang) * r, -.44 + rnd() * .03, Math.sin(ang) * r, 'ground', 1.6 + rnd() * 1.5, .28 + rnd() * .2, .6, rnd() * 6.28);
  }
  // 空中 3D 星点（随场景旋转，参考仓库 1200 点）
  for (let i = 0; i < 220; i++) {
    const ang = rnd() * 6.283, r = 2.2 + rnd() * 4.2;
    push(Math.cos(ang) * r, .6 + rnd() * 3.6, Math.sin(ang) * r, 'ambient', 1.4 + rnd() * 1.2, .3 + rnd() * .35, .4 + rnd() * .8, rnd() * 6.28);
  }
})();
/* 树顶 3D 爱心：隐式方程 (x²+y²-1)³ - x²y³ ≤ 0 拒绝采样（参考仓库） */
{
  const rnd = mulberry32(888);
  const hp = (x, y, z, kind, size, a, tw, ph) => particles.push({ x, y, z, kind, size, a, tw: tw || 0, ph: ph || 0, spark: false, gy: y / 3.2 });
  let n = 0, guard = 0;
  while (n < 420 && guard++ < 8000) {
    const x = -1.3 + rnd() * 2.6, y = -1.4 + rnd() * 2.8;
    if (Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y > 0) continue;
    const f = Math.max(.35, 1.15 - .5 * Math.hypot(x, y));
    hp(x * .5, 3.3 + (y + 1) * .28, (rnd() - .5) * .3, 'heart', 2 + rnd() * 1.5, clamp(.4 + .6 * f, 0, 1), 1.2 + rnd() * 1.6, rnd() * 6.28);
    n++;
  }
}
/* 散开态：每颗粒子的星海目标位（球壳分布，固定种子） */
{
  const rnd = mulberry32(4242);
  for (const p of particles) {
    const a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1), r = 2.3 + rnd() * 1.15;
    p.sx = Math.sin(b) * Math.cos(a) * r;
    p.sy = 1.5 + Math.cos(b) * r * 0.85;
    p.sz = Math.sin(b) * Math.sin(a) * r;
  }
}

/* 背景星与雪花（屏幕空间） */
const bgStars = [];
{ const rnd = mulberry32(77); for (let i = 0; i < 130; i++) bgStars.push({ x: rnd(), y: rnd() * .9, r: .5 + rnd() * 1.3, ph: rnd() * 6.28, tw: .4 + rnd() * 1.4, a: .2 + rnd() * .5 }); }
const flakes = [];
{ const rnd = mulberry32(99); for (let i = 0; i < 110; i++) flakes.push({ x: rnd(), y: rnd(), r: .8 + rnd() * 1.8, vy: .02 + rnd() * .05, drift: .008 + rnd() * .02, ph: rnd() * 6.28 }); }
/* 前景柔焦大雪花（参考树 5 层 bokeh） */
const bigFlakes = [];
{ const rnd = mulberry32(31); for (let i = 0; i < 10; i++) bigFlakes.push({ x: rnd(), y: rnd(), r: 9 + rnd() * 8, vy: .028 + rnd() * .03, drift: .015 + rnd() * .02, ph: rnd() * 6.28 }); }
/* 主题色飘落星尘（撒下来的金粉） */
const dust = [];
{ const rnd = mulberry32(57); for (let i = 0; i < 46; i++) dust.push({ x: rnd(), y: rnd(), r: 1 + rnd() * 2.2, vy: .03 + rnd() * .05, sway: .02 + rnd() * .03, ph: rnd() * 6.28, tw: 1 + rnd() * 2 }); }
const SNOW_LAYERS = [[1.3, 1 / 20], [1.0, 1 / 12], [0.75, 1 / 6], [0.55, 1 / 3], [0.45, 1]];

/* 发光贴图 */
let sprites = {};
function makeSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(.22, color);
  grad.addColorStop(.55, color + '55');
  grad.addColorStop(1, color + '00');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return c;
}
/* 渐变贴图系统：针叶按高度采样纵向渐变；过渡用预计算贴图步进，零每帧建图 */
function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgbHex(a) { return '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function lerpHex(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * t)); }
function gradSample(grad, t) { const n = grad.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return lerpHex(grad[i], grad[i + 1], x - i); }
const NEEDLE_N = 12;
const ACCENT_ROLES = ['tip', 'light', 'ornament', 'garland', 'star', 'trunk', 'ground'];
function palFromTheme(th) {
  const needleCols = []; for (let i = 0; i < NEEDLE_N; i++) needleCols.push(gradSample(th.grad, i / (NEEDLE_N - 1)));
  const p = { needleCols, glow: th.glow, light: th.light, star: th.star, label: th.label, sig: th.sig };
  for (const k of ACCENT_ROLES) p[k] = th[k] || th.glow;
  return p;
}
function lerpPal(a, b, t) {
  const out = { needleCols: a.needleCols.map((c, i) => lerpHex(c, b.needleCols[i], t)), glow: lerpHex(a.glow, b.glow, t), light: lerpHex(a.light, b.light, t), star: lerpHex(a.star, b.star, t), label: b.label, sig: b.sig };
  for (const k of ACCENT_ROLES) out[k] = lerpHex(a[k], b[k], t);
  return out;
}
const AMBIENT_SPRITE = makeSprite('#C7D8FF');
const HEART_SPRITE = makeSprite('#FF9EC4');
function makeSpriteSet(pal) {
  const set = { needle: pal.needleCols.map(c => makeSprite(c)) };
  for (const k of ACCENT_ROLES) set[k] = makeSprite(pal[k]);
  set.heart = HEART_SPRITE; set.ambient = AMBIENT_SPRITE;
  return set;
}
let livePal = palFromTheme(THEMES.gold);
sprites = makeSpriteSet(livePal);
let colorSteps = null, colorPals = null, colorT = 1, colorStart = 0;
function buildSprites(themeKey) { livePal = palFromTheme(THEMES[themeKey]); sprites = makeSpriteSet(livePal); }

/* 投影 */
function makeCam(w, h, centerY, scale) {
  return { cx: w / 2, cy: h * centerY, unit: Math.min(w, h) * scale, f: 4.2, dist: 4.8, targetY: 1.5, pitch: -0.10 };
}
function projectPt(p, yaw, cam, out) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x = p.x * cy + p.z * sy;
  let z = -p.x * sy + p.z * cy;
  let y = p.y - cam.targetY;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const y2 = y * cp - z * sp;
  z = y * sp + z * cp + cam.dist;
  const s = cam.f / (cam.f + z);
  out.x = cam.cx + x * s * cam.unit; out.y = cam.cy - y2 * s * cam.unit; out.s = s; out.z = z;
  return out;
}

/* 渲染一帧（主画布与贺卡共用） */
const _proj = particles.map(() => ({ x: 0, y: 0, s: 0, z: 0 }));
const _eff = particles.map(() => ({ x: 0, y: 0, z: 0 }));
const _ga = new Float32Array(particles.length);
const _order = particles.map((_, i) => i);
const hexA = a => clamp(Math.round(a * 255), 0, 255).toString(16).padStart(2, '0');
function crossSpikes(g, x, y, len, color, a) {
  g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = 1;
  g.beginPath(); g.moveTo(x - len, y); g.lineTo(x + len, y); g.moveTo(x, y - len); g.lineTo(x, y + len); g.stroke();
}
const _star = { x: 0, y: 0, s: 0, z: 0 };
function renderScene(g, w, h, o) {
  const pal = o.pal || livePal;
  const cam = makeCam(w, h, o.centerY ?? .54, o.scale ?? .44);
  const m = easeMorph(o.morph ?? 0);
  const t = o.time;
  const grow = o.grow ?? 1;
  // 极夜底
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = '#05070D'; g.fillRect(0, 0, w, h);
  // 星云（主题色 + 冷色双团，缓慢漂移）
  g.globalCompositeOperation = 'lighter';
  const neb = [
    { x: w * (0.28 + 0.04 * Math.sin(t * 0.05)), y: h * 0.2, r: Math.max(w, h) * 0.5, c: pal.glow, a: 0.06 },
    { x: w * (0.76 + 0.03 * Math.cos(t * 0.04)), y: h * 0.34, r: Math.max(w, h) * 0.46, c: '#33507E', a: 0.06 },
  ];
  for (const n of neb) {
    const rg = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    rg.addColorStop(0, n.c + hexA(n.a)); rg.addColorStop(1, n.c + '00');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  }
  g.globalCompositeOperation = 'source-over';
  const horizon = g.createRadialGradient(w / 2, h * .96, 0, w / 2, h * .96, Math.max(w, h) * .75);
  horizon.addColorStop(0, pal.glow + '22'); horizon.addColorStop(1, '#05070D00');
  g.fillStyle = horizon; g.fillRect(0, 0, w, h);
  // 极光天幕（双色柔波）
  const aurora = o.theme === 'cyan' ? 0.15 : 0.09;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let b = 0; b < 3; b++) {
    g.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const y = h * (0.10 + b * 0.085) + Math.sin(x * 0.006 + t * 0.25 + b * 2) * h * 0.055 + Math.sin(x * 0.018 + t * 0.4 + b) * h * 0.022;
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.strokeStyle = b % 2 ? pal.light : pal.glow;
    g.globalAlpha = aurora * (0.55 + 0.45 * Math.sin(t * 0.45 + b * 1.3));
    g.lineWidth = h * 0.06; g.stroke();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // 视差星层（随旋转轻微位移）
  for (const s of bgStars) {
    const a = s.a * (o.motion ? .6 + .4 * Math.sin(t * s.tw + s.ph) : .8);
    const px = (((s.x + o.yaw * 0.012 * (0.4 + s.r * 0.3)) % 1) + 1) % 1;
    g.globalAlpha = a; g.fillStyle = '#DCE6F5';
    g.beginPath(); g.arc(px * w, s.y * h, s.r, 0, 6.283); g.fill();
  }
  g.globalAlpha = 1;
  // 地面法阵光晕 + 倒影（散开时淡出）
  const base = projectPt({ x: 0, y: -.44, z: 0 }, o.yaw, cam, _star);
  const gg = g.createRadialGradient(base.x, base.y, 0, base.x, base.y, cam.unit * 1.9);
  gg.addColorStop(0, pal.glow + '30'); gg.addColorStop(1, '#05070D00');
  g.fillStyle = gg; g.globalAlpha = 1 - m;
  g.save(); g.translate(base.x, base.y); g.scale(1, .3); g.translate(-base.x, -base.y);
  g.fillRect(base.x - cam.unit * 2.2, base.y - cam.unit * 2.2, cam.unit * 4.4, cam.unit * 4.4); g.restore();
  const rf = g.createRadialGradient(base.x, base.y + cam.unit * .5, 0, base.x, base.y + cam.unit * .5, cam.unit * 1.2);
  rf.addColorStop(0, pal.glow + '14'); rf.addColorStop(1, '#05070D00');
  g.fillStyle = rf; g.save(); g.translate(base.x, base.y + cam.unit * .5); g.scale(1, .5); g.translate(-base.x, -(base.y + cam.unit * .5));
  g.fillRect(base.x - cam.unit * 1.5, base.y - cam.unit, cam.unit * 3, cam.unit * 2.5); g.restore();
  g.globalAlpha = 1;
  // 粒子：生长（自下而上）+ 树态↔星海插值 + 呼吸
  const breathe = 1 + 0.018 * Math.sin(t * 0.9);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const gk = clamp((grow * 1.4 - p.gy * 0.4) * 1.15, 0, 1);
    _ga[i] = gk * gk * (3 - 2 * gk);
    const tx = p.x * breathe, ty = p.y - (1 - _ga[i]) * 1.3, tz = p.z * breathe;
    const sy = p.sy + (o.motion ? Math.sin(t * 0.8 + p.ph) * 0.12 : 0);
    _eff[i].x = tx + (p.sx - tx) * m; _eff[i].y = ty + (sy - ty) * m; _eff[i].z = tz + (p.sz - tz) * m;
    projectPt(_eff[i], o.yaw, cam, _proj[i]);
  }
  _order.sort((a, b) => _proj[b].z - _proj[a].z);
  g.globalCompositeOperation = 'lighter';
  const collect = o.collectLights ? [] : null;
  for (const i of _order) {
    const p = particles[i], pr = _proj[i];
    if (pr.s <= .05 || _ga[i] <= 0.01) continue;
    const depth = clamp((pr.s - .32) / .3, 0, 1);
    let a = p.a * (.4 + .6 * depth) * _ga[i];
    if (p.tw) a *= o.motion ? .68 + .32 * Math.sin(t * p.tw + p.ph) : .85;
    if (p.kind === 'garland' && o.motion) a *= 0.55 + 0.45 * Math.sin(t * 3 - p.y * 5 + p.ph);
    a *= 1 + m * 0.25;
    const size = p.size * pr.s * cam.unit * .021 * (1 + m * 0.15);
    g.globalAlpha = clamp(a, 0, 1);
    const spr = p.kind === 'needle' ? sprites.needle[clamp(Math.round(p.gy * (NEEDLE_N - 1)), 0, NEEDLE_N - 1)] : (sprites[p.kind] || sprites.light);
    g.drawImage(spr, pr.x - size / 2, pr.y - size / 2, size, size);
    if (p.spark && m < 0.5) crossSpikes(g, pr.x, pr.y, size * 1.5, pal.star, clamp(a, 0, 1) * .5);
    if (collect && p.kind === 'light') collect.push({ x: pr.x, y: pr.y, p });
  }
  if (collect) lightHits = collect;
  // 树顶 3D 爱心：玫粉柔光脉动（点云在粒子循环中绘制）
  const topGate = clamp(grow * 1.4 - 1.05, 0, 1);
  if (m < 0.98 && topGate > 0.01) {
    const hc = projectPt({ x: 0, y: 3.58, z: 0 }, o.yaw, cam, _star);
    const pulse = o.motion ? 1 + .1 * Math.sin(t * 1.8) : 1;
    const gr = cam.unit * .5 * hc.s * pulse;
    const hg = g.createRadialGradient(hc.x, hc.y, 0, hc.x, hc.y, gr);
    const ha = .3 * (1 - m) * topGate;
    hg.addColorStop(0, 'rgba(255,158,196,' + ha.toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(255,158,196,0)');
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1;
    g.fillStyle = hg; g.fillRect(hc.x - gr, hc.y - gr, gr * 2, gr * 2);
    crossSpikes(g, hc.x, hc.y, cam.unit * .1 * hc.s * pulse, '#FFD3E2', (1 - m) * topGate * .45);
    g.globalCompositeOperation = 'source-over';
  }
  // 3D 火花
  g.globalCompositeOperation = 'lighter';
  for (const sp of o.sparks || []) {
    const pr = projectPt(sp, o.yaw, cam, _star);
    const a = clamp(sp.life / sp.max, 0, 1);
    const size = sp.size * pr.s * cam.unit * .02;
    g.globalAlpha = a; g.drawImage(sprites[sp.kind] || sprites.light, pr.x - size / 2, pr.y - size / 2, size, size);
  }
  for (const r of o.rockets || []) {
    const sz = cam.unit * .05;
    g.globalAlpha = .9; g.drawImage(sprites.tip, r.x - sz / 2, r.y - sz / 2, sz, sz);
  }
  for (const sp of o.fwSparks || []) {
    const a = clamp(sp.life / sp.max, 0, 1);
    const sz = sp.size * cam.unit * 0.02;
    g.globalAlpha = a; g.drawImage(sprites[sp.kind] || sprites.light, sp.x - sz / 2, sp.y - sz / 2, sz, sz);
  }
  // 配色切换光波（自下而上扫过）
  if (o.sweep != null && o.sweep < 1) {
    const sy = h * (0.92 - o.sweep * 0.85);
    const sg = g.createLinearGradient(0, sy - h * 0.08, 0, sy + h * 0.08);
    sg.addColorStop(0, pal.light + '00'); sg.addColorStop(.5, pal.light + hexA(0.16 * Math.sin(Math.PI * o.sweep))); sg.addColorStop(1, pal.light + '00');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = sg; g.fillRect(0, sy - h * 0.08, w, h * 0.16);
  }
  // 落雪：细雪 + 前景柔焦大雪花 + 主题星尘
  if (o.snow) {
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#EAF1FB';
    for (const f of flakes) {
      g.globalAlpha = .28 + .3 * Math.sin(f.ph + (o.motion ? t * .8 : 0)) ** 2;
      g.beginPath(); g.arc(f.x * w, f.y * h, f.r, 0, 6.283); g.fill();
    }
    const k = h / 900;
    g.fillStyle = '#FFFFFF';
    for (const f of bigFlakes) {
      const fx = f.x * w, fy = f.y * h, fr = f.r * k;
      for (const [mul, al] of SNOW_LAYERS) {
        g.globalAlpha = al * 0.9;
        g.beginPath(); g.arc(fx, fy, Math.max(1, fr * mul), 0, 6.283); g.fill();
      }
    }
    g.globalCompositeOperation = 'lighter';
    for (const d of dust) {
      const a = .3 + .4 * Math.sin(t * d.tw + d.ph) ** 2;
      const sz = d.r * cam.unit * 0.02;
      g.globalAlpha = a; g.drawImage(sprites.light, d.x * w - sz / 2, d.y * h - sz / 2, sz, sz);
    }
  }
  // 点击涟漪
  g.globalCompositeOperation = 'source-over';
  for (const r of o.ripples || []) {
    const k = 1 - r.life / r.max;
    g.globalAlpha = (r.life / r.max) * .6; g.strokeStyle = pal.light; g.lineWidth = 1.5;
    g.beginPath(); g.arc(r.x, r.y, 6 + k * 30, 0, 6.283); g.stroke();
  }
  // 电影暗角
  const vg = g.createRadialGradient(w / 2, h * .5, Math.min(w, h) * .35, w / 2, h * .5, Math.max(w, h) * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)');
  g.fillStyle = vg; g.fillRect(0, 0, w, h);
  // HDR 泛光
  const bloom = o.bloom ?? 0.5;
  if (bloom > 0) applyBloom(g, w, h, bloom);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function drawStarPath(g, cx, cy, r, points) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rr = i % 2 ? r * .45 : r;
    const a = -Math.PI / 2 + i * Math.PI / points;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
}

/* ---------- 主循环 ---------- */
let raf = 0, lastT = 0;
function frame(t) {
  raf = 0;
  const dt = clamp((t - lastT) / 1000, 0, .05); lastT = t;
  const live = scene.motion && !document.hidden;
  if (live) {
    scene.time += dt;
    if (scene.yawAnim) {
      const a = scene.yawAnim, k = clamp((t - a.start) / a.dur, 0, 1);
      const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scene.yaw = a.from + (a.to - a.from) * e;
      if (k >= 1) scene.yawAnim = null;
    } else if (!drag.active) {
      scene.yaw += dt * .22 + scene.inertia;
      scene.inertia *= .93; if (Math.abs(scene.inertia) < 1e-4) scene.inertia = 0;
    }
    for (const f of flakes) {
      f.y += f.vy * dt * 3; f.x += Math.sin(scene.time * .7 + f.ph) * f.drift * dt * 3;
      if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      if (f.x > 1.02) f.x = -.02; if (f.x < -.02) f.x = 1.02;
    }
    for (const sp of scene.sparks) { sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.z += sp.vz * dt; sp.vy -= 1.4 * dt; sp.life -= dt; }
    scene.sparks = scene.sparks.filter(s => s.life > 0);
    for (const r of scene.ripples) r.life -= dt;
    scene.ripples = scene.ripples.filter(r => r.life > 0);
    // 聚合↔散开形态过渡（墙钟时间）
    if (scene.morph !== scene.morphTarget) {
      const k = clamp((t - scene.morphStart) / 900, 0, 1);
      scene.morph = scene.morphFrom + (scene.morphTarget - scene.morphFrom) * k;
    }
    // 烟花火箭上升
    for (const r of scene.rockets) {
      r.y += r.vy * dt; r.vy *= 0.985; r.vy += H * 0.15 * dt;
      if (r.y <= r.targetY || r.vy > -H * 0.1) { r.dead = true; spawnFwBurst(r.x, r.y, r.kind); }
    }
    scene.rockets = scene.rockets.filter(r => !r.dead);
    for (const sp of scene.fwSparks) { sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += H * 0.5 * dt; sp.vx *= 0.99; sp.life -= dt; }
    scene.fwSparks = scene.fwSparks.filter(s => s.life > 0);
    if (scene.fwSparks.length > 1400) scene.fwSparks.splice(0, scene.fwSparks.length - 1400);
    // 生长开场（自下而上，墙钟时间，帧率无关）
    if (scene.grow < 1) scene.grow = clamp((t - scene.growStart) / 2200, 0, 1);
    // 配色平滑过渡 + 光波扫过（墙钟时间）
    if (colorT < 1 && colorSteps) {
      colorT = clamp((t - colorStart) / 700, 0, 1);
      const e = colorT < .5 ? 2 * colorT * colorT : 1 - Math.pow(-2 * colorT + 2, 2) / 2;
      const idx = Math.round(e * 7);
      sprites = colorSteps[idx]; livePal = colorPals[idx];
      scene.sweep = colorT;
      if (colorT >= 1) { sprites = colorSteps[7]; livePal = colorPals[7]; colorSteps = null; colorPals = null; scene.sweep = null; }
    }
    // 前景柔焦大雪花与主题星尘
    for (const f of bigFlakes) {
      f.y += f.vy * dt * 3; f.x += Math.sin(scene.time * .5 + f.ph) * f.drift * dt * 3;
      if (f.y > 1.05) { f.y = -.05; f.x = Math.random(); }
      if (f.x > 1.05) f.x = -.05; if (f.x < -.05) f.x = 1.05;
    }
    for (const d of dust) {
      d.y += d.vy * dt * 3; d.x += Math.sin(scene.time * .8 + d.ph) * d.sway * dt * 3;
      if (d.y > 1.03) { d.y = -.03; d.x = Math.random(); }
      if (d.x > 1.03) d.x = -.03; if (d.x < -.03) d.x = 1.03;
    }
  }
  renderScene(ctx, W, H, { scale:.31,centerY:.47, yaw: scene.yaw, theme: scene.theme, pal: livePal, time: scene.time, motion: scene.motion, snow: scene.snow, sparks: scene.sparks, ripples: scene.ripples, morph: scene.morph, grow: scene.grow, sweep: scene.sweep, rockets: scene.rockets, fwSparks: scene.fwSparks, collectLights: true });
  if (live) raf = requestAnimationFrame(frame);
}
function requestRender() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
function resize() {
  const r = canvas.getBoundingClientRect();
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  requestRender();
}
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  else requestRender();
});

/* ---------- 画布交互 ---------- */
function rotateBy(delta) {
  if (scene.motion) scene.yawAnim = { from: scene.yaw, to: scene.yaw + delta, start: performance.now(), dur: 420 };
  else { scene.yaw += delta; requestRender(); }
}
function burstAt(p) {
  if (!scene.motion) { scene.sparks = []; scene.ripples = []; setTimeout(() => { scene.sparks = []; scene.ripples = []; requestRender(); }, 700); }
  const rnd = Math.random;
  for (let i = 0; i < 26; i++) {
    const a = rnd() * 6.283, b = (rnd() - .5) * 3;
    const v = .8 + rnd() * 1.6;
    scene.sparks.push({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * v, vy: Math.sin(b) * v + .6, vz: Math.sin(a) * v, life: .7 + rnd() * .5, max: 1.1, size: 3 + rnd() * 4, kind: rnd() < .4 ? 'tip' : 'light' });
  }
  requestRender();
}
function lightRandomStar() {
  const lights = particles.filter(p => p.kind === 'light');
  const p = lights[Math.floor(Math.random() * lights.length)];
  burstAt(p);
  toast(STAR_PHRASES[Math.floor(Math.random() * STAR_PHRASES.length)], { type: 'info' });
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  drag.active = true; drag.moved = false; drag.x = drag.lastX = e.clientX; drag.y = e.clientY; drag.lastT = performance.now(); drag.vel = 0;
  scene.yawAnim = null; scene.inertia = 0;
  canvas.classList.add('dragging');
});
canvas.addEventListener('pointermove', e => {
  if (!drag.active) return;
  const now = performance.now(), dx = e.clientX - drag.lastX, dt = Math.max(8, now - drag.lastT);
  if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
  if (drag.moved) {
    scene.yaw += dx * .0085;
    drag.vel = dx / dt;
    requestRender();
  }
  drag.lastX = e.clientX; drag.lastT = now;
});
function endDrag(e) {
  if (!drag.active) return;
  drag.active = false; canvas.classList.remove('dragging');
  if (!drag.moved) {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 30;
    for (const l of lightHits) { const d = Math.hypot(l.x - x, l.y - y); if (d < bd) { bd = d; best = l; } }
    if (best) {
      burstAt(best.p);
      toast(STAR_PHRASES[Math.floor(Math.random() * STAR_PHRASES.length)], { type: 'info' });
    } else {
      scene.ripples.push({ x, y, life: .5, max: .5 }); requestRender();
    }
  } else if (scene.motion) {
    scene.inertia = clamp(drag.vel * .06, -.14, .14);
  }
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', () => { drag.active = false; canvas.classList.remove('dragging'); });
canvas.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { rotateBy(-Math.PI / 8); e.preventDefault(); }
  else if (e.key === 'ArrowRight') { rotateBy(Math.PI / 8); e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') { lightRandomStar(); e.preventDefault(); }
  else if (e.key === 'd' || e.key === 'D') { toggleScatter(); e.preventDefault(); }
  else if (e.key === 'g' || e.key === 'G') { if (scene.motion) { scene.grow = 0; scene.growStart = performance.now(); } requestRender(); e.preventDefault(); }
});
$('#rotL').addEventListener('click', () => rotateBy(-Math.PI / 6));
$('#rotR').addEventListener('click', () => rotateBy(Math.PI / 6));

/* ---------- 聚合↔散开星海 / 烟花 / 泛光（借鉴爆款粒子树手法，纯 Canvas 实现） ---------- */
const scatterBtn = $('#scatterBtn'), fwBtn = $('#fwBtn');
const scatterReveal = $('#scatterReveal'), srTo = $('#srTo'), srMsg = $('#srMsg');
function easeMorph(k) { k = clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
function updateScatterReveal() {
  const to = (toInput.value.trim() || '你');
  const msg = (msgInput.value.trim() || '愿所有等待都有回音，所有出发都有归途。');
  srTo.textContent = '致 ' + to; srMsg.textContent = msg;
  const show = scene.morphTarget > 0.5;
  scatterReveal.classList.toggle('show', show);
  scatterReveal.setAttribute('aria-hidden', String(!show));
}
function toggleScatter() {
  const toScatter = scene.morphTarget < 0.5;
  scene.morphFrom = scene.morph; scene.morphStart = performance.now();
  scene.morphTarget = toScatter ? 1 : 0;
  scatterBtn.setAttribute('aria-pressed', String(toScatter));
  scatterBtn.querySelector('.lbl').textContent = toScatter ? '聚合圣诞树' : '散开星海';
  if (!scene.motion) scene.morph = scene.morphTarget;
  if (toScatter) {
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * 6.283, b = (Math.random() - .5) * 3, v = 1 + Math.random() * 2.2;
      scene.sparks.push({ x: 0, y: 1.5, z: 0, vx: Math.cos(a) * v, vy: Math.sin(b) * v, vz: Math.sin(a) * v, life: .8 + Math.random() * .6, max: 1.4, size: 3 + Math.random() * 4, kind: Math.random() < .4 ? 'tip' : 'light' });
    }
    toast('粒子散成星海，再点一次聚合回圣诞树', { type: 'info' });
  }
  updateScatterReveal();
  requestRender();
}
scatterBtn.addEventListener('click', toggleScatter);
function spawnFwBurst(x, y, kind) {
  for (let i = 0; i < 64; i++) {
    const a = Math.random() * 6.283, v = (0.25 + Math.random() * 0.75) * H * 0.55;
    scene.fwSparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9 + Math.random() * 0.7, max: 1.6, size: 2.5 + Math.random() * 3.5, kind: Math.random() < 0.3 ? 'tip' : (kind || 'light') });
  }
}
function launchFireworks(n = 4) {
  if (!scene.motion) {
    for (let i = 0; i < n; i++) spawnFwBurst(W * (0.2 + Math.random() * 0.6), H * (0.15 + Math.random() * 0.35));
    requestRender();
    setTimeout(() => { scene.fwSparks = []; requestRender(); }, 1200);
    return;
  }
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      scene.rockets.push({ x: W * (0.18 + Math.random() * 0.64), y: H * 1.04, vy: -H * (0.95 + Math.random() * 0.35), targetY: H * (0.16 + Math.random() * 0.3), kind: ['light', 'ornament', 'tip'][Math.floor(Math.random() * 3)] });
      requestRender();
    }, i * 240);
  }
}
fwBtn.addEventListener('click', () => launchFireworks(4));
/* 泛光：降采样模糊后以 lighter 叠回，模拟 HDR Bloom */
let bloomC = null, bloomG = null;
function applyBloom(g, w, h, strength) {
  const scale = Math.min(0.5, 480 / Math.max(w, h));
  const bw = Math.max(2, Math.round(w * scale)), bh = Math.max(2, Math.round(h * scale));
  if (!bloomC) { bloomC = document.createElement('canvas'); bloomG = bloomC.getContext('2d'); }
  if (bloomC.width !== bw || bloomC.height !== bh) { bloomC.width = bw; bloomC.height = bh; }
  bloomG.clearRect(0, 0, bw, bh);
  bloomG.filter = `blur(${Math.max(2, bw * 0.013)}px)`;
  bloomG.drawImage(g.canvas, 0, 0, bw, bh);
  bloomG.filter = 'none';
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = strength;
  g.drawImage(bloomC, 0, 0, w, h);
  g.restore();
}

/* ---------- 主题 / 动效 / 飘雪 ---------- */
function applyTheme(key, save = true, instant = false) {
  scene.theme = key;
  document.documentElement.dataset.theme = key;
  $$('.theme-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.theme === key)));
  const target = palFromTheme(THEMES[key]);
  if (instant || !scene.motion) {
    livePal = target; sprites = makeSpriteSet(target); colorT = 1; colorSteps = null; colorPals = null; scene.sweep = null;
  } else {
    const from = livePal;
    colorPals = []; colorSteps = [];
    for (let i = 0; i <= 7; i++) { const p = lerpPal(from, target, i / 7); colorPals.push(p); colorSteps.push(makeSpriteSet(p)); }
    colorT = 0; colorStart = performance.now(); scene.sweep = 0;
    sprites = colorSteps[0]; livePal = colorPals[0];
  }
  if (save) { store.settings.theme = key; persist(); }
  requestRender();
}
$$('.theme-chip').forEach(c => c.addEventListener('click', () => applyTheme(c.dataset.theme)));
const motionBtn = $('#motionBtn');
function applyMotion(mode, save = true) {
  scene.motion = mode === 'auto';
  document.querySelector('.stage').classList.toggle('is-static', !scene.motion);
  motionBtn.setAttribute('aria-pressed', String(mode === 'static'));
  motionBtn.querySelector('.lbl').textContent = scene.motion ? '静态模式' : '恢复动效';
  if (!scene.motion) {
    scene.grow = 1; scene.morph = scene.morphTarget;
    if (colorT < 1 && colorPals) { livePal = colorPals[7]; sprites = colorSteps[7]; colorT = 1; colorSteps = null; colorPals = null; }
    scene.sweep = null;
  }
  if (save) { store.settings.motion = mode; persist(); }
  requestRender();
}
motionBtn.addEventListener('click', () => applyMotion(scene.motion ? 'static' : 'auto'));
const snowBtn = $('#snowBtn');
function applySnow(on, save = true) {
  scene.snow = on; snowBtn.setAttribute('aria-pressed', String(on));
  if (save) { store.settings.snow = on; persist(); }
  requestRender();
}
snowBtn.addEventListener('click', () => applySnow(!scene.snow));
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', e => { if (e.matches) applyMotion('static'); });

/* ============================================================
   贺卡渲染
   ============================================================ */
const CARD_FONT = '-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function wrapText(g, text, maxW) {
  const lines = []; let line = '';
  for (const ch of text) {
    if (ch === '\n') { lines.push(line); line = ''; continue; }
    if (g.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; }
    else line += ch;
  }
  if (line) lines.push(line);
  return lines.slice(0, 5);
}
function renderCard(rec) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
  const g = c.getContext('2d');
  const theme = THEMES[rec.theme] || THEMES.gold;
  const _savedSprites = sprites;
  const cardPal = palFromTheme(THEMES[rec.theme] || THEMES.gold);
  sprites = makeSpriteSet(cardPal);
  renderScene(g, 900, 1200, { yaw: rec.yaw ?? .6, theme: rec.theme, pal: cardPal, time: 2.4, motion: false, snow: true, centerY: .30, scale: .44, sparks: [], ripples: [], grow: 1 });
  sprites = _savedSprites;
  // 文字区遮罩
  const scrim = g.createLinearGradient(0, 560, 0, 1200);
  scrim.addColorStop(0, 'rgba(5,7,13,0)'); scrim.addColorStop(.32, 'rgba(5,7,13,.9)'); scrim.addColorStop(1, '#05070D');
  g.fillStyle = scrim; g.fillRect(0, 560, 900, 640);
  // 边框
  g.strokeStyle = theme.glow + '59'; g.lineWidth = 2;
  roundRect(g, 26, 26, 848, 1148, 22); g.stroke();
  g.fillStyle = theme.star;
  for (const [x, y] of [[26, 26], [874, 26], [26, 1174], [874, 1174]]) { drawStarPath(g, x, y, 7, 4); g.fill(); }
  // 致 XX
  g.textAlign = 'center'; g.fillStyle = '#E9EDF5';
  g.font = `600 44px ${CARD_FONT}`;
  g.fillText(`致 ${rec.to}`, 450, 730);
  // 祝福语
  g.font = `400 31px ${CARD_FONT}`; g.fillStyle = '#D7DDE8';
  const lines = wrapText(g, rec.msg, 700);
  let y = 796;
  for (const ln of lines) { g.fillText(ln, 450, y); y += 52; }
  // 分隔星
  const dy = Math.max(y + 18, 960);
  g.strokeStyle = theme.glow + '66'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(330, dy); g.lineTo(418, dy); g.moveTo(482, dy); g.lineTo(570, dy); g.stroke();
  g.fillStyle = theme.light; drawStarPath(g, 450, dy, 9, 5); g.fill();
  // 日期与主题
  g.font = `400 23px ${CARD_FONT}`; g.fillStyle = '#A9B2C2';
  g.fillText(`${fmtDate(rec.ts)} · ${theme.label}主题`, 450, dy + 52);
  // 落款
  g.font = `400 20px ${CARD_FONT}`; g.fillStyle = '#8B94A6';
  g.fillText('节日发光粒子树', 450, 1128);
  return c;
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/* ---------- 分享链接 ---------- */
function buildShareUrl(rec) {
  const payload = b64urlEncode({ v: 1, to: rec.to, msg: rec.msg, theme: rec.theme, ts: rec.ts, yaw: +(rec.yaw ?? .6).toFixed(2) });
  return `${location.origin !== 'null' ? location.origin : ''}${location.pathname}#card=${payload}`;
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    try {
      const ta = document.createElement('textarea'); ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta);
      ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (e2) { return false; }
  }
}

/* ============================================================
   编辑器
   ============================================================ */
const toInput = $('#toInput'), msgInput = $('#msgInput');
const toField = $('#toField'), msgField = $('#msgField');
const charCount = $('#charCount'), draftNote = $('#draftNote');
const genBtn = $('#genBtn'), randomBtn = $('#randomBtn');
let draftTimer = 0, lastRandom = -1, generating = false, picking = false;

function saveDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    store.draft = { to: toInput.value, msg: msgInput.value };
    if (persist()) {
      const d = new Date();
      draftNote.innerHTML = `<span class="ok-dot" aria-hidden="true">●</span> 草稿已保存 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
  }, 400);
}
function syncCount() { charCount.textContent = `${msgInput.value.length}/80`; }
function clearError(field) { field.classList.remove('invalid'); }
toInput.addEventListener('input', () => { clearError(toField); saveDraft(); if (scene.morphTarget > 0.5) updateScatterReveal(); });
msgInput.addEventListener('input', () => {
  clearError(msgField); syncCount(); saveDraft();
  $$('.preset').forEach(p => p.setAttribute('aria-pressed', 'false'));
  if (scene.morphTarget > 0.5) updateScatterReveal();
});

/* 预设祝福 */
const presetsBox = $('#presets');
PRESETS.forEach((text, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'preset'; b.setAttribute('aria-pressed', 'false');
  b.textContent = text;
  b.addEventListener('click', () => {
    msgInput.value = text; syncCount(); clearError(msgField);
    $$('.preset').forEach(p => p.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    saveDraft();
  });
  presetsBox.appendChild(b);
});
function checkPresetOverflow() {
  $('#presetsHint').classList.toggle('show', presetsBox.scrollWidth > presetsBox.clientWidth + 4);
}
new ResizeObserver(checkPresetOverflow).observe(presetsBox);

/* 随机挑选（异步 + 防重 + 可重试） */
async function pickRandom() {
  if (picking) return;
  picking = true;
  randomBtn.disabled = true;
  randomBtn.innerHTML = '<span class="spin" aria-hidden="true"></span> 挑选中…';
  try {
    await delay(320);
    let i; do { i = Math.floor(Math.random() * PRESETS.length); } while (i === lastRandom && PRESETS.length > 1);
    lastRandom = i;
    msgInput.value = PRESETS[i]; syncCount(); clearError(msgField);
    $$('.preset').forEach((p, j) => p.setAttribute('aria-pressed', String(j === i)));
    saveDraft();
    toast('已为你挑了一句祝福', { type: 'ok' });
  } catch (e) {
    toast('挑选失败，请重试', { type: 'err', action: { label: '重试', fn: pickRandom } });
  } finally {
    picking = false; randomBtn.disabled = false;
    randomBtn.innerHTML = `${svgIcon('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>')} 随机一句`;
  }
}
randomBtn.addEventListener('click', pickRandom);

/* 生成贺卡（异步 + 防重 + 可重试） */
async function generateCard() {
  if (generating) return;
  const to = toInput.value.trim(), msg = msgInput.value.trim();
  let firstBad = null;
  if (!to) { toField.classList.add('invalid'); firstBad = firstBad || toInput; }
  if (!msg) { msgField.classList.add('invalid'); firstBad = firstBad || msgInput; }
  if (firstBad) { firstBad.focus(); toast('请先补全标红的字段', { type: 'err' }); return; }
  generating = true;
  genBtn.disabled = true;
  genBtn.innerHTML = '<span class="spin" aria-hidden="true"></span> 生成中…';
  try {
    await delay(420);
    const rec = { id: uid(), to, msg, theme: scene.theme, ts: Date.now(), fav: false, demo: false, yaw: scene.yaw };
    const card = renderCard(rec);
    rec.thumb = makeThumb(card);
    rec.full = card.toDataURL('image/png');
    store.records.unshift(rec);
    if (store.records.length > MAX_RECORDS) {
      const idx = store.records.map((r, i) => ({ r, i })).filter(x => !x.r.fav).pop();
      if (idx) store.records.splice(idx.i, 1); else store.records.pop();
    }
    persist();
    renderStats(); renderRecords();
    openCardDialog(rec, 'created');
    if (scene.motion) launchFireworks(3);
    toast('祝福卡已生成，已加入祝福记录', { type: 'ok' });
  } catch (e) {
    toast('生成失败，请重试', { type: 'err', action: { label: '重试', fn: generateCard } });
  } finally {
    generating = false; genBtn.disabled = false;
    genBtn.innerHTML = `${svgIcon('<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1"/>')} 生成祝福卡`;
  }
}
genBtn.addEventListener('click', generateCard);

/* ============================================================
   弹层：贺卡结果 / 记录 / 重置
   ============================================================ */
const cardDlg = $('#cardDlg'), recordsDlg = $('#recordsDlg'), resetDlg = $('#resetDlg');
function openDlg(dlg, trigger) { dlg._trigger = trigger || document.activeElement; dlg.showModal(); }
for (const d of [cardDlg, recordsDlg, resetDlg]) {
  d.addEventListener('close', () => { const t = d._trigger; if (t && document.contains(t) && !t.closest('dialog:not([open])')) t.focus(); });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}
$('#cardDlgClose').addEventListener('click', () => cardDlg.close());

/* 贺卡结果 */
let dialogRec = null;
function openCardDialog(rec, mode) {
  dialogRec = rec;
  const theme = THEMES[rec.theme] || THEMES.gold;
  let full = rec.full;
  if (!full) { try { full = renderCard(rec).toDataURL('image/png'); } catch (e) { full = null; } }
  const banner = mode === 'received'
    ? `<div class="share-banner"><span aria-hidden="true">✦</span><span><b>你收到一张祝福卡。</b>打开链接即可查看这份心意，把它收好吧。</span></div>` : '';
  const favBtn = mode === 'created' || mode === 'record'
    ? `<button type="button" class="btn" id="cardFav" aria-pressed="${!!rec.fav}">${svgIcon(ICON.heart)} ${rec.fav ? '已收藏' : '收藏'}</button>` : '';
  const mainBtn = mode === 'received'
    ? `<button type="button" class="btn btn-primary" id="cardMake">我也做一张</button>`
    : `<button type="button" class="btn btn-primary" id="cardDownload">${svgIcon(ICON.download)} 下载 PNG</button>`;
  $('#cardDlgBody').innerHTML = `
    ${banner}
    <div class="card-preview">${full ? `<img src="${full}" alt="致 ${escapeHtml(rec.to)} 的祝福卡：${escapeHtml(rec.msg)}" width="330" height="440">` : '<p class="empty">贺卡渲染失败，请关闭后重试。</p>'}</div>
    <div class="card-meta"><span>致 <b>${escapeHtml(rec.to)}</b></span><span>${theme.label}主题</span><span class="num">${fmtDate(rec.ts)}</span></div>`;
  $('#cardDlgFoot').innerHTML = `
    ${mainBtn}
    ${mode !== 'received' ? `<button type="button" class="btn" id="cardCopy">${svgIcon(ICON.link)} 复制分享链接</button>` : `<button type="button" class="btn" id="cardDownload">${svgIcon(ICON.download)} 下载 PNG</button>`}
    ${favBtn}
    <button type="button" class="btn btn-ghost" id="cardClose">关闭</button>`;
  $('#cardDlgTitle').textContent = mode === 'received' ? '收到的祝福卡' : '祝福卡已生成';
  const dl = $('#cardDownload');
  dl?.addEventListener('click', () => {
    if (!full) { toast('贺卡图片不可用，请重试', { type: 'err' }); return; }
    const a = document.createElement('a');
    a.href = full; a.download = `祝福卡-${rec.to.replace(/[\\/:*?"<>|\s]/g, '')}-${fmtDate(rec.ts).replace(/[年月日]/g, '')}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    toast('已开始下载 PNG 图片', { type: 'ok' });
  });
  $('#cardCopy')?.addEventListener('click', async () => {
    const url = buildShareUrl(rec);
    const ok = await copyText(url);
    if (ok) toast('分享链接已复制，对方打开即可看到这张贺卡', { type: 'ok' });
    else toast('复制失败，请重试', { type: 'err', action: { label: '重试', fn: () => $('#cardCopy')?.click() } });
  });
  $('#cardFav')?.addEventListener('click', e => {
    const stored = store.records.find(r => r.id === rec.id);
    if (!stored) return;
    stored.fav = !stored.fav; rec.fav = stored.fav; persist();
    e.currentTarget.setAttribute('aria-pressed', String(stored.fav));
    e.currentTarget.innerHTML = `${svgIcon(ICON.heart)} ${stored.fav ? '已收藏' : '收藏'}`;
    renderStats(); renderRecords();
    toast(stored.fav ? '已收藏这张祝福卡' : '已取消收藏', { type: 'ok' });
  });
  $('#cardMake')?.addEventListener('click', () => {
    cardDlg.close();
    try { history.replaceState(null, '', location.pathname); } catch (e) { }
    toInput.focus();
  });
  $('#cardClose').addEventListener('click', () => cardDlg.close());
  openDlg(cardDlg);
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* 记录抽屉 */
let recTab = 'all';
function themeCounts() {
  const c = {}; for (const k of THEME_ORDER) c[k] = 0;
  for (const r of store.records) c[r.theme] = (c[r.theme] || 0) + 1;
  return c;
}
function renderStats() {
  const total = store.records.length, fav = store.records.filter(r => r.fav).length;
  const c = themeCounts();
  $('#recCount').textContent = total;
  const parts = THEME_ORDER.filter(k => c[k] > 0).map(k => `${THEMES[k].label} <b class="num">${c[k]}</b>`).join('<span class="sep">·</span>');
  $('#stageStats').innerHTML = `<span>祝福卡 <b class="num">${total}</b> 张</span><span class="sep">|</span><span>${parts}</span>`;
  // 抽屉内统计
  $('#dlgTotal').innerHTML = `<b class="num">${total}</b> <span class="unit">张 · 收藏 ${fav} 张</span>`;
  $('#dlgDist').innerHTML = THEME_ORDER.map(k => {
    const pct = total ? Math.round(c[k] / total * 100) : 0;
    return `<div class="dist-row"><span>${THEMES[k].label}</span><span class="dist-bar"><i style="--c:${THEMES[k].sig};width:${pct}%"></i></span><span class="dist-num num">${c[k]} 张 · ${pct}%</span></div>`;
  }).join('');
}
function renderRecords() {
  const list = recTab === 'fav' ? store.records.filter(r => r.fav) : store.records;
  $('#tabAll').setAttribute('aria-selected', String(recTab === 'all'));
  $('#tabFav').setAttribute('aria-selected', String(recTab === 'fav'));
  const box = $('#recList');
  if (!list.length) {
    box.innerHTML = `<div class="empty"><div class="big" aria-hidden="true">✦</div><p>${recTab === 'fav' ? '还没有收藏的祝福卡。' : '还没有祝福卡，写下第一句祝福吧。'}</p><button type="button" class="btn" id="emptyGo">去写祝福</button></div>`;
    $('#emptyGo').addEventListener('click', () => { recordsDlg.close(); toInput.focus(); });
    return;
  }
  box.innerHTML = list.map(r => {
    const t = THEMES[r.theme] || THEMES.gold;
    const thumb = r.thumb || '';
    return `<div class="rec" data-id="${r.id}">
      ${thumb ? `<img class="rec-thumb" src="${thumb}" alt="" width="54" height="72">` : '<span class="rec-thumb" aria-hidden="true"></span>'}
      <div class="rec-info">
        <div class="rec-to">致 ${escapeHtml(r.to)}</div>
        <div class="rec-msg">${escapeHtml(r.msg)}</div>
        <div class="rec-meta"><span class="dot" style="--c:${t.sig}"></span><span>${t.label}</span><span class="num">${fmtRel(r.ts)}</span></div>
      </div>
      <div class="rec-acts">
        <button type="button" data-act="view" aria-label="查看致 ${escapeHtml(r.to)} 的祝福卡" title="查看">${svgIcon(ICON.eye)}</button>
        <button type="button" data-act="fav" aria-pressed="${!!r.fav}" aria-label="${r.fav ? '取消收藏' : '收藏'}致 ${escapeHtml(r.to)} 的祝福卡" title="${r.fav ? '取消收藏' : '收藏'}">${svgIcon(ICON.heart)}</button>
        <button type="button" data-act="del" class="del" aria-label="删除致 ${escapeHtml(r.to)} 的祝福卡" title="删除">${svgIcon(ICON.trash)}</button>
      </div>
    </div>`;
  }).join('');
}
$('#recList').addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]'); if (!btn) return;
  const id = btn.closest('.rec').dataset.id;
  const idx = store.records.findIndex(r => r.id === id); if (idx < 0) return;
  const rec = store.records[idx];
  if (btn.dataset.act === 'view') { openCardDialog(rec, 'record'); }
  else if (btn.dataset.act === 'fav') {
    rec.fav = !rec.fav; persist(); renderStats(); renderRecords();
    toast(rec.fav ? '已收藏' : '已取消收藏', { type: 'ok' });
  } else if (btn.dataset.act === 'del') {
    store.records.splice(idx, 1); persist(); renderStats(); renderRecords();
    toast(`已删除「致 ${rec.to}」`, {
      type: 'info', duration: 5000,
      action: { label: '撤销', fn: () => { store.records.splice(Math.min(idx, store.records.length), 0, rec); persist(); renderStats(); renderRecords(); toast('已恢复', { type: 'ok' }); } },
    });
  }
});
$('#tabAll').addEventListener('click', () => { recTab = 'all'; renderRecords(); });
$('#tabFav').addEventListener('click', () => { recTab = 'fav'; renderRecords(); });
$('#recordsBtn').addEventListener('click', () => { renderStats(); renderRecords(); openDlg(recordsDlg, $('#recordsBtn')); });
$('#recordsClose').addEventListener('click', () => recordsDlg.close());

/* 重置 */
$('#resetBtn').addEventListener('click', () => openDlg(resetDlg, $('#resetBtn')));
$('#resetCancel').addEventListener('click', () => resetDlg.close());
$('#resetConfirm').addEventListener('click', () => {
  try { localStorage.removeItem(STORE_KEY); } catch (e) { }
  store = seedStore(); persist();
  toInput.value = ''; msgInput.value = ''; syncCount();
  draftNote.textContent = '草稿自动保存';
  $$('.preset').forEach(p => p.setAttribute('aria-pressed', 'false'));
  applyTheme(store.settings.theme, false); applyMotion(store.settings.motion, false); applySnow(store.settings.snow, false);
  renderStats(); renderRecords();
  resetDlg.close(); recordsDlg.close();
  toast('已重置为初始内容', { type: 'ok' });
});

/* 移动端底部浮层收起 */
const editor = $('#editor'), sheetHandle = $('#sheetHandle');
sheetHandle.addEventListener('click', () => {
  const collapsed = editor.classList.toggle('collapsed');
  sheetHandle.setAttribute('aria-expanded', String(!collapsed));
  sheetHandle.querySelector('.h-lbl').textContent = collapsed ? '展开写祝福' : '收起';
  requestRender();
});

/* ---------- 分享链接接收 ---------- */
function intakeShare() {
  const m = location.hash.match(/^#card=([A-Za-z0-9_-]+)/);
  if (!m) return;
  try {
    const d = b64urlDecode(m[1]);
    if (!d || d.v !== 1 || typeof d.to !== 'string' || typeof d.msg !== 'string') throw new Error('bad');
    const rec = { id: 'shared', to: d.to.slice(0, 12), msg: d.msg.slice(0, 80), theme: THEMES[d.theme] ? d.theme : 'gold', ts: +d.ts || Date.now(), yaw: +d.yaw || .6, demo: false, fav: false };
    openCardDialog(rec, 'received');
  } catch (e) {
    toast('分享链接无效或已损坏', { type: 'err' });
  }
}

/* ---------- 初始化 ---------- */
store = loadStore();
applyTheme(store.settings.theme, false, true);
// 为演示记录补缩略图（一次性）
(function ensureThumbs() {
  let dirty = false;
  for (const r of store.records) {
    if (!r.thumb) { try { r.thumb = makeThumb(renderCard(r)); dirty = true; } catch (e) { } }
  }
  if (dirty) persist();
})();
applyMotion(store.settings.motion, false);
scene.grow = 1; scene.growStart = performance.now()-2400;
applySnow(store.settings.snow, false);
if (store.draft) { toInput.value = store.draft.to || ''; msgInput.value = store.draft.msg || ''; }
syncCount();
renderStats();
resize();
requestRender();
intakeShare();