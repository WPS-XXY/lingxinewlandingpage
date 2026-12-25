(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

const box=panel('.hero','')
watch('.list-panel',()=>{let s=SCENES[curScene],list=s.items.filter(x=>x.status!=='ready')
box.innerHTML='<div><small>'+esc33(s.org)+'</small><h1>'+esc33(s.name)+'材料核对</h1>已齐 '+(s.items.length-list.length)+' / '+s.items.length+'　截止 '+esc33(s.due)+'</div><div class="queue">'+['missing','review'].map((k,i)=>'<b>'+['需要补交','需要核对'][i]+'</b><p class="row33">'+(list.filter(x=>x.status===k).map(x=>'<button data-id="'+x.id+'">'+esc33(x.name)+'</button>').join('')||'已处理')+'</p>').join('')+'</div>'})
box.onclick=e=>{let id=e.target.dataset.id;if(!id)return;let item=SCENES[curScene].items.find(x=>x.id===id);let info=Q('output',box)||box.lastElementChild.appendChild(document.createElement('output'));info.textContent=item.req}


watch('.list-panel',()=>{
 let s=SCENES[curScene],a=s.items.filter(x=>x.status!=='ready'),host=box.firstElementChild
 let d=document.createElement('div');host.append(d)
 let track=document.createElement('div');track.className='fileTabs'
 for(const x of s.items){let tab=document.createElement('i');tab.title=x.name;tab.dataset.state=x.status;track.append(tab)}
 d.before(track)
 let hint=document.createElement('output');hint.textContent=a.length?'先看要求 · '+a[0].name+'：'+a[0].req:'材料已全部核对，可整理归档';Q('.queue',box).append(hint)
 d.innerHTML='<button class="note">整理补件通知　↗</button><textarea aria-label="补件通知" hidden readonly></textarea>'
 let t=Q('textarea',d);t.value=s.name+'材料核对\n'+(a.length?'请在'+s.due+'前处理以下材料：\n'+a.map((x,i)=>(i+1)+'. '+(x.status==='missing'?'补交':'核对')+x.name+'：'+x.req).join('\n'):'材料已齐，谢谢配合。')
 Q('button',d).onclick=()=>{t.hidden=!t.hidden;if(!t.hidden)t.select()}
})
box.addEventListener('click',e=>{if(e.target.dataset.id)A('.queue button',box).forEach(b=>b.setAttribute('aria-pressed',b===e.target))})

})()