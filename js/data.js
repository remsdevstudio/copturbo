/* Police Road — Données : véhicules (V), ennemis (TY), état du joueur (S) et sauvegarde localStorage */
const V={
sedan:{n:'Berline',sp:30,hp:120,w:2.2,l:4.6,m:1,p:0,r:0},
citadine:{n:'Citadine',sp:27,hp:80,w:2,l:3.8,m:.8,p:250,r:0,ac:1.15,tn:1.2},
coupe:{n:'Coupé',sp:34,hp:110,w:2.2,l:4.4,m:1,p:400,r:1,ac:1.1,tn:1.05},
break:{n:'Break',sp:29,hp:140,w:2.3,l:5,m:1.1,p:500,r:0,ac:.9,tn:.9},
truck:{n:'Camion',sp:26,hp:300,w:3,l:6.5,m:2.5,p:700,r:1,ac:.8,tn:.75},
bus:{n:'Bus',sp:24,hp:260,w:2.8,l:8,m:3.5,p:900,r:1,ac:.6,tn:.5},
suv:{n:'SUV',sp:30,hp:190,w:2.5,l:4.8,m:1.6,p:1000,r:1,ac:.95,tn:.9},
rallye:{n:'Rallye',sp:36,hp:115,w:2.2,l:4.4,m:.95,p:1200,r:1,ac:1.2,tn:1.15},
sport:{n:'Sport',sp:42,hp:100,w:2.2,l:4.6,m:.9,p:1500,r:2,ac:1.3,tn:1.1},
muscle:{n:'Muscle',sp:38,hp:140,w:2.4,l:4.9,m:1.3,p:1800,r:2,ac:1.3,tn:.8},
tanker:{n:'Citerne',sp:26,hp:40,w:2.8,l:7.4,m:2.8,p:2200,r:2,ac:.75,tn:.65,bx:1},
monster:{n:'Monstre',sp:32,hp:500,w:3.4,l:5.6,m:4,p:3500,r:3,ac:.9,tn:.85},
hyper:{n:'Hypercar',sp:48,hp:70,w:2.2,l:4.6,m:.85,p:6000,r:3,ac:1.45,tn:1.1}};
for(const k in V)V[k]=Object.assign({ac:1,tn:1},V[k]);
const VKS=Object.keys(V),pickV=()=>{const w=VKS.map(k=>[6,4,2,1][V[k].r]);let q=R()*w.reduce((a,b)=>a+b);for(let i=0;i<VKS.length;i++){q-=w[i];if(q<=0)return VKS[i]}return VKS[0]};
const TY={police:{sp:36,tn:1.5,hp:30,w:2.2,l:4.4,m:1,col:'#f5f5f5',pt:20,dis:1},swat:{sp:37,tn:1.6,hp:60,w:2.6,l:5,m:2,col:'#1c1f26',pt:40,ram:1},humvee:{sp:30,tn:1.3,hp:90,w:2.8,l:5.2,m:2,col:'#6b7a3a',pt:60},heli:{sp:22,hp:50,w:3,l:5,m:1,fly:1,col:'#2b3a55',pt:80},tank:{sp:10,hp:300,w:3.6,l:6.4,m:6,col:'#4a5a2a',shoot:1,pt:200},ufo:{sp:24,hp:120,w:4,l:4,m:1,fly:1,shoot:1,col:'#9aa4b5',pt:300}};
let S={money:0,best:0,own:['sedan'],car:'sedan',col:0,cols:[0],zm:100,view:'iso'};
try{Object.assign(S,JSON.parse(localStorage.getItem('pr')||'{}'))}catch(e){}
S.zm=cl(+S.zm||100,50,200);if(S.view!=='top')S.view='iso';
const save=()=>{try{localStorage.setItem('pr',JSON.stringify(S))}catch(e){}};
