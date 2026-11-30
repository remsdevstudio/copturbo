/* Copturbo — World: biome cells (ground, props, buildings), loading/unloading based on the visible area */
/* ground colour of a tile (i,j = tile index inside the cell) */
function groundTile(b,cx,cz,i,j,sol){const n=h(cx*8+i,cz*8+j,50);switch(b){case 0:return['#6fa05a',.1];case 1:return[n<.14?'#c8a25c':'#d9b673',.1];case 2:return['#7d8570',.1];case 4:return[n<.25?'#3f7a38':'#4f8a43',.12];case 5:return[n<.2?'#dce6ee':'#eef2f6',.05];case 6:return[i%4==0||j%4==0?'#7e8186':'#8d9096',.04];default:{if(sol||lane(cx,cz))return['#a6c75d',.08];return[[['#d9b64a','#c4a03c'],['#79b34a','#62a03a'],['#8a6a45','#775a39'],['#c9d65a','#b5c34c']][Math.floor(h(cx,cz,40)*4)][i%2],.04]}}}
function mkCell(cx,cz){const g=new THREE.Group(),b=bio(cx,cz),wa=b==3,ln=lane(cx,cz),rd=road(cx,cz)&&!wa,sol=!ln&&!wa&&solidC(cx,cz),T2=[],LB=[],hz=m(cz,6)==0&&m(cx,6)!=0,vt=m(cx,6)==0&&m(cz,6)!=0,P=[],N=[],C=[];let top=0;
for(let i=0;i<8;i++)for(let j=0;j<8;j++){let c,a;if(wa){c='#2a7fbf';a=.12}else if(rd){c='#3a3d46';a=.05}else[c,a]=groundTile(b,cx,cz,i,j,sol);if(rd&&((hz&&j==4&&i%4<2)||(vt&&i==4&&j%4<2))){c='#e8e2a0';a=0}face(P,N,C,4,i*2-7,wa?-.5:0,j*2-7,2,0,2,tc.set(jit(c,a)))}
if(!wa)for(const[dx,dz,f]of[[1,0,0],[-1,0,1],[0,1,2],[0,-1,3]])if(bio(cx+dx,cz+dz)==3){tc.set(rd?'#3a3d46':GND[b]).multiplyScalar(.7);face(P,N,C,f,dx*8,-.25,dz*8,dx?0:16,.5,dz?0:16,tc)}
if(wa||ln){}else if(!sol)props(T2,cx,cz,b);
else{const B=building(cx,cz,b);for(const v of B.LB)LB.push(v);for(const v of B.F)T2.push(v);top=B.top}
const gm=new THREE.Mesh(mkGeo(P,N,C),VM);gm.receiveShadow=true;g.add(gm);
if(T2.length){const P2=[],N2=[],C2=[];vox(T2,1,P2,N2,C2);const tm=new THREE.Mesh(mkGeo(P2,N2,C2),VM);tm.castShadow=tm.receiveShadow=true;g.add(tm)}
if(LB.length){const P2=[],N2=[],C2=[];vox(LB,2,P2,N2,C2);const mt=new THREE.MeshLambertMaterial({vertexColors:true}),bm=new THREE.Mesh(mkGeo(P2,N2,C2),mt);bm.castShadow=bm.receiveShadow=true;g.add(bm);g.userData.b={x0:cx*T+1,x1:cx*T+T-1,z0:cz*T+1,z1:cz*T+T-1,H:top*2,mat:mt}}
g.position.set(cx*T+T/2,0,cz*T+T/2);sc.add(g);return g}
/* only loads the cells visible on screen (iso or top view + zoom) */
function inV(cx,cz,px,pz,ex){const s=1500/S.zm,a=innerWidth/innerHeight,dx=cx*T+T/2-px,dz=cz*T+T/2-pz;
if(S.view==='top')return Math.abs(dx)<s*a+22+ex&&Math.abs(dz)<s+22+ex;
const sx=(dx-dz)*.7071,sy=-(dx+dz)*.408;return Math.abs(sx)<s*a+21+ex&&sy>-s-35-ex&&sy<s+17+ex}
function rmCell(g){sc.remove(g);g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!==VM)o.material.dispose()}})}
function sync(px,pz,lim=6){if(NA){lim=1e9;NA=0}const s=1500/S.zm,r=Math.min(12,Math.ceil((s*Math.hypot(Math.max(innerWidth/innerHeight,1),1.8)+60)/T)),cx=Math.floor(px/T),cz=Math.floor(pz/T),need=[];
for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const x=cx+i,z=cz+j;if(!cells.has(x+','+z)&&inV(x,z,px,pz,0))need.push([x,z,i*i+j*j])}
need.sort((a,b)=>a[2]-b[2]);for(const n of need.slice(0,lim))cells.set(n[0]+','+n[1],mkCell(n[0],n[1]));
for(const[k,g]of cells)if(!inV(Math.floor(g.position.x/T),Math.floor(g.position.z/T),px,pz,20)){rmCell(g);cells.delete(k);obs.delete(k)}}
