/* Copturbo — Runs and missions. Account: the run is signed by the worker (/run/start, /run/end) which checks the stats and pays; guest: same rules, computed locally. */
const rsNew=()=>({cp:0,kp:0,kl:0,bi:0,cr:0,stl:0});
let RS=rsNew(),RT=null,RK='',RE=1,RMD=[0,0,0],miS='';
/* money collected during the current run and not banked yet (account only): shown in the HUD */
const pend=()=>AU&&!RE?RS.bi*5+RS.cr*50:0;
/* bills and airdrop cash: a guest is paid right away, an account is paid by the server when the run ends */
function earn(n,k,c){RS[k]+=c;if(!AU){S.money+=n;save()}}
function runBegin(){RS=rsNew();RE=0;RMD=[0,0,0];RK='';
RT=AU?(async()=>{/* 3 attempts: a failed /run/start would mean the run is never paid */
for(let n=0;n<3;n++){try{const t=await authToken();if(!t)return'';RK=(await api('/run/start',{idToken:t})).token;return RK}catch(e){if(e.message==='NOT_FOUND')break;await new Promise(r=>setTimeout(r,1000*(n+1)))}}return''})():null;miRender(1)}
async function runEnd(){if(RE)return;RE=1;const s=Object.assign({sc:Math.floor(score)},RS),od=$('od'),pm=S.mi.slice();let gain=0,done=[0,0,0],ok=1;od.textContent='';
if(AU){const tk=RT?await RT:'';ok=0;if(tk)for(let n=0;n<2&&!ok;n++){try{const t=await authToken();if(!t)break;const d=await api('/run/end',{idToken:t,token:tk,s});adopt(d.data);gain=d.gain|0;done=d.done||done;ok=1}catch(e){if(e.message==='RUN_INVALID')break;await new Promise(r=>setTimeout(r,1500))}}}
else{S.best=Math.max(S.best,s.sc);const mi=S.mi.slice();gain=s.bi*5+s.cr*50;
for(let q=0;q<3;q++){const m=MIS[q][mi[q]];if(s[m.k]>=m.n){done[q]=1;S.money+=MR[q];gain+=MR[q];const c=MIS[q].map((x,i)=>i).filter(i=>i!==mi[q]&&!mi.some((v,j)=>j!==q&&SL[j]===SL[q]&&v===i));mi[q]=c[Math.floor(R()*c.length)]}}
S.mi=mi;save();$('bs').textContent='★ '+S.best;miRender(1)}
od.textContent=!ok?'⚠':gain?'+$'+gain+' '+done.map((d,q)=>d?MI[MIS[q][pm[q]].k]:'').join(''):''}
/* tab closed during a run: bank it anyway */
addEventListener('pagehide',()=>{if(AU&&!RE&&RK&&AU.idToken&&Date.now()<AU.exp&&(st==='play'||st==='pause'||st==='dying')){RE=1;
fetch(AUTH_URL+'/run/end',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:AU.idToken,token:RK,s:Object.assign({sc:Math.floor(score)},RS)})}).catch(()=>{})}});
/* tasks: compact tracker in the HUD during a run, popup (menu button / pause) with the description of each task */
const miVal=m=>st==='menu'?0:m.k==='sc'?Math.floor(score):RS[m.k];
function miRender(f){const h=[0,1,2].map(j=>{const m=MIS[j][S.mi[j]],v=miVal(m);return`<b class="${v>=m.n?'k':''}">${MI[m.k]} ${Math.min(v,m.n)}/${m.n} <i>$${MR[j]}</i></b>`}).join('');
if(f||h!==miS){miS=h;$('mi').innerHTML=h;if($('tk').classList.contains('on'))tkRender()}}
function miTick(){miRender();for(let j=0;j<3;j++){const m=MIS[j][S.mi[j]];if(!RMD[j]&&miVal(m)>=m.n){RMD[j]=1;toast('✓ '+MI[m.k]+' $'+MR[j],'#4ade80')}}}
function tkRender(){const live=st!=='menu';$('tkl').innerHTML=[0,1,2].map(j=>{const m=MIS[j][S.mi[j]],v=miVal(m);
return`<li class="${v>=m.n?'k':''}"><i>${MI[m.k]}</i><span>${MD[m.k](m.n)}${live?`<u><s style="width:${Math.min(1,v/m.n)*100}%"></s></u>`:''}</span><b>$${MR[j]}</b></li>`}).join('')}
function openTk(){if(st!=='menu'&&st!=='pause')return;tkRender();$('tk').classList.add('on')}
function closeTk(){$('tk').classList.remove('on');document.activeElement&&document.activeElement.blur()}
$('tkb').onclick=$('tkp').onclick=openTk;$('tkx').onclick=closeTk;$('tk').onclick=e=>{if(e.target===$('tk'))closeTk()};
/* Escape closes the popup first (capture phase: before the pause toggle of the keyboard handler) */
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('tk').classList.contains('on')){closeTk();e.stopImmediatePropagation();e.preventDefault()}},true);
