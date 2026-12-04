/* Copturbo — Game setup, civilian and enemy spawning, police officers on foot */
let BOM=[],calm=0,bmCd=0,aMe=null,aHp=0,aPv=5;/* airstrike state: bombs in flight, seconds since the player was last hurt, bomber cooldown */
function setup(){for(const e of E)rmE(e);for(const b of BOM)sc.remove(b.o,b.m);BOM=[];calm=bmCd=0;aMe=null;for(const b of B)sc.remove(b.o);for(const f of F)sc.remove(f.o);for(const b of BL)sc.remove(b.o);for(const c of CR)sc.remove(c.o,c.beam,c.mark);CR=[];fzT=shT=0;runB=1;supT=14;E=[];B=[];F=[];BL=[];score=0;time=0;pv=5;pvi=0;hi=0;
const v=V[S.car];me=body('car',T/2,T/2,{sp:v.sp,hp:v.hp,w:v.w,l:v.l,m:v.m,col:COLS[S.col],st:S.car,ac:v.ac,tn:v.tn,bx:v.bx});me.pe=1;for(let i=0;i<16;i++)spCiv(25,80);for(let i=0;i<3;i++)spBill();camp.set(me.x,0,me.z);sync(me.x,me.z,1e9)}
function spCiv(d0,d1){for(let t=0;t<8;t++){const an=R()*7,d=d0+R()*(d1-d0),rx=me.x+Math.cos(an)*d,rz=me.z+Math.sin(an)*d,hz=R()<.5,dir=R()<.5?1:-1,pk=R()<.5,ln=pk?(dir>0?.88:.12):(dir>0?.7:.3);let x,z,a;
if(hz){z=Math.round(rz/(6*T))*6*T+ln*T;x=rx;a=dir>0?0:PI}else{x=Math.round(rx/(6*T))*6*T+ln*T;z=rz;a=dir>0?PI/2:-PI/2}
if(nogo(x,z)||E.some(e=>Math.hypot(e.x-x,e.z-z)<6)||Math.hypot(x-me.x,z-me.z)<d0)continue;const vk=pickV(),vv=V[vk],c=body('civ',x,z,{a,sp:vv.sp*.9,hp:vv.hp*.5,w:vv.w,l:vv.l,m:vv.m,ac:vv.ac,tn:vv.tn,bx:vv.bx,st:vk,col:COLS[Math.floor(R()*8)],ai:pk?'park':'drive',a0:a,cr:9+R()*5});if(!pk){c.vx=Math.cos(a)*c.cr;c.vz=Math.sin(a)*c.cr}return}}
function spEn(){const zf=cl(80/S.zm,1,1.5),L=lvl(),n=Math.min(18,2+Math.floor(L*1.6)),en=E.filter(e=>e.en&&!e.halt),cn=k=>en.filter(e=>e.k===k).length;if(en.length>=n)return;
const w=(t,f)=>score<t?0:Math.min(f,.7+(score-t)/400*f),P=[['police',Math.max(1.5,4-score/700)],['swat',w(TH.swat,3)],['humvee',w(TH.army,2.5)],['heli',cn('heli')<4?w(TH.heli,1.5):0],['tank',cn('tank')<3?w(TH.tank,1.5):0],['ufo',w(TH.ufo,1.5)]];
let r=R()*P.reduce((a,q)=>a+q[1],0),k='police';for(const q of P){r-=q[1];if(r<=0){k=q[0];break}}
for(let t=0;t<12;t++){const an=R()*7,d=(70+R()*20)*zf,x=me.x+Math.cos(an)*d,z=me.z+Math.sin(an)*d;if(TY[k].fly||road(Math.floor(x/T),Math.floor(z/T))&&!water(x,z)){body(k,x,z,Object.assign({en:1,a:an+PI},TY[k]));return}}}
const OM=new THREE.MeshBasicMaterial({color:'#ffd60a'});
function dismount(e){e.halt=1;e.vx*=.3;e.vz*=.3;for(const s of[-1,1]){const a=e.a+s*PI/2,r=e.w/2+1.1;body('man',e.x+Math.cos(a)*r,e.z+Math.sin(a)*r,{a:e.a,l:.1,w:1,m:.2,hp:12,sp:10,col:'#1d4ed8',of:1,pt:15,cd:.6+R()})}}
/* officer on foot: runs after the player (line of sight, otherwise A* path) when he gets more than ~17 away, stops and shoots once within ~10; never walks into water or walls */
function aiOff(e,dt){const dx=me.x-e.x,dz=me.z-e.z,d=Math.hypot(dx,dz),ta=Math.atan2(dz,dx);e.cd-=dt;e.ru=!me.dead&&d>(e.ru?10:17);
let ma=ta,sp=0;if(e.ru){const q=chaseT(e,d,dt);ma=Math.atan2(q[1]-e.z,q[0]-e.x);sp=e.sp;const px=e.x+Math.cos(ma)*1.3,pz=e.z+Math.sin(ma)*1.3;if(water(px,pz)||solidC(Math.floor(px/T),Math.floor(pz/T)))sp=0}
e.a+=cl(ang(ma-e.a),-1,1)*8*dt;const k=1-Math.exp(-10*dt);e.vx+=(Math.cos(e.a)*sp-e.vx)*k;e.vz+=(Math.sin(e.a)*sp-e.vz)*k;
if(e.cd<=0&&d<38&&!me.dead){const j=(R()-.5)*(e.ru?.3:.14),o=new THREE.Mesh(sg,OM);o.scale.setScalar(.5);o.position.set(e.x+Math.cos(e.a)*.8,1.4,e.z+Math.sin(e.a)*.8);sc.add(o);B.push({o,vx:Math.cos(ta+j)*24,vz:Math.sin(ta+j)*24,l:2,of:1});e.cd=(1.3+R()*.9)*(e.ru?1.5:1)}}
/* ===== Airstrike: a player nobody can reach (island, walled-in spot, standing still) gets bombed =====
   After a while without taking damage a bomber helicopter flies over and drops bombs on a red marker that fills up before the blast. The aim only partly leads a moving target, so keeping moving fast dodges them. */
