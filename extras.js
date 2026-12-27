/* Extras: music, awards, mystery figures, challengers, two-player setup, posters. */
'use strict';
/* ---------- music: a small tune made in the browser ---------- */
const MU={mode:null,t:0,i:0,id:0,g:null};
const TUNES={
  shop:{bpm:92,ch:[[48,55,64,67],[45,52,60,64],[41,48,57,64],[43,50,59,62]],mel:[76,0,72,0,74,72,67,0, 72,0,69,0,72,74,76,0, 77,0,76,0,72,0,69,0, 71,0,74,0,67,0,0,0],vol:.028},
  battle:{bpm:132,ch:[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]],mel:[69,72,76,72,69,0,76,77, 77,76,72,69,65,0,69,0, 72,76,79,76,72,0,79,81, 79,76,74,71,67,0,71,0],vol:.034}};
function music(mode){MU.mode=mode;if(!S||S.nomusic||S.mute){if(MU.g)MU.g.gain.value=0;clearInterval(MU.id);MU.id=0;return}
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
  if(!MU.g){MU.g=AC.createGain();MU.g.connect(AC.destination)}MU.g.gain.value=1;MU.i=0;MU.t=AC.currentTime+.1;if(!MU.id)MU.id=setInterval(musicTick,120)}
function note(m,t,d,v,w){const o=AC.createOscillator(),g=AC.createGain();o.type=w;o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(MU.g);o.start(t);o.stop(t+d+.02)}
function musicTick(){if(document.hidden||!MU.mode)return;const T=TUNES[MU.mode],st=60/T.bpm/2;if(MU.t<AC.currentTime)MU.t=AC.currentTime+.05;
  while(MU.t<AC.currentTime+.4){const n=MU.i%32,c=T.ch[Math.floor(n/8)],rest=Math.floor(MU.i/32)%4===3;if(n%4===0)note(c[0]-(n%8?0:12)+(n%8?7:0),MU.t,st*3,T.vol*1.5,'triangle');if(n%2)note(c[1+(n>>1)%3],MU.t,st*1.6,T.vol*.5,'sine');if(!rest&&T.mel[n])note(T.mel[n],MU.t,st*1.7,T.vol*.8,MU.mode==='battle'?'square':'triangle');MU.i++;MU.t+=st}}

/* ---------- awards ---------- */
const cardsOwned=f=>[...SPECIES_LIST,...SPELL_LIST].filter(c=>ownBase(c.key)&&(!f||f(c))).length;
const anyVar=v=>Object.keys(S.cards).filter(k=>S.cards[k]>0&&variantOf(k)===v).length;
const AWARDS=[
  ['Open for business','Sell 1 item',()=>S.sold,1,5],['Regulars','Sell 100 items',()=>S.sold,100,40],['Neighborhood favorite','Sell 1,000 items',()=>S.sold,1000,250],
  ['First thousand','Take in $1,000',()=>S.earned,1000,50],['Big business','Take in $10,000',()=>S.earned,10000,400],
  ['Rip it','Open 10 packs',()=>S.opened,10,20],['Pack addict','Open 100 packs',()=>S.opened,100,150],
  ['Getting there','Find 50 different cards',()=>cardsOwned(),50,40],['Deep binder','Find 100 different cards',()=>cardsOwned(),100,120],['Master set','Find every card',()=>cardsOwned(),TOTAL_CARDS,1000],
  ['Legend','Own a legendary',()=>cardsOwned(c=>c.rar==='L'),1,25],['Living legends','Own all 16 legendaries',()=>cardsOwned(c=>c.rar==='L'),16,400],
  ['Shiny','Own a holo card',()=>anyVar(1),1,20],['Solid gold','Own a gold card',()=>anyVar(2),1,100],
  ['First blood','Win a battle',()=>S.wins,1,10],['On a streak','Win 5 battles in a row',()=>S.best||0,5,60],['Champion','Win 50 battles',()=>S.wins,50,300],
  ['Beat the best','Beat The Curator',()=>S.beaten[6]||0,1,250],['Friday hero','Win a Friday tournament',()=>S.cups||0,1,100],
  ['Challenge accepted','Beat 5 walk-in challengers',()=>S.chalWins||0,5,60],
  ['Figure fan','Collect 10 different figures',()=>Object.keys(S.figs).length,10,50],['Glass cabinet','Collect 50 different figures',()=>Object.keys(S.figs).length,50,300],
  ['Going steady','Reach day 14',()=>S.day,14,80],['Room to grow','Knock through next door',()=>S.up.wing?1:0,1,150]];
