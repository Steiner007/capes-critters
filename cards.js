/* Drawing cards as HTML. */
'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function artStyle(c){const i=c.art, f=c.spell?'s0':'c'+Math.floor(i/32), k=i%32;return `background-image:url(art/${f}.webp);background-position:${k%8/7*100}% ${Math.floor(k/8)/3*100}%`}
const artHTML=k=>`<i class="art" style="${artStyle(card(k))}"></i>`;
const SPELLC={spell:['#3f8f86','#17453f'],quick:['#d8418f','#6d1744'],gear:['#8a7a5a','#43381f']};
const colors=c=>c.spell?SPELLC[c.kind]:[TYPES[c.type].c,TYPES[c.type].d];
const cvar=c=>{const [a,b]=colors(c);return `--c:${a};--d:${b}`};
const KINDN={spell:'Spell',quick:'Quick spell',gear:'Gear'};
const stageN=c=>c.rar==='L'?'Legendary':['Basic','Stage 1','Stage 2'][c.stage];
function cardHTML(k){
  const c=card(k), v=variantOf(k), cls=`card r-${c.rar}${v===1?' holo':v===2?' gold':''}`;
  if(c.spell)return `<div class="${cls}" style="${cvar(c)}"><div class="top"><span class="cost">${c.cost}</span><span class="nm">${c.name}</span></div><div class="win">${artHTML(k)}</div><div class="ln"><span>${KINDN[c.kind]}</span></div><div class="box"><span class="tx">${c.text}</span>${c.kind==='quick'?`<small class="kw">Play it ${c.use==='def'?'when a foe attacks':'when you attack'}.</small>`:''}</div><div class="ft"><span>${RAR[c.rar]}</span><span>${c.num}/${TOTAL_CARDS}</span></div></div>`;
  const at=(a,i)=>`<div class="at"><span class="pip">${a.cost}</span><b>${a.n}</b><span class="dm">${a.dmg}</span>${i?`<small>${FX[a.fx]}</small>`:''}</div>`;
  return `<div class="${cls}" style="${cvar(c)}"><div class="top"><span class="cost">${c.cost}</span><span class="nm">${c.name}</span><span class="hp">${c.hp}</span></div><div class="win">${artHTML(k)}</div><div class="ln"><span>${stageN(c)}${c.from?' from '+SPECIES[c.from].name:''}</span><span>${c.type}</span></div><div class="box">${c.atk.map(at).join('')}${c.kw.map(w=>`<small class="kw"><b>${KEYWORDS[w][0]}</b> ${KEYWORDS[w][1]}</small>`).join('')}</div><div class="ft"><span>Weak ${TYPES[c.type].weak}</span><span>Resists ${TYPES[c.type].resist}</span><span>${c.num}/${TOTAL_CARDS}</span></div></div>`;
}
const backHTML='<div class="back"><span>C&amp;C</span></div>';
/* ---------- small sound effects ---------- */
let AC=null;
function sfx(n){
  if(typeof S!=='undefined'&&S&&S.mute)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){return}
  const T={tap:[[520,.05]],cash:[[880,.07],[1320,.12]],good:[[523,.08],[659,.08],[784,.14]],bad:[[220,.12],[165,.16]],hit:[[140,.12,'sawtooth']],flip:[[700,.04],[900,.05]],rare:[[659,.09],[784,.09],[988,.09],[1318,.22]],win:[[523,.1],[659,.1],[784,.1],[1046,.3]],play:[[392,.06],[523,.08]],block:[[300,.08,'square'],[200,.08,'square']]}[n]||[[440,.05]];
  let t=AC.currentTime;for(const [f,d,w] of T){const o=AC.createOscillator(),g=AC.createGain();o.type=w||'triangle';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.8}
}
function toast(msg,cls){const d=document.createElement('div');d.className='toast '+(cls||'');d.textContent=msg;$('#toasts').append(d);while($('#toasts').children.length>3)$('#toasts').firstChild.remove();setTimeout(()=>d.remove(),2600)}
