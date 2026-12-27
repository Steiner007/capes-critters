/* Title screen, controls, edit mode and the frame loop. */
'use strict';
let running=false,last=0,EDIT=null,near=null,tHud=0,tSave=0;
const paused=()=>!running||B||EDIT||OP||!$('#sheet').hidden&&!CO||!$('#title').hidden;
/* ---------- title ---------- */
let pick='blaze';
function showTitle(s){
  $('#title').hidden=false;$('#hud').hidden=true;running=false;
  $('.tcards').innerHTML=['cactabrawl','drakonix','umbrawing'].map(cardHTML).join('');
  if(s)$('#tform').innerHTML=`<button class="go" id="goBtn">Open ${esc(s.name)}</button><p style="margin:0;text-align:center">Day ${s.day}, level ${s.level}, ${money(s.money)}</p>`;
  else $('#tform').innerHTML=`<label>Name your shop<input id="shopName" maxlength="24" placeholder="Capes &amp; Critters" autocomplete="off"></label><div>Pick your first deck</div><div class="decks">${STARTERS.map(d=>`<button class="deckb ${d.id===pick?'on':''}" data-deck="${d.id}" style="--c:${TYPES[d.type].c};--d:${TYPES[d.type].d}"><span><b>${d.name.replace(' Deck','')}</b>${d.blurb}</span>${artHTML(d.lead)}</button>`).join('')}</div><button class="go" id="goBtn">Open the shop</button>`;
  $('#tform').querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>{pick=b.dataset.deck;$('#tform').querySelectorAll('[data-deck]').forEach(x=>x.classList.toggle('on',x===b))});
  $('#goBtn').onclick=()=>{if(s)S=s;else newGame($('#shopName').value.trim()||'Capes & Critters',pick);enter(!s)};
}
function clearShop(){while(PEOPLE.length){const p=PEOPLE.pop();peopleG.remove(p.G);p.el&&p.el.remove()}try{localStorage.removeItem(SAVE_KEY)}catch(e){}S=null}
function enter(fresh){
  patchSave(S);sfx('good');music('shop');S.cse.forEach(c=>c.held=false);$('#title').hidden=true;$('#hud').hidden=false;buildRoom();buildFurniture();buildBoxes();buildFigShelf();applyShadows();applyZoom();Object.assign(P,{x:-4.2,z:4,yaw:-.2,pitch:innerWidth<innerHeight?-.3:-.12,walk:null});running=true;updateHUD();
  if(fresh)sheet('Welcome to your shop',`<p>Your shelves have a little stock and you have 3 free packs.</p><p><b>Tap anything</b> to walk over and use it. Put your thumb anywhere on the left side to walk, and drag on the right side to look around.</p><p><b>To make money:</b> flip the sign to Open and ring people up at the counter. Order stock, then carry each box from the door to a shelf and tap the shelf to fill it.</p><p><b>To play cards:</b> open your packs, tune your deck, then battle a rival at the table.</p>`+goBar('<button class="go" data-act="close">Let\'s go</button>'),{short:1});
}
/* ---------- HUD ---------- */
const clock=m=>{const h=Math.floor(m/60),k=Math.floor(m%60/10)*10;return `${(h+11)%12+1}:${String(k).padStart(2,'0')} ${h<12?'am':'pm'}`};
function updateHUD(){if(!S)return;$('#hMoney').textContent=money(S.money);$('#hDay').textContent=`${DAYN[S.day%7].slice(0,3)} ${clock(S.minute)}`;$('#hTime').style.width=100*(S.minute-CFG.dayStart)/(CFG.dayEnd-CFG.dayStart)+'%';$('#hLv').textContent='Level '+S.level;$('#hXp').style.width=100*S.xp/xpNeed(S.level)+'%';
  $('#openSign').textContent=S.open?'Open':'Closed';$('#openSign').classList.toggle('on',S.open);
  const L=inLine().filter(p=>!p.path.length).length,cq=PEOPLE.find(p=>p.st==='chal'),bx=S.boxes.filter(b=>b.eta<=0).length,low=!shelves().some(s=>s.rows.some(r=>r&&r.n)),fp=(S.packs.rookie||0)+(S.packs.legend||0)+(S.packs.mythic||0);
  const g=S.goals.find(x=>!x.done);
  $('#goalLine').textContent=L&&!S.up.cashier?`${L} waiting at the counter`:cq?`${cq.name} wants to battle you. Tap them.`:S.carry?`Carry the ${PRODUCTS[S.carry.p].name} box to a shelf and tap it.`:bx?'A delivery is by the door. Tap a box to pick it up.':low?'Your shelves are empty. Order stock.':!S.open&&S.minute<CFG.dayEnd-60?'Tap Closed to open the shop.':g?`Goal: ${g.t} (${Math.floor(Math.min(g.have,g.n))} of ${g.n})`:'All goals done today!';
  document.querySelector('#dock [data-act=packs]').classList.toggle('hot',fp>0)}
