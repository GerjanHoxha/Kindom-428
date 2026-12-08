// ----- backend: Cloudflare Pages Functions. On GitHub Pages, calls go to the Cloudflare site. -----
const API_HOST=/\.github\.io$/.test(location.hostname)?'https://kindom-428.pages.dev':'';
const API=API_HOST+'/api';
const FILE_RE=/^\/api\/file\/[\w-]+$/;
const fileUrl=u=>FILE_RE.test(u||'')?API_HOST+u:'';
const pic=p=>HERO[p.img]||fileUrl(p.img)||PH;
let TOKEN='';try{TOKEN=sessionStorage.getItem('k428tok')||''}catch(e){}
const api=async(path,opt={})=>{const h={...(opt.headers||{})};if(TOKEN)h.Authorization='Bearer '+TOKEN;
  if(opt.json!==undefined){h['Content-Type']='application/json';opt.body=JSON.stringify(opt.json)}
  const r=await fetch(API+path,{method:opt.method||'GET',headers:h,body:opt.body});
  let d=null;try{d=await r.json()}catch(e){}
  if(!r.ok){const er=new Error((d&&d.error)||'Could not reach the kingdom server. Try again later.');er.status=r.status;throw er}
  return d};
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const setT=(sel,v)=>{const e=$(sel);if(e)e.textContent=v};
const notes=()=>document.querySelectorAll('[data-n]').forEach(e=>{e.hidden=!!saved[e.dataset.n]});

// clean data coming from the shared store (never trusted as markup)
const clean={
 kingdom:d=>({might:N(d.might),mayhem:N(d.mayhem),king:S(d.king),t7:N(d.t7),t8:N(d.t8),t9:N(d.t9),t10:N(d.t10)}),
 players:d=>(Array.isArray(d.items)?d.items:[]).slice(0,100).map(p=>({n:S(p.n),t:S(p.t),img:S(p.img),id:S(p.id),might:N(p.might),kp:N(p.kp),col:N(p.col),di:N(p.di)})),
 news:d=>(Array.isArray(d.items)?d.items:[]).slice(0,60).map(x=>({date:S(x.date),tag:S(x.tag),title:S(x.title),text:S(x.text)})),
 events:d=>(Array.isArray(d.items)?d.items:[]).slice(0,60).map(x=>({at:S(x.at),title:S(x.title),text:S(x.text)})),
 mig:d=>({pw:N(d.pw),kp:N(d.kp),hl:N(d.hl),open:d.open!==false}),
 video:d=>({url:FILE_RE.test(d.url||'')?d.url:'',songs:(Array.isArray(d.songs)?d.songs:[]).filter(s=>s&&FILE_RE.test(s.u||'')).slice(0,20).map(s=>({u:s.u,n:S(s.n).slice(0,80)||'Song'}))}),
 rules:d=>(Array.isArray(d.items)?d.items:[]).slice(0,40).map(x=>({t:S(x.t),d:S(x.d)})),
 pacts:d=>(Array.isArray(d.items)?d.items:[]).slice(0,40).map(x=>({k:S(x.k),a:S(x.a),terms:S(x.terms),s:['ok','war','neu'].includes(x.s)?x.s:'neu'}))
};