function checkAwards(){if(!S)return;AWARDS.forEach((a,i)=>{if(S.awards[i])return;if(a[2]()>=a[3]){S.awards[i]=S.day;cash(a[4]);sfx('win');toast(`Award: ${a[0]}! You got ${money(a[4])}.`,'good')}})}
function awardsHTML(){const n=Object.keys(S.awards).length;return `<p><b>${n} of ${AWARDS.length}</b> earned.</p>`+AWARDS.map((a,i)=>{const h=Math.min(a[3],Math.floor(a[2]())),d=S.awards[i];return `<div class="row"><div class="g"><b>${a[0]}</b><br><small>${a[1]}</small>${d?'':`<span class="bar"><i style="width:${100*h/a[3]}%"></i></span>`}</div><span class="${d?'up':'mute'}">${d?'Earned':money(a[4])}</span></div>`}).join('')}

/* ---------- mystery figures ---------- */
const FIGV={C:3,R:7,E:18,L:60};
const figVal=(k,ch)=>FIGV[SPECIES[k].rar]*(ch?4:1);
function rollFig(){const r=pickRar({C:.62,R:.26,E:.09,L:.03}),l=SPECIES_LIST.filter(c=>c.rar===r);return{k:l[Math.random()*l.length|0].key,chase:Math.random()<.06}}
const figHTML=(k,ch)=>`<div class="fig ${ch?'chase':''}" style="${cvar(card(k))}">${artHTML(k)}<b></b></div>`;
let FG=null;
function openFig(){if(S.figFree>0)S.figFree--;else if(S.stock.blind>0)S.stock.blind--;else return figSheet();
  FG=rollFig();const f=S.figs[FG.k]||(S.figs[FG.k]={n:0,g:0});FG.fresh=!f.n&&!f.g;if(FG.chase)f.g++;else f.n++;addXP(6);save();closeSheet();
  const o=$('#opener');OP={fig:1,set:'blind',c:[]};o.style.cssText='--pc:#d8418f;--pd:#4a1236';o.hidden=false;o.innerHTML='<h2>Mystery Figure</h2><button class="mbox" data-act="figPop"><b>?</b></button><div class="btns"><span>Tap the box to open it</span></div>';buildFigShelf()}
function figSheet(){const own=Object.keys(S.figs).sort((a,b)=>'CREL'.indexOf(card(b).rar)-'CREL'.indexOf(card(a).rar)),n=(S.figFree||0)+(S.stock.blind||0),dup=own.reduce((t,k)=>t+Math.max(0,S.figs[k].n-1),0);
  sheet('Packs',`<p>Each box hides 1 of 128 figures. About 1 in 17 is a gold chase figure. Your 10 rarest go on the display shelf in the shop.</p><div class="row"><span class="pic" style="background:#d8418f"><b style="position:absolute;inset:0;display:grid;place-items:center;font:800 28px var(--display)">?</b></span><div class="g"><b>Mystery Figure</b><br><small>${n} ready to open${S.level<2?'. Order more at level 2':''}</small></div><button class="go" data-act="figOpen" ${n?'':'disabled'}>Open</button></div><h3>Your figures: ${own.length} of 128</h3><div class="figs">${own.map(k=>`<div>${figHTML(k,S.figs[k].g>0)}<small>${card(k).name}${S.figs[k].n+S.figs[k].g>1?' ×'+(S.figs[k].n+S.figs[k].g):''}</small></div>`).join('')||'<p>None yet.</p>'}</div>`+(dup?goBar(`<button data-act="figDup">Sell ${dup} extras for ${money(own.reduce((t,k)=>t+Math.max(0,S.figs[k].n-1)*figVal(k)*.6,0))}</button>`):''),{tabs:[['Card packs','packs'],['Mystery figures','figs',1]]})}
