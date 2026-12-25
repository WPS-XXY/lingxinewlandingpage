(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let cities=window.city33,box=panel('.overview-grid','<b>单店月营收<br>万元 / 网点</b>'+('<article><select aria-label="城市">'+cities.map(x=>'<option>'+x.name+'</option>').join('')+'</select><strong></strong><button></button><small></small><i></i></article>').repeat(2)+'<output></output>');A('select',box)[1].selectedIndex=1;function calc(){let v=A('article',box).map(d=>{let x=cities[Q('select',d).selectedIndex];Q('strong',d).textContent=(x.revenue/x.branches).toFixed(1);Q('button',d).textContent=x.manager+' · '+x.branches+' 店 ↗';Q('button',d).onclick=()=>window.loc33(x.id,true);Q('small',d).textContent='单店 '+money(Math.round(x.orders/x.branches))+' 单 · '+(x.orders?'单均 '+money(Math.round(x.revenue*10000/x.orders))+' 元':'暂无订单');return x.revenue/x.branches});A('i',box).forEach((el,i)=>el.style.width=v[i]/Math.max(...v)*100+'%');Q('output',box).textContent='相差 '+Math.abs(v[0]-v[1]).toFixed(1)+' 万元'}box.onchange=e=>{let other=A("select",box).find(x=>x!==e.target);if(other.value===e.target.value)other.selectedIndex=(other.selectedIndex+1)%cities.length;calc()};calc()


})()