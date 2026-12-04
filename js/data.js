/* Copturbo — Data: vehicles (V), enemies (TY), player state (S) and localStorage save */
const V={
sedan:{n:'Sedan',sp:30,hp:120,w:2.2,l:4.6,m:1,p:0,r:0},
citadine:{n:'City Car',sp:27,hp:80,w:2,l:3.8,m:.8,p:250,r:0,ac:1.15,tn:1.2},
hatch:{n:'Hatchback',sp:28,hp:90,w:2,l:3.9,m:.85,p:300,r:0,ac:1.1,tn:1.15},
coupe:{n:'Coupe',sp:34,hp:110,w:2.2,l:4.4,m:1,p:400,r:1,ac:1.1,tn:1.05},
taxi:{n:'Taxi',sp:30,hp:110,w:2.2,l:4.6,m:1,p:450,r:0,ac:1,tn:1},
break:{n:'Wagon',sp:29,hp:140,w:2.3,l:5,m:1.1,p:500,r:0,ac:.9,tn:.9},
van:{n:'Van',sp:25,hp:170,w:2.4,l:5.4,m:1.6,p:600,r:0,ac:.8,tn:.8},
truck:{n:'Truck',sp:26,hp:300,w:3,l:6.5,m:2.5,p:700,r:1,ac:.8,tn:.75},
minibus:{n:'Minibus',sp:24,hp:200,w:2.5,l:6,m:2,p:800,r:1,ac:.7,tn:.65},
bus:{n:'Bus',sp:24,hp:260,w:2.8,l:8,m:3.5,p:900,r:1,ac:.6,tn:.5},
pickup:{n:'Pickup',sp:31,hp:170,w:2.4,l:5.2,m:1.5,p:950,r:1,ac:1,tn:.85},
suv:{n:'SUV',sp:30,hp:190,w:2.5,l:4.8,m:1.6,p:1000,r:1,ac:.95,tn:.9},
camper:{n:'Camper',sp:24,hp:230,w:2.6,l:6.4,m:2.2,p:1050,r:1,ac:.65,tn:.6},
offroad:{n:'Off-Roader',sp:31,hp:200,w:2.5,l:4.3,m:1.5,p:1100,r:1,ac:1.1,tn:.95},
rallye:{n:'Rally',sp:36,hp:115,w:2.2,l:4.4,m:.95,p:1200,r:1,ac:1.2,tn:1.15},
kart:{n:'Go-Kart',sp:31,hp:60,w:1.7,l:2.6,m:.5,p:1250,r:1,ac:1.5,tn:1.5},
limo:{n:'Limousine',sp:30,hp:150,w:2.3,l:8.2,m:2,p:1300,r:1,ac:.8,tn:.5},
roadster:{n:'Roadster',sp:38,hp:90,w:2.1,l:4.2,m:.85,p:1400,r:1,ac:1.25,tn:1.15},
sport:{n:'Sport',sp:42,hp:100,w:2.2,l:4.6,m:.9,p:1500,r:2,ac:1.3,tn:1.1},
buggy:{n:'Buggy',sp:34,hp:100,w:2.3,l:3.8,m:.8,p:1550,r:1,ac:1.3,tn:1.25},
tractor:{n:'Tractor',sp:20,hp:260,w:2.6,l:4.8,m:2.4,p:1600,r:1,ac:.9,tn:.8},
muscle:{n:'Muscle',sp:38,hp:140,w:2.4,l:4.9,m:1.3,p:1800,r:2,ac:1.3,tn:.8},
hotrod:{n:'Hot Rod',sp:40,hp:110,w:2.2,l:4.4,m:.95,p:2000,r:2,ac:1.35,tn:.9},
tanker:{n:'Tanker',sp:26,hp:40,w:2.8,l:7.4,m:2.8,p:2200,r:2,ac:.75,tn:.65,bx:1},
dumptruck:{n:'Dump Truck',sp:24,hp:380,w:3,l:7,m:3.2,p:2400,r:2,ac:.6,tn:.55},
firetruck:{n:'Fire Truck',sp:28,hp:300,w:2.9,l:7.4,m:3,p:2600,r:2,ac:.8,tn:.6},
armored:{n:'Armored Truck',sp:27,hp:450,w:2.8,l:5.8,m:3.5,p:2800,r:2,ac:.8,tn:.7},
dragster:{n:'Dragster',sp:46,hp:60,w:2,l:5.6,m:.8,p:3000,r:2,ac:1.5,tn:.55},
monster:{n:'Monster',sp:32,hp:500,w:3.4,l:5.6,m:4,p:3500,r:3,ac:.9,tn:.85},
cybertruck:{n:'Cyber Truck',sp:40,hp:300,w:2.6,l:5.4,m:2.2,p:4500,r:3,ac:1.2,tn:.9},
hyper:{n:'Hypercar',sp:48,hp:70,w:2.2,l:4.6,m:.85,p:6000,r:3,ac:1.45,tn:1.1},
formula:{n:'Formula',sp:52,hp:55,w:2.1,l:4.8,m:.7,p:7000,r:3,ac:1.6,tn:1.3},
rocketcar:{n:'Rocket Car',sp:55,hp:45,w:2,l:5.2,m:.7,p:8000,r:3,ac:1.7,tn:.8}};
for(const k in V)V[k]=Object.assign({ac:1,tn:1},V[k]);
const VKS=Object.keys(V),pickV=()=>{const w=VKS.map(k=>[6,4,2,1][V[k].r]);let q=R()*w.reduce((a,b)=>a+b);for(let i=0;i<VKS.length;i++){q-=w[i];if(q<=0)return VKS[i]}return VKS[0]};
const TY={police:{sp:36,tn:1.5,hp:30,w:2.2,l:4.4,m:1,col:'#f5f5f5',pt:20,dis:1},swat:{sp:37,tn:1.6,hp:60,w:2.6,l:5,m:2,col:'#1c1f26',pt:40,ram:1},humvee:{sp:30,tn:1.3,hp:90,w:2.8,l:5.2,m:2,col:'#6b7a3a',pt:60},heli:{sp:22,hp:50,w:3,l:5,m:1,fly:1,col:'#2b3a55',pt:80},tank:{sp:10,hp:300,w:3.6,l:6.4,m:6,col:'#4a5a2a',shoot:1,pt:200},ufo:{sp:24,hp:120,w:4,l:4,m:1,fly:1,shoot:1,col:'#9aa4b5',pt:300}};
/* tasks: 3 slots (two $50, one $100), each a goal reached within a single run (cp: crash points, stl: cars stolen, kl: enemy vehicles destroyed, sc: score, bi: bills collected).
   Same tables as worker/index.js (the server decides the payout for accounts). SL: pool of each slot, MI: icon of each goal, MD: description. */
