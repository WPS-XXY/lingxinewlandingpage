(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.focus-grid','');let order=0;watch('#focusSignedAmount',function render(){let list=window.deals33().filter(x=>x.stage!=='signed').sort((a,b)=>order?b.amount-a.amount:a.updatedAt.localeCompare(b.updatedAt)).slice(0,3);box.innerHTML='<strong>未签约商机<br><select aria-label="跟进顺序"><option>最久未更新</option><option>金额最高</option></select><small>所列合计 '+money(list.reduce((a,x)=>a+x.amount,0))+' 万元</small></strong>'+(list.map(x=>'<button><b>'+esc33(x.company)+'</b><span>'+money(x.amount)+' 万元 ↗</span><i class="dealShare" style="width:'+Math.max(0,x.amount/Math.max(...list.map(t=>t.amount),1)*100)+'%"></i><small>'+esc33(x.owner)+' · 上次跟进 <time>'+esc33(x.updatedAt)+'</time></small></button>').join('')||'暂无待跟进商机');let s=Q('select',box);s.selectedIndex=order;s.onchange=()=>{order=s.selectedIndex;render();Q('select',box).focus()};A('button',box).forEach((b,i)=>b.onclick=()=>window.drawer33(list[i].id))})


})()