import * as T from './three.js'
export {T}
export const $=s=>document.querySelector(s),mini=window.frameElement?.dataset.motionCover==='1',less=matchMedia('(prefers-reduced-motion:reduce)').matches
export const mix=(a,b,f)=>a+(b-a)*f,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function stage(bg,size=0){
 const scene=new T.Scene(), cam=size?new T.OrthographicCamera(-10,10,10,-10,.1,300):new T.PerspectiveCamera(48,1,.1,350)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const el=renderer.domElement
 document.body.prepend(el)
 el.setAttribute('aria-label',document.title)
 renderer.setPixelRatio(mini?.65:Math.min(2,devicePixelRatio))
 if(bg)scene.background=new T.Color(bg)
 function resize(){
   const r=innerWidth/innerHeight
   if(size){cam.top=size/2*Math.max(1,1/r);cam.bottom=-cam.top;cam.right=cam.top*r;cam.left=-cam.right}
   else cam.aspect=r
   cam.updateProjectionMatrix()
   renderer.setSize(innerWidth,innerHeight)
 }
 resize();addEventListener('resize',resize)
 function light(sky,floor,dir,x,y,z){
   scene.add(new T.HemisphereLight(sky,floor,1.95))
   const sun=new T.DirectionalLight(dir,2.1);sun.position.set(x,y,z);scene.add(sun)
 }
 let last=0,t=0
 function loop(fn){
   function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden||now-last<(mini?50:13))return
    const dt=Math.min(.06,(now-last)/1000);last=now;t+=dt
    fn(dt,t);renderer.render(scene,cam)
   }
   requestAnimationFrame(frame)
 }
 return {scene,cam,el,loop,light}
}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,18,12),mats=new Map()
export function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
export function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){
 if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.7}))
 let m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
export const box=(p,c,...args)=>mesh(p,cube,c,...args),orb=(p,c,...args)=>mesh(p,ball,c,...args)
export const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1})
export function flatten(root){
 const batches=new Map();root.updateWorldMatrix(true,true);const local=root.matrixWorld.clone().invert()
 root.traverse(m=>{if(m.isMesh){if(!batches.has(m.geometry))batches.set(m.geometry,new Map());let map=batches.get(m.geometry);if(!map.has(m.material))map.set(m.material,[]);map.get(m.material).push(local.clone().multiply(m.matrixWorld))}})
 root.clear()
 for(const [geo,map] of batches)for(const [mat,list] of map){let batch=new T.InstancedMesh(geo,mat,list.length);list.forEach((a,i)=>batch.setMatrixAt(i,a));root.add(batch)}
}
export function record(key,n){let best=n;try{best=Math.max(n,+localStorage.getItem('arc-'+key)||0);if(!mini)localStorage.setItem('arc-'+key,best)}catch{}return best}
