/* 星澜盛典 2026 · 嘉宾报名（纯前端本地演示）
   数据仅存 localStorage；提交/模拟新增为异步演示，含处理中、防重与失败重试。 */
"use strict";

const LS_KEY = "gala2026.demo.v1";
const DEPTS = ["产品部","研发部","设计部","市场部","销售部","人力资源部","财务部","行政部"];
const DIETS = ["无特殊要求","素食","清真","忌口海鲜"];
const ZONE_DESC = { A:"前区，紧邻舞台", B:"中区，视野居中", C:"后区，视野开阔", D:"加座区，视报名情况开放" };
const RANDOM_NAMES = ["方知夏","庄慕云","晏清和","邹以宁","熊若飞","郝景行","孔舒","龙依依","石可心","安之瑶","詹鹿鸣","华曼影","沐乘风","齐雨浓","楚天阔","简宁"];

/* 36 条预置虚构报名：[姓名, 部门序号, 饮食序号, 需班车, 距今小时] */
const PRESETS = [
  ["林晚晴",0,0,false,70],["沈亦舟",0,0,true,66],["苏若璃",0,1,false,60],["顾云帆",0,3,false,52],
  ["叶知秋",0,0,true,44],["秦朗",0,0,false,30],["白舒窈",0,0,false,20],
  ["陈默",1,0,true,71],["韩江雪",1,0,false,64],["罗子昂",1,0,false,58],["郑天翊",1,0,false,50],
  ["何雨桐",1,0,true,42],["冯启铭",1,0,false,36],["蒋一诺",1,0,true,28],["潘越",1,0,false,16],["崔明轩",1,0,true,8],
  ["许清梧",2,0,false,68],["孟星辞",2,0,true,54],["阮轻轻",2,1,false,40],["温以凡",2,0,true,26],["邵流萤",2,3,false,12],
  ["唐可欣",3,0,true,62],["曹骏驰",3,2,false,48],["邓芷若",3,0,false,34],["彭思远",3,0,true,22],["萧然",3,0,false,6],
  ["赵启山",4,2,false,56],["钱进",4,0,true,38],["孙曼妮",4,3,false,24],["李承泽",4,0,true,10],
  ["周雨橙",5,0,false,46],["吴双",5,0,true,18],["夏语冰",5,1,false,4],
  ["金鑫",6,0,true,32],["汤婉如",6,1,false,14],
  ["宁可欣",7,0,false,2]
];

const $ = (id) => document.getElementById(id);
const els = {
  form: $("regForm"), name: $("name"), dept: $("dept"), diet: $("diet"), shuttle: $("shuttle"),
  nameErr: $("nameErr"), deptErr: $("deptErr"), submitErr: $("submitErr"), submitBtn: $("submitBtn"),
  formView: $("formView"), ticketView: $("ticketView"), draftNotice: $("draftNotice"), editNotice: $("editNotice"),
  editNo: $("editNo"), clearDraft: $("clearDraft"), cancelEdit: $("cancelEdit"),
  favBtn: $("favBtn"), favText: $("favText"), liveCount: $("liveCount"), viewTicketLink: $("viewTicketLink"),
  totalCount: $("totalCount"), shuttleCount: $("shuttleCount"), shuttlePct: $("shuttlePct"), busCount: $("busCount"),
  deptBars: $("deptBars"), feed: $("feed"), randomBtn: $("randomBtn"), randomMsg: $("randomMsg"),
  tZone: $("tZone"), tSeat: $("tSeat"), tZoneDesc: $("tZoneDesc"), tName: $("tName"), tDept: $("tDept"),
  tDiet: $("tDiet"), tShuttle: $("tShuttle"), tNo: $("tNo"), tQr: $("tQr"), tRank: $("tRank"),
  copyNo: $("copyNo"), editBtn: $("editBtn"), newBtn: $("newBtn"),
  resetBtn: $("resetBtn"), modal: $("modal"), modalCancel: $("modalCancel"), modalConfirm: $("modalConfirm"),
  toast: $("toast")
};

