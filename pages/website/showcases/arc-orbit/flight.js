const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),mini=window.frameElement?.dataset.motionCover==='1'
let level=0,tries=0,theta=0,scale,ox,oy,mode,age=0,path,guide,goal,origin,sign,mu,r
const angles=[-31,34,-39,29,-34],stars=Array.from({length:430},()=>[Math.random(),Math.random(),Math.random()])
function resize(){
 const d=Math.min(devicePixelRatio,mini?1:2);c.width=innerWidth*d;c.height=innerHeight*d;g.setTransform(d,0,0,d,0,0)
 scale=Math.min(innerWidth/980,innerHeight/810);ox=innerWidth/2;oy=innerHeight*.49
}
onresize=resize;resize()
function route(a){
 let x=-398,y=origin,vx=4.3*Math.cos(a*Math.PI/180),vy=4.3*Math.sin(a*Math.PI/180),points=[]
 for(let j=0;j<440;j++){
  points.push([x,y]);let d=Math.hypot(x,y)
  if(d<r+6||Math.abs(y)>360||Math.abs(x)>490)break
  vx-=mu*x/d**3;vy-=mu*y/d**3;x+=vx;y+=vy
 }
 return points
}
function aim(v){
 theta=Math.max(-65,Math.min(65,v));path=route(theta)
 $('#angle').textContent='↗ '+Math.abs(theta).toFixed(1)+'°　'+(theta<0?'上仰':'下俯')
}
function reset(){
 age=0;mode='aim';$('.action').disabled=false;$('#tip').textContent='上下拖动调整方向，绕过行星抵达信标';aim(angles[level]+(level%2?-12:12));$('header>span').textContent='航段 0'+(level+1)+' / 05　·　'+tries+' 次'
}
function begin(){
 tries=0;mu=[1850,2220,2440,1580,1910][level];r=[107,119,130,96,115][level];origin=[10,-10,22,-18,17][level]
 guide=route(angles[level]);goal=guide.find(([x,y])=>x>362)||guide[Math.floor(guide.length*.85)];reset()
}
begin()
function launch(){
 if(mode!=='aim')return
 tries++;age=0;mode='fly';$('.action').disabled=true;$('#tip').textContent='投递中…'
}
$('.action').onclick=launch;$('#reset').onclick=reset;$('#guide').onclick=()=>{reset();aim(angles[level])}
$('dialog button').onclick=()=>{$('dialog').close();level=(level+1)%5;begin()}
function steer(e){if(mode==='aim')aim(Math.atan2(e.clientY-oy-origin*scale,Math.max(28*scale,e.clientX-ox+398*scale))*180/Math.PI)}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);steer(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))steer(e)}
onkeydown=e=>{if(mode!=='aim')return;if(e.key==='ArrowUp')aim(theta-1);if(e.key==='ArrowDown')aim(theta+1);if(e.key===' '&&document.activeElement===document.body)launch()}
function circle(x,y,r,col,stroke=false){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=g.strokeStyle=col;stroke?g.stroke():g.fill()}
function planet(t){
 g.save();g.rotate(-.27);g.lineWidth=1.3
 const colors=['#fb562e','#3ad4c7','#c18af9','#ffb339','#9ccb55']
 for(let i=1;i<=4;i++)circle(0,0,r+i*23,'#ffd19035',true)
 // Planet limb and a moving courier satellite.
 const halo=g.createRadialGradient(0,0,r,0,0,r*1.55)
 halo.addColorStop(0,colors[level]+'88');halo.addColorStop(1,colors[level]+'00')
 circle(0,0,r*1.55,halo)
 const spin=t*.37
 g.save();g.rotate(spin);g.translate(r+69,0)
 g.fillStyle='#ffd477';g.fillRect(-5,-6,10,12)
 for(const s of [-1,1]){g.fillStyle='#a1cfee';g.fillRect(-6,s*14-6,12,12);g.fillStyle='#344368';g.fillRect(-6,s*14,12,1)}
 g.restore()
 circle(0,0,r,colors[level]);g.clip()
 for(let i=0;i<38;i++){let y=i*10-r-18;g.fillStyle='#42142f';g.fillRect(-r,y,2*r,Math.min(10,Math.max(0,(y+r)*.046)))}
 for(let i=0;i<32;i++){let x=((t*8+i*71)%(2*r))-r;circle(x,Math.sin(i*48)*r,2+i%7,'#ffdaa233')}
 const light=g.createRadialGradient(-r*.48,-r*.61,0,-r*.26,-r*.33,r*1.4)
 light.addColorStop(0,'#fff0c070');light.addColorStop(.42,'#ff928000');light.addColorStop(.93,'#0b092575');light.addColorStop(1,'#ff96ab99')
 g.fillStyle=light;g.fillRect(-r,-r,r*2,r*2)
 g.restore()
}
function render(t){
 const mist=g.createRadialGradient(ox,oy,0,ox,oy,innerWidth*.61)
 mist.addColorStop(0,['#502639','#182f53','#433365','#184444','#603923'][level]);mist.addColorStop(.68,'#131322');mist.addColorStop(1,'#090913')
 g.fillStyle=mist;g.fillRect(0,0,innerWidth,innerHeight)
 for(let [x,y,a] of stars)circle(x*innerWidth,y*innerHeight,a*(1.4+.52*Math.sin(t*2+x*25)),'#ffe3c999')
 g.save();g.translate(ox,oy);g.scale(scale,scale);planet(t)
 if(mode==='aim'){g.fillStyle='#ffd398';g.font='bold 22px monospace';g.fillText(Math.round(theta)+'°',-433,origin-38)}
 
 const [x,y]=goal
 circle(x,y,24+7*Math.sin(4*t),'#a9ffcb',true);circle(x,y,19,'#a9ffcb');circle(x,y,10,'#17151b')
 g.fillStyle='#c7ffda';g.font='bold 20px monospace';g.fillText('INBOX',x-29,y+56)
 let j=mode==='fly'?Math.min(path.length-1,Math.floor(age*93)):0
 if(mode==='aim')for(let k=0;k<path.length;k+=5)circle(...path[k],k%10?1.9:3,'#ffdb8e')
 if(mode==='fly')for(let k=0;k<j;k+=2)circle(...path[k],2,'#fff3bc')
 const [px,py]=path[j],v=path[j+1]||path[j]
 g.save();g.translate(px,py);g.rotate(Math.atan2(v[1]-py,v[0]-px));g.fillStyle='#fff4cf';g.beginPath();g.moveTo(27,0);g.lineTo(-20,16);g.lineTo(-10,0);g.lineTo(-20,-16);g.fill();g.fillStyle='#fa552a';g.fillRect(-31,-4,14,8);g.restore();g.restore()
 if(mode==='fly'){
  if(Math.hypot(px-x,py-y)<28){
   mode='win';age=0
   if(!mini){$('dialog h2').textContent=level===4?'五站全部送达！':'投递成功';$('dialog p').textContent='航段 '+(level+1)+' · 尝试 '+tries+' 次 · 到达'+['赤沙港','极夜湾','紫晶环','翡翠礁','晨昏线'][level];$('dialog button').textContent=level===4?'再玩一次':'下一站 →';$('dialog').showModal()}
  }else if(j===path.length-1){reset();$('#tip').textContent='偏离航线，再试一个角度'}
 }
}
let last=0
function frame(t){requestAnimationFrame(frame);if(t-last<(mini?40:15))return;age+=Math.min(.06,(t-last)/1000);last=t
 if(mini&&mode==='aim'){aim(angles[level]+10*Math.max(0,1-age));if(age>1.1)launch()}
 if(mini&&mode==='win'&&age>.6){level=(level+1)%5;begin()}
 render(t/1000)}
requestAnimationFrame(frame)

