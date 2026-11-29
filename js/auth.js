/* Copturbo — Account: login popup, calls to the Cloudflare Worker (email + password, Google), session storage */
/* ===== To configure: URL of your deployed worker + Google "Web client ID" shown in Firebase (Authentication > Google) ===== */
const AUTH_URL='https://copturbo-auth.YOUR-SUBDOMAIN.workers.dev',GOOGLE_CLIENT_ID='308717016513-s4pka1312nmjcu6l0687vf57pso9m7ai.apps.googleusercontent.com',
AERR={EMAIL_EXISTS:'This email is already registered.',INVALID_EMAIL:'Invalid email address.',WEAK_PASSWORD:'Password must be at least 6 characters.',INVALID_LOGIN_CREDENTIALS:'Wrong email or password.',EMAIL_NOT_FOUND:'Wrong email or password.',INVALID_PASSWORD:'Wrong email or password.',USER_DISABLED:'This account has been disabled.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many attempts, try again later.',NETWORK:'Cannot reach the login server (check AUTH_URL and ALLOWED_ORIGINS).'};
let AU=null,amode=0,abusy=0,gOk=0;
try{AU=JSON.parse(localStorage.getItem('pr_auth')||'null')}catch(e){}
const authOk=()=>!AUTH_URL.includes('YOUR-'),googleOk=()=>!GOOGLE_CLIENT_ID.startsWith('YOUR_');
async function api(p,b){let r;try{r=await fetch(AUTH_URL+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})}catch(e){throw new Error('NETWORK')}
let d={};try{d=await r.json()}catch(e){}if(!r.ok)throw new Error(d.error||'UNKNOWN');return d}
const asave=()=>{try{AU?localStorage.setItem('pr_auth',JSON.stringify(AU)):localStorage.removeItem('pr_auth')}catch(e){}};
function setAU(d){AU={email:d.email,uid:d.uid,idToken:d.idToken,refreshToken:d.refreshToken,exp:Date.now()+(+d.expiresIn||3600)*1000};asave();rl()}
function logout(){AU=null;asave();rl()}
/* valid Firebase ID token for the logged-in player (refreshed when it is about to expire), or null */
async function authToken(){if(!AU)return null;if(Date.now()<AU.exp-60000)return AU.idToken;
try{setAU(Object.assign({email:AU.email},await api('/auth/refresh',{refreshToken:AU.refreshToken})));return AU.idToken}catch(e){if(e.message!=='NETWORK')logout();return null}}
function msg(t,ok){const m=$('lm');m.textContent=t;m.style.color=ok?'#4ade80':'#f87171'}
function rl(){$('lgb').textContent=AU?'👤 '+AU.email:'LOGIN';$('lg').classList.toggle('in',!!AU);$('lu').textContent=AU?AU.email:''}
function tab(m){amode=m;$('lt0').classList.toggle('s',!m);$('lt1').classList.toggle('s',!!m);$('ls').textContent=m?'CREATE ACCOUNT':'SIGN IN';$('lp').autocomplete=m?'new-password':'current-password';$('lf').style.display=m?'none':'';msg('')}
function ginit(){const b=$('lgg');if(!googleOk()||!window.google||!google.accounts||!google.accounts.id){b.style.display='none';return}
b.style.display='flex';if(gOk)return;gOk=1;
google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:r=>run(()=>api('/auth/google',{idToken:r.credential}))});
google.accounts.id.renderButton(b,{theme:'filled_black',size:'large',text:'continue_with',shape:'rectangular'})}
function openLg(){$('lg').classList.add('on');rl();tab(0);if(!authOk())msg('Login service not configured yet (see AUTH_URL in js/auth.js).');if(!AU)ginit()}
function closeLg(){$('lg').classList.remove('on');document.activeElement&&document.activeElement.blur()}
async function run(f){if(abusy)return;abusy=1;msg('Please wait…',1);
try{setAU(await f());msg('✓ Signed in',1);setTimeout(closeLg,800)}catch(e){msg(AERR[e.message]||'Error: '+e.message)}abusy=0}
function submit(){const email=$('le').value.trim(),password=$('lp').value;if(!email||!password)return msg('Enter your email and password.');
if(!authOk())return msg('Login service not configured yet.');run(()=>api(amode?'/auth/signup':'/auth/login',{email,password}))}
async function forgot(){const email=$('le').value.trim();if(!email)return msg('Enter your email first.');if(!authOk())return msg('Login service not configured yet.');
try{await api('/auth/reset',{email});msg('If this email is registered, a reset link has been sent.',1)}catch(e){msg(AERR[e.message]||'Error: '+e.message)}}
$('lgb').onclick=openLg;$('lx').onclick=closeLg;$('lg').onclick=e=>{if(e.target===$('lg'))closeLg()};
$('lt0').onclick=()=>tab(0);$('lt1').onclick=()=>tab(1);$('ls').onclick=submit;$('lf').onclick=forgot;$('lq').onclick=logout;
for(const i of['le','lp'])$(i).onkeydown=e=>{if(e.key==='Enter')submit()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('lg').classList.contains('on'))closeLg()});
rl();