/* ---------- 状态 ---------- */
function ticketNo(seq){ return "XN2026-" + String(seq).padStart(4,"0"); }
window.seat33=v=>{let r=state.records.find(x=>ticketNo(x.seq)==='XN2026-'+v);if(!r)return '未查到座位，请核对票号';let s=seatOf(r.seq);return s.zone+' · '+s.seat+' 号　'+(r.shuttle?'已选接驳车':'自行前往')};function seatOf(seq){
  const letter = String.fromCharCode(65 + Math.floor((seq-1)/12));
  return { zone: letter + "区", seat: String(((seq-1)%12)+1).padStart(2,"0"),
           desc: ZONE_DESC[letter] || (letter + "区 · 加座") };
}
function seed(){
  const now = Date.now();
  const records = PRESETS.slice().sort((a,b)=>b[4]-a[4]).map((p,i)=>({
    id: "p"+(i+1), seq: i+1, name: p[0], dept: DEPTS[p[1]], diet: DIETS[p[2]],
    shuttle: p[3], ts: now - p[4]*3600000, source: "preset"
  }));
  return { v:1, records, favorite:false, draft:null, myTicketId:null };
}
function load(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(raw){
      const s = JSON.parse(raw);
      if(s && s.v===1 && Array.isArray(s.records) && s.records.length>=36) return s;
    }
  }catch(e){ /* 损坏数据回退预置 */ }
  return seed();
}
let state = load();
let editingId = null;
let submitting = false;
let simulating = false;
/* QA 验收钩子：?demo_fail=1 强制下一次提交失败，仅本地演示用，非业务功能 */
let forceFailNext = new URLSearchParams(location.search).get("demo_fail") === "1";
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function maxSeq(){ return state.records.reduce((m,r)=>Math.max(m,r.seq),0); }
function myRecord(){ return state.records.find(r=>r.id===state.myTicketId) || null; }

