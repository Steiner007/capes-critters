/* The saved game and everything that changes money, stock and cards. */
'use strict';
let S=null;
const SAVE_KEY='capes-critters-v14';
const DEFAULT_LAYOUT=()=>[
  {t:'shelf',x:-5.2,z:-5.55,r:0,rows:[{p:'rookie',n:16},{p:'candy',n:14},{p:'soda',n:16},null]},
  {t:'shelf',x:-2.8,z:-5.55,r:0,rows:[{p:'comic',n:8},{p:'sleeves',n:8},null,null]},
  {t:'shelf',x:-.4,z:-5.55,r:0,rows:[null,null,null,null]},
  {t:'case',x:3.4,z:-5.45,r:0},{t:'counter',x:4.6,z:3,r:2},{t:'table',x:-5,z:1.4,r:0},{t:'plant',x:7.4,z:-5.4,r:0}];
function newGame(name,starter){
  const st=STARTERS.find(s=>s.id===starter);
  S={v:14,name,figs:{},figFree:2,awards:{},wall:[],money:CFG.startMoney,xp:0,level:1,rep:50,day:1,minute:CFG.dayStart,open:false,theme:'modern',own:['modern','comic'],style:null,
    layout:DEFAULT_LAYOUT(),stock:{rookie:6},boxes:[],prices:{},packs:{rookie:3},cards:{},decks:[{name:st.name,cards:st.cards.slice()}],deck:0,
    cse:[],up:{},decor:{},beaten:{},wins:0,losses:0,opened:0,sold:0,earned:0,sets:{},today:null,goals:[],hot:null,mute:false,shadows:true,tips:{},cup:null};
  st.cards.forEach(k=>S.cards[k]=(S.cards[k]||0)+1);
  startDay();save();
}
function save(){if(!S)return;S.at=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}cloudDirty=true}
function loadLocal(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));return s&&s.v===14?s:null}catch(e){return null}}
/* A second copy goes to the owner's private space, so the shop follows them to another device. */
let cloudDoc=null,cloudDirty=false,cloudBusy=false,cloudReady=false;
async function cloudInit(){
  try{
    const c=window.claude;if(!c||!c.use)return null;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return null;
    const id=await user.id();if(!id)return null;cloudDoc=db.doc('data/users/'+id+'/capes');
    const snap=await cloudDoc.get();if(!snap.exists&&snap.metadata&&snap.metadata.fromCache)return null;cloudReady=true;
    const d=snap.exists?snap.data():null;if(!d||!d.json)return null;const s=JSON.parse(d.json);return s&&s.v===14?s:null;
  }catch(e){return null}
}
async function cloudPush(){if(!cloudReady||!cloudDirty||cloudBusy||!S)return;cloudBusy=true;cloudDirty=false;try{await cloudDoc.set({json:JSON.stringify(S),at:S.at})}catch(e){cloudDirty=true}cloudBusy=false}
setInterval(cloudPush,20000);
addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();cloudPush()}});

