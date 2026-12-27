/* Menus: ordering, shelves, checkout, packs, cards, decks, rivals, styling. */
'use strict';
let CO=null, SHEET=null, onClose=null;
function sheet(title,html,o){o=o||{};const el=$('#sheet'),keep=SHEET&&SHEET.title===title&&!el.hidden?$('#sheet .body').scrollTop:0;SHEET={title,...o};$('#sheet h2').textContent=title;$('#sheet .tabs').innerHTML=(o.tabs||[]).map(([n,a,on])=>`<button class="${on?'on':''}" data-act="${a}">${n}</button>`).join('');$('#sheet .body').innerHTML=html;$('#sheet .panel').classList.toggle('short',!!o.short);el.hidden=false;$('#sheet .body').scrollTop=keep;onClose=o.close||null}
function closeSheet(){if($('#sheet').hidden)return;$('#sheet').hidden=true;SHEET=null;const f=onClose;onClose=null;f&&f();updateHUD()}
function zoom(k,note,btns){$('#zoom').innerHTML=cardHTML(k)+(note?`<p>${note}</p>`:'')+`<div class="btns">${(btns||[]).map(([t,a,c])=>`<button class="${c||''}" data-act="${a}">${t}</button>`).join('')}<button data-act="unzoom">Close</button></div>`;$('#zoom').hidden=false}
const prodPic=p=>{const d=PRODUCTS[p],k=d.cover||(d.set&&PACKSETS[d.set].cover);return `<span class="pic" style="background:linear-gradient(140deg,${d.c},#1a2036)">${k?`<i class="art" style="${artStyle(card(k))};font-size:4.4px"></i>`:`<b style="position:absolute;inset:0;display:grid;place-items:center;font:800 24px var(--display)">${d.name[0]}</b>`}</span>`};
const goBar=(h)=>`<div class="foot">${h}</div>`;

