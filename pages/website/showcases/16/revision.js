(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.kpi-strip','');let mode=0;watch('.kpi-strip',function render(){let list=window.jobs33().filter(x=>x.status===(mode?'processing':'blocked'));if(mode)list=list.sort((a,b)=>String(a.due||'末').localeCompare(String(b.due||'末'))).slice(0,3);box.dataset.mode=mode;box.innerHTML=list.map(x=>'<button><small>'+(mode?esc33(x.due||"日期待定"):'阻塞 · '+esc33(x.due||'未排期'))+'　'+esc33(x.id)+'　<b>'+esc33(x.owner)+'</b>'+'　→</small>'+esc33(x.description)+'<br>'+esc33(x.impact||'')+'</button>').join('')||'当前范围内无匹配工单';box.insertAdjacentHTML('afterbegin','<label>调度优先级　'+list.length+' 项　<select><option>阻塞工单</option><option>处理中 · 最早到期三项</option></select></label>');let s=Q('select',box);s.selectedIndex=mode;s.onchange=()=>{mode=s.selectedIndex;render();if(!window.frameElement?.dataset.motionCover)Q('select',box).focus({preventScroll:true})};A('button',box).forEach((b,i)=>b.onclick=()=>{window.pick33(list[i].id);if(Q('#detailPanel')?.offsetWidth)jump(Q('#detailPanel'))})})


})()