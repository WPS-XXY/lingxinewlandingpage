;(()=>{let b=document.createElement('button');b.className='tool';b.textContent='回到正面';b.onclick=()=>flyCamera(CAM_PRESETS.front,480);document.querySelector('.toolbar').append(b);if(location.search)setTimeout(()=>document.querySelector('[data-mode=demo]').click(),3800)})()
;(()=>{const d=document.createElement('dialog'),b=document.createElement('button');b.className='tool';b.textContent='知识点';document.querySelector('.toolbar').append(b);document.body.append(d);d.style='margin:auto;padding:35px;max-width:850px;border:0';d.append(document.querySelector('.knowledge'));d.firstChild.style.display='block';d.insertAdjacentHTML('beforeend','<button class="tool">关闭</button>');d.lastChild.onclick=()=>d.close();b.onclick=()=>d.showModal()})()
;(()=>{
 const d=document.createElement('dialog');document.body.append(d)
 d.id='zoomView';d.innerHTML='<button class="tool">返回搭建</button><h2></h2><canvas width="760" height="500"></canvas><p></p>'
 d.firstChild.onclick=()=>d.close();d.onkeydown=e=>e.stopPropagation()
 for(let card of document.querySelectorAll('.view-card')){
 let h=card.querySelector('h4'),name=h.innerText;h.textContent=name+' ↗';card.tabIndex=0;card.role='button';card.setAttribute('aria-label','放大'+name)
 card.onclick=()=>{d.querySelector('h2').textContent=name;d.showModal()
 const g=d.querySelector('canvas').getContext('2d'),src=card.querySelector('canvas')
 function redraw(){if(!d.open)return;let k=Math.min(760/src.width,500/src.height);g.clearRect(0,0,760,500);g.drawImage(src,(760-src.width*k)/2,(500-src.height*k)/2,src.width*k,src.height*k);d.lastChild.textContent=card.querySelector('.why').textContent+'　'+card.querySelector('.dim').textContent;requestAnimationFrame(redraw)}redraw()}
 card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}}
 }
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
;['front','top','left','iso'].forEach((k,i)=>{let col=['#bd501a','#207457','#2662a2','#183550'][i];$('#vc-'+k)?.style.setProperty('--tone',col);let b=document.createElement('button');b.textContent=['正面','上面','左面','斜视'][i];b.style.background=col;b.onclick=()=>flyCamera(CAM_PRESETS[k],580);$('.stage-head').append(b)})
})()
