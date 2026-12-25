(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.formula','<b>价目表　/　查单价要返回哪一列？</b><div></div><code></code><output></output>'),data=[['A　编号','B　商品','C　单价'],...priceList.slice(0,3).map(item=>[item.code,item.name,item.price+' 元'])],r=1,c=3
Q('div',box).innerHTML=data.flat().map(x=>'<button>'+x+'</button>').join('')
let explain=document.createElement('div');explain.className='lookupSteps';box.append(explain)
function calc(){explain.textContent=data[r][0]+' → 第 '+c+' 列（'+data[0][c-1]+'）→ '+data[r][c-1];A('button',box).forEach((b,i)=>{b.classList.toggle('active',i===r*3+c-1||i===c-1||i===r*3);b.onclick=()=>{r=Math.floor(i/3)||r;c=i%3+1;calc()}});A('button',box).forEach((btn,i)=>{
  btn.classList.toggle('lookup',i===r*3)
  btn.classList.toggle('return-col',i%3===c-1)
  btn.classList.toggle('match',i===r*3+c-1)
})
Q('code',box).innerHTML='=VLOOKUP(<b>"'+data[r][0]+'"</b>,价目表!A:C,<i>'+c+'</i>,0)' ;Q('output',box).textContent=data[r][c-1]+'　'+(c===3?'正确，最后的 0 表示精确匹配':'这是'+data[0][c-1]+'，第 3 列才是单价')}calc()


box.insertAdjacentHTML('beforeend','<label class="line">数量 <input type="number" min="1" max="9999" value="5"><b></b></label>')
let qty=Q('input',box);function line(){Q('.line b',box).textContent=c!==3?'选中单价后计算小计':qty.value&&qty.validity.valid?data[r][1]+' · 小计 '+parseInt(data[r][2])*qty.value+' 元':'请输入 1 至 9999 的整数'}
box.addEventListener('click',line);qty.oninput=line;line();Q('input',box).ariaLabel='订单数量'

})()