let figG=null;
function buildFigShelf(){if(!scene||!S)return;if(figG)scene.remove(figG);figG=new THREE.Group();scene.add(figG);const own=Object.keys(S.figs||{});if(!own.length)return;
  own.sort((a,b)=>'CREL'.indexOf(card(b).rar)-'CREL'.indexOf(card(a).rar)||S.figs[b].g-S.figs[a].g);const x=X0+.17,L=look();
  for(const y of [1.12,1.62])figG.add(box(.3,.04,2.1,mat(L.wood),x,y,3.35));
  own.slice(0,10).forEach((k,i)=>{const t=TEX['fig'+k]||(TEX['fig'+k]=canvasTex(128,128,g=>drawArt(g,k,0,0,128)));const y=i<5?1.64:1.14,z=2.55+(i%5)*.4,g=S.figs[k].g>0;figG.add(cyl(.12,.13,.04,mat(g?'#ffcf4a':'#2b3140'),x+.02,y+.02,z));const m=new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.4,side:2}));m.position.set(x+.02,y+.21,z);m.rotation.y=Math.PI/2;figG.add(m)})}

/* ---------- walk-in challengers ---------- */
let CH=null;
function chalSheet(p){CH=p;const c=p.chal,pr=deckProblem(curDeck().cards);sheet(p.name+' wants to battle',`<div class="chalrow">${cardHTML(c.prize)}<div><p>"${c.line}"</p><p>Win and you get this <b>${card(c.prize).name}</b>${variantOf(c.prize)?' holo':''} and ${money(c.pay)}. Lose and it costs you nothing.</p><p class="mute">Their skill: ${['Beginner','Decent','Strong','Expert','Expert'][c.lv]}. You are using ${esc(curDeck().name)}.</p></div></div>`+goBar(`<button class="go" data-act="chalYes" ${pr?'disabled':''}>Battle</button><button data-act="chalNo">Not now</button>`),{short:1})}
function makeChal(p){const lv=Math.min(4,Math.max(0,Math.floor((S.level-1)/2)+(Math.random()*2|0)-(S.level<4?1:0))),deck=rivalDeck(lv),l=deck.filter(k=>!card(k).spell).sort((a,b)=>'CREL'.indexOf(card(b).rar)-'CREL'.indexOf(card(a).rar));let k=l[Math.min(l.length-1,Math.random()*4|0)];if(Math.random()<.18)k+='_h';
  p.chal={lv,deck,prize:k,pay:4+lv*5,line:['I heard you run the best deck in town.','Quick match before I head home?','My deck is finally ready.','Bet you can\'t get past my bench.'][Math.random()*4|0]};p.goals=[{t:'chal'}]}

/* ---------- two players ---------- */
let TP={n:['Player 1','Player 2'],d:['0','s1']};
function deckOpts(sel){return `<optgroup label="Your decks">${S.decks.map((d,i)=>deckProblem(d.cards)?'':`<option value="${i}" ${sel===''+i?'selected':''}>${esc(d.name)}</option>`).join('')}</optgroup><optgroup label="Starter decks">${STARTERS.map((d,i)=>`<option value="s${i}" ${sel==='s'+i?'selected':''}>${d.name}</option>`).join('')}</optgroup><optgroup label="Surprise">${['Easy','Medium','Strong'].map((n,i)=>`<option value="r${i*2}" ${sel==='r'+i*2?'selected':''}>${n} random deck</option>`).join('')}</optgroup>`}
const getDeck=v=>v[0]==='s'?STARTERS[+v[1]].cards:v[0]==='r'?rivalDeck(+v[1]):S.decks[+v].cards;
function twoSheet(){sheet('Two players',`<p>Play a friend on this phone. The game hides your hand and tells you when to pass it over.</p>${[0,1].map(i=>`<div class="stat" style="margin-bottom:10px"><label>Name<input id="tpn${i}" maxlength="14" value="${esc(TP.n[i])}" style="width:100%;margin:4px 0 8px"></label><label>Deck<select id="tpd${i}" style="width:100%;margin-top:4px">${deckOpts(TP.d[i])}</select></label></div>`).join('')}`+goBar('<button class="go" data-act="twoGo">Start</button><button data-act="battle">Back</button>'),{short:1})}

