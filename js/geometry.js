/* Police Road — Matériaux, génération de géométries (faces, voxels fusionnés) et suppression de maillages */
const M=c=>new THREE.MeshLambertMaterial({color:c}),GM=[M('#6fa05a'),M('#d9b673'),M('#7d8570')],RM=M('#3a3d46'),LM=M('#e8e2a0'),BM=[0,1,2,3,4].map(i=>M(new THREE.Color().setHSL(.55+i*.04,.15,.55))),MM=[M('#c9743a'),M('#6b7a3a')];
const gg=new THREE.PlaneGeometry(T,T).rotateX(-PI/2),bg=new THREE.BoxGeometry(1,1,1),lg=new THREE.PlaneGeometry(2.4,.35).rotateX(-PI/2),pg=new THREE.BoxGeometry(.5,.5,.5),sg=new THREE.BoxGeometry(.7,.7,.7);
const cells=new Map(),obs=new Map(),CB=new THREE.BoxGeometry(1,1,1),CM=new THREE.MeshLambertMaterial(),tmp=new THREE.Object3D(),tc=new THREE.Color();
function jit(c,a){tc.set(c);tc.offsetHSL(0,0,(R()-.5)*a);return tc.getHex()}
const FD=[[[1,0,0],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]]],[[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]],[[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]],[[0,1,0],[[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]]]];
const face=(P,N,C,f,x,y,z,sx,sy,sz,c)=>{const d=FD[f],n=d[0],q=d[1];for(const i of[0,1,2,0,2,3]){const v=q[i];P.push(x+v[0]*sx,y+v[1]*sy,z+v[2]*sz);N.push(n[0],n[1],n[2]);C.push(c.r,c.g,c.b)}};
const boxF=(P,N,C,x,y,z,sx,sy,sz,c)=>{for(let f=0;f<5;f++)face(P,N,C,f,x,y,z,sx,sy,sz,c)};
const mkGeo=(P,N,C)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
/* voxels -> une seule géométrie, uniquement les faces visibles */
function vox(L,sz,P,N,C){const K=new Set(),q=v=>Math.round(v*2/sz),k=(a,b,c)=>a+'_'+b+'_'+c;for(const v of L)K.add(k(q(v[0]),q(v[1]),q(v[2])));
for(const v of L){const a=q(v[0]),b=q(v[1]),c=q(v[2]);tc.set(v[6]);for(let f=0;f<5;f++){const n=FD[f][0];if(K.has(k(a+n[0]*2,b+n[1]*2,c+n[2]*2)))continue;face(P,N,C,f,v[0],v[1],v[2],sz,sz,sz,tc)}}}
const VM=new THREE.MeshLambertMaterial({vertexColors:true}),MC={},MX=c=>MC[c]||(MC[c]=M(c)),PL=[M('#f22'),M('#27f')];
const rmE=x=>{sc.remove(x.mesh);x.mesh.traverse(o=>{if(o.isMesh&&o.geometry!==CB)o.geometry.dispose()})};