/* ---------- using things ---------- */
const LABEL={box:'Pick up box',shelf:'Stock shelf',counter:'Ring up',case:'Card case',table:'Battle',boxes:'Unpack boxes',chal:'Accept challenge'};
function dist(o){const [w,d]=o.t==='boxes'?[1,1]:o.t==='box'?[.55,.45]:foot(o);return Math.hypot(Math.max(0,Math.abs(P.x-o.x)-w/2),Math.max(0,Math.abs(P.z-o.z)-d/2))}
function useItem(o){sfx('tap');if(o.t==='chal')return PEOPLE.includes(o.p)&&o.p.st==='chal'?chalSheet(o.p):toast('They already left.');if(o.t==='box')return pickUp(o.b);if(o.t==='shelf')return S.carry?fillFromBox(o):shelfSheet(o);else if(o.t==='counter')checkout(inLine().find(p=>!p.path.length));else if(o.t==='case'){cTab='case';cardsSheet()}else if(o.t==='table')battleSheet();else if(o.t==='boxes'){unpack();buildBoxes();updateHUD()}}
function useThing(){if(near)useItem(near)}
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function hitAt(x,y){mv.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(mv,cam);const p=ray.intersectObjects(peopleG.children,true);const h=ray.intersectObjects([...furn.children,...boxG.children],true)[0];const f=ray.intersectObjects(room.children.filter(r=>r.userData.floor))[0];return{h,f,p:p[0]}}
function tapWorld(x,y){
  if(EDIT)return;const {h,f,p}=hitAt(x,y);let o=h&&h.object.userData.it&&h.object.userData.it.o;
  if(p&&(!h||p.distance<h.distance)){const q=PEOPLE.find(z=>{let n=p.object;while(n){if(n===z.G)return true;n=n.parent}});if(q&&q.st==='chal'){if(Math.hypot(q.x-P.x,q.z-P.z)<2.2)return chalSheet(q);P.walk=findPath(P.x,P.z,q.x+(P.x>q.x?1:-1),q.z);P.want={t:'chal',x:q.x,z:q.z,r:0,p:q};return}if(q&&q.st==='line')o=S.layout.find(z=>z.t==='counter')}
  if(o&&LABEL[o.t]&&(!f||h.distance<f.distance+.5)){if(dist(o)<1.9)return useItem(o);const [tx,tz]=o.t==='box'?[o.x+(P.x>o.x?.7:-.7),o.z+(P.z>o.z?.5:-.5)]:o.t==='boxes'?[-6,3.7]:o.t==='counter'?staffSpot(o):frontOf(o,o.t==='table'?1.2:1.15);P.walk=findPath(P.x,P.z,tx,tz);P.want=o;return}
  if(f){P.walk=findPath(P.x,P.z,f.point.x,f.point.z);P.want=null;if(P.walk&&P.walk.length)markWalk(f.point.x,f.point.z)}
}
/* ---------- controls ---------- */
const keys={},ptr=new Map();let stick=null,SX=0,SY=0,PINCH=null;
function setZoom(z){if(!S)return;S.zoom=Math.max(0,Math.min(1,+z.toFixed(3)));applyZoom()}
function setupInput(){
  const w=$('#world'),st=$('#stick');
  const knob=st.firstElementChild,home=()=>{st.classList.remove('live');st.style.left='';st.style.top='';st.style.bottom='';knob.style.transform=''};
  const thumbZone=e=>!EDIT&&e.pointerType!=='mouse'&&stick==null&&e.clientX<innerWidth*.5&&e.clientY>innerHeight*.2&&e.clientY<innerHeight-70;
  w.addEventListener('pointerdown',e=>{try{w.setPointerCapture(e.pointerId)}catch(_){}const p={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};ptr.set(e.pointerId,p);if(EDIT)return editDown(e);
    if(thumbZone(e)){p.stick=true;stick=e.pointerId;st.classList.add('live');st.style.left=(e.clientX-56)+'px';st.style.top=(e.clientY-56)+'px';st.style.bottom='auto'}});
  w.addEventListener("pointermove",e=>{const p=ptr.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(EDIT)return editMove(e,dx,dy);if(!p.drag&&Math.hypot(p.x-p.x0,p.y-p.y0)>5){p.drag=true;if(!p.stick){dx=p.x-p.x0;dy=p.y-p.y0}}
    {const two=[...ptr.values()].filter(q=>!q.stick);if(!p.stick&&two.length>=2){const dd=Math.hypot(two[0].x-two[1].x,two[0].y-two[1].y);if(PINCH==null)PINCH=dd;setZoom(zoomV()-(dd-PINCH)/360);PINCH=dd;two.forEach(q=>q.drag=true);return}}if(p.stick){let x=(p.x-p.x0)/48,y=(p.y-p.y0)/48;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}if(m<.12){x=y=0}SX=x;SY=y;knob.style.transform=`translate(${x*34}px,${y*34}px)`;if(p.drag)P.walk=null;return}if(p.drag){const inv=S&&S.invLook?1:-1;P.yaw+=inv*dx*.006;P.pitch=Math.max(-1.1,Math.min(.7,P.pitch+inv*dy*.0042))}});
  const up=e=>{const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if([...ptr.values()].filter(q=>!q.stick).length<2)PINCH=null;if(!p)return;if(EDIT)return editUp();if(p.stick){stick=null;SX=SY=0;home()}if(!p.drag&&e.type==='pointerup'&&performance.now()-p.t<450)tapWorld(e.clientX,e.clientY)};
  w.addEventListener('wheel',e=>{if(EDIT)return;e.preventDefault();setZoom(zoomV()+e.deltaY/900)},{passive:false});
  w.addEventListener('pointerup',up);w.addEventListener('pointercancel',up);
  const sm=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/44,y=(e.clientY-r.top-r.height/2)/44;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}SX=x;SY=y;st.firstElementChild.style.transform=`translate(${x*34}px,${y*34}px)`;P.walk=null};
  st.style.pointerEvents='auto';st.style.touchAction='none';st.addEventListener('pointerdown',e=>{try{st.setPointerCapture(e.pointerId)}catch(_){}stick=e.pointerId;sm(e)});st.addEventListener('pointermove',e=>{if(e.pointerId===stick)sm(e)});
  for(const n of ['pointerup','pointercancel'])st.addEventListener(n,()=>{stick=null;SX=SY=0;st.firstElementChild.style.transform=''});
  addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();keys[k]=1;if(k==='escape'){if(!$('#zoom').hidden)$('#zoom').hidden=true;else closeSheet()}if((k==='e'||k==='enter')&&!paused()&&e.target.tagName!=='BUTTON')useThing()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
}
function movePlayer(dt){
  const steer=S.stickTurn!==false&&(SX||SY);let fx=steer?SX*.3:SX,fy=SY;if(steer&&Math.abs(SX)>.12)P.yaw-=Math.sign(SX)*Math.pow(Math.abs(SX),1.4)*2.3*dt;if(keys.w||keys.arrowup)fy-=1;if(keys.s||keys.arrowdown)fy+=1;if(keys.a)fx-=1;if(keys.d)fx+=1;if(keys.arrowleft)P.yaw+=1.9*dt;if(keys.arrowright)P.yaw-=1.9*dt;
  const v=3.9*dt,rs=rects(.24);let nx=P.x,nz=P.z,tvx=0,tvz=0;
  if(fx||fy){P.walk=null;P.want=null;const d=Math.max(1,Math.hypot(fx,fy)),s=Math.sin(P.yaw),c=Math.cos(P.yaw),sp=3.6*(Math.hypot(fx,fy)>.9?1.3:1);fx/=d;fy/=d;tvx=(c*fx+s*fy)*sp;tvz=(-s*fx+c*fy)*sp}
  else if(P.walk){P.vx=P.vz=0;if(!P.walk.length){P.walk=null;if(P.want){const o=P.want;P.want=null;P.look=o.t==='counter'?{x:o.x+FRONT[o.r][0]*2.5,z:o.z+FRONT[o.r][1]*2.5}:o;P.lookT=.4;setTimeout(()=>{if(running&&!paused())useItem(o)},260)}return}
    const [tx,tz]=P.walk[0],dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);turn(Math.atan2(-dx,-dz),dt*7);if(d<v){P.x=tx;P.z=tz;P.walk.shift()}else{P.x+=dx/d*v;P.z+=dz/d*v}return}
  else if(P.lookT>0){P.lookT-=dt;turn(Math.atan2(P.x-P.look.x,P.z-P.look.z),dt*12);return}
  {if(!tvx&&!tvz){P.vx=P.vz=0;return}const k=Math.min(1,dt*30);P.vx=(P.vx||0)+(tvx-(P.vx||0))*k;P.vz=(P.vz||0)+(tvz-(P.vz||0))*k;nx=P.x+P.vx*dt;nz=P.z+P.vz*dt}   // stops the moment you let go
  const bad=(x,z)=>x<X0+.35||x>X1()-.35||z<Z0+.35||z>Z1-.35||rs.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]);
  const stuck=bad(P.x,P.z);if(stuck||!bad(nx,P.z))P.x=Math.max(X0+.35,Math.min(X1()-.35,nx));else P.vx*=.3;if(stuck||!bad(P.x,nz))P.z=Math.max(Z0+.35,Math.min(Z1-.35,nz));else P.vz*=.3;
}
function turn(a,k){let d=a-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=d*Math.min(1,k)}
function findNear(){let b=null,bs=1e9;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),L=S.layout.filter(o=>LABEL[o.t]);for(const q of PEOPLE)if(q.st==='chal')L.push({t:'chal',x:q.x,z:q.z,r:0,p:q});if(!S.carry)for(const b of floorBoxes())if(b._x!=null)L.push({t:'box',x:b._x,z:b._z,r:0,b});
  for(const o of L){const d=dist(o);if(d>1.75)continue;const dx=o.x-P.x,dz=o.z-P.z,l=Math.hypot(dx,dz)||1,a=(dx*fx+dz*fz)/l;if(a<.25)continue;const s=d+(1-a)*1.6;if(s<bs){bs=s;b=o}}
  near=b;const u=$('#useBtn');u.hidden=!b;if(b){let t=LABEL[b.t];if(b.t==='shelf'&&S.carry)t='Fill shelf';if(b.t==='counter'){const n=inLine().filter(p=>!p.path.length).length;t=n?`Ring up (${n})`:'Counter'}if(u.textContent!==t)u.textContent=t}}