/* ---- order / prices ---- */
let ordTab='order';
function orderSheet(){
  const T=[['Order stock','ordTab:order',ordTab==='order'],['Prices','ordTab:prices',ordTab==='prices']];let h='';const inv=Object.keys(PRODUCTS);
  if(ordTab==='order'){
    h=`<p>You have <b>${money(S.money)}</b>. Boxes land by the front door in a few seconds. ${S.hot&&PRODUCTS[S.hot.prod]?`Shoppers will pay 25% more for <b>${PRODUCTS[S.hot.prod].name}</b> today.`:''}</p>`;
    for(const p of inv){const d=PRODUCTS[p],lock=d.lv>S.level,n=boxSize(p),c=d.cost*n;
      h+=`<div class="row" style="${lock?'opacity:.5':''}">${prodPic(p)}<div class="g"><b>${d.name}</b><br><small>${lock?`Unlocks at level ${d.lv}`:`Box of ${n}. Sells near ${money(mktOf(p))} each. You have ${(S.stock[p]||0)+shown(p)}.`}</small></div>${lock?'':`<button class="sell" data-act="buy:${p}" ${S.money<c?'disabled':''}>${money(c)}</button>`}</div>`}
  }else{
    h='<p>Shoppers compare your price to the usual price. Regulars pay a bit over it, bargain hunters won\'t.</p>';
    for(const p of inv){if(!(S.stock[p]>0||shown(p)||S.prices[p]!=null))continue;const d=PRODUCTS[p],m=mktOf(p),pr=priceOf(p),q=pr/m;
      h+=`<div class="row">${prodPic(p)}<div class="g"><b>${d.name}</b><br><small>Usual price ${money(m)}. <span class="${q>1.2?'dn':q<.95?'up':''}">${q>1.3?'Most will walk away':q>1.12?'Pricey':q<.9?'A steal':'Fair'}</span></small></div><div class="btns"><button data-act="price:${p},-1" aria-label="Lower">−</button><b style="min-width:62px;text-align:center;align-self:center">${money(pr)}</b><button data-act="price:${p},1" aria-label="Raise">+</button></div></div>`}
    h+=goBar('<button data-act="priceAll:1">All to usual price</button><button data-act="priceAll:1.1">All 10% over</button>');
  }
  sheet('Stock',h,{tabs:T});
}
/* ---- one shelf ---- */
let SH=null;
function shelfSheet(o){
  SH=o;const back=Object.keys(S.stock).filter(p=>S.stock[p]>0);
  let h=back.length?'':'<p>The back room is empty. Order some stock first.</p>';
  o.rows.map((r,i)=>[r,i]).reverse().forEach(([r,i])=>{const nm=['Bottom row','Second row','Third row','Top row'][i],opts=[...new Set([...(r?[r.p]:[]),...back])];
    h+=`<div class="row">${r?prodPic(r.p):'<span class="pic" style="background:#26364f"></span>'}<div class="g"><small>${nm}${r?`, ${r.n} of ${rowCap(r.p)}`:''}</small><br><select id="row${i}" data-row="${i}" aria-label="${nm}" style="width:100%"><option value="">Empty</option>${opts.map(p=>`<option value="${p}" ${r&&r.p===p?'selected':''}>${PRODUCTS[p].name} (${S.stock[p]||0} in back)</option>`).join('')}</select></div></div>`});
  sheet('Shelf',h+goBar('<button class="go" data-act="fillShelf">Fill this shelf</button><button data-act="fillAll">Fill every shelf</button>'),{short:1});
}
/* ---- checkout ---- */
function checkout(p){if(!p)return toast(inLine().length?'They are still walking up.':'Nobody is in line.');
  if(CO!==p){CO=p;p.scan=new Set();p.cash=Math.random()<.55;const t=spent(p);p.tot=+t.toFixed(2);const bills=[1,5,10,20,50,100];p.given=bills.find(b=>b>=p.tot&&(b>p.tot||Math.random()<.5))||Math.ceil(p.tot/20)*20;p.back=0;if(p.given===p.tot)p.cash=false}
  const all=p.scan.size===p.cart.length,due=+(p.given-p.tot).toFixed(2);
  let h=`<p><b>${p.name}</b> has ${p.cart.length===1?'one thing':p.cart.length+' things'}. ${all?'':'Tap each one to scan it.'}</p><div class="items">${p.cart.map((c,i)=>`<button class="${p.scan.has(i)?'ok':''}" data-act="scan:${i}">${c.p?prodPic(c.p):`<span class="pic" style="background:${colors(card(c.k))[0]}"><i class="art" style="${artStyle(card(c.k))};font-size:4.4px"></i></span>`}<span>${c.p?PRODUCTS[c.p].name:card(c.k).name+' card'}<br><small>${c.n>1?c.n+' at ':''}${money(c.price)}</small></span></button>`).join('')}</div>`;
  if(all&&!p.cash)h+=`<p>Total <b class="big">${money(p.tot)}</b></p>`+goBar('<button class="go" data-act="paid">Take card payment</button>');
  else if(all){h+=`<div class="two"><div class="stat">Total<br><b class="big">${money(p.tot)}</b></div><div class="stat">They gave you<br><b class="big">${money(p.given)}</b></div></div><p>Change due <b>${money(due)}</b>. In your hand: <b class="${Math.abs(p.back-due)<.005?'up':p.back>due?'dn':''}">${money(p.back)}</b></p><div class="till">${[20,10,5,1,.25,.1,.05,.01].map(v=>`<button class="${v<1?'coin':''}" data-act="chg:${v}">${v<1?Math.round(v*100)+'¢':'$'+v}</button>`).join('')}</div>`+goBar(`<button data-act="chgx">Put back</button><button data-act="chgAuto">Count it for me</button><button class="go" data-act="paid" ${Math.abs(p.back-due)<.005?'':'disabled'}>Hand it over</button>`)}
  sheet('Checkout',h,{short:1,close:()=>{CO=null}});
}
/* ---- packs ---- */
let bkTab='day';
function packsSheet(){
  let h='<p>Open packs to grow your collection. Take sealed ones from the back room, or use the free ones you earn.</p>';
  for(const s in PACKSETS){const d=PACKSETS[s],free=S.packs[s]||0,b=S.stock[s]||0;h+=`<div class="row">${prodPic(s)}<div class="g"><b>${d.name} pack</b><br><small>${free} yours, ${b} in the back room (${money(PRODUCTS[s].mkt)} each)</small></div><button class="go" data-act="open:${s}" ${free+b?'':'disabled'}>Open</button></div>`}
  for(const p in PRODUCTS){const d=PRODUCTS[p];if(d.n&&S.stock[p]>0)h+=`<div class="row">${prodPic(p)}<div class="g"><b>${d.name}</b><br><small>${S.stock[p]} in the back room</small></div><button data-act="split:${p}">Unbox ${d.n} packs</button></div>`}
  h+='<h3>What\'s inside</h3><p>Each pack has 3 creatures, 1 spell or gear card, and 1 hit. Wildlings hits are Rare or better about 55% of the time. Evolved hits are always Rare or better, and Mythic hits are always Epic or Legendary.</p>';
  sheet('Packs',h,{tabs:[['Card packs','packs',1],['Mystery figures','figs']]});
}
let OP=null;
function openPack(set){
  if(S.packs[set]>0)S.packs[set]--;else if(S.stock[set]>0)S.stock[set]--;else return packsSheet();
  S.opened++;S.today.packs++;goal('packs',1);addXP(6);const c=rollPack(set).map(k=>({k,fresh:addCard(k)}));checkSets();save();closeSheet();
  OP={set,c,up:0,torn:false};const d=PACKSETS[set],o=$('#opener');o.style.cssText=`--pc:${d.c};--pd:${d.c2}`;o.hidden=false;
  o.innerHTML=`<h2>${d.name}</h2><button class="pack" data-act="tear"><b>Capes &amp;<br>Critters</b>${artHTML(d.cover)}<small>5 cards</small></button><div class="btns"><span>Tap the pack to tear it open</span></div>`;
}
function drawPulls(i){
  const o=$('#opener'),all=OP.c.every(x=>x.up),v=OP.c.filter(x=>x.up).reduce((t,x)=>t+cardMarket(x.k),0),best=OP.c.some(x=>x.up&&variantOf(x.k)===2)?'Gold card!':OP.c.some(x=>x.up&&card(x.k).rar==='L')?'Legendary!':OP.c.some(x=>x.up&&variantOf(x.k))?'Holo!':all?'Nice pull':'Tap to flip';
  o.innerHTML=`<h2>${best}</h2><div class="pulls">${OP.c.map((x,n)=>{const g=x.up?(variantOf(x.k)===2?' gG':card(x.k).rar==='L'?' gL':card(x.k).rar==='E'?' gE':''):'';return `<button class="pull${g}${n===i?' flip':''}" data-act="flip:${n}" aria-label="${x.up?card(x.k).name:'Face-down card'}">${x.up?cardHTML(x.k)+(x.fresh?'<em>New!</em>':''):backHTML}</button>`}).join('')}</div><div>Worth <b class="n">${money(v)}</b></div><div class="btns">${all?`${(S.packs[OP.set]||0)+(S.stock[OP.set]||0)?`<button class="go" data-act="open:${OP.set}">Open another</button>`:''}<button data-act="openDone">Done</button>`:'<button data-act="flipAll">Flip all</button>'}</div>`;
}
/* ---- cards ---- */
let cTab='col',cF='all',edit=-1;
const RO='CREL';
const slot=(k,n,act,extra)=>`<button class="slot${n?'':' no'}" data-act="${act}" aria-label="${card(k).name}">${cardHTML(k)}${n>1?`<span class="q">${n}</span>`:''}${extra||''}</button>`;
const FILT=()=>[['All','all'],...Object.keys(TYPES).map(t=>[t,t]),['Spells','spell']];
const filtBar=()=>`<div class="tabs" style="padding:0 0 12px">${FILT().map(([n,f])=>`<button class="${cF===f?'on':''}" data-act="cF:${f}">${n}</button>`).join('')}</div>`;
const passF=c=>cF==='all'||(cF==='spell'?c.spell:c.type===cF);
function cardsSheet(){
  const T=[['Collection','cTab:col',cTab==='col'],['Decks','cTab:deck',cTab==='deck'],['Sell singles','cTab:case',cTab==='case']];let h='';
  if(cTab==='col'){
    const all=[...SPECIES_LIST,...SPELL_LIST],own=all.filter(c=>ownBase(c.key)).length;h=`<p><b>${own} of ${all.length}</b> found. Collect every creature of a type for a $150 bonus.</p>`+filtBar()+'<div class="grid">';
    for(const c of all){if(!passF(c))continue;const n=ownBase(c.key);if(!n){h+=slot(c.key,0,'peek:'+c.key);continue}for(const v of ['','_h','_g'])if(S.cards[c.key+v])h+=slot(c.key+v,S.cards[c.key+v],'peek:'+c.key+v)}h+='</div>';
  }else if(cTab==='deck'){
    if(edit<0){h='<p>A deck is 20 cards, with up to 2 copies of any one card.</p>';S.decks.forEach((d,i)=>{const pr=deckProblem(d.cards),lead=d.cards.find(k=>!card(k).spell)||'squoob';h+=`<div class="row"><span class="pic" style="background:${colors(card(lead))[0]}"><i class="art" style="${artStyle(card(lead))};font-size:4.4px"></i></span><div class="g"><b>${esc(d.name)}</b><br><small>${pr||'Ready to battle'}${i===S.deck?', in use':''}</small></div><div class="btns">${i===S.deck||pr?'':`<button data-act="useDeck:${i}">Use</button>`}<button data-act="editDeck:${i}">Edit</button></div></div>`});
      h+=goBar(`<button class="go" data-act="newDeck:auto">Build my best deck</button><button data-act="newDeck:blank">Empty deck</button>`)}
    else{const d=S.decks[edit],cnt={},base={};d.cards.forEach(k=>{cnt[k]=(cnt[k]||0)+1;base[baseKey(k)]=(base[baseKey(k)]||0)+1});const pr=deckProblem(d.cards);
      h=`<label class="row" style="border:0;padding-top:0">Name <input id="deckName" maxlength="20" value="${esc(d.name)}" style="flex:1"></label><p><b>${d.cards.length} of 20.</b> ${pr||'Ready to battle.'} Tap a card to take it out.</p><div class="grid">${Object.keys(cnt).sort((a,b)=>card(a).num-card(b).num).map(k=>slot(k,cnt[k],'dRem:'+k)).join('')}</div><h3>Add cards</h3>${filtBar()}<div class="grid">${Object.keys(S.cards).filter(k=>passF(card(k))&&S.cards[k]>(cnt[k]||0)&&(base[baseKey(k)]||0)<MAX_COPIES).sort((a,b)=>card(a).num-card(b).num).map(k=>slot(k,S.cards[k]-(cnt[k]||0),'dAdd:'+k)).join('')||'<p>No more cards to add here.</p>'}</div>`+goBar(`<button class="go" data-act="doneDeck">Done</button><button data-act="fillDeck">Fill it for me</button>${S.decks.length>1?'<button class="warn" data-act="delDeck">Delete</button>':''}`)}
  }else{
    h=`<p>Up to ${caseMax()} cards go in the glass case for shoppers to buy. ${S.hot.type} cards are worth 40% more today.</p>`;
    S.cse.forEach((c,i)=>{h+=`<div class="row wrap"><span class="pic" style="background:${colors(card(c.k))[0]}"><i class="art" style="${artStyle(card(c.k))};font-size:4.4px"></i></span><div class="g"><b>${card(c.k).name}${['',' (holo)',' (gold)'][variantOf(c.k)]}</b><br><small>Worth ${money(cardMarket(c.k))} today</small></div><div class="btns"><button data-act="cp:${i},-1" aria-label="Lower">−</button><b style="min-width:58px;text-align:center;align-self:center">${money(c.price)}</b><button data-act="cp:${i},1" aria-label="Raise">+</button><button data-act="caseOut:${i}" ${c.held?'disabled':''}>Take out</button></div></div>`});
    const sp=Object.keys(S.cards).filter(k=>spare(k)>0).sort((a,b)=>cardMarket(b)-cardMarket(a));
    h+=`<h3>Your spare cards</h3>${sp.length?`<p>Cards in your decks are kept safe. Tap one to put it in the case.</p><div class="grid">${sp.slice(0,90).map(k=>slot(k,spare(k),'caseIn:'+k,`<span class="val">${money(cardMarket(k))}</span>`)).join('')}</div>`:'<p>No spares yet. Open some packs.</p>'}`;
    const bulk=sp.filter(k=>card(k).rar==='C'&&!variantOf(k)&&ownBase(k)>2);const bn=bulk.reduce((t,k)=>t+Math.min(spare(k),S.cards[k]-2),0);if(bn>0)h+=goBar(`<button data-act="bulk">Sell ${bn} extra commons for ${money(bn*.08)}</button>`);
  }
  sheet('Cards',h,{tabs:T,close:()=>{edit=-1;refreshShelves()}});
}
/* ---- rivals ---- */
function battleSheet(){
  const pr=deckProblem(curDeck().cards);let h=`<p>Playing with <b>${esc(curDeck().name)}</b>. ${pr?`<span class="dn">${pr}.</span>`:`Record ${S.wins} wins, ${S.losses} losses.`} <button data-act="toDecks">Change deck</button></p>`;
  const c=S.cup;
  h+=`<div class="row" style="border:0"><div class="g"><b>Two players, one phone</b><br><small>Battle a friend sitting next to you</small></div><button class="go" data-act="two">Set up</button></div>`;
  h+=`<div class="stat"><b class="n" style="font-size:20px">Friday Night Tournament</b><br><small class="mute">${isFriday()?c?c.out?'You were knocked out. Next one is in a week.':c.round>2?'You won tonight\'s tournament!':`Round ${c.round+1} of 3`:'Three rounds. Entry $10. First place wins $75 and a Mythic pack.':`Every Friday. Next one in ${(5-S.day%7+7)%7} days.`}</small>${isFriday()&&(!c||(!c.out&&c.round<3))?`<br><button class="go" style="margin-top:8px" data-act="cup" ${pr||(!c&&S.money<10)?'disabled':''}>${c?'Play round '+(c.round+1):'Enter for $10'}</button>`:''}</div><h3>Rivals in the shop</h3>`;
  RIVALS.forEach((r,i)=>{const lock=i>0&&!S.beaten[i-1],lead=[...r.deck].filter(k=>!card(k).spell).sort((a,b)=>RO.indexOf(card(b).rar)-RO.indexOf(card(a).rar))[0],n=S.beaten[i]||0;
    h+=`<div class="row" style="${lock?'opacity:.5':''}"><span class="pic" style="background:${colors(card(lead))[0]}"><i class="art" style="${artStyle(card(lead))};font-size:4.4px"></i></span><div class="g"><b>${r.name}</b>${n?` <small>beaten ${n}×</small>`:''}<br><small>${lock?`Beat ${RIVALS[i-1].name} first`:r.line}</small></div>${lock?'':`<button class="go" data-act="rival:${i}" ${pr?'disabled':''}>Battle<br><small style="color:#dbe7ff">Win ${money(rivalPay(i))}</small></button>`}</div>`});
  sheet('Battle',h+`<h3>How battles work</h3>${HOWTO}`);
}
const rivalPay=i=>+(RIVALS[i].prize*(S.today['r'+i]?.35:1)).toFixed(2);
function playRival(i){
  const r=RIVALS[i];closeSheet();
  startBattle({mine:curDeck().cards,theirs:r.deck,foe:r.name,skill:r.skill,reward:w=>{won(w);if(!w){addXP(8);save();return 'You still picked up a little XP.'}const p=rivalPay(i),first=!S.beaten[i];S.today['r'+i]=1;S.beaten[i]=(S.beaten[i]||0)+1;cash(p);addXP(20+i*10);goal('wins',1);let t=`You won ${money(p)}.`;if(first){const s=i<3?'rookie':i<5?'legend':'mythic';S.packs[s]=(S.packs[s]||0)+1;t+=` First win bonus: a free ${PACKSETS[s].name} pack.`}save();return t},done:()=>battleSheet()});
}
function playCup(){
  if(!S.cup){cash(-10);S.cup={round:0,seed:S.day}}const c=S.cup,r=mulberry(strHash('cup'+S.day+c.round)),lv=Math.min(4,Math.floor(S.level/3)+c.round),nm=['Talia','Brock','Winnie','Hector','Skye','Dmitri','Lola','Max'][Math.floor(r()*8)];closeSheet();
  startBattle({mine:curDeck().cards,theirs:rivalDeck(lv,r),foe:nm,skill:.5+.15*c.round+Math.min(.2,S.level*.02),reward:w=>{won(w);if(w){c.round++;goal('wins',1);addXP(30);let t='On to the next round.';if(c.round===3){S.cups=(S.cups||0)+1;cash(75);S.packs.mythic=(S.packs.mythic||0)+1;rep(6);t='You won the tournament! $75 and a Mythic pack.'}save();return t}c.out=true;addXP(10);save();return 'You are out of the tournament.'},done:()=>battleSheet()});
}
/* ---- shop styling, upgrades, settings ---- */
let shTab='style';
function shopSheet(){
  const T=[['Style','shTab:style'],['Decor','shTab:decor'],['Upgrades','shTab:up'],['Settings','shTab:set']].map(t=>[...t,t[1]==='shTab:'+shTab]);let h='';const L=look();
  if(shTab==='style'){
    h=`<label class="row" style="border:0">Shop sign <input id="signName" maxlength="24" value="${esc(S.name)}" style="flex:1"></label><h3>Themes</h3><div class="themes">${Object.entries(THEMES).map(([k,t])=>{const own=S.own.includes(k);return `<button class="theme ${S.theme===k&&!S.style?'on':''}" data-act="theme:${k}"><i style="background:${t.wall}"></i><i style="background:linear-gradient(90deg,${t.trim} 0 30%,${t.wood} 30% 62%,${t.floor} 62%)"></i><span>${t.name}<br><small class="mute">${own?'Yours':money(t.cost)}</small></span></button>`}).join('')}</div>
    <h3>Make it your own</h3><div class="sw">${[['wall','Walls'],['floor','Floor'],['trim','Trim'],['wood','Shelves']].map(([k,n])=>`<label>${n}<input type="color" id="c_${k}" data-style="${k}" value="${L[k]}"></label>`).join('')}<label>Wall pattern<select id="c_pat" data-style="pat">${[['plain','Plain'],['stripe','Stripes'],['dots','Dots'],['panel','Panels'],['brick','Brick']].map(([v,n])=>`<option value="${v}" ${L.pat===v?'selected':''}>${n}</option>`).join('')}</select></label><label>Floor type<select id="c_fl" data-style="fl">${[['wood','Boards'],['tile','Tiles']].map(([v,n])=>`<option value="${v}" ${L.fl===v?'selected':''}>${n}</option>`).join('')}</select></label></div>`+goBar('<button class="go" data-act="edit">Move furniture</button>');
  }else if(shTab==='decor'){h='<p>New pieces land in the middle of the shop. Each different piece makes shoppers a bit happier.</p>';for(const k in DECOR){const d=DECOR[k];h+=`<div class="row"><div class="g"><b>${d.name}</b><br><small>${S.layout.filter(o=>o.t===k).length} in your shop</small></div><button class="sell" data-act="decor:${k}" ${S.money<d.cost?'disabled':''}>${money(d.cost)}</button></div>`}h+=goBar('<button class="go" data-act="edit">Move furniture</button>')}
  else if(shTab==='up'){for(const k in UPGRADES){const u=UPGRADES[k],own=S.up[k],lock=u.lv>S.level||(u.need&&!S.up[u.need]);h+=`<div class="row" style="${lock&&!own?'opacity:.55':''}"><div class="g"><b>${u.name}</b><br><small>${own?'Yours':u.need&&!S.up[u.need]?`Needs: ${UPGRADES[u.need].name}`:u.lv>S.level?`Unlocks at level ${u.lv}`:u.note||(u.add.t==='shelf'?'More room for products. Adds $5 to rent.':'Shoppers pay $2 to play at it.')}</small></div>${own||lock?'':`<button class="sell" data-act="upg:${k}" ${S.money<u.cost?'disabled':''}>${money(u.cost)}</button>`}</div>`}}
  else h=`<div class="row"><span class="g">Sound</span><button data-act="set:mute">${S.mute?'Off':'On'}</button></div><div class="row"><span class="g">Music</span><button data-act="set:nomusic">${S.nomusic?'Off':'On'}</button></div><div class="row"><span class="g">Shadows<br><small>Turn off if the game feels slow</small></span><button data-act="set:shadows">${S.shadows?'On':'Off'}</button></div><div class="row"><span class="g">Saving<br><small>${cloudReady?'Saved on this device and to your account':'Saved on this device only'}</small></span><button data-act="saveNow">Save now</button></div><div class="row"><span class="g">Stick steering<br><small>Turn: push the stick sideways to turn. Slide: it steps sideways.</small></span><span class="seg"><button class="${S.stickTurn!==false?"on":""}" data-act="steer:1">Turn</button><button class="${S.stickTurn===false?"on":""}" data-act="steer:0">Slide</button></span></div><div class="row"><span class="g">Invert look<br><small>Off: swipe right to turn right, swipe up to look up</small></span><button data-act="set:invLook">${S.invLook?'On':'Off'}</button></div><div class="row"><span class="g">View<br><small>Pinch the shop to zoom too</small></span><span class="seg">${[[0,"Close"],[.6,"Normal"],[1,"Wide"]].map(([v,n])=>`<button class="${Math.abs(zoomV()-v)<.2?"on":""}" data-act="view:${v}">${n}</button>`).join("")}</span></div><div class="row"><span class="g">Backup code<br><small>Moves your shop to another phone, or between the Home Screen copy and the claude.ai copy</small></span><button data-act="backup">Backup</button></div><div class="row"><span class="g">Start a new shop<br><small>This erases the current one</small></span><button class="warn" data-act="wipe">Start over</button></div><h3>Credits</h3><p>Creature, item and shopper models by Quaternius (public domain, CC0). Card names, rules and code are original to this game.</p>`;
  sheet('Shop',h,{tabs:T});
}
function booksSheet(){const TB=[['Today','bkTab:day',bkTab==='day'],['Awards','bkTab:aw',bkTab==='aw']];if(bkTab==='aw')return sheet('Today',awardsHTML(),{tabs:TB});const t=S.today,w=Object.entries(t.why).sort((a,b)=>b[1]-a[1]);sheet('Today',`<div class="two"><div class="stat">Money<br><b class="big">${money(S.money)}</b></div><div class="stat">Reputation<br><b class="big">${Math.round(S.rep)}</b> <small class="mute">of 100</small></div><div class="stat">Sales today<br><b class="big">${money(t.rev)}</b></div><div class="stat">Level ${S.level}<br><b class="big">${S.xp}</b> <small class="mute">of ${xpNeed(S.level)} XP</small></div></div><h3>Goals</h3>${S.goals.map(g=>`<div class="row"><span class="g">${g.t}</span><span class="${g.done?'up':''}">${g.done?'Done':`${Math.floor(Math.min(g.have,g.n))} of ${g.n}`}</span></div>`).join('')}<h3>Why shoppers didn't buy</h3>${w.length?w.slice(0,6).map(([k,n])=>`<div class="row"><span class="g">${k}</span><span>${n}×</span></div>`).join(''):'<p>No complaints so far.</p>'}<h3>In the news</h3><p>${S.hot.type} cards are hot today, worth 40% more. ${PRODUCTS[S.hot.prod].name} is selling for ${money(mktOf(S.hot.prod))}.</p>`+goBar('<button data-act="endDay">Close up and end the day</button>'),{tabs:TB})}
function dayReport(r){sheet(`Day ${r.day} is done`,`<div class="two"><div class="stat">Sales<br><b class="big up">${money(r.rev)}</b></div><div class="stat">Profit<br><b class="big ${r.net<0?'dn':'up'}">${money(r.net)}</b></div></div><div class="row"><span class="g">Table fees</span>${money(r.fees)}</div><div class="row"><span class="g">Stock you bought</span>${money(-r.spent)}</div><div class="row"><span class="g">Rent</span>${money(-r.rent)}</div>${r.wages?`<div class="row"><span class="g">Wages</span>${money(-r.wages)}</div>`:''}<div class="row"><span class="g">Shoppers</span>${r.cust}</div><p>${r.lost?`${r.lost} left because the line was slow. `:''}Tomorrow is ${DAYN[S.day%7]}. ${S.hot.type} cards will be hot.</p>`+goBar(`<button class="go" data-act="close">Start day ${S.day}</button>`),{short:1})}

