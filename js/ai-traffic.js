/* Police Road — IA de conduite des civils (voies, intersections, priorités, dépassements) et voiture du menu */
/* ===== IA de conduite partagée : voitures civiles + voiture du menu principal =====
   suit sa voie (même convention que le spawn), tourne aux intersections, évite l'eau,
   garde ses distances, cède le passage au trafic transversal, dépasse un obstacle immobile. */
let dm=0;
function laneAI(e,dt,cr,kill){const G=6*T,H=T/2;
if(e.dA===undefined){e.dA=Math.round(e.a/(PI/2))*(PI/2);e.dK='';e.dS=0;e.dU=0;e.ov=0;e.tt=9;e.rv=0;e.go=0}
e.tt+=dt;e.ov=Math.max(0,e.ov-dt);e.go=Math.max(0,e.go-dt);e.dU-=dt;
if(e.tt>2&&Math.abs(ang(e.a-e.dA))>1.1)e.dA=ang(Math.round(e.a/(PI/2))*(PI/2));
const c=Math.cos(e.a),sn=Math.sin(e.a),vf=e.vx*c+e.vz*sn,hz=Math.abs(Math.cos(e.dA))>.5,sg=hz?Math.sign(Math.cos(e.dA)):Math.sign(Math.sin(e.dA)),al=hz?e.x:e.z,pp=hz?e.z:e.x,ctr=Math.round((pp-H)/G)*G+H,ni=Math.round((al-H)/G)*G+H,dI=(ni-al)*sg;
if(dI<3.5&&dI>-3){const ix=hz?ni:ctr,iz=hz?ctr:ni,k2=ix+'|'+iz;if(e.dK!==k2){e.dK=k2;
const safe=h=>{for(const d of[20,50,90,140,200])if(water(ix+Math.cos(h)*d,iz+Math.sin(h)*d))return 0;return 1};
const r=R(),o=r<.6?[0,1,-1]:r<.8?[1,0,-1]:[-1,0,1];let ch=null;for(const q of o)if(safe(e.dA+q*PI/2)){ch=q;break}
const nd=ang(e.dA+(ch===null?PI:ch*PI/2));if(nd!==e.dA){e.dA=nd;e.tt=0}}}
if(e.dU<=0&&water(e.x+c*28,e.z+sn*28)){e.dA=ang(e.dA+PI);e.dU=3;e.tt=0}
const ng=Math.cos(e.dA),nz=Math.sin(e.dA),hz2=Math.abs(ng)>.5,sg2=hz2?Math.sign(ng):Math.sign(nz),pp2=hz2?e.z:e.x,ct2=Math.round((pp2-H)/G)*G+H,er=ct2+3.2*sg2*(e.ov>0?-1:1)-pp2,cr2=cl(er*.1,-.6,.6)*(hz2?sg2:-sg2);
const s=cl(ang(e.dA+cr2-e.a)*3,-1,1);
if(e.rv>0){e.rv-=dt;return[-.6,-s]}
let blk=1e9,bo=null,vo=0;for(const o of E){if(o===e||o.dead||o.fly||o.sk)continue;const dx=o.x-e.x,dz=o.z-e.z,f=dx*c+dz*sn,l=-dx*sn+dz*c;if(f>.5&&f<34&&Math.abs(l)<2.3){const g=f-(e.l+(o.l||2))/2;if(g<blk){blk=g;bo=o;vo=o.vx*c+o.vz*sn}}}
const clr=()=>{for(const o of E){if(o===e||o.dead||o.fly||o.sk)continue;const dx=o.x-e.x,dz=o.z-e.z,f=dx*c+dz*sn,l=-dx*sn+dz*c;if(f>-5&&f<38&&Math.abs(l+6.4)<2.6)return 0}return 1};
if(bo&&e.ov<=0&&Math.abs(vo)<1&&blk>2&&blk<14&&vf>1.5){const ao=hz?bo.x:bo.z;if(Math.abs(ao-(Math.round((ao-H)/G)*G+H))>14&&clr())e.ov=5}
let tv=cr,yl=0;if(bo)tv=cl(vo+(blk-(3+Math.max(0,vf)*.5))*.8,0,cr);if(bo&&blk<1.5)tv=0;else if(bo&&e.ov>0)tv=Math.max(tv,Math.min(3,cr));
if(dI>0&&dI<11&&!e.go){const ix=hz?ni:ctr,iz=hz?ctr:ni;for(const o of E){if(o===e||o.dead||o.fly||o.sk)continue;const sp=Math.hypot(o.vx,o.vz);if(sp<3||Math.hypot(o.x-ix,o.z-iz)>16)continue;if(Math.abs((o.vx*c+o.vz*sn)/sp)<.6){if(dI<7)tv=0;else tv=Math.min(tv,3);yl=1;break}}}
tv=Math.min(tv,cr*(1-.45*Math.abs(s)));
const hold=Math.abs(vf)<.8&&tv<.5;e.dS=hold?e.dS+dt:0;
if(hold){if(yl&&e.dS>2.5){e.go=3;e.dS=0}
else if(bo&&kill&&e.dS>3){bo.dead=1;rmE(bo);e.dS=0}
else if(bo&&e.dS>2){if(clr()){e.ov=5;e.dS=0}else if(e.dS>5){e.rv=1.2;e.dS=0}}
else if(e.dS>5){e.rv=1.2;e.dS=0}}
return[cl((tv-vf)*.35,-1,.5),s]}
function demoCtl(dt){return laneAI(me,dt,8,1)}
