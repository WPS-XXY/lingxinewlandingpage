document.querySelector('.cover-title').insertAdjacentHTML('beforebegin','<div class="folio">'+['jin','mu','shui','huo','tu'].map((s,i)=>'<img alt="" style="animation-delay:-'+i+'s" src="assets/obj-'+s+'.png">').join('')+'</div>')
document.querySelector('.oracle-note').textContent='「金」看金文，木、水、火、土看甲骨文。这里是简化示意，书写请看楷体范字。'

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let timers=[];function chant(l){timers.forEach(clearTimeout);all('.heard,.reading').forEach(e=>e.classList.remove('heard','reading'));l.classList.add('reading');let wait=0;for(let r of l.children){if(r.localName==='ruby')timers.push(setTimeout(()=>r.classList.add('heard'),wait));wait+=r.localName==='ruby'?490:310}}all('.verse-line').forEach(l=>{l.title='点这一行，跟着节奏读';l.onclick=e=>{e.stopPropagation();chant(l)}});new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))chant($('.verse-line'))}).observe($('.verse-line'))
})()
;(()=>{
const names=['jin','mu','shui','huo','tu'],glyphs='金木水火土',ink=['#a36720','#216248','#235991','#ac3825','#735036'],notes=['两边的小点，像两块金属饼。','上面像枝，下面像根，竖着的是树干。','中间一笔像水流，两旁的短笔像水滴。','火焰往上蹿。找一找，中间的火苗在哪里？','一横像地面，上面像隆起的土堆。']
const cover=document.querySelector('.cover')
cover.insertAdjacentHTML('beforeend','<div class="scroll">'+names.map((k,i)=>'<button style="--k:'+i+';--ink:'+ink[i]+'"><svg viewBox="0 0 100 100"><use href="#gu-'+k+'"/></svg><b>'+glyphs[i]+'</b></button>').join('')+'</div>')
const d=document.createElement('dialog');d.id='readOld';document.body.append(d)
function open(i){d.style.setProperty('--ink',ink[i]);d.innerHTML='<button class="leave">返回课堂 ×</button><h2>从古字读到今天</h2><article><img src="assets/obj-'+names[i]+'.png"><svg viewBox="0 0 100 100"><use href="#gu-'+names[i]+'"/></svg><b>'+glyphs[i]+'</b></article><p>'+notes[i]+'</p><small>'+(i?'甲骨文':'金文')+'字形为教学简图　·　字义参考香港中文大学《汉语多功能字库》</small>';d.querySelector('button').onclick=()=>d.close();d.showModal()}
d.onkeydown=e=>e.stopPropagation()
document.querySelectorAll('.scroll button,.zi-gu-wrap').forEach((e,i)=>{e.tabIndex=0;e.style.cursor='pointer';e.onclick=()=>open(i%5);e.onkeydown=t=>{if(t.key==='Enter'){t.preventDefault();t.stopPropagation();open(i%5)}}})
document.querySelectorAll('.oracle-item').forEach((el,i)=>{el.style.setProperty('--ink',ink[i]);let b=el.querySelector('button');el.querySelector('.oracle-old').onclick=()=>b.click();b.addEventListener('click',()=>{document.querySelector('.oracle-note').textContent=glyphs[i]+'　·　'+notes[i]})})
document.querySelectorAll('.zi-card').forEach((e,i)=>e.style.setProperty('--ink',ink[i]))
})()