// ----- renderers -----
const renderKingdom=()=>{const k=D.kingdom;
  setT('#s-might',short(k.might));setT('#s-mayhem',k.mayhem+'×');setT('#s-t7',num(k.t7));
  setT('#k-might',num(k.might));setT('#k-mayhem',k.mayhem+' times');setT('#k-king','[xLoD] '+k.king);
  setT('#b-king','KING '+k.king.toUpperCase());
  $('#k-tiers').innerHTML=[['VII',k.t7],['VIII',k.t8],['IX',k.t9],['X',k.t10]].map(([t,v])=>`<tr><td>Tier ${t}</td><td class="n">${num(v)}</td></tr>`).join('');
};
let sk='might';
const renderPlayers=()=>{
  $('#court').innerHTML=D.players.filter(p=>p.t).map(p=>`<article class="glass off${p.t==='King'?' k':''}"><img src="${esc(pic(p))}" alt="${esc(p.n)}'s hero" width="360" height="480" loading="lazy"><div class="role">${esc(p.t)}</div><h3>${esc(p.n)}</h3><dl><dt>Might</dt><dd>${short(p.might)}</dd><dt>Kill points</dt><dd>${short(p.kp)}</dd><dt>ID</dt><dd>${esc(p.id)}</dd></dl></article>`).join('');
  const rows=[...D.players].sort((a,b)=>b[sk]-a[sk]);
  $('#champ tbody').innerHTML=rows.map((p,i)=>`<tr><td data-l="Rank">${i+1}</td><td data-l="Chief"><div class="who"><img src="${esc(pic(p))}" alt="" width="48" height="64" loading="lazy"><div>${esc(p.n)}${p.t?`<small>${esc(p.t)}</small>`:''}</div></div></td><td class="n" data-l="Might">${num(p.might)}</td><td class="n" data-l="Kill points">${num(p.kp)}</td><td class="n" data-l="Collector">${num(p.col)}</td><td class="n" data-l="Dream Island">Lv.${num(p.di)}</td></tr>`).join('');
  document.querySelectorAll('.sortb button').forEach(b=>b.classList.toggle('on',b.dataset.s===sk));
};
document.querySelectorAll('.sortb button').forEach(b=>b.addEventListener('click',()=>{sk=b.dataset.s;renderPlayers()}));
const renderNews=()=>{
  const items=[...D.news].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  $('#feed').innerHTML=items.length?items.map(x=>{const d=new Date(x.date+'T12:00Z'),ok=!isNaN(d);
    return `<li class="glass"><div class="fd">${ok?String(d.getUTCDate()).padStart(2,'0'):'–'}<small>${ok?d.toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'}).toUpperCase():''}</small></div><div><div class="fk">${esc(x.tag)}</div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div></li>`}).join(''):'<li class="glass"><p class="txt">No news yet.</p></li>';
};
const ts=s=>{const t=Date.parse(/Z$/.test(s)?s:s+'Z');return isNaN(t)?NaN:t};
const fmt=d=>({day:d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}),wk:d.toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'}),tm:d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'UTC'})});
const draw=()=>{
  const ev=D.events.filter(e=>!isNaN(ts(e.at))).sort((a,b)=>ts(a.at)-ts(b.at));
  const now=Date.now(),ni=ev.findIndex(e=>ts(e.at)>now);
  $('#sched').innerHTML=ev.map((e,i)=>{const f=fmt(new Date(ts(e.at))),past=ni===-1||i<ni;return `<li class="glass ${i===ni?'next':past?'past':''}"><div class="d">${f.day}<small>${f.wk} · ${f.tm} UTC</small></div><div><b>${esc(e.title)}</b><p>${esc(e.text)}</p></div><div>${i===ni?'<span class="tag war">Next</span>':past?'<span class="tag neu">Done</span>':''}</div></li>`}).join('');
};
setInterval(draw,30000);
const renderMig=()=>{const m=D.mig;
  $('#migt').innerHTML=`<tr><td>Power</td><td>${num(m.pw)}M</td></tr><tr><td>Kill points</td><td>${num(m.kp)}M</td></tr><tr><td>Main hall level</td><td>${num(m.hl)}</td></tr><tr><td>Last KvK</td><td>Took part</td></tr>`;
  setT('#b-mig',m.open?'MIGRATION OPEN':'MIGRATION CLOSED');setT('#b-mig2',m.open?`Warriors ${m.pw}M+ welcome`:'Ask a recruiter for the next window');
};
let musicSync=()=>{};
const hbg=$('#hbg');hbg.addEventListener('playing',()=>hbg.classList.add('on'));
const renderVideo=()=>{const u=fileUrl(D.video.url);
  if(u){if(hbg.getAttribute('src')!==u){hbg.classList.remove('on');hbg.src=u}hbg.hidden=false;$('#hbgo').hidden=false;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)hbg.pause();else hbg.play().catch(()=>{})}
  else{hbg.removeAttribute('src');hbg.hidden=true;$('#hbgo').hidden=true}
  musicSync();
};
const renderRules=()=>{
  $('#rules').innerHTML=D.rules.map(r=>`<li class="glass"><b>${esc(r.t)}</b><span>${esc(r.d)}</span></li>`).join('');
  const lab={ok:'Active',war:'At war',neu:'Pending'};
  $('#pacts').innerHTML=D.pacts.map(p=>`<tr><td data-l="Kingdom">${esc(p.k)}</td><td data-l="Agreement">${esc(p.a)}</td><td data-l="Terms">${esc(p.terms)}</td><td data-l="Status"><span class="tag ${p.s}">${lab[p.s]}</span></td></tr>`).join('');
};
const R={kingdom:renderKingdom,players:renderPlayers,news:renderNews,events:draw,mig:renderMig,video:renderVideo,rules:renderRules,pacts:renderRules};
Object.values(R).forEach(f=>f());notes();

// ----- load the leaders' saved content for every visitor -----
const DOCS=Object.keys(R);
const loadSite=async()=>{try{const s=await api('/site');
  for(const k of DOCS){if(s&&s[k]){try{D[k]=clean[k](s[k]);saved[k]=true;R[k]()}catch(e){}}}notes()}catch(e){}};
loadSite();

// ----- players wall: any 428 player adds a name and Chief Profile screenshot -----
let MEM=[],mbFile=null,myMem=lsGet('k428wall');
const memImg=s=>fileUrl(s)||PH;
const renderWall=()=>{const l=[...MEM].sort((a,b)=>a.at-b.at);
  $('#mwall').innerHTML=l.map(m=>`<div class="glass m"><img src="${esc(memImg(m.img))}" alt="${esc(m.n)}" loading="lazy"><b>${esc(m.n)}</b></div>`).join('');
  if(panelOpen&&tab==='members')renderMemPanel()};
