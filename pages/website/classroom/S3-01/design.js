;(()=>{const d=document.createElement('dialog');d.style='max-width:1100px;margin:auto;padding:38px';document.body.append(d);d.innerHTML='<button style="float:right;padding:12px">关闭</button>'+document.querySelectorAll('.page')[1].innerHTML+[...document.querySelectorAll('.page .tip')].map(x=>'<p>'+x.innerHTML+'</p>').join('');d.firstChild.onclick=()=>d.close();let b=document.createElement('button');b.textContent='教师备注';b.style='position:fixed;right:28px;top:15px;z-index:8;padding:7px 15px;cursor:pointer';document.body.append(b);b.onclick=()=>d.showModal();d.onkeydown=e=>e.stopPropagation()
const cards=[...document.querySelectorAll('.qcard')],bar=document.createElement('div');bar.className='pick';document.querySelector('#qlist').before(bar);cards.forEach((c,i)=>{let k=document.createElement('button');bar.append(k);k.textContent=i+1;k.onclick=()=>cards.forEach((x,j)=>{x.style.display=i===j?'':'none';bar.children[j].style.background=i===j?'#ffb573':'#e2e5ee'})});bar.firstChild.click()})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let v=$('svg[aria-label^="子集"]');if(!v)return;v.setAttribute('viewBox','0 0 320 245');let label=v.querySelector('text:last-of-type'),dot=v.querySelector('circle:last-of-type');label.setAttribute('x',160);label.setAttribute('y',231);label.setAttribute('font-size',18);label.textContent='点图移动 x　·　x∈B 且 x∉A';v.onclick=e=>{let {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(v.getScreenCTM().inverse());if(y>206)return;let a=Math.hypot(x-132,y-105),b=Math.hypot(x-165,y-105);if(Math.abs(a-48)<3||Math.abs(b-92)<3)return;dot.setAttribute('cx',x);dot.setAttribute('cy',y);label.textContent=(a<48?'x∈A':'x∉A')+'　且　'+(b<92?'x∈B':'x∉B')}
})()


document.querySelector('.page.cover').insertAdjacentHTML('beforeend','<svg class="vennIntro" viewBox="0 0 500 360"><circle cx="176" cy="170" r="141" fill="#3e6fe1"/><circle cx="324" cy="170" r="141" fill="#fa7255"/><path class="shared" d="M250 50A141 141 0 0 1 250 290A141 141 0 0 1 250 50"/><g text-anchor="middle" fill="white"><text x="100" y="121">A</text><text x="400" y="121">B</text><text x="132" y="200">1</text><text x="250" y="180" fill="#172252">2</text><text x="368" y="200">3</text></g></svg>')


;(()=>{
const nav=[...document.querySelectorAll('.pick button')],qs=[...document.querySelectorAll('#qlist .qcard')];
const sync=()=>qs.forEach((q,i)=>{const b=nav[i];if(!b)return;
b.setAttribute('aria-current',String(q.style.display!=='none'));
const done=q.classList.contains('locked'),correct=q.classList.contains('right');
b.dataset.verdict=done?(correct?'yes':'no'):'';
b.textContent=(i+1)+(done?(correct?' ✓':' ×'):'')});
new MutationObserver(sync).observe(document.querySelector('#qlist'),{subtree:true,attributes:true,attributeFilter:['style','class']});sync()
})()
