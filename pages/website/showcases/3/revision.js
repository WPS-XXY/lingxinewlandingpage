(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.metric-band','<div class="row33"><strong>实盘核对</strong><small>实盘数保存在此浏览器，不改账面库存</small><output></output><button>导出盘点表</button></div><div class="shelf"></div>'),counts={}
try{counts=JSON.parse(localStorage.stockCount33||'{}')||{}}catch{}
let reset=document.createElement('button');reset.textContent='重置实盘';Q('.row33',box).append(reset)
reset.onclick=()=>{if(!confirm('清空实盘数？账面库存不变。'))return;counts={};A('input',box).forEach(e=>e.value='');update();localStorage.removeItem('stockCount33')}
function update(){let total=0,diff=0;assets.forEach((x,i)=>{let n=counts[x.id],delta=n-x.qty;Q('em',box.children[1].children[i]).textContent=n==null?'待盘':delta===0?'相符':delta>0?'多 '+delta:'少 '+(-delta);if(n!=null){total++;if(delta)diff++}});box.style.setProperty('--count',100*total/(assets.length||1)+'%')
 Q('output',box).textContent='待盘 '+(assets.length-total)+' 项　已盘 '+total+' / '+assets.length+'　差异 '+diff+' 项'}
watch('#tableScroll',()=>{box.lastElementChild.innerHTML=assets.map(x=>'<label><span>'+esc33(x.name)+'<small>账面 '+x.qty+' 件 · <em></em></small></span><input type="number" min="0" placeholder="实盘" data-id="'+esc33(x.id)+'" value="'+(counts[x.id]??'')+'"></label>').join('');update()})
box.oninput=e=>{if(e.target!==filter)counts[e.target.dataset.id]=e.target.validity.valid&&e.target.value!==''?+e.target.value:null;update();try{localStorage.stockCount33=JSON.stringify(counts)}catch{Q('output',box).textContent+=' · 未能保存，请导出'}}
Q('button',box).onclick=()=>{let a=document.createElement('a');a.download='办公资产盘点.csv';a.href=URL.createObjectURL(new Blob(['\ufeff资产编号,账面数量,实际数量,差异\n'+assets.map(x=>[x.id,x.qty,counts[x.id]??'',counts[x.id]==null?'':counts[x.id]-x.qty].join(',')).join('\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}


let filter=document.createElement('select');filter.ariaLabel='盘点状态';filter.innerHTML='<option>全部资产</option><option>只看差异</option><option>尚未盘点</option>';Q('.row33',box).append(filter)
function mark(){let visible=0;A('.shelf label',box).forEach((el,i)=>{let n=counts[assets[i].id],diff=n!=null&&n!==assets[i].qty;el.dataset.diff=diff;el.hidden=filter.selectedIndex===1?!diff:filter.selectedIndex===2&&n!=null;if(!el.hidden)visible++});box.lastElementChild.dataset.empty=visible?'':'没有符合条件的资产'}
filter.onchange=mark;watch('.shelf',()=>{if(!box.contains(document.activeElement))mark()});box.addEventListener('focusout',()=>setTimeout(mark,30));reset.addEventListener('click',mark)
box.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){let a=A('label:not([hidden]) input',box);a[a.indexOf(e.target)+1]?.focus()}}

})()