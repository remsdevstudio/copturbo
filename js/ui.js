/* Copturbo — User interface: screen transitions, garage, cars roulette, reveal popup, settings, keyboard */
let trT=0,ready=0;
function show(id){const prev=scr,anim=ready&&prev!==id,ps=[...document.querySelectorAll('.p')],d=(id==='m'||(prev==='w'&&id==='g'))?-1:1;ready=1;clearTimeout(trT);
ps.forEach(p=>{p.classList.remove('on','sin','sout');p.style.removeProperty('--d')});
const nin=id?$(id):null,nout=prev?$(prev):null;if(nin)nin.classList.add('on');
if(anim){if(nin){nin.style.setProperty('--d',d);nin.classList.add('sin')}if(nout&&nout!==nin){nout.style.setProperty('--d',d);nout.classList.add('sout')}trT=setTimeout(()=>ps.forEach(p=>{p.classList.remove('sin','sout');p.style.removeProperty('--d')}),600)}
const pl=id==='';$('hud').style.display=$('hp').style.display=pl?'flex':'none';$('pv').style.display=pl?'block':'none';$('cog').style.display=pl?'flex':'none';$('bf').style.display=$('mi').style.display=pl?'flex':'none';$('set').classList.remove('on');scr=id;gOn=id==='g'||id==='w';if(!pl)$('ox').style.display='none';window.tcShow&&tcShow()}
const VK=Object.keys(V),PRICE=500,DUP=250,RN=['Common','Rare','Epic','Legendary'];
let gOn=0,busy=0,popOn=0,P1,P2,scr='',rot=0;
/* garage preview: isometric orthographic camera (same angle as the game), framed on each car; drag to rotate the car (no zoom) */
function mkPrev(el){const r=new THREE.WebGLRenderer({antialias:false,alpha:true});r.setPixelRatio(1);r.setSize(320,184,false);el.appendChild(r.domElement);
const s=new THREE.Scene(),dl=new THREE.DirectionalLight(0xffffff,.9),f=new THREE.Mesh(new THREE.BoxGeometry(60,.3,60),M('#2a3148')),c=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
dl.position.set(6,10,8);f.position.y=-.15;s.add(new THREE.HemisphereLight(0xffffff,0x445566,.95),dl,f);c.position.set(20,20,20);
const o={el,r,s,c,m:null,ya:.6,vel:0,idle:9,drag:0,lx:0,lt:0,
tick(dt){if(this.drag)return;this.idle+=dt;if(Math.abs(this.vel)>.02){this.ya+=this.vel*dt;this.vel*=Math.exp(-3*dt)}else if(this.idle>2)this.ya+=dt*.8;if(this.m)this.m.rotation.y=this.ya},
set(k){const v=V[k];if(this.m){this.s.remove(this.m);this.m.traverse(q=>{if(q.isMesh){q.geometry.dispose()}})}
this.m=mkMesh('car',COLS[S.col],v.l,v.w,k);this.s.add(this.m);this.m.rotation.y=this.ya;el.style.borderColor=RC[v.r];
const H=new THREE.Box3().setFromObject(this.m).max.y,R=Math.hypot(v.l,v.w)/2,hw=Math.max(R*1.08+.4,(.577*R+.408*H+.45)*1.739),hh=hw/1.739;
Object.assign(this.c,{left:-hw,right:hw,top:hh,bottom:-hh});this.c.updateProjectionMatrix();this.c.lookAt(0,H/2,0)}};
el.style.touchAction='none';el.style.cursor='grab';el.style.userSelect='none';
el.onpointerdown=e=>{o.drag=1;o.vel=0;o.idle=0;o.lx=e.clientX;o.lt=performance.now();el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'};
el.onpointermove=e=>{if(!o.drag)return;const n=performance.now(),dx=e.clientX-o.lx,d=Math.max(1,n-o.lt)/1000;o.ya+=dx*.015;o.vel=cl(o.vel*.5+dx*.015/d*.5,-12,12);o.lx=e.clientX;o.lt=n;if(o.m)o.m.rotation.y=o.ya};
el.onpointerup=el.onpointercancel=()=>{if(!o.drag)return;o.drag=0;o.idle=0;if(performance.now()-o.lt>80)o.vel=0;el.style.cursor='grab'};
return o}
const bar=(l,x,mx,c)=>{const n=cl(Math.round(x/mx*5),1,5);return`<div class="st"><span>${l}</span><i>${('<u style="background:'+c+'"></u>').repeat(n)}${'<u></u>'.repeat(5-n)}</i></div>`},
stats=k=>{const v=V[k];return bar('Speed',v.sp,50,'#38bdf8')+bar('Handling',v.tn,1.3,'#a78bfa')+bar('Durability',v.hp,500,'#ef4444')};
function initP(){if(!P1){P1=mkPrev($('gp'));P2=mkPrev($('qw'))}}
let TR,TS,TC,TB={},THc=-1;
function thumb(k){if(THc!==S.col){TB={};THc=S.col}if(TB[k])return TB[k];
if(!TR){TR=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});TR.setPixelRatio(1);TR.setSize(160,120,false);TS=new THREE.Scene();const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(6,10,8);TS.add(new THREE.HemisphereLight(0xffffff,0x445566,.95),dl);TC=new THREE.OrthographicCamera(-1,1,1,-1,.1,100)}
const v=V[k],m=mkMesh('car',COLS[S.col],v.l,v.w,k),hw=.5*(v.l+v.w)*.85+.5,hh=hw*.75;TS.add(m);
Object.assign(TC,{left:-hw,right:hw,top:hh,bottom:-hh});TC.updateProjectionMatrix();TC.position.set(20,20,20);TC.lookAt(0,.8,0);TR.render(TS,TC);
const u=TR.domElement.toDataURL();TS.remove(m);m.traverse(o=>{if(o.isMesh){o.geometry.dispose()}});return TB[k]=u}
let cbz=0;
/* color purchase ($100): an account buys it on the server, a guest locally */
async function buyCol(i){if(S.money<100||cbz)return;cbz=1;try{if(AU){const t=await authToken();if(!t)throw 0;adopt((await api('/shop/color',{idToken:t,i})).data)}else{S.money-=100;S.cols.push(i);S.col=i;save()}}catch(e){}cbz=0;rg()}
function rg(){const k=S.car,v=V[k];$('gm').textContent='$ '+S.money;
$('gn').innerHTML=`${v.n}<small>✓ equipped</small>`;$('gs').innerHTML=stats(k);
$('gk').innerHTML='';COLS.forEach((c,i)=>{const d=document.createElement('div');d.className='k'+(S.col===i?' s':'')+(S.cols.includes(i)?'':' x');d.style.background=c;
d.onclick=()=>{if(S.cols.includes(i)){S.col=i;save();rg()}else buyCol(i)};$('gk').appendChild(d)});
$('cc').textContent=`COLLECTION ${S.own.length}/${VK.length}`;
const g=$('col');g.innerHTML='';VK.forEach(q=>{const o=S.own.includes(q),w=V[q],d=document.createElement('div');d.className='t'+(q===S.car?' s':'')+(o?'':' lk');d.style.borderColor=RC[w.r];
d.innerHTML=o?`<img src="${thumb(q)}" alt="">${w.n}`:'<div class="q">?</div>???';if(o)d.onclick=()=>{S.car=q;save();rg()};g.appendChild(d)});
if(P1)P1.set(k)}
/* pixel trophy drawn on the wheel canvas once the collection is complete (taken from the SVG sprite) */
const TI=new Image();TI.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'+$('i-trophy').innerHTML+'</svg>');
let WL=[],SEG=[];const RW=[4,3,2,1];
function rw(){const b=$('wb');$('wm').textContent='$ '+S.money;b.textContent=WL.length?'$'+PRICE:'COMPLETE';b.classList.toggle('no',busy||!WL.length||S.money<PRICE)}
/* roulette: one slice per rarity, its size = the chance of drawing that rarity among the cars still locked */
function prepW(){WL=VK.filter(k=>!S.own.includes(k));const c=$('wc'),x=c.getContext('2d'),H=c.width/2,tot=WL.reduce((s,k)=>s+RW[V[k].r],0);
c.style.transition='none';rot=0;c.style.transform='none';void c.offsetWidth;c.style.transition='';x.clearRect(0,0,c.width,c.height);
SEG=[];let cum=0;for(let r=0;r<4;r++){const n=WL.filter(k=>V[k].r===r).length;if(!n)continue;const p=n*RW[r]/tot;SEG.push({r,n,p,a0:cum,a1:cum+p*360});cum+=p*360}
$('wl').innerHTML=SEG.map(s=>`<span><i style="background:${RC[s.r]}"></i>${RN[s.r]} ${s.p<.01?'<1':Math.round(s.p*100)}% (${s.n})</span>`).join('');
if(!WL.length){x.beginPath();x.arc(H,H,H-4,0,2*PI);x.fillStyle='#171c36';x.fill();x.lineWidth=3;x.strokeStyle='#000';x.stroke();x.imageSmoothingEnabled=false;x.drawImage(TI,H-48,H-48,96,96);rw();return}
SEG.forEach(s=>{const st=(s.a0-90)*PI/180,en=(s.a1-90)*PI/180;x.beginPath();x.moveTo(H,H);x.arc(H,H,H-4,st,en);x.closePath();x.fillStyle=RC[s.r];x.fill();x.lineWidth=3;x.strokeStyle='#000';x.stroke();
if(s.a1-s.a0>=9){const mid=(s.a0+s.a1)/2*PI/180,lf=mid>PI,t=RN[s.r].toUpperCase();x.save();x.translate(H,H);x.rotate(mid-PI/2+(lf?PI:0));x.font='13px "Press Start 2P",monospace';x.textBaseline='middle';x.textAlign='center';x.lineJoin='round';x.lineWidth=5;x.strokeStyle='#000';x.fillStyle='#fff';const X=lf?-H*.6:H*.6;x.strokeText(t,X,0);x.fillText(t,X,0);x.restore()}});
x.beginPath();x.arc(H,H,28,0,2*PI);x.fillStyle='#ffd60a';x.fill();x.lineWidth=4;x.strokeStyle='#000';x.stroke();rw()}
async function spin(){if(busy||popOn||!WL.length)return;const b=$('wb'),no=()=>{b.classList.add('sh');setTimeout(()=>b.classList.remove('sh'),300)};
if(S.money<PRICE)return no();
busy=1;let k;/* an account draws on the server (the price and the prize are decided there), a guest locally */
if(AU){try{const tk=await authToken();if(!tk)throw 0;const d=await api('/shop/spin',{idToken:tk});k=d.car;adopt(d.data)}catch(e){busy=0;return no()}}
else{S.money-=PRICE;const w=WL.map(q=>[4,3,2,1][V[q].r]);let r=R()*w.reduce((a,c)=>a+c);k=WL[0];for(let i=0;i<WL.length;i++){r-=w[i];if(r<=0){k=WL[i];break}}S.own.push(k);S.car=k;save()}
rw();
const sg=SEG.find(g=>g.r===V[k].r)||SEG[0],t=sg.a0+(sg.a1-sg.a0)*(.1+R()*.8);rot+=1800+((((-t-rot)%360)+360)%360);
$('wc').style.transform=`rotate(${rot}deg)`;setTimeout(()=>reveal(k),4400)}
function reveal(k){const v=V[k];$('qc').style.setProperty('--rc',RC[v.r]);
const q=$('qr');q.textContent=RN[v.r].toUpperCase();q.style.color=RC[v.r];q.className=v.r==3?'lg':'';
$('qn').textContent=v.n;const b=$('qb');b.textContent='★ NEW! ★';b.style.color='#4ade80';
$('qs').innerHTML=stats(k);P2.set(k);popOn=1;$('qu').classList.add('on');
prepW();$('qa').innerHTML='<svg class="ic"><use href="#i-retry"/></svg><span>$'+PRICE+'</span>';$('qa').style.display=WL.length?'':'none';$('qa').style.opacity=S.money<PRICE?.45:1}
function closePop(){popOn=0;busy=0;$('qu').classList.remove('on');rw()}
$('wb').onclick=spin;$('qo').onclick=closePop;$('qa').onclick=()=>{closePop();spin()};
const menu=()=>{$('bs').textContent='★ '+S.best;setup();st='menu';miRender(1);show('m')},go=()=>{setup();runBegin();st='play';show('')};
$('play').onclick=()=>{if(st!=='menu')return;score=0;time=0;pv=5;pvi=0;hi=0;runBegin();st='play';show('')};$('re').onclick=go;$('ho').onclick=menu;$('gar').onclick=()=>{initP();rg();show('g')};$('gw').onclick=()=>{prepW();show('w')};$('wx').onclick=()=>{if(!busy){rg();show('g')}};$('gx').onclick=menu;
function setUI(){$('zr').value=S.zm;$('zv').textContent=S.zm+'%';$('v0').classList.toggle('s',S.view==='iso');$('v1').classList.toggle('s',S.view==='top')}
function tgSet(){if(st==='play'){st='pause';shake=0;setUI();$('set').classList.add('on')}else if(st==='pause'){st='play';$('set').classList.remove('on')}document.activeElement&&document.activeElement.blur()}
$('cog').onclick=tgSet;$('so').onclick=tgSet;$('sq').onclick=()=>{if(st==='pause')runEnd();save();menu()};
$('zr').oninput=e=>{S.zm=+e.target.value;rs();setUI();save()};$('zr').onchange=()=>$('zr').blur();
$('v0').onclick=()=>{S.view='iso';setUI();save();$('v0').blur()};$('v1').onclick=()=>{S.view='top';setUI();save();$('v1').blur()};
/* E key and mobile car button: exit the vehicle; on foot, go steal the nearest car (or cancel) */
function act(){if(st!=='play')return;if(me.k==='man'){me.tg=me.tg?null:near}
else{const a=me.a+PI/2,c=me;const mn=body('man',c.x+Math.cos(a)*(c.w/2+1.2),c.z+Math.sin(a)*(c.w/2+1.2),{a,l:.1,w:1,r:.5,m:.2,hp:20,sp:7,col:'#e63946'});c.ai='park';c.k='civ';me=mn}}
onkeydown=e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();keys[k]=1;if(k==='escape'&&!e.repeat&&(st==='play'||st==='pause'))tgSet();if(k===' '||k.startsWith('arrow'))e.preventDefault();if(gOn&&!e.repeat){if(k==='escape')popOn?closePop():busy||(scr==='w'?(rg(),show('g')):menu());else if(k==='enter'||k===' ')popOn?closePop():scr==='w'&&spin()}
if(k==='e')act()};
onkeyup=e=>{if(e.target.tagName!=='INPUT')keys[e.key.toLowerCase()]=0};
