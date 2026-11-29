/* Police Road — Modèles : piéton animé (squelette) et véhicules (carrosserie, roues, hélicos, ovnis…) */
function mkRig(g,col){const bn=(p,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);p.add(b);return b},bx=(p,w,hh,d,x,y,z,c)=>{const o=new THREE.Mesh(CB,MX(c));o.scale.set(w,hh,d);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o},sk='#f1c27d',pn='#2b3a67',root=new THREE.Group();root.scale.setScalar(.9);g.add(root);
const hips=bn(root,0,.95,0);bx(hips,.32,.25,.46,0,0,0,pn);const spine=bn(hips,0,.12,0);bx(spine,.32,.6,.5,0,.3,0,col);
const head=bn(spine,0,.62,0);bx(head,.34,.34,.34,0,.2,0,sk);bx(head,.36,.12,.36,0,.38,0,'#4a2f1b');bx(head,.04,.05,.07,.18,.22,.08,'#111');bx(head,.04,.05,.07,.18,.22,-.08,'#111');
const arm=s=>{const sh=bn(spine,0,.5,s*.33);bx(sh,.18,.32,.18,0,-.14,0,col);const el=bn(sh,0,-.3,0);bx(el,.16,.3,.16,0,-.14,0,sk);return[sh,el]},
leg=s=>{const hp=bn(hips,0,0,s*.13);bx(hp,.2,.45,.2,0,-.22,0,pn);const kn=bn(hp,0,-.45,0);bx(kn,.18,.45,.18,0,-.22,0,pn);bx(kn,.28,.1,.2,.05,-.46,0,'#222');return[hp,kn]};
const[sL,eL]=arm(-1),[sR,eR]=arm(1),[hL,kL]=leg(-1),[hR,kR]=leg(1);return{spine,head,sL,eL,sR,eR,hL,kL,hR,kR}}
function anim(e,dt){const r=e.mesh.rig,sp=Math.hypot(e.vx,e.vz),k=cl(sp/11,0,1);e.ph=(e.ph||0)+dt*(2+sp*1.3);const s=Math.sin(e.ph),c=Math.cos(e.ph);
r.hL.rotation.z=s*.9*k;r.hR.rotation.z=-s*.9*k;r.kL.rotation.z=-Math.max(0,c)*k;r.kR.rotation.z=-Math.max(0,-c)*k;
r.sL.rotation.z=-s*.8*k;r.sR.rotation.z=s*.8*k;r.eL.rotation.z=.2+.5*k*Math.max(0,-s);r.eR.rotation.z=.2+.5*k*Math.max(0,s);
r.spine.rotation.z=-.15*k;r.spine.scale.y=1+.015*Math.sin(time*3);r.head.rotation.y=Math.sin(time*.8)*.2*(1-k);if(e.of){r.sR.rotation.z=1.45;r.eR.rotation.z=0;r.spine.rotation.z=0}}
function mkMesh(k,col,l,w,sty){const g=new THREE.Group(),PP=[],NN=[],CC=[],a=(geo,c,x,y,z)=>{if(typeof c==='string'){const q=geo.parameters;boxF(PP,NN,CC,x,y,z,q.width,q.height,q.depth,tc.set(c));return}const o=new THREE.Mesh(geo,c);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
if(k==='man')g.rig=mkRig(g,col);
else if(k==='tank'){a(new THREE.BoxGeometry(l,1.2,w),col,0,.9,0);a(new THREE.BoxGeometry(l*.4,.8,w*.6),'#3a461f',0,1.9,0);a(new THREE.BoxGeometry(l*.6,.3,.3),'#222',l*.35,1.9,0)}
else if(k==='heli'){a(new THREE.BoxGeometry(3.1,2.2,2.2),col,0,0,0);a(new THREE.BoxGeometry(3,.25,.25),col,-2.5,.3,0);g.rot=new THREE.Group();g.rot.position.y=1.2;g.rot.add(new THREE.Mesh(new THREE.BoxGeometry(6,.08,.3),MX('#ccc')),new THREE.Mesh(new THREE.BoxGeometry(.3,.08,6),MX('#ccc')));g.rot.children.forEach(m=>m.castShadow=true);g.add(g.rot)}
else if(k==='ufo'){a(new THREE.BoxGeometry(3.6,1,3.6),col,0,0,0);a(new THREE.BoxGeometry(1.6,.9,1.6),'#6ee7b7',0,.8,0)}
else{const Y={sport:[.6,.42,.5,-.05,-.1],coupe:[.8,.4,.6,-.1,0],citadine:[.8,.6,.85,-.05,0],break:[.8,.7,.7,-.12,0],rallye:[.8,.45,.65,-.05,0],muscle:[.85,.35,.6,-.18,0],suv:[1,.55,.75,-.08,.15],hyper:[.5,.4,.45,-.05,-.15],monster:[.8,.5,.7,-.05,1.15]}[sty]||[.8,.5,.7,-.05,0],[bd,cw,ch,cx,y0]=Y,mo=sty==='monster',bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z),wr=mo?.95:sty==='suv'||sty==='bus'||sty==='tanker'?.55:sty==='hyper'?.42:.45;
if(sty==='bus'){a(bx(l,2,w),col,0,1.5,0);a(bx(l*.92,.7,w*1.04),'#223',0,1.95,0)}
else if(sty==='tanker'){a(bx(l,.5,w*.8),'#222',0,.8,0);a(bx(l*.22,1.3,w*.92),col,l*.38,1.45,0);a(bx(l*.06,.5,w*.8),'#223',l*.49,1.7,0);a(bx(l*.64,1.5,w*.95),'#c9ced6',-l*.1,1.6,0);a(bx(l*.64,.3,w*.6),'#e63946',-l*.1,2.45,0)}
else{a(bx(l,bd,w*(mo?.85:1)),col,0,.75+y0,0);
if(sty==='truck'){a(bx(l*.3,.8,w*.85),'#223',l*.3,1.45,0);a(bx(l*.5,.5,w*.92),col,-l*.22,1.2,0)}
else a(bx(l*cw,ch,w*.85),'#223',l*cx,.7+y0+bd/2+ch/2,0);
if(sty==='sport'||sty==='rallye'||sty==='hyper')a(bx(.5,.12,w*.95),'#111',-l*.46,.8+y0+bd/2,0)}
if(k==='swat'){a(bx(.5,.9,w*.95),'#2b2f38',l*.5+.1,.8,0);a(bx(1.5,.45,.55),'#9aa0aa',l*.5+.8,.7,0)}
const wg=bx(wr*1.7,wr*1.7,mo?.8:.4);for(const sx of[-.32,.32])for(const sz of[-1,1])a(wg,'#111',l*sx,wr,sz*w/2);
if(k==='police'||k==='swat'){g.l1=a(new THREE.BoxGeometry(.4,.25,w*.4),PL[0],-.2,1.9,-w*.2);g.l2=a(new THREE.BoxGeometry(.4,.25,w*.4),PL[1],-.2,1.9,w*.2)}}
if(PP.length){const mm=new THREE.Mesh(mkGeo(PP,NN,CC),VM);mm.castShadow=true;g.add(mm)}
sc.add(g);return g}
