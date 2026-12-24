(()=>{
const map=document.querySelector('#mapPanel'),btn=document.createElement('button');btn.className='expandMap';btn.textContent='放大地图';map.firstElementChild.append(btn);btn.onclick=()=>{btn.textContent=map.classList.toggle('wideMap')?'还原布局':'放大地图';window.dispatchEvent(new Event('resize'))}
})()