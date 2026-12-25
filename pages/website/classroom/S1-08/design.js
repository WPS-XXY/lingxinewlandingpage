document.querySelector('.app').insertAdjacentHTML('beforeend','<div class=evap><b>湿衣服为什么能晾干？</b><br>蒸发在水面发生，常温下也能进行。沸腾时，水的内部和表面同时剧烈汽化。杯盖上的小水珠来自水蒸气遇冷液化。</div>')

if(location.search==='?cover'){
 const heat=()=>{document.querySelector('#btnReset').click();document.querySelector('#btnHeat').dispatchEvent(new PointerEvent('pointerdown'))}
 heat();setInterval(heat,27000)
}
;(()=>{
 const shelf=document.querySelector('.evap');shelf.innerHTML=''
 const d=document.createElement('dialog');d.className='life';document.body.append(d)
 for(let [title,shape,copy] of [
 ['晾干的衬衫','<circle cx="170" cy="30" r="24" fill="#f9b20e"/><path d="M95 22C80 7 109 4 103 17L68 37H140L95 22" fill="none" stroke="#754d2c" stroke-width="3"/><path d="M75 26L40 49L56 70L73 61V105H130V61L145 70L162 49L125 26Q100 57 75 26" fill="#188eb4"/><path d="M73 96H130M73 84H130" stroke="#80d9e9" stroke-width="6"/>','湿衣服里的水没有烧开，为什么也能变干？水在常温下就会从表面蒸发，变成看不见的水蒸气。把衣服摊开，通常干得更快。'],
 ['杯外的水珠','<path d="M60 14H140L132 105H68Z" fill="#f9ffff" stroke="#184e6e" stroke-width="4"/><path d="M66 45H134L127 100H73Z" fill="#57bade"/><path d="M90 35L110 24L121 48L101 57Z" fill="white"/><g class="drops" fill="#137da4"><circle cx="63" cy="52" r="6"/><circle cx="137" cy="68" r="7"/><circle cx="84" cy="74" r="5"/></g>','杯子没有漏水，杯壁外的小水珠从哪儿来？空气中的水蒸气碰到冰冷的杯壁，放热凝结成液态水。烧水时看到的白气也是细小的水滴。']
 ]){let b=document.createElement('button');let art='<svg viewBox="0 0 200 120">'+shape+'</svg>';b.innerHTML=art+title+' ↗';shelf.append(b);b.onclick=()=>{d.innerHTML='<button>返回实验</button><h2>'+title+'</h2>'+art+copy;d.firstChild.onclick=()=>d.close();d.showModal()}}
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
svg($('#stage'),'<svg id="trace" viewBox="0 0 250 278"><text x="15" y="31" font-size="18" fill="#14416a">温度 / °C</text><path stroke="#abc1cf" d="M45 44V238H238M45 65H238M45 205H238" fill="none"/><g fill="#214469" font-size="16"><text x="10" y="70">100</text><text x="24" y="210">0</text><text x="160" y="263">时间 →</text></g><polyline stroke="#007888" stroke-width="3" fill="none"/><circle r="5" fill="#d45121"/></svg>');let data=[];$('#btnReset').addEventListener('click',()=>data=[]);setInterval(()=>{let t=Number($('#tempValue').textContent.replace('−','-'));if(!Number.isFinite(t))return;if(data.length===1&&t===data[0])return;data.push(t);if(data.length>240)data.shift();let x=i=>46+i*187/Math.max(55,data.length-1);$('#trace polyline').setAttribute('points',data.map((v,i)=>x(i)+','+(205-v*1.4)).join(' '));$('#trace circle').setAttribute('cx',x(data.length-1));$('#trace circle').setAttribute('cy',205-t*1.4)},180)
})()
