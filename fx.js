/* Effects: hit sparks, attack orbs, screen shake, big callouts, pack reveal bursts, card tilt. Pure decoration: no game rules here. */
'use strict';
const VFX=(()=>{
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box=e=>e.getBoundingClientRect();
  const layer=()=>{let l=$('#fxl');if(!l){l=document.createElement('div');l.id='fxl';document.body.append(l)}return l};
  const tcol=k=>{try{const c=card(k);return c.spell?SPELLC[c.kind][0]:TYPES[c.type].c}catch(e){return '#fff'}};
  function burst(el,color,n,big){if(!el||calm())return;const r=box(el),L=layer(),cx=r.left+r.width/2,cy=r.top+r.height*.45;
    for(let i=0;i<n;i++){const p=document.createElement('i');p.className='fxp'+(i%3===0?' st':'');const a=Math.random()*Math.PI*2,d=(big?70:40)+Math.random()*(big?110:60),s=(big?9:6)+Math.random()*(big?12:7);
      p.style.cssText=`left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;background:${i%4===0?'#fff':color};--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;animation-duration:${420+Math.random()*380}ms`;L.append(p);setTimeout(()=>p.remove(),900)}
    const ring=document.createElement('i');ring.className='fxring';ring.style.cssText=`left:${cx}px;top:${cy}px;border-color:${color};--z:${big?3.2:2.2}`;L.append(ring);setTimeout(()=>ring.remove(),600)}
  function shot(from,to,color){return new Promise(res=>{if(!from||!to||calm())return res();const a=box(from),b=box(to),L=layer(),o=document.createElement('i');o.className='fxorb';o.style.cssText=`--c:${color};left:${a.left+a.width/2}px;top:${a.top+a.height*.45}px`;L.append(o);
    const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height*.45-(a.top+a.height*.45);
    const an=o.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:.4},{transform:`translate(calc(-50% + ${dx*.5}px),calc(-50% + ${dy*.5-30}px)) scale(1.2)`,opacity:1,offset:.55},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.9)`,opacity:1}],{duration:BX&&BX.fast?160:260,easing:'cubic-bezier(.4,0,.8,.6)'});
    an.onfinish=()=>{o.remove();res()}})}
  function flash(el,color){if(!el)return;const f=document.createElement('i');f.className='fxflash';f.style.background=color||'#fff';el.append(f);setTimeout(()=>f.remove(),360)}
  function quake(big){const b=$('#battle');if(!b||calm())return;fxClass(b,big?'quake2':'quake',big?520:360)}
  function big(text,cls){const b=$('#battle');if(!b)return;const d=document.createElement('div');d.className='fxbig '+(cls||'');d.textContent=text;b.append(d);setTimeout(()=>d.remove(),1150)}
  function glow(el,color){if(!el)return;const g=document.createElement('i');g.className='fxrays';g.style.setProperty('--c',color);el.append(g);setTimeout(()=>g.remove(),1100)}
  function confetti(n){if(calm())return;const L=layer(),C=['#ffd25e','#ff5fa8','#5fd0ff','#7dff8a','#ffffff','#c07bff'];
    for(let i=0;i<n;i++){const p=document.createElement('i');p.className='fxconf';p.style.cssText=`left:${Math.random()*100}vw;background:${C[i%C.length]};--r:${Math.random()*720-360}deg;--x:${Math.random()*80-40}px;animation-duration:${1400+Math.random()*1200}ms;animation-delay:${Math.random()*250}ms`;L.append(p);setTimeout(()=>p.remove(),3000)}}
  return {burst,shot,flash,quake,big,glow,confetti,tcol};
})();
/* ---- pack reveals: sparks for rare pulls ---- */
(function(){
  const pop=n=>requestAnimationFrame(()=>{const el=document.querySelectorAll('#opener .pull')[n],x=OP&&OP.c[n];if(!el||!x)return;const c=card(x.k),v=variantOf(x.k);
    if(v===2||c.rar==='L'){VFX.burst(el,'#ffd25e',34,1);VFX.confetti(70)}else if(c.rar==='E'||v===1){VFX.burst(el,v===1?'#7fe6ff':'#c07bff',24,1)}else if(c.rar==='R')VFX.burst(el,'#7fbfff',12)});
  const f0=ACT.flip,fa=ACT.flipAll;
  ACT.flip=n=>{const was=OP&&OP.c[+n]&&OP.c[+n].up;f0(n);if(!was)pop(+n)};
  ACT.flipAll=()=>{const down=OP?OP.c.map((x,i)=>x.up?-1:i).filter(i=>i>=0):[];fa();down.forEach((i,j)=>setTimeout(()=>pop(i),j*90))};
})();
/* ---- card tilt with light glare in the big card view ---- */
(function(){
  const z=$('#zoom');let cur=null;
  z.addEventListener('pointermove',e=>{const c=z.querySelector('.card');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(x<-.2||x>1.2||y<-.2||y>1.2){c.style.transform='';return}
    c.style.transform=`perspective(900px) rotateY(${(x-.5)*18}deg) rotateX(${(.5-y)*18}deg) scale(1.02)`;c.style.setProperty('--gx',(x*100)+'%');c.style.setProperty('--gy',(y*100)+'%');c.classList.add('tilt');cur=c});
  const reset=()=>{if(cur){cur.style.transform='';cur.classList.remove('tilt')}};z.addEventListener('pointerleave',reset);z.addEventListener('pointerup',reset);
})();
