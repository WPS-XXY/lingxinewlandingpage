;(()=>{
 const tag=document.querySelector('#q-tag'),stage=document.createElement('figure');stage.id='weather'
 document.querySelector('#screen-quiz .card').prepend(stage)
 let sun='<circle cx="270" cy="70" r="45" fill="#ffb827"/>',frost='<path d="M165 75V245M92 118L239 202M92 202L239 118M142 93L165 115L188 93M142 228L165 205L188 228" stroke="#fff" stroke-width="12" stroke-linecap="round"/>',ice='<g transform="rotate(14 170 170)"><rect x="105" y="101" width="126" height="132" fill="#cdfbff" stroke="#fff" stroke-width="7" rx="18"/><path d="M120 156L162 115M120 185L186 119" stroke="#fff" stroke-width="10"/></g>',kettle='<path d="M95 159L30 108H55L118 135M218 135C320 88 320 223 232 208" fill="none" stroke="#172e49" stroke-width="17"/><path d="M117 99H208Q266 169 241 230H85Q62 169 117 99" fill="#ffb222"/><path d="M117 99H208M90 234H242" stroke="#193553" stroke-width="15" stroke-linecap="round"/><path class="steam" d="M32 94Q55 71 34 53T35 16M58 94Q81 71 62 53T63 16" stroke="white" stroke-width="9" fill="none"/>'
 let scenes=[sun+'<path d="M0 245L121 57L225 190L279 135L340 230V320H0" fill="#3265a0"/><path d="M65 145L121 57L180 132L138 114L113 139L101 115Z" fill="white"/>',sun+'<path d="M0 59Q163 100 340 59" stroke="#543113" fill="none" stroke-width="4"/><path d="M106 73L48 116L81 164L107 140V229H221V140L255 164L282 116L213 73Q161 124 106 73" fill="#f75b34"/>',ice,kettle,'<path d="M55 47H261L238 259H80Z" fill="#a0ebff" stroke="#fff" stroke-width="12"/>',sun+'<path d="M163 168V262" stroke="#ca7c49" stroke-width="23" stroke-linecap="round"/><rect x="112" y="60" width="102" height="156" rx="35" fill="#ef6746"/>',kettle,'<path d="M48 32H284V268H48ZM166 32V268M48 148H284" stroke="#fff4ca" stroke-width="13" fill="none"/>',frost,'<rect x="129" y="25" width="72" height="46" fill="#164d7f"/><path d="M129 70H201L229 106V261H101V106Z" stroke="white" stroke-width="6" fill="#96e7ff"/>']
 function draw(){let i=['三态认知','蒸发','凝固点','白气辨析','凝结','熔化','沸点','生活现象','霜的形成','反常膨胀'].indexOf(tag.textContent)
 let drops=[4,7].includes(i)?[90,130,195,224].map((x,j)=>'<circle class="drip" cx="'+x+'" cy="'+(70+j%3*40)+'" r="11" fill="#1279a8" style="animation-delay:-'+j+'s"/>').join(''):''
 stage.innerHTML='<svg viewBox="0 0 340 316">'+scenes[i]+drops+'<path class="wave" d="M-120 280Q-90 250 -60 280T0 280T60 280T120 280T180 280T240 280T300 280T360 280T420 280T480 280V320H-120" fill="#177ac0"/></svg>'}
 new MutationObserver(draw).observe(tag,{childList:true});draw()
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let w=$('#weather');function mark(){let m=$('#q-num').textContent.match(/\d+/);if(!m||w.querySelector('.river'))return;svg(w,'<div class="river">'+Array.from({length:10},(_,i)=>'<i class="'+(i+1==m[0]?'now':i+1<m[0]?'past':'')+'"></i>').join('')+'</div>')}new MutationObserver(mark).observe(w,{childList:true});mark()
})()
;(()=>{
const landscape=`<svg viewBox="0 0 650 560" role="img" aria-label="水从海面蒸发，凝成云，再随雨雪回到陆地">
<defs><linearGradient id="air" x2="0" y2="1"><stop stop-color="#3c96ce"/><stop offset="1" stop-color="#ffe9a4"/></linearGradient><linearGradient id="pond" x2="0" y2="1"><stop stop-color="#209aa3"/><stop offset="1" stop-color="#124479"/></linearGradient></defs>
<rect width="650" height="560" fill="url(#air)"/><circle cx="131" cy="116" r="87" fill="#ffecad" opacity=".36"/><circle cx="131" cy="116" r="65" fill="#ffcc46"/>
<path d="M0 319L90 237 148 268 228 183 332 292 462 175 650 322V465H0Z" fill="#789ead"/>
<path d="M176 391L400 145 486 252 527 201 660 348V433Z" fill="#32699b"/><path d="M400 145L451 318 337 387 184 390Z" fill="#285181"/>
<path d="M281 276L400 145 486 252 527 201 599 280 521 242 494 286 425 220 411 264 378 216 350 250 345 231Z" fill="#fffbeb"/>
<rect y="384" width="650" height="176" fill="url(#pond)"/>
<path d="M0 261L65 313 151 327 256 386 0 428Z" fill="#12665a"/><path d="M650 301Q395 311 363 389L650 433Z" fill="#1b785b"/>
${Array.from({length:25},(_,i)=>'<path d="M-15 0L0 -50 15 0Z" fill="'+(i%2?'#164e43':'#22654e')+'" transform="translate('+(i<10?i*15:450+(i-10)*15)+' '+(i<10?310+i*7:396-i*3)+')"/>').join('')}
<path d="M650 428L488 400 404 443 503 460 317 493 290 560H650Z" fill="#0f5049"/><path d="M0 458L167 492 218 560H0Z" fill="#123b46"/>
<g class="cloudbank" fill="#fffcf2"><path d="M305 121Q270 71 341 76C364 -4 470 5 479 64Q554 38 558 97Q613 101 579 121Z"/><path d="M-15 195Q7 151 49 175Q105 138 123 186Q174 178 181 204H-15Z"/></g>
${[305,329,352,375,498,519,541,563].map((x,i)=>'<path d="M'+x+' 130l-15 41" stroke="#e4fafe" stroke-width="4" stroke-linecap="round" class="rainbit" style="animation-delay:-'+i*.17+'s"/>').join('')}
${[197,247,295].map((x,i)=>'<path d="M'+x+' 409q-22 -30 0 -65t0 -67" stroke="#fff" fill="none" stroke-width="6" stroke-linecap="round" class="vap" style="animation-delay:-'+i*.47+'s"/>').join('')}
<g stroke="#c4f9eb" stroke-linecap="round" stroke-width="4" class="ripples"><path d="M118 423h69m45 25h122m-67 24h42m-131 -9h38m88 -56h63M213 509h62"/></g></svg>`
document.querySelector('.scene-card').innerHTML=landscape
let w=document.querySelector('#weather');function patch(){if(w.querySelector('.cloudbank'))return;if(document.querySelector('#q-tag').textContent==='三态认知'){let v=w.querySelector('svg');if(v)v.outerHTML=landscape}}new MutationObserver(patch).observe(w,{childList:true});patch()
})()