const loadMembers=async()=>{try{const l=await api('/members');MEM=(Array.isArray(l)?l:[]).map(x=>({key:S(x.ref).slice(0,40),n:S(x.n).slice(0,40),img:S(x.img),at:N(x.at)})).filter(m=>m.n);renderWall()}catch(e){}};
loadMembers();
if(myMem&&myMem.ref)$('#mbmsg').textContent='You are already on the wall. Sending again replaces your entry.';
const lbx=$('#lbx'),closeLbx=()=>{lbx.hidden=true;document.body.style.overflow=''};
$('#mwall').addEventListener('click',e=>{const im=e.target.closest('img');if(!im)return;$('#lbx-img').src=im.src;$('#lbx-img').alt=im.alt;lbx.hidden=false;document.body.style.overflow='hidden'});
lbx.addEventListener('click',closeLbx);addEventListener('keydown',e=>{if(e.key==='Escape'&&!lbx.hidden)closeLbx()});
$('#mbopen').addEventListener('click',()=>{$('#mbf').hidden=false;$('#mbopen').hidden=true;$('#mb-n').focus()});
$('#mbcancel').addEventListener('click',()=>{$('#mbf').hidden=true;$('#mbopen').hidden=false});
$('#mb-img').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;
  if(!/^image\/(png|jpeg|webp|gif)$/.test(f.type)||f.size>5e6){$('#mbmsg').textContent='Choose a JPG or PNG screenshot under 5 MB.';e.target.value='';return}
  mbFile=f;const p=$('#mb-prev');if(p.src.startsWith('blob:'))URL.revokeObjectURL(p.src);p.src=URL.createObjectURL(f);p.hidden=false;$('#mb-ph').hidden=true;$('#mbmsg').textContent=''});
$('#mbf').addEventListener('submit',async e=>{e.preventDefault();const msg=$('#mbmsg'),n=$('#mb-n').value.trim();
  if(!n){msg.textContent='Please write your in-game name.';$('#mb-n').focus();return}
  if(!mbFile&&!(myMem&&myMem.ref)){msg.textContent='Please choose your Chief Profile screenshot.';return}
  const b=$('#mbsend');b.disabled=true;msg.textContent='Sending…';
  try{const fd=new FormData();fd.append('n',n);if(mbFile)fd.append('file',mbFile);
    if(myMem&&myMem.ref){fd.append('ref',myMem.ref);fd.append('key',myMem.key)}
    const r=await api('/members',{method:'POST',body:fd});
    myMem={ref:r.ref,key:r.key};lsSet('k428wall',myMem);
    const mine={key:r.ref,n,img:S(r.img),at:Date.now()},i=MEM.findIndex(x=>x.key===r.ref);
    if(i>=0)MEM[i]={...MEM[i],n,img:mine.img};else MEM.push(mine);renderWall();
    msg.textContent='You are on the wall of Kingdom 428.';mbFile=null;
  }catch(err){msg.textContent=err.message||'Could not add you. Try again later.'}
  b.disabled=false;
});

// ----- migration application -----
let myApp=lsGet('k428app');
if(myApp&&myApp.ref)$('#apmsg').textContent='Your application is with the council. Sending again replaces it.';
$('#apopen').addEventListener('click',()=>{$('#apf').hidden=false;$('#apopen').hidden=true;$('#a-n').focus()});
$('#apcancel').addEventListener('click',()=>{$('#apf').hidden=true;$('#apopen').hidden=false});
$('#apf').addEventListener('submit',async e=>{e.preventDefault();
  const g=id=>$('#a-'+id),msg=$('#apmsg');
  const a={n:g('n').value.trim(),id:g('id').value.trim(),k:g('k').value.trim(),pw:N(g('pw').value),kp:N(g('kp').value),hl:N(g('hl').value),tz:g('tz').value.trim(),kv:g('kv').checked,m:g('m').value.trim()};
  const miss=[['n','in-game name'],['id','player ID'],['k','current kingdom']].filter(([k])=>!a[k]);
  if(miss.length){msg.textContent='Please fill in your in-game name, player ID and current kingdom.';g(miss[0][0]).focus();return}
  const b=$('#apsend');b.disabled=true;msg.textContent='Sending…';
  try{const r=await api('/apps',{method:'POST',json:{...a,...(myApp&&myApp.ref?{ref:myApp.ref,key:myApp.key}:{})}});
    myApp={ref:r.ref,key:r.key};lsSet('k428app',myApp);
    msg.textContent='Application sent. The council will contact '+a.n+' in game.';$('#apf').reset();
  }catch(err){msg.textContent=err.message||'Could not send. Try again later.'}
  b.disabled=false;
});

