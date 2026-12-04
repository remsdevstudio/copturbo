/* Copturbo — Effects and side gameplay: smoke, destruction, dust, bills, building transparency */
let shake=0;const SM=[0,1,2].map(i=>new THREE.MeshBasicMaterial({color:['#cfcfcf','#333','#ff8a00'][i],transparent:true,opacity:i<2?.6:.9,depthWrite:false}));
/* altitude of flying vehicles: 9 by default, rises above rooftops (footprint + predicted path) */
function roofH(x,z){const cx=Math.floor(x/T),cz=Math.floor(z/T);return solidC(cx,cz)?topH(cx,cz):0}
function flyAlt(e,dt){const la=cl((e.sp||22)*.9,8,40),ux=Math.cos(e.a),uz=Math.sin(e.a);let hh=roofH(e.x,e.z);
for(const[ox,oz]of[[4,0],[-4,0],[0,4],[0,-4],[3,3],[-3,3],[3,-3],[-3,-3]])hh=Math.max(hh,roofH(e.x+ox,e.z+oz));
for(let k=1;k<=4;k++)hh=Math.max(hh,roofH(e.x+ux*la*k/4,e.z+uz*la*k/4));
for(const q of[-.6,.6]){const c=Math.cos(q),s=Math.sin(q),vx=ux*c-uz*s,vz=ux*s+uz*c;hh=Math.max(hh,roofH(e.x+vx*la*.7,e.z+vz*la*.7))}
if(me&&!me.dead){const dx=me.x-e.x,dz=me.z-e.z,dd=Math.hypot(dx,dz);if(dd>1){const L=Math.min(dd,la);for(let k=1;k<=3;k++)hh=Math.max(hh,roofH(e.x+dx/dd*L*k/3,e.z+dz/dd*L*k/3))}}
const tg=hh>0?Math.max(9,hh+3.5):9;if(e.alt===undefined)e.alt=tg;const d=tg-e.alt,v=d>0?30:10;e.alt+=cl(d*(d>0?5:1.5),-v,v)*dt}
function smoke(e,dt){if(e.k==='man'||e.dead||e.sk)return;const f=e.hp/e.mx;if(f>.7)return;e.sm=(e.sm||0)+dt*(.7-f)*55;
while(e.sm>=1&&F.length<260){e.sm--;const o=PM(sg,SM[f<.4?1:0]),c=Math.cos(e.a),s=Math.sin(e.a);o.position.set(e.x+c*e.l*.3+R()-.5,e.fly?(e.alt||9):1.2,e.z+s*e.l*.3+R()-.5);o.scale.setScalar(.6+(.7-f)*1.5);F.push({o,vx:e.vx*.3+R()-.5,vy:2+R()*2,vz:e.vz*.3+R()-.5,l:1.2,sm:1});
if(f<.2&&R()<.5){const q=PM(sg,SM[2]);q.position.copy(o.position);q.scale.setScalar(.5);F.push({o:q,vx:0,vy:3,vz:0,l:.5,sm:1})}}
if(e.sm>=1)e.sm=0}
function die(e){e.dead=1;rmE(e);boom(e.x,e.z,e.fly?30:e.of?8:22,e.fly?e.alt||9:1,e.col);if(e.en||e.of){score+=e.pt;if(!dm){RS.kp+=e.pt;RS.kl++}}
if(e.bx)blast(e);if(e===me)bigBoom(e)}
const DM=['#bdb8aa','#c9a86a'].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.75,depthWrite:false}));
function dust(e,dt){if(e.k==='man'||e.fly||e.sk||e.dead||!me)return;const sp=Math.hypot(e.vx,e.vz);if(sp<14||Math.abs(e.x-me.x)>50||Math.abs(e.z-me.z)>50)return;
const c=Math.cos(e.a),s=Math.sin(e.a),vl=-e.vx*s+e.vz*c,on=road(Math.floor(e.x/T),Math.floor(e.z/T));
const sl=1-(e.gs===undefined?1:e.gs);e.dd=(e.dd||0)+dt*((sp-13)*1.5+Math.abs(vl)*2.5+sl*45)*(on?.6:1.3);
while(e.dd>=1){e.dd--;if(F.length>300)continue;const sd=R()<.5?-1:1,b=-e.l*.32,q=sd*e.w*.45,o=PM(sg,sl>.35?SM[0]:DM[on?0:1]),s0=.5+R()*.4+sl*.5;
o.position.set(e.x+c*b-s*q,.3,e.z+s*b+c*q);o.rotation.y=R()*PI;o.scale.setScalar(s0);const l=.45+R()*.4;
F.push({o,vx:e.vx*.15+(R()-.5)*1.6,vy:.6+R()*1.2,vz:e.vz*.15+(R()-.5)*1.6,l,l0:l,s0,d:1})}}
const BG=[new THREE.BoxGeometry(1.7,.08,1),new THREE.BoxGeometry(1.4,.1,.75),new THREE.BoxGeometry(.4,.12,.4)],BLM=[new THREE.MeshBasicMaterial({color:'#15803d'}),new THREE.MeshBasicMaterial({color:'#22c55e'})],GRN=new THREE.MeshBasicMaterial({color:0x4ade80});
function mkBill(x,z){const g=new THREE.Group();for(let i=0;i<3;i++){const o=new THREE.Mesh(BG[i],BLM[i==1?1:0]);o.position.y=i*.03;g.add(o)}g.position.set(x,.55,z);sc.add(g);BL.push({o:g,x,z,p:R()*7})}
function spBill(){const zf=cl(80/S.zm,1,1.5);for(let t=0;t<8;t++){const an=R()*7,d=20+R()*80*zf,rx=me.x+Math.cos(an)*d,rz=me.z+Math.sin(an)*d,hz=R()<.5;let x,z;
if(hz){z=Math.round(rz/(6*T))*6*T+2+R()*(T-4);x=rx}else{x=Math.round(rx/(6*T))*6*T+2+R()*(T-4);z=rz}
const dd=Math.hypot(x-me.x,z-me.z);if(dd<18||dd>110*zf)continue;const n=2+Math.floor(R()*3),dr=R()<.5?1:-1;
for(let i=0;i<n;i++){const bx=hz?x+i*3.2*dr:x,bz=hz?z:z+i*3.2*dr;if(!water(bx,bz))mkBill(bx,bz)}return}}
function pop(x,z,mt=GRN){for(let i=0;i<8;i++){const o=PM(pg,mt),a=R()*7,v=2+R()*3;o.position.set(x,.6,z);o.scale.setScalar(.5);F.push({o,vx:Math.cos(a)*v,vy:4+R()*3,vz:Math.sin(a)*v,l:.5})}}
/* explosion particles (f.fb): drag, gravity (g<0 = buoyancy), bounce on the ground, stepped fire palette, shrink at end of life */
function fbStep(f,dt){const o=f.o,p=1-f.l/f.l0,k=Math.exp(-f.dr*dt);f.vx*=k;f.vz*=k;f.vy=f.vy*k-f.g*dt;let y=o.position.y+f.vy*dt;if(y<.25){y=.25;f.vy=-f.vy*.35;f.vx*=.8;f.vz*=.8}o.position.y=y;
if(f.db)o.scale.setScalar(f.s0*cl((1-p)/.25,0,1));
else{const u=cl((p-.55)/.45,0,1);o.scale.setScalar(f.s0*(.5+.9*Math.sqrt(Math.min(1,p/.45)))*(1-u*u));const n=FBC.length-1;o.c.copy(FBC[Math.round(cl(p*f.cm+(f.o0||0),0,1)*n)])}}
/* score for ramming another vehicle: proportional to the impact force (relative speed x reduced mass, f). Only the player's collisions count,
   with a short cooldown per vehicle so a sustained contact is not counted every frame */
