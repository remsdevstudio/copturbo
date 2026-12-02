/* Copturbo — Leaderboard: top 10 players and the player's own rank (worker route /data/top) */
let rkSeq=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
rkRow=(r,n,b,me)=>`<li class="${me?'me':''}"><i>${r?'#'+r:'–'}</i><span>${esc(n)}</span><b>${b}</b></li>`;
function rkRender(d){
$('rkl').innerHTML=d.top.length?d.top.map(e=>rkRow(e.r,e.n,e.b,e.me)).join(''):'<li class="em">–</li>';
$('rkm').innerHTML=d.me?rkRow(d.me.r,d.me.n,d.me.b,1):'<li class="g"><button id="rkg">LOGIN</button></li>';
const g=$('rkg');if(g)g.onclick=()=>{closeRk();openLg()}}
async function openRk(){
if(st!=='menu')return;const q=++rkSeq;$('rk').classList.add('on');$('rkl').innerHTML='<li class="em">…</li>';$('rkm').innerHTML='';
try{if(AU&&sDirty)await cflush();const t=AU?await authToken():null;if(AU&&!t)throw 0;
const d=await api('/data/top',t?{idToken:t}:{});if(q===rkSeq)rkRender(d)}
catch(e){if(q===rkSeq){$('rkl').innerHTML='<li class="em"><svg class=\"ic\"><use href=\"#i-warn\"/></svg></li>';$('rkm').innerHTML=''}}}
function closeRk(){rkSeq++;$('rk').classList.remove('on');document.activeElement&&document.activeElement.blur()}
$('rkb').onclick=openRk;$('rkx').onclick=closeRk;$('rk').onclick=e=>{if(e.target===$('rk'))closeRk()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('rk').classList.contains('on'))closeRk()});
