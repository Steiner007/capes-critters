/* Store editing helpers: floor grid, smart snapping to walls and other furniture, alignment guides,
   a fit ring under the selected piece, nudge buttons and a top-down view. */
'use strict';
const EG={grid:null,guides:null,ring:null};
function editDecor(on){
  if(on){
    if(EG.grid)scene.remove(EG.grid);const W=X1()-X0,D=Z1-Z0,s=Math.max(W,D);
    EG.grid=new THREE.GridHelper(s,s*2,0xffffff,0xffffff);EG.grid.material.transparent=true;EG.grid.material.opacity=.22;EG.grid.material.depthWrite=false;EG.grid.position.set((X0+X1())/2,.012,(Z0+Z1)/2);scene.add(EG.grid);
    if(!EG.guides){EG.guides=new THREE.Group();scene.add(EG.guides)}
    if(!EG.ring){EG.ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x3ddc84,transparent:true,opacity:.42,depthTest:false,depthWrite:false}));EG.ring.rotation.x=-Math.PI/2;EG.ring.renderOrder=9;scene.add(EG.ring)}
    EG.ring.visible=false;
  }else{if(EG.grid){scene.remove(EG.grid);EG.grid=null}if(EG.guides)EG.guides.clear();if(EG.ring)EG.ring.visible=false}
}
function showRing(o,ok){if(!EG.ring)return;if(!o){EG.ring.visible=false;return}const [w,d]=foot(o);EG.ring.visible=true;EG.ring.position.set(o.x,.03,o.z);EG.ring.scale.set(w+.16,d+.16,1);EG.ring.material.color.set(ok?0x3ddc84:0xff5a4f)}
function showGuides(g){if(!EG.guides)return;EG.guides.clear();const mk=(x,z,w,d,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.75,depthTest:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.025,z);m.renderOrder=8;EG.guides.add(m)};
  for(const x of g.x)mk(x.v,(Z0+Z1)/2,.04,Z1-Z0,x.wall?0x3ddc84:0x5fb4ff);for(const z of g.z)mk((X0+X1())/2,z.v,X1()-X0,.04,z.wall?0x3ddc84:0x5fb4ff)}
/* pick the nearest snap point on each axis: flush to a wall, lined up with or flush beside another piece; else the 0.25 m grid */
function smartSnap(o,x,z){
  const [w,d]=foot(o),G=.25,R=.32,cx=[],cz=[];
  cx.push({v:X0+w/2+.03,wall:1,a:X0},{v:X1()-w/2-.03,wall:1,a:X1()});cz.push({v:Z0+d/2+.06,wall:1,a:Z0},{v:Z1-d/2-.06,wall:1,a:Z1});
  for(const q of S.layout){if(q===o||!FOOT[q.t])continue;const [qw,qd]=foot(q);
    cx.push({v:q.x,a:q.x},{v:q.x-qw/2-w/2-.04,a:q.x-qw/2},{v:q.x+qw/2+w/2+.04,a:q.x+qw/2},{v:q.x-qw/2+w/2,a:q.x-qw/2},{v:q.x+qw/2-w/2,a:q.x+qw/2});
    cz.push({v:q.z,a:q.z},{v:q.z-qd/2-d/2-.04,a:q.z-qd/2},{v:q.z+qd/2+d/2+.04,a:q.z+qd/2},{v:q.z-qd/2+d/2,a:q.z-qd/2},{v:q.z+qd/2-d/2,a:q.z+qd/2})}
  const pick=(v,a)=>{let b=null,bd=R;for(const c of a){const k=Math.abs(c.v-v)-(c.wall?.08:0);if(k<bd){bd=k;b=c}}return b};
  const sx=pick(x,cx),sz=pick(z,cz);
  return {x:sx?+sx.v.toFixed(3):Math.round(x/G)*G,z:sz?+sz.v.toFixed(3):Math.round(z/G)*G,guides:{x:sx?[{v:sx.a,wall:sx.wall}]:[],z:sz?[{v:sz.a,wall:sz.wall}]:[]}};
}
/* shelves and cases pushed against a wall turn to face the room */
function faceRoom(o){
  if(!['shelf','case','counter'].includes(o.t))return;const [w,d]=FOOT[o.t],near=[[o.z-Z0,0],[X1()-o.x,3],[Z1-o.z,2],[o.x-X0,1]].filter(n=>n[0]<d/2+.6).sort((a,b)=>a[0]-b[0])[0];
  if(!near)return;const r0=o.r;o.r=near[1];if(!fits(o))o.r=r0;
}
function nudge(dx,dz){
  if(!EDIT||!EDIT.sel)return;const o=EDIT.sel.o,x0=o.x,z0=o.z;
  // screen directions: up moves away from the camera
  const fx=-Math.sin(EDIT.yaw),fz=-Math.cos(EDIT.yaw),rx=-fz,rz=fx;let mx=dx*rx+dz*fx,mz=dx*rz+dz*fz;
  if(Math.abs(mx)>Math.abs(mz)){mx=Math.sign(mx);mz=0}else{mz=Math.sign(mz);mx=0}
  o.x=+(o.x+mx*.25).toFixed(3);o.z=+(o.z+mz*.25).toFixed(3);
  if(!(fits(o)&&reachable())){o.x=x0;o.z=z0;buildNav();sfx('bad');showRing(o,false);setTimeout(()=>EDIT&&EDIT.sel&&showRing(EDIT.sel.o,true),300);return}
  place(EDIT.sel);showRing(o,true);sfx('tap');
}
Object.assign(ACT,{eN:()=>nudge(0,1),eS:()=>nudge(0,-1),eW:()=>nudge(-1,0),eE:()=>nudge(1,0),eTop:()=>{EDIT.top=!EDIT.top;editBar()},eSnap:()=>{S.noSnap=!S.noSnap;editBar()}});
