/* Police Road — Hélicoptère de ravitaillement, caisses bonus, bonus temporaires et notifications */
/* ===== Hélicoptère de ravitaillement + caisses bonus ===== */
let CR=[],fzT=0,shT=0,runB=1,supT=14;
const BEAM=new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.3,depthWrite:false}),GLD=new THREE.MeshBasicMaterial({color:0xffd60a}),ICE=new THREE.MeshBasicMaterial({color:0x9be7ff,transparent:true,opacity:.45,depthWrite:false}),
SHM=new THREE.Mesh(CB,new THREE.MeshBasicMaterial({color:0x4cc9ff,transparent:true,opacity:.3,depthWrite:false}));SHM.visible=false;sc.add(SHM);
const ARW=(()=>{const P=[],N=[],C=[],a=new THREE.Color('#ffd60a'),b=new THREE.Color('#111111'),u=.6,cs=[[-3,0],[-2,0],[-1,0],[0,0],[1,-2],[1,-1],[1,0],[1,1],[1,2],[2,-1],[2,0],[2,1],[3,0]];
for(const[x,z]of cs)boxF(P,N,C,x*u,.12,z*u,u*1.5,.2,u*1.5,b);for(const[x,z]of cs)boxF(P,N,C,x*u,.3,z*u,u*.95,.3,u*.95,a);
const m=new THREE.Mesh(mkGeo(P,N,C),new THREE.MeshBasicMaterial({vertexColors:true}));m.visible=false;sc.add(m);return m})();
function toast(t,c){const e=$('tt');e.textContent=t;e.style.color=c||'#fff';e.animate([{opacity:0,top:'100px'},{opacity:1,top:'84px',offset:.1},{opacity:1,top:'84px',offset:.75},{opacity:0,top:'84px'}],{duration:2400})}
function bfHud(){const a=[];if(fzT>0)a.push('❄ '+Math.ceil(fzT)+'s');if(shT>0)a.push('🛡 '+Math.ceil(shT)+'s');if(me.bs)a.push('⚡ +'+me.bs*25+'%');if(me.bh)a.push('🔧 +'+me.bh*50+'%');if(runB>1)a.push('👟 +'+Math.round((runB-1)*100)+'%');
const h=a.map(x=>'<b>'+x+'</b>').join('');if(h!==bfS){bfS=h;$('bf').innerHTML=h}}
function ice(e){const m=new THREE.Mesh(CB,ICE);m.scale.set(Math.max(e.l,1.2)+.4,e.fly?2.8:2.3,Math.max(e.w,1.2)+.4);m.position.y=e.fly?0:1;e.mesh.add(m);e.ice=m}
function unice(e){e.mesh.remove(e.ice);e.ice=null}
function okSpot(x,z){for(const[a,b]of[[0,0],[1.4,1.4],[-1.4,1.4],[1.4,-1.4],[-1.4,-1.4]])if(water(x+a,z+b)||solidC(Math.floor((x+a)/T),Math.floor((z+b)/T)))return 0;return 1}
/* l'hélico apparaît hors écran devant le joueur, vise un point juste devant lui (anticipation) et largue dès qu'il est sur un terrain libre */
function spSup(){const zf=cl(80/S.zm,1,1.5),sp=Math.hypot(me.vx,me.vz),ha=sp>3?Math.atan2(me.vz,me.vx):me.a,an=ha+(R()-.5)*1.4,d=85*zf,x=me.x+Math.cos(an)*d,z=me.z+Math.sin(an)*d,a=Math.atan2(me.z-z,me.x-x),h=body('heli',x,z,{sup:1,fly:1,sp:45,hp:1e9,w:3,l:5,m:1,col:'#ffffff',a});h.vx=Math.cos(a)*45;h.vz=Math.sin(a)*45;h.lo=0;h.age=0}
function aiSup(e,dt){e.age=(e.age||0)+dt;
if(!e.dr){const sp=Math.hypot(me.vx,me.vz),ha=sp>3?Math.atan2(me.vz,me.vx):me.a,dd=Math.max(12,sp*1.1),ta=ha+(e.lo||0),dx=me.x+Math.cos(ta)*dd-e.x,dz=me.z+Math.sin(ta)*dd-e.z,d=Math.hypot(dx,dz);
e.a+=cl(ang(Math.atan2(dz,dx)-e.a),-1,1)*6*dt;e.vx=Math.cos(e.a)*e.sp;e.vz=Math.sin(e.a)*e.sp;
if(d<9){if(okSpot(e.x,e.z)&&Math.hypot(e.x-me.x,e.z-me.z)>8){e.dr=1;e.age=0;dropCrate(e.x,e.z)}else e.lo=(R()-.5)*3.2}
else if(e.age>25){e.dead=1;rmE(e);supT=10}}
else if(e.age>12||Math.hypot(me.x-e.x,me.z-e.z)>130){e.dead=1;rmE(e)}}
function dropCrate(x,z){const o=new THREE.Group(),bx=(c,sx,sy,sz,px,py,pz,P)=>{const m=new THREE.Mesh(CB,MX(c));m.scale.set(sx,sy,sz);m.position.set(px,py,pz);(P||o).add(m);return m};
bx('#c58a3d',1.6,1.6,1.6,0,0,0).castShadow=true;bx('#7a4f1f',1.7,.25,1.7,0,.45,0);bx('#7a4f1f',1.7,.25,1.7,0,-.45,0);bx('#ffd60a',.55,.12,.55,0,.85,0);
const par=new THREE.Group();bx('#f5f5f5',3,.35,3,0,3.4,0,par);bx('#e63946',1,.4,3,0,3.4,0,par);for(const[a,b]of[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])bx('#dddddd',.06,2.4,.06,a,2,b,par);o.add(par);o.position.set(x,8,z);sc.add(o);
const beam=new THREE.Mesh(CB,BEAM),mark=new THREE.Mesh(CB,BEAM);beam.scale.set(.5,16,.5);beam.position.set(x,8,z);mark.scale.set(3,.05,3);mark.position.set(x,.08,z);sc.add(beam,mark);
CR.push({o,par,beam,mark,x,z,land:0,t:999});toast('📦 LARGAGE !','#ffd60a')}
function supStep(dt){fzT=Math.max(0,fzT-dt);shT=Math.max(0,shT-dt);supT-=dt;
if(supT<=0){supT=32+R()*28;if(!E.some(e=>e.sup)&&CR.length<2)spSup()}
for(const c of CR){c.beam.scale.x=c.beam.scale.z=.45+Math.sin(time*6)*.15;c.mark.visible=Math.floor(time*3)%2===0;
if(!c.land){c.o.position.y-=7*dt;if(c.o.position.y<=.8){c.o.position.y=.8;c.land=1;c.par.visible=false;c.t=40;shake=Math.max(shake,2)}}
else{c.t-=dt;c.o.visible=c.t>6||Math.floor(time*8)%2===0;c.o.rotation.y+=dt*.8;if(!me.dead&&Math.hypot(me.x-c.x,me.z-c.z)<me.r+2){bonus(c);c.t=0}}
if(Math.hypot(me.x-c.x,me.z-c.z)>170)c.t=0;if(c.t<=0)sc.remove(c.o,c.beam,c.mark)}
CR=CR.filter(c=>c.t>0)}
function cash(n){S.money+=n;save();$('mo').animate([{transform:'scale(1.4)',color:'#4ade80'},{transform:'scale(1)',color:'#fff'}],{duration:250})}
function bonus(c){pop(c.x,c.z,GLD);const mn=me.k==='man',o=['cash','run','frz','shd'];if(!mn)o.push('spd','sol');if(!me.sw)o.push('veh');let k=o[Math.floor(R()*o.length)];
if(k==='run'&&runB>=1.5||k==='spd'&&(me.bs||0)>=2||k==='sol'&&(me.bh||0)>=2)k='cash';
if(k==='cash'){cash(50);toast('💵 +50 $','#4ade80')}
else if(k==='run'){runB=Math.round((runB+.25)*100)/100;toast('👟 COURSE +25 %','#fde047')}
else if(k==='spd'){me.bs=(me.bs||0)+1;me.sp*=1.25;toast('⚡ VITESSE VÉHICULE +25 %','#fde047')}
else if(k==='sol'){me.bh=(me.bh||0)+1;me.mx0=me.mx0||me.mx;const a=me.mx0*.5;me.mx+=a;me.hp+=a;toast('🔧 SOLIDITÉ +50 %','#fde047')}
else if(k==='frz'){fzT=10;toast('❄ POLICE GELÉE 10 s','#9be7ff')}
else if(k==='shd'){shT=20;toast('🛡 BOUCLIER 20 s','#4cc9ff')}
else{const vk=VKS[Math.floor(R()*VKS.length)],v=V[vk],n=body('car',me.x,me.z,{a:me.a,sp:v.sp,hp:v.hp,w:v.w,l:v.l,m:v.m,col:COLS[Math.floor(R()*8)],st:vk,ac:v.ac,tn:v.tn,bx:v.bx});if(!mn){n.vx=me.vx;n.vz=me.vz}enter(n);toast('🚗 VÉHICULE ALÉATOIRE','#fde047')}}
