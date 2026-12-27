/* Capes & Critters: all card and shop data. Change numbers here to tune the game. */
'use strict';
const TYPES = {
  Fire:     {c:'#e8572e', d:'#8f2412', weak:'Water',    resist:'Grass'},
  Water:    {c:'#2f8ae0', d:'#12467f', weak:'Grass',    resist:'Fire'},
  Grass:    {c:'#4aa83a', d:'#1f5a1c', weak:'Fire',     resist:'Water'},
  Electric: {c:'#e8ae10', d:'#7d5600', weak:'Fighting', resist:'Sky'},
  Psychic:  {c:'#b04fd0', d:'#5b1f73', weak:'Dark',     resist:'Fighting'},
  Fighting: {c:'#c0703a', d:'#66340f', weak:'Psychic',  resist:'Dark'},
  Dark:     {c:'#5a4d86', d:'#251c44', weak:'Fighting', resist:'Psychic'},
  Metal:    {c:'#7a8ca0', d:'#36465a', weak:'Fire',     resist:'Grass'},
  Sky:      {c:'#2fb0b8', d:'#0f5b66', weak:'Electric', resist:'Fighting'}
};
/* fx = what the big attack does besides damage */
const POWERS = {
  fire:     {type:'Fire',     label:'Pyro',   fx:'burn',   basic:'Ember',      sig:['Flame Flop','Fire Spin','Heat Wave']},
  light:    {type:'Fire',     label:'Solar',  fx:'mend',   basic:'Glint',      sig:['Sunbeam','Dawn Break','Halo Burst']},
  water:    {type:'Water',    label:'Tide',   fx:'splash', basic:'Squirt',     sig:['Big Splash','Riptide','Tidal Slam']},
  ice:      {type:'Water',    label:'Frost',  fx:'chill',  basic:'Nip',        sig:['Snow Tackle','Ice Lock','Avalanche']},
  nature:   {type:'Grass',    label:'Sprout', fx:'bloom',  basic:'Leaf Flick', sig:['Vine Whip-up','Spore Party','Root Rumble']},
  lightning:{type:'Electric', label:'Volt',   fx:'arc',    basic:'Zap',        sig:['Spark Jump','Chain Bolt','Thunder Drop']},
  tech:     {type:'Electric', label:'Robo',   fx:'charge', basic:'Beep Bonk',  sig:['Laser Grid','Turbo Punch','Overclock']},
  psychic:  {type:'Psychic',  label:'Psy',    fx:'daze',   basic:'Mind Poke',  sig:['Brain Fog','Dream Spiral','Third Eye']},
  sound:    {type:'Psychic',  label:'Echo',   fx:'encore', basic:'Hum',        sig:['Bass Drop','Power Chord','Feedback']},
  strength: {type:'Fighting', label:'Mega',   fx:'crush',  basic:'Shove',      sig:['Body Slam-o','Rock Toss','Mega Fist']},
  shadow:   {type:'Dark',     label:'Shade',  fx:'drain',  basic:'Creep',      sig:['Soul Sip','Night Grab','Lights Out']},
  gravity:  {type:'Dark',     label:'Grav',   fx:'pin',    basic:'Drop',       sig:['Heavy Fall','Orbit Slam','Black Hole']},
  crystal:  {type:'Metal',    label:'Gem',    fx:'harden', basic:'Chip',       sig:['Shard Storm','Prism Bash','Facet Edge']},
  magnet:   {type:'Metal',    label:'Mag',    fx:'strip',  basic:'Clink',      sig:['Polar Pull','Scrap Crash','Iron Snap']},
  wind:     {type:'Sky',      label:'Gust',   fx:'gale',   basic:'Puff',       sig:['Tailwind','Cyclone','Sky Dive-in']},
  speed:    {type:'Sky',      label:'Zoom',   fx:'swift',  basic:'Jab',        sig:['Quick Dash','Blur Combo','Sonic Rush']}
};
const FX = {
  burn:  'Burns the target: 10 damage after each of its turns.',
  mend:  'Heals this creature 20.',
  splash:'Also hits every benched foe for 10.',
  chill: 'Chills the target: its attacks cost 1 more next turn.',
  bloom: 'Heals all your creatures 10.',
  arc:   'Also hits the weakest benched foe for 10.',
  charge:'You get +1 energy next turn.',
  daze:  'Dazes the target: its next attack does 20 less.',
  encore:'Draw a card.',
  crush: 'Does 20 more to a blocker.',
  drain: 'Heals this creature for half the damage.',
  pin:   "Can't be blocked.",
  harden:'The next hit on this creature does 20 less.',
  strip: "Does 10 more, or 20 more if the target has gear, and breaks that gear.",
  gale:  "Blows the target to the bench and pulls out another foe.",
  swift: "Foes can't answer it with Quick spells."
};
const KEYWORDS = {
  fly:  ['Flying','Only Flying creatures can block it.'],
  guard:['Guard','Can block twice a round, and takes 10 less when it blocks.'],
  rush: ['Rush','Can attack the turn it comes in.'],
  drain:['Drain','Heals for half the damage it deals.']
};
/* Each power has 8 species: a 3-stage line, a 2-stage line, 2 singles, 1 legendary. name:art model */
const ROSTER = {
  fire: ["Cindino:Big_Dino", "Emberwing:Flying_Dragon", "Drakonix:Flying_Dragon_Evolved", "Scorchlet:Blob_Orc", "Pyrogrunt:Big_Orc", "Toastabby:Blob_Cat", "Hotwing:Blob_Chicken", "Infernox:Flying_Demon"],
  light: ["Glimlit:Flying_Goleling", "Sunregal:Flying_Goleling_Evolved", "Solarok:Big_Tribal", "Beamel:Flying_Alpaking", "Trilume:Flying_Alpaking_Evolved", "Sunpup:Blob_Dog", "Glowgob:Blob_GreenBlob", "Dawnhare:Big_Bunny"],
  water: ["Splishy:Blob_Fish", "Tidalfin:Big_Fish", "Krakhorn:Big_BlueDemon", "Drizzlit:Flying_Glub", "Stormtotem:Flying_Glub_Evolved", "Bubblob:Blob_PinkBlob", "Puddlewing:Blob_Pigeon", "Leviadon:Big_Dino"],
  ice: ["Shivvy:Blob_Yeti", "Frostfist:Big_Yeti", "Glaciape:Big_Monkroose", "Slushlet:Blob_GreenBlob", "Icespike:Blob_GreenSpikyBlob", "Chillpup:Blob_Dog", "Snowcoo:Flying_Pigeon", "Cryodrake:Flying_Dragon_Evolved"],
  nature: ["Shroomy:Blob_Mushnub", "Thornshroom:Blob_Mushnub_Evolved", "Fungarex:Big_MushroomKing", "Pricklito:Blob_Cactoro", "Cactabrawl:Big_Cactoro", "Squoob:Blob_GreenBlob", "Petalbee:Flying_Armabee", "Groveguard:Big_Monkroose"],
  lightning: ["Buzzit:Flying_Armabee", "Voltwasp:Flying_Armabee_Evolved", "Thunderbat:Flying_Squidle", "Sparkbeak:Blob_Birb", "Boltcrest:Big_Birb", "Joltpup:Blob_Dog", "Staticky:Blob_PinkBlob", "Volt Drakonix:Flying_Dragon_Evolved"],
  tech: ["Rotorbit:Flying_Glub", "Trirotor:Flying_Glub_Evolved", "Mechantis:Big_Alien", "Bitninja:Blob_Ninja", "Cybershade:Big_Ninja", "Glitchet:Blob_Wizard", "Pincushbot:Blob_GreenSpikyBlob", "Omegamorph:Flying_Hywirl"],
  psychic: ["Mindling:Blob_Alien", "Psyram:Big_Alien", "Dreamoth:Flying_Hywirl", "Hexlet:Blob_Wizard", "Mesmerist:Flying_Ghost", "Omenbird:Blob_Pigeon", "Ponderblob:Blob_PinkBlob", "Astravox:Flying_Squidle"],
  sound: ["Cluckbeat:Blob_Chicken", "Songwing:Flying_Pigeon", "Maestroc:Big_Birb", "Hornhum:Flying_Alpaking", "Trumpetrio:Flying_Alpaking_Evolved", "Purrcussion:Blob_Cat", "Woofer:Blob_Dog", "Drumdaka:Flying_Tribal"],
  strength: ["Gruntlet:Blob_Orc", "Bashbrute:Big_Orc", "Skullcrush:Big_Orc_Skull", "Flexling:Blob_Yeti", "Powerpaw:Big_Yeti", "Spikefist:Blob_Cactoro", "Brawlblob:Blob_GreenBlob", "Titanhorn:Big_Demon"],
  shadow: ["Gloomlet:Flying_Ghost", "Dreadmask:Flying_Ghost_Skull", "Nightfiend:Big_Demon", "Duskling:Flying_Goleling", "Duskking:Flying_Goleling_Evolved", "Shadowkit:Blob_Cat", "Whisperling:Blob_Ninja", "Umbrawing:Flying_Demon"],
  gravity: ["Orblob:Blob_PinkBlob", "Warpfist:Flying_Hywirl", "Singularus:Big_BlueDemon", "Floatram:Blob_Alien", "Nebulace:Flying_Squidle", "Moonshroom:Blob_Mushnub", "Driftlet:Flying_Glub", "Voidram:Big_Alien"],
  crystal: ["Pebblit:Blob_GreenBlob", "Shardback:Blob_GreenSpikyBlob", "Geodon:Big_Dino", "Quartzcap:Blob_Mushnub", "Gemcrown:Blob_Mushnub_Evolved", "Facetooth:Blob_Yeti", "Prismfin:Blob_Fish", "Diamondrake:Flying_Dragon"],
  magnet: ["Magnin:Blob_Ninja", "Polarblade:Big_Ninja", "Ironidol:Big_Tribal", "Rivetbee:Flying_Armabee", "Steelsting:Flying_Armabee_Evolved", "Clampwing:Flying_Goleling", "Ferrogob:Blob_Orc", "Magnarok:Big_Orc_Skull"],
  wind: ["Breezebeak:Blob_Birb", "Galewing:Flying_Pigeon", "Cyclodrake:Flying_Dragon", "Zephyrn:Flying_Alpaking", "Tempestar:Flying_Alpaking_Evolved", "Flapjack:Blob_Chicken", "Gustcoo:Blob_Pigeon", "Hurricrest:Big_Birb"],
  speed: ["Dashpup:Blob_Dog", "Sprinthare:Big_Bunny", "Blitzblade:Big_Ninja", "Skidgob:Blob_GreenBlob", "Hopshot:Big_Frog", "Zipkit:Blob_Cat", "Quickwing:Flying_Armabee", "Sonictotem:Flying_Tribal"]
};

