/* Copturbo auth worker: thin proxy between the game and the Firebase Auth REST API (Identity Toolkit).
   Routes (POST, JSON): /auth/signup, /auth/login, /auth/google, /auth/refresh, /auth/reset
   Secret: FIREBASE_API_KEY (wrangler secret). Variable: ALLOWED_ORIGINS (comma-separated list). */
const IDT='https://identitytoolkit.googleapis.com/v1/accounts:',TOK='https://securetoken.googleapis.com/v1/token',EMAIL=/^[^\s@]{1,64}@[^\s@]{1,255}$/;

const out=(o,s,h)=>new Response(JSON.stringify(o),{status:s||200,headers:Object.assign({'Content-Type':'application/json','Cache-Control':'no-store'},h)});

async function fb(url,body,form){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const m=(d.error&&d.error.message)||'UPSTREAM_ERROR',e=new Error(m);e.code=m.split(/[ :]/)[0];e.status=r.status>=500?502:400;throw e}
  return d}

/* same shape for every sign-in route, so the game only has to handle one format */
const session=d=>({idToken:d.idToken||d.id_token,refreshToken:d.refreshToken||d.refresh_token,expiresIn:+(d.expiresIn||d.expires_in)||3600,uid:d.localId||d.user_id,email:d.email});

export default{
  async fetch(req,env){
    const origin=req.headers.get('Origin')||'',allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean),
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
      return out({error:'NOT_FOUND'},404,cors)
    }catch(e){return out({error:e.code||'UPSTREAM_ERROR'},e.status||502,cors)}
  }
};
