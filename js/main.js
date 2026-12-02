/* Copturbo — Startup: requestAnimationFrame animation loop and menu display */
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(st==='play'){step(dt);hud()}else if(st==='dying'){step(dt*.5);hud();dyt+=dt;if(dyt>2.2)over()}else if(st==='menu'){dm=1;step(dt);dm=0}else if(st==='over')step(dt);else time+=dt;render(dt);if(gOn){for(const p of[scr==='g'?P1:0,popOn?P2:0])if(p&&p.m){p.tick(dt);p.r.render(p.s,p.c)}}requestAnimationFrame(loop)}
/* intro screen: starts once the font is ready (no text jump), fades out smoothly after a few seconds, or on any click / key press */
const intro=$('intro');let introDone=0;
const introEnd=()=>{if(introDone)return;introDone=1;intro.classList.add('out');setTimeout(()=>intro.remove(),1000)};
intro.onclick=introEnd;addEventListener('keydown',introEnd,{once:true});
const introGo=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{intro.classList.add('go');setTimeout(introEnd,3600)}));
Promise.race([document.fonts?document.fonts.load('12px "Press Start 2P"','remsdev studio'):0,new Promise(r=>setTimeout(r,1200))]).catch(()=>{}).then(introGo);
$('pv').innerHTML='<b>♥</b>'.repeat(5);
/* heavy game setup runs after the intro has been painted, so the fade-in is never blocked */
requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{menu();requestAnimationFrame(loop)},60)));
