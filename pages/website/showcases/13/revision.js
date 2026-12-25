(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('#kpis','');let asc=true;watch('#tableBody',function render(){let sums=new Map;for(let x of window.rows33()){let a=sums.get(x.region.short)||[0,0];a[0]+=x.rev;a[1]+=x.np;sums.set(x.region.short,a)}
let rows=Array.from(sums,([name,[rev,np]])=>[name,rev?np/rev*100:0]).sort((a,b)=>a[1]-b[1]);if(!asc)rows.reverse();let sums2=[...sums.values()],mean=100*sums2.reduce((v,x)=>v+x[1],0)/(sums2.reduce((v,x)=>v+x[0],0)||1);box.innerHTML='<strong>整体净利率 '+mean.toFixed(1)+'%<br><select aria-label="净利率排序"><option>从低到高</option><option>从高到低</option></select></strong>'+rows.map(([n,v])=>'<button>'+esc33(n)+'<b>'+v.toFixed(1)+'%</b><small>较整体 '+(Math.abs(v-mean)<.05?'0.0':(v>mean?'+':'')+(v-mean).toFixed(1))+' 个百分点</small><i style="width:'+Math.min(100,Math.abs(v)*2)+'%"></i></button>').join('')+'<button>全部区域 ↗</button>';let sort=Q('select',box);sort.selectedIndex=+!asc;sort.onchange=()=>{asc=!asc;render();Q('select',box).focus()};A('button',box).forEach((b,i)=>b.onclick=()=>{let f=A('#regionFilter button').find(x=>x.textContent===rows[i]?.[0])||Q('#regionFilter button');f.click();jump(Q('#regionFilter'))})})


})()