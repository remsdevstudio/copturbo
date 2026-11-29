/* Police Road — État global de la partie, création des entités, explosions, éclaboussures, éjection du conducteur */
let E=[],B=[],F=[],BL=[],me,st='menu',score=0,time=0,near=null,keys={},camp=new THREE.Vector3();
const K=(...n)=>n.some(x=>keys[x]),lvl=()=>Math.min(10,1+Math.floor(score/450)),TH={swat:500,army:1000,heli:1350,tank:2700,ufo:4050};
function body(k,x,z,o){const e=Object.assign({k,x,z,a:0,vx:0,vz:0,hc:0,cd:1,bk:0,stk:0,m:1,w:2.2,l:4.6,hp:40,col:'#fff',sp:28},o);if(e.k!=='man'&&!e.sup)e.hp*=2;e.mx=e.hp;e.r=Math.max(.5,e.w*.52);e.mesh=mkMesh(k,e.col,e.l,e.w,e.st);E.push(e);return e}
function boom(x,z,n,y=1){for(let i=0;i<n;i++){const o=PM(pg,MX(['#ff7b00','#ffd60a','#555'][i%3])),a=R()*7,s=3+R()*10;o.position.set(x,y,z);F.push({o,vx:Math.cos(a)*s,vy:4+R()*8,vz:Math.sin(a)*s,l:.7+R()*.6})}}
const SPL=new THREE.MeshBasicMaterial({color:0x9ad1ff});
function splash(x,z,n){for(let i=0;i<n;i++){const o=PM(pg,SPL),a=R()*7,v=2+R()*5;o.position.set(x,0,z);F.push({o,vx:Math.cos(a)*v,vy:5+R()*6,vz:Math.sin(a)*v,l:.8+R()*.4})}}
function shore(x,z){const cx=Math.floor(x/T),cz=Math.floor(z/T);let best=null,bd=1e9;for(let i=cx-12;i<=cx+12;i++)for(let j=cz-12;j<=cz+12;j++){if(bio(i,j)==3||solidC(i,j))continue;const d=Math.hypot(cl(x,i*T,i*T+T)-x,cl(z,j*T,j*T+T)-z);if(d<bd){bd=d;best=[cl(x,i*T+2,i*T+T-2),cl(z,j*T+2,j*T+T-2)]}}return best}
function eject(c){c.ai=0;me=body('man',c.x,c.z,{a:c.a,l:.1,w:1,r:.5,m:.2,hp:20,sp:7,col:'#e63946'})}