// ----- leaders' panel -----
let panelOpen=false,tab='apps';
const TABS={apps:'Applications',members:'Players wall',kingdom:'Kingdom',players:'Players',news:'News',events:'KvK schedule',mig:'Migration',video:'Background video & music',rules:'Rules',pacts:'NAP pacts'};
const F={
 kingdom:[['might','Kingdom might','number'],['mayhem','Mayhem full participation','number'],['king','Current King','text'],['t7','Tier VII chiefs','number'],['t8','Tier VIII chiefs','number'],['t9','Tier IX chiefs','number'],['t10','Tier X chiefs','number']],
 mig:[['pw','Minimum power (millions)','number'],['kp','Minimum kill points (millions)','number'],['hl','Minimum main hall level','number'],['open','Migration open','check']],
 video:[['url','Home page background video (loops silently behind the title)','video'],['songs','Background music (plays in order, then starts again; with no songs the kingdom march plays)','songs']],
 players:[['n','Name','text'],['t','Title (King, Queen, Earl, Lord or empty)','text'],['id','Player ID','text'],['might','Might','number'],['kp','Kill points','number'],['col','Collector level','number'],['di','Dream Island level','number'],['img','Hero photo','photo']],
 news:[['date','Date','date'],['tag','Category','text'],['title','Headline','text'],['text','Story','area']],
 events:[['at','Date and time (UTC)','datetime-local'],['title','Event','text'],['text','Details','area']],
 rules:[['t','Rule','text'],['d','Explanation','area']],
 pacts:[['k','Kingdom','text'],['a','Agreement','text'],['terms','Terms','area'],['s','Status','status']]
};
const LIST=['players','news','events','rules','pacts'];
const blank={players:{n:'',t:'',img:'',id:'',might:0,kp:0,col:0,di:0},news:{date:new Date().toLocaleDateString('en-CA'),tag:'',title:'',text:''},events:{at:'',title:'',text:''},rules:{t:'',d:''},pacts:{k:'',a:'',terms:'',s:'neu'}};
let draft=null;
const field=(f,v,i)=>{const [k,l,type]=f,id=`f-${k}-${i??'x'}`;
  if(type==='check')return `<label class="pf chk"><input type="checkbox" id="${id}" data-k="${k}" ${v?'checked':''}> ${esc(l)}</label>`;
  if(type==='area')return `<label class="pf wide" for="${id}">${esc(l)}<textarea id="${id}" data-k="${k}" rows="2">${esc(v)}</textarea></label>`;
  if(type==='status')return `<label class="pf" for="${id}">${esc(l)}<select id="${id}" data-k="${k}">${[['ok','Active'],['war','At war'],['neu','Pending']].map(([a,b])=>`<option value="${a}" ${v===a?'selected':''}>${b}</option>`).join('')}</select></label>`;
  if(type==='video')return `<div class="pf wide">${esc(l)}<input type="hidden" data-k="${k}" value="${esc(v)}"><span style="color:var(--white)">${v?'A video is uploaded.':'No video uploaded yet.'}</span><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="bs2 up">Upload video (MP4)<input type="file" accept="video/mp4,video/webm,video/*" data-upv="1" hidden></label>${v?'<button type="button" class="pmini del" data-clrv="1">Remove video</button>':''}</div></div>`;
  if(type==='songs'){const l2=Array.isArray(v)?v:[];return `<div class="pf wide">${esc(l)}<div class="songs">${l2.length?l2.map((s,j)=>`<div class="song"><span aria-hidden="true">♪</span><b>${j+1}. ${esc(s.n)}</b><button type="button" class="pmini" data-smv="-1" data-si="${j}" aria-label="Move up">↑</button><button type="button" class="pmini" data-smv="1" data-si="${j}" aria-label="Move down">↓</button><button type="button" class="pmini del" data-sdel="${j}">Remove</button></div>`).join(''):'<span style="color:var(--white)">No songs uploaded yet. The kingdom march plays.</span>'}</div><div><label class="bs2 up">Upload songs (MP3, M4A, OGG, WAV)<input type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav" data-ups="1" multiple hidden></label></div></div>`}
  if(type==='photo')return `<div class="pf photo"><img src="${esc(pic({img:v}))}" alt=""><input type="hidden" data-k="${k}" value="${esc(v)}"><label class="bs2 up">Upload hero<input type="file" accept="image/*" data-up="${i}" hidden></label></div>`;
  return `<label class="pf" for="${id}">${esc(l)}<input id="${id}" type="${type}" data-k="${k}" value="${esc(v)}" ${type==='number'?'min="0" step="any"':''}></label>`;
};
// applications inbox (leaders only; the server checks the login)
let APPS=null;
const appTxt=a=>[`Application to Kingdom 428 [xLoD]`,`Sent: ${new Date(a.at||0).toUTCString()}`,`In-game name: ${a.n}`,`Player ID: ${a.id}`,`Current kingdom: ${a.k}`,`Might: ${a.pw}M`,`Kill points: ${a.kp}M`,`Main hall level: ${a.hl||'-'}`,`Time zone / active hours: ${a.tz||'-'}`,`Took part in last KvK: ${a.kv?'Yes':'No'}`,`Message:`,a.m||'-'].join('\r\n');
const cleanApp=d=>({key:S(d.ref).slice(0,40),n:S(d.n).slice(0,40),id:S(d.id).slice(0,20),k:S(d.k).slice(0,10),pw:N(d.pw),kp:N(d.kp),hl:N(d.hl),tz:S(d.tz).slice(0,60),kv:d.kv===true,m:S(d.m).slice(0,1000),at:N(d.at)});
const fname=s=>String(s).replace(/[^\w-]+/g,'_').slice(0,40)||'player';
const saveTxt=(filename,text)=>{const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  $('#pmsg').textContent='Downloaded '+filename+'.'};
const authFail=err=>{if(err&&err.status===401){TOKEN='';try{sessionStorage.removeItem('k428tok')}catch(e){}unlocked=false;gate();$('#lerr').textContent='Your sign-in expired. Please sign in again.';return true}return false};
const renderApps=()=>{if(tab!=='apps')return;const body=$('#pbody');
  if(APPS===null){body.innerHTML='<p class="txt">Loading applications…</p>';return}
  if(APPS===false){body.innerHTML='<p class="txt">Could not load applications. Check your connection and open this tab again.</p>';return}
  const list=[...APPS].sort((a,b)=>b.at-a.at);
  body.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px"><b>${list.length} application${list.length===1?'':'s'}</b>${list.length?'<button type="button" class="bsm" data-dlall="1">Download all as text</button>':''}</div>`+
   (list.length?list.map(a=>`<div class="apcard"><h4>${esc(a.n)} <small style="color:var(--mut);font:500 .8rem var(--fb)">${esc(new Date(a.at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}))}</small></h4><dl><dt>Player ID</dt><dd>${esc(a.id)}</dd><dt>Kingdom</dt><dd>${esc(a.k)}</dd><dt>Might</dt><dd>${num(a.pw)}M</dd><dt>Kill points</dt><dd>${num(a.kp)}M</dd><dt>Main hall</dt><dd>${a.hl?num(a.hl):'-'}</dd><dt>Active hours</dt><dd>${esc(a.tz||'-')}</dd><dt>Last KvK</dt><dd>${a.kv?'Took part':'No'}</dd></dl>${a.m?`<p>${esc(a.m)}</p>`:''}<div class="pact"><button type="button" class="pmini" data-dl="${esc(a.key)}">Download as text</button><button type="button" class="pmini del" data-adel="${esc(a.key)}">Delete</button></div></div>`).join(''):'<p class="txt">No applications yet.</p>');
};
const renderMemPanel=()=>{const body=$('#pbody');
  const l=[...MEM].sort((a,b)=>a.at-b.at);
  body.innerHTML=`<p class="txt" style="margin:0 0 12px"><b>${l.length}</b> player${l.length===1?'':'s'} on the wall. Remove any entry that does not belong.</p>`+(l.length?l.map(m=>`<div class="pmem"><img src="${esc(memImg(m.img))}" alt=""><b>${esc(m.n)}</b><button type="button" class="pmini del" data-mdel="${esc(m.key)}">Remove</button></div>`).join(''):'<p class="txt">No players yet.</p>')};
