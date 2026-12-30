document.querySelector('.app').insertAdjacentHTML('beforeend','<div class=evap><b>湿衣服为什么能晾干？</b><br>蒸发在水面发生，常温下也能进行。沸腾时，水的内部和表面同时剧烈汽化。杯盖上的小水珠来自水蒸气遇冷液化。</div>')

if(location.search==='?cover'){
 const heat=()=>{document.querySelector('#btnReset').click();document.querySelector('#btnHeat').dispatchEvent(new PointerEvent('pointerdown'))}
 heat();setInterval(heat,27000)
}
;(()=>{
 const shelf=document.querySelector('.evap');shelf.innerHTML=''
 const d=document.createElement('dialog');d.className='life';document.body.append(d)
 for(const [image,title,question,answer,file,author,lic] of [
 ['drying','晾晒的衣服','没烧开，水也能蒸发吗？','在常温下，衣服表面的水也会蒸发，变成看不见的水蒸气。把衣服摊开能增大蒸发面积，通常干得更快。','Washing_Line,_Iceland.jpg','Drw25','by-sa'],
 ['window','窗上的水珠','关紧的窗，水珠从哪里来？','空气中的水蒸气接触冷玻璃，放热凝结成小水滴。冰杯外壁也会出现水珠，并不是杯子漏水。烧水时看到的白气也是细小的水滴。','Window_in_Ireland.jpg','Danielclauzier','by']
 ]){
 const b=document.createElement('button')
 const art='<img alt="" src="'+image+'.jpg">'
 b.innerHTML=art+'<span>'+title+' ↗</span>';shelf.append(b)
 b.onclick=()=>{
 d.innerHTML='<figure>'+art+'<figcaption><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:'+file+'">'+author+'</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/'+lic+'/3.0/">CC '+lic.toUpperCase()+' 3.0</a></figcaption></figure><article><button>返回实验</button><h2>'+question+'</h2><details><summary>看解释</summary><p>'+answer+'</p></details></article>'
 d.querySelector('button').onclick=()=>d.close();d.showModal()
 }
 }
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
svg($('#stage'),'<svg id="trace" viewBox="0 0 250 278"><text x="15" y="31" font-size="18" fill="#14416a">温度 / °C</text><path stroke="#abc1cf" d="M45 44V238H238M45 65H238M45 205H238" fill="none"/><g fill="#214469" font-size="16"><text x="10" y="70">100</text><text x="24" y="210">0</text><text x="160" y="263">时间 →</text></g><polyline stroke="#007888" stroke-width="3" fill="none"/><circle r="5" fill="#d45121"/></svg>');let data=[];$('#btnReset').addEventListener('click',()=>data=[]);setInterval(()=>{let t=Number($('#tempValue').textContent.replace('−','-'));if(!Number.isFinite(t))return;if(data.length===1&&t===data[0])return;data.push(t);if(data.length>240)data.shift();let x=i=>46+i*187/Math.max(55,data.length-1);$('#trace polyline').setAttribute('points',data.map((v,i)=>x(i)+','+(205-v*1.4)).join(' '));$('#trace circle').setAttribute('cx',x(data.length-1));$('#trace circle').setAttribute('cy',205-t*1.4)},180)
})()

;(()=>{
let title=document.querySelector('#infoTitle');
const sync=()=>title.parentNode.dataset.phase=/汽|气态|沸腾/.test(title.textContent)?'汽':/液态/.test(title.textContent)?'水':'冰';
new MutationObserver(sync).observe(title,{childList:true});sync()
})()
