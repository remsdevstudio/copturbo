/* Copturbo — Touch controls: pixel joystick (left), car button (right: get in / out), page scroll lock, size adapted to the screen */
var joy={x:0,y:0},jrv=0;
/* joystick direction -> world heading (null when idle); screen up = world (-1,-1) in isometric view, -z in top-down view */
function joyAng(){if(!joy.x&&!joy.y)return null;const t=S.view==='top',k=Math.SQRT1_2;return Math.atan2(t?-joy.y:-(joy.x+joy.y)*k,t?joy.x:(joy.x-joy.y)*k)}
/* car: steer toward the joystick direction, reversing when the target is mostly behind. Returns [throttle, steer] or null when idle */
function joyDrive(e){const g=Math.hypot(joy.x,joy.y);if(!g){jrv=0;return null}
const t=joyAng(),er=Math.abs(ang(t-e.a));jrv=jrv?er>1.2:er>1.9;
const vf=e.vx*Math.cos(e.a)+e.vz*Math.sin(e.a),tn=e.tn||1,sm=cl(21.4*Math.sqrt(tn)/Math.max(Math.abs(vf),1),.2,1),
s=cl(ang(t-(jrv?e.a+PI:e.a))*2.5,-sm,sm);
return[(jrv?-1:1)*Math.max(g,.3),jrv?-s:s]}
(()=>{
const tc=$('tc'),jz=$('jz'),jw=$('jw'),jk=$('jk'),cb=$('cb'),DZ=.12;
let touch=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(hover:hover)').matches),pid=null,cx=0,cy=0;
const rel=()=>{joy.x=joy.y=0;pid=null;jw.classList.remove('dn');jk.style.transform=''},
vis=()=>{const on=touch&&scr==='';tc.style.display=on?'block':'none';document.body.classList.toggle('touch',touch);if(!on)rel()};
/* joystick: analog output in joy.x / joy.y (-1..1, y up), knob snapped to the 16-px art grid */
const mv=e=>{const w=jw.offsetWidth,q=w/16,r=w*.27;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>r){dx*=r/d;dy*=r/d}
const nx=dx/r,ny=dy/r,g=Math.hypot(nx,ny);if(g<DZ)joy.x=joy.y=0;else{const k=(g-DZ)/(1-DZ)/g;joy.x=nx*k;joy.y=-ny*k}
jk.style.transform='translate('+Math.round(dx/q)*q+'px,'+Math.round(dy/q)*q+'px)'};
jz.addEventListener('pointerdown',e=>{if(pid!==null)return;e.preventDefault();pid=e.pointerId;const b=jw.getBoundingClientRect();cx=b.left+b.width/2;cy=b.top+b.height/2;try{jz.setPointerCapture(pid)}catch(_){}jw.classList.add('dn');mv(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===pid){e.preventDefault();mv(e)}});
const up=e=>{if(e.pointerId===pid)rel()};
for(const t of['pointerup','pointercancel','lostpointercapture'])jz.addEventListener(t,up);
/* car button (same action as the E key) */
cb.addEventListener('pointerdown',e=>{e.preventDefault();cb.classList.add('dn');act()});
for(const t of['pointerup','pointercancel','pointerleave'])cb.addEventListener(t,()=>cb.classList.remove('dn'));
/* scroll / zoom lock everywhere except the scrollable panels (popups, car collection, inputs) */
const free=t=>t&&t.closest&&t.closest('input,textarea,.pop,#col');
document.addEventListener('touchmove',e=>{if(!free(e.target))e.preventDefault()},{passive:false});
for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault());
tc.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',rel);document.addEventListener('visibilitychange',()=>{if(document.hidden)rel()});
/* hybrid devices: controls appear on the first touch */
addEventListener('touchstart',()=>{if(!touch){touch=true;vis()}},{passive:true});
window.tcShow=vis;
window.tcUpd=()=>cb.classList.toggle('off',me.k==='man'&&!near&&!me.tg);
})();