const loadApps=async()=>{APPS=null;renderApps();
  try{const l=await api('/apps');APPS=(Array.isArray(l)?l:[]).map(cleanApp)}catch(err){if(authFail(err))return;APPS=false}
  renderApps()};
const openTab=k=>{tab=k;
  document.querySelectorAll('.ptab').forEach(b=>b.classList.toggle('on',b.dataset.t===k));
  $('#psave').hidden=k==='apps'||k==='members';
  if(k==='apps'){draft=null;$('#pmsg').textContent='';loadApps();return}
  if(k==='members'){draft=null;$('#pmsg').textContent='';renderMemPanel();loadMembers();return}
  draft=JSON.parse(JSON.stringify(D[k]));
  const body=$('#pbody');
  if(LIST.includes(k)){
    body.innerHTML=draft.map((row,i)=>`<fieldset class="prow" data-i="${i}"><legend>${esc(TABS[k])} ${i+1}</legend>${F[k].map(f=>field(f,row[f[0]],i)).join('')}<div class="pact"><button type="button" class="pmini" data-mv="-1" data-i="${i}">↑</button><button type="button" class="pmini" data-mv="1" data-i="${i}">↓</button><button type="button" class="pmini del" data-del="${i}">Remove</button></div></fieldset>`).join('')+`<button type="button" class="bs2" id="padd">+ Add ${esc(TABS[k].toLowerCase())}</button>`;
  }else body.innerHTML=`<div class="pgrid">${F[k].map(f=>field(f,draft[f[0]])).join('')}</div>`;
  $('#pmsg').textContent='';
};
const collect=()=>{const body=$('#pbody');
  const read=(scope,obj)=>{scope.querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k,f=F[tab].find(x=>x[0]===k);
    obj[k]=f[2]==='check'?el.checked:f[2]==='number'?N(el.value):el.value})};
  if(LIST.includes(tab))body.querySelectorAll('.prow').forEach(fs=>read(fs,draft[+fs.dataset.i]));else read(body,draft);
};
$('#pbody').addEventListener('click',async e=>{const t=e.target;
  if(tab==='members'){if(!t.dataset.mdel)return;const m=MEM.find(x=>x.key===t.dataset.mdel);if(!m||!confirm('Remove '+m.n+' from the players wall?'))return;
    try{await api('/members/'+encodeURIComponent(m.key),{method:'DELETE'});MEM=MEM.filter(x=>x.key!==m.key);renderWall();renderMemPanel();$('#pmsg').textContent=m.n+' removed from the wall.'}catch(err){if(!authFail(err))$('#pmsg').textContent=err.message}
    return}
  if(tab==='apps'){
    if(t.dataset.dlall){const l=[...APPS].sort((a,b)=>b.at-a.at);saveTxt('k428-applications-'+new Date().toISOString().slice(0,10)+'.txt',l.map(appTxt).join('\r\n\r\n----------------------------------------\r\n\r\n'))}
    else if(t.dataset.dl){const a=APPS.find(x=>x.key===t.dataset.dl);if(a)saveTxt('k428-application-'+fname(a.n)+'.txt',appTxt(a))}
    else if(t.dataset.adel){const a=APPS.find(x=>x.key===t.dataset.adel);if(!a||!confirm('Delete the application from '+a.n+'? This cannot be undone.'))return;
      try{await api('/apps/'+encodeURIComponent(a.key),{method:'DELETE'});APPS=APPS.filter(x=>x.key!==a.key);renderApps();$('#pmsg').textContent='Application deleted.'}catch(err){if(!authFail(err))$('#pmsg').textContent=err.message}}
    return}
  if(t.dataset.clrv){collect();draft.url='';rerender();$('#pmsg').textContent='Video removed. Press Save to publish.'}
  else if(t.dataset.sdel!=null){collect();draft.songs.splice(+t.dataset.sdel,1);rerender();$('#pmsg').textContent='Song removed. Press Save to publish.'}
  else if(t.dataset.smv){collect();const i=+t.dataset.si,j=i+ +t.dataset.smv,s=draft.songs;if(j>=0&&j<s.length){[s[i],s[j]]=[s[j],s[i]];rerender()}}
  else if(t.id==='padd'){collect();draft.push({...blank[tab]});rerender()}
  else if(t.dataset.del!=null){collect();draft.splice(+t.dataset.del,1);rerender()}
  else if(t.dataset.mv){collect();const i=+t.dataset.i,j=i+ +t.dataset.mv;if(j>=0&&j<draft.length){[draft[i],draft[j]]=[draft[j],draft[i]];rerender()}}
});
const rerender=()=>{const d=draft;const keep=D[tab];D[tab]=d;openTab(tab);D[tab]=keep;draft=d};
const upload=async file=>{const fd=new FormData();fd.append('file',file);return (await api('/upload',{method:'POST',body:fd})).url};
$('#pbody').addEventListener('change',async e=>{const t=e.target;
  if(t.dataset.upv&&t.files[0]){if(t.files[0].size>24e6){$('#pmsg').textContent='The video must be under 24 MB.';return}
    $('#pmsg').textContent='Uploading video… this can take a while.';
    try{const url=await upload(t.files[0]);collect();draft.url=url;rerender();$('#pmsg').textContent='Video uploaded. Press Save to publish it.';
    }catch(err){if(!authFail(err))$('#pmsg').textContent=err.message||'Upload failed. Try a shorter MP4 video.'}
    return}
  if(t.dataset.ups&&t.files.length){const files=[...t.files];
    if(files.some(f=>f.size>24e6)){$('#pmsg').textContent='Each song must be under 24 MB.';return}
    if(draft.songs.length+files.length>20){$('#pmsg').textContent='Up to 20 songs. Remove some first.';return}
    let n=0;
    for(const f of files){$('#pmsg').textContent=`Uploading song ${++n} of ${files.length}… this can take a while.`;
      try{const url=await upload(f);collect();draft.songs.push({u:url,n:f.name.replace(/\.[^.]+$/,'').slice(0,80)||'Song'});rerender()}
      catch(err){if(!authFail(err))$('#pmsg').textContent=(err.message||'Upload failed.')+' ('+f.name+')';return}}
    $('#pmsg').textContent=(files.length>1?'Songs':'Song')+' uploaded. Press Save to publish.';
    return}
  if(t.dataset.up==null||!t.files[0])return;
  const i=+t.dataset.up;$('#pmsg').textContent='Uploading photo…';
  try{const url=await upload(t.files[0]);collect();draft[i].img=url;rerender();$('#pmsg').textContent='Photo uploaded. Press Save to publish it.';
  }catch(err){if(!authFail(err))$('#pmsg').textContent=err.message||'Upload failed. Try a smaller JPG or PNG.'}
});
$('#psave').addEventListener('click',async()=>{if(tab==='apps'||tab==='members')return;collect();
  const btn=$('#psave');btn.disabled=true;$('#pmsg').textContent='Saving…';
  const data=LIST.includes(tab)?{items:draft}:draft;
  try{await api('/site/'+tab,{method:'PUT',json:data});
    D[tab]=clean[tab](data);saved[tab]=true;R[tab]();notes();
    $('#pmsg').textContent='Saved. Everyone now sees the update.';
  }catch(err){if(!authFail(err))$('#pmsg').textContent=err.message||'Could not save. Try again.'}
  btn.disabled=false;
});
$('#ptabs').innerHTML=Object.entries(TABS).map(([k,l])=>`<button type="button" class="ptab" data-t="${k}">${esc(l)}</button>`).join('');
$('#ptabs').addEventListener('click',e=>{const b=e.target.closest('.ptab');if(b)openTab(b.dataset.t)});
// login: the server checks the username and password and returns a 12-hour sign-in token
let unlocked=!!TOKEN&&Number(TOKEN.split('.')[0])>Date.now();
const gate=()=>{$('#plogin').hidden=unlocked;$('#pmain').hidden=!unlocked;if(unlocked)openTab(tab);else setTimeout(()=>$('#lu').focus(),50)};
$('#plogin').addEventListener('submit',async e=>{e.preventDefault();
  const btn=$('#plogin button[type=submit]');btn.disabled=true;$('#lerr').textContent='Checking…';
  try{const r=await api('/login',{method:'POST',json:{u:$('#lu').value.trim(),p:$('#lp').value.trim()}});
    TOKEN=r.token;try{sessionStorage.setItem('k428tok',TOKEN)}catch(err){}unlocked=true;$('#lp').value='';$('#lerr').textContent='';gate();
  }catch(err){$('#lerr').textContent=err.message||'Could not sign in.';$('#lp').value='';$('#lp').focus()}
  btn.disabled=false;
});
$('#plock').addEventListener('click',()=>{unlocked=false;TOKEN='';try{sessionStorage.removeItem('k428tok')}catch(e){}gate()});
const showPanel=v=>{panelOpen=v;$('#panel').hidden=!v;document.body.style.overflow=v?'hidden':'';if(v)gate()};
$('#lead').addEventListener('click',()=>showPanel(true));
$('#pclose').addEventListener('click',()=>showPanel(false));
$('#panel').addEventListener('click',e=>{if(e.target.id==='panel')showPanel(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&panelOpen)showPanel(false)});