/* ---- buttons ---- */
Object.assign(ACT,{
  close:closeSheet,unzoom:()=>$('#zoom').hidden=true,
  order:()=>{ordTab='order';orderSheet()},ordTab:t=>{ordTab=t;orderSheet()},buy:p=>{order(p,1);orderSheet();updateHUD()},
  price:a=>{const [p,d]=a.split(',');const st=PRODUCTS[p].mkt>=20?1:PRODUCTS[p].mkt>=5?.5:.25;S.prices[p]=Math.max(st,Math.round((priceOf(p)+st*d)/st)*st);orderSheet();refreshShelves()},
  priceAll:m=>{for(const p in PRODUCTS)if(S.stock[p]>0||shown(p))S.prices[p]=Math.round(mktOf(p)*m*20)/20;orderSheet();refreshShelves();toast('Prices updated.')},
  fillShelf:()=>{const n=fillShelf(SH);refreshShelves();toast(n?`Stocked ${n} items.`:'Nothing in the back room fits here.');sfx('play');save();shelfSheet(SH)},
  fillAll:()=>{if(!autoStock())toast('Nothing left to stock.');sfx('play');save();closeSheet()},
  scan:i=>{CO.scan.add(+i);sfx('tap');checkout(CO)},chg:v=>{CO.back=+(CO.back+ +v).toFixed(2);sfx('tap');checkout(CO)},chgx:()=>{CO.back=0;checkout(CO)},chgAuto:()=>{CO.back=+(CO.given-CO.tot).toFixed(2);checkout(CO)},
  paid:()=>{const p=CO;CO=null;onClose=null;pay(p);const n=inLine();closeSheet();updateHUD();if(n.length&&n[0].path.length===0){n[0].front=true;}},
  packs:packsSheet,open:s=>openPack(s),split:p=>{S.stock[p]--;const d=PRODUCTS[p];S.stock[d.set]=(S.stock[d.set]||0)+d.n;packsSheet()},
  tear:()=>{if(OP.torn)return;OP.torn=true;$('.pack').classList.add('tear');sfx('flip');setTimeout(()=>OP&&drawPulls(-1),430)},
  flip:n=>{const x=OP.c[+n];if(x.up)return zoom(x.k);x.up=true;const c=card(x.k);sfx(c.rar==='L'||variantOf(x.k)?'rare':c.rar==='E'?'good':'flip');drawPulls(+n)},
  flipAll:()=>{OP.c.forEach(x=>x.up=true);sfx(OP.c.some(x=>card(x.k).rar==='L'||variantOf(x.k))?'rare':'good');drawPulls(-1)},
  openDone:()=>{$('#opener').hidden=true;OP=null;packsSheet()},
  cards:()=>{cardsSheet()},cTab:t=>{cTab=t;edit=-1;cardsSheet()},cF:f=>{cF=f;cardsSheet()},toDecks:()=>{cTab='deck';edit=-1;cardsSheet()},
  peek:k=>{const n=S.cards[k]||0;zoom(k,n?`You have ${n}. Worth ${money(cardMarket(k))} each.`:`You don't have this one yet.`,n&&!k.startsWith('s_')?[[S.wall.includes(k)?'Take poster down':'Hang as a poster','hang:'+k,'go']]:[])},
  useDeck:i=>{S.deck=+i;save();cardsSheet()},editDeck:i=>{edit=+i;cardsSheet()},doneDeck:()=>{edit=-1;save();cardsSheet()},
  newDeck:m=>{if(S.decks.length>=8)return toast('You can keep 8 decks. Delete one first.');S.decks.push({name:'Deck '+(S.decks.length+1),cards:m==='auto'?autoDeck(S.cards):[]});edit=S.decks.length-1;cardsSheet()},
  delDeck:()=>{S.decks.splice(edit,1);if(S.deck>=edit)S.deck=Math.max(0,S.deck-1);edit=-1;save();cardsSheet()},
  dRem:k=>{const d=S.decks[edit].cards;d.splice(d.indexOf(k),1);cardsSheet()},dAdd:k=>{const d=S.decks[edit].cards;if(d.length>=20)return toast('The deck is full. Take one out first.');d.push(k);cardsSheet()},
  fillDeck:()=>{const d=S.decks[edit],cnt={},b={};d.cards.forEach(k=>{cnt[k]=(cnt[k]||0)+1;b[baseKey(k)]=(b[baseKey(k)]||0)+1});const add=k=>{if(d.cards.length<20&&(S.cards[k]||0)>(cnt[k]||0)&&(b[baseKey(k)]||0)<2){d.cards.push(k);cnt[k]=(cnt[k]||0)+1;b[baseKey(k)]=(b[baseKey(k)]||0)+1}};autoDeck(S.cards).forEach(add);Object.keys(S.cards).forEach(k=>{add(k);add(k)});cardsSheet()},
  caseIn:k=>{if(S.cse.length>=caseMax())return toast('The case is full.');S.cse.push({k,price:Math.max(.25,Math.round(cardMarket(k)*1.05*20)/20)});sfx('tap');save();cardsSheet()},caseOut:i=>{S.cse.splice(+i,1);cardsSheet()},
  cp:a=>{const [i,d]=a.split(',');const c=S.cse[+i],st=c.price>=20?1:c.price>=4?.5:.25;c.price=Math.max(.25,+(c.price+st*d).toFixed(2));cardsSheet()},
  bulk:()=>{let n=0;for(const k of Object.keys(S.cards))if(card(k).rar==='C'&&!variantOf(k)&&!card(k).spell||SPELLS[k.slice(2)]?.rar==='C'){const m=Math.min(spare(k),S.cards[k]-2);if(m>0){S.cards[k]-=m;n+=m}}cash(n*.08);sfx('cash');save();cardsSheet();updateHUD()},
  battle:battleSheet,rival:i=>playRival(+i),cup:playCup,
  shop:()=>shopSheet(),shTab:t=>{shTab=t;shopSheet()},books:booksSheet,
  theme:k=>{if(!S.own.includes(k)){if(S.money<THEMES[k].cost)return toast(`You need ${money(THEMES[k].cost-S.money)} more.`,'bad');cash(-THEMES[k].cost);S.own.push(k);sfx('cash')}S.theme=k;S.style=null;restyle();shopSheet()},
  decor:k=>{const d=DECOR[k];if(S.money<d.cost)return;const o={t:k,x:0,z:0,r:0};if(k==='statue')o.k=curDeck().cards.filter(x=>!card(x).spell).sort((a,b)=>RO.indexOf(card(b).rar)-RO.indexOf(card(a).rar))[0];const s=freeSpot(o);if(!s)return toast('No room. Move some furniture first.','bad');Object.assign(o,s);cash(-d.cost);S.layout.push(o);if(S.layout.filter(q=>q.t===k).length===1)rep(1.5);buildFurniture();sfx('cash');save();updateHUD();closeSheet();enterEdit(o)},
  upg:k=>{const u=UPGRADES[k];if(S.money<u.cost)return;const o=u.add&&{...u.add,...(u.add.t==='shelf'?{rows:[null,null,null,null]}:{})};
    if(k==='wing'){S.up.wing=1}else if(o){if(!fits(o,null)){const s=freeSpot(o);if(!s)return toast('No room for it. Move some furniture first.','bad');Object.assign(o,s)}S.layout.push(o)}
    S.up[k]=1;cash(-u.cost);if(k==='wing')buildRoom();buildFurniture();sfx('win');toast(`${u.name}: done!`,'good');save();updateHUD();shopSheet()},
  set:k=>{S[k]=!S[k];applyShadows();music('shop');save();shopSheet()},saveNow:()=>{save();cloudPush();toast('Saved.','good')},
  steer:v=>{S.stickTurn=v==='1';save();shopSheet()},
  view:v=>{setZoom(+v);save();shopSheet()},
  backup:()=>{save();let code='';try{code='CC14.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){}
    sheet('Backup code',`<p>Copy this code, then paste it under Load a code in the other copy of the game.</p><textarea id="bkOut" readonly rows="5" style="width:100%;font:12px monospace;border-radius:10px;padding:8px">${code}</textarea><div class="row" style="border:0"><button class="go" data-act="bkCopy">Copy code</button></div><h3>Load a code</h3><p>This replaces the shop on this device with the one in the code.</p><textarea id="bkIn" rows="4" style="width:100%;font:12px monospace;border-radius:10px;padding:8px" placeholder="Paste a backup code here"></textarea><div class="row" style="border:0"><button class="warn" data-act="bkLoad">Load this code</button></div>`)},
  bkCopy:()=>{const t=$('#bkOut');t.select();const ok=()=>toast('Code copied.','good');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.value).then(ok,()=>{try{document.execCommand('copy');ok()}catch(e){toast('Press and hold the code to copy it.')}});else{try{document.execCommand('copy');ok()}catch(e){toast('Press and hold the code to copy it.')}}},
  bkLoad:()=>{const v=($('#bkIn').value||'').trim().replace(/\s+/g,'');let n=null;try{n=JSON.parse(decodeURIComponent(escape(atob(v.replace(/^CC14\./,'')))))}catch(e){}
    if(!n||n.v!==14||!n.cards||!n.layout)return toast("That code didn't work. Check that you copied all of it.",'bad');
    S=n;save();cloudPush();toast('Shop loaded.','good');setTimeout(()=>location.reload(),700)},
  wipe:()=>sheet('Start over?','<p>This erases your shop, cards and money for good.</p>'+goBar('<button data-act="close">Keep my shop</button><button class="warn" data-act="wipeYes">Erase it</button>'),{short:1}),
  wipeYes:()=>{closeSheet();clearShop();showTitle(null)},
  edit:()=>{closeSheet();enterEdit()},endDay:()=>{closeSheet();finishDay()},toggleOpen:()=>{S.open=!S.open;if(S.open&&!shelves().some(s=>s.rows.some(r=>r&&r.n)))toast('Open, but your shelves are empty!','bad');else toast(S.open?'The shop is open.':'Closed. No new shoppers will come in.');sfx('tap');updateHUD()},
  use:()=>useThing()
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,i=a.indexOf(':'),n=i<0?a:a.slice(0,i),f=ACT[n];if(f)f(i<0?undefined:a.slice(i+1))});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.row!=null){fillRow(SH,+t.dataset.row,t.value||null);refreshShelves();save();shelfSheet(SH)}
  if(t.dataset.style){S.style=Object.assign({},S.style||{},{[t.dataset.style]:t.value});restyle()}
  if(t.id==='signName'){S.name=t.value.trim()||'My Card Shop';restyle()}
  if(t.id==='deckName')S.decks[edit].name=t.value.trim()||'Deck'});
function restyle(){for(const k in MAT)if(!k.startsWith('pm'))delete MAT[k];buildRoom();buildFurniture();buildFigShelf();save()}