const RAR = {C:'Common', R:'Rare', E:'Epic', L:'Legendary'};
const RARC = {C:'#8b97a8', R:'#2f8ae0', E:'#a24fe0', L:'#e8a010'};
const VALUE = {C:[.14,.7,10], R:[.72,2.5,22], E:[3.2,9,55], L:[16,45,200]};   // plain, holo, gold
function strHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const keyOf = n => n.toLowerCase().replace(/[^a-z]/g,'');
const SPECIES = {}, SPECIES_LIST = [];
(function(){
  const rar='CRECRCCL', stage=[0,1,2,0,1,0,0,0], from=[-1,0,1,-1,3,-1,-1,-1];
  const HP={C:[40,70],R:[80,100],E:[130,150],L:[130,160]}, B={C:[10,20],R:[20,30],E:[30,40],L:[20,40]}, S={C:[30,50],R:[50,70],E:[90,110],L:[90,110]};
  const COST=[1,2,3];
  for(const p in ROSTER) ROSTER[p].forEach((q,i)=>{
    const [name,model]=q.split(':'), key=keyOf(name), r=mulberry(strHash(key)), rr=rar[i];
    const roll=a=>Math.round((a[0]+r()*(a[1]-a[0]))/10)*10;
    const kw=[];
    if(model.startsWith('Flying')) kw.push('fly');
    else if(['strength','crystal','magnet','tech','ice'].includes(p)&&(i===1||i===2||i===4||i===7||i===5)) kw.push('guard');
    if(['speed','lightning'].includes(p)&&(i===0||i===5||i===6||i===7)) kw.push('rush');
    let hp=roll(HP[rr]), basic=roll(B[rr]), sig=roll(S[rr]);
    if(kw.includes('fly')) hp-=10;
    if(kw.includes('guard')) sig-=10;
    const P=POWERS[p];
    const c={key,name,power:p,type:P.type,rar:rr,stage:stage[i],from:from[i]<0?null:keyOf(ROSTER[p][from[i]].split(':')[0]),
      cost:rr==='L'?4:COST[stage[i]],hp,kw,pts:rr==='L'?2:1,art:SPECIES_LIST.length,num:SPECIES_LIST.length+1,
      atk:[{n:P.basic,cost:1,dmg:basic},{n:P.sig[Math.floor(r()*3)],cost:(rr==='E'||rr==='L')?3:2,dmg:sig,fx:P.fx}]};
    c.mul=.8+r()*.5; SPECIES[key]=c; SPECIES_LIST.push(c);
  });
  for(const c of SPECIES_LIST) if(c.from) SPECIES[c.from].into=c.key;
})();
/* Spells. kind: spell (your turn), quick (during any attack), gear (attach to a creature). tgt: who it needs */
const SPELLS = {
  snack:     {name:'Snack Break',  kind:'spell',cost:1,rar:'C',tgt:'ally', text:'Heal one of your creatures 30.'},
  study:     {name:'Study Hall',   kind:'spell',cost:2,rar:'C',            text:'Draw 2 cards.'},
  scout:     {name:'Critter Call', kind:'spell',cost:1,rar:'C',            text:'Take a random Basic creature from your deck.'},
  growth:    {name:'Growth Spurt', kind:'spell',cost:1,rar:'R',            text:'Take a random evolution for one of your creatures from your deck. It can evolve right away.'},
  zap:       {name:'Dart Toss',    kind:'spell',cost:1,rar:'C',tgt:'foe',  text:'Do 20 damage to any foe.'},
  fireworks: {name:'Fireworks',    kind:'spell',cost:3,rar:'E',            text:'Do 20 damage to every foe.'},
  grab:      {name:'Yoink',        kind:'spell',cost:2,rar:'R',tgt:'foebench',text:'Pull a benched foe into the Active spot.'},
  cleanse:   {name:'Fresh Start',  kind:'spell',cost:0,rar:'C',tgt:'ally', text:'Heal 10 and clear burn, chill and daze.'},
  juice:     {name:'Energy Juice', kind:'spell',cost:0,rar:'R',            text:'Get +1 energy this turn.'},
  feast:     {name:'Big Heart',    kind:'spell',cost:3,rar:'E',tgt:'ally', text:'Heal one of your creatures 80.'},
  rewind:    {name:'Back Door',    kind:'spell',cost:1,rar:'R',            text:'Swap your Active with your healthiest benched creature.'},
  crownshop: {name:'Jackpot',      kind:'spell',cost:4,rar:'E',            text:'Draw until you have 6 cards.'},
  dodge:     {name:'Dodge Roll',   kind:'quick',cost:2,rar:'R',use:'def',  text:'Your creature takes no damage from this attack.'},
  punch:     {name:'Power Punch',  kind:'quick',cost:1,rar:'C',use:'att',  text:'Your attack does 20 more damage.'},
  bubble:    {name:'Bubble Shield',kind:'quick',cost:1,rar:'C',use:'def',  text:'Your creature takes 30 less damage from this attack.'},
  fizzle:    {name:'Fizzle',       kind:'quick',cost:1,rar:'R',use:'counter',text:"Cancel the foe's Quick spell."},
  thorns:    {name:'Prickle',      kind:'quick',cost:1,rar:'C',use:'def',  text:'The attacker takes 30 damage.'},
  laststand: {name:'Last Stand',   kind:'quick',cost:1,rar:'R',use:'def',  text:"Your creature can't be knocked out by this attack. It stays at 10 HP."},
  overcharge:{name:'Overcharge',   kind:'quick',cost:2,rar:'E',use:'att',  text:'Your attack does 40 more damage.'},
  drainq:    {name:'Soul Swap',    kind:'quick',cost:2,rar:'E',use:'def',  text:'Your creature heals 40 after this attack, if it survives.'},
  band:      {name:'Power Band',   kind:'gear', cost:2,rar:'R',tgt:'ally', text:'Attacks do 10 more damage.'},
  shell:     {name:'Tough Shell',  kind:'gear', cost:1,rar:'C',tgt:'ally', text:'+20 HP.'},
  collar:    {name:'Spike Suit',   kind:'gear', cost:1,rar:'R',tgt:'ally', text:'Creatures that attack it take 10.'},
  wings:     {name:'Sky Bow',      kind:'gear', cost:1,rar:'R',tgt:'ally', text:'Gains Flying.'},
  badge:     {name:'Guard Lock',   kind:'gear', cost:1,rar:'C',tgt:'ally', text:'Gains Guard.'},
  fangs:     {name:'Vamp Fang',    kind:'gear', cost:2,rar:'E',tgt:'ally', text:'Gains Drain.'}
};
const SPELL_LIST = Object.keys(SPELLS).map((k,i)=>Object.assign(SPELLS[k],{key:'s_'+k,id:k,art:i,num:129+i,mul:1,spell:true}));
const TOTAL_CARDS = SPECIES_LIST.length+SPELL_LIST.length;
const _cc={};
/* card('cindino'), card('cindino_h') holo, card('cindino_g') gold, card('s_zap') spell */
function card(k){
  if(_cc[k])return _cc[k];
  if(k.startsWith('s_'))return _cc[k]=SPELLS[k.slice(2)];
  const v=/_([hg])$/.exec(k), base=SPECIES[v?k.slice(0,-2):k]; if(!base)return null;
  if(!v)return _cc[k]=base;
  const c=Object.assign({},base,{vkey:k,base:base.key,variant:v[1]});
  if(v[1]==='g'){c.hp+=20;c.atk=base.atk.map(a=>Object.assign({},a,{dmg:a.dmg+10}))}
  return _cc[k]=c;
}
const baseKey = k => k.startsWith('s_')?k:k.replace(/_[hg]$/,'');
const variantOf = k => k.startsWith('s_')?0:/_h$/.test(k)?1:/_g$/.test(k)?2:0;
function cardValue(k,market){const c=card(k);return +(VALUE[c.rar][variantOf(k)]*(c.mul||1)*((market&&market[baseKey(k)])||1)).toFixed(2)}