const MP=[[{k:'cp',n:200},{k:'stl',n:3},{k:'kl',n:8},{k:'sc',n:600},{k:'bi',n:25}],[{k:'cp',n:600},{k:'stl',n:7},{k:'kl',n:20},{k:'sc',n:1500},{k:'bi',n:70}]],SL=[0,0,1],MIS=SL.map(p=>MP[p]),MR=[50,50,100],MI={cp:'💥',stl:'🚗',kl:'🎯',sc:'★',bi:'💵'},
MD={cp:n=>`Score ${n} crash points in one run`,stl:n=>`Steal ${n} cars in one run`,kl:n=>`Destroy ${n} enemy vehicles in one run`,sc:n=>`Reach a score of ${n}`,bi:n=>`Collect ${n} bills in one run`};
let S={money:0,best:0,own:['sedan'],car:'sedan',col:0,cols:[0],mi:[0,1,0],zm:100,view:'iso'};
try{Object.assign(S,JSON.parse(localStorage.getItem('pr')||'{}'))}catch(e){}
function fixS(){S.zm=cl(+S.zm||100,50,200);if(S.view!=='top')S.view='iso';
S.own=(Array.isArray(S.own)?S.own:[]).filter(k=>V[k]);if(!S.own.length)S.own=['sedan'];if(!V[S.car]||!S.own.includes(S.car))S.car=S.own[0];
S.cols=(Array.isArray(S.cols)?S.cols:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<COLS.length);if(!S.cols.length)S.cols=[0];if(!S.cols.includes(S.col))S.col=S.cols[0];S.money=Math.max(0,+S.money||0);S.best=Math.max(0,+S.best||0);S.mi=[0,1,2].map(j=>{const v=Array.isArray(S.mi)?+S.mi[j]:0;return Number.isInteger(v)&&v>=0&&v<MIS[j].length?v:0});if(S.mi[1]===S.mi[0])S.mi[1]=(S.mi[0]+1)%MIS[1].length}
fixS();
/* fields synced to the account (see auth.js): money, cars, colors, best score. cloudHook is set by auth.js. */
const syncState=()=>({money:S.money,best:S.best,own:S.own,car:S.car,col:S.col,cols:S.cols});
let syncSig=JSON.stringify(syncState()),cloudHook=null;
const persist=()=>{try{localStorage.setItem('pr',JSON.stringify(S))}catch(e){}},
save=()=>{const q=JSON.stringify(syncState());if(q!==syncSig){syncSig=q;S.ts=Date.now();persist();cloudHook&&cloudHook()}else persist()};
