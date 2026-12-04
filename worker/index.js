/* Copturbo auth worker: thin proxy between the game and the Firebase Auth REST API (Identity Toolkit).
   Also stores each player's progress (money, cars, colors, best score) in a KV namespace, keyed by Firebase uid.
   Routes (POST, JSON): /auth/signup, /auth/login, /auth/google, /auth/refresh, /auth/reset, /data/load, /data/save, /data/top, /data/name
   Progress is authoritative on the server: money, best score, cars, colors and missions only change through /run/start + /run/end (signed run, plausibility-checked stats),
   /shop/color, /shop/spin and the missions; /data/save only stores which owned car / color is selected.
   Secret: FIREBASE_API_KEY (wrangler secret), optional RUN_SECRET (HMAC key of the run tokens, defaults to FIREBASE_API_KEY). Variable: ALLOWED_ORIGINS (comma-separated list). KV binding: SAVES. */
const IDT='https://identitytoolkit.googleapis.com/v1/accounts:',TOK='https://securetoken.googleapis.com/v1/token',EMAIL=/^[^\s@]{1,64}@[^\s@]{1,255}$/;

const out=(o,s,h)=>new Response(JSON.stringify(o),{status:s||200,headers:Object.assign({'Content-Type':'application/json','Cache-Control':'no-store'},h)});

async function fb(url,body,form){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const m=(d.error&&d.error.message)||'UPSTREAM_ERROR',e=new Error(m);e.code=m.split(/[ :]/)[0];e.status=r.status>=500?502:400;throw e}
  return d}

/* same shape for every sign-in route, so the game only has to handle one format */
const session=d=>({idToken:d.idToken||d.id_token,refreshToken:d.refreshToken||d.refresh_token,expiresIn:+(d.expiresIn||d.expires_in)||3600,uid:d.localId||d.user_id,email:d.email});

/* ===== Player progress ===== */
const num=(v,max)=>Number.isFinite(+v)?Math.min(max,Math.max(0,Math.floor(+v))):0;
/* ===== Game rules (must match js/data.js: rarities, prices, missions) ===== */
const CARS={"sedan":0,"citadine":0,"hatch":0,"coupe":1,"taxi":0,"break":0,"van":0,"truck":1,"minibus":1,"bus":1,"pickup":1,"suv":1,"camper":1,"offroad":1,"rallye":1,"kart":1,"limo":1,"roadster":1,"sport":2,"buggy":1,"tractor":1,"muscle":2,"hotrod":2,"tanker":2,"dumptruck":2,"firetruck":2,"armored":2,"dragster":2,"monster":3,"cybertruck":3,"hyper":3,"formula":3,"rocketcar":3},
  PRICE=500,CPRICE=100,NCOL=8,RW=[4,3,2,1],BILL=5,CRATE=50,
  /* missions: one $50 and one $100 slot, each a goal reached within a single run (k = stat, n = target) */
  /* tasks: 3 slots (two $50, one $100), each a goal reached within a single run (k = stat, n = target); SL = pool of each slot; MT = minimum run length (s) for a slot to pay */
  POOLS=[[{k:'cp',n:200},{k:'stl',n:3},{k:'kl',n:8},{k:'sc',n:600},{k:'bi',n:25}],[{k:'cp',n:600},{k:'stl',n:7},{k:'kl',n:20},{k:'sc',n:1500},{k:'bi',n:70}]],SL=[0,0,1],MIS=SL.map(p=>POOLS[p]),MR=[50,50,100],MT=[20,20,45],
  /* plausibility limits of a run, per second of real play time (measured by the server from /run/start): anything above is clamped and flagged.
     Tune these from the `fl` counter and real runs: the lower they are, the less a forged run can earn. */
  LIM={sc:5.25,cp:10,kp:12,kl:.35,bi:1.5,stl:.12},MAXRUN=4*3600,
  crates=el=>el<16?0:Math.floor((el-16)/32)+1;/* airdrop crates: first one after ~14 s, then one every 32-60 s */
