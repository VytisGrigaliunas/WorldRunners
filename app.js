// ---------- HELPERS ----------
const $=s=>document.querySelector(s),css=v=>{const d=document.createElement('i');d.style.color=`var(${v})`;document.body.append(d);const c=getComputedStyle(d).color;d.remove();return c};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const dec=s=>{const v=[];let n=0,h=0;for(const c of s){const d=A.indexOf(c);n|=(d&31)<<h;h+=5;if(d<32){v.push(n&1?-(n+1)/2:n/2);n=h=0}}let a=-1213000,b=-7703000;const o=[];for(let i=0;i<v.length;i+=2)o.push([(a+=v[i])/1e5,(b+=v[i+1])/1e5]);return o};
const km=m=>(m/1000).toFixed(1),near=m=>m<1000?Math.max(0,Math.round(m/10)*10)+' m':km(m)+' km';
const clock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const paceStr=p=>p&&p<1800?clock(p):'–';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('trote-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('trote-'+k,JSON.stringify(v));return true}catch{return false}}};
const hosted=/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname);
const thin=(p,min)=>{const o=[p[0]];for(const x of p)if(dist(o.at(-1),x)>=min)o.push(x);if(o.length<2)o.push(p.at(-1));return o};

function setup(t){t.cum=[0];for(let i=1;i<t.path.length;i++)t.cum.push(t.cum[i-1]+dist(t.path[i-1],t.path[i]));if(t.m){const f=t.m/t.cum.at(-1);t.cum=t.cum.map(x=>x*f)}else t.m=t.cum.at(-1)}
for(const t of T){const r=DATA.routes[t.id];t.m=r.m;t.ev=r.ev;t.nm=r.nm;t.path=[];const at=[0];for(const l of r.legs){t.path.push(...dec(l).slice(t.path.length?1:0));at.push(t.path.length-1)}setup(t);
 const l=t.stops.map((k,i)=>[t.cum[at[i]],k]),x=sightsOn(part(t.path,t.cum,t.m));x.stops.forEach((k,i)=>{if(!t.stops.includes(k))l.push([x.sm[i],k])});l.sort((a,b)=>a[0]-b[0]);t.stops=l.map(x=>x[1]);t.sm=l.map(x=>x[0]);count(t)}
function count(t){t.lights=t.ev.filter(e=>e[1]=='L').length;t.cross=t.ev.length-t.lights;t.steps=t.nm.some(n=>n[1]=='#steps');t.turns=cues(t).filter(c=>c.k=='left'||c.k=='right'||c.k=='back').length}
// Trails the runner made or saved. One that does not end where it began comes back the same way.
function custom(c){let path=c.path;if(dist(path[0],path.at(-1))>60)path=path.concat(path.slice(0,-1).reverse());const t={id:c.id,name:c.name,path,mine:true,area:'Your trail',text:'A trail you added.',tip:c.ev?'':'Traffic lights and street names are not known for this trail yet, so watch the road.',lights:null,ev:c.ev??[],nm:c.nm??[],bd:c.bd??[]};setup(t);if(c.ev)count(t);return sightsOn(t)}
const all=()=>[...T,...st.mine.map(c=>c.t??=custom(c))];
const get=id=>id=='made'?st.made:all().find(t=>t.id==id);
const saveMine=()=>store.set('mine',st.mine.map(({id,name,path,ev,nm,bd})=>({id,name,path,ev,nm,bd})));

const st={view:'list',tab:'make',id:null,open:-1,max:'any',saved:store.get('saved',[]),done:store.get('done',[]),runs:store.get('runs',[]),mine:store.get('mine',[]),pace:store.get('pace',360),voice:store.get('voice','all'),wait:store.get('wait',true),here:null,note:'',run:null,sum:null,naming:false,plan:null,made:null,loops:[],want:store.get('want',8),from:'',pmsg:'',busy:false};
const mins=m=>Math.round(m/1000*st.pace/60);

// ---------- VOICE ----------
const synth=window.speechSynthesis;
const voice={q:[],busy:false,
 say(txt,first,force){const c=$('#cap');if(c)c.textContent=txt;if(st.voice=='off'&&!force||!synth)return;const p=txt.split(/(?<=[.!?])\s+/);first?this.q.unshift(...p):this.q.push(...p);this.next()},
 next(){if(this.busy)return;if(!this.q.length){const b=$('[data-recap]');if(b)b.textContent='Listen to the recap';return}this.busy=true;const n=this.n;const x=this.q.shift(),u=new SpeechSynthesisUtterance(x);u.lang='en-US';let end=false;const f=()=>{if(end)return;end=true;clearTimeout(w);if(n!=this.n)return;this.busy=false;this.next()};const w=setTimeout(f,2500+x.length*110);u.onend=u.onerror=f;this.u=u;try{synth.speak(u)}catch{f()}},
 stop(){this.q=[];this.n=(this.n||0)+1;this.busy=false;try{synth?.cancel()}catch{}}};

// ---------- MAP ----------
const map=L.map('map',{zoomControl:false,minZoom:11,maxZoom:19,zoomSnap:.25});
L.control.zoom({position:'topright'}).addTo(map);
map.attributionControl.setPrefix('').addAttribution('Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>');
map.setView([-12.133,-77.033],14);map.createPane('basemap').style.zIndex=150;
const cv=L.canvas({padding:.4,pane:'basemap'}),own=L.layerGroup().addTo(map),labels=L.layerGroup().addTo(map),routes=L.layerGroup().addTo(map),pins=L.layerGroup().addTo(map),track=L.layerGroup().addTo(map);let me=null;
const lab=(p,t,c='')=>L.marker(p,{interactive:false,keyboard:false,icon:L.divIcon({className:'lab '+c,html:t,iconSize:[150,20]})}).addTo(labels);
function base(){own.clearLayers();labels.clearLayers();const g=k=>DATA.base[k].split('.').map(dec),o={renderer:cv,pane:'basemap',interactive:false};
 const c=g('coast'),used=new Set(),lines=[];for(let i=0;i<c.length;i++){if(used.has(i))continue;let l=c[i].slice();used.add(i);let hit=1;while(hit){hit=0;c.forEach((x,j)=>{if(used.has(j))return;if(dist(l.at(-1),x[0])<3){l=l.concat(x.slice(1));used.add(j);hit=1}else if(dist(l[0],x.at(-1))<3){l=x.concat(l.slice(1));used.add(j);hit=1}})}lines.push(l)}
 let s=lines.sort((a,b)=>b.length-a.length)[0];if(s[0][0]<s.at(-1)[0])s=s.slice().reverse();
 L.polygon([[-11.9,-77.16],[-12.05,-77.155],[-12.075,-77.115],[-12.095,-77.075],...s,[-12.175,-77.03],[-12.3,-76.9],[-12.3,-76.7],[-11.9,-76.7]],{...o,stroke:false,fillColor:css('--land'),fillOpacity:1}).addTo(own);
 for(const p of g('park'))L.polygon(p,{...o,stroke:false,fillColor:css('--park'),fillOpacity:1}).addTo(own);
 L.polyline(g('minor'),{...o,color:css('--road'),weight:2.5}).addTo(own);L.polyline(g('major'),{...o,color:css('--road2'),weight:5}).addTo(own);
 lab([-12.137,-77.043],'Pacific Ocean','sea');lab([-12.1187,-77.0275],'Miraflores');lab([-12.1455,-77.0195],'Barranco')}
