/* Copturbo — Account: login popup, calls to the Cloudflare Worker (email + password, Google), session storage */
/* ===== To configure: URL of your deployed worker + Google "Web client ID" shown in Firebase (Authentication > Google) ===== */
const AUTH_URL='https://copturbo-auth.remirey-pro.workers.dev',GOOGLE_CLIENT_ID='308717016513-s4pka1312nmjcu6l0687vf57pso9m7ai.apps.googleusercontent.com',
AERR={EMAIL_EXISTS:'This email is already registered.',INVALID_EMAIL:'Invalid email address.',WEAK_PASSWORD:'Password must be at least 6 characters.',INVALID_LOGIN_CREDENTIALS:'Wrong email or password.',EMAIL_NOT_FOUND:'Wrong email or password.',INVALID_PASSWORD:'Wrong email or password.',USER_DISABLED:'This account has been disabled.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many attempts, try again later.',NAME_TOO_SHORT:'Pseudo: 2 characters minimum.',NOT_FOUND:'Server not updated (redeploy the worker).',NETWORK:'Cannot reach the login server (check AUTH_URL and ALLOWED_ORIGINS).'};
let AU=null,amode=0,abusy=0,gOk=0;
try{AU=JSON.parse(localStorage.getItem('pr_auth')||'null')}catch(e){}
const authOk=()=>!AUTH_URL.includes('YOUR-'),googleOk=()=>!GOOGLE_CLIENT_ID.startsWith('YOUR_');
async function api(p,b){let r;try{r=await fetch(AUTH_URL+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})}catch(e){throw new Error('NETWORK')}
let d={};try{d=await r.json()}catch(e){}if(!r.ok)throw new Error(d.error||'UNKNOWN');return d}
const asave=()=>{try{AU?localStorage.setItem('pr_auth',JSON.stringify(AU)):localStorage.removeItem('pr_auth')}catch(e){}};
function setAU(d){const nm=AU&&AU.uid===d.uid?AU.name:'';AU={email:d.email,uid:d.uid,name:nm,idToken:d.idToken,refreshToken:d.refreshToken,exp:Date.now()+(+d.expiresIn||3600)*1000};asave();rl()}
function logout(){if(sDirty)cflush();AU=null;asave();rl()}
/* valid Firebase ID token for the logged-in player (refreshed when it is about to expire), or null */
async function authToken(){if(!AU)return null;if(Date.now()<AU.exp-60000)return AU.idToken;
try{setAU(Object.assign({email:AU.email},await api('/auth/refresh',{refreshToken:AU.refreshToken})));return AU.idToken}catch(e){if(e.message!=='NETWORK')logout();return null}}
function msg(t,ok){const m=$('lm');m.textContent=t;m.style.color=ok?'#4ade80':'#f87171'}
function rl(){const b=$('lgb'),t=document.createElement('span');t.textContent=AU?(AU.name||AU.email):'LOGIN';b.innerHTML='<svg class="ic"><use href="#i-user"/></svg>';b.appendChild(t);$('lg').classList.toggle('in',!!AU);$('lu').textContent=AU?AU.email:'';if(AU&&document.activeElement!==$('ln'))$('ln').value=AU.name||''}
/* pseudo shown on the leaderboard; empty = default name (Google name or email prefix) */
async function saveName(){if(!AU||abusy)return;const n=$('ln').value.replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/ +/g,' ').trim().slice(0,14);$('ln').value=n;abusy=1;msg('…',1);
try{const t=await authToken();if(!t)throw new Error('NETWORK');const d=await api('/data/name',{idToken:t,name:n});AU.name=d.name;asave();rl();msg('✓',1)}catch(e){msg(AERR[e.message]||'Error: '+e.message)}abusy=0}
function tab(m){amode=m;$('lt0').classList.toggle('s',!m);$('lt1').classList.toggle('s',!!m);$('ls').textContent=m?'CREATE ACCOUNT':'SIGN IN';$('lp').autocomplete=m?'new-password':'current-password';$('lf').style.display=m?'none':'';msg('')}
function ginit(){const b=$('lgg');if(!googleOk()||!window.google||!google.accounts||!google.accounts.id){b.style.display='none';return}
b.style.display='flex';if(gOk)return;gOk=1;
google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:r=>run(()=>api('/auth/google',{idToken:r.credential}))});
google.accounts.id.renderButton(b,{theme:'filled_black',size:'large',text:'continue_with',shape:'rectangular'})}
function openLg(){$('lg').classList.add('on');rl();tab(0);if(!authOk())msg('Login service not configured yet (see AUTH_URL in js/auth.js).');if(!AU)ginit()}
function closeLg(){$('lg').classList.remove('on');document.activeElement&&document.activeElement.blur()}
async function run(f){if(abusy)return;abusy=1;msg('Please wait…',1);
try{setAU(await f());msg('✓ Signed in',1);cpull();setTimeout(closeLg,800)}catch(e){msg(AERR[e.message]||'Error: '+e.message)}abusy=0}
function submit(){const email=$('le').value.trim(),password=$('lp').value;if(!email||!password)return msg('Enter your email and password.');
if(!authOk())return msg('Login service not configured yet.');run(()=>api(amode?'/auth/signup':'/auth/login',{email,password}))}
async function forgot(){const email=$('le').value.trim();if(!email)return msg('Enter your email first.');if(!authOk())return msg('Login service not configured yet.');
try{await api('/auth/reset',{email});msg('If this email is registered, a reset link has been sent.',1)}catch(e){msg(AERR[e.message]||'Error: '+e.message)}}
$('lgb').onclick=openLg;$('lx').onclick=closeLg;$('lg').onclick=e=>{if(e.target===$('lg'))closeLg()};
$('lt0').onclick=()=>tab(0);$('lt1').onclick=()=>tab(1);$('ls').onclick=submit;$('lf').onclick=forgot;$('lq').onclick=logout;$('lns').onclick=saveName;
for(const i of['le','lp'])$(i).onkeydown=e=>{if(e.key==='Enter')submit()};
$('ln').onkeydown=e=>{if(e.key==='Enter')saveName()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('lg').classList.contains('on'))closeLg()});
rl();
/* ===== Cloud save: money, cars, colors and best score follow the account (worker routes /data/load and /data/save) ===== */
let sTm=0,sBusy=0,sAgain=0,sDirty=0;
const snap=()=>Object.assign(syncState(),{ts:S.ts||Date.now()}),idle=()=>(st==='menu'&&scr==='m')||st==='over';
function idleDo(f,n=0){if(idle())f();else if(n<120)setTimeout(()=>idleDo(f,n+1),1000)}
/* merge the cloud state c into the local state. full=0 (after a push): only never-decreasing fields (best, cars, colors), safe while playing.
   full=1 (login / startup / tab back): also money, selected car and color; the most recent change wins, a first login keeps the best of both sides. */