// kingdom song: original synthesized Viking march (drums, horn, drone, choir)
{

// son: the synthesized march is playing; on: any music is playing; muted: the visitor paused it (remembered)
let ac=null,master=null,verb=null,timer=null,son=false,on=false,nextBar=0,bar=0;
let muted=lsGet('k428music')==='off';
const BPM=72,BEAT=60/BPM,BARLEN=BEAT*4;
const hz=m=>440*2**((m-69)/12);
// D minor: chords per bar (root midi) and horn melody (midi, beat start, beats)
const chords=[[50,53,57],[50,53,57],[46,50,53],[48,52,55],[50,53,57],[45,49,52],[46,50,53],[45,49,52]];
const melody=[
 [[62,0,2],[65,2,1],[64,3,1]],[[62,0,3],[57,3,1]],[[58,0,2],[60,2,2]],[[62,0,1.5],[60,1.5,.5],[57,2,2]],
 [[62,0,2],[65,2,1],[67,3,1]],[[69,0,3],[67,3,1]],[[65,0,2],[64,2,1],[62,3,1]],[[61,0,2],[62,2,2]]
];
const drums=[[0,1],[1.5,.6],[2,.9],[3,.5],[3.5,.7]];
const mkVerb=()=>{const len=ac.sampleRate*3.2,b=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**2.6}
  const v=ac.createConvolver();v.buffer=b;return v};
