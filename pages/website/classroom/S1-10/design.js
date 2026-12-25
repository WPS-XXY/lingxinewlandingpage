document.querySelectorAll('svg.scene').forEach((svg,i)=>{
const id='ocean'+i
svg.querySelector('.sea').insertAdjacentHTML('beforebegin',`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#20b6bd"/><stop offset="1" stop-color="#085179"/></linearGradient></defs><g class="islands"><path fill="#689997" d="M0 345L0 317 65 292 122 325 145 333 204 347M425 347Q545 265 628 289T816 224L880 252 1000 183V348Z"/><path fill="#245e5c" d="M453 348Q589 299 667 315T817 284L902 308 1000 264V350Z"/><g fill="#fff7da"><path d="M720 345V302H778V345M792 345V313H832V345M857 345L862 257H881L888 345Z"/><path fill="#ce6241" d="M711 303L746 278 787 303M785 314L810 294 839 314M853 258L871 239 890 258M860 283H883V298H860Z"/></g><path d="M133 332h73l-13 12h-48Z" fill="#174463"/><path d="M168 328v-64l-33 64Z" fill="#fff"/><path d="M172 328v-50l27 50Z" fill="#f38054"/></g>`)
svg.querySelector('.sea').style.fill='url(#'+id+')'
})
if(location.search)setInterval(()=>document.querySelector('.seg-btn:not(.active)')?.click(),3800)

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
function flag(){let e=$('#scene1 svg');if(!e)return;$('#shoreFlag')?.remove();svg(e,'<g id="shoreFlag" transform="translate(682 344)"><path d="M0 0V-89" stroke="#374759" stroke-width="4"/><g transform="translate(0 -88) scale('+($('.seg-btn.active')?.dataset.mode==='night'?-1:1)+' 1)"><path class="flagWind" d="M0 0Q20 8 54 3L48 14L54 24Q32 30 0 22Z" fill="#fb4724" stroke="white" stroke-width="2"/></g></g>')}flag();all('.seg-btn').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(flag)))
})()