/* ---------- edit mode ---------- */
function fits(o,skip){const [w,d]=foot(o),wk=DECOR[o.t]&&DECOR[o.t].walk,W=o.t==='table'&&!(o.r%2)?2.4:w,D=o.t==='table'&&o.r%2?2.4:d;
  if(o.x-W/2<X0-.01||o.x+W/2>X1()+.01||o.z-D/2<Z0-.01||o.z+D/2>Z1-.2)return false;if(wk)return true;if(o.x-W/2<-3.4&&o.x+W/2>-6.9&&o.z+D/2>4.3)return false;
  return !rects(0,skip||o).some(r=>o.x+W/2>r[0]+.02&&o.x-W/2<r[1]-.02&&o.z+D/2>r[2]+.02&&o.z-D/2<r[3]-.02)}
function reachable(){buildNav();for(const o of S.layout){if(!FOOT[o.t]||DECOR[o.t])continue;const sp=o.t==='counter'?[frontOf(o,.85),staffSpot(o)]:[frontOf(o,o.t==='table'?1.2:.85)];for(const [x,z] of sp){if(x<X0+.3||x>X1()-.3||z<Z0+.3||z>Z1-.3)return false;const p=findPath(-5.15,5.2,x,z);if(!p)return false;const e=p.length?p[p.length-1]:[-5.15,5.2];if(Math.hypot(e[0]-x,e[1]-z)>.7)return false}}return true}
function freeSpot(o){for(let r=0;r<11;r+=.5)for(let a=0;a<16;a++){const q={...o,x:Math.round(Math.cos(a*Math.PI/8)*r*4)/4,z:Math.round(Math.sin(a*Math.PI/8)*r*4)/4};if(!fits(q,null))continue;S.layout.push(q);const ok=reachable();S.layout.pop();buildNav();if(ok)return{x:q.x,z:q.z}}return null}
function enterEdit(sel){EDIT={sel:null,yaw:innerWidth<innerHeight?Math.PI/2:0,dist:innerWidth<innerHeight?(S.up.wing?22:17):S.up.wing?17:12,cx:(X0+X1())/2,cz:.6};$('#hud').hidden=true;$('#editbar').hidden=false;room.children.forEach(c=>{if(c.userData.ceil)c.visible=false});if(sel)EDIT.sel=ITEMS.find(i=>i.o===sel);editDecor(true);if(EDIT.sel)showRing(EDIT.sel.o,true);editBar()}
function exitEdit(){EDIT=null;editDecor(false);$('#hud').hidden=false;$('#editbar').hidden=true;room.children.forEach(c=>c.visible=true);buildNav();for(const p of PEOPLE)if(p.st==='line')p.ln=-1;const c=cell(P.x,P.z);if(c>=0&&rects(.24).some(r=>P.x>r[0]&&P.x<r[1]&&P.z>r[2]&&P.z<r[3])){P.x=X0+(c%NAV.nx+.5)*GRID;P.z=Z0+(Math.floor(c/NAV.nx)+.5)*GRID}save()}
function editBar(){const s=EDIT.sel&&EDIT.sel.o;$('#editbar').innerHTML=`<p>${s?`<b>${DECOR[s.t]?DECOR[s.t].name:{shelf:'Shelf',counter:'Counter',case:'Card case',table:'Battle table'}[s.t]}</b> selected. Drag it, or nudge it with the arrows. It snaps to walls and lines up with other pieces.`:'Tap a piece to select it, then drag it. Drag the floor to turn the view, pinch to zoom.'}</p>${s?`<span class="nudge"><button data-act="eW" aria-label="Move left">◀</button><span><button data-act="eN" aria-label="Move up">▲</button><button data-act="eS" aria-label="Move down">▼</button></span><button data-act="eE" aria-label="Move right">▶</button></span><button data-act="eRot">Rotate</button>${DECOR[s.t]?`<button class="warn" data-act="eSell">Sell for ${money(DECOR[s.t].cost/2)}</button>`:''}`:''}<button data-act="eTop">${EDIT.top?'Angled view':'Top view'}</button><button data-act="eSnap">Snap ${S.noSnap?'off':'on'}</button><button class="go" data-act="eDone">Done</button>`}
Object.assign(ACT,{eDone:exitEdit,eRot:()=>{const o=EDIT.sel.o,r=o.r;for(let i=1;i<4;i++){o.r=(r+i)%4;if(fits(o)&&reachable()){place(EDIT.sel);showRing(o,true);sfx('tap');return}}o.r=r;buildNav();toast('No room to turn it here.','bad')},eSell:()=>{const o=EDIT.sel.o;S.layout.splice(S.layout.indexOf(o),1);cash(DECOR[o.t].cost/2);EDIT.sel=null;showRing(null);buildFurniture();sfx('cash');editBar()}});
const place=it=>{it.mesh.position.set(it.o.x,0,it.o.z);it.mesh.rotation.y=it.o.r*Math.PI/2};
function editDown(e){const {h,f}=hitAt(e.clientX,e.clientY),it=h&&h.object.userData.it;if(it&&it.mesh&&f){EDIT.sel=it;EDIT.drag={x:it.o.x,z:it.o.z,r:it.o.r,ox:it.o.x-f.point.x,oz:it.o.z-f.point.z};showRing(it.o,true);editBar()}else if(it&&it.mesh){EDIT.sel=it;showRing(it.o,true);editBar()}}
function editMove(e,dx,dy){if(ptr.size>1){EDIT.dist=Math.max(8,Math.min(34,EDIT.dist-dy*.03));EDIT.drag=null;return}
  if(EDIT.drag){const f=hitAt(e.clientX,e.clientY).f;if(!f)return;const o=EDIT.sel.o;let x=f.point.x+EDIT.drag.ox,z=f.point.z+EDIT.drag.oz,g={x:[],z:[]};
    if(S.noSnap){x=Math.round(x*20)/20;z=Math.round(z*20)/20}else{o.x=x;o.z=z;faceRoom(o);const sn=smartSnap(o,x,z);x=sn.x;z=sn.z;g=sn.guides}
    const [w,d]=foot(o);x=Math.max(X0+w/2+.03,Math.min(X1()-w/2-.03,x));z=Math.max(Z0+d/2+.06,Math.min(Z1-d/2-.06,z));
    if(x!==o.x||z!==o.z||EDIT.lastSnap!==g.x.length+','+g.z.length){if((g.x.length||g.z.length)&&EDIT.lastSnap!==g.x.length+','+g.z.length)sfx('tap');EDIT.lastSnap=g.x.length+','+g.z.length}
    o.x=x;o.z=z;EDIT.ok=fits(o);place(EDIT.sel);EDIT.sel.mesh.position.y=EDIT.ok?.04:.18;showRing(o,EDIT.ok);showGuides(g)}
  else EDIT.yaw-=dx*.006}
