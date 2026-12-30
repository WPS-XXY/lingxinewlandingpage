;(()=>{
const map=document.querySelector('#map')
const river1='M0 215Q55 220 97 217L118 187 129 203Q170 209 190 154T216 62Q225 46 258 56L282 48Q302 53 306 81L331 118 328 189 321 266Q367 264 382 255T441 259L478 266Q507 246 525 211T566 177L598 168',river2='M81 515L119 467 161 468 191 443Q240 423 262 412T346 418Q384 453 423 423L448 454Q498 434 512 436T572 405Q606 392 611 364L635 355 680 377'
function city(x,y,t,k=1){return '<g transform="translate('+x+' '+y+')"><circle r="9" fill="#fff6dc" stroke="#462d1c" stroke-width="3"/><circle r="4" fill="#a53b1b"/><text class="county" x="'+k*14+'" y="7" text-anchor="'+(k>0?'start':'end')+'">'+t+'</text></g>'}
function state(x,y,t){return '<g transform="translate('+x+' '+y+')"><text class="state" x="4" y="9" text-anchor="middle">'+t+'</text></g>'}
function plot(){
let i=+map.dataset.scene,can=i===4,unified=i>=3
map.innerHTML=`<rect width="810" height="515" fill="#ecd9b2"/>
${i===0?'<path fill="#c3cfb7" d="M407 0Q370 50 409 103T397 190L421 252 432 334H810V0Z"/>':''}
${!unified?'<path fill="#e6b696" d="M85 515Q195 454 260 428T364 409Q444 334 491 343T600 314L698 300 696 515Z"/>':''}
<image href="relief.jpg" width="810" height="515" preserveAspectRatio="none" style="mix-blend-mode:multiply;filter:contrast(1.8) brightness(1.08)"/>
<image href="coast.svg" width="810" height="515"/>
${[river1,river2].map(d=>'<path d="'+d+'" fill="none" stroke="#3f8590" stroke-width="4"/><path class="flow" d="'+d+'" fill="none" stroke="#f3f3d3" stroke-width="1"/>').join('')}
<text class="rivername" x="200" y="185">黄 河</text><text class="rivername" x="272" y="399">长 江</text>
<g transform="translate(757 63)"><path d="M0 -25L-11 18 0 9 11 18Z" fill="#213d3b"/><text y="43" x="-10" font-size="20">北</text></g>
${!can?state(i?245:178,124,i<2?'北周':'隋')+(i===0?state(495,114,'北齐'):'')+(i<3?state(498,392,'陈'):''):''}
${city(278,283,'长安',-1)+city(389,271,'洛阳',-1)+(i<3?city(448,217,'邺'):'')+(i<3?city(587,365,'建康',-1):'')}
${i===1||i===3?'<path class="route" d="'+(i===1?'M283 276Q323 171 433 217':'M481 264Q532 268 581 352')+'" fill="none" stroke="#a62615" stroke-width="7" pathLength="1"/><path fill="#a62615" d="'+(i===1?'M442 218L415 197 410 222Z':'M585 360L561 343 584 331Z')+'"/>':''}
${i>=4?city(511,76,'涿郡')+city(606,353,'江都',-1)+city(627,429,'余杭',-1)+['M511 76Q539 127 476 180L457 218 419 258 389 271','M389 271Q435 253 460 264L541 311 588 326','M588 326L606 353 610 364','M610 364Q673 380 627 429'].map((d,j)=>'<g class="waterway" tabindex="0" role="button"><path class="touch" fill="none" d="'+d+'"/><path class="route" pathLength="1" d="'+d+'" fill="none" stroke="#005867" stroke-width="7"/><text x="'+[511,487,596,673][j]+'" y="'+[156,267,307,412][j]+'">'+['永济渠','通济渠','邗沟','江南河'][j]+'</text></g>').join(''):''}
${i===5?'<circle cx="606" cy="353" r="20" fill="none" stroke="#b82e17" stroke-width="5"><animate attributeName="r" values="12;34;12" dur="2s" repeatCount="indefinite"/></circle><text x="658" y="353" class="county">兵变</text>':''}
<rect x="10" y="10" width="790" height="495" fill="none" stroke="#35453b"/><text x="24" y="493" font-size="19">形势与古河道示意 · 今地形参照</text>`
map.querySelectorAll('.waterway').forEach((e,j)=>{e.onclick=()=>{map.querySelectorAll('.waterway').forEach(g=>g.classList.toggle('active',g===e));document.querySelector('#story-year').textContent=['永济渠　黄河至涿郡','通济渠　连接黄河与淮河','邗沟　连接淮河与长江','江南河　从京口通往余杭'][j]};e.onkeydown=t=>{if(t.key==='Enter'){t.stopPropagation();e.click()}}})
}
plot();new MutationObserver(plot).observe(map,{attributes:true,attributeFilter:['data-scene']});if(location.search)setTimeout(()=>document.querySelector('#btn-play').click(),1450)
})()
