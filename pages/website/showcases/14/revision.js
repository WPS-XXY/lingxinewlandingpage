(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.kpi-grid','');watch('#storeComparison',()=>{let a=window.sales33().sort((a,b)=>a.d-b.d),max=Math.max(1,...a.map(x=>Math.abs(x.d)));box.innerHTML='<strong>各店营业额<br>较上期合计<b>'+money(a.reduce((n,x)=>n+x.d,0))+' 元</b><small>'+a.filter(x=>x.d>0).length+' 店增长 · '+a.filter(x=>x.d<0).length+' 店回落</small></strong>'+a.map(x=>'<button class="'+(x.d<0?'decline':'gain')+'">'+x.b.name+'<b>'+(x.d>0?'+':'')+money(x.d)+' 元</b><i style="background:'+(x.d<0?'#b84132':'#1c7c61')+';width:'+Math.abs(x.d)/max*50+'%;margin-left:'+(x.d<0?50-Math.abs(x.d)/max*50:50)+'%"></i></button>').join('');A('button',box).forEach((b,i)=>b.onclick=()=>{let s=Q('#storeSelect');s.value=a[i].b.id;s.dispatchEvent(new Event('change',{bubbles:true}))})})


})()