const defaults=()=>({money:0,best:0,own:['sedan'],car:'sedan',col:0,cols:[0],mi:[0,1,0],ts:0,fl:0});
function clean(d){
  if(!d||typeof d!=='object')return null;
  const own=[...new Set((Array.isArray(d.own)?d.own:[]).filter(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(CARS,k)))].slice(0,64),
  cols=[...new Set((Array.isArray(d.cols)?d.cols:[]).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<NCOL))].slice(0,NCOL),
  mi=[0,1,2].map(j=>{const v=Array.isArray(d.mi)?+d.mi[j]:0;return Number.isInteger(v)&&v>=0&&v<MIS[j].length?v:0});
  if(mi[1]===mi[0])mi[1]=(mi[0]+1)%MIS[1].length;
  if(!own.length)own.push('sedan');if(!cols.length)cols.push(0);
  return{money:num(d.money,1e9),best:num(d.best,1e9),own,car:own.includes(d.car)?d.car:own[0],col:cols.includes(+d.col)?+d.col:cols[0],cols,mi,ts:num(d.ts,8.64e15),fl:num(d.fl,1e6)}}
const pub=o=>({money:o.money,best:o.best,own:o.own,car:o.car,col:o.col,cols:o.cols,mi:o.mi,ts:o.ts});
const loadSave=async(env,uid)=>{let o=null;try{o=clean(JSON.parse(await env.SAVES.get('save:'+uid)))}catch(e){}return o||defaults()};
const putSave=(env,w,o)=>{o.ts=Date.now();return env.SAVES.put('save:'+w.uid,JSON.stringify(o),{metadata:{n:w.name,b:o.best}})};
const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const bad=(code,status,cors)=>out({error:code},status||400,cors);
/* signed run tokens: base64url(payload).base64url(HMAC-SHA256) */
const TE=new TextEncoder(),b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
  unb64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
  hkey=sec=>crypto.subtle.importKey('raw',TE.encode(sec),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function sign(sec,o){const p=b64(TE.encode(JSON.stringify(o)));return p+'.'+b64(new Uint8Array(await crypto.subtle.sign('HMAC',await hkey(sec),TE.encode(p))))}
async function unsign(sec,t){if(typeof t!=='string'||t.length>400)return null;const[p,g]=t.split('.');if(!p||!g)return null;
  try{if(!await crypto.subtle.verify('HMAC',await hkey(sec),unb64(g),TE.encode(p)))return null;return JSON.parse(new TextDecoder().decode(unb64(p)))}catch(e){return null}}
/* stats of a finished run: every counter is clamped to what is possible in el seconds, so a forged value is at best the maximum; returns the clean stats and whether anything was clamped */
function judge(r,el){r=r&&typeof r==='object'?r:{};let flag=0;
  const g=(k,max)=>{const v=Number.isFinite(+r[k])?Math.max(0,Math.floor(+r[k])):0,m=Math.floor(max);if(v>m)flag=1;return Math.min(v,m)},
  at=k=>LIM[k]*el,cp=g('cp',at('cp')),kp=g('kp',at('kp')),kl=g('kl',at('kl')),bi=g('bi',at('bi')),cr=g('cr',crates(el)),stl=g('stl',at('stl')),sc=g('sc',at('sc')+cp+kp);
  return{s:{sc,cp,kp,kl,bi,cr,stl},flag}}
/* replacement task of slot q: any task of its pool except the current ones of the slots sharing that pool */
const nextMi=(q,mi)=>{const ban=mi.filter((v,j)=>j===q||SL[j]===SL[q]&&j!==q),c=MIS[q].map((x,i)=>i).filter(i=>!ban.includes(i));return c[Math.floor(rnd()*c.length)]};
/* public name: letters, digits, space . _ - ; 14 characters max */
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/ +/g,' ').trim().slice(0,14);
/* uid and public display name of the player owning this Firebase ID token: the pseudo they chose (KV nick:<uid>), else the Google name, else the part of the email before @ */
async function who(idToken,key,env){const d=await fb(IDT+'lookup?key='+key,{idToken}),u=d.users&&d.users[0];
  if(!u||!u.localId){const e=new Error('INVALID_ID_TOKEN');e.code='INVALID_ID_TOKEN';e.status=401;throw e}
  const base=cleanName(u.displayName||(u.email||'').split('@')[0])||'Player';let nick='';
  if(env&&env.SAVES){try{nick=cleanName(await env.SAVES.get('nick:'+u.localId))}catch(e){}}
  return{uid:u.localId,name:nick||base,base}}
