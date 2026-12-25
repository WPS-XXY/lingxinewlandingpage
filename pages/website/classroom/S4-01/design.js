document.body.insertAdjacentHTML('beforeend',`<svg class="solar" viewBox="0 0 700 700"><defs><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="6" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="23"/><feBlend in2="noise" mode="multiply"/></filter><radialGradient id="gas" cx=".4" cy=".4" r=".6"><stop stop-color="#fff8a3"/><stop offset=".76" stop-color="#ffad28"/><stop offset=".96" stop-color="#ff5109"/><stop offset="1" stop-color="#ffdb7f"/></radialGradient><clipPath id="disk"><circle cx="350" cy="350" r="270"/></clipPath></defs><circle cx="350" cy="350" r="271" fill="url(#gas)"/><g clip-path="url(#disk)"><circle cx="350" cy="350" r="273" fill="url(#gas)" filter="url(#f)"/></g><circle cx="350" cy="350" r="310" stroke="#ffbe6877" stroke-dasharray="2 8" fill="none"/></svg>`)
;(()=>{
const stage=document.querySelector('.stage')
function fit(){
 stage.style.zoom=1
 const available=document.querySelector('.control-bar').getBoundingClientRect().top-stage.getBoundingClientRect().top-14
 if(stage.offsetHeight>available)stage.style.zoom=available/stage.offsetHeight
}
new MutationObserver(fit).observe(stage,{subtree:true,attributes:true,attributeFilter:['class','hidden']})
fit()
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
all('.quote-text mark,.big-number-card').forEach(m=>{m.title='点击遮住或显示关键词';m.onclick=e=>{e.stopPropagation();m.classList.toggle('masked')}});$('#btnReset').addEventListener('click',()=>all('.masked').forEach(m=>m.classList.remove('masked')))
})()
