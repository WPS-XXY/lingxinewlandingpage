;(()=>{
 const input=document.querySelector('#inputPy')
 let strip=document.createElement('div');strip.id='tonekeys';input.after(strip)
 for(let [k,txt] of ['一声 ˉ','二声 ˊ','三声 ˇ','四声 ˋ','轻声'].entries()){
 let b=document.createElement('button');b.type='button';b.textContent=txt;strip.append(b)
 b.onclick=()=>{let s=input.value.trimEnd(),m=s.match(/[a-züv]+[1-5]?$/i)
 if(!m){input.focus();return}
 let w=m[0].toLowerCase().replace(/[1-5]/,'').replace('v','ü')
 let idx=w.includes('a')?w.indexOf('a'):w.includes('e')?w.indexOf('e'):w.includes('ou')?w.indexOf('o'):Math.max(...Array.from('iouü',v=>w.lastIndexOf(v)))
 if(idx<0)return
 input.value=s.slice(0,m.index)+w.slice(0,idx)+w[idx]+['\u0304','\u0301','\u030c','\u0300',''][k]+w.slice(idx+1)+' ';input.value=input.value.normalize('NFC');input.dispatchEvent(new Event('input'));input.focus()}
 }
})()
;(()=>{
 const row=document.createElement('div');row.className='penrow'
 row.innerHTML='<canvas width="880" height="220" aria-label="手写练字区"></canvas><div>试写区<br><button>清空</button></div>'
 document.querySelector('.answer-grid').append(row)
 const c=row.firstChild,g=c.getContext('2d')
 g.strokeStyle='#27231f';g.lineWidth=9;g.lineCap='round'
 function xy(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*880/r.width,(e.clientY-r.top)*220/r.height]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...xy(e))}
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){g.lineTo(...xy(e));g.stroke()}}
 const clear=()=>g.clearRect(0,0,880,220)
 row.querySelector('button').onclick=clear
 new MutationObserver(clear).observe(document.querySelector('#practiceCount'),{childList:true,subtree:true,characterData:true})
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
$('#btnPlay').addEventListener('click',e=>e.currentTarget.animate([{outline:'1px solid #ad3e29'},{outline:'22px solid transparent'}],{duration:730,iterations:2}))
})()
