(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let shelf=panel('.hero-copy','','beforeend'),all=window.QINGTENG_RESOURCES
function fill(){let prev=all.find(x=>x.id===localStorage.lastRead33),items=[...new Set([prev,...Array.from(new Map(all.map(x=>[x.category,x])).values())].filter(Boolean))].slice(0,3);shelf.innerHTML=items.map(x=>'<button><small>'+(prev===x?'继续阅读':x.subject+' · '+x.typeLabel)+'</small>'+x.title+'</button>').join('');A('button',shelf).forEach((b,i)=>b.onclick=()=>window.book33(items[i].id))}fill();window.addEventListener('read33',fill)


let filter=document.createElement('select');filter.className='subject33';filter.ariaLabel='按学科找书';filter.add(new Option('精选与最近阅读',''));for(let v of new Set(all.map(x=>x.subject)))filter.add(new Option(v,v));shelf.before(filter);let label=document.createElement('span');label.className='bookCount';filter.after(label)
function countBooks(){let books=all.filter(x=>!filter.value||x.subject===filter.value);label.textContent=books.length+' 份 / 共 '+books.reduce((sum,x)=>sum+Number(x.pageCount||0),0)+' 页'}
const detail=document.createElement('p');detail.id='shelfNote';shelf.after(detail)
function readNote(el){let x=all.find(x=>el?.textContent.endsWith(x.title));detail.textContent=x?x.pageCount+' 页　/　'+x.summary:''}
for(let ev of ['focusin','pointerover'])shelf.addEventListener(ev,e=>readNote(e.target.closest('button')||shelf.firstChild))
new MutationObserver(()=>readNote(shelf.firstChild)).observe(shelf,{childList:true});readNote(shelf.firstChild)
countBooks();filter.onchange=()=>{countBooks();if(!filter.value)return fill();let list=all.filter(x=>x.subject===filter.value);shelf.innerHTML=list.slice(0,3).map(x=>'<button><small>'+x.typeLabel+' · '+x.pageCount+' 页</small>'+x.title+'</button>').join('');A('button',shelf).forEach((b,i)=>b.onclick=()=>window.book33(list[i].id))};window.addEventListener('read33',()=>filter.value='')

})()