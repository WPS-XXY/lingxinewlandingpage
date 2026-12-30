;(()=>{let d=document.createElement('dialog');document.body.append(d);d.style='margin:auto;padding:44px;background:#fff6df;border:0;font:23px/2 system-ui';d.innerHTML='<button class="btn" style="float:right">返回</button><h2>随堂练习</h2>';d.firstChild.onclick=()=>d.close();let b=document.createElement('button');b.className='btn dark';b.textContent='练一练';document.querySelector('.tabs').after(b);b.onclick=()=>d.showModal();d.onkeydown=e=>e.stopPropagation();for(let [q,a,h] of [['−3² + 4',-5,'先算 3²，再取相反数'],['(−3)² − 4',5,'负数的平方是正数'],['18 ÷ (−3) × 2',-12,'乘除从左到右'],['6 − [2 − (−3)]',1,'先算 2 + 3']]){let f=document.createElement('form');d.append(f);f.innerHTML=q+' = <input required type="number" style="width:95px;font:inherit"> <button class="btn">核对</button> <output></output>';f.onsubmit=e=>{e.preventDefault();f.lastChild.textContent=+f.firstElementChild.value===a?'正确！':h}}if(location.search)document.querySelector('#btnPlay').click()})()
;(()=>{let d=document.createElement('dialog');d.style='margin:auto;padding:32px;max-width:1060px';d.innerHTML='<button class="btn">返回</button>';document.body.append(d);d.append(document.querySelector('.notes'),document.querySelector('footer'));let b=document.createElement('button');b.className='btn';b.textContent='易错点';document.querySelector('.tabs').after(b);b.onclick=()=>d.showModal();d.firstChild.onclick=()=>d.close();d.onkeydown=e=>e.stopPropagation()})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);})()

;document.querySelectorAll('dialog form').forEach(f=>{
const input=f.querySelector('input'),out=f.querySelector('output');
out.setAttribute('aria-live','polite');
f.addEventListener('submit',()=>f.dataset.ok=out.value==='正确！'?'yes':'no');
input.oninput=()=>{out.value='';delete f.dataset.ok}
})