/* ---------- packs ---------- */
const PACKSETS = {
  rookie:{name:'Wildlings',c:'#3aa655',c2:'#1c5c33',cover:'squoob',   slot:{C:.70,R:.22,E:.07,L:.01},hit:{C:.45,R:.42,E:.11,L:.02},holo:.02,gold:.0018},
  legend:{name:'Evolved',  c:'#2f6fe0',c2:'#173a86',cover:'voltdrakonix',slot:{C:.40,R:.38,E:.17,L:.05},hit:{C:0,R:.72,E:.22,L:.06},holo:.03,gold:.003},
  mythic:{name:'Mythic',   c:'#8a3bd0',c2:'#431a73',cover:'umbrawing',slot:{C:.15,R:.45,E:.30,L:.10},hit:{C:0,R:0,E:.75,L:.25},holo:.05,gold:.006}
};
function pickRar(o){let r=Math.random();for(const k of 'LERC'){if(r<o[k])return k;r-=o[k]}return o.C?'C':o.R?'R':'E'}
function rollPack(set){
  const P=PACKSETS[set], out=[];
  for(let i=0;i<5;i++){
    if(i===3){const r=pickRar({C:P.slot.C,R:P.slot.R+P.slot.L,E:P.slot.E,L:0});const l=SPELL_LIST.filter(s=>s.rar===r);out.push(l[Math.random()*l.length|0].key);continue}
    const hit=i===4, r=pickRar(hit?P.hit:P.slot), l=SPECIES_LIST.filter(s=>s.rar===r);
    let k=l[Math.random()*l.length|0].key; const m=hit?2:1, x=Math.random();
    if(x<P.gold*m)k+='_g'; else if(x<(P.gold+P.holo)*m)k+='_h';
    out.push(k);
  }
  return out;
}

