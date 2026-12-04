/* Copturbo — Global game state, entity creation, explosions, splashes, driver ejection */
let E=[],B=[],F=[],BL=[],me,st='menu',score=0,time=0,near=null,keys={},camp=new THREE.Vector3();
const K=(...n)=>n.some(x=>keys[x]),lvl=()=>Math.min(10,1+Math.floor(score/450)),TH={swat:500,army:1000,heli:1350,tank:2700,ufo:4050};
function body(k,x,z,o){const e=Object.assign({k,x,z,a:0,vx:0,vz:0,hc:0,cd:1,bk:0,stk:0,m:1,w:2.2,l:4.6,hp:40,col:'#fff',sp:28},o);if(e.k!=='man'&&!e.sup)e.hp*=2;e.mx=e.hp;e.r=Math.max(.5,e.w*.52);e.mesh=mkMesh(k,e.col,e.l,e.w,e.st);E.push(e);return e}
/* voxel explosion: flash, stepped-palette fireball, tumbling chunks (tinted with the vehicle colour), ground shockwave ring, rising smoke. n = size (8 = pedestrian, 22 = car, 80-100 = big blast) */
const FBC=['#ffffff','#fff1a8','#ffc926','#ff7b00','#d13a0a','#6b1c0a','#2b2b2b'].map(c=>new THREE.Color(c)),FBM=new THREE.MeshBasicMaterial({color:'#fff'}),DBM=['#1c1c1c','#3a3a3a','#ff7b00','#8a2a10'].map(c=>new THREE.MeshBasicMaterial({color:c}));
function boom(x,z,n,y=1,col){const r=Math.sqrt(n/22),r6=Math.pow(r,.6),nf=Math.min(70,Math.round(n)),nd=Math.round(n*.5),ns=Math.round(n*.35),nr=Math.round(14+12*r),P=(g,m,px,py,pz,s)=>{const o=PM(g,m);o.position.set(px,py,pz);o.scale.setScalar(s);return o};
if(me){const d=Math.hypot(x-me.x,z-me.z);shake=Math.max(shake,n*.08*cl(1-d/60,0,1))}
F.push({o:P(sg,FBM,x,y+.6*r,z,1),vx:0,vy:0,vz:0,l:.14,fb:1,dr:0,g:0,s0:5*r6,cm:.25});
for(let i=0;i<nf;i++){const u=R()*2-1,a=R()*2*PI,q=Math.sqrt(1-u*u),s=(2+R()*7)*r6,o0=.12+.42*R();F.push({o:P(sg,FBM,x+Math.cos(a)*q*.3*r,y+.5+Math.abs(u)*.4*r,z+Math.sin(a)*q*.3*r,1),vx:Math.cos(a)*q*s,vy:Math.max(u,-.1)*s+1.5,vz:Math.sin(a)*q*s,l:.5+R()*.55,fb:1,dr:2.2,g:-3,s0:(1.1+R()*1.5)*r6,cm:.95-o0,o0})}
for(let i=0;i<nd;i++){const a=R()*2*PI,s=(3+R()*10)*r6;F.push({o:P(sg,i%3==0&&col?MX(col):DBM[i%4],x,y+.4,z,1),vx:Math.cos(a)*s,vy:(6+R()*9)*Math.sqrt(r),vz:Math.sin(a)*s,l:1+R()*.9,fb:1,db:1,dr:.6,g:28,s0:.5+R()*.7})}
if(y<3)for(let i=0;i<nr;i++){const a=i/nr*2*PI+R()*.2,s=(15+R()*5)*r;F.push({o:P(sg,FBM,x,.25,z,1),vx:Math.cos(a)*s,vy:0,vz:Math.sin(a)*s,l:.45,fb:1,dr:3.2,g:0,s0:.8*r6,cm:.7,o0:.3})}
for(let i=0;i<ns;i++){F.push({o:P(sg,SM[i%5==0?2:i%3?0:1],x+(R()-.5)*2*r,y+.5+R()*r,z+(R()-.5)*2*r,.4*r6),vx:(R()-.5)*3*r,vy:2.5+R()*3,vz:(R()-.5)*3*r,l:1+R()*.7,sm:1})}}
const SPL=new THREE.MeshBasicMaterial({color:0x9ad1ff});
function splash(x,z,n){for(let i=0;i<n;i++){const o=PM(pg,SPL),a=R()*7,v=2+R()*5;o.position.set(x,0,z);F.push({o,vx:Math.cos(a)*v,vy:5+R()*6,vz:Math.sin(a)*v,l:.8+R()*.4})}}
function shore(x,z){const cx=Math.floor(x/T),cz=Math.floor(z/T);let best=null,bd=1e9;for(let i=cx-12;i<=cx+12;i++)for(let j=cz-12;j<=cz+12;j++){if(bio(i,j)==3||solidC(i,j))continue;const d=Math.hypot(cl(x,i*T,i*T+T)-x,cl(z,j*T,j*T+T)-z);if(d<bd){bd=d;best=[cl(x,i*T+2,i*T+T-2),cl(z,j*T+2,j*T+T-2)]}}return best}
function eject(c){c.ai=0;c.pe=1;me=body('man',c.x,c.z,{a:c.a,l:.1,w:1,r:.5,m:.2,hp:20,sp:7,col:'#e63946'})}
