/* Police Road — IA de la police : visibilité directe, recherche de chemin A*, poursuite et évitement des murs */
/* ===== Poursuite intelligente : visibilité directe + A* sur la grille de cellules ===== */
const cellCost=(cx,cz)=>solidC(cx,cz)?0:water(cx*T+1,cz*T+1)?6:road(cx,cz)?1:1.5;
function los(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz);if(d<1)return true;const n=Math.ceil(d/3),ux=-dz/d*1.6,uz=dx/d*1.6;for(let i=1;i<=n;i++){const t=i/n,x=x0+dx*t,z=z0+dz*t;for(const k of[0,-1,1])if(solidC(Math.floor((x+ux*k)/T),Math.floor((z+uz*k)/T)))return false}return true}
function findPath(x0,z0,x1,z1){const sx=Math.floor(x0/T),sz=Math.floor(z0/T),gx=Math.floor(x1/T),gz=Math.floor(z1/T);if(sx===gx&&sz===gz)return null;
const Rr=Math.min(16,Math.ceil(Math.hypot(gx-sx,gz-sz))+6),K=(x,z)=>x+','+z,g=new Map(),from=new Map(),open=[],
hf=(x,z)=>{const a=Math.abs(x-gx),b=Math.abs(z-gz);return Math.max(a,b)+.414*Math.min(a,b)},
push=it=>{open.push(it);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}},
pop=()=>{const top=open[0],last=open.pop();if(open.length){open[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<open.length&&open[l][0]<open[m][0])m=l;if(r<open.length&&open[r][0]<open[m][0])m=r;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m}}return top};
g.set(K(sx,sz),0);push([hf(sx,sz),sx,sz,0]);let n=0,ok=0;
while(open.length&&n++<900){const[,cx,cz,gc]=pop();if(gc>g.get(K(cx,cz))+1e-9)continue;if(cx===gx&&cz===gz){ok=1;break}
for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;if(Math.abs(nx-sx)>Rr||Math.abs(nz-sz)>Rr)continue;const c=cellCost(nx,nz);if(!c)continue;
if(dx&&dz&&(!cellCost(cx+dx,cz)||!cellCost(cx,cz+dz)))continue;const ng=gc+(dx&&dz?1.414:1)*c,k=K(nx,nz);if(ng<(g.has(k)?g.get(k):1e9)){g.set(k,ng);from.set(k,[cx,cz]);push([ng+hf(nx,nz),nx,nz,ng])}}}
if(!ok)return null;const path=[];let c=[gx,gz];while(c&&!(c[0]===sx&&c[1]===sz)){path.push([c[0]*T+T/2,c[1]*T+T/2]);c=from.get(K(c[0],c[1]))}path.reverse();if(path.length)path[path.length-1]=[x1,z1];return path}
/* point visé par une voiture ennemie : le joueur (avec anticipation) si visible, sinon le prochain point du chemin */
function chaseT(e,d,dt){if(los(e.x,e.z,me.x,me.z)){e.path=null;const tl=cl(d/(e.sp+10),0,1.2);return[me.x+me.vx*tl,me.z+me.vz*tl,1]}
e.pT=(e.pT||0)-dt;if(!e.path||e.pT<=0){e.pT=.45+R()*.2;e.path=findPath(e.x,e.z,me.x,me.z);e.pi=0}
const P=e.path;if(!P||!P.length)return[me.x,me.z,0];
let b=-1;for(let i=Math.min(P.length-1,e.pi+5);i>=e.pi;i--)if(los(e.x,e.z,P[i][0],P[i][1])){b=i;break}
if(b>=0)e.pi=b;if(e.pi<P.length-1&&Math.hypot(P[e.pi][0]-e.x,P[e.pi][1]-e.z)<6)e.pi++;
return[P[e.pi][0],P[e.pi][1],0]}
function aiE(e,dt){const dx=me.x-e.x,dz=me.z-e.z,d=Math.hypot(dx,dz),ta=Math.atan2(dz,dx);let df=ang(ta-e.a);if(e.halt){drive(e,0,0,1,dt);return}
if(e.shoot){e.cd-=dt;if(e.cd<=0&&d<45){const o=new THREE.Mesh(sg,M(e.k==='ufo'?'#6ee7b7':'#ffd60a'));o.position.set(e.x,e.fly?(e.alt||9)-1:1.5,e.z);sc.add(o);B.push({o,vx:Math.cos(ta)*28,vz:Math.sin(ta)*28,l:2.5,u:e.k==='ufo'});e.cd=e.k==='tank'?2.2:1.1}}
if(e.fly){e.a+=cl(df,-1,1)*2*dt;const s=d<8?e.sp*.4:e.sp;e.vx=Math.cos(e.a)*s;e.vz=Math.sin(e.a)*s;if(d<2.5&&e.hc<=0){e.hc=.8;me.k==='man'?hurt(1):dmg(me,5)}return}
const sv=Math.hypot(e.vx,e.vz),vf=e.vx*Math.cos(e.a)+e.vz*Math.sin(e.a);
let clear=1;if(d>10){const q=chaseT(e,d,dt);clear=q[2];df=ang(Math.atan2(q[1]-e.z,q[0]-e.x)-e.a)}
if(e.dis&&d<16&&sv<9&&clear){if(E.filter(o=>o.of).length<8)dismount(e);else e.dis=0;return}
let thr=Math.abs(df)>1.4?.3:1;if(e.k==='tank'&&d<30&&clear)thr=0;if(e.dis&&d<24)thr=vf>8?-1:.4;
if(Math.hypot(e.vx,e.vz)<1.5&&thr&&d>10){e.stk+=dt;if(e.stk>1){e.bk=1;e.stk=0}}else e.stk=0;
let av=0;if(!(e.bk>0)){const L=7+sv*.5,bl=sd=>{const aa=e.a+sd;return solidC(Math.floor((e.x+Math.cos(aa)*L)/T),Math.floor((e.z+Math.sin(aa)*L)/T))},bL=bl(-.55),bC=bl(0),bR=bl(.55);if(bL)av+=1.2;if(bR)av-=1.2;if(bC&&!bL&&!bR)av+=df>=0?1.2:-1.2;if(bC&&sv>12)thr=Math.min(thr,0)}
if(e.bk>0){e.bk-=dt;thr=-1;df=-df}drive(e,thr,cl(df*2+av,-1,1),0,dt)}