const out=(node,wet)=>{node.connect(master);const g=ac.createGain();g.gain.value=wet;node.connect(g);g.connect(verb)};
const drum=(t,vel)=>{
  const o=ac.createOscillator(),g=ac.createGain();o.type='sine';
  o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.35);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9*vel,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.9);
  o.connect(g);out(g,.35);o.start(t);o.stop(t+1);
  const n=ac.createBufferSource(),nb=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate),d=nb.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=nb;
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;const ng=ac.createGain();
  ng.gain.setValueAtTime(.25*vel,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.18);
  n.connect(f);f.connect(ng);out(ng,.3);n.start(t);
};
const horn=(t,m,dur)=>{
  const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=2;
  f.frequency.setValueAtTime(350,t);f.frequency.linearRampToValueAtTime(1300,t+.35);f.frequency.linearRampToValueAtTime(800,t+dur);
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.18);
  g.gain.setValueAtTime(.16,t+dur-.12);g.gain.linearRampToValueAtTime(.0001,t+dur+.25);
  for(const dt of[-6,6]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+.3)}
  const vib=ac.createOscillator(),vg=ac.createGain();vib.frequency.value=5;vg.gain.value=4;vib.connect(vg);
  f.connect(g);out(g,.55);vib.start(t);vib.stop(t+dur+.3);
};
const choir=(t,notes)=>{
  for(const m of notes)for(const oct of[0,12]){
    const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=hz(m+oct);o.detune.value=(Math.random()-.5)*14;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(oct?.018:.03,t+1.2);g.gain.setValueAtTime(oct?.018:.03,t+BARLEN-.6);g.gain.linearRampToValueAtTime(.0001,t+BARLEN+.4);
    o.connect(g);out(g,.7);o.start(t);o.stop(t+BARLEN+.5);
  }
};
const drone=()=>{
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=320;
  const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.07;lg.gain.value=120;lfo.connect(lg);lg.connect(f.frequency);lfo.start();
  const g=ac.createGain();g.gain.value=.05;
  for(const[m,dt]of[[38,-5],[38,5],[45,0]]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=dt;o.connect(f);o.start()}
  f.connect(g);out(g,.4);
};
const schedule=()=>{
  while(nextBar<ac.currentTime+.4){
    const i=bar%8,t=nextBar,intro=bar<2;
    for(const[b,v]of drums)drum(t+b*BEAT,intro?v*.6:v);
    choir(t,chords[i]);
    if(!intro)for(const[m,b,d]of melody[i])horn(t+b*BEAT,m,d*BEAT);
    nextBar+=BARLEN;bar++;
  }
};
const synthStart=()=>{
  try{
    if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();
      master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
      verb=mkVerb();const vg=ac.createGain();vg.gain.value=.5;verb.connect(vg);vg.connect(master);drone()}
    const p=ac.resume();
    const go=()=>{if(!on||son||list.length)return;if(ac.state!=='running'){on=false;ui();return}son=true;
      master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(master.gain.value,ac.currentTime);master.gain.linearRampToValueAtTime(.55,ac.currentTime+3);
      if(!nextBar)nextBar=ac.currentTime+.1;schedule();timer=setInterval(schedule,100)};
    p&&p.then?p.then(go,()=>{on=false;ui()}):go();
  }catch(e){on=false;ui()}
};
const synthStop=()=>{if(!ac||!son)return;son=false;clearInterval(timer);
  master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(master.gain.value,ac.currentTime);master.gain.linearRampToValueAtTime(0,ac.currentTime+.8);
  setTimeout(()=>{if(!son){ac.suspend();nextBar=0}},900)};