/* ---------- starter and rival decks: 20 cards, up to 2 of each ---------- */
const DK = (...a)=>{const o=[];a.forEach(x=>{const [k,n]=x.split('*');for(let i=0;i<(+n||1);i++)o.push(k)});return o};
const STARTERS = [
  {id:'blaze',name:'Blaze Deck',type:'Fire',lead:'cindino',blurb:'Hits hard and burns.',cards:DK('cindino*2','emberwing*2','drakonix','scorchlet*2','pyrogrunt','pricklito*2','cactabrawl','gruntlet*2','bashbrute','s_punch*2','s_snack','s_study','s_scout','s_bubble')},
  {id:'tide',name:'Tide Deck',type:'Water',lead:'splishy',blurb:'Splashes the whole bench.',cards:DK('splishy*2','tidalfin*2','krakhorn','shivvy*2','frostfist*2','dashpup*2','sprinthare*2','s_bubble*2','s_punch','s_study','s_scout','s_zap','s_dodge')},
  {id:'grove',name:'Grove Deck',type:'Grass',lead:'shroomy',blurb:'Heals and outlasts.',cards:DK('shroomy*2','thornshroom*2','fungarex','pricklito*2','cactabrawl','squoob','pebblit*2','shardback*2','s_shell','s_punch','s_snack','s_study','s_scout','s_thorns','s_bubble')},
  {id:'storm',name:'Storm Deck',type:'Electric',lead:'buzzit',blurb:'Fast flyers that chain hits.',cards:DK('buzzit*2','voltwasp*2','thunderbat','sparkbeak*2','boltcrest','joltpup','staticky','gloomlet*2','s_punch','s_zap','s_snack','s_study','s_scout','s_cleanse','s_bubble*2')}
];
const DECK_SIZE=20, MAX_COPIES=2;
function deckProblem(d){
  if(d.length!==DECK_SIZE)return d.length<DECK_SIZE?`Needs ${DECK_SIZE-d.length} more cards`:`${d.length-DECK_SIZE} cards too many`;
  if(!d.some(k=>!card(k).spell&&!card(k).stage))return 'Needs at least one Basic creature';
  return '';
}
/* Build a sensible 20-card deck from a pool {key:count}. */
function autoDeck(pool,rand){
  const R=rand||Math.random, have={}, best={};
  for(const k in pool)if(pool[k]>0){const b=baseKey(k);have[b]=Math.min(2,(have[b]||0)+pool[k]);(best[b]=best[b]||[]);for(let i=0;i<Math.min(2,pool[k]);i++)best[b].push(k)}
  for(const b in best)best[b].sort((x,y)=>variantOf(y)-variantOf(x));
  const deck=[], used={}, add=(b,n)=>{for(let i=0;i<n&&deck.length<DECK_SIZE;i++){used[b]=used[b]||0;if(used[b]<(have[b]||0)){deck.push(best[b][used[b]]);used[b]++}}};
  const pow=c=>c.hp+c.atk[1].dmg*1.6+c.atk[0].dmg+c.kw.length*12;
  const lines=[];
  for(const c of SPECIES_LIST)if(!c.stage&&have[c.key]){
    let l=[c.key],s=pow(c),x=c; while(x.into&&have[x.into]){x=SPECIES[x.into];l.push(x.key);s+=pow(x)*.75}
    if(c.rar==='L')s*=.92; lines.push({l,s:s*(.92+R()*.16),type:c.type});
  }
  lines.sort((a,b)=>b.s-a.s);
  const types={};
  for(const L of lines){if(deck.length>=13)break;if(Object.keys(types).length>=3&&!types[L.type])continue;types[L.type]=1;L.l.forEach((b,i)=>add(b,card(b).rar==='L'?1:i===2?1:2))}
  const pri=['study','punch','bubble','scout','snack','dodge','zap','overcharge','juice','growth','laststand','band','thorns','shell','fangs','grab','fizzle','feast','fireworks','cleanse','wings','badge','collar','rewind','crownshop','drainq'];
  for(const s of pri)add('s_'+s,['study','punch','bubble','scout'].includes(s)?2:1);
  for(const L of lines)L.l.forEach(b=>add(b,2));
  return deck.slice(0,DECK_SIZE);
}
/* Rival deck by strength 0 (all commons) to 4 (stacked with epics and legendaries) */
function rivalDeck(level,rand){
  const R=rand||Math.random, pool={}, ps=Object.keys(ROSTER).sort(()=>R()-.5).slice(0,3);
  ps.forEach((p,n)=>{const l=SPECIES_LIST.filter(c=>c.power===p);l.forEach((c,i)=>{
    const ok = c.rar==='C'||(c.rar==='R'&&(level>=1||n===0))||(c.rar==='E'&&level>=2-(n===0?1:0))||(c.rar==='L'&&level>=3&&n<level-2);
    if(ok)pool[c.key]=2})});
  SPELL_LIST.forEach(s=>{if(s.rar==='C'||(s.rar==='R'&&level>=1&&R()<.6)||(s.rar==='E'&&level>=2&&R()<.5))pool[s.key]=level>1?2:1+(R()<.5)});
  return autoDeck(pool,R);
}

