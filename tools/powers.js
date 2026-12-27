const fs=require('fs'),vm=require('vm'),path=require('path');
const [dir,Narg]=process.argv.slice(2);const ctx={console,Math};vm.createContext(ctx);
for(const f of ['data.js','engine.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8').replace(/^'use strict';/m,''),ctx);
ctx.N=+(Narg||60);
console.log(vm.runInContext(`(function(){const D={};for(const p in ROSTER){const l=SPECIES_LIST.filter(c=>c.power===p&&c.rar!=='L');const d=[];l.forEach(c=>{const n=c.stage===2?1:2;for(let i=0;i<n;i++)d.push(c.key)});
const sp=['s_punch','s_punch','s_study','s_scout','s_bubble','s_snack','s_zap','s_thorns'];while(d.length<20)d.push(sp.shift());D[p]=d.slice(0,20)}
const ids=Object.keys(D),W={};ids.forEach(i=>W[i]=[0,0]);
for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++)for(let i=0;i<N;i++){const sw=i%2;const bt=simulate(sw?D[ids[b]]:D[ids[a]],sw?D[ids[a]]:D[ids[b]],i*7919+a*31+b,.8,.8);const aw=bt.winner===(sw?1:0);W[ids[a]][0]+=aw;W[ids[b]][0]+=!aw;W[ids[a]][1]++;W[ids[b]][1]++}
return ids.map(i=>[i,W[i][0]/W[i][1]]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]+' '+x[1].toFixed(2)).join('\\n')})()`,ctx));
