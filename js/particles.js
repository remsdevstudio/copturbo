/* Police Road — Particules : deux InstancedMesh (opaque / translucide) */
/* particules : 2 InstancedMesh (opaque / translucide) au lieu d'un Mesh par particule */
/* fondu de fin de vie : 1 jusqu'à 65 % de la vie restante, puis 0 en douceur (smoothstep) */
const fo=t=>{t=Math.min(1,Math.max(0,t/.65));return t*t*(3-2*t)};
class Pt{constructor(b,m){this.position=new THREE.Vector3();this.scale=new THREE.Vector3(1,1,1);this.rotation={y:0};this.b=b;this.c=m.color.clone();this.tr=!!m.transparent;this.al=1}}
const PM=(g,m)=>new Pt(g===pg?.5:.7,m),PCAP=700,PTg=CB.clone(),PTa=(a=>{a.setUsage(THREE.DynamicDrawUsage);PTg.setAttribute('ia',a);return a})(new THREE.InstancedBufferAttribute(new Float32Array(PCAP).fill(1),1)),
PTm=()=>{const m=new THREE.MeshBasicMaterial({transparent:true,opacity:1,depthWrite:false});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float ia;\nvarying float vIa;').replace('#include <begin_vertex>','#include <begin_vertex>\nvIa=ia;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vIa;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=vIa;')};return m},
mkIM=tr=>{const im=new THREE.InstancedMesh(tr?PTg:CB,tr?PTm():new THREE.MeshBasicMaterial(),PCAP);im.frustumCulled=false;im.count=0;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.setColorAt(0,tc.set(0));sc.add(im);return im},PO=mkIM(0),PT=mkIM(1);
function flushP(){let no=0,nt=0;for(const f of F){const o=f.o,im=o.tr?PT:PO,i=o.tr?nt++:no++;if(i>=PCAP)continue;tmp.position.copy(o.position);tmp.rotation.set(0,o.rotation.y,0);tmp.scale.copy(o.scale).multiplyScalar(o.b);tmp.updateMatrix();im.setMatrixAt(i,tmp.matrix);im.setColorAt(i,o.c);if(o.tr)PTa.setX(i,.7*o.al)}
PO.count=Math.min(no,PCAP);PT.count=Math.min(nt,PCAP);for(const im of[PO,PT]){im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}PTa.needsUpdate=true}