function editUp(){const D=EDIT.drag;EDIT.drag=null;showGuides({x:[],z:[]});if(!D)return;const o=EDIT.sel.o;const okF=fits(o),ok=okF&&reachable();if(!ok){o.x=D.x;o.z=D.z;o.r=D.r;buildNav();toast(okF?'That would block the way for shoppers.':"It doesn't fit there.",'bad')}else if(o.x!==D.x||o.z!==D.z)sfx('block');place(EDIT.sel);showRing(o,true)}
/* ---------- day ---------- */
function finishDay(){while(PEOPLE.length){const p=PEOPLE.pop();returnCart(p);peopleG.remove(p.G);p.el&&p.el.remove()}CO=null;closeSheet();const r=endDay();buildBoxes();refreshShelves();updateHUD();dayReport(r);sfx('good')}
function applyShadows(){if(!R||!S)return;R.shadowMap.enabled=S.shadows;sun.castShadow=S.shadows;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
function tick(dt){
  S.minute+=dt*(CFG.dayEnd-CFG.dayStart)/CFG.daySeconds;
  let ar=false;for(const b of S.boxes)if(b.eta>0){b.eta-=dt;if(b.eta<=0)ar=true}if(ar){buildBoxes();toast('Your delivery is here, by the door.');sfx('good')}
  if(S.open&&S.minute<CFG.dayEnd-25){spawnT-=dt;if(spawnT<=0){spawnT=CFG.baseSpawn/((.4+S.rep/83)*(1+.05*(S.level-1))*(S.up.wing?1.25:1)*(isFriday()?1.2:1))*(.6+Math.random()*.8);if(PEOPLE.length<(S.up.wing?10:8)&&(LOADED.length||performance.now()>15000))spawn()}}
  tickPeople(dt,S.minute>CFG.dayEnd-20);
  if(S.minute>=CFG.dayEnd){S.open=false;S.minute=CFG.dayEnd;if(!PEOPLE.some(p=>p.st==='line'||p.cart.length))finishDay()}
}
function frame(t){
  requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!S||!R)return;
  if(B||OP||!$('#title').hidden)return;
  if(!paused()){movePlayer(dt);tick(dt);if(!S)return;findNear()}else if(CO)tick(dt);updateDoor(dt);
  if(EDIT){const e=EDIT,k=e.top?.04:.62,u=e.top?1.05:.78;cam.position.set(e.cx+Math.sin(e.yaw)*e.dist*k,e.dist*u,e.cz+Math.cos(e.yaw)*e.dist*k);cam.lookAt(e.cx,0,e.cz)}
  else camPlace();
  R.render(scene,cam);if(!EDIT)drawBubbles();
  tHud+=dt;tSave+=dt;if(tHud>.3){tHud=0;if(running){updateHUD();if(!paused())checkAwards()}}if(tSave>25&&!paused()){tSave=0;save()}
}
/* ---------- start ---------- */
(async function(){
  const loc=loadLocal();
  try{initWorld()}catch(e){$('#tform').innerHTML='<p class="load">This game needs 3D graphics (WebGL), and this browser has them turned off. Try another browser.</p>';return}
  setupInput();loadPeople();
  await loadSheets();try{await Promise.race([document.fonts.load('800 40px Outfit'),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  showTitle(loc);requestAnimationFrame(frame);
  const c=await cloudInit();if(c&&!$('#title').hidden&&(!loc||c.at>loc.at))showTitle(c);
})();