const BCG=new THREE.CylinderGeometry(1,1,.06,20),BMO=new THREE.MeshBasicMaterial({color:'#ef4444',transparent:true,opacity:.22,depthWrite:false}),BMI=new THREE.MeshBasicMaterial({color:'#ef4444',transparent:true,opacity:.55,depthWrite:false}),BR=6.5,BT=1.3;
function airStep(dt){if(me!==aMe){aMe=me;aHp=me.hp;aPv=pv}if(me.hp<aHp-.01||pv<aPv-.01)calm=0;aHp=me.hp;aPv=pv;calm+=dt;bmCd-=dt;
if(time>25&&calm>cl(24-lvl()*1.6,9,24)&&bmCd<=0&&fzT<=0&&!me.dead&&!E.some(e=>e.bm)){spBomber();bmCd=14}
for(const b of BOM){b.t+=dt;const f=Math.min(1,b.t/BT);b.o.position.set(b.x0+(b.x-b.x0)*f,b.y0*(1-f*f),b.z0+(b.z-b.z0)*f);b.o.rotation.y+=dt*6;b.m.children[1].scale.set(BR*f,1,BR*f);if(b.t>=BT)bombHit(b)}
BOM=BOM.filter(b=>b.t<BT)}
function spBomber(){const zf=cl(80/S.zm,1,1.5),an=R()*2*PI,d=85*zf,x=me.x+Math.cos(an)*d,z=me.z+Math.sin(an)*d,a=Math.atan2(me.z-z,me.x-x),h=body('heli',x,z,{bm:1,fly:1,sp:26,hp:1e9,w:3,l:5,m:1,col:'#7a1f1f',a});h.vx=Math.cos(a)*26;h.vz=Math.sin(a)*26;h.age=0;h.nb=0;h.bc=1;toast('⚠ 💣','#ef4444')}
function aiBomb(e,dt){e.age+=dt;e.bc-=dt;const sp=Math.hypot(me.vx,me.vz),ha=sp>3?Math.atan2(me.vz,me.vx):me.a;
if(!e.out){const tx=me.x+Math.cos(ha)*sp*.5,tz=me.z+Math.sin(ha)*sp*.5,dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);e.a+=cl(ang(Math.atan2(dz,dx)-e.a),-1,1)*2.2*dt;const s=d<22?e.sp*.65:e.sp;e.vx=Math.cos(e.a)*s;e.vz=Math.sin(e.a)*s;
if(d<26&&e.bc<=0&&!me.dead){dropBomb(e,me.x+me.vx*BT*.55+(R()-.5)*3,me.z+me.vz*BT*.55+(R()-.5)*3);e.bc=1.4+R()*.6;e.nb++}
if(e.nb>=4+Math.floor(lvl()/2)||e.age>18)e.out=1}
else{e.vx=Math.cos(e.a)*e.sp;e.vz=Math.sin(e.a)*e.sp;if(Math.hypot(me.x-e.x,me.z-e.z)>130||e.age>40){e.dead=1;rmE(e)}}}
function dropBomb(e,x,z){const o=new THREE.Mesh(CB,MX('#1f2430')),m=new THREE.Group(),a=new THREE.Mesh(BCG,BMO),b=new THREE.Mesh(BCG,BMI);a.scale.set(BR,1,BR);b.scale.set(.01,1,.01);m.add(a,b);m.position.set(x,.1,z);o.scale.set(.9,1.5,.9);sc.add(o,m);
BOM.push({o,m,x,z,x0:e.x,z0:e.z,y0:e.alt||9,t:0})}
function bombHit(b){sc.remove(b.o,b.m);boom(b.x,b.z,46,1);shake=Math.max(shake,10);
for(const o of E){if(o.fly||o.dead||o.sk)continue;const d=Math.hypot(o.x-b.x,o.z-b.z);if(d>BR+o.r)continue;if(o===me){if(me.k==='man')hurt(2);else dmg(me,26*cl(1.2-d/BR,.3,1))}else dmg(o,45)}}
