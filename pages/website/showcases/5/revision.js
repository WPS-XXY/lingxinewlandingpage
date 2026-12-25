(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

const box=panel('.metrics','<label>客户预算上限（元）<input type="number" min="0" value="50000"></label><span>含税报价　<strong></strong></span><meter></meter><output></output>')
function calc(){const gross=totals().gross,val=+Q('input',box).value;Q('strong',box).textContent='¥'+money(gross);Q('meter',box).max=val||1;Q('meter',box).value=gross;Q('output',box).textContent=val<=0?'输入预算上限':(val>=gross?'预算还剩 ':'超出预算 ')+'¥'+money(Math.abs(val-gross))}
let adjust=document.createElement('button');adjust.className='primary33';box.append(adjust)
function assess(){calc();let cap=+Q('input',box).value,{gross,cost,net}=totals();adjust.hidden=!(cap>0&&gross>cap);let factor=cap/gross,loss=net*factor<cost;adjust.disabled=loss;adjust.textContent=loss?'预算低于成本，请调整行项':'按比例降价 '+money((1-factor)*100)+'%';adjust.onclick=()=>{pushHistory('按预算调整折扣');for(let x of picked())x.discount=Math.ceil((100-(100-x.discount)*factor)*100)/100;renderAll()}}
watch('.metrics',assess);box.oninput=assess


let ribbon=document.createElement('section');ribbon.className='costRibbon';Q('meter',box).after(ribbon)
watch('.metrics',()=>{let x=totals(),a=[x.cost,x.profit,x.tax],c=['#dfb688','#9dd4ba','#ee8c79'];ribbon.innerHTML='<header class="marginRate">未税毛利率　'+(x.cost+x.profit>0?(100*x.profit/(x.cost+x.profit)).toFixed(1)+'%':'—')+'</header><div>'+a.map((v,i)=>'<i style="background:'+c[i]+';width:'+Math.max(0,v)/(x.gross||1)*100+'%"></i>').join('')+'</div>'+a.map((v,i)=>'<small style="color:'+c[i]+'">'+['成本','毛利','税额'][i]+' ¥'+money(v)+'</small>').join('')})

})()