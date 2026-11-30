/* Copturbo — Scenery: per-biome buildings (7x7 grid of 2-unit voxels per cell) and small props (trees, cacti, rocks, crates...).
   Biomes: 0 city, 1 desert, 2 village, 3 water, 4 forest, 5 snow, 6 industrial, 7 farmland */
const GND=['#6fa05a','#d9b673','#7d8570','#2a7fbf','#4f8a43','#eef2f6','#8d9096','#a6c75d'];
class VG{constructor(){this.m=new Map();this.fv=[];this.t=1}
s(i,k,j,c,a=.06){if(i<0||i>6||j<0||j>6)return;this.m.set(i+','+k+','+j,[i*2-6,k*2+1,j*2-6,2,2,2,jit(c,a)]);if(k+1>this.t)this.t=k+1}
/* hollow walls (w = colour or (k,i,j)=>colour) closed by a full roof layer on top (k1-1) */
box(i0,j0,i1,j1,k0,k1,w,rf,a){for(let k=k0;k<k1;k++)for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const top=k==k1-1;if(!top&&i>i0&&i<i1&&j>j0&&j<j1)continue;this.s(i,k,j,top?rf:typeof w=='function'?w(k,i,j):w,a)}}
ring(i0,j0,i1,j1,k,c,a){for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(i==i0||i==i1||j==j0||j==j1)this.s(i,k,j,c,a)}
/* stepped gable roof (wc = gable-end colour, rc = roof colour, ax = 1: ridge along j) */
gab(i0,j0,i1,j1,k,wc,rc,ax){const A0=ax?j0:i0,A1=ax?j1:i1,B0=ax?i0:j0,B1=ax?i1:j1;for(let t=0;B0+t<=B1-t;t++)for(let a=A0;a<=A1;a++)for(let b=B0+t;b<=B1-t;b++)this.s(ax?b:a,k+t,ax?a:b,(a==A0||a==A1)&&b>B0+t&&b<B1-t?wc:rc)}
v(x,y,z,c,a=.06){this.fv.push([x,y,z,1,1,1,jit(c,a)])}}
/* round tower / silo / chimney made of 1-unit voxels */
function cyl(L,x,z,r,y0,y1,c,cap,band){const q=Math.ceil(r);for(let y=y0;y<y1;y++)for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){const d=Math.hypot(a,b);if(d>r)continue;const top=y==y1-1;if(!top&&d<=r-1.2)continue;L.push([x+a,y+.5,z+b,1,1,1,jit(top?cap:band&&y%band==0?'#9aa0a6':c,.05)])}}
const win=(base,wl='#ffe9a8')=>(k,i,j)=>k%2==1&&(i+j)%2==0?wl:base,CW=['#b8c0c8','#d9d2c3','#9fb3c8','#c4a98a','#a9a9b5','#8fa3b5'],
ac=(g,n,r)=>{if(n>3)g.s(1+(r*10|0)%4,n,1+(r*100|0)%4,'#9aa0a6')},
chimney=(g,i,j,k0,k1,c='#808080')=>{for(let k=k0;k<k1;k++)g.s(i,k,j,c)},
tiers=(g,a,b,n,w,r1,r2)=>{g.box(0,0,6,6,0,a,w,r1);g.box(1,1,5,5,a,b,w,r1);g.box(2,2,4,4,b,n,w,r2)},
cabin=(g,wall,roof,ax,wc)=>{g.box(0,0,6,6,0,3,(k,i,j)=>k==0&&i==3&&j==0?'#3a2414':k==1&&(i==1||i==5)&&j==0?'#ffe9a8':k%2?wall:jit(wall,.1),wall);g.gab(0,0,6,6,3,wc||wall,roof,ax);chimney(g,5,1,3,7)},
barn=(g,wall,roof)=>{g.box(0,0,6,6,0,3,(k,i,j)=>(i==0||i==6)&&(j==0||j==6)?'#f4f4f4':k<2&&j==0&&i>=2&&i<=4?'#f4f4f4':wall,wall);g.gab(0,0,6,6,3,wall,roof,1)},
silos=(g,n,body,cap,band)=>{g.ring(0,0,6,6,0,'#b0b5ba');g.box(2,2,4,4,0,2,'#8d9aa5','#59636d');for(const[x,z]of[[-3,-3],[3,-3],[-3,3],[3,3]])cyl(g.fv,x,z,2.3,0,6+(h(x*7+n,z*3,5)*8|0),body,cap,band)};
const BLD=[
/* 0 city */
[(g,n,r)=>{g.box(0,0,6,6,0,n,win(CW[r*6|0]),'#6b7280');ac(g,n,r)},
(g,n,r)=>{if(n<4)return g.box(0,0,6,6,0,n,win(CW[r*6|0]),'#6b7280');const a=Math.ceil(n*.45),b=Math.ceil(n*.75),w=win(CW[r*6|0]);tiers(g,a,b,n,w,'#5b6570','#454e58');for(let y=0;y<6;y++)g.v(0,n*2+y+.5,0,'#c0c6cc',0)},
(g,n,r)=>{if(n<4)return g.box(0,0,6,6,0,n,win(CW[r*6|0]),'#6b7280');const w=win(CW[r*6|0]);g.box(0,0,6,6,0,2,w,'#4b5560');g.box(0,0,2,6,2,n,w,'#6b7280');g.box(4,0,6,6,2,Math.max(3,Math.ceil(n*.65)),w,'#6b7280')},
(g,n)=>{g.box(0,0,6,6,0,n,(k)=>k%2?'#6fa8d6':'#dfe6ee','#334155');g.box(2,2,4,4,n,n+1,'#9aa7b4','#778899')},
(g,n,r)=>{const w=win(CW[r*6|0]);g.box(0,0,6,6,0,Math.max(1,Math.ceil(n*.4)),w,'#6b7280');g.box(0,0,2,2,0,n,w,'#5b6570');for(let y=0;y<5;y++)g.v(-4,n*2+y+.5,-4,'#c0c6cc',0)},
(g,n)=>{g.box(0,0,6,6,0,n,(k,i,j)=>k%2==1&&(i+j)%2==0?'#2b3a4a':'#b5523b','#555')}],
/* 1 desert */
[(g,n)=>g.box(0,0,6,6,0,n,(k,i,j)=>k%2==1&&(i+j)%2==0?'#6b3a1f':'#c9743a','#a85f2e'),
(g)=>{for(let k=0;k<4;k++)g.box(k,k,6-k,6-k,k,k+1,'#d9b673','#e3c88c');g.v(0,8.5,0,'#f2c230',0)},
(g,n)=>{const w=(k,i,j)=>k>0&&(i+j)%3==0?'#6b3a1f':'#d9a066';g.box(0,0,6,6,0,n,w,'#c98e55');g.box(1,1,4,5,n,n+1,w,'#c98e55');g.box(5,0,6,2,n,n+1,w,'#c98e55')},
(g,n)=>{g.box(0,0,6,6,0,n,(k,i)=>k==0&&i%3==0?'#8a6a3a':'#efe6cf','#d8c9a3');g.box(2,2,4,4,n,n+1,'#2a9db5','#2a9db5');g.s(3,n+1,3,'#2a9db5');for(let k=0;k<n+3;k++)g.s(0,k,0,'#f4f4f4');g.s(0,n+3,0,'#f2c230',0)}],
/* 2 village */
[(g,n)=>g.box(0,0,6,6,0,n,(k,i,j)=>k%2==1&&(i+j)%2==0?'#e9e2c8':'#a9a48f','#6b7a3a'),
(g)=>{g.box(0,0,6,6,0,2,(k,i,j)=>k==0&&i==3&&j==0?'#6b4423':k==0&&(i==1||i==5)&&j==0?'#8fd3ff':'#eadfc4','#eadfc4');g.gab(0,0,6,6,2,'#eadfc4','#a33d2a',0);chimney(g,5,1,3,6)},
(g)=>barn(g,'#a8321f','#4b4f57'),
(g)=>{g.ring(0,0,6,6,0,'#9a9f98');g.box(3,1,6,5,0,3,(k,i,j)=>k==0&&j==1&&i==4?'#6b4423':'#e6dfcd','#e6dfcd');g.gab(3,1,6,5,3,'#e6dfcd','#59616c',0);g.box(0,2,2,4,0,6,'#e6dfcd','#59616c');g.s(1,6,3,'#59616c');g.s(1,7,3,'#59616c');g.v(-4,16.5,0,'#f2c230',0);g.v(-4,17.5,0,'#f2c230',0)}],
[],
/* 4 forest */
[(g)=>cabin(g,'#7a4a2a','#4b2e1a',0),(g)=>cabin(g,'#5d4a37','#2f5d34',1,'#5d4a37'),(g)=>cabin(g,'#8a8f94','#a04030',0)],
/* 5 snow */
[(g)=>cabin(g,'#8b5a2b','#f2f6fa',1,'#8b5a2b'),
(g)=>{g.ring(0,0,6,6,0,'#b9d7e8');const R=[2.9,2.4,1.6,.8];for(let k=0;k<4;k++)for(let i=1;i<=5;i++)for(let j=1;j<=5;j++){const d=Math.hypot(i-3,j-3);if(d<=R[k]&&(d>R[k]-1.1||k==3))g.s(i,k,j,'#d3e9f5',.04)}},
(g)=>{g.box(0,0,6,6,0,2,(k,i,j)=>k==0&&(i+j)%3==0?'#8fc7e0':'#bfe3f2','#e8f4fb');g.box(1,1,5,5,2,4,'#bfe3f2','#e8f4fb');g.box(2,2,4,4,4,6,'#8fc7e0','#e8f4fb');for(let y=0;y<4;y++)g.v(0,12+y+.5,0,'#e8f4fb',0)},
(g)=>cabin(g,'#a67c52','#c0392b',0)],
/* 6 industrial */
[(g,n)=>{const m=Math.min(n,3);g.box(0,0,6,6,0,m,(k,i,j)=>k==0&&j==0&&i>=2&&i<=4?'#2b2f36':i%2?'#98a2ab':'#a7b0b8','#6e7a85');for(let i=0;i<=6;i++)g.s(i,m,3,'#8a96a1')},
(g,n)=>{g.box(0,0,6,6,0,n,win('#8d9aa5','#5aa0d0'),'#59636d');for(const j of[1,3,5])for(let i=1;i<=5;i++)g.s(i,n,j,'#59636d');for(const[x,z]of[[-5,-5],[4,4]])for(let y=0;y<12;y++)cyl(g.fv,x,z,1,n*2+y,n*2+y+1,y%4<2?'#c0392b':'#f5f5f5','#555')},
(g,n)=>silos(g,n,'#d5dade','#c0392b',4),
(g)=>{for(const[j0,j1]of[[0,1],[2,3],[4,6]])for(let i0=0;i0<7;i0+=i0==4?3:2){const i1=Math.min(6,i0==4?6:i0+1),lv=2+(h(i0,j0,8)*2|0);for(let k=0;k<lv;k++){const c=['#c0392b','#2c7da0','#d68910','#27ae60','#7d3c98'][h(i0*3+k,j0+9,6)*5|0];g.box(i0,j0,i1,j1,k,k+1,c,c)}}},
(g,n)=>{g.ring(0,0,6,6,0,'#9aa0a6');for(const[x,z]of[[-3,-3],[3,-3],[-3,3],[3,3]])cyl(g.fv,x,z,2.3,0,4+(h(x,z,7)*4|0),'#e8e8e8','#7f8c8d',0)}],
/* 7 farmland */
[(g)=>barn(g,'#a8321f','#5a5f66'),
(g)=>{g.box(0,0,6,6,0,2,(k,i,j)=>k==0&&i==3&&j==0?'#7a3b2e':k==0&&(i==1||i==5)&&j==0?'#8fd3ff':'#f2ead7','#f2ead7');g.gab(0,0,6,6,2,'#f2ead7','#7a3b2e',1);chimney(g,1,5,3,6,'#9a5a4a')},
(g)=>{g.ring(0,0,6,6,0,'#8a5a2b');cyl(g.fv,-3,-3,2.3,0,10,'#cfd4d8','#c0392b',3);g.box(4,3,5,5,0,2,'#a8321f','#5a5f66');for(const[x,z]of[[1,-4],[3,-4],[2,-2]])for(let a=0;a<2;a++)for(let b=0;b<2;b++)g.v(x+a,.5,z+b,'#d9b64a',.1)},
(g)=>{g.ring(0,0,6,6,0,'#8a5a2b');g.box(2,2,4,4,0,2,'#e8e2d0','#d0c8b0');g.box(3,3,3,3,2,4,'#e8e2d0','#8a5a2b');for(let t=-5;t<=5;t++){g.v(t,9.5+t,2,t%2?'#f4f4f4':'#8a5a2b',0);g.v(t,9.5-t,2,t%2?'#f4f4f4':'#8a5a2b',0)}},
(g)=>g.box(0,0,6,6,0,2,(k,i,j)=>(i+j)%3==0?'#f4f4f4':'#8fdcc0','#bfeadb')]];
function building(cx,cz,b,s){const A=BLD[b],g=new VG();A[s===undefined?Math.floor(h(cx,cz,4)*A.length):s](g,Math.max(2,Math.ceil(bh(cx,cz)/2)),h(cx,cz,3));return{LB:[...g.m.values()],F:g.fv,top:g.t}}
const TOPC=new Map();/* real height of the building of a cell (cached), used by flying units */
function topH(cx,cz){const k=cx+','+cz;let t=TOPC.get(k);if(t===undefined){const B=building(cx,cz,bio(cx,cz));t=B.top*2;for(const v of B.F)t=Math.max(t,v[1]+.5);if(TOPC.size>4000)TOPC.clear();TOPC.set(k,t)}return t}
/* ---- props: each returns the radius (or list of circles [dx,dz,r]) of its collision shape ---- */
const px=(L,x,y,z,c,a=.08)=>L.push([x,y+.5,z,1,1,1,jit(c,a)]),
PRP={
oak:(L,x,z)=>{for(let y=0;y<3;y++)px(L,x,y,z,'#6b4423',.05);for(let y=3;y<5;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(y<4||a==0||c==0)px(L,x+a,y,z+c,'#2f7d32',.12);px(L,x,5,z,'#3a9a3e',.1);return .7},
pine:(L,x,z,tall,snow)=>{px(L,x,0,z,'#5a3a1f',.05);px(L,x,1,z,'#5a3a1f',.05);const R=tall?[2,2,1,1,0,0]:[2,1,1,0];R.forEach((r,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.abs(a)+Math.abs(c)<=r)px(L,x+a,2+k,z+c,snow&&(k%2||!r)?'#f4f8ff':'#2e6b3a',.08)});return .8},
cactus:(L,x,z)=>{for(let y=0;y<4;y++)px(L,x,y,z,'#3f8a3a',.06);px(L,x+1,2,z,'#3f8a3a',.06);px(L,x+1,3,z,'#3f8a3a',.06);px(L,x-1,1,z,'#3f8a3a',.06);px(L,x-1,2,z,'#3f8a3a',.06);return .7},
palm:(L,x,z)=>{for(let y=0;y<5;y++)px(L,x,y,z,'#8b5a2b',.05);for(const[a,c]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]])px(L,x+a,5,z+c,'#2f8f3a',.1);for(const[a,c]of[[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]])px(L,x+a,4,z+c,'#3a9f46',.1);return .6},
rock:(L,x,z,snow)=>{for(let a=0;a<2;a++)for(let c=0;c<2;c++)px(L,x+a,0,z+c,'#8b8d90',.08);px(L,x,1,z,snow?'#f4f8ff':'#9a9c9f',.06);return 1.2},
hay:(L,x,z)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(let y=0;y<2;y++)px(L,x+a,y,z+c,'#d9b64a',.1);px(L,x,2,z,'#e8c95a',.08);return 1.9},
crate:(L,x,z)=>{for(let a=0;a<2;a++)for(let c=0;c<2;c++)for(let y=0;y<2;y++)px(L,x+a,y,z+c,'#a07040',.08);px(L,x,2,z,'#c08a4a',.08);return 1.5},
barrel:(L,x,z)=>{['#c0392b','#2c7da0','#e0a030'].forEach((c,i)=>{const a=i==1?1:0,b=i==2?1:0;px(L,x+a,0,z+b,c,.05);px(L,x+a,1,z+b,c,.05)});return 1.4},
container:(L,x,z,ax)=>{const c=['#c0392b','#2c7da0','#d68910','#27ae60'][R()*4|0];for(let a=0;a<5;a++)for(let b=0;b<2;b++)for(let y=0;y<2;y++)px(L,ax?x+b:x+a,y,ax?z+a:z+b,c,.06);return[[ax?.5:2,ax?2:.5,1.4],[ax?.5:-.5+0,ax?-.5:.5,1.2]]},
tank:(L,x,z)=>{cyl(L,x,z,1.5,0,4,'#cfd4d8','#c0392b',0);return 1.8},
logs:(L,x,z)=>{for(let a=0;a<4;a++)for(let c=0;c<2;c++)px(L,x+a,0,z+c,'#7a4a2a',.1);for(let a=0;a<4;a++)px(L,x+a,1,z,'#8a5a30',.1);return[[1.5,.5,1.2],[0,.5,1],[3,.5,1]]},
scare:(L,x,z)=>{for(let y=0;y<4;y++)px(L,x,y,z,'#8a5a2b',.05);px(L,x+1,2,z,'#8a5a2b',.05);px(L,x-1,2,z,'#8a5a2b',.05);px(L,x,4,z,'#e8c95a',.05);return .6}};
function props(L,cx,cz,b){const arr=[],hh=s=>h(cx,cz,s),n=b==4?3+Math.floor(hh(7)*4):hh(5)<[.65,.7,.65,0,1,.8,.8,.7][b]?1+Math.floor(hh(7)*[3,2,3,0,0,3,3,2][b]):0;
for(let i=0;i<n;i++){const lx=Math.round((h(cx,cz,10+i)-.5)*(T-6)),lz=Math.round((h(cx,cz,20+i)-.5)*(T-6)),k=hh(30+i);let f,a=[];
if(b==1)f=k<.45?'cactus':k<.7?'rock':k<.85?'palm':'cactus';else if(b==4){f=k<.45?'pine':k<.8?'oak':k<.9?'rock':'logs';a=[k<.45&&k>.2]}
else if(b==5){f=k<.7?'pine':k<.85?'rock':'pine';a=[k>.85,1]}else if(b==6)f=k<.35?'crate':k<.6?'barrel':k<.85?'container':'tank';
else if(b==7)f=k<.5?'hay':k<.8?'oak':'scare';else f=k<.85?'oak':'rock';
const r=f=='container'?PRP.container(L,lx,lz,k>.7):f=='rock'&&b==5?PRP.rock(L,lx,lz,1):PRP[f](L,lx,lz,...a),X=cx*T+T/2+lx,Z=cz*T+T/2+lz;
if(Array.isArray(r))for(const c of r)arr.push({x:X+c[0],z:Z+c[1],r:c[2]});else arr.push({x:X,z:Z,r})}
obs.set(cx+','+cz,arr)}
