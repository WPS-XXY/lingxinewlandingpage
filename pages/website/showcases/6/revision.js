(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

const box=panel('.kpis','<div><b>会后交接单</b><select aria-label="交接人"></select><button>复制交接单</button></div><textarea readonly aria-label="待办事项"></textarea>'),sel=Q('select',box)
function paint(){let a=curMeeting().actions.filter(x=>!x.done),old=sel.value;sel.innerHTML='<option value="">全部待办</option>'+[...new Set(a.map(x=>x.owner||'待分配'))].map(x=>'<option>'+esc33(x)+'</option>').join('');sel.value=old;Q('textarea',box).value=curMeeting().name+'\n'+a.filter(x=>!sel.value||(x.owner||'待分配')===sel.value).map(x=>(x.owner||'待分配')+' · '+(x.due||'日期待定')+'　'+x.title+' / '+(x.deliverable||'交付物待定')).join('\n');Q('button',box).textContent='复制交接单'}
watch('.kpis',paint);sel.onchange=paint;Q('button',box).onclick=async e=>{try{await navigator.clipboard.writeText(Q('textarea',box).value);e.target.textContent='已复制'}catch{Q('textarea',box).select()}}


let rows=document.createElement('article');box.append(rows)
function grid(){let a=curMeeting().actions.filter(x=>!x.done&&(!sel.value||(x.owner||'待分配')===sel.value)).sort((a,b)=>(a.due||'末').localeCompare(b.due||'末'));rows.innerHTML=(a.length?'<div class="dueSummary">'+new Set(a.map(x=>x.owner).filter(Boolean)).size+' 位负责人　/　'+a.length+' 项待交付　·　'+a.filter(x=>!x.due||!x.owner||!x.deliverable).length+' 项信息待补</div>':'')+a.map(x=>'<div class="handoff"><strong>'+esc33(x.owner||'待分配')+'</strong><time>'+esc33(x.due||'日期待定')+'</time><span>'+esc33(x.title)+'<small>'+esc33(x.deliverable||'交付物待定')+'</small></span></div>').join('')||'待办已全部完成'}
watch('.kpis',grid);sel.addEventListener('change',grid)

})()