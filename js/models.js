/* Copturbo — Models: animated pedestrian (skeleton) and vehicles (body, wheels, helicopters, UFOs…) */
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
/* per-style body tables for the extra vehicles: no default cabin (NC), wheel radius (WR), wheel width (WW), body/cabin shape (YX) and extra voxel details (XT) */
const NC={dumptruck:1,tractor:1,kart:1,dragster:1,formula:1,buggy:1,firetruck:1},
WR={monster:.95,suv:.55,bus:.55,tanker:.55,hyper:.42,offroad:.65,pickup:.55,camper:.5,minibus:.5,van:.5,dumptruck:.7,firetruck:.6,armored:.6,tractor:.8,kart:.32,buggy:.6,dragster:.55,formula:.42,rocketcar:.4,cybertruck:.6},
WW={monster:.8,tractor:.8,dragster:.7,buggy:.6},
YX={hatch:[.75,.5,.6,-.15,0],van:[1.5,.5,.4,.2,.35],minibus:[1.5,.8,.5,-.02,.4],taxi:[.8,.5,.7,-.05,0],pickup:[.7,.35,.5,.25,0],roadster:[.55,.3,.25,-.05,-.05],offroad:[.8,.45,.6,-.05,.12],limo:[.75,.7,.5,-.02,0],camper:[1.4,.4,.3,.3,.4],armored:[1.1,.45,.4,0,.25],hotrod:[.65,.4,.45,-.15,0],cybertruck:[.6,.7,.45,0,.1],rocketcar:[.45,.3,.3,-.1,-.1],dumptruck:[.7,0,0,0,.15],tractor:[.6,0,0,0,.2],kart:[.3,0,0,0,-.2],dragster:[.4,0,0,0,-.1],formula:[.35,0,0,0,-.1],buggy:[.3,0,0,0,0],firetruck:[.9,0,0,0,.2]},
XT={
van:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.8,.4,w*1.02),'#223',-l*.05,t-.5,0)},
minibus:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.82,.45,w*1.03),'#223',-l*.02,t-.45,0)},
taxi:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(.7,.25,.9),'#ffd60a',-l*.05,t+.82,0);a(bx(l*.9,.12,w*1.02),'#111',0,t-.3,0)},
pickup:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;for(const s of[-1,1])a(bx(l*.55,.35,.12),c,-l*.22,t+.17,s*(w/2-.06));a(bx(.12,.35,w),c,-l*.5+.06,t+.17,0)},
roadster:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(.12,.35,w*.8),'#223',l*.1,t+.17,0);for(const s of[-1,1])a(bx(.4,.3,.4),'#222',-l*.08,t+.15,s*w*.2)},
offroad:(a,bx,l,w,y0,bd,c)=>{a(bx(.4,.9,.9),'#111',-l*.5-.15,.85+y0,0);a(bx(.2,.5,w*.9),'#111',l*.5+.1,.75+y0,0)},
limo:(a,bx,l,w,y0,bd,c)=>{a(bx(l*.92,.1,w*1.02),'#ffd60a',0,.8+y0,0)},
camper:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.62,1,w*.95),'#f5f5f5',-l*.2,t+.5,0);a(bx(l*.3,.4,w*.97),'#223',-l*.2,t+.55,0);a(bx(.9,.15,.7),'#bbb',-l*.2,t+1.07,0)},
buggy:(a,bx,l,w,y0,bd,c)=>{a(bx(l*.8,.3,w*.7),c,0,.7,0);for(const x of[-1,1])for(const z of[-1,1])a(bx(.12,.9,.12),'#111',x*l*.15,1.15,z*w*.3);a(bx(l*.35,.1,w*.65),'#111',0,1.65,0);a(bx(.5,.6,.6),'#222',-l*.05,1,0);a(bx(.6,.5,.8),'#555',-l*.38,.95,0)},
tractor:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.4,.7,w*.5),c,l*.25,t+.35,0);a(bx(l*.28,1.2,w*.7),'#223',-l*.18,t+.6,0);a(bx(l*.34,.12,w*.85),c,-l*.18,t+1.25,0);a(bx(.15,.6,.15),'#111',l*.3,t+.9,w*.18)},
kart:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(.5,.6,.7),'#222',-l*.1,t+.3,0);a(bx(.1,.4,.5),'#111',l*.15,t+.3,0);a(bx(l*.25,.25,w*.5),c,l*.38,t+.1,0);a(bx(.5,.4,.8),'#555',-l*.4,t+.2,0);a(bx(.15,.2,w*.95),'#111',l*.5,t,0)},
dragster:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.35,.25,.35),c,l*.33,t+.05,0);a(bx(.7,.35,.5),'#223',-l*.12,t+.3,0);a(bx(.9,.55,.7),'#888',l*.12,t+.3,0);a(bx(.4,.3,.4),'#444',l*.12,t+.7,0);a(bx(.6,.1,w),'#111',-l*.48,t+.9,0);for(const s of[-1,1])a(bx(.1,.8,.1),'#111',-l*.48,t+.45,s*w*.3);a(bx(.4,.08,w*.6),c,l*.5,t-.1,0)},
formula:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.2,.3,.45),'#223',-l*.05,t+.25,0);a(bx(l*.3,.2,.4),c,l*.32,t,0);a(bx(l*.25,.3,w*.8),c,-l*.05,t,0);a(bx(.5,.08,w*.98),'#111',l*.48,t-.25,0);a(bx(.5,.35,w*.9),'#111',-l*.46,t+.45,0);a(bx(.3,.35,.3),c,-l*.1,t+.5,0)},
armored:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(1,.3,1),'#444',-l*.12,t+.55,0);a(bx(.3,.5,w*1.05),'#444',l*.5+.1,.8+y0-.2,0)},
firetruck:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.26,1.1,w*.95),c,l*.36,t+.55,0);a(bx(.1,.5,w*.97),'#223',l*.485,t+.7,0);a(bx(l*.55,.12,.7),'#ccc',-l*.12,t+.12,0);a(bx(.3,.2,w*.6),'#2a6bff',l*.36,t+1.2,0);a(bx(l*.5,.5,w*1.03),'#c9ced6',-l*.12,t-.3,0)},
hotrod:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(.7,.3,.7),'#999',l*.32,t+.15,0);a(bx(.4,.25,.4),'#444',l*.32,t+.4,0)},
cybertruck:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.28,.15,w*.9),'#9aa0aa',-l*.36,t+.07,0);a(bx(.1,.1,w*.9),'#fff',l*.5,t-.1,0)},
rocketcar:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;for(const s of[-1,1]){a(bx(l*.5,.4,.4),'#ddd',-l*.15,t-.15,s*w*.42);a(bx(.5,.6,.1),'#e63946',-l*.46,t+.35,s*w*.3)}a(bx(.15,.3,.3),'#ff7b00',-l*.5-.1,t-.1,0)},
dumptruck:(a,bx,l,w,y0,bd,c)=>{const t=.75+y0+bd/2;a(bx(l*.28,1.1,w*.92),c,l*.34,t+.55,0);a(bx(l*.1,.45,w*.95),'#223',l*.42,t+.75,0);a(bx(l*.62,1.1,w*.95),'#e0a526',-l*.15,t+.6,0);a(bx(.2,1.6,w*.95),'#e0a526',l*.17,t+.8,0)}};
function mkMesh(k,col,l,w,sty){const g=new THREE.Group(),PP=[],NN=[],CC=[],a=(geo,c,x,y,z)=>{if(typeof c==='string'){const q=geo.parameters;boxF(PP,NN,CC,x,y,z,q.width,q.height,q.depth,tc.set(c));return}const o=new THREE.Mesh(geo,c);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
if(k==='man')g.rig=mkRig(g,col);
else if(k==='tank'){a(new THREE.BoxGeometry(l,1.2,w),col,0,.9,0);a(new THREE.BoxGeometry(l*.4,.8,w*.6),'#3a461f',0,1.9,0);a(new THREE.BoxGeometry(l*.6,.3,.3),'#222',l*.35,1.9,0)}
else if(k==='heli'){/* voxel helicopter: nose to +x, tail to -x; main rotor g.rot and tail rotor g.trot spin in render(); enemy version has rocket pods and police lights, the supply one (white) has a red stripe */
const bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z),sup=col==='#ffffff',ac=sup?'#e63946':'#4aa8ff',dk='#222b38',gl='#8fd3ff';
a(bx(2.6,1.5,1.9),col,.2,0,0);a(bx(1.1,1,1.6),col,1.9,-.2,0);a(bx(2.62,.2,1.92),ac,.2,-.1,0);a(bx(2.3,.3,1.7),dk,.2,-.8,0);
a(bx(.9,.75,1.65),gl,1.55,.3,0);a(bx(.5,.5,1.5),gl,2.2,-.05,0);for(const q of[-1,1])a(bx(1.1,.55,.06),gl,.5,.25,q*.97);
a(bx(1.4,.5,1.2),dk,-.2,1.1,0);a(bx(.25,.35,.25),'#555',-.2,1.5,0);for(const q of[-1,1])a(bx(.3,.3,.3),'#555',-.95,1.1,q*.35);
a(bx(2.6,.55,.5),col,-2.4,.45,0);a(bx(.8,1.2,.2),col,-3.55,1,0);a(bx(.82,.25,.22),ac,-3.55,1.25,0);a(bx(.7,.12,1.3),dk,-3.2,.55,0);
for(const q of[-1,1]){a(bx(3.4,.14,.14),dk,.4,-1.3,q*1);for(const x of[-.5,1.3])a(bx(.12,.55,.12),dk,x,-1,q*1);if(!sup){a(bx(1,.3,.3),'#444',.7,-.55,q*1.15);a(bx(.2,.3,.3),'#e63946',1.25,-.55,q*1.15)}}
if(!sup){g.l1=a(bx(.3,.2,.3),PL[0],-.2,1.5,-.55);g.l2=a(bx(.3,.2,.3),PL[1],-.2,1.5,.55)}
const rb=(grp,x,y,z)=>{const o=new THREE.Mesh(bx(x,y,z),MX('#cfd3da'));o.castShadow=true;grp.add(o)};
g.rot=new THREE.Group();g.rot.position.set(-.2,1.8,0);rb(g.rot,6.4,.08,.34);rb(g.rot,.34,.08,6.4);{const h=new THREE.Mesh(bx(.5,.18,.5),MX('#333'));h.castShadow=true;g.rot.add(h)}g.add(g.rot);
g.trot=new THREE.Group();g.trot.position.set(-3.7,.95,.2);rb(g.trot,.12,1.2,.1);rb(g.trot,1.2,.12,.1);g.add(g.trot)}
else if(k==='ufo'){a(new THREE.BoxGeometry(3.6,1,3.6),col,0,0,0);a(new THREE.BoxGeometry(1.6,.9,1.6),'#6ee7b7',0,.8,0)}
else{const Y={sport:[.6,.42,.5,-.05,-.1],coupe:[.8,.4,.6,-.1,0],citadine:[.8,.6,.85,-.05,0],break:[.8,.7,.7,-.12,0],rallye:[.8,.45,.65,-.05,0],muscle:[.85,.35,.6,-.18,0],suv:[1,.55,.75,-.08,.15],hyper:[.5,.4,.45,-.05,-.15],monster:[.8,.5,.7,-.05,1.15]}[sty]||YX[sty]||[.8,.5,.7,-.05,0],[bd,cw,ch,cx,y0]=Y,mo=sty==='monster',bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z),wr=WR[sty]||.45;
if(sty==='bus'){a(bx(l,2,w),col,0,1.5,0);a(bx(l*.92,.7,w*1.04),'#223',0,1.95,0)}
else if(sty==='tanker'){a(bx(l,.5,w*.8),'#222',0,.8,0);a(bx(l*.22,1.3,w*.92),col,l*.38,1.45,0);a(bx(l*.06,.5,w*.8),'#223',l*.49,1.7,0);a(bx(l*.64,1.5,w*.95),'#c9ced6',-l*.1,1.6,0);a(bx(l*.64,.3,w*.6),'#e63946',-l*.1,2.45,0)}
else{a(bx(l,bd,w*(mo?.85:1)),col,0,.75+y0,0);
if(sty==='truck'){a(bx(l*.3,.8,w*.85),'#223',l*.3,1.45,0);a(bx(l*.5,.5,w*.92),col,-l*.22,1.2,0)}
else if(!NC[sty])a(bx(l*cw,ch,w*.85),'#223',l*cx,.7+y0+bd/2+ch/2,0);
if(sty==='sport'||sty==='rallye'||sty==='hyper')a(bx(.5,.12,w*.95),'#111',-l*.46,.8+y0+bd/2,0);if(XT[sty])XT[sty](a,bx,l,w,y0,bd,col)}
if(k==='swat'){a(bx(.5,.9,w*.95),'#2b2f38',l*.5+.1,.8,0);a(bx(1.5,.45,.55),'#9aa0aa',l*.5+.8,.7,0)}
const wg=bx(wr*1.7,wr*1.7,WW[sty]||.4);for(const sx of[-.32,.32])for(const sz of[-1,1])a(wg,'#111',l*sx,wr,sz*w/2);
if(k==='police'||k==='swat'){g.l1=a(new THREE.BoxGeometry(.4,.25,w*.4),PL[0],-.2,1.9,-w*.2);g.l2=a(new THREE.BoxGeometry(.4,.25,w*.4),PL[1],-.2,1.9,w*.2)}}
if(PP.length){const mm=new THREE.Mesh(mkGeo(PP,NN,CC),VM);mm.castShadow=true;g.add(mm)}
sc.add(g);return g}
