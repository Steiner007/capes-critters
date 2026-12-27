const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=process.argv[2];const ctx={console,Math,module:undefined};vm.createContext(ctx);
for(const f of ['data.js','engine.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8').replace(/^'use strict';/m,''),ctx,{filename:f});
const r=vm.runInContext(`(function(){
const out={};const N=400;
function m(dA,dB,sa,sb){let w=0,t=0,n=0,err=0;for(let i=0;i<N;i++){try{const b=simulate(i%2?dB:dA,i%2?dA:dB,i*7919+1,i%2?sb:sa,i%2?sa:sb);const aw=(i%2?1:0);if(b.phase!=='over')err++;if(b.winner===aw)w++;t+=b.turn;}catch(e){err++;if(err<3)console.log('ERR',e.stack.split('\\n').slice(0,3).join(' | '))}}return {winA:+(w/N).toFixed(2),turns:+(t/N).toFixed(1),err}}
// starters vs each other
for(let i=0;i<STARTERS.length;i++)for(let j=i+1;j<STARTERS.length;j++)out[STARTERS[i].id+' v '+STARTERS[j].id]=m(STARTERS[i].cards,STARTERS[j].cards,.8,.8);
// rivals vs average starter, rival skill
for(const R of RIVALS){let s=0,t=0;for(const S of STARTERS){const x=m(S.cards,R.deck,.8,R.skill);s+=x.winA;t+=x.turns}out['you(starter) v '+R.name]={winYou:+(s/4).toFixed(2),turns:+(t/4).toFixed(1)}}
// first player advantage
{let w=0;for(let i=0;i<N;i++){const S=STARTERS[i%4].cards;const b=simulate(S,S,i*31+5,.8,.8);if(b.winner===b.first)w++}out.firstPlayerWin=+(w/N).toFixed(2)}
return out})()`,ctx);
console.log(JSON.stringify(r,null,1));