function collPts(a,b,f){if(!(f>2)||dm||!me||me.dead||me.k==='man'||(a!==me&&b!==me))return;const o=a===me?b:a;if(o.k==='man'||time-(o.cp||-9)<.3)return;o.cp=time;const p=Math.min(150,Math.round((f-2)*2));if(p<1)return;score+=p;RS.cp+=p;$('sc').animate([{transform:'scale(1.35)',color:'#ffd60a'},{transform:'scale(1)',color:'#fff'}],{duration:250});if(p>=30)toast('+'+p+' CRASH','#ffd60a')}
/* collision sparks: small bright voxels thrown out of the contact point, bouncing on the ground (im = impact speed) */
const SPM=['#ffffff','#fff1a8','#ffc926','#ff7b00'].map(c=>new THREE.MeshBasicMaterial({color:c}));
function sparks(x,z,im){if(F.length>600)return;const n=Math.min(16,Math.round(3+im*.9));for(let i=0;i<n;i++){const o=PM(pg,SPM[i%4]),a=R()*2*PI,s=3+R()*Math.min(12,im*.8);o.position.set(x,.5+R()*.6,z);o.scale.setScalar(1);F.push({o,vx:Math.cos(a)*s,vy:2+R()*5,vz:Math.sin(a)*s,l:.25+R()*.35,fb:1,db:1,dr:1.2,g:26,s0:.35+R()*.4})}}
let dyt=0;
function fire(x,z,n){for(let i=0;i<n;i++){const o=PM(sg,SM[i%4?2:1]),a=R()*7,v=R()*4;o.position.set(x+Math.cos(a)*v*.3,1+R()*1.5,z+Math.sin(a)*v*.3);o.scale.setScalar(1.5+R()*2);F.push({o,vx:Math.cos(a)*v,vy:2+R()*5,vz:Math.sin(a)*v,l:1+R()*1.5,sm:1})}}
function bigBoom(e){st='dying';dyt=0;shake=Math.max(shake,12);boom(e.x,e.z,80);fire(e.x,e.z,16)}
function blast(e){shake=Math.max(shake,16);boom(e.x,e.z,100);fire(e.x,e.z,26);for(const o of E){if(o===e||o.dead||o.fly)continue;const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);if(d<14){const f=1-d/14;dmg(o,f*160);o.vx+=dx/(d||1)*f*25/o.m;o.vz+=dz/(d||1)*f*25/o.m}}}
function enter(c){if(!c.pe){c.pe=1;if(!dm)RS.stl++}me.dead=1;rmE(me);E=E.filter(x=>x!==me);me=c;me.ai=0;me.en=0;me.hc=0}
const DOTS=[...Array(40)].map(()=>{const o=new THREE.Mesh(CB,new THREE.MeshBasicMaterial({color:0xffffff}));o.scale.setScalar(.28);o.visible=false;sc.add(o);return o});
function fade(dt){if(!me)return;const px=me.x,pz=me.z,py=1,mg=3.5,tp=S.view==='top';for(const g of cells.values()){const b=g.userData.b;if(!b)continue;
const lo=Math.max(b.x0-mg-px,b.z0-mg-pz,-py),hi=Math.min(b.x1+mg-px,b.z1+mg-pz,b.H-py),mt=b.mat;mt.opacity+=((!tp&&hi>Math.max(lo,0)?.12:1)-mt.opacity)*Math.min(1,dt*8);const tr=mt.opacity<.99;mt.transparent=tr;mt.depthWrite=!tr}}
function updLine(){const t=me&&me.k==='man'&&me.tg&&!me.tg.dead?me.tg:null,dx=t?t.x-me.x:0,dz=t?t.z-me.z:0,d=Math.hypot(dx,dz)||1;DOTS.forEach((o,i)=>{const q=i*1.2+(time*3)%1.2;o.visible=!!t&&q<d;if(o.visible)o.position.set(me.x+dx/d*q,.5,me.z+dz/d*q)})}
