/* Police Road — Utilitaires, génération du monde (routes, biomes, eau, cellules solides) et palette de couleurs */
const $=i=>document.getElementById(i),R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),m=(a,b)=>((a%b)+b)%b,PI=Math.PI;
const ang=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
function h(x,y,s){let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((s|0)+1,2147483647);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
const T=16,road=(x,z)=>m(x,6)==0||m(z,6)==0,bio=(x,z)=>{const r=h(Math.floor(x/16),Math.floor(z/16),9);return r<.45?0:r<.7?1:r<.84?2:(Math.hypot(x,z)<24?0:3)};
const DEN=[.5,.3,.4,0],water=(x,z)=>bio(Math.floor(x/T),Math.floor(z/T))==3,solidC=(x,z)=>!road(x,z)&&h(x,z,1)<DEN[bio(x,z)],bh=(x,z)=>[6+h(x,z,2)*16,3+h(x,z,2)*4,2.5+h(x,z,2)*2][bio(x,z)];
const COLS=['#e63946','#2a9d8f','#f4a261','#457b9d','#9b5de5','#f1fa3b','#222','#fff'],RC=['#aaa','#4af','#a4f','#fa0'];
