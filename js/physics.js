/* Copturbo — Physics: driving (handling), collisions with the scenery, damage, vehicle-to-vehicle collisions */
function drive(e,thr,s,hb,dt){let c=Math.cos(e.a),sn=Math.sin(e.a),vf=e.vx*c+e.vz*sn;const vl=-e.vx*sn+e.vz*c;
vf+=thr*e.sp*(e.ac||1)*(thr*vf<0?2.5:.8)*dt;vf=cl(vf,-e.sp*.4,e.sp);vf*=Math.exp(-(thr?.15:.7)*dt);if(hb)vf*=Math.exp(-1.2*dt);
const wx=vf*c-vl*sn,wz=vf*sn+vl*c,tn=e.tn||1;
/* HANDLING (everything derives from 'handling' tn): cornering speed limit vc = 23.8*sqrt(tn).
   r = steering*speed/vc; above 1 the tires lose grip: traction collapses (r^-4), the body oversteers
   and goes into a slide/spin. Grip only returns gradually (~0.3 s) => you must counter-steer / lift off the throttle. */
const r=Math.abs(s)*Math.abs(vf)/(23.8*Math.sqrt(tn)),tg=r>1?cl(Math.pow(r,-4),.04,1):1;if(e.gs===undefined)e.gs=1;e.gs=tg<e.gs?tg:e.gs+(tg-e.gs)*(1-Math.exp(-3*dt));
e.a+=s*dt*2.6*tn*cl(vf/6,-1,1)*(1+.4*cl(r-1,0,1));c=Math.cos(e.a);sn=Math.sin(e.a);
const g=20*Math.pow(tn,2.5)*e.gs*(hb?.2:1),f2=wx*c+wz*sn,l2=(-wx*sn+wz*c)*Math.exp(-g*dt);e.vx=f2*c-l2*sn;e.vz=f2*sn+l2*c}
const pts=e=>{const c=Math.cos(e.a),s=Math.sin(e.a),d=e.l*.25,f=e.ram?e.l*.42:d;return[[e.x+c*f,e.z+s*f],[e.x-c*d,e.z-s*d]]};
function hitWorld(e){let imp=0;
const push=(p,qx,qz,r)=>{let dx=p[0]-qx,dz=p[1]-qz,d=Math.hypot(dx,dz);if(d<e.r+r){if(d<1e-4){dx=1;dz=0;d=1}const nx=dx/d,nz=dz/d,pen=e.r+r-d;e.x+=nx*pen;e.z+=nz*pen;p[0]+=nx*pen;p[1]+=nz*pen;const vn=e.vx*nx+e.vz*nz;if(vn<0){e.vx-=1.35*vn*nx;e.vz-=1.35*vn*nz;imp=Math.max(imp,-vn)}}};
for(const p of pts(e)){const cx=Math.floor(p[0]/T),cz=Math.floor(p[1]/T);for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
if(solidC(i,j))push(p,cl(p[0],i*T+1,i*T+T-1),cl(p[1],j*T+1,j*T+T-1),0);
const o=obs.get(i+','+j);if(o)for(const c of o)push(p,c.x,c.z,c.r)}}return imp}
let hi=0;
const dmg=(e,n)=>{if(!(n>0))return;if(e===me){if(shT>0||e.k==='man')return;if(hi>0)return;n=Math.min(n,e.mx*.3);if(n>=e.mx*.05)hi=.5}e.hp-=n};
let pv=5,pvi=0;
function hurt(n){if(pvi>0||shT>0||!me||me.dead||me.k!=='man')return;pv-=n;pvi=1;shake=Math.max(shake,2.5);if(pv<=0)me.hp=0}
function pairs(){for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j];if(a.fly||b.fly||a.sk||b.sk||Math.abs(a.x-b.x)>8||Math.abs(a.z-b.z)>8)continue;
let bp=0;const ua=pts(a);for(let u=0;u<2;u++){const ub=pts(b),p=ua[u];for(let v=0;v<2;v++){const q=ub[v],dx=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(dx,dz),r=a.r+b.r;if(d<r&&d>1e-4){const nx=dx/d,nz=dz/d,pen=r-d,ia=1/a.m,ib=1/b.m,t=ia+ib;
a.x-=nx*pen*ia/t;a.z-=nz*pen*ia/t;b.x+=nx*pen*ib/t;b.z+=nz*pen*ib/t;const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;
if(rv<0){const jj=-1.4*rv/t;a.vx-=jj*ia*nx;a.vz-=jj*ia*nz;b.vx+=jj*ib*nx;b.vz+=jj*ib*nz;const im=-rv,ra=a.ram&&u==0,rb=b.ram&&v==0,k=Math.max(0,im-(ra||rb?3:5))*1.1;let da=k*b.m/(a.m+b.m),db=k*a.m/(a.m+b.m);if(ra){db*=2.5;da*=.5}if(rb){da*=2.5;db*=.5}dmg(a,da);dmg(b,db);if(im>3&&a.k!=='man'&&b.k!=='man')sparks((p[0]+q[0])/2,(p[1]+q[1])/2,im);bp=Math.max(bp,im*Math.sqrt(2*a.m*b.m/(a.m+b.m)));if(im>4)shake=Math.max(shake,im*.03);if(im>=16&&(a===me&&b.k!=='man'||b===me&&a.k!=='man'))hurt(1)}}}}collPts(a,b,bp)}}