function cmerge(c,full,uid){c=c&&typeof c==='object'?c:{};const lts=+S.ts||0,cts=+c.ts||0;
if(full&&S.sy&&S.sy!==uid)Object.assign(S,{money:0,best:0,own:['sedan'],car:'sedan',col:0,cols:[0],ts:0});/* progress of another account: do not mix it in */
const same=S.sy===uid&&lts>0;
S.best=Math.max(S.best|0,c.best|0);
for(const k of Array.isArray(c.own)?c.own:[])if(V[k]&&!S.own.includes(k))S.own.push(k);
for(const i of Array.isArray(c.cols)?c.cols:[])if(Number.isInteger(i)&&i>=0&&i<COLS.length&&!S.cols.includes(i))S.cols.push(i);
if(full){if(!(same&&lts>cts)){S.money=same?(+c.money||0):Math.max(S.money|0,+c.money||0);if(V[c.car]&&S.own.includes(c.car))S.car=c.car;if(Number.isInteger(c.col)&&S.cols.includes(c.col))S.col=c.col}
S.sy=uid;S.ts=same?Math.max(lts,cts):Date.now()}
syncSig=JSON.stringify(syncState());persist();
if(full){$('bs').textContent='★ '+S.best;cpush()}}
function cpush(){sDirty=1;clearTimeout(sTm);sTm=setTimeout(cflush,1500)}
async function cflush(){if(!AU)return;if(sBusy){sAgain=1;return}sBusy=1;const uid=AU.uid;
try{const t=await authToken();if(!t)return;const d=await api('/data/save',{idToken:t,data:snap()});sDirty=0;cmerge(d.data,0,uid)}catch(e){}finally{sBusy=0;if(sAgain){sAgain=0;cpush()}}}
async function cpull(){if(!AU)return;const uid=AU.uid;try{const t=await authToken();if(!t)return;const d=await api('/data/load',{idToken:t});if(AU&&AU.uid===uid&&typeof d.name==='string'&&d.name!==AU.name){AU.name=d.name;asave();rl()}idleDo(()=>{if(AU&&AU.uid===uid)cmerge(d.data,1,uid)})}catch(e){}}
cloudHook=()=>{if(AU)cpush()};
addEventListener('visibilitychange',()=>{if(document.hidden){if(AU&&sDirty&&AU.idToken&&Date.now()<AU.exp)fetch(AUTH_URL+'/data/save',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:AU.idToken,data:snap()})}).then(()=>{sDirty=0}).catch(()=>{})}
else if(AU&&st!=='play'&&st!=='dying'&&st!=='pause')cpull()});
if(AU)cpull();
