/* Police Road — Rendu Three.js : renderer, scène, caméra orthographique, soleil et carte d'ombre */
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color('#8ecae6');
const cam=new THREE.OrthographicCamera(),sun=new THREE.DirectionalLight(0xffffff,.8);
sun.castShadow=true;sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:150});
sc.add(sun,sun.target,new THREE.HemisphereLight(0xffffff,0x556677,.75));
var NA=1;function rs(){NA=1;ren.setSize(innerWidth,innerHeight);const a=innerWidth/innerHeight,s=1500/S.zm,e=cl(s*Math.max(a,1.2)*1.5,35,90);Object.assign(cam,{left:-s*a,right:s*a,top:s,bottom:-s,near:.1,far:500});cam.updateProjectionMatrix();Object.assign(sun.shadow.camera,{left:-e,right:e,top:e,bottom:-e});sun.shadow.camera.updateProjectionMatrix()}rs();onresize=rs;
/* la carte d'ombre suit la caméra par pas d'un texel : les ombres ne « nagent » plus quand on avance */
const SLX=30,SLY=60,SLZ=15,SLn=Math.hypot(SLX,SLY,SLZ),SZ=[SLX/SLn,SLY/SLn,SLZ/SLn],SXn=Math.hypot(SZ[2],SZ[0]),SXa=[SZ[2]/SXn,0,-SZ[0]/SXn],SYa=[SZ[1]*SXa[2]-SZ[2]*SXa[1],SZ[2]*SXa[0]-SZ[0]*SXa[2],SZ[0]*SXa[1]-SZ[1]*SXa[0]];
function sunSnap(){const tx=2*sun.shadow.camera.right/sun.shadow.mapSize.x,px=camp.x*SXa[0]+camp.z*SXa[2],py=camp.x*SYa[0]+camp.z*SYa[2],qx=Math.round(px/tx)*tx-px,qy=Math.round(py/tx)*tx-py,x=camp.x+qx*SXa[0]+qy*SYa[0],y=qy*SYa[1],z=camp.z+qx*SXa[2]+qy*SYa[2];sun.target.position.set(x,y,z);sun.position.set(x+SLX,y+SLY,z+SLZ)}
