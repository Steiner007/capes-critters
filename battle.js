/* Battle screen: draws the state from engine.js and plays its events one by one. */
'use strict';
let B=null,BX=null;               // B = rules state, BX = screen state
const wait=ms=>new Promise(r=>setTimeout(r,ms*(BX&&BX.fast?.45:1)));
function startBattle(o){
  BX={o,sel:null,tgt:null,busy:true,fast:!!S.fast,id:Math.random()};B=newBattle(o.mine,o.theirs,{});
  document.body.classList.add('inbattle');$('#battle').hidden=false;drawBattle();banner(B.first===0?'You go first':o.foe+' goes first').then(()=>{BX.busy=false;pump()});
}
const isMe=()=>B.phase!=='over'&&B.who===0;
function unitHTML(u,w,f,big){
  if(!u)return `<div class="unit empty" data-u="${w}${f}"></div>`;
  const c=card(u.k),h=Math.max(0,uHP(u)),m=uMax(u),t=[];
  for(const k of ['fly','guard','rush','drain'])if(has(u,k))t.push(`<i>${KEYWORDS[k][0]}</i>`);
  if(u.gear&&!['wings','badge','fangs'].includes(u.gear))t.push(`<i class="gear">${SPELLS[u.gear].name}</i>`);
  if(u.burn)t.push('<i class="bad">Burn</i>');if(u.chill)t.push('<i class="bad">Chill</i>');if(u.daze)t.push('<i class="bad">Daze</i>');if(u.hard)t.push('<i class="gear">Hardened</i>');
  const tired=f>0&&u.blocks>=(has(u,'guard')?2:1);
  return `<button class="unit r-${c.rar}${canTap(w,f)?' can':''}${tired?' tired':''}" data-u="${w}${f}" data-act="bunit:${w}${f}" style="${cvar(c)}" aria-label="${c.name}, ${h} of ${m} HP"><span class="tags">${t.join('')}</span>${artHTML(u.k)}<span class="u1"><span><b>${c.name}</b>${h}</span><span class="hpb"><i class="${h/m<.35?'lo':''}" style="width:${100*h/m}%"></i></span></span></button>`;
}
function canTap(w,f){
  if(!isMe()||BX.busy)return false;const L=BX.L||[];
  if(BX.tgt)return BX.tgt.some(m=>m.f===f&&BX.tw===w);
  if(B.phase==='defend')return w===0&&L.some(m=>m.t==='block'&&m.f===f);
  if(B.phase==='promote')return w===0&&L.some(m=>m.f===f);
  return false;
}
function sideHTML(w){const s=B.p[w],me=w===0;let en='';for(let i=0;i<Math.max(s.max,s.en);i++)en+=`<i class="${i<s.en?'on':''}"></i>`;
  return `<div class="bside ${me?'me':'foe'}"><b>${me?'You':esc(BX.o.foe)}</b><span class="pts" aria-label="${s.pts} of 3 points">${[0,1,2].map(i=>`<i class="${i<s.pts?'on':''}"></i>`).join('')}</span><span class="mute">${me?`${s.deck.length} in deck`:`${s.hand.length} in hand`}</span><span class="en"><b>${s.en}</b>${en}</span>${me?'':'<button data-act="bmenu" aria-label="Battle menu">?</button>'}</div>`}