/* leaderboard: every save key carries {n:name, b:best score} as KV metadata, so the whole board is one list() away (no read per player); cached 60 s */
let LB={t:0,v:null};
async function board(env){
  if(LB.v&&Date.now()-LB.t<60000)return LB.v;
  const v=[];let cursor;
  do{const r=await env.SAVES.list({prefix:'save:',cursor});
    for(const k of r.keys){const m=k.metadata;if(m&&+m.b>0)v.push({u:k.name.slice(5),n:String(m.n||'Player'),b:+m.b})}
    cursor=r.list_complete?undefined:r.cursor}while(cursor);
  v.sort((a,c)=>c.b-a.b);LB={t:Date.now(),v};return v}

export default{
  async fetch(req,env){
    const origin=req.headers.get('Origin')||'',allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean).map(s=>{try{return new URL(s).origin}catch(e){return s}}),/* an Origin header never has a path */
    cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400',Vary:'Origin'};
    /* unknown origin: no CORS headers, so the browser blocks the response */
    if(!allowed.includes(origin))return out({error:'FORBIDDEN_ORIGIN'},403);
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
    if(req.method!=='POST')return out({error:'METHOD_NOT_ALLOWED'},405,cors);
    const key=env.FIREBASE_API_KEY;if(!key)return out({error:'SERVER_NOT_CONFIGURED'},500,cors);
    let b;try{const t=await req.text();if(t.length>8000)throw 0;b=JSON.parse(t);if(!b||typeof b!=='object')throw 0}catch(e){return out({error:'BAD_REQUEST'},400,cors)}
    const path=new URL(req.url).pathname,mail=typeof b.email==='string'&&EMAIL.test(b.email.trim())?b.email.trim():null;
    try{
      if(path==='/auth/signup'||path==='/auth/login'){
        const up=path==='/auth/signup',pw=b.password;
        if(!mail)return out({error:'INVALID_EMAIL'},400,cors);
        if(typeof pw!=='string'||pw.length>128||(up&&pw.length<6))return out({error:up?'WEAK_PASSWORD':'INVALID_LOGIN_CREDENTIALS'},400,cors);
        const d=await fb(IDT+(up?'signUp':'signInWithPassword')+'?key='+key,{email:mail,password:pw,returnSecureToken:true});
        return out(session(d),200,cors)}
      if(path==='/auth/google'){
        if(typeof b.idToken!=='string'||!b.idToken)return out({error:'BAD_REQUEST'},400,cors);
        const d=await fb(IDT+'signInWithIdp?key='+key,{postBody:'id_token='+encodeURIComponent(b.idToken)+'&providerId=google.com',requestUri:origin,returnIdpCredential:true,returnSecureToken:true});
        return out(session(d),200,cors)}
      if(path==='/auth/refresh'){
        if(typeof b.refreshToken!=='string'||!b.refreshToken)return out({error:'BAD_REQUEST'},400,cors);
        const d=await fb(TOK+'?key='+key,'grant_type=refresh_token&refresh_token='+encodeURIComponent(b.refreshToken),true);
        return out(session(d),200,cors)}
      if(path==='/auth/reset'){
        if(!mail)return out({error:'INVALID_EMAIL'},400,cors);
        /* always answer ok: do not reveal whether an email is registered */
        try{await fb(IDT+'sendOobCode?key='+key,{requestType:'PASSWORD_RESET',email:mail})}catch(e){}
        return out({ok:true},200,cors)}
      if(path==='/data/top'){
        if(!env.SAVES)return out({error:'SERVER_NOT_CONFIGURED'},500,cors);
        let all=await board(env),mine=null;
        if(typeof b.idToken==='string'&&b.idToken){/* the viewer's own row always uses their fresh best score */
          const w=await who(b.idToken,key,env);let o=null;try{o=clean(JSON.parse(await env.SAVES.get('save:'+w.uid)))}catch(e){}
          const mb=o?o.best:0;all=all.filter(x=>x.u!==w.uid);if(mb>0)all.push({u:w.uid,n:w.name,b:mb});all.sort((a,c)=>c.b-a.b);
          mine={n:w.name,b:mb,r:mb>0?all.filter(x=>x.b>mb).length+1:null}}
        return out({top:all.slice(0,10).map(e=>({n:e.n,b:e.b,r:all.findIndex(x=>x.b===e.b)+1,me:!!mine&&e.n===mine.n&&e.b===mine.b})),me:mine,total:all.length},200,cors)}
      if(path==='/data/name'){
        if(!env.SAVES)return out({error:'SERVER_NOT_CONFIGURED'},500,cors);
        if(typeof b.idToken!=='string'||!b.idToken||typeof b.name!=='string'||b.name.length>100)return out({error:'BAD_REQUEST'},400,cors);
        const w=await who(b.idToken,key,env),n=cleanName(b.name);
        if(n&&n.length<2)return out({error:'NAME_TOO_SHORT'},400,cors);
        /* empty name = back to the default name */
        if(n)await env.SAVES.put('nick:'+w.uid,n);else await env.SAVES.delete('nick:'+w.uid);
        const nm=n||w.base,k='save:'+w.uid,v=await env.SAVES.get(k);
        /* the leaderboard reads the name from the save's metadata: refresh it right away */
        if(v!==null){let o=null;try{o=clean(JSON.parse(v))}catch(e){}if(o)await env.SAVES.put(k,v,{metadata:{n:nm,b:o.best}})}
        LB.t=0;return out({name:nm},200,cors)}
      if(path==='/data/load'||path==='/data/save'||path.startsWith('/run/')||path.startsWith('/shop/')){
        if(!env.SAVES)return out({error:'SERVER_NOT_CONFIGURED'},500,cors);
        if(typeof b.idToken!=='string'||!b.idToken)return out({error:'BAD_REQUEST'},400,cors);
        const w=await who(b.idToken,key,env),sec=env.RUN_SECRET||key,old=await loadSave(env,w.uid);
        if(path==='/data/load')return out({data:pub(old),name:w.name},200,cors);
        /* selection only: which owned car / color is equipped (money, cars, colors and score are never taken from the client) */
        if(path==='/data/save'){const d=b.data&&typeof b.data==='object'?b.data:{};
          if(typeof d.car==='string'&&old.own.includes(d.car))old.car=d.car;if(old.cols.includes(+d.col))old.col=+d.col;
          await putSave(env,w,old);return out({data:pub(old)},200,cors)}
        if(path==='/run/start'){const n=b64(crypto.getRandomValues(new Uint8Array(12))),t=Date.now();
          await env.SAVES.put('run:'+w.uid,n,{expirationTtl:MAXRUN});/* one live run per player: a new start cancels the previous one */
          return out({token:await sign(sec,{u:w.uid,t,n})},200,cors)}
        if(path==='/run/end'){const p=await unsign(sec,b.token);
          if(!p||p.u!==w.uid||await env.SAVES.get('run:'+w.uid)!==p.n)return bad('RUN_INVALID',400,cors);
          await env.SAVES.delete('run:'+w.uid);/* a run token pays out once */
          const el=(Date.now()-p.t)/1000;if(!(el>=0&&el<=MAXRUN))return bad('RUN_INVALID',400,cors);
          const j=judge(b.s,el),s=j.s,done=[0,0,0],mi=old.mi.slice();let gain=s.bi*BILL+s.cr*CRATE;
          for(let q=0;q<3;q++)if(el>=MT[q]&&s[MIS[q][mi[q]].k]>=MIS[q][mi[q]].n){done[q]=1;gain+=MR[q];mi[q]=nextMi(q,mi)}
          old.money=Math.min(1e9,old.money+gain);old.best=Math.max(old.best,s.sc);old.mi=mi;if(j.flag)old.fl++;
          await putSave(env,w,old);LB.t=0;return out({data:pub(old),gain,done},200,cors)}
        if(path==='/shop/color'){const i=Math.floor(+b.i);if(!(i>=0&&i<NCOL))return bad('BAD_REQUEST',400,cors);
          if(!old.cols.includes(i)){if(old.money<CPRICE)return bad('NOT_ENOUGH',400,cors);old.money-=CPRICE;old.cols.push(i)}
          old.col=i;await putSave(env,w,old);return out({data:pub(old)},200,cors)}
        if(path==='/shop/spin'){const pool=Object.keys(CARS).filter(k=>!old.own.includes(k));
          if(!pool.length)return bad('ALL_OWNED',400,cors);if(old.money<PRICE)return bad('NOT_ENOUGH',400,cors);
          const ws=pool.map(k=>RW[CARS[k]]);let r=rnd()*ws.reduce((x,y)=>x+y),car=pool[0];for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0){car=pool[i];break}}
          old.money-=PRICE;old.own.push(car);old.car=car;await putSave(env,w,old);return out({car,data:pub(old)},200,cors)}
        return out({error:'NOT_FOUND'},404,cors)}
      return out({error:'NOT_FOUND'},404,cors)
    }catch(e){return out({error:e.code||'UPSTREAM_ERROR'},e.status||502,cors)}
  }
};
