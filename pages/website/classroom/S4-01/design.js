document.body.insertAdjacentHTML('beforeend','<figure class="solar"><img src="sdo.jpg" alt="太阳动力学天文台拍摄的日冕"><figcaption>太阳日冕　·　极紫外 171 Å 伪彩色影像　<a href="https://sdo.gsfc.nasa.gov/data/" target="_blank" rel="noopener">NASA / SDO · AIA ↗</a></figcaption></figure>')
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
