/* The 3D shop: room, furniture, products, shoppers. */
'use strict';
let R=null,scene,cam,room,furn,peopleG,boxG,sun;
const P={x:-4.4,z:4.3,yaw:0,pitch:-.12,walk:null,want:null};      // the player. yaw 0 looks toward -z
const EYE=1.62, GRID=.25;
const X0=-8, Z0=-6, Z1=6; const X1=()=>S&&S.up.wing?14:8;
const FOOT={chal:[.5,.5],shelf:[1.9,.6],counter:[2.6,.8],case:[2.0,.6],table:[1.3,1.0],...Object.fromEntries(Object.entries(DECOR).map(([k,d])=>[k,d.f]))};
const FRONT=[[0,1],[1,0],[0,-1],[-1,0]];
const TEX={},MAT={};
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const mat=(c,o)=>{const k=c+JSON.stringify(o||'');return MAT[k]||(MAT[k]=new THREE.MeshLambertMaterial({color:lin(c),...(o||{})}))};
function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const SHEETS={};
function loadSheets(){return Promise.all(['c0','c1','c2','c3','s0'].map(n=>new Promise(r=>{const i=new Image();i.onload=()=>{SHEETS[n]=i;r()};i.onerror=()=>r();i.src='art/'+n+'.webp'})))}
function drawArt(g,k,x,y,s){const c=card(k),i=c.art,im=SHEETS[c.spell?'s0':'c'+Math.floor(i/32)];if(!im)return;const q=i%32;g.drawImage(im,q%8*256,Math.floor(q/8)*256,256,256,x,y,s,s)}
function initWorld(){
  R=new THREE.WebGLRenderer({canvas:$('#world'),antialias:true,powerPreference:'high-performance'});
  R.outputEncoding=THREE.sRGBEncoding;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();scene.background=lin('#22304a');cam=new THREE.PerspectiveCamera(66,1,.05,80);cam.rotation.order='YXZ';
  scene.add(new THREE.HemisphereLight(0xffffff,0xc9b8a6,.7));{const w=new THREE.PointLight(0xffd9a8,.38,16,1.6);w.position.set(-2,3,0);scene.add(w);const w2=new THREE.PointLight(0xffe7c4,.3,16,1.6);w2.position.set(4,3,-2);scene.add(w2)}
  sun=new THREE.DirectionalLight(0xfff2dc,.62);sun.position.set(-3,11,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:15,top:10,bottom:-10,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
  for(const n of ['room','furn','people','box']){const g=new THREE.Group();scene.add(g);if(n==='room')room=g;if(n==='furn')furn=g;if(n==='people')peopleG=g;if(n==='box')boxG=g}
  addEventListener('resize',resize);resize();
}
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;applyZoom()}
/* zoom 0 = close first-person view, 1 = widest. Portrait phones get a wider lens and the camera eases back behind you. */
const zoomV=()=>S&&S.zoom!=null?S.zoom:.6;
function camLens(){const z=zoomV(),port=innerWidth<innerHeight;return port?{fov:74+26*z,back:1.25*z,up:.3*z}:{fov:62+18*z,back:1.1*z,up:.2*z}}
function applyZoom(){if(!cam)return;cam.fov=camLens().fov;cam.updateProjectionMatrix()}
function camPlace(){const L=camLens(),sx=Math.sin(P.yaw),cz=Math.cos(P.yaw),rs=rects(.3),inside=(x,z)=>rs.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]);let bk=L.back;while(bk>0&&inside(P.x+sx*bk,P.z+cz*bk))bk=Math.max(0,bk-.2);let x=P.x+sx*bk,z=P.z+cz*bk;
  x=Math.max(X0+.25,Math.min(X1()-.25,x));z=Math.max(Z0+.25,Math.min(Z1-.25,z));cam.position.set(x,EYE+L.up,z);cam.rotation.set(P.pitch-.06*zoomV(),P.yaw,0)}
const box=(w,h,d,m,x,y,z,o)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x||0,y||0,z||0);b.castShadow=!(o&&o.ns);b.receiveShadow=true;return b};
const cyl=(a,b,h,m,x,y,z,n)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n||18),m);c.position.set(x||0,y||0,z||0);c.castShadow=c.receiveShadow=true;return c};
/* look = theme plus the player's own colours */
const look=()=>Object.assign({},THEMES[S.theme],S.style||{});
function wallTex(L){return canvasTex(256,256,(g,w,h)=>{g.fillStyle=L.wall;g.fillRect(0,0,w,h);const dk='rgba(0,0,0,.13)',lt='rgba(255,255,255,.16)';
  if(L.pat==='stripe'){g.fillStyle=lt;for(let i=0;i<4;i++)g.fillRect(i*64,0,32,h)}
  if(L.pat==='dots'){g.fillStyle=lt;for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(i*32+(j%2)*16+8,j*32+16,3+j*1.1,0,7);g.fill()}}
  if(L.pat==='panel'){for(let i=0;i<4;i++){g.fillStyle=dk;g.fillRect(i*64,0,3,h);g.fillStyle=lt;g.fillRect(i*64+3,0,3,h)}}
  if(L.pat==='brick'){g.fillStyle=dk;for(let j=0;j<8;j++){g.fillRect(0,j*32,w,3);for(let i=0;i<4;i++)g.fillRect(i*64+(j%2)*32,j*32,3,32)}}})}
