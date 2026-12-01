/* Copturbo auth worker: thin proxy between the game and the Firebase Auth REST API (Identity Toolkit).
   Also stores each player's progress (money, cars, colors, best score) in a KV namespace, keyed by Firebase uid.
   Routes (POST, JSON): /auth/signup, /auth/login, /auth/google, /auth/refresh, /auth/reset, /data/load, /data/save, /data/top, /data/name
   Secret: FIREBASE_API_KEY (wrangler secret). Variable: ALLOWED_ORIGINS (comma-separated list). KV binding: SAVES. */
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
function clean(d){
  if(!d||typeof d!=='object')return null;
  const own=[...new Set((Array.isArray(d.own)?d.own:[]).filter(k=>typeof k==='string'&&/^[a-z]{1,20}$/.test(k)))].slice(0,64),
  cols=[...new Set((Array.isArray(d.cols)?d.cols:[]).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<16))].slice(0,16);
  if(!own.length)own.push('sedan');if(!cols.length)cols.push(0);
  return{money:num(d.money,1e9),best:num(d.best,1e9),own,car:own.includes(d.car)?d.car:own[0],col:cols.includes(+d.col)?+d.col:cols[0],cols,ts:num(d.ts,8.64e15)}}
/* best score, cars and colors never go back; money, selected car and color come from the most recent save */
function merge(old,inc){
  if(!old)return inc;
  const base=inc.ts>=old.ts?inc:old,own=[...new Set([...old.own,...inc.own])].slice(0,64),cols=[...new Set([...old.cols,...inc.cols])].slice(0,16);
  return{money:base.money,best:Math.max(old.best,inc.best),own,car:own.includes(base.car)?base.car:own[0],col:cols.includes(base.col)?base.col:cols[0],cols,ts:Math.max(old.ts,inc.ts)}}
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
      if(path==='/data/load'||path==='/data/save'){
        if(!env.SAVES)return out({error:'SERVER_NOT_CONFIGURED'},500,cors);
        if(typeof b.idToken!=='string'||!b.idToken)return out({error:'BAD_REQUEST'},400,cors);
        const w=await who(b.idToken,key,env),k='save:'+w.uid;let old=null;try{old=clean(JSON.parse(await env.SAVES.get(k)))}catch(e){}
        if(path==='/data/load')return out({data:old,name:w.name},200,cors);
        const inc=clean(b.data);if(!inc)return out({error:'BAD_REQUEST'},400,cors);
        const m=merge(old,inc);await env.SAVES.put(k,JSON.stringify(m),{metadata:{n:w.name,b:m.best}});return out({data:m},200,cors)}
      return out({error:'NOT_FOUND'},404,cors)
    }catch(e){return out({error:e.code||'UPSTREAM_ERROR'},e.status||502,cors)}
  }
};
