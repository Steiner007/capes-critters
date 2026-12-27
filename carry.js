/* Carrying delivery boxes: pick one up, walk it to a shelf, fill rows from it, toss it when empty. */
'use strict';
const BOXC='#c99a5f',BOXT='#e8d3a8';
const doorSpot=n=>[-7.3+(n%2)*.62,.21+Math.floor(n/4)*.43,4.9-(Math.floor(n/2)%2)*.5];
const floorBoxes=()=>S.boxes.filter(b=>b.eta<=0);
function boxMesh(b,w,h,d){
  const m=box(w,h,d,mat(BOXC));m.add(box(w+.01,.06,d+.01,mat(BOXT),0,h/2-.16,0,{ns:1}));
  try{const t=prodTex(b.p),lab=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w,h)*.62,Math.min(w,h)*.62*1.33),new THREE.MeshLambertMaterial({map:t,transparent:true}));lab.position.set(0,-.02,d/2+.006);m.add(lab);
    const lab2=lab.clone();lab2.position.set(0,-.02,-d/2-.006);lab2.rotation.y=Math.PI;m.add(lab2)}catch(e){}
  return m}
/* draws boxes at the door, boxes you put down, and the one in your hands */
function buildBoxes(){
  while(boxG.children.length)boxG.children.pop();let n=0;
  floorBoxes().forEach(b=>{let x,y,z;if(b.x!=null){x=b.x;z=b.z;y=.21}else{[x,y,z]=doorSpot(n++)}b._x=x;b._z=z;
    const m=boxMesh(b,.55,.42,.45);m.position.set(x,y,z);m.rotation.y=b.x!=null?(b.ry||0):0;const it={o:{t:'box',x,z,r:0,b}};m.traverse(q=>q.userData.it=it);boxG.add(m)});
  buildCarry();
}
let carryMesh=null;
function buildCarry(){
  if(carryMesh){cam.remove(carryMesh);carryMesh=null}
  if(!cam.parent)scene.add(cam);
  const c=S&&S.carry;$("#carry").hidden=!c;if(!c)return;
  carryMesh=boxMesh(c,.44,.33,.36);carryMesh.position.set(.28,-.46,-1.05);carryMesh.rotation.set(.2,-.4,0);carryMesh.traverse(q=>{q.castShadow=false});cam.add(carryMesh);
  $('#carry').innerHTML=`<span class="pic" style="background-image:url(${prodTex(c.p).image.toDataURL()})"></span><span class="ct"><b>${esc(PRODUCTS[c.p].name)}</b><small>${c.n} left in the box</small></span><button data-act="putDown">Put down</button><button data-act="toBack">Back room</button>`;
}
function pickUp(b){
  if(S.carry)return toast('Your hands are full. Put this box down first.','bad');
  const i=S.boxes.indexOf(b);if(i<0)return;S.boxes.splice(i,1);S.carry={p:b.p,n:b.n};sfx('play');buildBoxes();updateHUD();save();
  if(!S.tips.carry){S.tips.carry=1;toast('Walk to a shelf and tap it to fill it from this box.')}
}
/* fill the best row on a shelf from the box in your hands */
function fillFromBox(sh){
  const c=S.carry;if(!c)return 0;const cap=rowCap(c.p);
  let i=sh.rows.findIndex(r=>r&&r.p===c.p&&r.n<cap);if(i<0)i=sh.rows.findIndex(r=>!r);
  if(i<0)return toast(sh.rows.some(r=>r&&r.p===c.p)?`Those rows are full of ${PRODUCTS[c.p].name}.`:'No empty row here. Tap the shelf without a box to clear one.','bad'),0;
  const r=sh.rows[i]||(sh.rows[i]={p:c.p,n:0}),k=Math.min(c.n,cap-r.n);r.n+=k;c.n-=k;sfx('play');
  if(c.n<=0){S.carry=null;setTimeout(()=>{toast('Box empty. You tossed it in the recycling.');sfx('good')},200)}
  else toast(`+${k} ${PRODUCTS[c.p].name}. ${c.n} left in the box.`);
  refreshShelves();buildCarry();updateHUD();save();return k;
}
function putDown(){
  const c=S.carry;if(!c)return;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let x=P.x+fx*.75,z=P.z+fz*.75;
  x=Math.max(X0+.4,Math.min(X1()-.4,x));z=Math.max(Z0+.4,Math.min(Z1-.4,z));
  S.boxes.push({p:c.p,n:c.n,eta:0,x:+x.toFixed(2),z:+z.toFixed(2),ry:P.yaw});S.carry=null;sfx('tap');buildBoxes();updateHUD();save();
}
function toBack(){const c=S.carry;if(!c)return;S.stock[c.p]=(S.stock[c.p]||0)+c.n;S.carry=null;toast(`${c.n} ${PRODUCTS[c.p].name} moved to the back room.`,'good');sfx('play');buildBoxes();updateHUD();save()}
Object.assign(ACT,{putDown,toBack});
/* a ring on the floor where you tapped to walk */
let WM=null;
function markWalk(x,z){
  if(!WM){WM=new THREE.Mesh(new THREE.RingGeometry(.16,.24,40),new THREE.MeshBasicMaterial({color:0xffd25e,transparent:true,depthWrite:false}));WM.rotation.x=-Math.PI/2;WM.renderOrder=5;scene.add(WM)}
  WM.position.set(x,.02,z);WM.visible=true;const t0=performance.now();WM.userData.t0=t0;
  const step=()=>{if(WM.userData.t0!==t0)return;const k=(performance.now()-t0)/900;if(k>=1||!P.walk){WM.visible=false;return}WM.scale.setScalar(1+k*.8);WM.material.opacity=.95*(1-k);requestAnimationFrame(step)};step();
}