/* ---------- 工具 ---------- */
function maskName(n){
  if(n.length<=1) return n;
  if(n.length===2) return n[0]+"*";
  return n[0]+"*"+n[n.length-1];
}
function relTime(ts){
  const m = Math.max(0, Math.round((Date.now()-ts)/60000));
  if(m<1) return "刚刚";
  if(m<60) return m+" 分钟前";
  const h = Math.floor(m/60);
  if(h<24) return h+" 小时前";
  return Math.floor(h/24)+" 天前";
}
function fakeNetwork(ms, failProb){
  return new Promise((resolve,reject)=>{
    setTimeout(()=>{
      if(forceFailNext){ forceFailNext=false; reject(new Error("demo-fail")); }
      else if(Math.random()<failProb){ reject(new Error("demo-fail")); }
      else resolve();
    }, ms);
  });
}
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el, to, dur=260, fromOverride){
  const from = fromOverride!=null ? fromOverride : (parseInt(el.textContent,10)||0);
  if(REDUCED || from===to){ el.textContent = to; return; }
  const t0 = performance.now();
  const step = (t)=>{ const k=Math.min(1,(t-t0)/dur); el.textContent = Math.round(from+(to-from)*k); if(k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let toastTimer = null;
function toast(msg){
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>els.toast.classList.remove("show"), 3200);
}
function setBtn(btn, busy, busyText, idleText){
  btn.disabled = busy;
  const label = btn.querySelector(".btn-label");
  if(busy){
    if(!btn.querySelector(".spinner")){
      const s = document.createElement("span"); s.className="spinner"; s.setAttribute("aria-hidden","true");
      btn.prepend(s);
    }
    label.textContent = busyText;
  }else{
    const s = btn.querySelector(".spinner"); if(s) s.remove();
    label.textContent = idleText;
  }
}

/* 演示签到码：由票号播种的确定性伪二维码图形（非真实核销码） */
function qrSvg(no){
  let h = 2166136261;
  for(const ch of no){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h>>>0;
  const rnd = ()=>{ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
  const n=25, inFinder=(r,c)=> (r<8&&c<8)||(r<8&&c>=n-8)||(r>=n-8&&c<8);
  let d="";
  for(let r=0;r<n;r++) for(let c=0;c<n;c++){
    if(inFinder(r,c)) continue;
    if(rnd()<0.44) d+=`M${c} ${r}h1v1h-1z`;
  }
  const finder=(x,y)=>`M${x} ${y}h7v7h-7z M${x+1} ${y+1}h5v5h-5z M${x+2} ${y+2}h3v3h-3z`;
  const paper="#F6F0DC", ink="#101A38";
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">`+
    `<path d="${finder(0,0)} ${finder(n-7,0)} ${finder(0,n-7)}" fill="${ink}" fill-rule="evenodd"/>`+
    `<path d="${d}" fill="${ink}"/></svg>`;
}

/* ---------- 渲染 ---------- */
function renderStats(){
  const total = state.records.length;
  const shuttle = state.records.filter(r=>r.shuttle).length;
  countUp(els.totalCount, total);
  countUp(els.liveCount, total);
  els.shuttleCount.textContent = shuttle;
  els.shuttlePct.textContent = total ? (shuttle/total*100).toFixed(1) : "0.0";
  els.busCount.textContent = Math.max(1, Math.ceil(shuttle/45));
  const counts = DEPTS.map(d=>state.records.filter(r=>r.dept===d).length);
  const max = Math.max(...counts,1);
  els.deptBars.innerHTML = DEPTS.map((d,i)=>{
    const pct = total ? (counts[i]/total*100).toFixed(1) : "0.0";
    const w = (counts[i]/max).toFixed(3);
    return `<li aria-label="${d}：${counts[i]} 人，占 ${pct}%">`+
      `<span class="dept-name">${d}</span>`+
      `<span class="dept-track"><span class="dept-fill" style="transform:scaleX(${w})"></span></span>`+
      `<span class="dept-val">${counts[i]} 人 · ${pct}%</span></li>`;
  }).join("");
  const latest = state.records.slice().sort((a,b)=>b.ts-a.ts).slice(0,6);
  els.feed.innerHTML = latest.map(r=>
    `<li><span class="feed-name">${maskName(r.name)}</span><span class="feed-dept">${r.dept}</span><span class="feed-time">${relTime(r.ts)}</span></li>`
  ).join("");
}
function renderFav(){
  els.favBtn.setAttribute("aria-pressed", String(!!state.favorite));
  els.favText.textContent = state.favorite ? "已收藏" : "收藏活动";
}
function renderTicket(r){
  const s = seatOf(r.seq);
  els.tZone.textContent = s.zone;
  els.tSeat.textContent = s.seat;
  els.tZoneDesc.textContent = s.desc;
  els.tName.textContent = r.name;
  els.tDept.textContent = r.dept;
  els.tDiet.textContent = r.diet;
  els.tShuttle.textContent = r.shuttle ? "需要（17:30 总部东门）" : "不需要";
  els.tNo.textContent = ticketNo(r.seq);
  els.tRank.textContent = r.seq;
  els.tQr.innerHTML = qrSvg(ticketNo(r.seq));
}
function showTicket(){
  els.formView.hidden = true;
  els.ticketView.hidden = false;
  els.viewTicketLink.hidden = true;
  document.getElementById("register").classList.add("is-ticket");
  const t = els.ticketView.querySelector(".ticket");
  t.classList.remove("ticket-enter");
  requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("ticket-enter")));
  const to = parseInt(els.tRank.textContent,10)||0;
  countUp(els.tRank, to, 350, Math.max(1,to-12));
}
function showForm(){
  els.ticketView.hidden = true;
  els.formView.hidden = false;
  els.viewTicketLink.hidden = !myRecord();
  document.getElementById("register").classList.remove("is-ticket");
}
function resetForm(){
  els.form.reset();
  els.dept.value = "";
  els.diet.value = DIETS[0];
  els.shuttle.setAttribute("aria-checked","false");
  clearErrors();
}
function clearErrors(){
  for(const [input,err] of [[els.name,els.nameErr],[els.dept,els.deptErr]]){
    input.removeAttribute("aria-invalid"); err.hidden = true; err.textContent="";
  }
  els.submitErr.hidden = true; els.submitErr.textContent = "";
}
function populate(r){
  els.name.value = r.name; els.dept.value = r.dept; els.diet.value = r.diet;
  els.shuttle.setAttribute("aria-checked", String(r.shuttle));
}

/* ---------- 校验与提交 ---------- */
function validate(){
  clearErrors();
  let first = null;
  const name = els.name.value.trim();
  if(!name){ els.nameErr.textContent="请填写姓名"; els.name.setAttribute("aria-invalid","true"); els.nameErr.hidden=false; first=first||els.name; }
  else if(!/^[一-龥A-Za-z·\s]{2,20}$/.test(name)){
    els.nameErr.textContent="姓名需为 2–20 个字符，可含中文、英文或间隔号「·」";
    els.name.setAttribute("aria-invalid","true"); els.nameErr.hidden=false; first=first||els.name;
  }
  if(!els.dept.value){ els.deptErr.textContent="请选择所在部门"; els.dept.setAttribute("aria-invalid","true"); els.deptErr.hidden=false; first=first||els.dept; }
  if(first){ first.focus(); return null; }
  return { name, dept: els.dept.value, diet: els.diet.value, shuttle: els.shuttle.getAttribute("aria-checked")==="true" };
}
els.form.addEventListener("submit", async (e)=>{
  e.preventDefault();
  if(submitting) return;               /* 防重 */
  const data = validate();
  if(!data) return;
  submitting = true;
  setBtn(els.submitBtn, true, "提交中…", "登记并制票");
  try{
    await fakeNetwork(900, 0.1);
    let rec;
    if(editingId){
      rec = state.records.find(r=>r.id===editingId);
      Object.assign(rec, data, { ts: Date.now() });
      editingId = null;
      els.editNotice.hidden = true;
      toast("报名信息已更新，座位保持不变");
    }else{
      rec = { id:"u"+Date.now(), seq: maxSeq()+1, ...data, ts: Date.now(), source:"user" };
      state.records.push(rec);
      toast("已在本机生成纪念票");
    }
    state.myTicketId = rec.id;
    state.draft = null;
    save();
    renderTicket(rec); renderStats(); showTicket();
  }catch(err){
    els.submitErr.textContent = "提交失败：网络波动，请重试。已填写内容已保留。";
    els.submitErr.hidden = false;
    setBtn(els.submitBtn, false, "", "重试提交");
    els.submitBtn.focus();
  }finally{
    submitting = false;
    if(els.submitErr.hidden){ setBtn(els.submitBtn, false, "", "登记并制票"); }
  }
});

/* 草稿自动保存（编辑态不覆盖草稿） */
let draftTimer = null;
function onFieldChange(){
  if(editingId) return;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(()=>{
    state.draft = { name: els.name.value, dept: els.dept.value, diet: els.diet.value,
                    shuttle: els.shuttle.getAttribute("aria-checked")==="true" };
    save();
  }, 300);
}
els.name.addEventListener("input", onFieldChange);
els.dept.addEventListener("change", onFieldChange);
els.diet.addEventListener("change", onFieldChange);
els.shuttle.addEventListener("click", ()=>{
  const on = els.shuttle.getAttribute("aria-checked")!=="true";
  els.shuttle.setAttribute("aria-checked", String(on));
  onFieldChange();
});
els.clearDraft.addEventListener("click", ()=>{
  state.draft = null; save();
  resetForm(); els.draftNotice.hidden = true;
  toast("草稿已清除");
});

/* ---------- 电子票操作 ---------- */
els.editBtn.addEventListener("click", ()=>{
  const r = myRecord(); if(!r) return;
  editingId = r.id;
  populate(r);
  els.editNo.textContent = ticketNo(r.seq);
  els.editNotice.hidden = false;
  els.draftNotice.hidden = true;
  els.submitErr.hidden = true;
  setBtn(els.submitBtn, false, "", "保存修改");
  showForm();
  els.name.focus();
});
els.cancelEdit.addEventListener("click", ()=>{
  editingId = null;
  els.editNotice.hidden = true;
  setBtn(els.submitBtn, false, "", "登记并制票");
  const r = myRecord(); if(r){ renderTicket(r); showTicket(); }
});
els.newBtn.addEventListener("click", ()=>{
  editingId = null;
  els.editNotice.hidden = true;
  resetForm();
  if(state.draft){
    els.name.value = state.draft.name || "";
    els.dept.value = state.draft.dept || "";
    els.diet.value = state.draft.diet || DIETS[0];
    els.shuttle.setAttribute("aria-checked", String(!!state.draft.shuttle));
    els.draftNotice.hidden = false;
  }
  setBtn(els.submitBtn, false, "", "登记并制票");
  showForm();
  els.name.focus();
});
els.viewTicketLink.addEventListener("click", ()=>{
  const r = myRecord(); if(r){ renderTicket(r); showTicket(); }
});
els.copyNo.addEventListener("click", async ()=>{
  const no = els.tNo.textContent;
  try{
    if(navigator.clipboard && window.isSecureContext!==false){ await navigator.clipboard.writeText(no); }
    else{ throw new Error("fallback"); }
    toast("票号已复制：" + no);
  }catch(e){
    const ta = document.createElement("textarea");
    ta.value = no; ta.style.position="fixed"; ta.style.opacity="0";
    document.body.appendChild(ta); ta.select();
    let ok=false; try{ ok=document.execCommand("copy"); }catch(_){}
    ta.remove();
    toast(ok ? "票号已复制：" + no : "复制失败，请手动记录票号");
  }
});

/* ---------- 收藏 ---------- */
els.favBtn.addEventListener("click", ()=>{
  state.favorite = !state.favorite; save(); renderFav();
  toast(state.favorite ? "已收藏活动，保存在本机" : "已取消收藏");
});

/* ---------- 模拟新增报名 ---------- */
els.randomBtn.addEventListener("click", async ()=>{
  if(simulating) return;
  simulating = true;
  els.randomMsg.textContent=""; els.randomMsg.classList.remove("ok");
  setBtn(els.randomBtn, true, "添加中…", "随机添加嘉宾");
  try{
    await fakeNetwork(700, 0.12);
    const rec = {
      id:"r"+Date.now(), seq: maxSeq()+1,
      name: RANDOM_NAMES[Math.floor(Math.random()*RANDOM_NAMES.length)],
      dept: DEPTS[Math.floor(Math.random()*DEPTS.length)],
      diet: DIETS[Math.floor(Math.random()*DIETS.length)],
      shuttle: Math.random()<0.4, ts: Date.now(), source:"random"
    };
    state.records.push(rec); save(); renderStats();
    els.randomMsg.textContent = "已添加 1 位嘉宾";
    els.randomMsg.classList.add("ok");
    setBtn(els.randomBtn, false, "", "随机添加嘉宾");
    toast("已添加 1 位嘉宾");
  }catch(e){
    els.randomMsg.textContent = "添加失败：网络波动，请重试";
    setBtn(els.randomBtn, false, "", "重试添加");
  }finally{ simulating = false; }
});

/* ---------- 重置（确认弹窗 + 焦点圈闭） ---------- */
let lastFocus = null;
function openModal(){
  lastFocus = (document.activeElement && document.activeElement !== document.body) ? document.activeElement : els.resetBtn;
  els.modal.hidden = false;
  els.modalCancel.focus();
}
function closeModal(){
  els.modal.hidden = true;
  if(lastFocus && lastFocus.focus) lastFocus.focus();
}
els.resetBtn.addEventListener("click", openModal);
els.modalCancel.addEventListener("click", closeModal);
els.modal.querySelector(".modal-backdrop").addEventListener("click", closeModal);
els.modal.addEventListener("keydown", (e)=>{
  if(e.key==="Escape"){ e.preventDefault(); closeModal(); return; }
  if(e.key==="Tab"){
    const f = [els.modalCancel, els.modalConfirm];
    const i = f.indexOf(document.activeElement);
    e.preventDefault();
    const next = e.shiftKey ? (i<=0 ? f.length-1 : i-1) : (i>=f.length-1 ? 0 : i+1);
    f[next].focus();
  }
});
els.modalConfirm.addEventListener("click", ()=>{
  try{ localStorage.removeItem(LS_KEY); }catch(e){}
  state = seed(); editingId = null; save();
  resetForm();
  els.draftNotice.hidden = true; els.editNotice.hidden = true;
  setBtn(els.submitBtn, false, "", "登记并制票");
  setBtn(els.randomBtn, false, "", "随机添加嘉宾");
  els.randomMsg.textContent="";
  renderFav(); renderStats(); showForm();
  closeModal();
  toast("已恢复初始嘉宾名单");
});

/* ---------- 初始化 ---------- */
DEPTS.forEach(d=>{
  const o = document.createElement("option"); o.textContent=d; o.value=d;
  els.dept.appendChild(o);
});
renderFav(); renderStats();
const mine = myRecord();
if(mine){ renderTicket(mine); showTicket(); }
else{
  showForm();
  if(state.draft){
    els.name.value = state.draft.name || "";
    els.dept.value = state.draft.dept || "";
    els.diet.value = state.draft.diet || DIETS[0];
    els.shuttle.setAttribute("aria-checked", String(!!state.draft.shuttle));
    els.draftNotice.hidden = false;
  }
}