// uploaded songs from the leaders' panel play in order and loop; with none, the march plays
const aud=new Audio();aud.preload='none';aud.volume=.6;
let list=[],idx=0,errs=0;
aud.addEventListener('playing',()=>{errs=0});
const load=()=>{if(list.length){aud.src=fileUrl(list[idx].u);aud.loop=list.length===1}else aud.removeAttribute('src')};
aud.addEventListener('ended',()=>{if(list.length<2)return;idx=(idx+1)%list.length;load();aud.play().catch(()=>{})});
aud.addEventListener('error',()=>{if(on&&list.length>1&&++errs<list.length){idx=(idx+1)%list.length;load();aud.play().catch(()=>{})}else if(on&&list.length){on=false;ui()}});
const start=()=>{
  if(on||muted)return;on=true;ui();
  if(list.length){if(!aud.getAttribute('src'))load();aud.play().catch(()=>{on=false;ui()})}else synthStart();
};
const stop=()=>{if(!on)return;on=false;aud.pause();synthStop();ui()};
const disc=$('#disc');
const ui=()=>{const s=list.length?list[idx].n:'Kingdom march';disc.classList.toggle('on',on);disc.setAttribute('aria-pressed',on);
  const lab=(on?'Pause music':'Play music')+' ('+s+')';disc.setAttribute('aria-label',lab);disc.title=lab};
disc.addEventListener('click',()=>{if(on){muted=true;lsSet('k428music','off');stop()}else{muted=false;lsSet('k428music','on');start()}});
musicSync=()=>{const nl=D.video.songs||[];
  if(nl.map(s=>s.u).join()===list.map(s=>s.u).join()){list=nl;ui();return}
  const was=on;if(was)stop();list=nl;idx=0;load();if(was)start();else ui()};
const first=e=>{if(e.target&&e.target.closest&&e.target.closest('#disc'))return;start()};
['pointerdown','keydown','touchend','click'].forEach(ev=>addEventListener(ev,first,{passive:true,capture:true}));
musicSync();
}

// live kingdom age: development started 726d 04:33:23 before the 8 Dec 2026 screenshot
const BORN=Date.parse('2024-12-12T10:26:37Z');
const age=()=>{let s=Math.max(0,Math.floor((Date.now()-BORN)/1000));const d=Math.floor(s/86400);s%=86400;
  const p2=v=>String(v).padStart(2,'0');
  $('#days').textContent=d.toLocaleString('en-US');
  $('#days2').textContent=`${d}d ${p2(Math.floor(s/3600))}:${p2(Math.floor(s%3600/60))}:${p2(s%60)}`;};
age();setInterval(age,1000);

