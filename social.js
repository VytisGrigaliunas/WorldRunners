// ---------- GROUP RUNS: schedule a trail, see how many are going, join. No names or profiles. ----------
const CITY={tz:'America/Lima',off:'-05:00',name:'Lima'};
const PACE={any:'any pace',easy:'easy, 6:30 /km or slower',steady:'steady, 5:30 to 6:30 /km',fast:'fast, under 5:30 /km'};
const G={list:[],state:'load',err:'',busy:'',mode:'',svc:null,ask:''};
const onDay=(at,o)=>new Date(at).toLocaleDateString('en-GB',{timeZone:CITY.tz,weekday:'short',day:'numeric',month:'short',...o}).replace(',','');
const hour=at=>new Date(at).toLocaleTimeString('en-GB',{timeZone:CITY.tz,hour:'2-digit',minute:'2-digit'});
const isoDay=at=>new Date(at).toLocaleDateString('en-CA',{timeZone:CITY.tz});
const away=()=>new Date().getTimezoneOffset()!=300;
const gid=g=>[g.trail,g.at,g.pace].join('|');
const ungid=s=>{const[trail,at,pace]=String(s).split('|');return{trail,at:+at,pace}};
const valid=g=>T.some(t=>t.id==g.trail)&&Number.isFinite(g.at)&&g.at>Date.now()-18e5&&Object.hasOwn(PACE,g.pace);

// Where the group runs are kept. Each service has load() and put(run, going).
// 1. The app's own online database (set in config.js). It only ever hands out head counts.
function online(c){let id=store.get('me',null);if(!id){id=crypto.randomUUID();store.set('me',id)}
 const rpc=async(f,b)=>{const r=await fetch(`${c.url.replace(/\/+$/,'')}/rest/v1/rpc/${f}`,{method:'POST',headers:{'Content-Type':'application/json',apikey:c.key,Authorization:'Bearer '+c.key},body:JSON.stringify({p_member:id,...b}),signal:AbortSignal.timeout(12000)});if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.code=='P0001'?e.message:'')}return r.status==204?null:r.json()};
 return{mode:'online',load:async()=>(await rpc('upcoming_runs')).map(r=>({trail:r.trail,at:Date.parse(r.starts_at),pace:r.pace,n:r.going,mine:r.mine})),
  put:(g,on)=>rpc(on?'join_run':'leave_run',{p_trail:g.trail,p_starts_at:new Date(g.at).toISOString(),p_pace:g.pace})}}
// 2. Inside Claude: one private list of plans per person, added up into head counts.
async function inClaude(){const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return null;const id=await user.id();if(!id)return null;const me=db.doc('plans/'+id);let docs=[];
 const count=()=>{const m=new Map();for(const d of docs)for(const x of new Set(Array.isArray(d.runs)?d.runs.slice(0,20):[])){const g=ungid(x),k=gid(g);const o=m.get(k)??{...g,n:0,mine:false,ex:true};o.n++;if(d.id==id)o.mine=true;if(!d.id.startsWith('example-'))o.ex=false;m.set(k,o)}return[...m.values()]};
 const read=s=>docs=s.docs.map(d=>({id:d.id,runs:d.data()?.runs}));
 db.collection('plans').onSnapshot(s=>{read(s);took(count())},()=>{});
 return{mode:'claude',load:async()=>{read(await db.collection('plans').get());return count()},
  put:async(g,on)=>{const s=await me.get(),k=gid(g),old=(s.exists?s.data().runs??[]:[]).filter(x=>x!=k&&valid(ungid(x)));await me.set({runs:on?[...old,k]:old})}}}
// 3. No database yet: plans stay on this phone.
function onPhone(){return{mode:'phone',load:async()=>store.get('plans',[]).map(x=>({...ungid(x),n:1,mine:true})),
 put:async(g,on)=>{const k=gid(g),o=store.get('plans',[]).filter(x=>x!=k&&valid(ungid(x)));store.set('plans',on?[...o,k]:o)}}}

