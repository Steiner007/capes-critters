// round robin among 4 decks: node rr.js src decks.json N
const fs=require('fs'),vm=require('vm'),path=require('path');
const [dir,vf,Narg]=process.argv.slice(2);const ctx={console,Math};vm.createContext(ctx);
for(const f of ['data.js','engine.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8').replace(/^'use strict';/m,''),ctx);
ctx.V=JSON.parse(fs.readFileSync(vf,'utf8'));ctx.N=+(Narg||200);
console.log(vm.runInContext(`(function(){const D={};for(const k in V){const d=Array.isArray(V[k])?DK(...V[k]):STARTERS.find(s=>s.id===V[k]).cards;const p=deckProblem(d);if(p)return k+': '+p;d.forEach(card);D[k]=d}
const ids=Object.keys(D),W={};ids.forEach(i=>W[i]=[]);let out=[],T=0,c=0;
for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){let w=0;for(let i=0;i<N;i++){const sw=i%2;const bt=simulate(sw?D[ids[b]]:D[ids[a]],sw?D[ids[a]]:D[ids[b]],i*7919+13,.8,.8);if(bt.winner===(sw?1:0))w++;T+=bt.turn;c++}
 out.push(ids[a]+' v '+ids[b]+': '+(w/N).toFixed(2));W[ids[a]].push(w/N);W[ids[b]].push(1-w/N)}
out.push('avg: '+ids.map(i=>i+' '+(W[i].reduce((x,y)=>x+y)/W[i].length).toFixed(2)).join(', ')+' | turns '+(T/c).toFixed(1));return out.join('\\n')})()`,ctx));
