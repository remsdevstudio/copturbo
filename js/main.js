/* Police Road — Démarrage : boucle d'animation requestAnimationFrame et affichage du menu */
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(st==='play'){step(dt);hud()}else if(st==='dying'){step(dt*.5);hud();dyt+=dt;if(dyt>2.2)over()}else if(st==='menu'){dm=1;step(dt);dm=0}else time+=dt;render(dt);if(gOn){pa+=dt*.8;for(const p of[scr==='g'?P1:0,popOn?P2:0])if(p&&p.m){p.m.rotation.y=pa;p.r.render(p.s,p.c)}}requestAnimationFrame(loop)}
$('pv').innerHTML='<b>♥</b>'.repeat(5);menu();requestAnimationFrame(loop);