function drawBattle(){
  if(!B)return;const me=B.p[0],foe=B.p[1];BX.L=isMe()&&!BX.busy?legal(B):[];
  const sc=$('.hand')?.scrollLeft||0;
  const hand=me.hand.map((k,h)=>`<button class="${BX.L.some(m=>m.h===h)?'can':''}" data-act="bhand:${h}" aria-label="${card(k).name}">${cardHTML(k)}</button>`).join('');
  $('#battle').innerHTML=sideHTML(1)+`<div class="bench b1">${[1,2,3].map(f=>unitHTML(foe.field[f],1,f)).join('')}</div><div class="mid">${unitHTML(me.field[0],0,0,1)}${unitHTML(foe.field[0],1,0,1)}</div><div class="bench b0">${[1,2,3].map(f=>unitHTML(me.field[f],0,f)).join('')}</div>${sideHTML(0)}<div id="bmsg">${msgHTML()}</div><div class="acts">${actsHTML()}</div><div class="hand">${hand}</div>`;
  $('.hand').scrollLeft=sc;
}
const moveTxt=(w,i,f)=>{const u=B.p[w].field[0],t=B.p[1-w].field[f];return calcDmg(B,w,i,f)};
function msgHTML(){
  if(B.phase==='over')return '';
  if(BX.busy||!isMe())return BX.note||(BX.busy?'':`${esc(BX.o.foe)} is thinking…`);
  if(BX.tgt)return BX.tmsg;
  if(B.phase==='lead')return 'Pick a Basic creature from your hand to start in the Active spot.';
  if(B.phase==='promote')return 'Your Active was knocked out. Tap a benched creature to send in.';
  if(B.phase==='defend'){const a=B.p[1].field[0],d=calcDmg(B,1,B.atk.i,B.atk.f),bl=BX.L.some(m=>m.t==='block'),q=BX.L.some(m=>m.t==='quick');
    return `${card(a.k).name} uses ${card(a.k).atk[B.atk.i].n} for ${d} on ${card(B.p[0].field[B.atk.f].k).name}. ${bl&&q?'Tap a glowing creature to block, or play a Quick spell.':bl?'Tap a glowing creature to block it.':'Play a Quick spell?'}`}
  if(B.phase==='counter')return B.atk.dq?`${esc(BX.o.foe)} played ${SPELLS[B.atk.dq].name}. Answer with a Quick spell?`:`${B.atk.f?'It was blocked! ':''}Boost your attack with a Quick spell?`;
  if(B.turn===1)return 'No attacking on the first turn. Fill your bench.';
  const a=B.p[0].field[0];if(BX.L.some(m=>m.t==='evolve'))return 'You can evolve! Tap the glowing evolution in your hand.';
  if(a&&!BX.L.some(m=>m.t==='attack')&&a.born===B.turn)return `${card(a.k).name} just came in, so it attacks next turn.`;
  if(BX.L.some(m=>m.h!=null))return 'Play glowing cards, then attack. Saved energy pays for Quick spells on their turn.';
  return 'Attacking ends your turn.';
}
function actsHTML(){
  if(B.phase==='over'||BX.busy||!isMe())return '';
  if(BX.tgt)return '<button class="end" data-act="bcancel">Cancel</button>';
  if(B.phase==='defend')return `<button class="end" data-act="bdo:pass">${B.atk.f?'Done':'Take the hit'}</button>`;
  if(B.phase==='counter')return '<button class="go" data-act="bdo:pass">Attack now</button>';
  if(B.phase!=='main')return '';
  const a=B.p[0].field[0];let h='';
  if(a)card(a.k).atk.forEach((t,i)=>{const ok=BX.L.some(m=>m.t==='attack'&&m.i===i),d=B.p[1].field[0]?moveTxt(0,i,0):t.dmg;h+=`<button class="${ok?'go':''}" ${ok?'':'disabled'} data-act="batk:${i}">${t.n} ${d}<small>${atkCost(a,i)} energy</small></button>`});
  return h+'<button class="end" data-act="bdo:end">End turn</button>';
}
/* ---- player input ---- */
async function doMove(m){if(!B||BX.busy)return;BX.busy=true;BX.tgt=null;$('#zoom').hidden=true;act(B,m);await playEvents();if(!B)return;BX.busy=false;pump()}
async function pump(){
  if(!B)return;const id=BX.id;drawBattle();if(B.phase==='over')return finishBattle();
  if(isMe())return;
  BX.busy=true;await wait(B.phase==='main'?650:350);if(!B||BX.id!==id)return;
  const m=aiMove(B,BX.o.skill??.8);act(B,m);await playEvents();if(!B||BX.id!==id)return;BX.busy=false;pump();
}
Object.assign(window.ACT=window.ACT||{},{
  'bdo':t=>{if(isMe())doMove({t})},
  'batk':i=>{if(isMe())doMove({t:'attack',i:+i})},
  'bcancel':()=>{BX.tgt=null;drawBattle()},
  'bunit':a=>{const w=+a[0],f=+a[1],u=B.p[w].field[f];if(!u)return;
    if(canTap(w,f)){if(BX.tgt)return doMove(BX.tgt.find(m=>m.f===f));return doMove(BX.L.find(m=>(m.t==='block'||m.t==='promote')&&m.f===f))}
    const sw=(BX.L||[]).find(m=>m.t==='swap'&&m.f===f&&w===0);
    zoom(u.k,`${uHP(u)} of ${uMax(u)} HP left.${u.burn?' Burned: 10 damage after each of its turns.':''}${u.chill?' Chilled: attacks cost 1 more.':''}${u.daze?' Dazed: next attack does 20 less.':''}`,sw?[['Switch to Active (1 energy)','bswap:'+f,'go']]:[])},
  'bswap':f=>doMove({t:'swap',f:+f}),
  'bhand':h=>{h=+h;const k=B.p[0].hand[h],c=card(k),ms=(BX.L||[]).filter(m=>m.h===h);let b=[],why='';
    if(ms.length){const n={lead:'Start with this one',play:`Play (${c.cost} energy)`,evolve:`Evolve (${c.cost} energy)`,spell:`Play (${c.cost} energy)`,quick:`Play (${c.cost} energy)`}[ms[0].t];b=[[n,'bplay:'+h,'go']]}
    else if(isMe()&&!BX.busy&&B.phase==='main'){
      why=c.kind==='quick'?(c.use==='def'?`Hold ${c.cost} energy and play this when ${esc(BX.o.foe)} attacks.`:'You can play this after you declare an attack.'):c.cost>B.p[0].en?`Costs ${c.cost} energy. You have ${B.p[0].en}.`:c.from?`Needs ${SPECIES[c.from].name} in play since an earlier turn.`:!c.spell?'Your bench is full.':'Nothing to use it on right now.'}
    zoom(k,why,b)},
  'bplay':h=>{h=+h;$('#zoom').hidden=true;const ms=BX.L.filter(m=>m.h===h);if(!ms.length)return;
    if(ms[0].f==null)return doMove(ms[0]);if(ms.length===1&&ms[0].t==='evolve')return doMove(ms[0]);
    const c=card(B.p[0].hand[h]);BX.tgt=ms;BX.tw=c.tgt==='foe'||c.tgt==='foebench'?1:0;BX.tmsg=`${c.name}: tap a glowing creature.`;drawBattle()},
  'bmenu':()=>sheet('Battle',HOWTO+`<div class="row"><span class="g">Faster animations</span><button data-act="bfast">${S.fast?'On':'Off'}</button></div><div class="row"><span class="g">Give up this battle</span><button class="warn" data-act="bquit">Concede</button></div>`,{short:1}),
  'bfast':()=>{S.fast=!S.fast;BX.fast=S.fast;ACT.bmenu()},
  'bquit':()=>{closeSheet();if(!B)return;BX.busy=true;B.winner=1;B.phase='over';drawBattle();finishBattle()},
  'bleave':()=>{const o=BX.o,w=B.winner===0;B=null;BX=null;$('#battle').hidden=true;$('#battle').innerHTML='';document.body.classList.remove('inbattle');o.done&&o.done(w)}
});
const HOWTO=`<p><b>Win</b> by knocking out creatures for 3 points. Most are worth 1, legendaries are worth 2. You also win if the other side has no creatures left.</p>
<p><b>Energy</b> refills every turn and grows by 1, up to 8. It pays for creatures, evolving, attacks and spells.</p>
<p><b>Attack</b> with your Active creature once a turn. That ends your turn. New creatures wait a turn unless they have Rush.</p>
<p><b>Block</b> by jumping a benched creature in front of an attack. Each can block once a round, or twice with Guard. Only Flying blocks Flying.</p>
<p><b>Quick spells</b> are played during attacks, even on the other player's turn. Save energy for them.</p>
<p><b>Evolve</b> a creature that has been out since an earlier turn. It keeps its damage and gear and shakes off burn, chill and daze.</p>
<p><b>Types:</b> hitting a weakness does ${WEAK} more. A resistance takes ${RESIST} off.</p>`;
/* ---- playing events ---- */
const uEl=(w,f)=>document.querySelector(`#battle [data-u="${w}${f}"]`);
function fxClass(e,c,ms){if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),ms||500)}
function num(w,f,t,cls){const e=uEl(w,f);if(!e)return;const d=document.createElement('span');d.className='dmgn '+(cls||'');d.textContent=t;e.append(d);setTimeout(()=>d.remove(),900)}
async function banner(t){const d=document.createElement('div');d.className='banner';d.textContent=t;$('#battle').append(d);await wait(900);d.remove()}
async function showCard(k,label){const d=document.createElement('div');d.className='played';d.innerHTML=cardHTML(k);$('#battle').append(d);BX.note=label;const m=$('#bmsg');if(m)m.textContent=label;await wait(950);d.remove()}
async function playEvents(){
  const ev=B.ev.splice(0),who=w=>w?BX.o.foe:'You';let atkF=0;
  for(let n=0;n<ev.length;n++){const e=ev[n];if(!B)return;
    switch(e.t){
      case 'turn':BX.note='';drawBattle();sfx('tap');await banner(e.w?BX.o.foe+"'s turn":'Your turn');break;
      case 'lead':drawBattle();break;
      case 'play':drawBattle();fxClass(uEl(e.w,e.f),'pop');sfx('play');await wait(e.w?450:220);break;
      case 'evolve':sfx('rare');if(e.w)await showCard(e.k,`${who(e.w)} evolves into ${card(e.k).name}!`);drawBattle();fxClass(uEl(e.w,e.f),'pop');await wait(350);break;
      case 'spell':case 'quick':sfx('play');await showCard(e.k,`${who(e.w)} play${e.w?'s':''} ${card(e.k).name}.`);break;
      case 'declare':{const a=B.p[e.w].field[0]||null;BX.note=`${who(e.w)} attack${e.w?'s':''}!`;$('#bmsg').textContent=BX.note;fxClass(uEl(e.w,0),'pop');await wait(300);break}
      case 'block':{const k=B.p[e.w].field[e.f];$('#bmsg').textContent=`${k?card(k.k).name:'A creature'} jumps in to block!`;fxClass(uEl(e.w,e.f),'pop');sfx('block');await wait(600);break}
      case 'fizzle':$('#bmsg').textContent='The Quick spell fizzles out!';await wait(500);break;
      case 'hit':fxClass(uEl(e.w,0),e.w?'lungeL':'lungeR',400);await wait(180);sfx(e.n?'hit':'block');fxClass(uEl(1-e.w,e.f),'shake',400);num(1-e.w,e.f,e.n?'-'+e.n:'Dodged!');if(e.eff&&e.n)$('#bmsg').textContent='Hits a weakness!';await wait(620);break;
      case 'hurt':fxClass(uEl(e.w,e.f),'shake',400);num(e.w,e.f,'-'+e.n);await wait(260);break;
      case 'heal':num(e.w,e.f,'+'+e.n,'h');await wait(240);break;
      case 'ko':uEl(e.w,e.f)?.classList.add('ko');sfx('bad');$('#bmsg').textContent=`${card(e.k).name} is knocked out! ${e.w?'You get':BX.o.foe+' gets'} ${e.pts} point${e.pts>1?'s':''}.`;await wait(750);break;
      case 'swap':drawBattle();fxClass(uEl(e.w,0),'pop');await wait(250);break;
    }}
  BX.note='';
}
function finishBattle(){
  const w=B.winner===0;sfx(w?'win':'bad');const x=BX.o.reward?BX.o.reward(w):'';
  const d=document.createElement('div');d.className='result';d.innerHTML=`<h2>${w?'You win!':'You lose'}</h2><p>${B.p[0].pts} to ${B.p[1].pts} in ${B.turn} turns against ${esc(BX.o.foe)}.</p>${x?`<p>${x}</p>`:''}<button class="go" data-act="bleave">Back to the shop</button>`;$('#battle').append(d);
}
