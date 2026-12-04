/* Copturbo — Game loop: update (step), game over, HUD and rendering (render) */
function step(dt){const fz=st==='dying'||st==='over';time+=dt;if(dm)me.hp=me.mx;if(!me.dead&&!dm)score+=dt*5;shake*=.9;pvi=Math.max(0,pvi-dt);hi=Math.max(0,hi-dt);
if(fz){}else if(me.k==='man'){let tg=me.tg;if(tg&&tg.dead)tg=me.tg=null;
if(me.sw){me.wt=(me.wt||0)+dt;if(me.wt>=10)me.hp=0;const sh=shore(me.x,me.z);if(sh)me.a+=cl(ang(Math.atan2(sh[1]-me.z,sh[0]-me.x)-me.a),-1,1)*10*dt}
else{me.wt=0;if(tg){me.a+=cl(ang(Math.atan2(tg.z-me.z,tg.x-me.x)-me.a),-1,1)*12*dt;if(pts(tg).some(p=>Math.hypot(p[0]-me.x,p[1]-me.z)<tg.r+me.r+.3))enter(tg)}
else{const ja=joyAng();me.a+=ja===null?((K('arrowright','d')?1:0)-(K('arrowleft','a','q')?1:0))*3*dt:cl(ang(ja-me.a),-8*dt,8*dt)}}
if(me.k==='man'){const sp=me.sw?4.5:(tg?13:11)*runB;me.vx=Math.cos(me.a)*sp;me.vz=Math.sin(me.a)*sp}}
else if(dm){const q=demoCtl(dt);drive(me,q[0],q[1],0,dt)}else{const q=joyDrive(me);drive(me,q?q[0]:(K('arrowup','w','z')?1:0)-(K('arrowdown','s')?1:0),q?q[1]:(K('arrowright','d')?1:0)-(K('arrowleft','a','q')?1:0),keys[' '],dt)}
for(const e of E){if(e===me)continue;if(fz){e.vx=e.vz=0;continue}if(e.sk){e.vx*=Math.exp(-2*dt);e.vz*=Math.exp(-2*dt);continue}if(fzT>0&&(e.en||e.of||e.bm)){e.vx=e.vz=0;if(!e.ice)ice(e);continue}if(e.ice)unice(e);if(e.en)aiE(e,dt);else if(e.of)aiOff(e,dt);else if(e.bm)aiBomb(e,dt);else if(e.sup)aiSup(e,dt);else if(e.ai==='drive'){const q=laneAI(e,dt,e.cr||11);drive(e,q[0],q[1],0,dt)}else drive(e,0,0,1,dt);e.hc-=dt}
for(const e of E){e.x+=e.vx*dt;e.z+=e.vz*dt}
for(const e of E){if(e.fly||e.dead||fz)continue;const w=water(e.x,e.z);
if(e.k==='man'){if(w&&!e.sw)splash(e.x,e.z,10);e.sw=w;if(w)e.tg=null}
else if(w&&!e.sk){e.sk=1;e.skt=0;splash(e.x,e.z,18);if(e===me)eject(e)}
if(e.sk){e.skt+=dt;if(e.skt>4){e.dead=1;rmE(e)}}}
for(const e of E)if(!fz&&!e.fly&&!e.sk){const i=hitWorld(e);if(e.k!=='man'&&i>7)dmg(e,(i-7)*.7*e.m**.3),e===me&&(shake=Math.max(shake,i*.03))}
if(!fz)pairs();for(const e of E)smoke(e,dt),dust(e,dt);for(const e of E)if(e.hp<=0&&!e.dead)die(e);
for(const e of E)if(!e.dead&&e!==me&&Math.hypot(e.x-me.x,e.z-me.z)>190){e.dead=1;rmE(e)}
E=E.filter(e=>!e.dead);
if(!fz)for(const b of B){b.o.position.x+=b.vx*dt;b.o.position.z+=b.vz*dt;b.l-=dt;if(solidC(Math.floor(b.o.position.x/T),Math.floor(b.o.position.z/T)))b.l=0;if(Math.hypot(me.x-b.o.position.x,me.z-b.o.position.z)<me.r+.6){if(b.of){if(me.k==='man')hurt(1);else dmg(me,6)}else dmg(me,b.u?5:8);b.l=0}if(b.l<=0)sc.remove(b.o)}B=B.filter(b=>b.l>0);
for(const f of F){if(f.l0===undefined)f.l0=f.l;f.o.position.x+=f.vx*dt;f.o.position.z+=f.vz*dt;if(f.d){f.o.position.y+=f.vy*dt;const t=Math.max(0,f.l/f.l0);f.o.scale.setScalar(f.s0*(1+(1-t)*1.2));f.o.al=fo(t)}else if(f.sm){f.o.position.y+=f.vy*dt;f.o.scale.multiplyScalar(1+dt*1.3);f.o.al=fo(f.l/f.l0)}else if(f.fb)fbStep(f,dt);else{f.vy-=20*dt;f.o.position.y=Math.max(.2,f.o.position.y+f.vy*dt)}f.l-=dt;if(f.l<=0)sc.remove(f.o)}F=F.filter(f=>f.l>0);
if(!dm&&!fz){supStep(dt);airStep(dt);if(R()<dt*2)spEn();if(BL.length<18&&R()<dt*.6)spBill()}
{let got=0;for(const b of BL){b.o.rotation.y=time*2+b.p;b.o.position.y=.55+Math.sin(time*4+b.p)*.12;const d=Math.hypot(me.x-b.x,me.z-b.z);
if(!me.dead&&!dm&&d<me.r+1.6){got++;pop(b.x,b.z);sc.remove(b.o);b.l=0}else if(d>140){sc.remove(b.o);b.l=0}}
if(got){earn(5*got,'bi',got);$('mo').animate([{transform:'scale(1.4)',color:'#4ade80'},{transform:'scale(1)',color:'#fff'}],{duration:250})}BL=BL.filter(b=>b.l!==0)}if(!fz&&E.filter(e=>e.k==='civ').length<14&&R()<dt*2)spCiv(70*cl(80/S.zm,1,1.5),105*cl(80/S.zm,1,1.5));
near=null;if(me.k==='man'){let bd=30;for(const e of E)if(e.k!=='man'&&!e.fly&&Math.hypot(e.vx,e.vz)<2.5&&!e.sk){const d=Math.hypot(me.x-e.x,me.z-e.z);if(d<bd){bd=d;near=e}}}
if(me.hp<=0&&!me.dead)die(me)}
function over(){st='over';runEnd();$('os').textContent=Math.floor(score);show('o')}
let sl=0,bfS='';function hud(){bfHud();window.tcUpd&&tcUpd();const L=lvl();$('ox').style.display=me.sw?'block':'none';$('oxb').style.width=cl(1-(me.wt||0)/10,0,1)*100+'%';$('sc').textContent=Math.floor(score);$('mo').textContent='$'+(S.money+pend());miTick();$('hb').style.width=cl(me.hp/me.mx,0,1)*100+'%';[...$('pv').children].forEach((c,i)=>c.className=i<pv?'':'x');
const s=$('sir');if(sl!=L){sl=L;s.innerHTML=L>=10?'👽👽👽👽👽':Array(L).fill('<div class="d"></div>').join('')}
if(L<10)[...s.children].forEach((d,i)=>d.style.background=(i+Math.floor(time*4))%2?'#e63946':'#3b82f6')}
function render(dt){if(me&&me.mesh)me.mesh.visible=!(pvi>0&&Math.floor(time*14)%2);for(const e of E){if(e.fly)flyAlt(e,dt);e.mesh.position.set(e.x,e.fly?e.alt:-(e.skt||0)*.8-(e.sw?1.1:0),e.z);e.mesh.rotation.y=-e.a;if(e.mesh.rot&&!e.ice)e.mesh.rot.rotation.y=time*25;if(e.mesh.trot&&!e.ice)e.mesh.trot.rotation.z=time*35;if(e.mesh.rig)anim(e,dt);
if(e.mesh.l1){const f=Math.floor(time*8)%2;e.mesh.l1.material.color.set(f?'#f22':'#222');e.mesh.l2.material.color.set(f?'#222':'#27f')}}
SHM.visible=shT>0&&!me.dead&&(shT>3||Math.floor(time*10)%2===0);if(SHM.visible){const mn=me.k==='man';SHM.position.set(me.x,mn?1.1:1,me.z);SHM.rotation.y=-me.a;SHM.scale.set(mn?2.4:me.l+1.6,2.6,mn?2.4:me.w+1.6)}
{let tg2=null,bd=1e9;if(me&&!me.dead)for(const c of CR)if(c.land){const d=Math.hypot(c.x-me.x,c.z-me.z);if(d<bd){bd=d;tg2=c}}
ARW.visible=!!tg2&&bd>9;if(ARW.visible){const k=Math.max(1,100/S.zm),a=Math.atan2(tg2.z-me.z,tg2.x-me.x),r=(5+Math.sin(time*6)*.5)*k;ARW.position.set(me.x+Math.cos(a)*r,0,me.z+Math.sin(a)*r);ARW.rotation.y=-a;ARW.scale.setScalar(k)}}
camp.x+=(me.x-camp.x)*.1;camp.z+=(me.z-camp.z)*.1;const sh=shake;const tp=S.view==='top',cd=35*Math.max(1,100/S.zm);cam.up.set(0,tp?0:1,tp?-1:0);cam.position.set(camp.x+(tp?0:cd)+(R()-.5)*sh,tp?60:cd,camp.z+(tp?0:cd)+(R()-.5)*sh);cam.lookAt(camp.x,0,camp.z);
sunSnap();sync(camp.x,camp.z);updLine();fade(dt);flushP();ren.render(sc,cam)}
