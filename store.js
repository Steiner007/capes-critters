/* Store dressing: sliding glass front doors, OPEN sign, welcome mat, register counter and small real-shop details. */
'use strict';
const DOOR={L:null,R:null,open:0,sign:null,signOn:null,clock:null,clockMin:-1};
const DX0=-6.9,DX1=-3.4,DCX=(DX0+DX1)/2,DW=DX1-DX0;
const metal=()=>mat('#3a414f'),steel=()=>mat('#c9ced6');
function doorPanel(w,h){
  const g=new THREE.Group(),m=metal();
  g.add(box(w,.08,.06,m,0,h-.04,0,{ns:1}),box(w,.12,.06,m,0,.06,0,{ns:1}),box(.07,h,.06,m,-w/2+.035,h/2,0,{ns:1}),box(.07,h,.06,m,w/2-.035,h/2,0,{ns:1}));
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(w-.12,h-.2),new THREE.MeshLambertMaterial({color:0xd8f0ff,transparent:true,opacity:.22,depthWrite:false}));gl.position.y=h/2+.02;g.add(gl);
  const bar=box(w*.62,.04,.04,steel(),0,1.05,.06,{ns:1});g.add(bar);for(const x of [-w*.28,w*.28])g.add(box(.03,.03,.06,steel(),x,1.05,.03,{ns:1}));
  const st=new THREE.Mesh(new THREE.PlaneGeometry(.22,.08),new THREE.MeshBasicMaterial({map:canvasTex(128,48,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#17223a';c.font='800 30px Outfit, sans-serif';c.textAlign='center';c.fillText('PUSH',W/2,34)})}));st.position.set(0,1.2,.035);g.add(st);
  return g}
function buildDoor(L){
  const tr=mat(L.trim),H=3.3,z=Z1-.07;
  // frame, header and transom
  for(const x of [DX0,DX1])room.add(box(.14,2.7,.2,metal(),x,1.35,Z1-.05,{ns:1}));
  room.add(box(DW+.14,.16,.2,metal(),DCX,2.68,Z1-.05,{ns:1}));
  const tw=new THREE.Mesh(new THREE.PlaneGeometry(DW,H-2.76),mat(L.wall));tw.position.set(DCX,(H+2.76)/2,Z1-.005);tw.rotation.y=Math.PI;room.add(tw);
  // two sliding glass doors
  DOOR.L=doorPanel(DW/2,2.6);DOOR.R=doorPanel(DW/2,2.6);DOOR.L.position.set(DCX-DW/4,0,z);DOOR.R.position.set(DCX+DW/4,0,z);room.add(DOOR.L,DOOR.R);
  // track and sensor
  room.add(box(DW+1.6,.07,.12,steel(),DCX,2.62,z-.04,{ns:1}),box(.3,.06,.08,mat('#22262f'),DCX,2.56,z-.08,{ns:1}));
  // welcome mat
  const mt=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.2),new THREE.MeshLambertMaterial({map:canvasTex(512,236,(c,W,Hh)=>{c.fillStyle='#3b4252';c.fillRect(0,0,W,Hh);c.strokeStyle='#596273';c.lineWidth=10;c.strokeRect(14,14,W-28,Hh-28);c.fillStyle='#ffe08a';c.font='800 74px Outfit, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('WELCOME',W/2,Hh/2+4)})}));
  mt.rotation.x=-Math.PI/2;mt.rotation.z=Math.PI;mt.position.set(DCX,.012,Z1-.85);mt.receiveShadow=true;room.add(mt);
  // EXIT sign
  const ex=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.06),[mat('#e8ece8'),mat('#e8ece8'),mat('#e8ece8'),mat('#e8ece8'),new THREE.MeshBasicMaterial({map:canvasTex(160,56,(c,W,Hh)=>{c.fillStyle='#f5fff5';c.fillRect(0,0,W,Hh);c.fillStyle='#1fa34a';c.font='800 40px Outfit, sans-serif';c.textAlign='center';c.fillText('EXIT',W/2,44)})}),new THREE.MeshBasicMaterial({color:0xffffff})]);
  ex.position.set(DCX,3.0,Z1-.06);ex.rotation.y=Math.PI;room.add(ex);
  // OPEN sign in the window
  DOOR.sign=new THREE.Mesh(new THREE.PlaneGeometry(.95,.42),new THREE.MeshBasicMaterial({transparent:true}));DOOR.sign.position.set(-1.35,1.95,Z1-.05);DOOR.sign.rotation.y=Math.PI;room.add(DOOR.sign);DOOR.signOn=null;doorSign();
  // fire extinguisher by the door
  const fe=new THREE.Group();fe.add(cyl(.07,.07,.42,mat('#d8322b'),0,.21,0),cyl(.03,.03,.08,mat('#22262f'),0,.46,0),box(.16,.03,.05,mat('#22262f'),.04,.5,0,{ns:1}));fe.position.set(DX1+.45,.9,Z1-.12);room.add(fe);room.add(box(.24,.05,.1,metal(),DX1+.45,.88,Z1-.07,{ns:1}));
}
function doorSign(){if(!DOOR.sign||!S||DOOR.signOn===S.open)return;DOOR.signOn=S.open;const on=S.open;
  DOOR.sign.material.map=canvasTex(400,176,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(20,16,30,.85)';c.beginPath();c.roundRect?c.roundRect(4,4,W-8,H-8,26):c.rect(4,4,W-8,H-8);c.fill();c.lineWidth=8;c.strokeStyle=on?'#ff5fa8':'#5a5f6e';c.stroke();
    c.font='800 104px Outfit, sans-serif';c.textAlign='center';c.textBaseline='middle';if(on){c.shadowColor='#ff3b6b';c.shadowBlur=26}c.fillStyle=on?'#ffd1e3':'#8a90a0';c.fillText(on?'OPEN':'CLOSED',W/2,H/2+6)});DOOR.sign.material.needsUpdate=true}
/* doors slide open when you or a shopper walks up */
function updateDoor(dt){
  if(!DOOR.L||!S)return;doorSign();const near=(x,z)=>Math.abs(x-DCX)<2.2&&z>Z1-2.6;let want=near(P.x,P.z);for(const p of PEOPLE)if(near(p.x,p.z)){want=true;break}
  DOOR.open+=((want?1:0)-DOOR.open)*Math.min(1,dt*5);const o=DOOR.open*(DW/2-.08);DOOR.L.position.x=DCX-DW/4-o;DOOR.R.position.x=DCX+DW/4+o;
  if(DOOR.clock&&Math.floor(S.minute/5)!==DOOR.clockMin){DOOR.clockMin=Math.floor(S.minute/5);drawClock()}}
function drawClock(){const t=DOOR.clock.material.map,c=t.image.getContext('2d'),W=t.image.width,m=S.minute;c.clearRect(0,0,W,W);c.fillStyle='#fdfbf5';c.beginPath();c.arc(W/2,W/2,W/2-6,0,7);c.fill();c.lineWidth=10;c.strokeStyle='#2b3140';c.stroke();
  c.fillStyle='#2b3140';for(let i=0;i<12;i++){const a=i*Math.PI/6;c.fillRect(W/2+Math.sin(a)*(W/2-26)-3,W/2-Math.cos(a)*(W/2-26)-8,6,16)}
  const hand=(a,l,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(W/2,W/2);c.lineTo(W/2+Math.sin(a)*l,W/2-Math.cos(a)*l);c.stroke()};
  hand((m/60%12)/12*Math.PI*2,W*.24,10,'#2b3140');hand((m%60)/60*Math.PI*2,W*.36,6,'#2b3140');c.fillStyle='#e8572e';c.beginPath();c.arc(W/2,W/2,7,0,7);c.fill();t.needsUpdate=true}
/* small details that make it feel like a real shop */
function storeDetail(L,W,cx,x1,H){
  const wd=mat(L.wood),rail=mat(L.trim);
  // wainscot panels and chair rail on the back and side walls
  const pan=new THREE.MeshLambertMaterial({color:lin(L.wood)});
  const stile=new THREE.MeshLambertMaterial({color:new THREE.Color(lin(L.wood)).multiplyScalar(.82)});
  for(const [w,x,z,r] of [[W,cx,Z0+.02,0],[12,X0+.02,0,1],[12,x1-.02,0,-1]]){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.PlaneGeometry(w,.95),pan);p.position.y=.48;g.add(p);g.add(box(w,.05,.04,rail,0,.97,.01,{ns:1}));
    for(let i=-w/2+.6;i<w/2;i+=1.2)g.add(box(.05,.78,.012,stile,i,.5,.008,{ns:1}));g.position.set(x,0,z);g.rotation.y=r*Math.PI/2;room.add(g)}
  // light panels get a frame and the ceiling gets vents
  for(let x=-5.5;x<x1;x+=4)for(const z of [-3,2]){const f=box(1.8,.04,.44,mat('#c9ced6'),x,H-.03,z,{ns:1});f.userData.ceil=1;room.add(f)}
  for(const [x,z] of [[-1.5,-.5],[3.5,4]]){const v=box(.6,.03,.6,mat('#dcdfe4'),x,H-.02,z,{ns:1});v.userData.ceil=1;room.add(v);for(let i=-2;i<=2;i++){const s=box(.5,.035,.03,mat('#a7adb7'),x,H-.04,z+i*.1,{ns:1});s.userData.ceil=1;room.add(s)}}
  // wall clock that keeps shop time
  DOOR.clock=new THREE.Mesh(new THREE.CircleGeometry(.32,40),new THREE.MeshBasicMaterial({map:canvasTex(256,256,()=>{}),transparent:true}));DOOR.clock.position.set(2.6,2.75,Z0+.04);room.add(DOOR.clock);DOOR.clockMin=-1;
  // security camera in the corner
  const sc=new THREE.Group();sc.add(new THREE.Mesh(new THREE.SphereGeometry(.12,16,10,0,Math.PI*2,0,Math.PI/2),mat('#2b3140')));sc.children[0].rotation.x=Math.PI;sc.add(cyl(.13,.13,.03,mat('#e8ece8'),0,0,0));sc.position.set(x1-.25,H-.03,Z0+.25);sc.userData.ceil=1;room.add(sc);
}
/* the register counter */
function counterModel(G,L){
  const wd=mat(L.wood),tr=mat(L.trim),dk=mat('#2b3140'),top=mat('#ece7dc'),wh=mat('#f5f2ea');
  G.add(box(2.48,.9,.66,wd,0,.47,0),box(2.44,.08,.6,dk,0,.04,.02,{ns:1}));
  G.add(box(2.62,.05,.8,top,0,.945,0),box(2.62,.03,.82,tr,0,.915,0,{ns:1}));
  // customer-side front with the shop name
  G.add(box(2.3,.58,.02,tr,0,.5,.34,{ns:1}));
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.3),new THREE.MeshBasicMaterial({map:canvasTex(512,96,(c,W,H)=>{c.fillStyle=L.trim;c.fillRect(0,0,W,H);c.fillStyle='#ffe08a';let f=60;do{c.font=`800 ${f}px Outfit, sans-serif`;f-=2}while(c.measureText(S.name).width>W-30);c.textAlign='center';c.textBaseline='middle';c.fillText(S.name,W/2,H/2+3)})}));nm.position.set(0,.55,.352);G.add(nm);
  // register: drawer, stand, screen, card reader, printer
  G.add(box(.46,.11,.4,dk,.55,1.025,-.08));G.add(box(.46,.02,.36,mat('#4a5266'),.55,1.09,-.08,{ns:1}));
  G.add(box(.05,.24,.05,dk,.55,1.22,-.14,{ns:1}));
  const scr=new THREE.Group();scr.add(box(.44,.3,.03,dk,0,0,0));const sp=new THREE.Mesh(new THREE.PlaneGeometry(.39,.25),new THREE.MeshBasicMaterial({map:canvasTex(256,160,(c,W,H)=>{const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,'#123a5a');q.addColorStop(1,'#0b2236');c.fillStyle=q;c.fillRect(0,0,W,H);c.fillStyle='#8fe3c0';c.font='700 22px Outfit, sans-serif';c.fillText('SALE',14,30);c.fillStyle='#cfe8ff';c.font='600 16px Outfit, sans-serif';['Wildlings Booster','Fizzy Pop Soda','Card Sleeves'].forEach((t,i)=>c.fillText(t,14,62+i*24));c.fillStyle='#ffe08a';c.font='800 26px Outfit, sans-serif';c.fillText('TOTAL',14,144);c.textAlign='right';c.fillText('$0.00',W-14,144)})}));sp.position.z=-.017;sp.rotation.y=Math.PI;scr.add(sp);
  scr.position.set(.55,1.42,-.16);scr.rotation.x=.22;G.add(scr);
  const cr=new THREE.Group();cr.add(box(.09,.03,.15,dk,0,0,0));const cs=new THREE.Mesh(new THREE.PlaneGeometry(.06,.05),new THREE.MeshBasicMaterial({color:0x8fe3c0}));cs.rotation.x=-Math.PI/2;cs.position.set(0,.017,-.03);cr.add(cs);cr.position.set(.08,.985,.2);cr.rotation.x=-.25;G.add(cr);
  G.add(box(.15,.12,.17,mat('#d9dce3'),1.0,1.03,-.12),box(.08,.002,.12,wh,1.0,1.092,-.02,{ns:1}));
  // bags and an impulse rack of packs on the customer side
  G.add(box(.32,.08,.22,mat('#c99a5f'),-.95,1.01,-.15));
  const rack=new THREE.Group();rack.add(box(.6,.03,.2,dk,0,0,0),box(.6,.22,.02,dk,0,.12,-.09));['#3aa655','#2f6fe0','#8a3bd0','#e8572e','#f2c14e'].forEach((c,i)=>{const p=box(.09,.13,.012,mat(c),-.24+i*.12,.085,-.02,{ns:1});p.rotation.x=-.18;rack.add(p)});rack.position.set(-.45,.985,.22);G.add(rack);
  G.add(cyl(.06,.06,.13,new THREE.MeshLambertMaterial({color:0xdff3ff,transparent:true,opacity:.35}),-1.05,1.035,.22));
}