Object.assign(ACT,{
  figs:figSheet,figOpen:openFig,figDup:()=>{let t=0;for(const k in S.figs){const f=S.figs[k];if(f.n>1){t+=(f.n-1)*figVal(k)*.6;f.n=1}}cash(t);sfx('cash');save();updateHUD();figSheet()},
  figPop:()=>{const c=card(FG.k);sfx(FG.chase||c.rar==='L'?'rare':'good');$('#opener').innerHTML=`<h2>${FG.chase?'Gold chase figure!':FG.fresh?'New figure!':'Another one!'}</h2><div class="figbig">${figHTML(FG.k,FG.chase)}</div><div><b class="n" style="font-size:24px">${c.name}</b><br>${RAR[c.rar]}, worth ${money(figVal(FG.k,FG.chase))}</div><div class="btns">${(S.figFree||0)+(S.stock.blind||0)?'<button class="go" data-act="figOpen">Open another</button>':''}<button data-act="figDone">Done</button></div>`},
  figDone:()=>{$('#opener').hidden=true;OP=null;figSheet()},
  chalYes:()=>{const p=CH;closeSheet();if(!p||!PEOPLE.includes(p))return toast('They already left.');const c=p.chal;p.st='think';p.t=1;p.goal=null;startBattle({mine:curDeck().cards,theirs:c.deck,foe:p.name,skill:[.35,.6,.8,.95,1][c.lv],reward:w=>{won(w);if(!w){addXP(8);p.say='Good game!';p.sayT=4;save();return p.name+' thanks you for the match.'}S.chalWins=(S.chalWins||0)+1;addCard(c.prize);checkSets();cash(c.pay);addXP(22);goal('wins',1);rep(1);p.say='You earned it!';p.sayT=4;save();return `You won ${card(c.prize).name} and ${money(c.pay)}.`}})},
  chalNo:()=>{const p=CH;closeSheet();if(p&&PEOPLE.includes(p)){speak(p,'Maybe next time!');p.st='think';p.t=1.5}},
  two:twoSheet,twoGo:()=>{for(const i of [0,1]){TP.n[i]=$('#tpn'+i).value.trim()||'Player '+(i+1);TP.d[i]=$('#tpd'+i).value}if(TP.n[0]===TP.n[1])TP.n[1]+=' 2';closeSheet();startBattle({hot:1,names:TP.n.slice(),mine:getDeck(TP.d[0]),theirs:getDeck(TP.d[1]),done:()=>battleSheet()})},
  bkTab:t=>{bkTab=t;booksSheet()},
  hang:k=>{const i=S.wall.indexOf(k);if(i>=0)S.wall.splice(i,1);else{S.wall.unshift(k);S.wall.length=Math.min(4,S.wall.length)}$('#zoom').hidden=true;buildRoom();save();toast(i>=0?'Took the poster down.':card(k).name+' is up on the wall.','good')}
});
function won(w){if(w){S.wins++;S.streak=(S.streak||0)+1;S.best=Math.max(S.best||0,S.streak)}else{S.losses++;S.streak=0}}
/* older saves are missing the newer lists */
function patchSave(s){s.figs=s.figs||{};s.awards=s.awards||{};s.wall=s.wall||[];if(s.figFree==null)s.figFree=2;return s}
