/* Copturbo — Utilities, world generation (roads, biomes, water, solid cells) and color palette */
const $=i=>document.getElementById(i),R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),m=(a,b)=>((a%b)+b)%b,PI=Math.PI;
const ang=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
function h(x,y,s){let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((s|0)+1,2147483647);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
/* Biomes (regions of 16x16 cells): 0 city, 1 desert, 2 village, 3 water, 4 forest, 5 snow, 6 industrial, 7 farmland.
   lane = the 6-cell grid kept free of scenery (civilian traffic drives along it); road = lane that is actually paved:
   forests and snow never have roads, other biomes (except the city) lose their roads in ~20% of regions. */
const T=16,lane=(x,z)=>m(x,6)==0||m(z,6)==0,bio=(x,z)=>{const r=h(Math.floor(x/16),Math.floor(z/16),9),b=r<.3?0:r<.42?1:r<.5?2:r<.62?4:r<.72?5:r<.8?6:r<.9?7:3;return(b==3||b==4||b==5)&&Math.hypot(x,z)<24?0:b};
const road=(x,z)=>{if(!lane(x,z))return false;const b=bio(x,z);return b==0||b==3||(b!=4&&b!=5&&(Math.hypot(x,z)<24||h(Math.floor(x/16)*7+1000,Math.floor(z/16)*5-777,33)>.2))};
const DEN=[.5,.3,.4,0,.14,.24,.55,.26],water=(x,z)=>bio(Math.floor(x/T),Math.floor(z/T))==3,nogo=(x,z)=>water(x,z)||!road(Math.floor(x/T),Math.floor(z/T)),solidC=(x,z)=>!lane(x,z)&&h(x,z,1)<DEN[bio(x,z)],bh=(x,z)=>{const q=h(x,z,2);return[6+q*16,3+q*4,2.5+q*2,0,2.5+q*2,3+q*3,4+q*6,3+q*3][bio(x,z)]};
const COLS=['#e63946','#2a9d8f','#f4a261','#457b9d','#9b5de5','#f1fa3b','#222','#fff'],RC=['#aaa','#4af','#a4f','#fa0'];
