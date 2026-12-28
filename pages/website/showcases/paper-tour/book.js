import * as T from '../arc-engine/three.js'
const pi=Math.PI,ink=0x193a3b,roof=0x2c5253,red=0xc53b20,gold=0xe9a249,ivory=0xfff1d0,cream=0xfff9e7
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),paints=new Map()
function patch(p,geo,x,y,z,c){
 if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.92,side:T.DoubleSide}))
 const m=new T.Mesh(geo,paints.get(c));m.position.set(x,y,z);p.add(m);return m
}
function box(p,x,y,z,w,h,d,c){let m=patch(p,cube,x,y,z,c);m.scale.set(w,h,d);return m}
function orb(p,x,y,z,w,h,d,c){let m=patch(p,ball,x,y,z,c);m.scale.set(w,h,d);return m}
function path(p,points,x,y,z,c,depth=.04){
 const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)))
 return patch(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1}),x,y,z,c)
}
function rod(p,x,y,u,v,z,w,c){
 let m=box(p,(x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v),w,w,c);m.rotation.z=Math.atan2(v-y,u-x);return m
}
// Each separate sheet hinges around its own crease. Batch its coloured faces for a single draw.
const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
function bind(g){
 g.updateWorldMatrix(true,true)
 let inv=g.matrixWorld.clone().invert(),xyz=[],normal=[],rgb=[]
 const v=new T.Vector3(),mat=new T.Matrix4(),nm=new T.Matrix3()
 g.traverse(o=>{
  if(!o.isMesh)return
  mat.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mat)
  let {position,normal:n}=o.geometry.attributes,idx=o.geometry.index,c=o.material.color
  for(let j=0;j<(idx||position).count;j++){
   let k=idx?idx.getX(j):j
   v.fromBufferAttribute(position,k).applyMatrix4(mat);xyz.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,k).applyNormalMatrix(nm);normal.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b)
  }
 })
 let geo=new T.BufferGeometry()
 for(let [attr,data] of [['position',xyz],['normal',normal],['color',rgb]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,3))
 const o=new T.Mesh(geo,matte);o.castShadow=o.receiveShadow=true;g.clear();g.add(o);return g
}
function lantern(p,x,y,z,r=.12){
 box(p,x,y,z,.015,r*4,.015,ink)
 orb(p,x,y,z,r,r*1.2,r,0xe13714)
 for(let k of [-1,1])box(p,x,y+k*r,z,r*1.32,r*.3,r,gold)
 box(p,x,y-r*1.65,z,r*.3,r*.9,.03,red)
}
function tree(p,x,z,h,shade,salt){
 let g=group(p,x,0,z);g.scale.setScalar(h)
 const leaf=(x,y,r,c,k)=>{
  let pts=[]
  for(let j=0;j<38;j++){let a=2*pi*j/38,s=r*(1+.085*Math.cos(a*7+salt)+.08*Math.sin(3*a+k));pts.push([Math.cos(a)*s,Math.sin(a)*s*.94])}
  path(g,pts,x,y,k,c,.035)
 }
 leaf(-.16,.6,.23,shade[0],0);leaf(.14,.57,.22,shade[0],.02);leaf(0,.81,.24,shade[1],.01)
 leaf(-.16,.68,.18,shade[1],.06);leaf(.12,.66,.18,shade[2],.045)
 rod(g,-.03,0,.01,.78,.12,.034,ink)
 for(let a of [-1,1]){
  rod(g,0,.32+a*.05,.2*a,.65+a*.03,.12,.016,ink)
  rod(g,.12*a,.5+a*.03,.13*a,.64+a*.03,.12,.012,ink)
 }
}
function eaves(g,y,w,d,c=roof){
 const W=w/2,H=w*.265
 // Four flared roof faces. Ribs follow the same lifted silhouette as the cornice.
 function point(i,j,side){
  let q=i/16,t=j/8
  let x=W*q*(1-.66*t),z=d*.56*(1-t)
  if(side%2){x=W*(1-.66*t);z=q*d*.56*(1-t)}
  return new T.Vector3((side===3?-1:1)*x,y+H*(.075+.92*t*t+.36*Math.pow(q,4)*(1-t)**3),(side===2?-1:1)*z)
 }
 const beam=(a,b,r,col)=>{
  const v=b.clone().sub(a)
  let m=box(g,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,r,v.length()+r*.24,col)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize())
 }
 for(let side=0;side<4;side++){
  let pts=[]
  for(let i=-16;i<16;i++)for(let j=0;j<8;j++){
   let a=point(i,j,side),b=point(i+1,j,side),r=point(i+1,j+1,side),s=point(i,j+1,side)
   pts.push(a,b,s,s,b,r)
   if(!(i%(side%2?4:2)))beam(a,s,.023,ink)
   if(!j){beam(a,b,.068,ink);beam(a.clone().setY(a.y-.05),b.clone().setY(b.y-.05),.027,gold)}
  }
  const geo=new T.BufferGeometry().setFromPoints(pts);geo.computeVertexNormals()
  patch(g,geo,0,0,0,0x3b6664)
 }
 box(g,0,y+H,0,w*.75,.071,.088,ink)
 for(let i of [-1,1]){
  rod(g,w*.32*i,y+H,w*.42*i,y+H*1.18,0,.062,ink)
  orb(g,w*.423*i,y+H*1.19,0,.055,.081,.055,gold)
 }
}
function pavilion(p,x,z,w,h){
 let g=group(p,x,0,z);box(g,0,.08,0,w,.16,1.55,ivory)
 for(let a of [-1,-.45,.45,1])for(let b of [-.62,.62]){
  box(g,a*w*.42,h*.5,b,.095,h,.095,red)
  box(g,a*w*.42,h-.13,b,.14,.12,.14,gold)
 }
 for(let b of [-.64,.64]){
  for(let y of [.28,.51,h-.24,h])box(g,0,y,b,w,.065,.07,red)
  for(let i=-8;i<=8;i++)box(g,i*w/18,.35,b,.03,.32,.03,red)
 }
 eaves(g,h,w*1.43,1.8)
 for(let a of [-1,1])lantern(g,w*.44*a,h-.24,.95,.13)
}
function bridge(g){
 const points=[[-2.33,0]]
 for(let i=-20;i<=20;i++){let q=i/20;points.push([2.33*q,.18+1.06*(1-q*q)])}
 points.push([2.33,0])
 for(let i=0;i<=28;i++){let a=i/28*pi;points.push([Math.cos(a)*1.13,Math.sin(a)*.995])}
 path(g,points,0,0,-.34,0xf2dfb9,.68)
 for(let z of [-.34,.36]){
  const arc=x=>.18+1.06*(1-(x/2.33)**2)
  for(let i=-8;i<=8;i++){
   let x=i*2.33/8,y=arc(x)
   if(i%2===0){box(g,x,y+.13,z,.072,.37,.075,ivory);orb(g,x,y+.34,z,.067,.07,.067,gold)}
   if(i<8){let v=(i+1)*2.33/8;for(let t of [.02,.235])rod(g,x,y+t,v,arc(v)+t,z,.052,t<.1?0x97502c:red)}
  }
 }
 for(let i=0;i<=24;i++){
  let a=i*pi/24
  let m=box(g,1.19*Math.cos(a),1.046*Math.sin(a),.36,.119,.112,.04,i%2?0xc39566:0xdcb789);m.rotation.z=a-pi/2
 }
}
function boat(g){
 let hull=path(g,[[-.92,.23],[-.63,.03],[.6,.03],[.9,.26],[.57,.18],[-.53,.18]],0,0,-.17,0x7e3b20,.34)
 box(g,0,.275,0,.77,.25,.34,0xa3502b)
 for(let i=-1;i<=1;i++)box(g,i*.25,.29,.18,.16,.15,.03,0xffbe5e)
 box(g,0,.44,0,.94,.12,.52,ink)
 rod(g,.49,.37,1.06,0,.16,.037,0x874225)
}
const green=[0x136356,0x449164,0x8caf52],orange=[0xc73a14,0xec5f1e,0xffa127],blue=[0x143d40,0x1d625a,0x287f72],pink=[0xd85a46,0xff9a81,0xffcab2]
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3
export function build(stage,mini,less,day){
 const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 gl.setPixelRatio(mini?.78:Math.min(devicePixelRatio,1.7));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
 stage.append(gl.domElement)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.1,100)
 const light=new T.DirectionalLight(0xffefd9,2.3)
 light.position.set(-5,10,5);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:30});light.shadow.mapSize.setScalar(mini?1024:2048);light.shadow.bias=-.0004;light.shadow.normalBias=.019
 scene.add(light,new T.HemisphereLight(0xfffafd,0xffd9c4,1.87))
 const book=group(scene),binding=group(book)
 box(binding,0,-.31,0,10.85,.12,6.66,0x20413d)
 for(let i=-1;i<=1;i++){
  for(let j=0;j<7;j++)box(binding,i*2.66,-.236+j*.034,0,5.28-(j%2)*.025,.036,6.4-(j%2)*.055,j===6?cream:j%2?0xe9c893:0xffe9be)
  box(binding,0,-.13,0,.078,.27,6.52,0xc3955d)
  for(let z of [-3.02,3.02])box(binding,i*2.64,-.01,z,4.96,.017,.022,gold)
  box(binding,i*5.13,-.012,0,.022,.018,6.055,gold)
 }
 box(binding,-2.9,-.175,3.58,.41,.039,.91,red)
 bind(binding)
 const shadow=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.21,color:0x602f20}))
 shadow.rotation.x=-pi/2;shadow.receiveShadow=true;shadow.position.y=-.39;scene.add(shadow)
 const leaf=new T.PlaneGeometry(5.24,6.32,28,1)
 const paper=new T.Mesh(leaf,new T.MeshStandardMaterial({color:0xfff2cf,roughness:1,side:T.DoubleSide}))
 book.add(paper);paper.castShadow=paper.receiveShadow=true
 let flip=0,sign=1
 function flipPage(t){
  let k=clamp((t-flip-(mini?20:210))/(mini?580:705))
  paper.visible=!!flip&&k>0&&k<1
  if(!paper.visible)return
  let attr=leaf.attributes.position
  for(let i=0;i<58;i++){
   let r=(i%29)/28,q=pi*(.5-.5*Math.cos(pi*k))+.37*(.41-r)*Math.sin(k*pi)
   attr.setXYZ(i,sign*5.24*r*Math.cos(q),5.24*r*Math.sin(q)+.02,i<29?-3.16:3.16)
  }
  attr.needsUpdate=true;leaf.computeVertexNormals()
 }
 let sheets=[],skiff,turn,sun,swifts=[],index=-1,start=0,old,stamp=0,phi=0,desired=0,moving=false,raf
 function sheet(x,z,delay,make,flat=false){
  let g=group(book,x,0,z);make(g);bind(g);sheets.push({g,delay,flat});return g
 }
 function landscape(d){
  for(let {g} of sheets){g.children[0].geometry.dispose();book.remove(g)}
  index=d;sheets=[];swifts=[]
  let hue=[0x39aaa1,0x469488,0x4a969c][d]
  sheet(0,0,0,g=>{
   let points=[[-4.99,-1.16],[4.98,-1.16],[4.98,1.38],[4,1.96],[3.4,1.8],[2.6,2.35],[1,2.2],[.4,2.75],[-.56,2.55],[-1.3,2.19],[-2,2.32],[-3.45,1.9],[-4.65,2.03],[-5,1.83]]
   let pool=path(g,points,0,.018,0,hue,.018);pool.rotation.x=pi/2
   for(let j=0;j<88;j++){
    let x=Math.sin(j*23.66)*4.45,z=-.9+2.82*((j*47)%89)/89
    box(g,x,.029,z,.07+(j%9)*.045,.009,.019,j%3?0x98d8b5:0xfff7c9)
   }
   for(let i of [-1,1]){
    for(let j=0;j<13;j++)box(g,i*(2.43+.202*j),.06,1.16+.28*Math.sin(j/2),.19,.088,.42,ivory)
   }
  },true)
  sun=sheet(d===2?-.22:2.84,-2.86,0,g=>{let m=patch(g,new T.CylinderGeometry(.89,.89,.06,64),0,2.96,0,d===1?0xffb657:0xfb5726);m.rotation.x=pi/2})
  for(let i=0;i<3;i++)sheet(0,-2.68+.22*i,.08+i*.07,g=>{
   let pts=[[-4.96,0]]
   for(let j=0;j<=54;j++){
    let x=j/54*9.92-4.96,y=1.2+(Math.sin(x*1.87+i*4)+.7*Math.sin(x*3+i*6)+.23*Math.sin(x*11))*.53
    pts.push([x,Math.max(.4,(y+1.3-.48*i)*(.6+.4*clamp((x+4.7)/4)))])
   }
   pts.push([4.96,0]);path(g,pts,0,0,0,[0x8fbfaf,0x57968d,0x216866][i])
  })
  sheet(0,-1.85,.22,g=>{
   for(let i=0;i<9;i++)tree(g,-4.35+i*1.1,0,1.5+Math.cos(i*5.33)*.57,[green,blue,d===1?pink:orange][i%3],i)
  })
  if(d===0){
   sheet(0,-1.18,.32,g=>{house(g,-3.45,0,1.7,.94);house(g,-1.68,0,1.65,1.38);house(g,.07,0,1.73,1.68);house(g,1.62,0,1.28,1.17);house(g,3.4,0,1.82,1.5)})
   sheet(.4,.25,.53,bridge)
  }else if(d===1){
   sheet(.64,-.54,.32,g=>{pavilion(g,.46,-.12,2.57,1.65);pavilion(g,-2.06,-.65,1.48,1.12);pavilion(g,2.91,-.55,1.3,.95)})
   sheet(-2.24,.25,.52,g=>{
    const m=patch(g,new T.TorusGeometry(.88,.125,7,64),0,.82,0,ivory)
    box(g,0,.046,0,1.13,.11,.31,0xdcb782)
   })
   sheet(0,.9,.6,g=>{for(let j=0;j<14;j++){
    let x=2+Math.cos(j*31.9)*1.53,z=.56*Math.sin(j*26),h=.16+.36*(j%4)/4
    orb(g,x,.044,z,.28,.046,.19,0x397550)
    if(j%3){box(g,x,h/2,z,.02,h,.02,green[2]);for(let k=-1;k<=1;k++){orb(g,x+.079*k,h,z,.076,.15,.064,k===0?0xffcec5:0xf26d82).rotation.z=-k*.72}}
   }})
  }else{
   sheet(1.16,-1.05,.24,g=>{
    g.rotation.z=-.052
    for(let i=0;i<7;i++){
     let y=i*.48,r=1.09-i*.082
     patch(g,new T.CylinderGeometry(r*.75,r*.78,.57,8),0,y+.28,0,0xe5b272)
     for(let j=-2;j<=2;j++){let a=j*pi/4;box(g,Math.sin(a)*r*.733,y+.24,Math.cos(a)*r*.733,.18,.29,.052,ink).rotation.y=a}
     patch(g,new T.CylinderGeometry(r*.75,r,.155,8),0,y+.47,0,ink)
     patch(g,new T.CylinderGeometry(r,r,.048,8),0,y+.39,0,0xbb6834)
    }
   })
   sheet(-1.53,-.45,.43,g=>{pavilion(g,-.74,0,1.94,1.22);house(g,4.92,0,1.75,1.1)})
   sheet(1,.39,.56,g=>{g.scale.setScalar(.72);bridge(g)})
  }
  for(let k of [-1,1])sheet(4*k,.32,.37+(k+1)*.08,g=>{
   tree(g,.21*k,0,k>0?2.12:1.63,d===2?orange:green,3)
   tree(g,-.64*k,.28,1.18,d===2?green:orange,8)
   tree(g,.51*k,.84,.91,blue,2)
  })
  skiff=sheet(-.5,1.73,.7,boat)
  sheet(0,-2.79,.27,g=>{
   for(let [x,y,k] of [[1.5,3.37,1],[3.94,2.9,.7],[-2.36,2.45,.55]]){
    let h=group(g,x,y,0);h.scale.setScalar(k)
    for(let [u,v,r] of [[-.42,.01,.24],[-.16,.043,.27],[.11,.075,.38],[.44,.021,.22]])orb(h,u,v,0,r,r*.46,.04,cream)
    box(h,0,0,0,1.72,.063,.046,cream)
    box(h,-.3,-.14,0,1.1,.027,.02,cream)
   }
  })
  for(let i=0;i<3;i++)swifts.push(sheet(-.5+i*.39,-2.2,.64+.06*i,g=>{
   path(g,[[-.17,.08],[-.09,.085],[0,.029],[.1,.112],[.22,.14],[.1,.075],[0,-.03],[-.1,.058]],0,2.91+.21*(i%2),0,ink,.02)
  }))
  start=performance.now();turn=null;old=d
 }
 function size(){
  let w=stage.clientWidth,h=stage.clientHeight,ratio=w/h
  let span=ratio>1.2?Math.max(15.22,ratio*9.87):Math.max(12.8,ratio*10.8)
  cam.left=-span/2;cam.right=span/2;cam.top=span/ratio/2;cam.bottom=-cam.top
  let center=ratio>1.2?.97:ratio>.8?2.33:1.55+(span/ratio)*.078
  cam.position.set(0,center+8.9,17);cam.lookAt(0,center,0);cam.updateProjectionMatrix()
  book.position.x=ratio>1.2?1.25:0
  gl.setSize(w,h,false);refresh()
 }
 function frame(t){
  raf=0
  if(document.hidden)return
  if(!less)raf=requestAnimationFrame(frame)
  if(!less&&t-stamp<(mini?42:24))return
  stamp=t
  flipPage(t)
  if(turn!==null&&t-turn>=(mini?330:800))landscape(old)
  let time=less?0:t/1000,age=(t-start)/1000
  phi+=(desired-phi)*.13;book.rotation.y=-.18+phi+Math.sin(time*.51)*.058
  for(let {g,delay,flat} of sheets){
   let f=less?1:mini?(turn===null?.44+.56*ease((age-delay*.35)/.54):1-.56*clamp((t-turn)/330)**2):turn===null?ease((age-delay)/.73):1-clamp((t-turn)/350)**2
   if(flat){g.scale.setScalar(Math.max(.002,f));continue}
   g.rotation.x=-(1-f)*1.42;g.scale.y=.01+.99*f;g.visible=f>.022
  }
  for(let [i,b] of swifts.entries()){b.position.x=-.33+i*.55+Math.sin(time*.49)*.62;b.position.y=.22+Math.sin(time*2.12+i)*.084}
  skiff.position.x=-.53+.86*Math.sin(time*.58);skiff.rotation.z=.028*Math.sin(time*2.22);skiff.position.y=.021+.016*Math.sin(time*2)
  gl.render(scene,cam)
 }
 function refresh(){if(!raf)raf=requestAnimationFrame(frame)}
 landscape(day);size()
 new ResizeObserver(size).observe(stage);document.addEventListener('visibilitychange',refresh)
 return {show(n){desired=0;if(less)landscape(n);else if(n===index&&turn===null){start=performance.now()}else{sign=(n-index+3)%3===2?-1:1;turn=performance.now();flip=turn;old=n}refresh()},rotate(r){if(less)phi=r;desired=r;refresh()}}
}
function house(g,x,z,w,h){
 let p=group(g,x,0,z)
 box(p,0,h/2,0,w,h,.92,cream)
 box(p,0,.09,0,w,.18,.97,roof)
 for(let i=-1;i<=1;i++){
  let dx=i*w*.31
  box(p,dx,h*.56,.47,w*.22,h*.51,.047,ink)
  for(let k=-1;k<=1;k++)box(p,dx+k*w*.052,h*.57,.51,.022,h*.47,.02,0xba7444)
  for(let k of [.5,.7])box(p,dx,h*k,.51,w*.22,.027,.02,0xe7ae77)
 }
 for(let k of [-1,1]){
  box(p,0,h+.12,k*.25,w+.24,.135,.71,roof).rotation.x=k*.44
  for(let n=-9;n<=9;n++)box(p,n*w/18,h+.2,k*.25,.029,.025,.68,ink).rotation.x=k*.44
  box(p,k*w*.49,h+.15,0,.08,.47,.97,ivory)
  box(p,k*w*.49,h+.41,0,.13,.08,1.04,ink)
 }
 box(p,0,h+.33,0,w+.13,.095,.11,ink)
 lantern(p,w*.42,h*.78,.67)
}
