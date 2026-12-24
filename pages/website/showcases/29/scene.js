const preview=new URLSearchParams(location.search).has('preview')
if(preview) for(const el of document.querySelectorAll('header,footer,#tip,#wardrobe'))el.style.display='none'
const $=s=>document.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d'),tau=Math.PI*2,{sin,cos,min,max,pow}=Math
let seed=12125
function r(){seed=seed*16807%2147483647;return seed/2147483647}
function sprite(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);return c}
const halo=sprite(128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff6be');a.addColorStop(.08,'#ffd373a0');a.addColorStop(.3,'#ffa02f36');a.addColorStop(1,'#ff9d2400');c.fillStyle=a;c.fillRect(0,0,128,128)})
const makePine=palette=>Array.from({length:10},(_,i)=>sprite(128,c=>{

 for(let j=0;j<12;j++){
 let x=64,y=4,dx=(r()-.5)*90,dy=62+r()*55
 for(let k=0;k<42;k++){
 const t=k/42,u=(r()-.5)*36*(1-t*.65),v=dy*t
 c.strokeStyle=palette[Math.floor(r()*2.8+t*1.8+i*.19)]
 c.lineWidth=.85+r()*1.8;c.beginPath();c.moveTo(x+dx*t,y+v);c.lineTo(x+dx*t+u+dx*.14,y+v+r()*17);c.stroke()
 }
 }
}))
const makeBalls=colors=>colors.map(color=>sprite(64,c=>{
 let a=c.createRadialGradient(21,15,1,30,29,31)
 ;['#ffffff','#ffefd1',color,color,'#300f19',color].forEach((v,i)=>a.addColorStop([0,.09,.27,.57,.85,1][i],v));c.fillStyle=a;c.beginPath();c.arc(32,32,30,0,tau);c.fill()
 c.fillStyle='#fffa';c.fillRect(16,13,4,7);c.fillRect(22,12,3,6)
}))
const palettes=[
['松绿','#064333','#a1bf90','#cf1628','#f1ad38'],['暖金','#7d4622','#ffe29b','#fff4bf','#a52216'],['冰蓝','#194687','#adeaff','#c8f1ff','#548eff'],['玫瑰','#8e355f','#ffc8d2','#ffd59f','#ff7799'],['银白','#61727a','#f6ffff','#7fbeff','#ffffff'],['极光','#006069','#91ffdf','#3cefd1','#9981fc'],['紫藤','#5e3087','#ecbcff','#ffb9d2','#94bdff'],['彩灯','#153d47','#9eddb7','#ff3273','#48e4fd'],['莓红','#831428','#ff887e','#ffd680','#fb334d'],['午夜','#18265d','#6080ff','#c8e4ff','#c38dff']]
const skies=[['极光','aurora.png'],['雪谷','winter.png'],['星夜',''],['暮色','']]
let color=0,sky=0,pine,balls,fire=-9
function recolor(i){
 color=i;let [,dark,light,u,v]=palettes[i]
 const tint=t=>'#'+[1,3,5].map(k=>Math.round(parseInt(dark.slice(k,k+2),16)*(1-t)+parseInt(light.slice(k,k+2),16)*t).toString(16).padStart(2,'0')).join('')
 pine=makePine(['#031519',tint(0),tint(.025),tint(.11),tint(.34),light,'#fff0c0'])
 balls=makeBalls([u,v,i===7?'#68ea5a':'#ecddac',i===7?'#b476ff':u])
}
recolor(0)
const nodes=[],flakes=[],dust=[]
function add(type,y,rad,a,size,img){nodes.push({type,y,x:rad*cos(a),z:rad*sin(a),size,img,phase:r()*tau,dx:r()-.5,dy:r()-.5})}
for(let l=0;l<15;l++){
 const t=(l+1)/15, n=12+Math.floor(t*24)
 for(let j=0;j<n;j++){
 const a=(j+r()*.48)/n*tau, length=(.054+.29*t)*(.83+r()*.2)*(1+.055*cos(l*2.56))
 for(let k=0;k<5;k++){
 const u=.28+k*.18
 add(0,t*.91+.044-(1-u)*(.06+t*.056)+r()*.014,length*u,a+.08*r(),(.046+.071*t)*(.8+r()*.4),Math.floor(r()*10))
 }
 if(r()<.37)add(2,t*.91+.055+r()*.019,length*1.09,a,.019+.019*r(),Math.floor(r()*4))
 if(r()<.66)add(1,t*.91+.035+r()*.024,length*1.04,a,.002+r()*.003)
 }
}
for(let j=0;j<850;j++){
 let t=Math.sqrt((j+1)/850),a=t*tau*6
 add(1,.052+t*.87+.023*sin(a*3),(.048+.316*t),a,j%4===0?.005:.0022)
}
for(let j=0;j<550;j++)flakes.push([r(),r(),r(),r()*tau])
for(let j=0;j<1900;j++)dust.push([r()*tau,r(),r(),r()])
// A loose strand of light outside the branches, with depth occlusion.
const sparks=Array.from({length:580},(_,i)=>[i/580,r()-.5,r()-.5,r()])
const glint=sprite(96,c=>{
 c.translate(48,48);c.drawImage(halo,-48,-48,96,96)
 c.fillStyle='#fffbe4';c.beginPath()
 for(let k=0;k<4;k++){c.moveTo(0,-44);c.quadraticCurveTo(1,-1,31,0);c.lineTo(0,0);c.closePath();c.rotate(tau/4)}
 c.fill()
})
let W,H,S,X,Y,dpr,clock=0,yaw=.8,vel=0,drag=null,still=matchMedia('(prefers-reduced-motion: reduce)').matches,snow=true,baubles=true,reading=false,mix=0,pulse=0,points=[],previous=0
let name='你',msg='愿所有的相遇，\n都像今夜的星光一样温柔。'
const params=new URLSearchParams(location.hash.slice(1))
try{let a=params.has('to')?[params.get('to'),params.get('msg')]:JSON.parse(localStorage.getItem('starlight3'));if(a&&a[0]&&a[1]){name=a[0].slice(0,12);msg=a[1].slice(0,60)}}catch{}
function resize(){
 // The gallery iframe can be hidden while switching tabs.
 if(!innerWidth || !innerHeight){ W=H=0; return }
 W=innerWidth;H=innerHeight;dpr=window.frameElement?.hasAttribute("data-motion-cover")? 0.65 : min(2,devicePixelRatio);canvas.width=W*dpr;canvas.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)
 X=W/2;S=max(1,min(H*.732,(H-145)*.87,W*1.53));Y=(H-70-S)/2+S*.022
 if(W<=800 && (H>545 || W<550)){
  const top=$('#tip').getBoundingClientRect().bottom+5
  const bottom=$('#wardrobe').getBoundingClientRect().top-10
  const gap=max(50,bottom-top)
  S=min(W*1.38,gap*.918);Y=top+(gap-S)*.62
 }else if(!preview){
  const free=W-$('#wardrobe').offsetWidth-W*.025-14
  S=min(S,(free-14)/.74);X=min(X,free-S*.37);Y=(H-70-S)/2+S*.022
 }
 if(!preview && W>=1000 && H>=660){
  S=min(H*.819,H-148,W*.79);X=W*.34;Y=(H-78-S)/2+S*.022
 }
 if(preview){X=W/2;S=min(H*.845,W*1.44);Y=(H-S)/2+S*.015}
 makeWords()
}
function makeWords(){
 if(!W || !H) return
 let c=document.createElement('canvas');c.width=W;c.height=H
 const b=c.getContext('2d'),fs=min(42,W/14,H/18),lines=[]
 b.font='500 '+fs+'px "Songti SC",serif'
 for(const part of msg.split('\n')){
 let line='';for(let ch of part){if(b.measureText(line+ch).width>min(W*.85,740)){lines.push(line);line=''}line+=ch}if(line)lines.push(line)}
 const step=min(fs*1.65,S*.82/(lines.length+1))
 b.fillStyle='#ffeec2';b.textAlign='center';b.textBaseline='middle'
 ;['致 '+name,...lines].forEach((s,i)=>b.fillText(s,X,Y+S*.48+(i-lines.length/2)*step,W*.9))
 points=[];let bytes=b.getImageData(0,0,W,H).data
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(bytes[(y*W+x)*4+3]>60)points.push([x,y])
 makeWords.img=c
}
function glow(x,y,z){g.drawImage(halo,x-z/2,y-z/2,z,z)}
function star(x,y,s){
 g.save();g.translate(x,y);glow(0,0,s*5.5)
 const colors=['#ffed94','#b87622','#fffddd','#e7a345','#fff0af']
 for(let i=0;i<10;i++){g.beginPath();g.moveTo(0,0)
 for(let j=i;j<=i+1;j++){let a=j*tau/10,rad=s*(j%2?.46:1);g.lineTo(rad*sin(a),-rad*cos(a))}
 g.fillStyle=colors[(i*2+Math.floor(i/2))%5];g.fill()}
 g.restore()
}
function draw(){
 const f=mix*mix*(3-2*mix),scatter=sin(f*Math.PI),a=cos(yaw),b=sin(yaw),wave=((clock-pulse)%5.6)/2.35
 let bg=g.createRadialGradient(X,Y+S*.58,1,X,Y+S*.58,S*.94)
 bg.addColorStop(0,'#133932');bg.addColorStop(.66,'#06151b');bg.addColorStop(1,'#03090f');g.fillStyle=bg;g.fillRect(0,0,W,H)
 const plate=plates[sky]
 if(plate?.naturalWidth){
 const sw=max(W,H*1.13),sh=max(H,W*.52)
 g.drawImage(plate,(W-sw)/2,(H-sh)*.5,sw,sh)
 g.fillStyle='rgba(2,9,22,'+(.2+.6*f)+')';g.fillRect(0,0,W,H)
 }else if(sky===3){let dusk=g.createLinearGradient(0,0,0,H);dusk.addColorStop(0,'#180e30');dusk.addColorStop(.74,'#772e56');dusk.addColorStop(1,'#1e102e');g.fillStyle=dusk;g.fillRect(0,0,W,H)}
 // Thin arcs and distant stars, behind the tree and its lights.
 g.save()
 g.translate(X,Y+S*.55)
 for(let j=0;j<3;j++){
   const r=S*(.48+.068*j)
   g.strokeStyle='rgba(255,223,155,'+(.19-.045*j)+')'
   g.beginPath();g.arc(0,0,r,Math.PI*1.06,Math.PI*1.94);g.stroke()
   // A moving point of light on each orbit, fading before it reaches the horizon.
   const phase=(clock*.065+j*.36)%1
   for(let u=0;u<20;u++){
     const path=phase-u*.002
     if(path<0)break
     const theta=Math.PI*(1.06+.88*(j===1?1-path:path))
     const cx=cos(theta)*r,cy=sin(theta)*r
     g.globalAlpha=(1-f)*sin(path*Math.PI)*(1-u/20)
     glow(cx,cy,u===0?S*.061:6)
     if(!u)g.drawImage(glint,cx-13,cy-13,26,26)
   }
   for(let k=0;k<7;k++){
     const t=3.44+k*.409+j*.043, x=cos(t)*r,y=sin(t)*r
     g.globalAlpha=(1-f)*(.54+.25*cos(clock*1.6+k+j))
     glow(x,y,10+j*4)
     g.fillStyle='#ffe4ac';g.fillRect(x-1,y-1,2,2)
   }
   g.globalAlpha=1
 }
 g.restore()
 if(clock-fire<3){for(let j=0;j<4;j++){let t=(clock-fire-j*.4)/1.6;if(t<0||t>1)continue;for(let k=0;k<90;k++){let rad=S*.18*(1-(1-t)**3)*(.72+.28*sin(k*42));g.globalAlpha=1-t;let x=W*[.22,.8,.28,.74][j]+rad*cos(k*24),y=H*(.22+.06*j)+rad*sin(k*24)+60*t*t;glow(x,y,14)}}}
 for(const [x,y,k,p] of flakes){
 g.globalAlpha=(!snow?.15:.15+.55*k)*(.6+.4*sin(clock+p));g.fillStyle='#fff7d9'
 if(!snow)continue
 const fx=x*W+sin(p+clock*.55)*18,fy=((y+clock*(.012+k*.036))%1)*H
 if(k>.95)glow(fx,fy,min(20,H*.035))
 else g.fillRect(fx,fy,.55+k*1.2,.55+k*1.2)
 }
 const width=min(S,W*1.16);const base=Y+S*.984
 g.globalAlpha=(1-f)*.66;g.save();g.translate(X,base);g.scale(1,.115);glow(0,0,S*1.35);g.restore()
 for(const [ang,rr,q,h] of dust){
 const d=rr*.48*width;g.globalAlpha=(1-f)*q*(.45+.33*sin(clock+h*22));g.fillStyle='#efc37d'
 g.fillRect(X+cos(ang)*d,base+sin(ang)*d*.112,1+q,1)
 }
 for(const n of nodes){n.zp=n.z*a+n.x*b;n.xp=n.x*a-n.z*b}
 nodes.sort((u,v)=>u.zp-v.zp)
 let i=0
 for(const n of nodes){
 const z=n.zp,lit=1-min(1,Math.abs(wave-1+n.y)*8)
 let x=X+width*n.xp,y=Y+S*(n.y+z*.08),s=(n.type===0?width:S)*n.size
 if(f>0){
 const target=points[(i++*173)%points.length]||[X,H/2]
 x+=(target[0]-x)*f+n.dx*W*scatter;y+=(target[1]-y)*f+n.dy*H*scatter
 if(f>.27){g.globalAlpha=min(1,(1-f)*3)*.92;g.fillStyle='#ffe4a1';g.fillRect(x,y,2,2);continue}
 }
 g.globalAlpha=max(0,1-f*3)
 if(n.type===0){g.drawImage(pine[n.img],x-s*.5,y-s*.69,s,s*1.08);continue}
 if(n.type===2){if(baubles)g.drawImage(balls[n.img],x-s*.5,y-s*.5,s,s);continue}
 const brightness=.72+.28*sin(clock*2.4+n.phase)
 g.globalAlpha*=brightness;glow(x,y,s*(11+lit*21));g.fillStyle='#fff6c9';g.beginPath();g.arc(x,y,s*(.64+lit),0,tau);g.fill()
 if(brightness>.998)g.drawImage(glint,x-s*6,y-s*6,s*12,s*12);if(brightness>.992){g.fillRect(x-s*2,y-.45,s*4,.9);g.fillRect(x-.45,y-s*2,.9,s*4)}
 }
 g.globalAlpha=.45*(1-f)
 // Shimmer reflected in the snow under the lowest branches.
 g.save();g.translate(X,base)
 for(let k=0;k<40;k++){
   const t=(clock*.26+k*.618)%1
   const x=sin(k*36.13)*width*.42
   const len=(.013+.05*t)*width
   g.globalAlpha=(1-f)*.28*sin(t*Math.PI)
   g.fillStyle=k%4?'#fad99b':'#a8eaff'
   g.fillRect(x-len/2,t*S*.055,len,.9)
 }
 g.restore()
 g.save();g.translate(X,base);g.scale(1,.12);glow(0,0,width*.92);g.restore()
 g.save()
 g.globalCompositeOperation='lighter'
 for(const [t,dx,dy,q] of sparks){
  const angle=t*tau*2.65+clock*.86+yaw*.35,near=sin(angle)
  const rad=.079+t*.355+dx*.049,px=cos(angle)*rad
  if(near<0&&Math.abs(px)<.056+.32*t)continue
  const x=X+px*width,y=Y+S*(.032+t*.92+dy*.041+.035*near)
  const shimmer=(.5+.5*sin(clock*3+q*32))**3
  const size=S*(.001+.002*q)*(.65+shimmer)
  g.globalAlpha=(1-f)*(.26+.7*shimmer)
  glow(x,y,size*10)
  g.fillStyle='#ffdfa0';g.fillRect(x-size*.5,y-size*.5,size,size)
  if(q>.9&&shimmer>.65)g.drawImage(glint,x-size*5,y-size*5,size*10,size*10)
 }
 g.globalAlpha=(1-f)*(.5+.24*sin(clock*2.1));glow(X,Y,S*.45)
 g.restore()
 g.globalAlpha=1;star(X,Y-S*.004,S*.054*(1+.04*sin(clock*2)))
 if(f>0){g.globalAlpha=f*f;g.drawImage(makeWords.img,0,0);g.globalAlpha=1}
}
function loop(t){
 if(W && H && !document.hidden&&inView&&t-previous>30){
 let dt=min((t-previous)/1000,.12);previous=t
 if(!still){clock+=dt;if(!drag){yaw+=(.245+.17*Math.exp(-clock*.9)+vel)*dt;vel*=.93}}
 mix=still?+reading:max(0,min(1,mix+(reading?1:-1)*dt*.86))
 if(!still||dirty){draw();dirty=false}
 }
 requestAnimationFrame(loop)
}
let dirty=true,inView=true
if(window!==top)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;dirty=true}).observe(canvas)
function toggle(){reading=!reading;dirty=true;$('#open').textContent=reading?'✧　回到树下':'✧　读祝福';$('#tip').textContent=reading?'轻点画面，让星光回到枝头':'轻点星星读信　·　拖动旋转'}
canvas.onpointerdown=e=>{drag={x:e.clientX,start:e.clientX};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x;yaw+=dx*.008;vel=dx*.22;drag.x=e.clientX;dirty=true}
canvas.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag.start)<6)toggle();drag=null}
canvas.onpointercancel=()=>drag=null
canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')toggle();if(e.key==='ArrowRight'||e.key==='ArrowLeft')yaw+=e.key==='ArrowRight'?.3:-.3;dirty=true}
$('#open').onclick=toggle
function effects(s,b){
 snow=s;baubles=b;dirty=true
 $('#snow').setAttribute('aria-checked',snow)
 $('#baubles').setAttribute('aria-checked',baubles)
}
function saveStyle(){try{localStorage.setItem('treeStyle',[color,sky,+snow,+baubles].join(','))}catch{}}
$('#snow').onclick=()=>{effects(!snow,baubles);saveStyle()}
$('#baubles').onclick=()=>{effects(snow,!baubles);saveStyle()}
function pause(){ $('#pause').textContent=still?'▶':'Ⅱ';$('#pause').ariaLabel=still?'播放动画':'暂停动画';dirty=true}
$('#pause').onclick=()=>{still=!still;pause()}
const editor=$('#editor'),who=$('#who'),words=$('#words'),card=$('#card')
$('#write').onclick=()=>{who.value=name==='你'?'':name;words.value=msg;editor.showModal()}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
let line=0
$('#replace').onclick=()=>words.value=['愿你有热汤暖手，也有人听你慢慢讲。','祝你新岁自由，去见想见的人。','今晚的星星，分你一整棵。'][line++%3]
$('form').onsubmit=e=>{e.preventDefault();if(!who.value.trim()||!words.value.trim())return;name=who.value.trim();msg=words.value.trim();try{localStorage.setItem('starlight3',JSON.stringify([name,msg]))}catch{}remember();editor.close();if(reading)toggle();makeWords();pulse=clock;dirty=true;$('#tip').textContent='已为'+name+'点亮　·　轻点星星读信'}
$('#share').onclick=()=>{$('#letter').textContent='致 '+name+'\n'+msg;$('#copyText').hidden=true;$('#copy').textContent='复制链接';card.showModal()}
$('#copy').onclick=async()=>{let url=location.href.split('#')[0]+'#'+new URLSearchParams({to:name,msg,style:[color,sky,+snow,+baubles].join(',')});try{await navigator.clipboard.writeText(url);$('#copy').textContent='已复制'}catch{$('#copyText').hidden=false;$('#copyText').value=url;$('#copyText').select()}}
$('#save').onclick=()=>{
 const c=document.createElement('canvas');c.width=1200;c.height=1800;const b=c.getContext('2d'),last=mix;mix=0;draw();b.fillStyle='#03090f';b.fillRect(0,0,1200,1800)
 const k=1120/S;b.drawImage(canvas,600-X*k,122-Y*k,W*k,H*k);mix=last;draw()
 let a=b.createLinearGradient(0,1200,0,1370);a.addColorStop(0,'#03090f00');a.addColorStop(1,'#03090f');b.fillStyle=a;b.fillRect(0,1200,1200,600);b.textAlign='center';b.fillStyle='#ffe3a0';b.font='48px serif';b.fillText('致 '+name,600,1375)
 let lines=msg.split('\n').flatMap(x=>Array.from(x).join('').match(/.{1,22}/gu)||[]);b.font=min(40,276/max(1,lines.length))+'px serif';b.fillStyle='#fff3d7';lines.forEach((s,i)=>b.fillText(s,600,1470+i*min(64,290/lines.length),1050))
 let link=document.createElement('a');link.download='星光树.png';link.href=c.toDataURL();link.click()
}
const plates=skies.map(([,url])=>{if(!url)return;let image=new Image;image.onload=()=>dirty=true;image.src=url;return image})
let historyCards=[]
try{historyCards=JSON.parse(localStorage.getItem('starCards'))||[]}catch{}
function remember(){historyCards=[{name,msg,color,sky,snow,baubles},...historyCards.filter(h=>h.name!==name||h.msg!==msg)].slice(0,30);try{localStorage.setItem('starCards',JSON.stringify(historyCards))}catch{}}
function style(c,b){
 if(!palettes[c])c=0;if(!skies[b])b=0
 if(color!==c)recolor(c);sky=b;dirty=true
 for(const [k,items,val] of [['colors',palettes,color],['skies',skies,sky]]){
  const root=$('#'+k)
  if(!root.children.length)items.forEach(([title,bg],i)=>{
   const el=document.createElement('button');el.innerHTML='<i></i>'+title
   el.firstChild.style.background=k==='colors'?'linear-gradient(120deg,'+bg+','+items[i][2]+')':bg?'url('+bg+') center/cover':i===2?'#020c16':'linear-gradient(#260b36,#9a3762)'
   if(k==='colors'){
    el.title=title;el.setAttribute('aria-label',title)
    el.firstChild.style.background=i===7?'conic-gradient(#ff7682,#ffe894,#78efc1,#58cfff,#c595ff,#ff7682)':'radial-gradient(circle at 32% 24%,'+items[i][2]+','+bg+' 94%)'
   }
   el.onclick=()=>{style(k==='colors'?i:color,k==='skies'?i:sky);pulse=clock;saveStyle()}
   root.append(el)
  });Array.from(root.children).forEach((v,i)=>v.setAttribute('aria-pressed',i===val))
 }
}
let opt='0,0';try{opt=localStorage.getItem('treeStyle')||opt}catch{}
const prefs=(params.get('style')||opt).split(',').map(Number);style(...prefs);effects(prefs[2]!==0,prefs[3]!==0)
const pairs=[[0,0],[2,3],[1,1],[5,2],[4,0],[7,1],[9,3],[6,2],[8,0],[3,1]]
$('#mixLook').onclick=()=>{const j=pairs.findIndex(p=>p[0]===color);style(...pairs[(j+1)%pairs.length]);pulse=clock;saveStyle()}
$('#choose').onclick=()=>$('#looks').showModal()
$('.closeLook').onclick=()=>$('#looks').close()
$('#burst').onclick=()=>{$('#looks').close();still=false;pause();fire=clock}
$('#archive').onclick=()=>{$('#looks').close();let list=$('#list');list.textContent=historyCards.length?'':'写好祝福后，贺卡会收在这里。';historyCards.forEach(h=>{let b=document.createElement('button');b.textContent='致 '+h.name+'　'+h.msg;b.onclick=()=>{name=h.name;msg=h.msg;style(h.color,h.sky);effects(h.snow??true,h.baubles??true);makeWords();$('#saved').close();if(!reading)toggle();dirty=true};list.append(b)});$('#saved').showModal()}
$('#resetTree').onclick=()=>{if(confirm('清除所有已写的贺卡和收件人？')){historyCards=[];try{localStorage.removeItem('starCards');localStorage.removeItem('starlight3')}catch{}name='你';msg='平安喜乐，岁岁常欢愉。';makeWords();dirty=true;$('#saved').close()}}
window.onresize=()=>{resize();dirty=true};resize();pause();requestAnimationFrame(loop)