function floorTex(L){return canvasTex(512,512,(g,w,h)=>{g.fillStyle=L.floor;g.fillRect(0,0,w,h);
  if(L.fl==='tile'){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,0,256,256);g.fillRect(256,256,256,256);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=4;g.strokeRect(0,0,256,256);g.strokeRect(256,256,256,256);g.strokeRect(256,0,256,256);g.strokeRect(0,256,256,256)}
  else for(let i=0;i<8;i++){const r=mulberry(i*77+3);let y=r()*200-200;while(y<h){const l=190+r()*160;g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.11})`;g.fillRect(i*64,y,64,l);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(i*64,y,64,2);y+=l}g.fillStyle='rgba(0,0,0,.2)';g.fillRect(i*64,0,2,h)}})}
function buildRoom(){
  while(room.children.length){const c=room.children.pop();c.traverse(n=>{n.geometry&&n.geometry.dispose()})}
  const L=look(),x1=X1(),W=x1-X0,cx=(x1+X0)/2,H=3.3;
  const wt=wallTex(L);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;const ft=floorTex(L);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(W/2,6);
  const wall=(w,x,y,z,ry,h)=>{const t=wt.clone();t.needsUpdate=true;t.repeat.set(w/1.6,(h||H)/1.6);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h||H),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y??H/2,z);m.rotation.y=ry;m.receiveShadow=true;room.add(m)};
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,12),new THREE.MeshLambertMaterial({map:ft}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,0);fl.receiveShadow=true;fl.userData.floor=1;room.add(fl);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,12),new THREE.MeshBasicMaterial({color:lin('#f3efe8')}));ce.rotation.x=Math.PI/2;ce.position.set(cx,H,0);ce.userData.ceil=1;room.add(ce);
  wall(W,cx,null,Z0,0);wall(12,X0,null,0,Math.PI/2);wall(12,x1,null,0,-Math.PI/2);
  /* front wall with a door and big windows */
  const tr=mat(L.trim);wall(W,cx,H-.35,Z1,Math.PI,.7);wall(W,cx,.3,Z1,Math.PI,.6);wall(1.1,X0+.55,null,Z1,Math.PI);wall(1,-2.9,null,Z1,Math.PI);wall(.8,x1-.4,null,Z1,Math.PI);
  const sky=canvasTex(16,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#7fc4f2');q.addColorStop(.62,'#d8eefa');q.addColorStop(.63,'#8b9099');q.addColorStop(1,'#6f747d');g.fillStyle=q;g.fillRect(0,0,w,h)});
  const out=new THREE.Mesh(new THREE.PlaneGeometry(W+20,9),new THREE.MeshBasicMaterial({map:sky}));out.position.set(cx,1.6,Z1+7);out.rotation.y=Math.PI;room.add(out);
  for(let i=0;i<5;i++)room.add(box(3.4,3+i%3,1,mat(['#c76b4a','#d9a65b','#6d8fae','#9a6d8f','#7fa06f'][i]),X0+i*4.4,1.4,Z1+6.4,{ns:1}));
  const glass=new THREE.MeshLambertMaterial({color:0xcfeaff,transparent:true,opacity:.16});
  for(let x=-2.4;x<x1-.9;x+=2.4){room.add(box(.09,2,.12,tr,x,1.6,Z1-.02,{ns:1}))}
  const gw=x1-.8+2.4;const g1=new THREE.Mesh(new THREE.PlaneGeometry(gw,2),glass);g1.position.set((x1-.8-2.4)/2,1.6,Z1-.01);g1.rotation.y=Math.PI;room.add(g1);
  room.add(box(gw,.1,.2,tr,(x1-.8-2.4)/2,.62,Z1-.03,{ns:1}));
  /* door */
  for(const x of [-6.9,-3.4])room.add(box(.12,2.6,.16,tr,x,1.3,Z1-.03,{ns:1}));room.add(box(3.6,.12,.16,tr,-5.15,2.62,Z1-.03,{ns:1}));
  const mt=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.2),mat('#41485a'));mt.rotation.x=-Math.PI/2;mt.position.set(-5.15,.012,Z1-.8);mt.receiveShadow=true;room.add(mt);
  for(const [w,x,z,r] of [[W,cx,Z0+.03,0],[12,X0+.03,0,1],[12,x1-.03,0,1]]){const b=box(w,.14,.05,tr,x,.07,z,{ns:1});b.rotation.y=r*Math.PI/2;room.add(b);const t=box(w,.09,.06,tr,x,H-.05,z,{ns:1});t.rotation.y=r*Math.PI/2;room.add(t)}
  /* ceiling lights */
  for(let x=-5.5;x<x1;x+=4)for(const z of [-3,2]){const l=new THREE.Mesh(new THREE.BoxGeometry(1.7,.06,.34),new THREE.MeshBasicMaterial({color:0xffffff}));l.position.set(x,H-.05,z);l.userData.ceil=1;room.add(l)}
  /* sign and posters */
  const st=canvasTex(1024,192,(g,w,h)=>{g.fillStyle=L.trim;g.fillRect(0,0,w,h);g.strokeStyle='#ffe08a';g.lineWidth=10;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#fff';let f=104;do{g.font=`800 ${f}px Outfit, sans-serif`;f-=4}while(g.measureText(S.name).width>w-90);g.textAlign='center';g.textBaseline='middle';g.fillText(S.name,w/2,h/2+6)});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.3,.8),new THREE.MeshBasicMaterial({map:st}));sg.position.set(-1,2.78,Z0+.05);room.add(sg);
  const poster=(k,x,y,z,ry)=>{const c=card(k),t=canvasTex(320,448,(g,w,h)=>{const [a,b]=colors(c);g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<18;i+=2){g.beginPath();g.moveTo(w/2,h*.52);g.arc(w/2,h*.52,500,i*Math.PI/9,(i+1)*Math.PI/9);g.fill()}drawArt(g,k,-6,54,332);g.fillStyle=b;g.fillRect(0,h-74,w,74);g.fillStyle='#fff';g.font='800 40px Outfit, sans-serif';g.textAlign='center';g.fillText(c.name,w/2,h-24,w-20);g.strokeStyle='#fff';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12)});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.6),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry;room.add(m)};
  const lead=curDeck().cards.filter(k=>!card(k).spell).sort((a,b)=>'CREL'.indexOf(card(b).rar)-'CREL'.indexOf(card(a).rar));const fav=[...new Set(lead)];
  const pk=[...S.wall||[],...[fav[0]||'drakonix',fav[1]||'squoob','voltdrakonix','umbrawing'].filter(k=>!(S.wall||[]).includes(k))];
  poster(pk[0],X0+.04,1.75,-2.6,Math.PI/2);poster(pk[1],X0+.04,1.75,-.9,Math.PI/2);poster(pk[2],x1-.04,1.75,-2.4,-Math.PI/2);poster(pk[3],x1-.04,1.75,-.6,-Math.PI/2);
}
/* ---------- products ---------- */
function prodTex(p){return TEX[p]||(TEX[p]=canvasTex(192,256,(g,w,h)=>{const d=PRODUCTS[p],k=d.cover||(d.set&&PACKSETS[d.set].cover);
  const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,d.c);q.addColorStop(.5,'#ffffff');q.addColorStop(.62,d.c);q.addColorStop(1,'#1a2036');g.fillStyle=d.kind==='pack'?q:d.c;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.2)';for(let i=0;i<16;i+=2){g.beginPath();g.moveTo(w/2,h*.55);g.arc(w/2,h*.55,300,i*Math.PI/8,(i+1)*Math.PI/8);g.fill()}
  if(k)drawArt(g,k,6,56,180);else{g.fillStyle='rgba(255,255,255,.9)';g.beginPath();if(d.kind==='snack')g.arc(w/2,h*.56,52,0,7);else g.roundRect?g.roundRect(48,86,96,120,14):g.rect(48,86,96,120);g.fill();g.fillStyle=d.c;g.font='800 60px Outfit, sans-serif';g.textAlign='center';g.fillText(d.name[0],w/2,h*.56+22)}
  g.fillStyle='rgba(16,20,40,.82)';g.fillRect(0,0,w,52);g.fillStyle='#fff';g.textAlign='center';let f=32;const t=d.name.replace(' Booster','').replace('Critter ','');do{g.font=`800 ${f}px Outfit, sans-serif`;f-=2}while(g.measureText(t).width>w-14);g.fillText(t,w/2,37)}))}
function prodMats(p){const k='pm'+p;if(MAT[k])return MAT[k];const f=new THREE.MeshLambertMaterial({map:prodTex(p)}),s=mat(PRODUCTS[p].c);return MAT[k]=[s,s,s,s,f,s]}
const SHELF_Y=[.16,.62,1.08,1.54];
let _ao=null;const AOMAT=()=>_ao||(_ao=new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,8,w/2,h/2,w/2);r.addColorStop(0,'rgba(20,14,8,.55)');r.addColorStop(.6,'rgba(20,14,8,.25)');r.addColorStop(1,'rgba(20,14,8,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}),transparent:true,depthWrite:false}));
function shelfStock(sh){
  const g=sh.g;while(g.children.length){const c=g.children.pop();c.dispose&&c.dispose()}
  sh.o.rows.forEach((r,i)=>{if(!r||!r.n)return;const [w,h,d]=PRODUCTS[r.p].size,tn=thin(r.p),cols=Math.floor(1.64/(w+.02)),st=tn||PRODUCTS[r.p].kind==='toy'||h>.22?1:2,dz=tn?d+.06:d+.015;
    const m=new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d),prodMats(r.p),r.n),M=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);if(tn)q.setFromEuler(new THREE.Euler(-.16,0,0));
    const F=Math.min(cols,r.n),slot=1.62/cols;   // facings: items line up in even, centered columns, front to back
    for(let n=0;n<r.n;n++){const c=n%F,L=Math.floor(n/F),s=L%st,z=Math.floor(L/st);v.set((c-(F-1)/2)*slot,SHELF_Y[i]+h/2+s*(h+.004)+.024,.215-d/2-z*dz);M.compose(v,q,one);m.setMatrixAt(n,M)}
    m.castShadow=false;m.receiveShadow=true;g.add(m);
    const t=canvasTex(128,48,(x,W,H)=>{x.fillStyle='#fff8d8';x.fillRect(0,0,W,H);x.fillStyle='#17223a';x.font='800 34px Outfit, sans-serif';x.textAlign='center';x.fillText(money(priceOf(r.p)),W/2,36,W-8)});
    const tag=new THREE.Mesh(new THREE.PlaneGeometry(.26,.095),new THREE.MeshBasicMaterial({map:t}));tag.position.set(0,SHELF_Y[i]-.03,.297);g.add(tag)});
}
/* ---------- furniture ---------- */
const ITEMS=[];                    // {o, mesh, g}
function buildFurniture(){
  while(furn.children.length)furn.remove(furn.children[0]);ITEMS.length=0;const L=look(),wd=mat(L.wood),tr=mat(L.trim),dk=mat('#2b3140'),wh=mat('#f5f2ea');
  for(const o of S.layout){
    const G=new THREE.Group(),it={o,mesh:G};
    if(o.t==='shelf'){G.add(box(1.8,2,.05,wd,0,1,-.27));for(const x of [-.9,.9])G.add(box(.06,2,.58,wd,x,1,0));for(const y of [...SHELF_Y,2])G.add(box(1.76,.045,.56,y===2?tr:wd,0,y-.01,0));for(const y of SHELF_Y)G.add(box(1.76,.055,.014,mat('#f4efe2'),0,y-.022,.285,{ns:1}));G.add(box(1.7,1.9,.01,mat(L.wall),0,1.02,-.24,{ns:1}));G.add(box(1.86,.2,.05,tr,0,2.06,.26,{ns:1}));it.g=new THREE.Group();G.add(it.g);shelfStock(it)}
    if(o.t==='counter'){G.add(box(2.5,.95,.7,wd,0,.475,0));G.add(box(2.6,.06,.8,tr,0,.98,0));G.add(box(.42,.22,.36,dk,.55,1.12,-.05));const s=box(.4,.28,.03,dk,.55,1.38,-.12);s.rotation.x=-.2;G.add(s);G.add(box(.34,.2,.01,new THREE.MeshBasicMaterial({color:0x8fe3c0}),.55,1.385,-.14,{ns:1}));G.add(box(.5,.02,.32,mat('#3e7bfa'),-.45,1.02,.05));G.add(box(1.6,.5,.02,wh,0,.55,.36,{ns:1}))}
    if(o.t==='case'){G.add(box(1.9,.55,.55,wd,0,.275,0));G.add(box(1.94,.05,.59,tr,0,.57,0));const gl=new THREE.MeshLambertMaterial({color:0xd8f1ff,transparent:true,opacity:.2,depthWrite:false});G.add(box(1.88,.62,.53,gl,0,.91,0,{ns:1}));G.add(box(1.94,.05,.59,tr,0,1.24,0));it.g=new THREE.Group();G.add(it.g);caseStock(it)}
    if(o.t==='table'){G.add(box(1.2,.06,.85,wd,0,.74,0));for(const x of [-.5,.5])for(const z of [-.34,.34])G.add(box(.06,.72,.06,dk,x,.36,z));const mt=new THREE.Mesh(new THREE.PlaneGeometry(1,.62),mat('#2457b8'));mt.rotation.x=-Math.PI/2;mt.position.y=.775;G.add(mt);for(let i=0;i<5;i++)G.add(box(.1,.006,.14,mat(['#e8572e','#4aa83a','#f2c14e','#b04fd0','#2f8ae0'][i]),-.36+i*.18,.782,i%2?.15:-.15,{ns:1}));
      for(const s of [-1,1]){const c=new THREE.Group();c.add(box(.44,.05,.44,tr,0,.46,0));c.add(box(.44,.46,.05,tr,0,.72,-.21));for(const x of [-.18,.18])for(const z of [-.18,.18])c.add(box(.04,.45,.04,dk,x,.22,z));c.position.set(s*.98,0,0);c.rotation.y=s<0?Math.PI/2:-Math.PI/2;G.add(c)}}
    if(o.t==='plant'){G.add(cyl(.2,.15,.36,mat('#c76b4a'),0,.18,0));for(let i=0;i<9;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),mat(i%2?'#4aa83a':'#37872c'));l.scale.set(.6,1.6,.35);l.position.set(Math.sin(i*2.4)*.16,.62+i*.06,Math.cos(i*2.4)*.16);l.rotation.set(Math.cos(i*2.4)*.6,i,Math.sin(i*2.4)*-.6);l.castShadow=true;G.add(l)}}
    if(o.t==='lamp'){G.add(cyl(.16,.18,.04,dk,0,.02,0));G.add(cyl(.02,.02,1.5,dk,0,.76,0));G.add(new THREE.Mesh(new THREE.CylinderGeometry(.14,.24,.3,18,1,true),new THREE.MeshBasicMaterial({color:0xffe6a8,side:2})).translateY(1.6))}
    if(o.t==='beanbag'){const b=new THREE.Mesh(new THREE.SphereGeometry(.42,18,12),mat('#d8418f'));b.scale.set(1,.68,1);b.position.y=.27;b.castShadow=true;G.add(b)}
    if(o.t==='bench'){G.add(box(1.5,.08,.44,wd,0,.45,0));for(const x of [-.6,.6])G.add(box(.08,.42,.4,dk,x,.21,0))}
    if(o.t==='rug'){const m=new THREE.Mesh(new THREE.CircleGeometry(1.2,40),mat('#e2412f'));m.rotation.x=-Math.PI/2;m.position.y=.008;m.receiveShadow=true;const n=new THREE.Mesh(new THREE.CircleGeometry(.75,40),mat('#ffe08a'));n.rotation.x=-Math.PI/2;n.position.y=.012;n.receiveShadow=true;G.add(m,n)}
    if(o.t==='gumball'){G.add(cyl(.09,.16,.7,mat('#e2412f'),0,.35,0));const s=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),new THREE.MeshLambertMaterial({color:0xdff3ff,transparent:true,opacity:.45}));s.position.y=.88;G.add(s);for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),mat(['#e2412f','#f2c14e','#2f8ae0','#4aa83a'][i%4]));b.position.set(Math.sin(i*2.4)*.1,.78+(i%5)*.04,Math.cos(i*2.4)*.1);G.add(b)}G.add(cyl(.1,.12,.08,mat('#e2412f'),0,1.09,0))}
    if(o.t==='arcade'){G.add(box(.66,1.75,.6,mat('#6d28b0'),0,.875,-.03));G.add(box(.68,.24,.5,new THREE.MeshBasicMaterial({color:0xffd25e}),0,1.68,.09,{ns:1}));const s=new THREE.Mesh(new THREE.PlaneGeometry(.52,.42),new THREE.MeshBasicMaterial({map:canvasTex(128,104,(g,w,h)=>{g.fillStyle='#0f1a3a';g.fillRect(0,0,w,h);drawArt(g,'zipkit',18,6,92)})}));s.position.set(0,1.3,.275);G.add(s);G.add(box(.62,.08,.22,dk,0,.98,.34))}
    if(o.t==='statue'){const t=canvasTex(256,320,(g)=>{drawArt(g,o.k||'thunderbat',0,40,256)});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.56),new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.4,side:2}));m.position.y=.86;m.castShadow=true;G.add(m);G.add(box(.7,.06,.3,dk,0,.03,0))}
    {const [fw,fd]=FOOT[o.t]||[1,1];if(!(DECOR[o.t]&&DECOR[o.t].walk)){const sh=new THREE.Mesh(new THREE.PlaneGeometry(fw*1.25+.25,fd*1.25+.25),AOMAT());sh.rotation.x=-Math.PI/2;sh.position.y=.007;sh.renderOrder=1;G.add(sh)}}
    G.position.set(o.x,0,o.z);G.rotation.y=o.r*Math.PI/2;G.traverse(n=>n.userData.it=it);furn.add(G);ITEMS.push(it);
  }
  buildNav();
}
function caseStock(it){const g=it.g;while(g.children.length)g.children.pop();const n=caseMax();S.cse.forEach((c,i)=>{if(i>=n)return;const cc=card(c.k),t=TEX['card'+c.k]||(TEX['card'+c.k]=canvasTex(160,224,(x,w,h)=>{const [a,b]=colors(cc);x.fillStyle=variantOf(c.k)===2?'#e8b52e':a;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(10,32,w-20,110);drawArt(x,c.k,22,28,116);x.fillStyle='#fffdf6';x.fillRect(10,150,w-20,62);x.fillStyle='#fff';x.font='800 20px Outfit, sans-serif';x.fillText(cc.name,10,24,w-20)}));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.28),new THREE.MeshLambertMaterial({map:t}));m.position.set(-.76+(i%6)*.305,i<6?1.07:.78,i<6?-.05:.12);m.rotation.x=-.25;g.add(m)})}
function refreshShelves(){for(const it of ITEMS){if(it.o.t==='shelf')shelfStock(it);if(it.o.t==='case')caseStock(it)}}
/* buildBoxes lives in carry.js */
/* ---------- walking ---------- */
let NAV=null;
const foot=o=>{const [w,d]=FOOT[o.t];return o.r%2?[d,w]:[w,d]};
function rects(pad,skip){return S.layout.filter(o=>o!==skip&&!(DECOR[o.t]&&DECOR[o.t].walk)).map(o=>{let [w,d]=foot(o);if(o.t==='table'){if(o.r%2)d=2.4;else w=2.4}return [o.x-w/2-pad,o.x+w/2+pad,o.z-d/2-pad,o.z+d/2+pad]})}
function buildNav(){const nx=Math.round((X1()-X0)/GRID),nz=Math.round(12/GRID),g=new Uint8Array(nx*nz),rs=rects(.2);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(i+.5)*GRID,z=Z0+(j+.5)*GRID;if(x<X0+.3||x>X1()-.3||z<Z0+.3||z>Z1-.3&&!(x>-6.7&&x<-3.6)||rs.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]))g[j*nx+i]=1}
  NAV={nx,nz,g}}
function cell(x,z){const n=NAV;let i=Math.max(0,Math.min(n.nx-1,Math.floor((x-X0)/GRID))),j=Math.max(0,Math.min(n.nz-1,Math.floor((z-Z0)/GRID)));if(!n.g[j*n.nx+i])return j*n.nx+i;
  for(let r=1;r<9;r++){let b=-1,bd=1e9;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;const u=i+a,v=j+c;if(u<0||v<0||u>=n.nx||v>=n.nz||n.g[v*n.nx+u])continue;const d=a*a+c*c;if(d<bd){bd=d;b=v*n.nx+u}}if(b>=0)return b}return -1}
function findPath(x,z,tx,tz){const n=NAV,s=cell(x,z),e=cell(tx,tz);if(s<0||e<0)return null;const N=n.nx*n.nz,D=new Float32Array(N).fill(1e9),F=new Int32Array(N).fill(-1),ex=e%n.nx,ez=Math.floor(e/n.nx),B=[];const H=c=>Math.hypot(c%n.nx-ex,Math.floor(c/n.nx)-ez);
  const push=(c,f)=>{const b=Math.floor(f);(B[b]=B[b]||[]).push(c)};D[s]=0;push(s,H(s));const done=new Uint8Array(N);
  for(let b=0;b<B.length;b++){const Q=B[b];if(!Q)continue;while(Q.length){const c=Q.pop();if(done[c])continue;done[c]=1;if(c===e){const o=[];let q=e;while(q!==s){o.push([X0+(q%n.nx+.5)*GRID,Z0+(Math.floor(q/n.nx)+.5)*GRID]);q=F[q]}o.reverse();return smooth(x,z,o)}
    const i=c%n.nx,j=Math.floor(c/n.nx);for(let a=-1;a<=1;a++)for(let q=-1;q<=1;q++){if(!a&&!q)continue;const u=i+a,v=j+q;if(u<0||v<0||u>=n.nx||v>=n.nz)continue;const k=v*n.nx+u;if(n.g[k]||(a&&q&&(n.g[j*n.nx+u]||n.g[v*n.nx+i])))continue;const d=D[c]+(a&&q?1.414:1);if(d<D[k]){D[k]=d;F[k]=c;push(k,Math.max(b,d+H(k)))}}}}
  return null}
function clearLine(x,z,a,b){const d=Math.hypot(a-x,b-z),n=Math.ceil(d/.12);for(let i=1;i<n;i++){const u=x+(a-x)*i/n,v=z+(b-z)*i/n,c=Math.floor((v-Z0)/GRID)*NAV.nx+Math.floor((u-X0)/GRID);if(NAV.g[c])return false}return true}
function smooth(x,z,p){const o=[];let i=0;while(i<p.length){let j=Math.min(p.length-1,i+24);while(j>i&&!clearLine(x,z,p[j][0],p[j][1]))j--;o.push(p[j]);[x,z]=p[j];i=j+1}return o}
const frontOf=(o,d,side)=>{const f=FRONT[o.r],s=side||0;return [o.x+f[0]*d+f[1]*s,o.z+f[1]*d-f[0]*s]};
const staffSpot=o=>frontOf(o,-1);
/* ---------- shoppers ---------- */
const MODELS=['m_Casual2','w_Casual','m_Punk','w_Punk','m_Casual','w_Formal','m_Farmer','w_Suit','m_Suit','w_Witch'],LOADED=[];
const NM={m:['Marcus','Theo','Andre','Luis','Kenji','Sam','Omar','Pete','Ravi','Cole'],w:['Ana','Grace','Mei','Tasha','Ruby','Nora','Zoe','Fatima','Holly','Jess']};
function loadPeople(){if(!THREE.GLTFLoader)return;const L=new THREE.GLTFLoader();(async()=>{for(const m of MODELS){try{const j=await(await fetch('ppl/'+m+'.json')).json(),t=atob(j[0].glb),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);await new Promise(r=>L.parse(u.buffer,'',g=>{g.name=m;LOADED.push(g);r()},()=>r()))}catch(e){}}})()}
const Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),AX=new THREE.Vector3(1,0,0),AZ=new THREE.Vector3(0,0,1);
function makeBody(){
  const pick=a=>a[Math.random()*a.length|0];const G=new THREE.Group();let sex='m';
  if(!LOADED.length){G.add(cyl(.2,.26,1.1,mat(pick(['#e8572e','#3e7bfa','#4aa83a'])),0,.75,0));const h=new THREE.Mesh(new THREE.SphereGeometry(.18,14,10),mat('#e0ac83'));h.position.y=1.52;G.add(h);return{G,b:null,sex}}
  const g=pick(LOADED);sex=g.name[0];const m=THREE.SkeletonUtils.clone(g.scene),skin=pick(['#f2c9a5','#e0ac83','#c58a5f','#9a6440','#6b4430']),hair=pick(['#2b1d16','#5a3a22','#8a5a2c','#c99a4a','#7a2f1c','#3a3a44']),cache={};
  const tint=x=>{if(cache[x.uuid])return cache[x.uuid];const n=new THREE.MeshLambertMaterial({color:x.color.clone(),skinning:true});if(/^Skin/.test(x.name))n.color=lin(skin).multiplyScalar(/Dark/.test(x.name)?.8:1);else if(/Hair|Eyebrow/.test(x.name))n.color=lin(hair);else if(!/Eye|White|Black|Grey/i.test(x.name)){const h={};n.color.getHSL(h);n.color.setHSL((h.h+Math.random())%1,Math.min(1,h.s*1.05),h.l)}return cache[x.uuid]=n};
  m.updateMatrixWorld(true);const b={};m.traverse(n=>{if(n.isBone){const k=n.name.replace(/[^A-Za-z]/g,'');const pq=new THREE.Quaternion();n.parent.getWorldQuaternion(pq);b[k]={n,r:n.quaternion.clone(),p:pq,i:pq.clone().invert()}}if(n.isMesh){n.material=Array.isArray(n.material)?n.material.map(tint):tint(n.material);n.castShadow=true;n.frustumCulled=false}});
  G.add(m);return{G,b,sex}}
function bone(b,k,q){const j=b[k];if(!j)return;j.n.quaternion.copy(j.i).multiply(q).multiply(j.p).multiply(j.r)}
function pose(p,dt){const b=p.b;if(!b)return;p.ph=(p.ph||0)+dt*(p.mv?8.2:1.6);const s=Math.sin(p.ph),w=p.mv?1:0;p.w=(p.w||0)+(w-(p.w||0))*Math.min(1,dt*8);const k=p.w,sit=p.sit?1:0;
  const rx=(n,a)=>bone(b,n,Q.setFromAxisAngle(AX,a));
  rx('UpperLegL',sit?-1.5:s*.55*k);rx('UpperLegR',sit?-1.5:-s*.55*k);rx('LowerLegL',sit?1.5:Math.max(0,-Math.cos(p.ph))*.8*k);rx('LowerLegR',sit?1.5:Math.max(0,Math.cos(p.ph))*.8*k);
  const reach=p.reach?Math.sin(p.ph*1.6)*.12-1.15:0,arm=(n,sg,a)=>{Q.setFromAxisAngle(AZ,-sg*1.32);Q2.setFromAxisAngle(AX,a);bone(b,n,Q2.multiply(Q).clone())};
  arm('UpperArmL',1,sit?-.85:-s*.5*k);arm('UpperArmR',-1,sit?-.85:p.reach?reach:s*.5*k);
  const fa=(n,a)=>{Q.setFromAxisAngle(AX,a);const j=b[n];if(!j)return;const sg=n.endsWith('L')?1:-1;Q2.setFromAxisAngle(AZ,-sg*1.32);Q.premultiply(Q2.clone().invert()).multiply(Q2);bone(b,n,Q)};
  fa('LowerArmL',sit?-.7:-.25*k-.12);fa('LowerArmR',sit?-.7:-.25*k-.12);
  if(b.Torso)rx('Torso',sit?.08:Math.sin(p.ph*.5)*.015);
  p.G.children[0].position.y=sit?-.42:Math.abs(Math.cos(p.ph))*.025*k;
}
const PEOPLE=[];let spawnT=2;
const inLine=()=>PEOPLE.filter(p=>p.st==='line');
function spawn(){
  let r=Math.random(),T=TIERS[1];for(const t of TIERS){if(r<t.w){T=t;break}r-=t.w}
  const B=makeBody(),u=(a)=>a[0]+Math.random()*(a[1]-a[0]),kid=T.kid;
  const p={...B,name:NM[B.sex][Math.random()*10|0],T,wtp:u(T.wtp),budget:u(T.budget)*(1+S.level*.04),cart:[],pat:CFG.patience*(T.pat||1)*(.8+Math.random()*.6),wait:0,st:'enter',x:-5.15+(Math.random()-.5),z:Z1+1.6,yaw:Math.PI,path:[[-5.15,Z1-.6]],goals:[],sc:kid?.72+Math.random()*.08:.94+Math.random()*.1};
  const n=1+(Math.random()*2|0)+(T.extra||0),sh=shelves().filter(s=>s.rows.some(r=>r&&r.n)),like=sh.filter(s=>s.rows.some(r=>r&&r.n&&T.likes.includes(PRODUCTS[r.p].kind)));
  const src=(like.length?like:sh).slice().sort(()=>Math.random()-.5);for(let i=0;i<n&&i<src.length;i++)p.goals.push({t:'shelf',o:src[i]});
  if(S.cse.length&&Math.random()<.42)p.goals.push({t:'case',o:S.layout.find(o=>o.t==='case')});
  if(Math.random()<.24)p.goals.push({t:'table'});
  p.G.scale.setScalar(p.sc);p.G.position.set(p.x,0,p.z);peopleG.add(p.G);PEOPLE.push(p);S.today.cust++;if(!PEOPLE.some(q=>q.chal)&&S.day+S.wins>1&&Math.random()<.13&&!kid)makeChal(p);if(!p.goals.length){p.say='Nothing on the shelves?';p.sayT=3;lose(p,'Empty shelves')}
}
function lose(p,why){S.today.why[why]=(S.today.why[why]||0)+1}
const speak=(p,t)=>{p.say=t;p.sayT=3};
function moveTo(p,x,z){p.path=findPath(p.x,p.z,x,z)||[[x,z]]}
function nextGoal(p){
  const g=p.goals.shift();p.goal=g;
  if(!g){if(p.cart.length){p.st='line';p.wait=0;return}p.st='leave';moveTo(p,-5.15,Z1-.5);p.path.push([-5.15,Z1+2]);return}
  if(g.t==='chal'){g.x=-2.2;g.z=3.4;p.st='goChal';moveTo(p,g.x,g.z);return}
  if(g.t==='table'){const ts=S.layout.filter(o=>o.t==='table');for(const o of ts)for(const s of [-1,1])if(!PEOPLE.some(q=>q.seat&&q.seat.o===o&&q.seat.s===s)){p.seat={o,s};const f=o.r%2?[0,-s]:[s,0];g.x=o.x+f[0]*.98;g.z=o.z+f[1]*.98;p.st='goTable';moveTo(p,g.x+f[0]*.2+(o.r%2?.7:0),g.z+f[1]*.2+(o.r%2?0:.7));p.path.push([g.x,g.z]);return}return nextGoal(p)}
  const [x,z]=frontOf(g.o,.85,(Math.random()-.5)*1.1);p.st='go';moveTo(p,x,z);
}
function decide(p){
  const g=p.goal;
  if(g.t==='case'){const L=S.cse.filter(c=>!c.held).map(c=>({c,v:cardMarket(c.k)*p.wtp*(.95+Math.random()*.3)})).filter(q=>q.c.price<=p.budget-spent(p));if(!L.length)return speak(p,'Cool cards!');const q=L[Math.random()*L.length|0];
    if(q.c.price<=q.v){q.c.held=true;p.cart.push({k:q.c.k,c:q.c,price:q.c.price,n:1});speak(p,`${card(q.c.k).name}! Yes!`)}else{speak(p,`I'd pay about ${money(Math.max(.25,q.v))}.`);lose(p,'Card too expensive')}return}
  const rows=g.o.rows.filter(r=>r&&r.n>0);if(!rows.length){speak(p,'All sold out.');lose(p,'Empty shelves');return}
  const L=rows.filter(r=>p.T.likes.includes(PRODUCTS[r.p].kind)),r=(L.length?L:rows)[Math.random()*(L.length||rows.length)|0],pr=priceOf(r.p),lim=mktOf(r.p)*p.wtp;
  if(pr>p.budget-spent(p)){speak(p,"Can't afford that today.");lose(p,'Over budget');return}
  if(pr>lim){speak(p,`I'd pay about ${money(lim)}.`);lose(p,PRODUCTS[r.p].name+' too expensive');rep(-.3);return}
  let n=1;while(n<(PRODUCTS[r.p].mkt<12?4:2)&&n<r.n&&pr*(n+1)<=(p.budget-spent(p))*.7&&Math.random()<.5)n++;
  r.n-=n;p.cart.push({p:r.p,price:pr,n});if(!r.n)g.o.rows[g.o.rows.indexOf(r)]={p:r.p,n:0};const it=ITEMS.find(i=>i.o===g.o);it&&shelfStock(it);
  if(pr<mktOf(r.p)*.95){speak(p,'What a deal!');rep(.4)}else speak(p,Math.random()<.5?`I'll take ${n>1?n:'one'}.`:'Nice!');
}
const spent=p=>p.cart.reduce((t,c)=>t+c.price*c.n,0);
function returnCart(p){for(const c of p.cart){if(c.p)S.stock[c.p]=(S.stock[c.p]||0)+c.n;else c.c.held=false}p.cart=[]}
function pay(p){const tot=+spent(p).toFixed(2);cash(tot);S.today.rev=+(S.today.rev+tot).toFixed(2);S.earned+=tot;let n=0;for(const c of p.cart){n+=c.n;if(c.c){S.cse=S.cse.filter(x=>x!==c.c);S.cards[c.k]--;if(!S.cards[c.k])delete S.cards[c.k];goal('single',1);const it=ITEMS.find(i=>i.o.t==='case');it&&caseStock(it)}}
  S.today.sold+=n;S.sold+=n;S.today.served=(S.today.served||0)+1;goal('sold',n);goal('rev',tot);goal('cust',1);addXP(4+n+Math.floor(tot/9));rep(p.wait<20?.5:.2);sfx('cash');p.cart=[];p.st='leave';speak(p,'Thanks!');moveTo(p,-5.15,Z1-.5);p.path.push([-5.15,Z1+2]);return tot}
let autoT=0;
function tickPeople(dt,closing){
  const ct=S.layout.find(o=>o.t==='counter');
  for(let i=PEOPLE.length-1;i>=0;i--){const p=PEOPLE[i];p.mv=false;p.reach=false;
    if(p.st==='line'){const L=inLine(),n=L.indexOf(p),f=FRONT[ct.r],[ax,az]=frontOf(ct,.85,-.4),dir=[f[1],-f[0]];const side=(ax+dir[0]*3>X1()-.6||ax+dir[0]*3<X0+.6||az+dir[1]*3>Z1-.6||az+dir[1]*3<Z0+.6)?-1:1;
        const tx=ax+dir[0]*side*n*.8,tz=az+dir[1]*side*n*.8;if(p.ln!==n){p.ln=n;moveTo(p,tx,tz)}
        if(!p.path.length){p.front=n===0;p.yaw2=n?Math.atan2(-dir[0]*side,-dir[1]*side):Math.atan2(-f[0],-f[1]);p.wait+=dt;if(p.wait>p.pat&&CO!==p){speak(p,'This line is too slow.');lose(p,'Waited too long');S.today.lost++;rep(-2);returnCart(p);p.st='leave';moveTo(p,-5.15,Z1-.5);p.path.push([-5.15,Z1+2])}else if(p.wait>p.pat*.6&&!p.warned){p.warned=1;speak(p,'Hello? Anyone there?')}}}
    if(p.path.length){const [tx,tz]=p.path[0],dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),v=1.45*dt;p.mv=true;p.yaw2=Math.atan2(dx,dz);if(d<=v){p.x=tx;p.z=tz;p.path.shift()}else{p.x+=dx/d*v;p.z+=dz/d*v}}
    else if(p.st==='enter')nextGoal(p);
    else if(p.st==='go'){p.st='browse';p.t=1.6+Math.random()*2;const f=FRONT[p.goal.o.r];p.yaw2=Math.atan2(-f[0],-f[1])}
    else if(p.st==='browse'){p.reach=true;p.t-=dt;if(p.t<=0){decide(p);p.st='think';p.t=.9}}
    else if(p.st==='think'){p.t-=dt;if(p.t<=0)nextGoal(p)}
    else if(p.st==='goChal'){p.st='chal';p.t=45;p.yaw2=0;p.say='Who wants to battle?';p.sayT=6}
    else if(p.st==='chal'){p.t-=dt;p.yaw2=Math.atan2(P.x-p.x,P.z-p.z);if(p.sayT<=0&&p.t>5&&Math.random()<dt*.25)speak(p,'Up for a battle?');if(p.t<=0||closing)nextGoal(p)}
    else if(p.st==='goTable'){p.st='play';p.sit=true;p.t=18+Math.random()*14;p.yaw2=p.seat.o.r%2?(p.seat.s>0?0:Math.PI):-p.seat.s*Math.PI/2;cash(CFG.tableFee);S.today.fees+=CFG.tableFee;speak(p,'Anyone up for a match?')}
    else if(p.st==='play'){p.t-=dt;if(Math.random()<dt*.05)speak(p,['I block!','Evolve!','Quick spell!','Good game!'][Math.random()*4|0]);if(p.t<=0||closing){p.sit=false;p.seat=null;nextGoal(p)}}
    else if(p.st==='leave'){peopleG.remove(p.G);if(p.el)p.el.remove();PEOPLE.splice(i,1);continue}
    if(p.yaw2!=null){let a=p.yaw2-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));p.yaw+=a*Math.min(1,dt*9)}
    p.G.position.set(p.x,0,p.z);p.G.rotation.y=p.yaw;pose(p,dt);if(p.sayT>0)p.sayT-=dt;
  }
  if(S.up.cashier){const p=inLine().find(q=>q.front&&!q.path.length);if(p&&CO!==p){autoT+=dt;if(autoT>3.2){autoT=0;pay(p)}}else autoT=0}
}
const V3=new THREE.Vector3();
function drawBubbles(){for(const p of PEOPLE){const on=p.sayT>0;if(!on){if(p.el){p.el.remove();p.el=null}continue}
  V3.set(p.x,1.95*p.sc-(p.sit?.4:0),p.z).project(cam);if(V3.z>1||Math.abs(V3.x)>1.1){if(p.el)p.el.style.display='none';continue}
  if(!p.el){p.el=document.createElement('div');p.el.className='bub';$('#bubbles').append(p.el)}if(p.elT!==p.say){p.el.textContent=p.say;p.elT=p.say}
  p.el.style.display='';p.el.style.transform=`translate(${(V3.x+1)*innerWidth/2}px,${(1-V3.y)*innerHeight/2}px) translate(-50%,-100%)`}}
