(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

const box=panel('.summary','<div><b>本周简报</b><select aria-label="周报负责人"></select><button>复制周报</button><small style="display:block;margin-top:5px">手写稿保存在此浏览器</small> <output></output></div><textarea aria-label="周报内容"></textarea>'),sel=Q('select',box),txt=Q('textarea',box);let draft=new Map()
try{draft=new Map(JSON.parse(localStorage.weekDraft33||'[]'))}catch{}
let baseline=''
let restore=document.createElement('button');restore.textContent='按任务重算';restore.hidden=true;Q('div',box).append(restore)
function persist(){try{localStorage.weekDraft33=JSON.stringify([...draft])}catch{Q('output',box).textContent='草稿未保存'}}
restore.onclick=()=>{if(confirm('重新汇总任务？将保留下周计划，替换其余文字。')){draft.delete(sel.value);persist();refresh()}}
function refresh(){const {tasks,isOverdue}=window.week33(),v=sel.value;sel.innerHTML='<option value="">全组</option>'+[...new Set(tasks.map(x=>x.owner))].map(x=>'<option>'+esc33(x)+'</option>').join('');sel.value=v;const arr=tasks.filter(x=>!sel.value||x.owner===sel.value)
let lines=fn=>arr.filter(fn).map(x=>x.title+'（'+x.owner+'）').join('、')||'无'
baseline='已完成：'+lines(x=>x.done)+'\n逾期跟进：'+lines(isOverdue)+'\n进行中：'+lines(x=>!x.done&&!isOverdue(x))+'\n下周计划：'+(draft.get('计划/'+sel.value)||'');let d=draft.get(sel.value);txt.value=d?.text??baseline;restore.hidden=!d;Q('output',box).textContent=d&&d.base!==baseline?'任务已更新，保留手写稿':''}
txt.oninput=()=>{let plan=txt.value.split('下周计划：')[1]||'';draft.set('计划/'+sel.value,plan);if(txt.value.split('下周计划：')[0]===baseline.split('下周计划：')[0]&&txt.value.includes('下周计划：'))draft.delete(sel.value);else draft.set(sel.value,{text:txt.value,base:baseline});restore.hidden=!draft.has(sel.value);persist()}
watch('#weekGrid',refresh);sel.onchange=refresh
Q('button',box).onclick=async()=>{try{await navigator.clipboard.writeText(txt.value);Q('output',box).textContent='已复制'}catch{txt.select()}}


box.insertAdjacentHTML('beforeend','<div class="due-title">每日到期任务<span>逾期</span></div>');let bars=document.createElement('section');bars.className='weekBars';box.append(bars)
function chart(){let {tasks,isOverdue}=window.week33(),days=[...'一二三四五六日'].map((n,i)=>tasks.filter(x=>(!sel.value||x.owner===sel.value)&&x.due===i)),max=Math.max(1,...days.map(d=>d.length))
let peak=days.findIndex(d=>d.length===max)
 bars.previousElementSibling.title='按到期日统计'
 bars.dataset.peak=peak<0?'本周没有排期':'周'+'一二三四五六日'[peak]+' 最集中 · '+max+' 项到期，'+days[peak].filter(x=>!x.done).length+' 项未完成'
 bars.innerHTML=days.map((d,i)=>{let late=d.filter(isOverdue).length;return '<div title="逾期 '+late+' 项"><b>'+d.length+'</b><i style="height:'+Math.max(2,d.length*74/max)+'px;background:linear-gradient(to top,#e47746 '+late*100/(d.length||1)+'%,#607fdb 0)"></i>周'+'一二三四五六日'[i]+'</div>'}).join('');bars.setAttribute('aria-label','每日到期任务数，橙色为逾期')}
watch('#weekGrid',chart);sel.addEventListener('change',chart)

})()