base();
// Detailed street map. It loads when the app runs on its own web address.
if(hosted){const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19});tiles.once('tileload',()=>map.removeLayer(labels));tiles.addTo(map)}
let doneLine=null,trackLine=null,backLine=null;
function draw(){routes.clearLayers();pins.clearLayers();const s=st.view=='sum'?st.sum:null,t=st.view=='run'?st.run?.t:get(s?s.id:st.id);
 if(st.view!='run')track.clearLayers();
 if(s&&s.path.length>1){L.polyline(s.path,{color:css('--bg'),weight:9}).addTo(track);L.polyline(s.path,{color:'#0a6cff',weight:5}).addTo(track);return}
 if(!t){if(st.view=='list'&&st.tab=='make')for(const k in S)L.marker([S[k][1],S[k][2]],{keyboard:false,icon:L.divIcon({className:'dotm',iconSize:[14,14]})}).bindTooltip(S[k][0]).addTo(pins);if(st.view=='list'&&st.tab=='trails')for(const x of shown()){L.polyline(x.path,{color:css('--go'),weight:4,opacity:.85}).addTo(routes);L.polyline(x.path,{weight:26,opacity:0}).addTo(routes).on('click',()=>open(x.id)).bindTooltip(esc(x.name))}return}
 L.polyline(t.path,{color:css('--bg'),weight:10}).addTo(routes);L.polyline(t.path,{color:css('--go'),weight:6}).addTo(routes);
 doneLine=L.polyline([],{color:css('--soft'),weight:6}).addTo(routes);
 for(const e of t.ev)if(e[1]=='L')L.marker(pointAt(t,e[0]),{interactive:false,keyboard:false,icon:L.divIcon({className:'light',html:'<i></i>',iconSize:[12,12]})}).addTo(pins);
 t.stops.forEach((k,i)=>{const s=S[k];L.marker([s[1],s[2]],{title:s[0],alt:s[0],icon:L.divIcon({className:'pin'+(st.open==i?' on':''),html:i+1,iconSize:[30,30]})}).on('click',()=>{if(st.run)return;st.open=i;render();$('#s'+i)?.scrollIntoView({block:'nearest'})}).addTo(pins)});
 if(t.gen||st.view=='run'&&!st.run.demo)L.marker(t.path[0],{interactive:false,keyboard:false,icon:L.divIcon({className:'home',html:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z"/></svg>',iconSize:[30,30]})}).addTo(pins)}
const fit=()=>{const t=get(st.id),p=st.view=='sum'?st.sum.path:t?t.path:T.filter(x=>x.id!='centro').flatMap(x=>x.path);if(p.length>1)map.fitBounds(L.latLngBounds(p),{padding:[34,34]})};

// ---------- SCREENS ----------
const STAR=['beso','faro','puente','huaca','mayor','francisco','kennedy','larco','muralla','saenz','raim','reducto','plaza','mir2','domingo','inti'];
const best=t=>STAR.filter(k=>t.stops.includes(k)).slice(0,3).map(k=>S[k][0].replace(' and El Beso','')).join(', ');
const toStart=t=>st.here?locate(t,st.here,-1e9)[0]:0;
const shown=()=>all().filter(t=>({any:1,saved:st.saved.includes(t.id),s:t.m<5000,m:t.m>=5000&&t.m<=8000,l:t.m>8000,mine:t.mine})[st.max]).sort((a,b)=>st.here?toStart(a)-toStart(b):a.m-b.m);
const chip=(k,v,l,on)=>`<button class="chip" id="${k}-${v}" data-${k}="${v}" aria-pressed="${on}">${l}</button>`;
const bib=t=>`<span class="num"><span class="big">${km(t.m)}</span><small>km</small></span>`;
const lightTxt=t=>t.lights==null?'':t.lights?`${t.lights} traffic light${t.lights>1?'s':''}`:'no traffic lights';
const active=()=>{const a=store.get('active',null);return a&&a.k.dist>50&&Date.now()-a.k.lastT<864e5?a:null};
const settings=()=>`<details id="sets"><summary>Run settings</summary>
<div class="set"><div>Your usual pace<p>Used for the time estimates</p></div><div class="row"><button class="chip" id="p-less" data-pace="-15" aria-label="Faster pace">−</button><b>${clock(st.pace)} /km</b><button class="chip" id="p-more" data-pace="15" aria-label="Slower pace">+</button></div></div>
<div class="set"><div>Voice</div><div class="row">${chip('voice','all','Sights and directions',st.voice=='all')}${chip('voice','dir','Directions only',st.voice=='dir')}${chip('voice','off','Off',st.voice=='off')}</div></div>
<div class="set"><div>Save stories while I run hard<p>They play when you slow down or stop at a light</p></div>${chip('wait','x',st.wait?'On':'Off',st.wait)}</div></details>`;
function list(){const a=active();return `<header><h1>See Lima on the run</h1></header>${a?`<div class="msg" style="display:block"><b>Unfinished run, ${km(a.k.dist)} km</b><div class="row" style="margin-top:8px"><button class="alt" data-cont>Continue it</button><button class="alt" data-savecut>Save it</button></div></div>`:''}
<div class="tabs" role="tablist"><button role="tab" id="tab-m" data-tab="make" aria-selected="${st.tab=='make'}">New run</button><button role="tab" id="tab-t" data-tab="trails" aria-selected="${st.tab=='trails'}">Trails</button><button role="tab" id="tab-g" data-tab="group" aria-selected="${st.tab=='group'}">Group</button><button role="tab" id="tab-r" data-tab="runs" aria-selected="${st.tab=='runs'}">My runs</button></div>`+(st.tab=='make'?planner():st.tab=='trails'?trails():st.tab=='group'?`<div id="grp">${rows()}</div>`:runs())}
function trails(){const l=shown();return `<div class="ctl"><div class="row"><button class="alt" data-near>${st.here?'Update nearest':'Trails near me'}</button></div>${st.note?`<p>${st.note}</p>`:''}
<div class="row slide" role="group" aria-label="Filter trails">${[['any','All'],['s','Under 5 km'],['m','5 to 8 km'],['l','Over 8 km'],['saved','Saved'],['mine','Mine']].map(x=>chip('max',...x,st.max==x[0])).join('')}</div></div>
${l.map(t=>`<button class="bib" id="t-${t.id}" data-open="${t.id}">${bib(t)}<span><h2>${esc(t.name)}</h2><p>${best(t)||t.text}</p><p class="st">${mins(t.m)} min, ${[lightTxt(t),`${t.stops.length} sights`].filter(Boolean).join(', ')}</p>${st.here?`<p>${near(toStart(t))} from you</p>`:''}${t.mine?'':`<p class="gnext" data-next="${t.id}">${nextLine(t.id)}</p>`}</span></button>`).join('')||`<p class="none">${st.max=='saved'?'No saved trails yet. Open a trail and press Save.':st.max=='mine'?'None yet. Make a loop in New run and save it, or add a GPX file below.':'No trails match. Try another filter.'}</p>`}
<details id="gpx"><summary>Add a trail from a GPX file</summary><p style="padding-bottom:8px">Export a route from Strava, Garmin or another app, then choose the file here.</p><input type="file" id="file" accept=".gpx,application/gpx+xml,text/xml" aria-label="GPX file"><p id="gmsg" role="status"></p></details>
<p class="fine">Routes and traffic lights come from OpenStreetMap and have not been checked on the ground. Always look before you cross.</p>`}
function runs(){const seen=new Set(st.runs.flatMap(r=>r.stops??[])),tr=st.done.filter(i=>T.some(t=>t.id==i)).length;return st.runs.length?`<div class="facts"><div><b>${seen.size} of ${Object.keys(S).length}</b><span>sights seen</span></div><div><b>${tr} of ${T.length}</b><span>trails completed</span></div><div><b>${km(st.runs.reduce((a,r)=>a+r.dist,0))} km</b><span>in total</span></div></div>${st.runs.map((r,i)=>`<button class="runrow" data-run="${i}"><span><b style="color:var(--ink)">${esc(r.name)}</b><br>${new Date(r.start).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}, ${clock(r.mov)}, ${(r.stops??[]).length} sights</span><b class="big">${km(r.dist)} km</b></button>`).join('')}`:'<p class="none" style="border:0">The trails you run and the sights you pass will be collected here. Pick a trail to start.</p>'}
function detail(t){const sv=st.saved.includes(t.id),d=st.here&&!t.gen?locate(t,st.here,-1e9):null,p=d?d[2]:t.path[0];return `<button class="back" data-back>${t.gen?'Change the distance':'Back to all trails'}</button>
<div class="hero">${bib(t)}<div><h1>${esc(t.name)}</h1><p>${t.area}${st.done.includes(t.id)?', completed':''}</p></div></div><p>${t.text}</p>
${t.gen&&st.loops.length>1?`<div class="row" style="margin-top:12px"><button class="alt" data-other>Show another route</button><span style="color:var(--soft)">Route ${st.li+1} of ${st.loops.length}</span></div>`:''}
<div class="row" style="margin-top:14px"><button class="go" data-start>Start run</button><button class="alt" data-preview>Watch a demo run</button></div>
<p class="cap" style="margin:10px 0 0">${t.gen?'You finish where you start.':`Start anywhere, in either direction. You finish where you started.${d&&d[0]>30?` The trail is ${near(d[0])} from you.`:''}`}</p>
<div class="facts four"><div><b>${mins(t.m)}</b><span>minutes</span></div><div><b>${t.stops.length}</b><span>sights</span></div><div><b>${t.turns??'?'}</b><span>turns</span></div><div><b>${t.lights??'?'}</b><span>traffic lights</span></div></div>
${t.stops.length?`<h2 style="font-size:24px">What you will see</h2><ol class="stops">${t.stops.map((k,i)=>{const s=S[k];return `<li id="s${i}"><button class="stop" data-stop="${i}" aria-expanded="${st.open==i}"><span class="dot">${i+1}</span><b>${s[0]}</b><i>${t.sm[i]>50?km(t.sm[i])+' km':''}</i></button>${st.open==i?`<div class="about"><p>${s[3]}</p><button class="back" data-hear="${k}">Listen</button> &nbsp; <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s[0]+', Lima, Peru')}">Photos and hours</a></div>`:''}</li>`}).join('')}</ol>`:'<p>This route passes no sights on our list.</p>'}
${together(t)}<h2 style="font-size:24px;margin:22px 0 6px">Before you go</h2><p>${[t.lights==null?'':t.cross?`${t.cross} main road crossing${t.cross>1?'s':''} without traffic lights${t.steps?', and some steps':''}.`:t.steps?'There are some steps.':'',t.tip].filter(Boolean).join(' ')}</p>
<div class="tip"><b>Using Strava?</b> Start recording there first, then come back here and press Start run. Strava records your workout while WorldRunners guides you.${hosted?'<br><a class="alt" style="margin-top:10px;background:var(--bg)" href="strava://record">Open Strava</a>':''}</div>
<div class="row">${t.gen?`<button class="alt" data-keep ${t.kept?'disabled':''}>${t.kept?'Saved in Mine':'Save this trail'}</button>`:`<button class="alt" data-save aria-pressed="${sv}">${sv?'Saved':'Save'}</button>`}<a class="alt" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p[0]},${p[1]}">Get to the trail</a>${t.mine&&!t.gen?'<button class="alt" data-del>Delete trail</button>':''}</div>`}
// ---------- EXPLORE FREELY: pick a distance, get a loop ----------
const starts=()=>Object.keys(S).filter(k=>S[k][1]<-12.09);
function planner(){const f=st.from||(hosted?'here':'kennedy');return `<p style="margin:14px 0 16px">How far do you want to run? You get a loop past the sights that ends where you started.</p>
<div class="dist"><button class="alt" id="w-less" data-want="-0.5" aria-label="Shorter">−</button><output class="big" id="wout" for="want">${st.want} km</output><button class="alt" id="w-more" data-want="0.5" aria-label="Longer">+</button></div><input type="range" id="want" aria-label="Distance in kilometres" min="3" max="15" step="0.5" value="${st.want}"><p class="cap" id="wmin" style="text-align:center">About ${mins(st.want*1000)} min at ${clock(st.pace)} /km</p>
<label for="from" style="font-weight:600">Start and finish</label><select id="from"><option value="here" ${f=='here'?'selected':''}>Where I am now</option>${starts().map(k=>`<option value="${k}" ${f==k?'selected':''}>${S[k][0]}</option>`).join('')}</select>
<button class="go" style="width:100%" data-make ${st.busy?'disabled':''}>${st.busy?'Making your loop':'Make my loop'}</button><p role="status" class="perr" style="margin-top:10px">${st.pmsg}</p>
<div class="row" style="margin:12px 0 16px"><button class="alt" style="flex:1" data-tab="trails">Ready-made trails</button><button class="alt" style="flex:1" data-free>Run without a route</button></div>
${settings()}<p class="fine">Loops work in Miraflores, San Isidro and Barranco. They come within 500 m of your distance when possible, and never more than 1 km off. Routes and traffic lights come from OpenStreetMap and have not been checked on the ground. Always look before you cross.</p>`}
function showLoop(i){st.li=i;const t=st.loops[i],f=st.pfrom;if(!t.gen){const rare=k=>st.loops.filter(x=>x.stops.includes(k)).length,nm=STAR.filter(k=>t.stops.includes(k)).sort((a,b)=>rare(a)-rare(b)).slice(0,2).map(k=>S[k][0].replace(' and El Beso',''));Object.assign(t,{id:'made',gen:true,mine:true,name:nm.length?`${nm.join(' and ')} loop`:'City loop',area:f=='here'?'From where you are':'From '+S[f][0],text:`You asked for ${st.want} km. ${best(t)?'This loop passes '+best(t)+(t.stops.length>3?' and more':'')+'.':'This loop follows quiet streets.'}`,tip:'This route was put together from the map, with as few turns and crossings as possible. Nobody has checked it on the ground. Prefer daylight, and skip any street that does not feel right.'});count(t)}st.made=t;open('made')}
const making=()=>st.view=='list'&&st.tab=='make';
function make(){const f=$('#from').value;st.from=f;st.pfrom=f;st.pmsg='';const run=p=>{st.busy=true;if(making())render();setTimeout(()=>{let l=[];try{l=makeLoops(p,st.want*1000,Date.now()%1e5)}finally{st.busy=false}if(!making())return;if(l.length){st.loops=l;return showLoop(0)}st.pmsg=snap(p)<0?'You are outside the area this covers. Choose a sight to start from, or run without a route.':'No good loop of that length from here. Try another distance.';render()},40)};
 if(f!='here')return run([S[f][1],S[f][2]]);const no=()=>{st.busy=false;st.pmsg=hosted?'Your location is off. Allow it in your browser settings, or choose a sight to start from.':'Your location does not work inside Claude. Choose a sight to start from.';if(making())render()};if(!navigator.geolocation)return no();st.busy=true;render();navigator.geolocation.getCurrentPosition(g=>{st.here=[g.coords.latitude,g.coords.longitude];me2(st.here,null);run(st.here)},no,{enableHighAccuracy:true,timeout:15000})}
document.addEventListener('input',e=>{if(e.target.id=='want'){st.want=+e.target.value;store.set('want',st.want);$('#wout').textContent=st.want+' km';$('#wmin').textContent=`About ${mins(st.want*1000)} min at ${clock(st.pace)} /km`}if(e.target.id=='from')st.from=e.target.value});
function live(){const r=st.run,held=r.k.hold;return `${r.demo?'<p class="cap" style="margin:0">Demo with a made-up runner, sped up</p>':''}<p id="nxl" style="color:var(--soft)">${r.t?'Next sight':'Nearest sight'}</p><h1 class="next" id="nx"></h1><p class="big" id="nd" style="font-size:26px;color:var(--go);min-height:28px"></p><p class="cap" id="cap" style="margin-top:10px;color:var(--ink);font-size:16px"></p>
<div class="nums sm"><div><b id="nD"></b><span>km</span></div><div><b id="nT"></b><span id="nTl">time</span></div><div><b id="nP"></b><span>pace /km</span></div></div>
<p class="msg" id="msg" role="status" hidden></p>
<div class="row">${held?'<button class="go" data-resume>Resume</button><button class="alt" data-finish>Finish</button>':`<button class="go" data-pause>Pause</button>${r.demo?'<button class="alt" data-finish>End demo</button>':'<button class="alt" data-pocket>Pocket mode</button>'}`}</div>
<div class="row" style="margin-top:8px">${chip('quiet','x',r.quiet?'Stories on hold':'Hold stories',!!r.quiet)}${chip('voice',st.voice=='off'?'all':'off',st.voice=='off'?'Voice is off':'Voice off',st.voice=='off')}${r.demo||!r.p||r.homed||r.fin?'':'<button class="chip" data-home>Take me back</button>'}</div>
${r.demo?'':'<p class="cap" style="margin-top:12px">Keep this app open. If you lock the phone or switch apps, the guide stops. Strava can keep recording behind it. Pocket mode turns the screen black.</p>'}`}
function recapText(s){const k=s.stops??[];return `You ran ${km(s.dist)} kilometres in ${Math.round(s.mov/60)} minutes, and passed ${k.length} sight${k.length==1?'':'s'}. `+k.filter(x=>MORE[x]||!s.heard?.includes(x)).map(x=>`${S[x][0]}. ${s.heard?.includes(x)?'':S[x][3]+' '}${MORE[x]??''}`).join(' ')}
function summary(s){const k=s.stops??[];return `<button class="back" data-back>${s.demo?'Back to the trail':'Back to my runs'}</button><h1 style="font-size:32px">${esc(s.name)}</h1><p style="color:var(--soft)">${s.demo?'Demo result, not saved':new Date(s.start).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</p>
<div class="facts"><div><b>${k.length}</b><span>sight${k.length==1?'':'s'} seen</span></div><div><b>${km(s.dist)} km</b><span>distance</span></div><div><b>${clock(s.mov)}</b><span>time running</span></div></div>
<div class="row">${k.length?'<button class="go" data-recap>Listen to the recap</button>':''}${s.demo?'':`${hosted?'<a class="alt" href="strava://">Open Strava</a>':''}`}</div>${s.demo?'':'<p class="cap" style="margin-top:10px">Recording in Strava too? Remember to stop and save it there.</p>'}
${k.length?`<h2 style="font-size:24px;margin:20px 0 6px">What you passed</h2>${k.map(x=>`<div class="sight" style="display:block"><b>${S[x][0]}</b><p style="color:var(--soft)">${S[x][3]}${MORE[x]?' '+MORE[x]:''}</p></div>`).join('')}`:'<p>No sights on this run. Pick a trail next time, or explore closer to the coast or the historic centre.</p>'}
${s.demo?'':`<div class="row" style="margin-top:18px"><button class="alt" data-astrail>Save this route as a trail</button><button class="alt" data-delrun>Delete</button></div>${st.naming?`<label for="tn" style="display:block;margin-top:14px">Trail name</label><input type="text" id="tn" maxlength="60" value="${esc(s.name=='Free run'?'My trail':s.name+' (mine)')}"><button class="go" data-okname>Save trail</button>`:''}`}`}
function render(){const keep=[...document.querySelectorAll('details[open]')].map(d=>d.id),t=get(st.id);$('#app').className=st.view=='run'?'run':'';$('#view').innerHTML=st.view=='list'?list():st.view=='run'?live():st.view=='sum'?summary(st.sum):detail(t);for(const i of keep)if($('#'+i))$('#'+i).open=true;
 $('#turn').hidden=st.view!='run'||!st.run?.t;draw();if(st.view=='run')show()}
function open(id){voice.stop();st.plan=null;G.err='';st.id=id;st.view='detail';st.open=-1;go()}
function go(){render();$('#side').scrollTop=0;map.invalidateSize();fit()}

// ---------- LIVE RUN ----------
let watch=null,beat=0,wake=null,follow=true;
const awake=async()=>{try{wake=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st.run&&!st.run.demo)awake()});
const ICON={left:'<path d="M32 40V22a6 6 0 0 0-6-6H10m8-9-9 9 9 9"/>',right:'<path d="M12 40V22a6 6 0 0 1 6-6h16m-8-9 9 9-9 9"/>',back:'<path d="M32 40V18a9 9 0 0 0-18 0v18m-8-8 8 8 8-8"/>',ahead:'<path d="M22 40V8m-10 10L22 8l10 10"/>',light:'<rect x="13" y="3" width="18" height="38" rx="6"/><circle cx="22" cy="12" r="3"/><circle cx="22" cy="22" r="3"/><circle cx="22" cy="32" r="3"/>',cross:'<path d="M6 10v24M14 10v24M22 10v24M30 10v24M38 10v24"/>',steps:'<path d="M5 38h9v-9h9v-9h9v-9h8"/>',flag:'<path d="M12 41V5h22l-6 8 6 8H12"/>'};
const banner=(ic,big,small)=>{const h=`<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[ic]}</svg><div><b>${big}</b><span>${small}</span></div>`;const e=$('#turn');if(e.dataset.h!=h){e.dataset.h=h;e.innerHTML=h}};
const say=s=>{const m=$('#msg');if(m){m.hidden=!s;if(m.textContent!=s)m.textContent=s}};
function begin(t,demo,old){stopAll();if(old){const x=store.get('activeT',null);if(x)t=x}const k=new Tracker(true);if(old){Object.assign(k,old.k,{a:null,f:null,hold:false,paused:false})}
 st.run={t,demo,k,cues:t?cues(t):[],m:old?.m??0,on:old?.on??false,said:old?.said??0,hit:old?.hit??-1,off:0,offSay:0,fin:old?.fin??false,p:null,seen:old?.seen??[],heard:old?.heard??[],held:[],teased:old?.hit??-1,quiet:false,base:t,placed:!!demo||!!old||!t,p0:old?.p0??null,peak:old?.m??0,alt:null,am:0,sw:0,tb:0,d0:0,homed:old?.homed??false,free:old?.free??false};if(demo)st.run.on=false;st.id=t?.id??null;st.view='run';follow=true;render();$('#side').scrollTop=0;map.invalidateSize();
 trackLine=L.polyline(k.pts.map(p=>[p[0],p[1]]),{color:'#0a6cff',weight:5}).addTo(track);backLine=L.polyline([],{color:css('--ink'),weight:3,dashArray:'2 8'}).addTo(track);
 if(t)map.setView(t.path[0],16);
 if(demo)return play(t);
 awake();voice.say(old?'Run continued.':t?'Run started.':'Run started.');banner('flag','Finding you','Waiting for a GPS signal');say('Waiting for your location. Allow it if your phone asks.');
 if(!navigator.geolocation)return noGps();
 watch=navigator.geolocation.watchPosition(g=>{const c=g.coords;fix([c.latitude,c.longitude],g.timestamp,c.accuracy||10,c.heading)},e=>{if(e.code==1||!st.run?.p&&e.code==2)noGps();else say('No GPS signal. Move into the open and it should return.')},{enableHighAccuracy:true,maximumAge:0,timeout:30000});
 beat=setInterval(()=>{if(!st.run)return;show();if(st.run.p&&!st.run.k.hold&&Date.now()-st.run.k.wall>12000)say('No GPS signal. Move into the open and it should return.')},1000)}
function noGps(){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;clearInterval(beat);wake?.release?.();voice.stop();const t=st.run.t;st.run=null;$('#turn').hidden=true;$('#view').innerHTML=`<h1 style="font-size:32px;margin-bottom:10px">Location is off</h1><p>${hosted?'Allow location for this page in your browser settings, then try again.':'Tracking a real run needs the app on its own web address. Inside Claude you can watch a demo run.'}</p><div class="row" style="margin-top:16px">${t?'<button class="go" data-preview>Watch a demo run</button>':''}<button class="alt" data-back>Go back</button></div>`}
function me2(p,h){const html=`<svg width="30" height="30" viewBox="-15 -15 30 30"><g transform="rotate(${h??0})"><circle r="11" fill="#0a6cff" stroke="#fff" stroke-width="3"/>${h==null?'':'<path d="M0-6 5 5 0 2-5 5z" fill="#fff"/>'}</g></svg>`;const icon=L.divIcon({className:'arrow',html,iconSize:[30,30]});if(!me)me=L.marker(p,{interactive:false,zIndexOffset:999,icon}).addTo(map);else{me.setLatLng(p);me.setIcon(icon)}}
// Called for every GPS reading.
function fix(p,time,acc,head){const r=st.run;if(!r)return;const k=r.k,first=!r.p,ev=k.add(p,time,acc),t=r.t;
 if(k.weak){say(`Weak GPS signal (about ${Math.round(acc)} m). Waiting for a better one.`);r.p??=null;if(first)me2(p,null);return}
 const prev=r.p;r.p=p;if(head==null||isNaN(head))head=prev&&dist(prev,p)>1.5?bearing(prev,p):r.head;r.head=head;me2(p,head);
 if(follow){if(first)map.setView(p,16.5);else map.panTo(p,{animate:!r.demo})}
 if(trackLine)trackLine.setLatLngs(k.pts.map(x=>[x[0],x[1]]));
 if(!k.hold)stories(r);
 if(!r.demo&&k.pts.length%4==0)persist();
 if(!k.hold){say('');if(!r.p0){r.p0=p;if(!r.demo)render2()}if(t&&!r.placed)anchor(r,p);if(t)guide(r,r.t,p,acc);else explore(r,p)}show()}
// ---------- STORIES: teaser before, story on arrival, held back while running hard, recap after ----------
function side(p,h,key){const a=((bearing(p,[S[key][1],S[key][2]])-h+540)%360)-180;return Math.abs(a)<35?'straight ahead':Math.abs(a)>145?'behind you':a<0?'on your left':'on your right'}
const place=(t,i)=>{const s=S[t.stops[i]],m=t.sm[i],q=pointAt(t,m);return dist(q,[s[1],s[2]])<14?'':', '+side(q,bearing(pointAt(t,Math.max(0,m-20)),pointAt(t,Math.min(t.m,m+5))),t.stops[i])};
// Hard effort: held by hand, or clearly faster than the average of this run.
const hard=r=>{const k=r.k,p=k.pace();return r.quiet||st.wait&&k.dist>500&&p>0&&p<k.mov/k.dist*1000*.9};
function arrive(r,key,where){if(r.seen.includes(key))return;r.seen.push(key);const n=S[key][0];if(st.voice!='all')return voice.say(`${n}${where}.`);if(hard(r)){r.held.push(key);voice.say(`${n}${where}. I will tell you about it when you ease off.`)}else{r.heard.push(key);voice.say(`${n}${where}. ${S[key][3]}`)}}
// Plays the newest held story once the runner slows down or stops. Older ones wait for the recap.
function stories(r){if(!r.held.length||hard(r)||voice.busy||voice.q.length||st.voice!='all')return;const key=r.held.pop();r.held=[];r.heard.push(key);voice.say(`${r.k.paused?'While you wait, here is':'Here is'} the story of ${S[key][0]}, which you just passed. ${S[key][3]}`)}
function explore(r,p){const b=Object.keys(S).filter(x=>!r.seen.includes(x)).map(x=>[dist(p,[S[x][1],S[x][2]]),x]).sort((a,b)=>a[0]-b[0])[0];if(b&&b[0]<65)arrive(r,b[1],r.head==null||b[0]<14?'':', '+side(p,r.head,b[1]))}
// ---------- STARTING ANYWHERE: the trail is turned so that it begins and ends where you are ----------
const keepT=r=>{if(!r.demo){const t=r.t;store.set('activeT',{id:t.id,name:t.name,m:t.m,path:t.path.map(p=>p.map(x=>+x.toFixed(6))),cum:t.cum.map(x=>+x.toFixed(1)),stops:t.stops,sm:t.sm,ev:t.ev,nm:t.nm,bd:t.bd??[]});persist()}};
function use(r,t,m){r.t=Object.assign(t,{id:r.base.id,name:r.base.name});r.m=r.peak=r.ex=m;r.sw=r.tb=r.off=0;r.on=true;r.cues=cues(t);r.said=r.cues.filter(q=>q.m<m-5).length;r.hit=t.sm.filter(x=>x<m-40).length-1;r.teased=r.hit;draw();keepT(r)}
function anchor(r,p){const t=r.base,[d,s]=locate(t,p,-1e9),ring=rotated(t,s);let c=d>30&&d<3000?route(p,pointAt(t,s)):null;const full=x=>c?joined(c,x,reversed(c)):x;r.placed=true;use(r,full(ring),0);r.alt=full(reversed(ring));r.am=0;r.d0=r.k.dist;
 if(!c&&d>65){r.on=false;r.alt=null;return}voice.say(c?`The trail is ${Math.round(c.m/50)*50||50} metres away. I will guide you there, and back here at the end.`:'You are on the trail. Go either way, and I will bring you back here.')}
// Nearest point on the trail around where you should be by now. Overlapping stretches are told apart by how far you have run.
function track1(t,p,lo,hi,exp,w){let b=[1e9,0,p,1e9];const k=Math.cos(p[0]*Math.PI/180);for(let i=1;i<t.path.length;i++){if(t.cum[i]<lo||t.cum[i-1]>hi)continue;const a=t.path[i-1],z=t.path[i],x=(z[1]-a[1])*k,y=z[0]-a[0],q=x*x+y*y,f=q?Math.max(0,Math.min(1,((p[1]-a[1])*k*x+(p[0]-a[0])*y)/q)):0,c=[a[0]+y*f,a[1]+(z[1]-a[1])*f],d=dist(p,c),m=t.cum[i-1]+(t.cum[i]-t.cum[i-1])*f,s=d+w*Math.abs(m-exp);if(s<b[3])b=[d,m,c,s]}return b}
function guide(r,t,p,acc){const lim=35+Math.min(30,acc);let d,m,c;
 if(!r.on){[d,m,c]=locate(t,p,-1e9);if(d>lim){backLine.setLatLngs([p,c]);banner('flag',near(d),'to the trail');return}if(r.demo){use(r,t,0);m=0}else{anchor(r,p);t=r.t;m=0;d=0}}
 else{const step=Math.max(0,r.k.dist-(r.ld??r.k.dist)),ex=(r.ex??r.m)+step;[d,m,c]=track1(t,p,r.m-70,r.m+250,ex,.12);r.ex=ex+.12*(m-ex);
  // going round the other way: follow the same trail reversed
  if(r.alt){const a=track1(r.alt,p,r.am-70,r.am+250,r.am+step,.12);if(a[0]<=30)r.am=a[1];if(d>22&&a[0]<d-12&&a[1]>r.m-20){if(++r.sw>2){use(r,r.alt,a[1]);r.alt=null;t=r.t;[d,m,c]=a;voice.say('You are going round the other way. No problem, I have turned the trail around.',true)}}else r.sw=0}
  if(d>45){[d,m,c]=track1(t,p,0,1e9,r.m,.012);r.ex=m}
  // turned back on the same path: the way you came is now the way home
  if(d<=lim&&m<r.peak-90&&!r.homed){const f=track1(t,p,r.peak,r.peak+2*(r.peak-m)+150,2*r.peak-m,.05);if(f[0]<Math.max(18,d+8)){m=r.ex=f[1];r.tb=0}else if(++r.tb>5){const x=reversed(t);use(r,x,x.m-m);r.alt=null;r.free=true;t=r.t;m=r.m;voice.say('Turned around. I will take you back the way you came.',true)}}else r.tb=0}
 r.ld=r.k.dist;
 if(d>lim){r.off++;backLine.setLatLngs([p,c]);
  if(r.off>2){const side=((bearing(p,c)-(r.head??0)+540)%360)-180,w=Math.abs(side)<45?'ahead':Math.abs(side)>135?'back':side<0?'left':'right';banner(w,near(d)+' off the trail',{ahead:'The trail is straight ahead',back:'The trail is behind you',left:'The trail is to your left',right:'The trail is to your right'}[w]);
   if(r.k.lastT-r.offSay>45000){r.offSay=r.k.lastT;voice.say('You have left the trail. '+{ahead:'It is straight ahead.',back:'It is behind you.',left:'It is to your left.',right:'It is to your right.'}[w],true)}}return}
 if(r.off>2)voice.say('Back on the trail.',true);r.off=0;backLine.setLatLngs([]);r.m=m;r.peak=Math.max(r.peak,m);
 // spoken directions, given early enough to react at your speed
 const lead=Math.max(35,Math.min(60,(r.k.pace()?1000/r.k.pace():3)*13));
 while(r.said<r.cues.length&&r.cues[r.said].m-r.m<lead){const a=r.cues[r.said++];if(a.m<r.m-12)continue;let txt=a.text;const b=r.cues[r.said];if(b&&b.m-a.m<28){r.said++;txt+=', then '+b.text[0].toLowerCase()+b.text.slice(1)}const w=Math.round((a.m-r.m)/10)*10;voice.say((w>=20?`In ${w} metres, ${txt[0].toLowerCase()+txt.slice(1)}`:txt)+'.',true)}
 // sights
 const nx=r.hit+1,togo=(t.sm[nx]??0)-r.m,seen=i=>r.seen.includes(t.stops[i]);
 if(nx<t.sm.length&&r.teased<nx&&!seen(nx)&&togo<=210&&togo>70){r.teased=nx;if(st.voice=='all'&&!hard(r))voice.say(`Coming up in ${Math.round(togo/50)*50} metres${place(t,nx)}: ${S[t.stops[nx]][0]}. ${HOOK[t.stops[nx]]??''}`)}
 while(r.hit+1<t.sm.length&&r.m>=t.sm[r.hit+1]-30){r.hit++;arrive(r,t.stops[r.hit],place(t,r.hit))}
 if(r.m>t.m-25&&!r.fin&&(r.homed||r.free||r.k.dist-r.d0>Math.min(.45*t.m,1500))){r.fin=true;render2();if(!r.demo&&t.id!='made'&&r.k.dist>.6*r.base.m&&!st.done.includes(t.id)){st.done.push(t.id);store.set('done',st.done)}voice.say(`${r.demo?'Trail complete':'You are back where you started'}. You passed ${r.seen.length} sight${r.seen.length==1?'':'s'}. Press finish for the recap${r.demo?'':'. If Strava is recording, remember to stop it there too'}.`)}
 const n=r.cues.find(q=>q.m>r.m-4);if(r.fin)banner('flag',r.demo?'Trail complete':'You are back','Press Pause, then Finish');else if(n)banner(n.m-r.m>160?'ahead':n.k,near(n.m-r.m),(n.m-r.m>160?'Keep going. Then: '+n.text[0].toLowerCase()+n.text.slice(1):n.text));else banner('flag',near(t.m-r.m),r.demo?'to the finish':'to where you started');
 doneLine?.setLatLngs([...t.path.filter((x,i)=>t.cum[i]<r.m),pointAt(t,r.m)])}
function show(){const r=st.run;if(!r||!$('#nD'))return;const k=r.k,p=k.pace(),tm=k.time(!r.demo),set=(i,v)=>{const e=$(i);if(e&&e.textContent!=v)e.textContent=v};
 set('#nD',(k.dist/1000).toFixed(2));set('#nP',paceStr(p));set('#nT',clock(tm));set('#nTl',k.hold?'paused':k.paused?'stopped':'time');
 if(r.t){const i=r.t.sm.findIndex((x,j)=>j>r.hit&&!r.seen.includes(r.t.stops[j])),n=r.t.stops[i];set('#nx',n?S[n][0]:r.fin?'Trail complete':r.demo?'The finish':'Back to your start');set('#nd',n?near(Math.max(0,r.t.sm[i]-r.m)):r.fin?'':near(Math.max(0,r.t.m-r.m)))}else{const b=r.p&&Object.keys(S).filter(x=>!r.seen.includes(x)).map(x=>[dist(r.p,[S[x][1],S[x][2]]),x]).sort((a,b)=>a[0]-b[0])[0];set('#nx',b?S[b[1]][0]:'Finding you');set('#nd',b?near(b[0])+(r.head==null?'':', '+side(r.p,r.head,b[1])):'')}
 set('#pk',(k.dist/1000).toFixed(2)+' km');set('#pk2',$('#nx').textContent+', '+$('#nd').textContent)}
const persist=()=>{const r=st.run,k=r.k;store.set('active',{id:r.t?.id??null,m:r.m,on:r.on,said:r.said,hit:r.hit,fin:r.fin,seen:r.seen,heard:r.heard,p0:r.p0,homed:r.homed,free:r.free,k:{pts:k.pts,dist:k.dist,mov:k.mov,start:k.start,splits:k.splits,lastT:k.lastT}})};
// A made-up runner, so the whole experience can be seen without going outside.
function play(t){let m=0,s=0,wait=0,x=0,y=0,ei=0;const t0=Date.now(),lights=t.ev.filter(e=>e[1]=='L');voice.say('Run started. Follow the pink line.');
 beat=setInterval(()=>{const r=st.run;if(!r?.demo)return;if(r.k.hold||voice.busy||voice.q.length)return;for(let i=0;i<3;i++){s++;if(wait>0)wait--;else{m=Math.min(t.m,m+(m>t.m*.3&&m<t.m*.5?3.9:2.8));if(lights[ei]&&m>=lights[ei][0]-4){ei++;if(ei%3==1)wait=25}}
  x=.9*x+(Math.random()-.5)*1.5;y=.9*y+(Math.random()-.5)*1.5;const q=pointAt(t,m);fix([q[0]+y/111195,q[1]+x/108700],t0+s*1000,5,null);if(r.fin&&m>=t.m){clearInterval(beat);return}if(voice.busy)break}},110)}
function stopAll(){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;clearInterval(beat);wake?.release?.();wake=null;voice.stop();if(me){me.remove();me=null}track.clearLayers();$('#center').hidden=true;$('#pocket').hidden=true}
function pack(k,name,seen=[],heard=[]){return{name,stops:[...seen],heard:[...heard],start:k.start??Date.now(),dist:k.dist,mov:k.mov,total:k.pts.length?(k.lastT-k.start)/1000:0,path:thin(k.pts.length?k.pts.map(p=>[p[0],p[1]]):[[0,0]],12)}}
function finish(){const r=st.run;stopAll();st.run=null;store.set('active',null);if(r.k.dist<20){st.view=st.id?'detail':'list';st.note='';return go()}
 const s=pack(r.k,r.t?r.t.name:'Free run',r.seen,r.heard);s.demo=r.demo;if(!r.demo)keep(s);st.sum=s;st.naming=false;st.view='sum';st.back=r.t?.id;go()}
function keep(s){st.runs.unshift(s);store.set('runs',st.runs)}

// ---------- ADDING TRAILS ----------
function addTrail(name,path,o){const c={id:'my'+Date.now(),name:name.slice(0,60)||'My trail',path:(o?path:thin(path,8)).map(p=>[+p[0].toFixed(5),+p[1].toFixed(5)]),...o};st.mine.push(c);saveMine();if(o)return;st.max='mine';open(c.id)}
document.addEventListener('change',async e=>{if(e.target.id!='file')return;const f=e.target.files[0];if(!f)return;const x=new DOMParser().parseFromString(await f.text(),'text/xml');let n=[...x.getElementsByTagName('trkpt')];if(!n.length)n=[...x.getElementsByTagName('rtept')];
 const p=n.map(q=>[+q.getAttribute('lat'),+q.getAttribute('lon')]).filter(q=>isFinite(q[0])&&isFinite(q[1])&&(q[0]||q[1]));if(p.length<2){$('#gmsg').textContent='No route found in that file. Choose a .gpx file that holds a route or activity.';return}addTrail(x.getElementsByTagName('name')[0]?.textContent.trim()||f.name.replace(/\.gpx$/i,''),p)});

// ---------- BUTTONS ----------
map.on('dragstart',()=>{if(st.run){follow=false;$('#center').hidden=false}});
$('#center').onclick=()=>{follow=true;$('#center').hidden=true;if(st.run?.p)map.setView(st.run.p,16.5)};
let hold=0;const lockEnd=()=>{clearTimeout(hold);$('#unlock').textContent='Hold to unlock'};
$('#unlock').addEventListener('pointerdown',()=>{$('#unlock').textContent='Keep holding';hold=setTimeout(()=>{$('#pocket').hidden=true;lockEnd();document.exitFullscreen?.().catch(()=>{})},900)});for(const x of['pointerup','pointercancel','pointerleave'])$('#unlock').addEventListener(x,lockEnd);
$('#unlock').addEventListener('contextmenu',e=>e.preventDefault());$('#unlock').addEventListener('keydown',e=>{if(e.key=='Enter')$('#pocket').hidden=true});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!$('#view').contains(b))return;const d=b.dataset,t=get(st.id),top=$('#side').scrollTop;if(d.g)return void group(b);
 if(d.open)return open(d.open);if(d.run){st.sum=st.runs[d.run];st.naming=false;st.view='sum';return go()}
 if('start'in d)return begin(t,false);if('preview'in d)return begin(t,true);if('free'in d)return begin(null,false);
 if('make'in d)return make();if('other'in d)return showLoop((st.li+1)%st.loops.length);if('keep'in d){addTrail(t.name,t.path,{bd:t.bd?.map(Math.round),ev:t.ev.map(e=>[Math.round(e[0]),...e.slice(1)]),nm:t.nm.map(n=>[Math.round(n[0]),n[1]])});t.kept=true;render();$('#side').scrollTop=top;return}
 if(d.want){st.want=Math.max(3,Math.min(15,st.want+ +d.want));store.set('want',st.want)}
 if('home'in d)return home();
 if('hear'in d){voice.stop();const v=st.voice;if(v=='off')st.voice='dir';voice.say(S[d.hear][3]);st.voice=v;return}
 if('cont'in d){const a=store.get('active');return begin(a.id?get(a.id)??store.get('activeT'):null,false,a)}
 if('savecut'in d){const a=store.get('active');keep(pack(a.k,a.id?store.get('activeT')?.name??'Run':'Free run',a.seen,a.heard));store.set('active',null);st.tab='runs';return render()}
 if('pause'in d){st.run.k.pause();voice.stop();if(!st.run.demo)persist();return render2()}
 if('resume'in d){st.run.k.resume();return render2()}
 if('finish'in d)return finish();
 if('pocket'in d){$('#pocket').hidden=false;show();document.documentElement.requestFullscreen?.().catch(()=>{});return}
 if('recap'in d){if(voice.busy||voice.q.length){voice.stop();b.textContent='Listen to the recap'}else{voice.say(recapText(st.sum),false,true);b.textContent='Stop the recap'}return}
 if(d.quiet){st.run.quiet=!st.run.quiet;if(st.run.quiet)voice.stop();return render2()}
 if('astrail'in d){st.naming=true;render();$('#tn').focus();return}
 if('okname'in d)return addTrail($('#tn').value.trim(),st.sum.path);
 if('delrun'in d){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Delete for good?';return}st.runs=st.runs.filter(r=>r!=st.sum);store.set('runs',st.runs);st.tab='runs';st.view='list';st.sum=null;return go()}
 if('del'in d){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Delete for good?';return}st.mine=st.mine.filter(c=>c.id!=t.id);saveMine();st.id=null;st.view='list';return go()}
 if('back'in d){voice.stop();if(st.view=='detail'&&t?.gen){st.view='list';st.tab='make';st.id=null;return go()}if(st.view=='detail'&&st.tab=='make')st.tab='trails';if(st.view=='sum'&&st.sum.demo)return open(st.back);if(st.view=='sum')st.tab='runs';st.view='list';st.id=null;st.sum=null;return go()}
 if('near'in d){st.note='Finding you.';render();const no=()=>{st.note=hosted?'Your location is off. Allow it in your browser settings and try again.':'This works once the app is on its own web address.';render()};if(!navigator.geolocation)return no();navigator.geolocation.getCurrentPosition(g=>{st.here=[g.coords.latitude,g.coords.longitude];st.note='Nearest trails first.';if(st.view!='list')return;render();me2(st.here,null)},no,{enableHighAccuracy:true,timeout:15000});return}
 if(d.tab){st.tab=d.tab;G.err='';st.pmsg='';render();$('#side').scrollTop=0;fit();return $('[role=tab][data-tab='+d.tab+']').focus({preventScroll:true})}if(d.max)st.max=d.max;if(d.pace){st.pace=Math.max(180,Math.min(720,st.pace+ +d.pace));store.set('pace',st.pace)}
 if(d.voice){st.voice=d.voice;store.set('voice',st.voice);if(st.voice=='off')voice.stop();if(st.view=='run')return render2()}if(d.wait){st.wait=!st.wait;store.set('wait',st.wait)}
 if('save'in d){st.saved=st.saved.includes(t.id)?st.saved.filter(x=>x!=t.id):[...st.saved,t.id];store.set('saved',st.saved)}
 if(d.stop!=null){voice.stop();st.open=st.open==d.stop?-1:+d.stop;if(st.open>=0){const s=S[t.stops[st.open]];map.setView([s[1],s[2]],16)}}
 const sel=b.id?'#'+b.id:d.stop!=null?`[data-stop="${d.stop}"]`:'save'in d?'[data-save]':null;render();$('#side').scrollTop=top;if(sel)$(sel)?.focus({preventScroll:true})});
// Shortest calm way back to where the run started.
function home(){const r=st.run;if(!r?.p||!r.p0)return;const h=dist(r.p,r.p0)<30?null:route(r.p,r.p0);if(!h){voice.say(`Your start is ${near(dist(r.p,r.p0)).replace(' m',' metres').replace(' km',' kilometres')} away, ${side2(r)}.`,true);return say(`Your start is ${near(dist(r.p,r.p0))} away, ${side2(r)}.`)}
 r.base??={id:null,name:'Free run'};r.homed=true;r.alt=null;r.placed=true;r.fin=false;use(r,sightsOn(h),0);$('#turn').hidden=false;voice.say(`Heading back. Your start is ${(h.m/1000).toFixed(1)} kilometres away.`,true);render2()}
const side2=r=>{const a=((bearing(r.p,r.p0)-(r.head??0)+540)%360)-180;return Math.abs(a)<45?'straight ahead':Math.abs(a)>135?'behind you':a<0?'to your left':'to your right'};
// Redraws the run buttons without touching the map lines.
function render2(){const c=$('#cap')?.textContent;$('#view').innerHTML=live();if(c)$('#cap').textContent=c;show()}
const theme=()=>{base();draw()};new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
const ro=new ResizeObserver(()=>map.invalidateSize());ro.observe($('#map'));
if(hosted&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({id:st.view=='detail'?st.id:null,max:st.max}));
const boot=d=>{if(d?.max)st.max=d.max;const q=new URLSearchParams(location.search).get('trail');if(d?.id&&get(d.id))open(d.id);else if(q&&get(q))open(q);else go()};
startGroups();
hot?.ready?hot.ready(boot):boot(hot?.data);