const isFriday=()=>S.day%7===5;
const DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const today=()=>S.today;
function startDay(){
  S.minute=CFG.dayStart;S.open=false;S.today={rev:0,sold:0,cust:0,lost:0,fees:0,battles:0,packs:0,spent:0,why:{}};
  const r=mulberry(strHash(S.name+S.day)),tk=Object.keys(TYPES),pk=Object.keys(PRODUCTS).filter(p=>PRODUCTS[p].lv<=S.level);
  S.hot={type:tk[Math.floor(r()*tk.length)],prod:pk[Math.floor(r()*pk.length)]};
  const G=[['sold','Sell '+(8+S.level*3)+' items',8+S.level*3],['rev','Take in $'+(40+S.level*30),40+S.level*30],['wins','Win a card battle',1],['packs','Open 2 packs',2],['cust','Serve '+(5+S.level)+' shoppers',5+S.level],['single','Sell a card from the case',1]];
  G.sort(()=>r()-.5);S.goals=G.slice(0,3).map(g=>({k:g[0],t:g[1],n:g[2],have:0,done:false}));
  S.cup=null;
}
function goal(k,n){for(const g of S.goals)if(g.k===k&&!g.done){g.have+=n;if(g.have>=g.n){g.done=true;const pay=10+S.level*5;cash(pay);addXP(25);toast(`Goal done: ${g.t}. You got ${money(pay)}.`,'good');sfx('good')}}}
function cash(n){S.money=+(S.money+n).toFixed(2)}
function addXP(n){S.xp+=n;while(S.xp>=xpNeed(S.level)){S.xp-=xpNeed(S.level);S.level++;S.packs.rookie=(S.packs.rookie||0)+1;const l=Object.values(PRODUCTS).filter(p=>p.lv===S.level).map(p=>p.name);sfx('win');toast(`Level ${S.level}! Free pack added.${l.length?' New to order: '+l.join(', ')+'.':''}`,'good')}}
const rep=n=>S.rep=Math.max(0,Math.min(100,S.rep+n));
const mktOf=p=>+(PRODUCTS[p].mkt*(S.hot&&S.hot.prod===p?1.25:1)).toFixed(2);
const priceOf=p=>S.prices[p]??PRODUCTS[p].mkt;
const cardMarket=k=>{const c=card(k);return +(cardValue(k)*(S.hot&&!c.spell&&c.type===S.hot.type?1.4:1)).toFixed(2)};
const thin=p=>PRODUCTS[p].size[2]<.05;
function rowCap(p){const [w,h,d]=PRODUCTS[p].size,k=PRODUCTS[p].kind;const cols=Math.floor(1.64/(w+.02)),deep=Math.min(thin(p)?4:3,Math.max(1,Math.floor(.44/(thin(p)?d+.06:d+.015)))),st=thin(p)||k==='toy'||h>.22?1:2;return cols*deep*st}
const shelves=()=>S.layout.filter(o=>o.t==='shelf');
const boxSize=p=>({pack:12,snack:16,acc:8,comic:10,starter:6,bundle:4,display:2,toy:4})[PRODUCTS[p].kind];
function order(p,n){const c=+(PRODUCTS[p].cost*boxSize(p)*n).toFixed(2);if(S.money<c)return toast(`You need ${money(c-S.money)} more for that.`,'bad');cash(-c);S.today.spent+=c;S.boxes.push({p,n:boxSize(p)*n,eta:6});sfx('cash');toast(`${PRODUCTS[p].name} is on the way.`);save()}
function unpack(){let k=0;S.boxes=S.boxes.filter(b=>{if(b.eta>0)return true;S.stock[b.p]=(S.stock[b.p]||0)+b.n;k+=b.n;return false});if(k){toast(`${k} items moved to the back room.`,'good');sfx('play');if(S.up.stocker)autoStock(true)}save();return k}
function fillRow(sh,i,p){
  const r=sh.rows[i];if(r&&r.p!==p){S.stock[r.p]=(S.stock[r.p]||0)+r.n;sh.rows[i]=null}
  if(!p){sh.rows[i]=null;return 0}
  const cur=sh.rows[i]||(sh.rows[i]={p,n:0}),k=Math.min(rowCap(p)-cur.n,S.stock[p]||0);cur.n+=k;S.stock[p]=(S.stock[p]||0)-k;if(!cur.n)sh.rows[i]=null;return k}
function fillShelf(sh){let t=0;sh.rows.forEach((r,i)=>{if(r)t+=fillRow(sh,i,r.p)});
  for(let i=0;i<4;i++)if(!sh.rows[i]){const have=Object.keys(S.stock).filter(p=>S.stock[p]>0).sort((a,b)=>shown(a)-shown(b));if(have.length&&!shown(have[0]))t+=fillRow(sh,i,have[0])}
  return t}
const shown=p=>shelves().reduce((t,s)=>t+s.rows.reduce((q,r)=>q+(r&&r.p===p?r.n:0),0),0);
function autoStock(quiet){let t=0;for(const s of shelves())t+=fillShelf(s);if(t){if(typeof refreshShelves==='function')refreshShelves();if(!quiet)toast(`Stocked ${t} items.`)}return t}
/* cards */
const ownBase=b=>(S.cards[b]||0)+(S.cards[b+'_h']||0)+(S.cards[b+'_g']||0);
const inDecks=k=>Math.max(0,...S.decks.map(d=>d.cards.filter(x=>x===k).length));
const spare=k=>(S.cards[k]||0)-inDecks(k)-S.cse.filter(c=>c.k===k).length;
function addCard(k){const fresh=!ownBase(baseKey(k));S.cards[k]=(S.cards[k]||0)+1;return fresh}
function checkSets(){for(const t in TYPES)if(!S.sets[t]&&SPECIES_LIST.filter(c=>c.type===t).every(c=>ownBase(c.key))){S.sets[t]=1;cash(150);addXP(120);toast(`You collected every ${t} creature! Bonus: $150.`,'good');sfx('win')}}
const curDeck=()=>S.decks[S.deck];
const caseMax=()=>S.up.case12?12:6;
/* what a shopper thinks */
function endDay(){
  const t=S.today,rent=CFG.rentBase+CFG.rentPerShelf*shelves().length+(S.up.wing?25:0),wages=(S.up.cashier?CFG.cashierWage:0)+(S.up.stocker?CFG.stockerWage:0);
  cash(-rent-wages);const out={day:S.day,...t,rent,wages,net:+(t.rev+t.fees-t.spent-rent-wages).toFixed(2)};
  S.day++;startDay();if(S.up.stocker){S.boxes.forEach(b=>b.eta=0);unpack()}save();cloudPush();return out;
}
