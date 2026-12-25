import * as T from '../arc-engine/three.js'
const tau=2*Math.PI, rnd=Math.random, clamp=x=>Math.max(0,Math.min(1,x))
function print(p,i){
 const c=document.createElement('canvas');c.width=768;c.height=1136
 const a=c.getContext('2d'),[cn,en,bg,ink,paper,tone,lit]=p
 const text=(s,y,size,color,font='900',x=384)=>{a.fillStyle=color;a.font=font+' '+size+'px Arial, sans-serif';a.textAlign='center';a.fillText(s,x,y)}
 const oval=(x,y,r,h,col,z=0)=>{a.beginPath();a.ellipse(x,y,r,h,z,0,tau);a.fillStyle=col;a.fill()}
 a.fillStyle=bg;a.fillRect(0,0,768,1136)
 for(let j=0;j<2;j++){
 const y=j?1045:0;a.fillStyle=tone;a.fillRect(0,y,768,91)
 for(let k=0;k<90;k+=6){a.fillStyle='#fff3';a.fillRect(0,y+k,768,2);a.fillStyle='#0002';a.fillRect(0,y+k+2,768,2)}
 }
 text('F R U I T   G U M M I E S',144,20,ink)
 a.save();a.translate(371,354);a.rotate(-.095);a.scale(.91,1.02)
 a.letterSpacing='-17px';a.lineWidth=12;a.strokeStyle=ink;a.lineJoin='round'
 text('piko!',14,265,ink,'italic 1000',0);a.strokeText('piko!',0,14)
 text('piko!',0,265,paper,'italic 1000',0);a.strokeStyle=paper;a.strokeText('piko!',0,0)
 a.restore()
 for(let j=0;j<23;j++){let x=rnd()*684+42,y=444+rnd()*379;oval(x,y,4+rnd()*7,8,paper)}
 a.save();a.translate(380,626);a.rotate(.23)
 for(let j=0;j<(i===3?4:1);j++){
 let x=i===3?(j%2-.5)*173:0,y=i===3?(Math.floor(j/2)-.5)*169:0,r=i===3?108:218
 let g=a.createRadialGradient(x-r*.31,y-r*.47,0,x,y,r);g.addColorStop(0,lit);g.addColorStop(.83,tone);g.addColorStop(1,ink)
 oval(x,y,r,r,g)
 if(i===0||i===2){
 oval(x,y,r-17,r-17,paper)
 for(let k=0;k<10;k++){
 a.rotate(tau/10);a.beginPath();a.moveTo(11,4);a.lineTo(178,6);a.arc(0,0,179,.034,.59);a.closePath();a.fillStyle=k%3?tone:lit;a.fill()
 for(let m=0;m<39;m++){let t=rnd()*.51+.06,l=53+rnd()*112;oval(l*Math.cos(t),l*Math.sin(t),rnd()*11+3,2+rnd()*3,'#ffffff49',t)}
 }}
 if(i===3)oval(x,y-56,24,12,ink)
 }
 oval(30,-192,107,40,'#195c41',-.64);oval(-60,-178,80,31,'#247e46',.23)
 for(let k of [-1,1])oval(55*k,-12,14,33,ink)
 a.beginPath();a.arc(0,19,45,0,Math.PI);a.lineWidth=10;a.strokeStyle=ink;a.stroke()
 a.restore()
 text(en+'  RINGS',931,64,ink,'1000')
 text(cn+'   /   果汁软糖     45 g',998,33,ink,'700')
 for(let k=0;k<30000;k++){a.fillStyle=rnd()<.5?'#fff2':'#0001';a.fillRect(rnd()*768,rnd()*1136,1.5,1.5)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function foil(){
 const g=new T.PlaneGeometry(1,1,90,100),v=g.attributes.position
 for(let j=0;j<v.count;j++){
 const x=2*v.getX(j),y=2*v.getY(j),ax=Math.abs(x),ay=Math.abs(y)
 const seam=clamp((.85-ay)*20),inflate=Math.pow(Math.max(0,(1-x*x)*(1-y*y)),.67)
 const crease=Math.sin(21*x+7*y)+Math.sin(41*x-4*y)+Math.sin(72*x+15*y)*.41
 const fold=(.002+.015*ay*ay+.005*ax)*crease
 v.setXYZ(j,x*(1.71+.11*ay**5+.025*Math.cos(8*y)+.006*Math.sin(60*y)),y*2.64+.02*Math.cos(x*6)+.013*Math.sin(x*92)*ay**19,.66*inflate*seam+fold+.05*Math.cos(14*y+5*x)*ax**8)
 }
 g.computeVertexNormals();return g
}
export function make(frame,products,mini,less){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,4,-4,.01,90)
 cam.position.z=22
 const gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(mini?.64:Math.min(1.75,devicePixelRatio))
 frame.append(gl.domElement);let width
 function size(){const w=frame.clientWidth,h=frame.clientHeight;width=4*w/h;cam.right=width;cam.left=-width;cam.updateProjectionMatrix();gl.setSize(w,h,false)}
 size()
 const sun=new T.DirectionalLight(0xfff9ec,2.22);sun.position.set(-4,7,6);scene.add(sun,new T.HemisphereLight(0xfffaff,0xffebe5,1.72))
 const rim=new T.DirectionalLight(0xffffff,1.46);rim.position.set(4,1,-1);scene.add(rim)
 const geom=foil(),packs=products.map((p,i)=>{
 const o=new T.Mesh(geom,new T.MeshPhongMaterial({map:print(p,i),shininess:42,specular:0x514939,side:T.DoubleSide}))
 scene.add(o);return o})
 const ring=new T.TorusGeometry(.32,.19,18,40),drop=new T.SphereGeometry(.12,14,10)
 const mats=products.map(p=>new T.MeshPhongMaterial({color:p[5],shininess:29,specular:0xffe5ac}))
 const dust=new T.MeshPhongMaterial({color:0xfffcde,shininess:12})
 const grit=new T.IcosahedronGeometry(.012,0)
 const list=Array.from({length:mini?42:72},(_,j)=>{
 let o=new T.Mesh(j%4===3?drop:ring,mats[j%5])
 if(j<12&&j%4!==3){
 let grains=new T.InstancedMesh(grit,dust,mini?100:270)
 for(let k=0;k<grains.count;k++){
 let a=rnd()*tau,b=rnd()*tau,r=.32+.19*Math.cos(b)
 grains.setMatrixAt(k,new T.Matrix4().makeTranslation(Math.cos(a)*r,Math.sin(a)*r,.19*Math.sin(b)))
 }o.add(grains)
 }
 scene.add(o)
 let a=j*2.4
 return {o,phase:a,speed:.6+rnd()*.75,x:Math.cos(a)*(.17+rnd()*.89),y:Math.sin(a)*4.2*(.42+.68*rnd())+.5,z:rnd()*7-2,scale:.55+rnd()*.85}
 })
 let pos=0,target=0,from=0,start=-10000,spin=-10000,timer,prev=-100,repaint=true
 function draw(t){
 const ts=less?0:t*.001,b=less?1:clamp((t-start)/1850),u=less?1:clamp((t-spin)/840)
 pos=from+(target-from)*(1-(1-u)**4)
 let grow=less?1:clamp((b-.29)/.62);grow=1-(1-grow)**3
 const compact=width<5.8, gap=compact?3.03:Math.min(3.27,width*.386)
 for(let i=0;i<5;i++){
 let o=packs[i],d=((i-pos+500002.5)%5)-2.5,n=Math.abs(d),far=clamp((n-2)*2)
 let s=(compact?.85:1.02)*(1-.19*n)*(1-far)*(.53+.47*grow)
 o.visible=s>.03;o.scale.setScalar(s)
 o.position.set(d*gap*grow,.12-.35*n+Math.sin(ts*1.6+i)*.086-.6*(1-grow),1-n*1.8)
 o.rotation.set(.08*Math.cos(ts*1.2+i),-.105*d+.11*Math.sin(ts*.9+i)+.38*Math.sin(u*Math.PI),-.085-.105*d+.025*Math.sin(ts*1.5+i)+(1-grow)*d)
 }
 list.forEach(({o,x,y,z,phase:a,speed,scale},j)=>{
 let r=clamp((b-.38)/.56),out=Math.sin(Math.min(1,b*1.18)*Math.PI),pull=(1-r)**2,stay=j<12
 if(!stay&&b>.92){o.visible=false;return}o.visible=true
 let k=1-(1-clamp(b*2.75))**3
 let tx=(j%2?1:-1)*width*[.37,.38,.77,.94,.56,.88,.65,.3,.98,.93,.23,.4][j%12]
 let ty=[2.64,-2.21,3.1,-1.21,-3.1,2.43,2.85,-2.82,1.49,-2.68,3.12,.8][j%12]
 let weight=stay?1-pull:0
 o.position.set(x*width*k*pull+weight*(tx+.25*Math.cos(ts+a)),(y*k-3.2*b*b)*pull+weight*(ty+.16*Math.sin(ts*1.7+a)),z+out*5+weight*(j%3===2?-3:3))
 o.scale.setScalar((stay?.72*weight:0)*scale+(1-weight)*scale*(.16+1.37*out)*k*(stay?1:pull))
 o.rotation.set(Math.cos(.9*ts+a)*.68+5*out*speed,a+ts*.39+out*4,a+ts*.62)
 })
 gl.render(scene,cam)
 }
 function frameLoop(t){
 timer=0
 if(!document.hidden&&(repaint||t-prev>=(mini?52:22))){draw(t);prev=t;repaint=false}
 if(!less&&!document.hidden)timer=requestAnimationFrame(frameLoop)
 }
 function refresh(){repaint=true;if(!timer)timer=requestAnimationFrame(frameLoop)}
 new ResizeObserver(()=>{size();refresh()}).observe(frame);document.addEventListener('visibilitychange',refresh)
 return (d,burst)=>{let now=performance.now();if(burst)start=now;else start=-10000;from=pos;target+=d>2?d-5:d< -2?d+5:d;if(burst)from=target;spin=now;refresh()}
}