const took=l=>{G.list=l.filter(valid).sort((a,b)=>a.at-b.at||b.n-a.n);G.state='ok';paint()};
async function refresh(){if(!G.svc)return;try{took(await G.svc.load())}catch{if(G.state!='ok')G.state='fail';paint()}}
async function startGroups(){const c=window.TROTE;try{if(c?.url&&c?.key)G.svc=online(c);else if(window.claude?.use)G.svc=await Promise.race([inClaude(),new Promise(r=>setTimeout(r,15000,null))])}catch{}
 G.svc??=onPhone();G.mode=G.svc.mode;await refresh();setInterval(()=>{if(!document.hidden&&!st.run&&!G.busy)refresh()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!st.run)refresh()})}
async function put(g,on){G.busy=gid(g);G.err='';paint();let ok=true;try{await G.svc.put(g,on);await G.svc.load().then(took)}catch(e){ok=false;G.err=e?.message&&G.mode=='online'&&!/fetch|abort|time/i.test(e.message)?e.message:'That did not go through. Check your connection and try again.'}G.busy='';paint();return ok}

const people=g=>g.mine?(g.n==1?'Only you so far':`You and ${g.n-1} other${g.n==2?'':'s'}`):`${g.n} ${g.n==1?'person':'people'} going`;
const meet=t=>S[t.stops[0]][0];
const calUrl=(g,t)=>{const z=x=>new Date(x).toISOString().replace(/[-:]|\.\d+/g,'');return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Run: '+t.name)+`&dates=${z(g.at)}/${z(g.at+Math.max(30,mins(t.m)+15)*6e4)}&location=${t.path[0]}&details=`+encodeURIComponent(`${km(t.m)} km. Meet at ${meet(t)}.`)};
function row(g,named){const t=get(g.trail),k=esc(gid(g)),b=G.busy==gid(g);return `<div class="grun${g.mine?' mine':''}"><div class="gtop"><div><b class="big">${onDay(g.at)}, ${hour(g.at)}</b>${named?`<button class="gname" data-open="${t.id}">${esc(t.name)}, ${km(t.m)} km</button>`:''}<p>${people(g)}, ${PACE[g.pace]}${named?`. Meet at ${meet(t)}`:''}${g.ex?'. <b>Example</b>':''}</p></div>${g.mine?'':`<button class="alt" data-g="join" data-k="${k}" ${G.busy?'disabled':''}>${b?'Joining':'Join'}</button>`}</div>${g.mine?`<div class="row"><a class="chip lnk" target="_blank" rel="noopener" href="${esc(calUrl(g,t))}">Add to calendar</a>${G.mode=='online'?`<button class="chip" data-g="invite" data-k="${k}">Invite</button>`:''}<button class="chip" data-g="leave" data-k="${k}" ${G.busy?'disabled':''}>${b?'Leaving':'I can’t go'}</button></div>`:''}</div>`}
function rows(id){const l=G.list.filter(g=>!id||g.trail==id);
 return(G.err?`<p class="msg" role="alert">${esc(G.err)}</p>`:'')+(G.state=='load'?'<p class="none">Loading group runs.</p>':G.state=='fail'?'<div class="none"><p style="margin-bottom:10px">Group runs could not be loaded. Check your connection.</p><button class="alt" data-g="again">Try again</button></div>':(id?l:[...l.filter(g=>g.mine),...l.filter(g=>!g.mine)]).map(g=>row(g,!id)).join('')||`<p class="none">${id?'Nobody has scheduled this trail yet. Pick a time and others can join you.':'No runs scheduled yet. Open a trail and press Schedule a run.'}</p>`)
 +(G.mode=='phone'?'<p class="fine" style="padding-bottom:10px">Group runs are not online yet, so what you schedule stays on this phone.</p>':'')+(l.length?`<p class="cap" style="margin:8px 0 0">${id?`Everyone meets at ${meet(get(id))}. `:''}Only the number of people is shown.${away()?` Times are ${CITY.name} time.`:''}</p>`:'')}
const nextLine=id=>{const l=G.list.filter(g=>g.trail==id),g=l.find(g=>g.mine)??l[0];return g?`${g.mine?'You are going':'Group run'} ${onDay(g.at)}, ${hour(g.at)}, ${g.n} going`:''};
function form(t){const p=st.plan;if(!p)return'<button class="go" style="width:100%;margin-top:14px" data-g="plan">Schedule a run</button>';
 return `<div class="plan"><h3>Schedule this trail</h3><div class="two"><label>Day<input type="date" id="pd" value="${p.d}" min="${isoDay(Date.now())}" max="${isoDay(Date.now()+59*864e5)}"></label><label>Start time<input type="time" id="pt" value="${p.h}" step="300"></label></div>${away()?`<p class="cap" style="margin:0">This is ${CITY.name} time.</p>`:''}
<div class="row" role="group" aria-label="Pace">${Object.entries({any:'Any pace',easy:'Easy',steady:'Steady',fast:'Fast'}).map(([k,l])=>`<button class="chip" id="gp-${k}" data-g="pace" data-k="${k}" aria-pressed="${p.pace==k}">${l}</button>`).join('')}</div><p class="cap" style="margin:0">${{any:'Everyone is welcome.',easy:'6:30 /km or slower.',steady:'5:30 to 6:30 /km.',fast:'Under 5:30 /km.'}[p.pace]}</p>
<p style="font-size:15px">Meet at ${meet(t)}. Others see the day, time, pace and how many are going, not who you are. You will be meeting people you don’t know, so choose daylight and tell someone where you’ll be.</p><p id="perr" role="alert" class="perr">${p.err??''}</p>
<div class="row"><button class="go" data-g="send" ${p.busy?'disabled':''}>${p.busy?'Scheduling':'Schedule'}</button><button class="alt" data-g="noplan">Cancel</button></div></div>`}
const together=t=>t.mine?'':`<section class="tog"><h2>Run it together</h2><div id="grp" data-id="${t.id}">${rows(t.id)}</div><div id="plan">${form(t)}</div></section>`;
// Updates only the group parts, so nothing jumps while someone is typing.
function paint(){const e=$('#grp');if(e){const h=rows(e.dataset.id||null);if(e.dataset.h!=h){const a=e.contains(document.activeElement)?document.activeElement.dataset:null;e.innerHTML=h;e.dataset.h=h;if(a?.k)[...e.querySelectorAll('[data-k]')].find(x=>x.dataset.k==a.k)?.focus({preventScroll:true})}}for(const x of document.querySelectorAll('[data-next]')){const v=nextLine(x.dataset.next);if(x.textContent!=v)x.textContent=v}}
const repaintForm=()=>{const e=$('#plan');if(e)e.innerHTML=form(get(st.id))};
document.addEventListener('input',e=>{if(!st.plan)return;if(e.target.id=='pd')st.plan.d=e.target.value;if(e.target.id=='pt')st.plan.h=e.target.value});
async function group(b){const a=b.dataset.g,k=b.dataset.k,g=k?ungid(k):null;
 if(a=='again'){G.state='load';paint();return refresh()}
 if(a=='join')return put(g,true);
 if(a=='leave')return put(g,false);
 if(a=='invite'){const t=get(g.trail),text=`I'm running ${t.name} (${km(t.m)} km) on ${onDay(g.at)} at ${hour(g.at)}, ${CITY.name} time. Meet at ${meet(t)}. Join me:`,url=location.origin+location.pathname+'?trail='+t.id;try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);b.textContent='Copied'}}catch(e){if(e.name!='AbortError')b.textContent='Could not share'}return}
 if(a=='plan'){st.plan={d:isoDay(Date.now()+864e5),h:'07:00',pace:'any'};repaintForm();$('#pd').focus();return}
 if(a=='noplan'){st.plan=null;repaintForm();$('[data-g=plan]').focus();return}
 if(a=='pace'){st.plan.pace=k;repaintForm();$('#gp-'+k).focus();return}
 if(a=='send'){const p=st.plan,at=Date.parse(`${p.d}T${p.h}:00${CITY.off}`);p.err=!Number.isFinite(at)?'Choose a day and a start time.':at<Date.now()+3e5?'That time has passed. Choose a later one.':at>Date.now()+60*864e5?'Choose a day within the next two months.':!G.svc?'Still connecting. Try again in a moment.':'';if(p.err)return repaintForm();
  p.busy=true;repaintForm();const id=st.id,ok=await put({trail:id,at,pace:p.pace},true);p.busy=false;if(ok&&st.plan==p)st.plan=null;if(st.view=='detail'&&st.id==id){repaintForm();if(ok)$('#grp').scrollIntoView({block:'center'})}}}
