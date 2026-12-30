if(location.search)setTimeout(()=>document.querySelector("#btnPlay")?.click(),900)
if(location.search){let n=0;setInterval(()=>goTo(n=++n%5),3800)}
;(()=>{
 let d=document.createElement('dialog'),b=document.createElement('button')
 b.className='ctl';b.textContent='并排比较';document.querySelector('#stepReadout').before(b);document.body.append(d);d.id='pieces'
 d.innerHTML='<button class="ctl">返回切拼</button><h2>切得越细，弧边会怎样？</h2><p>同一个圆，分别切成 8、16、32 和 64 份。拖动滑块，把两排扇形拼起来。</p><svg viewBox="0 0 1100 490"></svg><label>分开　<input aria-label="拼合程度" type="range" min="0" max="100" value="100">　拼合</label>'
 let slider=d.querySelector('input'),anim
 function draw(t){d.querySelector('svg').innerHTML=[8,16,32,64].map((n,i)=>{
 let a=Math.PI/n,r=136,x=r*Math.sin(a),h=r*Math.cos(a),y=188+242*Math.floor(i/2),u=52+i%2*550
 return '<g transform="translate('+u+' '+y+')"><text y="-160" fill="#722f45" font-size="23" font-weight="bold">'+n+' 份</text>'+Array.from({length:n},(_,j)=>'<path transform="translate('+(x*(j+1))+' '+(j%2?-h-27*(1-t):27*(1-t))+') rotate('+(j%2?180:0)+')" d="M0 0 L'+(-x)+' '+(-h)+' A136 136 0 0 1 '+x+' '+(-h)+'Z" fill="'+(j%2?'#843b5f':'#ffad3c')+'" stroke="#fff5da" stroke-width="1"/>').join('')+'</g>'
 }).join('')}
 slider.oninput=()=>{cancelAnimationFrame(anim);draw(slider.value/100)}
 b.onclick=()=>{d.showModal();let start=performance.now();function step(now){let t=Math.min(1,(now-start)/1800);slider.value=t*100;draw(t);if(t<1)anim=requestAnimationFrame(step)}anim=requestAnimationFrame(step)}
 d.querySelector('button').onclick=()=>d.close();d.onkeydown=e=>e.stopPropagation();d.onclose=()=>cancelAnimationFrame(anim)
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
function half(){ $('#halfArc')?.remove();if(!/^第 1 /.test($('#stepReadout').textContent))return;svg($('#board'),'<g id="halfArc" transform="translate(730 310)" fill="#742341" text-anchor="middle"><path d="M-105 0A105 105 0 0 1 105 0" stroke="#b43142" stroke-width="10" fill="none"/><path stroke="#b43142" stroke-width="10" d="M-165 60H165" stroke-dasharray="330"><animate attributeName="stroke-dashoffset" values="330;0;0" dur="3s" repeatCount="indefinite"/></path><text y="125" font-size="26">半圈弧有多长？</text></g>')}half();new MutationObserver(half).observe($('#stepReadout'),{childList:true})
})()

;(()=>{
const range=document.querySelector('#pieces input'),out=document.createElement('output');
range.parentNode.append(out);out.style='display:inline-block;width:104px;font-variant-numeric:tabular-nums;color:#a42f35';
const sync=()=>out.value=range.value+'%';range.addEventListener('input',sync);sync()
})()
