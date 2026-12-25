;(()=>{
const map=document.querySelector('#map')
const river1='M-10 188Q77 192 126 220T220 175L230 91Q239 56 277 66L322 79Q337 86 326 115L315 207Q313 243 354 235Q431 220 448 186T535 139L602 116',river2='M-8 377Q65 416 111 396T190 382Q224 418 262 397T350 410Q388 421 420 391T479 374Q538 360 550 331T617 334L698 349'
const hills=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')" opacity=".57"><path d="M0 39Q19 32 42 3L61 22 77 10 108 42Z" fill="#426354"/><path d="M42 3L38 25 48 41 67 41 52 22ZM77 10L74 23 88 40 104 40Z" fill="#173f3a"/><path stroke="#eee4bc" fill="none" d="M13 34L42 3 50 14M20 38L35 24M28 39L35 32M65 25L77 10"/></g>'
function city(x,y,t,k=1){return '<g transform="translate('+x+' '+y+')"><circle r="9" fill="#fff6dc" stroke="#462d1c" stroke-width="3"/><circle r="4" fill="#a53b1b"/><text class="county" x="'+k*14+'" y="7" text-anchor="'+(k>0?'start':'end')+'">'+t+'</text></g>'}
function state(x,y,t){return '<g transform="translate('+x+' '+y+')"><rect x="-76" y="-43" width="152" height="72" fill="#172a27" opacity=".83" rx="3"/><rect x="-71" y="-38" width="142" height="62" stroke="#ffebbb" fill="none"/><text class="state" x="4" y="9" text-anchor="middle">'+t+'</text></g>'}
function plot(){
let i=+map.dataset.scene,can=i===4,unified=i>=3
let coast='M547 0Q544 40 580 58L561 88Q534 115 607 113T686 145L625 178 611 215Q662 251 665 292L705 340 675 353 704 367 667 380 692 407Q681 476 628 520H820V0Z'
map.innerHTML=`<defs><pattern id="sea" width="34" height="15" patternUnits="userSpaceOnUse"><rect width="34" height="15" fill="#91baba"/><path d="M0 12Q8 3 17 12T34 12" stroke="#e3e7cc" fill="none"/></pattern><filter id="paper"><feTurbulence baseFrequency=".59" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<rect width="810" height="515" fill="${i<2?'#d4af60':'#dc9560'}"/>
${i===0?'<path fill="#91afa1" d="M360 0L382 52 351 105 373 157 348 210 375 264 343 364 800 389V0Z"/>':''}
${!unified?'<path fill="#80a780" d="M0 457L174 435 193 384 221 391 267 369 370 347 432 328 480 317 552 275 690 272 782 281V520H0Z"/>':''}
${[[7,55,1],[62,84,.9],[97,22,.86],[4,134,.7],[194,177,.8],[50,288,1.2],[2,317,1],[145,310,.94],[250,320,.62],[176,464,.83],[434,40,.62],[348,114,.57],[374,61,.75],[375,286,.52],[523,429,.84],[475,452,1.13],[550,470,.6],[593,202,.55]].map(a=>hills(...a)).join('')}
<path d="${coast}" fill="url(#sea)" stroke="#47766b" stroke-width="2"/>
${[river1,river2].map(d=>'<path d="'+d+'" fill="none" stroke="#3f8590" stroke-width="8"/><path class="flow" d="'+d+'" fill="none" stroke="#f3f3d3" stroke-width="2"/>').join('')}
<rect width="100%" height="100%" filter="url(#paper)" opacity=".14" style="mix-blend-mode:multiply"/>
<text class="rivername" x="120" y="201">黄 河</text><text class="rivername" x="268" y="432">长 江</text>
<g transform="translate(757 63)"><path d="M0 -25L-11 18 0 9 11 18Z" fill="#213d3b"/><text y="43" x="-10" font-size="20">北</text></g>
${!can?state(i?242:151,145,i<2?'北周':'隋')+(i===0?state(480,111,'北齐'):'')+(i<3?state(433,455,'陈'):''):''}
${city(236,261,'长安',-1)+city(361,252,'洛阳',-1)+(i<3?city(416,174,'邺'):'')+city(538,370,'建康',-1)}
${i===1||i===3?'<path class="route" d="'+(i===1?'M241 251Q303 154 401 175':'M464 271Q501 276 531 355')+'" fill="none" stroke="#a62615" stroke-width="7" pathLength="1"/><path fill="#a62615" d="'+(i===1?'M407 175L380 159 378 185Z':'M535 362L513 338 539 330Z')+'"/>':''}
${i>=4?city(489,55,'涿郡')+city(583,317,'江都')+city(622,450,'余杭')+['M489 55Q471 143 406 201L361 252','M361 252Q426 233 485 268L549 284','M549 284L583 317 579 336','M579 336Q630 368 622 450'].map((d,j)=>'<g class="waterway" tabindex="0" role="button"><path class="route" pathLength="1" d="'+d+'" fill="none" stroke="#005867" stroke-width="7"/><text x="'+[488,433,578,637][j]+'" y="'+[125,228,282,410][j]+'">'+['永济渠','通济渠','邗沟','江南河'][j]+'</text></g>').join(''):''}
${i===5?'<circle cx="583" cy="317" r="20" fill="none" stroke="#b82e17" stroke-width="5"><animate attributeName="r" values="12;34;12" dur="2s" repeatCount="indefinite"/></circle><text x="610" y="364" class="county">兵变</text>':''}
<rect x="10" y="10" width="790" height="495" fill="none" stroke="#35453b"/><text x="24" y="493" font-size="19">形势示意 · 非疆域图</text>`
map.querySelectorAll('.waterway').forEach((e,j)=>{e.onclick=()=>{map.querySelectorAll('.waterway').forEach(g=>g.classList.toggle('active',g===e));document.querySelector('#story-year').textContent=['永济渠　黄河至涿郡','通济渠　连接黄河与淮河','邗沟　连接淮河与长江','江南河　从京口通往余杭'][j]};e.onkeydown=t=>{if(t.key==='Enter'){t.stopPropagation();e.click()}}})
}
plot();new MutationObserver(plot).observe(map,{attributes:true,attributeFilter:['data-scene']});if(location.search)setTimeout(()=>document.querySelector('#btn-play').click(),1450)
})()
