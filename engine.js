/* Battle rules. No drawing here: newBattle, legal, act, aiMove. */
'use strict';
const WIN_PTS=3, MAX_EN=8, BENCH=3, HAND_CAP=9, TURN_CAP=60, WEAK=20, RESIST=10;
function bRand(b){b.seed=(b.seed+0x6D2B79F5)|0;let t=Math.imul(b.seed^b.seed>>>15,1|b.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function shuffle(b,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(bRand(b)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const isBasic=k=>{const c=card(k);return !c.spell&&!c.stage};
function newBattle(dA,dB,opt){
  opt=opt||{};
  const b={seed:(opt.seed??Math.random()*1e9)|0,turn:0,cur:0,phase:'lead',who:0,ev:[],p:[],atk:null,winner:null,quiet:!!opt.quiet};
  for(const d of [dA,dB]){
    const s={deck:shuffle(b,d.slice()),hand:[],field:[null,null,null,null],en:0,max:0,pts:0,swapped:false,bonus:0,early:null};
    const i=s.deck.findIndex(isBasic); if(i>=0)s.hand.push(s.deck.splice(i,1)[0]);
    while(s.hand.length<5&&s.deck.length)s.hand.push(s.deck.pop());
    b.p.push(s);
  }
  b.cur=opt.first??(bRand(b)<.5?0:1); b.first=b.cur; const second=b.p[1-b.cur];second.hand.push(...second.deck.splice(-1));second.bonus=1;   // going second: an extra card and 1 extra energy
  return b;
}
const say=(b,o)=>{if(!b.quiet)b.ev.push(o)};
const mkUnit=(k,turn)=>({k,dmg:0,born:turn,gear:null,blocks:0,burn:0,chill:0,daze:0,hard:0,evo:[]});
const uMax=u=>card(u.k).hp+(u.gear==='shell'?20:0);
const uHP=u=>uMax(u)-u.dmg;
const has=(u,kw)=>card(u.k).kw.includes(kw)||(kw==='fly'&&u.gear==='wings')||(kw==='guard'&&u.gear==='badge')||(kw==='drain'&&u.gear==='fangs');
const atkCost=(u,i)=>card(u.k).atk[i].cost+(u.chill?1:0);
function draw(b,w,n){const s=b.p[w];for(let i=0;i<n;i++){if(!s.deck.length||s.hand.length>=HAND_CAP)break;s.hand.push(s.deck.pop());say(b,{t:'draw',w})}}
function heal(b,w,f,n){const u=b.p[w].field[f];if(!u)return;const h=Math.min(n,u.dmg);u.dmg-=h;if(h)say(b,{t:'heal',w,f,n:h})}
function hurt(b,w,f,n){const u=b.p[w].field[f];if(!u||n<=0)return;u.dmg+=n;say(b,{t:'hurt',w,f,n})}
function startTurn(b){
  b.turn++;const s=b.p[b.cur];s.max=Math.min(MAX_EN,s.max+1);s.en=s.max+s.bonus;s.bonus=0;s.swapped=false;
  for(const u of s.field)if(u)u.blocks=0;
  b.phase='main';b.who=b.cur;say(b,{t:'turn',w:b.cur});if(b.turn>1)draw(b,b.cur,1);       // whoever goes first skips their first draw
}
function sweep(b){                       // knock out anything at 0 HP, both sides
  for(let w=0;w<2;w++)b.p[w].field.forEach((u,f)=>{if(u&&uHP(u)<=0){
    b.p[w].field[f]=null;b.p[1-w].pts+=card(u.k).pts;say(b,{t:'ko',w,f,k:u.k,pts:card(u.k).pts})}});
  const A=b.p[0],B=b.p[1],dead=w=>!b.p[w].field.some(Boolean);
  const win=w=>b.p[w].pts>=WIN_PTS||(dead(1-w));
  if(b.phase!=='lead'&&(win(0)||win(1))){
    if(win(0)&&win(1))b.winner=A.pts>B.pts?0:B.pts>A.pts?1:b.cur; else b.winner=win(0)?0:1;
    b.phase='over';say(b,{t:'over',w:b.winner});return true}
  return false;
}
function need(b,then){                   // someone lost their Active? ask for a replacement, then go on
  for(const w of [1-b.cur,b.cur])if(!b.p[w].field[0]&&b.p[w].field.some(Boolean)){b.phase='promote';b.who=w;b.then=then;return true}
  return false;
}
function endTurn(b){
  const s=b.p[b.cur],a=s.field[0];
  if(a){if(a.burn)hurt(b,b.cur,0,10);a.chill=0;a.daze=0}
  s.early=null;
  if(sweep(b))return;if(need(b,'next'))return;nextTurn(b);
}
function nextTurn(b){
  if(b.turn>=TURN_CAP){const v=w=>b.p[w].pts*1000+b.p[w].field.reduce((t,u)=>t+(u?uHP(u):0),0);b.winner=v(0)>=v(1)?0:1;b.phase='over';say(b,{t:'over',w:b.winner});return}
  b.cur=1-b.cur;startTurn(b)}
function typeMul(aType,dType,d){const T=TYPES[dType];if(T.weak===aType)return d+WEAK;if(T.resist===aType)return Math.max(Math.min(d,10),d-RESIST);return d}
/* damage preview for the current or a planned attack */
function calcDmg(b,w,i,f,q){
  const u=b.p[w].field[0],t=b.p[1-w].field[f],c=card(u.k),a=c.atk[i];let d=a.dmg;
  if(u.gear==='band')d+=10; if(q&&q.att)d+=q.att; if(u.daze)d=Math.max(0,d-20);
  if(i===1){if(a.fx==='crush'&&f>0)d+=20;if(a.fx==='strip')d+=t.gear?20:10}
  d=typeMul(c.type,card(t.k).type,d);
  if(t.hard)d-=20; if(f>0&&has(t,'guard'))d-=10; if(q&&q.def)d-=q.def; if(q&&q.dodge)d=0;
  return Math.max(0,d);
}
function canBlock(b,w,f){
  const u=b.p[w].field[f],a=b.p[1-w].field[0]; if(!u||f===0||!a||!b.atk)return false;
  if(b.atk.i===1&&card(a.k).atk[1].fx==='pin')return false;
  if(has(a,'fly')&&!has(u,'fly'))return false;
  return u.blocks<(has(u,'guard')?2:1);
}
const swiftNow=b=>b.atk.i===1&&card(b.p[b.cur].field[0].k).atk[1].fx==='swift';
function quicks(b,w){
  const s=b.p[w],out=[],def=w!==b.cur;
  if(def&&(swiftNow(b)||b.atk.dq))return out;
  if(!def&&b.atk.aq)return out;
  s.hand.forEach((k,h)=>{const c=card(k);if(c.kind!=='quick'||c.cost>s.en)return;
    if(def?c.use==='def':(c.use==='att'||(c.use==='counter'&&b.atk.dq)))out.push({t:'quick',h})});
  return out;
}
const evoReady=(b,w,f,k)=>{const s=b.p[w],u=s.field[f];return u&&card(k).from===baseKey(u.k)&&(u.born<b.turn||s.early===k)};
function legal(b){
  const w=b.who,s=b.p[w],o=[];
  if(b.phase==='lead'){s.hand.forEach((k,h)=>{if(isBasic(k))o.push({t:'lead',h})});return o}
  if(b.phase==='promote'){s.field.forEach((u,f)=>{if(u&&f)o.push({t:'promote',f})});return o}
  if(b.phase==='defend'){
    if(!b.atk.f)s.field.forEach((u,f)=>{if(canBlock(b,w,f))o.push({t:'block',f})});
    return o.concat(quicks(b,w),{t:'pass'})}
  if(b.phase==='counter')return quicks(b,w).concat({t:'pass'});
  if(b.phase!=='main')return o;
  const foe=b.p[1-w],room=s.field.some(u=>!u);
  s.hand.forEach((k,h)=>{const c=card(k);if(c.cost>s.en)return;
    if(!c.spell){if(!c.stage){if(room)o.push({t:'play',h})}else s.field.forEach((u,f)=>{if(evoReady(b,w,f,k))o.push({t:'evolve',h,f})});return}
    if(c.kind==='quick')return;
    if(c.tgt==='ally')s.field.forEach((u,f)=>{if(!u)return;
      if(c.kind==='gear'){if(!u.gear)o.push({t:'spell',h,f})}
      else if(u.dmg||(c.id==='cleanse'&&(u.burn||u.chill||u.daze)))o.push({t:'spell',h,f})});
    else if(c.tgt==='foe')foe.field.forEach((u,f)=>{if(u)o.push({t:'spell',h,f})});
    else if(c.tgt==='foebench')foe.field.forEach((u,f)=>{if(u&&f)o.push({t:'spell',h,f})});
    else{
      if(c.id==='rewind'&&!s.field.some((u,f)=>u&&f))return;
      if(c.id==='crownshop'&&s.hand.length>6)return;
      if((c.id==='study'||c.id==='scout'||c.id==='growth')&&!s.deck.length)return;
      if(c.id==='growth'&&!s.deck.some(x=>s.field.some(u=>u&&card(x).from===baseKey(u.k))))return;
      if(c.id==='scout'&&!s.deck.some(isBasic))return;
      o.push({t:'spell',h})}
  });
  if(!s.swapped&&s.en>=1&&s.field[0])s.field.forEach((u,f)=>{if(u&&f)o.push({t:'swap',f})});
  const a=s.field[0];
  if(a&&b.turn>1&&foe.field[0]&&(a.born<b.turn||has(a,'rush')||a.evo.length))for(const i of [0,1])if(atkCost(a,i)<=s.en)o.push({t:'attack',i});
  o.push({t:'end'});return o;
}
function swapIn(b,w,f){const F=b.p[w].field;[F[0],F[f]]=[F[f],F[0]];if(F[f]){F[f].burn=0;F[f].chill=0;F[f].daze=0}say(b,{t:'swap',w,f})}
function act(b,m){
  const w=b.who,s=b.p[w],foe=b.p[1-w];
  if(m.t==='lead'){
    const k=s.hand.splice(m.h,1)[0];s.field[0]=mkUnit(k,0);say(b,{t:'lead',w});
    const o=b.p[1-w];if(!o.field[0]){b.who=1-w}else startTurn(b);return b}
  if(m.t==='promote'){swapIn(b,w,m.f);if(!need(b,b.then)){const t=b.then;b.then=null;if(t==='next')nextTurn(b);else if(t==='end')endTurn(b);else{b.phase='main';b.who=b.cur}}return b}
  if(m.t==='play'){const k=s.hand.splice(m.h,1)[0];s.en-=card(k).cost;const f=s.field.indexOf(null);s.field[f]=mkUnit(k,b.turn);say(b,{t:'play',w,f,k});return b}
  if(m.t==='evolve'){const k=s.hand.splice(m.h,1)[0],u=s.field[m.f];s.en-=card(k).cost;u.evo.push(u.k);u.k=k;u.born=b.turn;u.burn=u.chill=u.daze=0;if(s.early===k)s.early=null;say(b,{t:'evolve',w,f:m.f,k});return b}
  if(m.t==='swap'){s.en-=1;s.swapped=true;swapIn(b,w,m.f);return b}
  if(m.t==='spell'){
    const k=s.hand.splice(m.h,1)[0],c=card(k);s.en-=c.cost;say(b,{t:'spell',w,k,f:m.f,foe:c.tgt==='foe'||c.tgt==='foebench'});
    const u=m.f!=null?s.field[m.f]:null;
    if(c.kind==='gear')u.gear=c.id;
    else switch(c.id){
      case 'snack':heal(b,w,m.f,30);break; case 'feast':heal(b,w,m.f,80);break;
      case 'cleanse':heal(b,w,m.f,10);u.burn=u.chill=u.daze=0;break;
      case 'study':draw(b,w,2);break; case 'crownshop':draw(b,w,Math.max(0,6-s.hand.length));break;
      case 'juice':s.en++;break;
      case 'scout':{const l=s.deck.map((x,i)=>i).filter(i=>isBasic(s.deck[i]));if(l.length){s.hand.push(s.deck.splice(l[Math.floor(bRand(b)*l.length)],1)[0]);say(b,{t:'draw',w})}break}
      case 'growth':{const l=s.deck.map((x,i)=>i).filter(i=>s.field.some(q=>q&&card(s.deck[i]).from===baseKey(q.k)));if(l.length){const z=s.deck.splice(l[Math.floor(bRand(b)*l.length)],1)[0];s.hand.push(z);s.early=z;say(b,{t:'draw',w})}break}
      case 'zap':hurt(b,1-w,m.f,20);break;
      case 'fireworks':foe.field.forEach((x,f)=>x&&hurt(b,1-w,f,20));break;
      case 'grab':swapIn(b,1-w,m.f);break;
      case 'rewind':{let bf=0,bh=-1;s.field.forEach((x,f)=>{if(x&&f&&uHP(x)>bh){bh=uHP(x);bf=f}});if(bf)swapIn(b,w,bf);break}
    }
    if(!sweep(b))need(b,'main');return b}
  if(m.t==='attack'){s.en-=atkCost(s.field[0],m.i);b.atk={i:m.i,f:0,dq:null,aq:null};say(b,{t:'declare',w,i:m.i});
    b.who=1-w;b.phase='defend';if(legal(b).length<=1)toCounter(b);return b}
  if(m.t==='block'){b.atk.f=m.f;s.field[m.f].blocks++;say(b,{t:'block',w,f:m.f});if(!quicks(b,w).length)toCounter(b);return b}
  if(m.t==='quick'){const k=s.hand.splice(m.h,1)[0];s.en-=card(k).cost;say(b,{t:'quick',w,k});
    if(b.phase==='defend'){b.atk.dq=card(k).id;if(!legal(b).some(x=>x.t==='block'))toCounter(b)}
    else{b.atk.aq=card(k).id;resolve(b)}return b}
  if(m.t==='pass'){if(b.phase==='defend')toCounter(b);else resolve(b);return b}
  if(m.t==='end'){endTurn(b);return b}
  return b;
}
function toCounter(b){b.phase='counter';b.who=b.cur;if(!quicks(b,b.cur).length)resolve(b)}
function resolve(b){
  const w=b.cur,d=1-w,A=b.p[w].field[0],f=b.atk.f,T=b.p[d].field[f],i=b.atk.i,a=card(A.k).atk[i],fx=i===1?a.fx:null;
  let dq=b.atk.dq,aq=b.atk.aq;if(aq==='fizzle'){say(b,{t:'fizzle',w});dq=null}
  const q={att:aq==='punch'?20:aq==='overcharge'?40:0,def:dq==='bubble'?30:0,dodge:dq==='dodge'};
  let dmg=calcDmg(b,w,i,f,q);const eff=TYPES[card(T.k).type].weak===card(A.k).type;
  if(dq==='laststand'&&dmg>=uHP(T))dmg=Math.max(0,uHP(T)-10);
  say(b,{t:'hit',w,f,n:dmg,eff,i});const dealt=Math.min(dmg,uHP(T));T.dmg+=dmg;T.hard=0;b.atk=null;
  if(dq==='drainq'&&uHP(T)>0)heal(b,d,f,40);
  if(dq==='thorns')hurt(b,w,0,30); if(T.gear==='collar')hurt(b,w,0,10);
  if(has(A,'drain')||fx==='drain')heal(b,w,0,Math.floor(dealt/20)*10);
  if(!q.dodge)switch(fx){
    case 'burn':T.burn=1;break; case 'chill':T.chill=1;break; case 'daze':T.daze=1;break;
    case 'strip':T.gear=null;break;
    case 'splash':b.p[d].field.forEach((u,j)=>{if(u&&j&&j!==f)hurt(b,d,j,10)});break;
    case 'arc':{let j=-1,h=1e9;b.p[d].field.forEach((u,x)=>{if(u&&x&&x!==f&&uHP(u)<h){h=uHP(u);j=x}});if(j>0)hurt(b,d,j,10);break}
  }
  if(fx==='mend')heal(b,w,0,20); if(fx==='bloom')b.p[w].field.forEach((u,j)=>u&&heal(b,w,j,10));
  if(fx==='charge')b.p[w].bonus=1; if(fx==='encore')draw(b,w,1); if(fx==='harden')A.hard=1;
  if(fx==='gale'&&!q.dodge&&f===0&&uHP(T)>0){const l=[1,2,3].filter(j=>b.p[d].field[j]&&uHP(b.p[d].field[j])>0);if(l.length)swapIn(b,d,l[Math.floor(bRand(b)*l.length)])}
  if(sweep(b))return;if(need(b,'end'))return;endTurn(b);
}
/* ---------- computer player ---------- */
const clone=b=>{const c=JSON.parse(JSON.stringify(b,(k,v)=>k==='ev'?[]:v));c.quiet=true;return c};
function uVal(b,w,u,f){const c=card(u.k),h=uHP(u);if(h<=0)return -40;
  return 12+c.stage*10+h*.42+c.atk[1].dmg*.4+c.atk[0].dmg*.15+c.kw.length*4+(u.gear?7:0)-(u.burn?7:0)-(u.chill?5:0)-(u.daze?6:0)+(u.hard?5:0)}
function score(b,w){
  if(b.phase==='over')return b.winner===w?9999:-9999;
  let v=0;for(const z of [0,1]){const s=b.p[z],g=z===w?1:-1;let t=s.pts*70+s.hand.length*(z===w?6:5)+s.bonus*5;
    s.field.forEach((u,f)=>{if(u)t+=uVal(b,z,u,f)});
    const a=s.field[0],e=b.p[1-z].field[0];
    if(a&&e){const c=card(a.k),x=card(e.k);if(TYPES[x.type].weak===c.type)t+=9;if(TYPES[x.type].resist===c.type)t-=5;
      const en=Math.min(MAX_EN,s.max+(z===b.cur?0:1)); let best=0;for(const i of [0,1])if(atkCost(a,i)<=en)best=Math.max(best,calcDmg(b,z,i,0));
      t+=Math.min(best,uHP(e))*.32;if(best>=uHP(e))t+=22*x.pts;}
    v+=g*t}
  return v;
}
function aiMove(b,skill){                // skill 0..1
  const w=b.who,L=legal(b);if(L.length===1)return L[0];
  const noise=(1-(skill??1))*26,R=()=>(Math.random()-.5)*noise;let best=null,bs=-1e9;
  if(b.phase==='lead'){for(const m of L){const c=card(b.p[w].hand[m.h]);const v=c.hp*.5+c.atk[1].dmg*.4+(c.into&&b.p[w].hand.some(k=>baseKey(k)===c.into)?16:0)-(c.rar==='L'?20:0)+R();if(v>bs){bs=v;best=m}}return best}
  const finish=c=>{let n=0;while((c.phase==='defend'||c.phase==='counter')&&n++<4)act(c,{t:'pass'});
    while(c.phase==='promote'&&n++<8)act(c,legal(c).map(m=>[m,uVal(c,c.who,c.p[c.who].field[m.f])]).sort((a,z)=>z[1]-a[1])[0][0]);return c};
  if(b.phase==='defend'||b.phase==='counter'||b.phase==='promote'){
    for(const m of L){const c=clone(b);if(m.t!=='pass')act(c,m);if(m.t==='pass')act(c,m);finish(c);
      let v=score(c,w)+R();if(m.t==='quick')v-=card(b.p[w].hand[m.h]).cost*2+3;if(m.t==='block')v-=2;if(v>bs){bs=v;best=m}}
    return best}
  const base=score(b,w);let atk=null,as=-1e9;
  for(const m of L){
    if(m.t==='end')continue;const c=clone(b);act(c,m);
    if(m.t==='attack'){                   // assume the foe picks its best block
      let worst=1e9;const opts=c.phase==='defend'?legal(c).filter(x=>x.t!=='quick'):[null];
      for(const o of opts){const e=o?act(clone(c),o):c;finish(e);worst=Math.min(worst,score(e,w))}
      const v=worst+R()*.5;if(v>as){as=v;atk=m}continue}
    finish(c);let v=score(c,w)-base+R();const k=m.h!=null?card(b.p[w].hand[m.h]):null;
    if(m.t==='play')v+=8;if(m.t==='evolve')v+=14;
    if(m.t==='spell'){v-=1;if(k.id==='study')v+=6;if(k.id==='scout')v+=b.p[w].field.filter(Boolean).length<3?9:0;if(k.id==='growth')v+=10;if(k.id==='juice')v+=b.p[w].hand.some(x=>card(x).cost===b.p[w].en+1)?8:-9}
    if(m.t==='swap')v-=7;
    // don't spend the energy a better attack needs
    const a=b.p[w].field[0];if(a&&b.turn>1&&m.t!=='swap'&&k){const left=c.p[w].en;const want=[1,0].find(i=>atkCost(a,i)<=b.p[w].en);if(want!=null&&atkCost(a,want)>left&&(a.born<b.turn||has(a,'rush')||a.evo.length)){const t=b.p[1-w].field[0],d0=t?Math.min(uHP(t),calcDmg(b,w,want,0)):0,d1=t&&atkCost(a,0)<=left?Math.min(uHP(t),calcDmg(b,w,0,0)):0;v-=(d0-d1)*.42+(t&&d0>=uHP(t)&&d1<uHP(t)?60:0)}}
    if(v>bs){bs=v;best=m}}
  if(best&&bs>1.5)return best;
  if(atk&&as>base-14)return atk;
  return {t:'end'};
}
function simulate(dA,dB,seed,sa,sb){const b=newBattle(dA,dB,{seed,quiet:true});let n=0;while(b.phase!=='over'&&n++<900)act(b,aiMove(b,b.who?sb:sa));b.n=n;return b}
if(typeof module!=='undefined')module.exports={newBattle,legal,act,aiMove,simulate,uHP,score};
