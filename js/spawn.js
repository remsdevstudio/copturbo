/* Police Road — Initialisation d'une partie, apparition des civils et des ennemis, policiers à pied */
function setup(){for(const e of E)rmE(e);for(const b of B)sc.remove(b.o);for(const f of F)sc.remove(f.o);for(const b of BL)sc.remove(b.o);for(const c of CR)sc.remove(c.o,c.beam,c.mark);CR=[];fzT=shT=0;runB=1;supT=14;E=[];B=[];F=[];BL=[];score=0;time=0;pv=5;pvi=0;hi=0;
const v=V[S.car];me=body('car',T/2,T/2,{sp:v.sp,hp:v.hp,w:v.w,l:v.l,m:v.m,col:COLS[S.col],st:S.car,ac:v.ac,tn:v.tn,bx:v.bx});for(let i=0;i<16;i++)spCiv(25,80);for(let i=0;i<3;i++)spBill();camp.set(me.x,0,me.z);sync(me.x,me.z,1e9)}
function spCiv(d0,d1){for(let t=0;t<8;t++){const an=R()*7,d=d0+R()*(d1-d0),rx=me.x+Math.cos(an)*d,rz=me.z+Math.sin(an)*d,hz=R()<.5,dir=R()<.5?1:-1,pk=R()<.5,ln=pk?(dir>0?.88:.12):(dir>0?.7:.3);let x,z,a;
if(hz){z=Math.round(rz/(6*T))*6*T+ln*T;x=rx;a=dir>0?0:PI}else{x=Math.round(rx/(6*T))*6*T+ln*T;z=rz;a=dir>0?PI/2:-PI/2}
if(water(x,z)||E.some(e=>Math.hypot(e.x-x,e.z-z)<6)||Math.hypot(x-me.x,z-me.z)<d0)continue;const vk=pickV(),vv=V[vk],c=body('civ',x,z,{a,sp:vv.sp*.9,hp:vv.hp*.5,w:vv.w,l:vv.l,m:vv.m,ac:vv.ac,tn:vv.tn,bx:vv.bx,st:vk,col:COLS[Math.floor(R()*8)],ai:pk?'park':'drive',a0:a,cr:9+R()*5});if(!pk){c.vx=Math.cos(a)*c.cr;c.vz=Math.sin(a)*c.cr}return}}
function spEn(){const zf=cl(80/S.zm,1,1.5),L=lvl(),n=Math.min(18,2+Math.floor(L*1.6)),en=E.filter(e=>e.en&&!e.halt),cn=k=>en.filter(e=>e.k===k).length;if(en.length>=n)return;
const w=(t,f)=>score<t?0:Math.min(f,.7+(score-t)/400*f),P=[['police',Math.max(1.5,4-score/700)],['swat',w(TH.swat,3)],['humvee',w(TH.army,2.5)],['heli',cn('heli')<4?w(TH.heli,1.5):0],['tank',cn('tank')<3?w(TH.tank,1.5):0],['ufo',w(TH.ufo,1.5)]];
let r=R()*P.reduce((a,q)=>a+q[1],0),k='police';for(const q of P){r-=q[1];if(r<=0){k=q[0];break}}
for(let t=0;t<12;t++){const an=R()*7,d=(70+R()*20)*zf,x=me.x+Math.cos(an)*d,z=me.z+Math.sin(an)*d;if(TY[k].fly||road(Math.floor(x/T),Math.floor(z/T))&&!water(x,z)){body(k,x,z,Object.assign({en:1,a:an+PI},TY[k]));return}}}
const OM=new THREE.MeshBasicMaterial({color:'#ffd60a'});
function dismount(e){e.halt=1;e.vx*=.3;e.vz*=.3;for(const s of[-1,1]){const a=e.a+s*PI/2,r=e.w/2+1.1;body('man',e.x+Math.cos(a)*r,e.z+Math.sin(a)*r,{a:e.a,l:.1,w:1,m:.2,hp:12,sp:7,col:'#1d4ed8',of:1,pt:15,cd:.6+R()})}}
function aiOff(e,dt){const dx=me.x-e.x,dz=me.z-e.z,d=Math.hypot(dx,dz),ta=Math.atan2(dz,dx);e.a+=cl(ang(ta-e.a),-1,1)*6*dt;e.vx*=Math.exp(-8*dt);e.vz*=Math.exp(-8*dt);e.cd-=dt;
if(e.cd<=0&&d<38&&!me.dead){const j=(R()-.5)*.14,o=new THREE.Mesh(sg,OM);o.scale.setScalar(.5);o.position.set(e.x+Math.cos(e.a)*.8,1.4,e.z+Math.sin(e.a)*.8);sc.add(o);B.push({o,vx:Math.cos(ta+j)*24,vz:Math.sin(ta+j)*24,l:2,of:1});e.cd=1.3+R()*.9}}
