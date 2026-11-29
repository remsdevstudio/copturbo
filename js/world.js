/* Police Road — Monde : arbres, cellules de ville, chargement/déchargement selon la zone visible */
function trees(L,cx,cz){const n=h(cx,cz,5)<.65?1+Math.floor(h(cx,cz,7)*3):0,arr=[];for(let i=0;i<n;i++){const lx=Math.round((h(cx,cz,10+i)-.5)*(T-6)),lz=Math.round((h(cx,cz,20+i)-.5)*(T-6));
for(let y=0;y<3;y++)L.push([lx,y+.5,lz,1,1,1,jit('#6b4423',.05)]);
for(let y=3;y<5;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(y<4||a==0||c==0)L.push([lx+a,y+.5,lz+c,1,1,1,jit('#2f7d32',.12)]);
L.push([lx,5.5,lz,1,1,1,jit('#3a9a3e',.1)]);arr.push({x:cx*T+T/2+lx,z:cz*T+T/2+lz,r:.7})}obs.set(cx+','+cz,arr)}
function mkCell(cx,cz){const g=new THREE.Group(),b=bio(cx,cz),wa=b==3,rd=road(cx,cz)&&!wa,T2=[],LB=[],GC=['#6fa05a','#d9b673','#7d8570'],hz=m(cz,6)==0&&m(cx,6)!=0,vt=m(cx,6)==0&&m(cz,6)!=0,P=[],N=[],C=[];
for(let i=0;i<8;i++)for(let j=0;j<8;j++){let c=wa?'#2a7fbf':rd?'#3a3d46':GC[b],a=wa?.12:rd?.05:.1;if(rd&&((hz&&j==4&&i%4<2)||(vt&&i==4&&j%4<2))){c='#e8e2a0';a=0}face(P,N,C,4,i*2-7,wa?-.5:0,j*2-7,2,0,2,tc.set(jit(c,a)))}
if(!wa)for(const[dx,dz,f]of[[1,0,0],[-1,0,1],[0,1,2],[0,-1,3]])if(bio(cx+dx,cz+dz)==3){tc.set(rd?'#3a3d46':GC[b]).multiplyScalar(.7);face(P,N,C,f,dx*8,-.25,dz*8,dx?0:16,.5,dz?0:16,tc)}
if(rd){}
else if(wa){}else if(!solidC(cx,cz))trees(T2,cx,cz);
else{const n=Math.ceil(bh(cx,cz)/2),r1=h(cx,cz,3),base=[`hsl(${200+r1*60},15%,55%)`,'#c9743a','#6b7a3a'][b],roof=['#6b7280','#8f4a22','#4a5628'][b];
for(let k=0;k<n;k++)for(let i=0;i<7;i++)for(let j=0;j<7;j++){const edge=i==0||j==0||i==6||j==6;if(!edge&&k<n-1)continue;let c=base;if(k==n-1)c=roof;else if(b==0&&k%2==1&&(i+j)%2==0)c='#ffe9a8';LB.push([i*2-6,k*2+1,j*2-6,2,2,2,jit(c,.06)])}}
const gm=new THREE.Mesh(mkGeo(P,N,C),VM);gm.receiveShadow=true;g.add(gm);
if(T2.length){const P2=[],N2=[],C2=[];vox(T2,1,P2,N2,C2);const tm=new THREE.Mesh(mkGeo(P2,N2,C2),VM);tm.castShadow=tm.receiveShadow=true;g.add(tm)}
if(LB.length){const P2=[],N2=[],C2=[];vox(LB,2,P2,N2,C2);const mt=new THREE.MeshLambertMaterial({vertexColors:true}),bm=new THREE.Mesh(mkGeo(P2,N2,C2),mt);bm.castShadow=bm.receiveShadow=true;g.add(bm);g.userData.b={x0:cx*T+1,x1:cx*T+T-1,z0:cz*T+1,z1:cz*T+T-1,H:Math.ceil(bh(cx,cz)/2)*2,mat:mt}}
g.position.set(cx*T+T/2,0,cz*T+T/2);sc.add(g);return g}
/* ne charge que les cellules visibles à l'écran (vue iso ou dessus + zoom) */
function inV(cx,cz,px,pz,ex){const s=1500/S.zm,a=innerWidth/innerHeight,dx=cx*T+T/2-px,dz=cz*T+T/2-pz;
if(S.view==='top')return Math.abs(dx)<s*a+22+ex&&Math.abs(dz)<s+22+ex;
const sx=(dx-dz)*.7071,sy=-(dx+dz)*.408;return Math.abs(sx)<s*a+21+ex&&sy>-s-35-ex&&sy<s+17+ex}
function rmCell(g){sc.remove(g);g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!==VM)o.material.dispose()}})}
function sync(px,pz,lim=6){if(NA){lim=1e9;NA=0}const s=1500/S.zm,r=Math.min(12,Math.ceil((s*Math.hypot(Math.max(innerWidth/innerHeight,1),1.8)+60)/T)),cx=Math.floor(px/T),cz=Math.floor(pz/T),need=[];
for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const x=cx+i,z=cz+j;if(!cells.has(x+','+z)&&inV(x,z,px,pz,0))need.push([x,z,i*i+j*j])}
need.sort((a,b)=>a[2]-b[2]);for(const n of need.slice(0,lim))cells.set(n[0]+','+n[1],mkCell(n[0],n[1]));
for(const[k,g]of cells)if(!inV(Math.floor(g.position.x/T),Math.floor(g.position.z/T),px,pz,20)){rmCell(g);cells.delete(k);obs.delete(k)}}