/* ---------- shop ---------- */
const PRODUCTS = {
  rookie:  {kind:'pack',   name:'Wildlings Booster', cost:2.5, mkt:4.5,  lv:1,size:[.13,.2,.03], c:'#3aa655',set:'rookie'},
  sleeves: {kind:'acc',    name:'Card Sleeves',      cost:3,   mkt:5.5,  lv:1,size:[.14,.2,.06], c:'#e8572e'},
  soda:    {kind:'snack',  name:'Fizzy Pop Soda',    cost:.6,  mkt:1.75, lv:1,size:[.09,.17,.09],c:'#e2412f'},
  candy:   {kind:'snack',  name:'Berry Candy Bar',   cost:.5,  mkt:1.5,  lv:1,size:[.17,.06,.1], c:'#d8418f'},
  comic:   {kind:'comic',  name:'Critter Comics #1', cost:2,   mkt:4.5,  lv:1,size:[.2,.28,.02], c:'#f2c14e',cover:'toastabby'},
  starter: {kind:'starter',name:'Starter Deck',      cost:7,   mkt:13,   lv:2,size:[.18,.24,.08],c:'#e8572e',cover:'cindino'},
  rbundle: {kind:'bundle', name:'Wildlings 6-Pack',  cost:13,  mkt:24,   lv:2,size:[.24,.24,.1], c:'#2f8f4a',set:'rookie',n:6},
  legend:  {kind:'pack',   name:'Evolved Booster',   cost:6,   mkt:10.5, lv:2,size:[.13,.2,.03], c:'#2f6fe0',set:'legend'},
  deckbox: {kind:'acc',    name:'Deck Box',          cost:4,   mkt:7.5,  lv:2,size:[.12,.15,.1], c:'#4a4066'},
  blind:   {kind:'toy',    name:'Mystery Figure',    cost:4,   mkt:8,    lv:2,size:[.15,.17,.15],c:'#d8418f'},
  dice:    {kind:'acc',    name:'Energy Dice',       cost:3.5, mkt:7,    lv:2,size:[.12,.12,.12],c:'#e8ae10'},
  binder:  {kind:'acc',    name:'Collector Binder',  cost:8,   mkt:14,   lv:3,size:[.24,.3,.07], c:'#12467f'},
  lbundle: {kind:'bundle', name:'Evolved 6-Pack',    cost:32,  mkt:56,   lv:3,size:[.24,.24,.1], c:'#2457b8',set:'legend',n:6},
  plush:   {kind:'toy',    name:'Squoob Plush',      cost:7,   mkt:14,   lv:3,size:[.24,.24,.2], c:'#4aa83a',cover:'squoob'},
  display: {kind:'display',name:'Wildlings Box',     cost:45,  mkt:72,   lv:4,size:[.3,.2,.24],  c:'#3aa655',set:'rookie',n:24},
  playmat: {kind:'acc',    name:'Playmat',           cost:10,  mkt:19,   lv:4,size:[.34,.09,.09],c:'#2fb0b8'},
  figure:  {kind:'toy',    name:'Drakonix Figure',   cost:12,  mkt:24,   lv:4,size:[.2,.28,.16], c:'#e8572e',cover:'drakonix'},
  ldisplay:{kind:'display',name:'Evolved Box',       cost:120, mkt:215,  lv:5,size:[.3,.2,.24],  c:'#2f6fe0',set:'legend',n:24},
  mythic:  {kind:'pack',   name:'Mythic Booster',    cost:14,  mkt:25,   lv:5,size:[.13,.2,.03], c:'#8a3bd0',set:'mythic'},
  mbundle: {kind:'bundle', name:'Mythic 6-Pack',     cost:78,  mkt:140,  lv:6,size:[.24,.24,.1], c:'#6d28b0',set:'mythic',n:6},
  statue:  {kind:'toy',    name:'Volt Drakonix Statue',cost:55,mkt:110,  lv:6,size:[.3,.42,.26], c:'#e8ae10',cover:'voltdrakonix'}
};
const CFG = {startMoney:150, dayStart:480, dayEnd:1200, daySeconds:300, baseSpawn:7, patience:60, rentBase:15, rentPerShelf:5, cashierWage:25, stockerWage:20, tableFee:2};
const xpNeed = l => 100+l*80;
const TIERS = [
  {id:'Big Spender',w:.15,wtp:[1.25,1.55],budget:[90,260],likes:['display','bundle','pack','toy','comic','starter'],extra:1},
  {id:'Regular',    w:.48,wtp:[1.0,1.28], budget:[25,75], likes:['pack','bundle','acc','comic','snack','starter']},
  {id:'On a Budget',w:.25,wtp:[.9,1.1],   budget:[7,24],  likes:['pack','acc','snack','comic'],pat:1.15},
  {id:'Kid',        w:.12,wtp:[.95,1.18], budget:[5,16],  likes:['pack','snack','toy'],pat:.8,kid:1}
];
const UPGRADES = {
  shelf4:{name:'4th shelf',cost:150,lv:1,add:{t:'shelf',x:0,z:-1.6,r:0}},
  table2:{name:'Second battle table',cost:300,lv:2,add:{t:'table',x:-1.4,z:2.4,r:0}},
  cashier:{name:'Hire a cashier',cost:350,lv:2,note:'$25 a day. Rings people up for you.'},
  shelf5:{name:'5th shelf',cost:300,lv:2,need:'shelf4',add:{t:'shelf',x:2.6,z:-1.6,r:0}},
  case12:{name:'Bigger display case',cost:250,lv:3,note:'12 single cards for sale instead of 6.'},
  stocker:{name:'Hire a stocker',cost:450,lv:3,note:'$20 a day. Moves back-room stock to your shelves.'},
  shelf6:{name:'6th shelf',cost:500,lv:3,add:{t:'shelf',x:-2.6,z:-1.6,r:0}},
  wing:{name:'Knock through next door',cost:1500,lv:5,note:'Makes the shop 6 m wider and draws 25% more customers.'},
  shelf7:{name:'7th shelf',cost:700,lv:5,need:'wing',add:{t:'shelf',x:10,z:-5.55,r:0}},
  shelf8:{name:'8th shelf',cost:900,lv:6,need:'wing',add:{t:'shelf',x:12.2,z:-5.55,r:0}}
};
const DECOR = {
  plant:{name:'Potted plant',cost:25,f:[.6,.6]}, lamp:{name:'Floor lamp',cost:40,f:[.5,.5]}, beanbag:{name:'Beanbag',cost:35,f:[.8,.8]},
  bench:{name:'Bench',cost:60,f:[1.5,.5]}, rug:{name:'Round rug',cost:50,f:[2.4,2.4],walk:1}, gumball:{name:'Gumball machine',cost:30,f:[.45,.45]},
  arcade:{name:'Arcade cabinet',cost:150,f:[.7,.7]}, statue:{name:'Critter standee',cost:75,f:[.7,.3]}
};
const THEMES = {
  modern:{name:'Modern',wall:'#ddd8cf',floor:'#b98a5c',trim:'#2f4a5e',wood:'#a37650',pat:'plain',fl:'wood',cost:0},
  comic: {name:'Comic Book',wall:'#2f6fe0',floor:'#f2c14e',trim:'#e2412f',wood:'#2a2644',pat:'dots',fl:'tile',cost:0},
  forest:{name:'Forest Den',wall:'#c5d1bd',floor:'#7a5233',trim:'#5a3e2b',wood:'#7a5233',pat:'panel',fl:'wood',cost:120},
  arcade:{name:'Retro Arcade',wall:'#3b4256',floor:'#5b5f78',trim:'#d8418f',wood:'#40304a',pat:'stripe',fl:'tile',cost:200},
  candy: {name:'Candy Shop',wall:'#f7c9dc',floor:'#fff3e0',trim:'#d8418f',wood:'#f2a65e',pat:'stripe',fl:'tile',cost:200},
  lair:  {name:'Hero Lair',wall:'#2b3350',floor:'#39415f',trim:'#e8ae10',wood:'#55607d',pat:'panel',fl:'tile',cost:350}
};
const RIVALS = [
  {name:'Benny',level:0,skill:0.25, prize:8, line:'I just learned to play!',
   deck:DK('dashpup*2','sprinthare*2','skidgob*2','hopshot*2','pincushbot*2','bitninja*2','floatram*2','s_study*2','s_punch*2','s_bubble*2')},
  {name:'Marisol',level:0,skill:0.4, prize:10,line:'My bench never lets me down.',
   deck:DK('quartzcap*2','gemcrown*2','pebblit*2','shardback*2','staticky*2','buzzit*2','zephyrn*2','s_study','s_punch','s_bubble','s_scout','s_snack','s_zap')},
  {name:'Deshawn',level:1,skill:0.6, prize:16,line:'Hope you kept some energy for blocking.',
   deck:DK('cindino*2','emberwing*2','drakonix','dashpup*2','sprinthare*2','scorchlet*2','pyrogrunt*2','s_study','s_punch*2','s_bubble','s_scout*2','s_snack')},
  {name:'Priya',level:1,skill:0.7, prize:18,line:'I counted your cards. Twice.',
   deck:DK('cluckbeat*2','songwing*2','maestroc','hornhum*2','trumpetrio*2','duskling*2','duskking*2','s_study','s_punch*2','s_bubble','s_scout*2','s_snack')},
  {name:'Old Walt',level:2,skill:0.85, prize:28,line:'Been slinging cards since before you were born.',
   deck:DK('gloomlet*2','dreadmask*2','nightfiend','mindling*2','psyram*2','dreamoth','shivvy*2','frostfist*2','glaciape','s_study*2','s_punch*2','s_bubble')},
  {name:'Juno',level:3,skill:0.95, prize:45,line:'Regional champ. No pressure.',
   deck:DK('buzzit*2','voltwasp*2','thunderbat','pebblit*2','shardback*2','geodon','shivvy*2','frostfist*2','glaciape','s_study*2','s_punch*2','s_bubble')},
  {name:'The Curator',level:4,skill:1, prize:80,line:'Every card in my deck is worth more than your rent.',
   deck:DK('buzzit*2','voltwasp*2','thunderbat','rotorbit*2','trirotor*2','mechantis','pebblit*2','shardback*2','geodon','s_study*2','s_punch*2','s_bubble')},
];
if(typeof module!=='undefined')module.exports={TYPES,POWERS,FX,KEYWORDS,SPECIES,SPECIES_LIST,SPELLS,SPELL_LIST,card,baseKey,variantOf,cardValue,rollPack,STARTERS,deckProblem,autoDeck,rivalDeck,mulberry,DECK_SIZE,PRODUCTS,RIVALS};
