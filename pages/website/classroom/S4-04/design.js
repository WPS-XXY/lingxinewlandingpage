document.querySelectorAll('.char-box').forEach(async box=>{let c=box.firstElementChild.textContent;let {strokes}=await(await fetch(c+'.json')).json();box.insertAdjacentHTML('beforeend','<svg viewBox="0 0 1024 1024"><g transform="translate(0 900) scale(1 -1)">'+strokes.map((d,i)=>'<path d="'+d+'" fill="#d6c8bb" style="--delay:'+i*3/strokes.length+'s"/>').join('')+'</g></svg>')})


document.querySelectorAll('#dipper .star').forEach((e,i)=>e.style.setProperty('--lag',i*.36+'s'))
