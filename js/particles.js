/* Police Road — Particules : deux InstancedMesh (opaque / translucide) */
/* particules : 2 InstancedMesh (opaque / translucide) au lieu d'un Mesh par particule */
class Pt{constructor(b,m){this.position=new THREE.Vector3();this.scale=new THREE.Vector3(1,1,1);this.rotation={y:0};this.b=b;this.c=m.color.clone();this.tr=!!m.transparent}}
const PM=(g,m)=>new Pt(g===pg?.5:.7,m),PCAP=700,mkIM=tr=>{const im=new THREE.InstancedMesh(CB,new THREE.MeshBasicMaterial(tr?{transparent:true,opacity:.7,depthWrite:false}:{}),PCAP);im.frustumCulled=false;im.count=0;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.setColorAt(0,tc.set(0));sc.add(im);return im},PO=mkIM(0),PT=mkIM(1);
function flushP(){let no=0,nt=0;for(const f of F){const o=f.o,im=o.tr?PT:PO,i=o.tr?nt++:no++;if(i>=PCAP)continue;tmp.position.copy(o.position);tmp.rotation.set(0,o.rotation.y,0);tmp.scale.copy(o.scale).multiplyScalar(o.b);tmp.updateMatrix();im.setMatrixAt(i,tmp.matrix);im.setColorAt(i,o.c)}
PO.count=Math.min(no,PCAP);PT.count=Math.min(nt,PCAP);for(const im of[PO,PT]){im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}}
