// ---------- TRAIL MATHS: every trail is a circle, so it can be turned to start anywhere and run either way ----------
const part=(path,cum,m,o={})=>({path,cum,m,stops:o.stops??[],sm:o.sm??[],ev:o.ev??[],nm:o.nm??[],bd:o.bd??[]});
function reversed(t){const L=t.m,n=t.nm.map((x,i)=>[L-(t.nm[i+1]?.[0]??L),x[1]]).reverse();
 return part(t.path.slice().reverse(),t.cum.map(x=>L-x).reverse(),L,{stops:t.stops.slice().reverse(),sm:t.sm.map(x=>L-x).reverse(),ev:t.ev.map(e=>[L-e[0],...e.slice(1)]).reverse(),nm:n,bd:(t.bd??[]).map(x=>L-x)})}
function rotated(t,s){const L=t.m;if(s<1||s>L-1)return part(t.path,t.cum,L,t);const p=pointAt(t,s),i=t.cum.findIndex(x=>x>s),w=x=>(x-s+L)%L,
 by=(a,f)=>a.map(x=>[w(f(x)),x]).sort((a,b)=>a[0]-b[0]),st=by(t.stops.map((k,i)=>[t.sm[i],k]),x=>x[0]);let at='';for(const x of t.nm)if(x[0]<=s)at=x[1];
 return part([p,...t.path.slice(i),...t.path.slice(1,i),p],[0,...t.cum.slice(i).map(x=>x-s),...t.cum.slice(1,i).map(x=>x+L-s),L],L,{stops:st.map(x=>x[1][1]),sm:st.map(x=>x[0]),ev:by(t.ev,x=>x[0]).map(([m,e])=>[m,...e.slice(1)]),nm:[[0,at],...by(t.nm.filter(x=>x[0]!=s),x=>x[0]).map(([m,x])=>[m,x[1]])],bd:(t.bd??[]).map(w)})}
function joined(...l){const o=part([],[],0);for(const t of l){const b=o.m;o.path.push(...t.path);o.cum.push(...t.cum.map(x=>x+b));t.stops.forEach((k,i)=>{if(!o.stops.includes(k)){o.stops.push(k);o.sm.push(t.sm[i]+b)}});o.ev.push(...t.ev.map(e=>[e[0]+b,...e.slice(1)]));o.nm.push(...t.nm.map(x=>[x[0]+b,x[1]]));o.bd.push(...(t.bd??[]).map(x=>x+b));o.m+=t.m}return o}

// ---------- LOOP MAKER: works on the phone, so your location is never sent anywhere ----------
let NET;const loadNet=()=>{const V=[],id=new Map(),adj=[],node=p=>{const k=p[0]+','+p[1];let i=id.get(k);if(i==null){i=V.length;id.set(k,i);V.push(p);adj.push([])}return i};const E=[];
 for(const s of GRAPH.edges.split('.')){const j=s.indexOf(':'),p=dec(s.slice(j+1)),a=node(p[0]),b=node(p.at(-1));let d=0;for(let i=1;i<p.length;i++)d+=dist(p[i-1],p[i]);const e={i:E.length,a,b,p,d,c:s[0],n:GRAPH.names[+s.slice(1,j)]};E.push(e);adj[a].push(e);adj[b].push(e)}
 const lit=new Uint8Array(V.length);for(const p of dec(GRAPH.lights)){const i=id.get(p[0]+','+p[1]);if(i!=null)lit[i]=1}
 const head=q=>{let d=0,i=1;while(i<q.length-1&&d<16)d+=dist(q[i-1],q[i++]);return bearing(q[0],q[i])};for(const e of E){e.ha=head(e.p);e.hb=head(e.p.slice().reverse())}
 for(const i of GRAPH.good??[])E[i].g=1;for(const i of GRAPH.nice??[])E[i].h=1;return{V,adj,E,lit}};
// Stretches that a local runner recorded as good (e.g. from Strava) are always preferred: see good.js.
const GOOD=.45,NICE=.6,EASE={f:.9,x:1.2,r:1,t:1.12,s:1.3,p:1.75},BIG={t:35,s:50,p:70};
// What it costs, in metres, to go through a corner: turning, traffic lights and crossing other streets all count.
function corner(v,a,b){if(a==b)return 260;const ho=(a.a==v?a.ha:a.hb)+180,hn=b.a==v?b.ha:b.hb,d=Math.abs(((hn-ho+540)%360+360)%360-180),n=NET.adj[v];if(n.length<3)return 0;let c=d<28?0:d<50?20:d<125?75:170;
 let big=0,side=0;for(const e of n){if(e==a||e==b)continue;if(BIG[e.c]&&e.n!=a.n&&e.n!=b.n)big=Math.max(big,BIG[e.c]);else if(e.c=='r')side=7}return c+(NET.lit[v]?50:big||side)}
// Calmest way from one point to all others (or to one). A state is a street and the direction you run it in: 2 x street, +1 if reversed.
function ways(from,to=-1,used=null,came=-1){const E=NET.E,n=E.length*2,C=new Float64Array(n).fill(1e9),D=new Float64Array(n),P=new Int32Array(n).fill(-1),B=new Int32Array(NET.V.length).fill(-1),h=[];
 const put=(c,s)=>{let i=h.length;h.push(0);while(i){const u=(i-1)>>1;if(h[u][0]<=c)break;h[i]=h[u];i=u}h[i]=[c,s]},go=(v,s,c0,d0)=>{const pe=s<0?null:E[s>>1];for(const e of NET.adj[v]){const x=c0+e.d*(e.g?GOOD:e.h?NICE:EASE[e.c])*(used?.has(e.i)?3.5:1)+(pe?corner(v,pe,e):0),q=2*e.i+(e.a==v?0:1);if(x<C[q]){C[q]=x;D[q]=d0+e.d;P[q]=s==came&&v==from?-1:s;put(x,q)}}};
 go(from,came,0,0);
 while(h.length){const top=h[0],l=h.pop();if(h.length){let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=l[0])break;h[i]=h[c];i=c}h[i]=l}
  const[c,s]=top;if(c>C[s])continue;const e=E[s>>1],v=s&1?e.a:e.b;if(B[v]<0)B[v]=s;if(v==to)break;go(v,s,c,D[s])}
 return{B,P,from,d:v=>v==from?0:B[v]<0?1e9:D[B[v]],c:v=>v==from?0:B[v]<0?1e9:C[B[v]]}}
function trace(w,to){let s=w.B[to];if(s<0)return null;const o=[];while(s>=0){o.push(NET.E[s>>1]);s=w.P[s]}return o.reverse()}
const snap=(p,max=300)=>{NET??=loadNet();let b=[max,-1];NET.V.forEach((v,i)=>{if(Math.abs(v[0]-p[0])<.004&&Math.abs(v[1]-p[1])<.004){const d=dist(p,v);if(d<b[0])b=[d,i]}});return b[1]};
// Turns a list of streets into a trail with street names, traffic lights and crossings.
function describe(from,es){const path=[NET.V[from]],cum=[0],ev=[],nm=[],fork=[],soft=new Set();let v=from,m=0,pe=null;const add=(k,n)=>{const l=ev.at(-1);if(l&&m-l[0]<32){if(k=='L'&&l[1]!='L')ev[ev.length-1]=[m,k,0,n];return}ev.push([m,k,0,n])};
 for(const e of es){const o=NET.adj[v].filter(x=>x!=e&&x!=pe),big=o.find(x=>'tsp'.includes(x.c)&&x.n!=e.n&&x.n!=pe?.n),cross=big??('fx'.includes(e.c)&&pe&&'fx'.includes(pe.c)?o.find(x=>x.c=='r'):null);
  if(pe&&NET.lit[v])add('L',(big??o.find(x=>x.n&&x.n!=e.n))?.n??'');else if(pe&&cross)add('U',cross.n);
  const nn=e.c=='x'?'#steps':e.n;if(nm.at(-1)?.[1]!=nn)nm.push([m,nn]);
  const q=e.a==v?e.p:e.p.slice().reverse();for(let i=1;i<q.length;i++){m+=dist(q[i-1],q[i]);path.push(q[i]);cum.push(m);if(e.c=='f')soft.add(cum.length-1)}v=e.a==v?e.b:e.a;pe=e;if(NET.adj[v].length>2)fork.push(m)}
 const t=part(path,cum,m,{ev,nm});for(let i=1;i<path.length-1;i++){const x=cum[i];if(x<22||x>m-22||fork.some(y=>Math.abs(y-x)<18))continue;const d=Math.abs(((bearing(pointAt(t,x),pointAt(t,x+22))-bearing(pointAt(t,x-22),pointAt(t,x))+540)%360)-180);
  // on park paths sharp bends are still announced, because small paths may be missing from the map
  if(d>40&&d<(soft.has(i)?80:150))t.bd.push(x)}return t}
function route(p,q,used){const a=snap(p),b=snap(q);if(a<0||b<0)return null;if(a==b)return null;const e=trace(ways(a,b,used),b);if(!e)return null;const t=describe(a,e);
 // include the few metres between you and the nearest corner
 const lead=(x,y)=>{const d=dist(x,y);return part([x,y],[0,d],d,{nm:[[0,'']]})};return joined(lead(p,NET.V[a]),t,lead(NET.V[b],q))}
// Sights within 40 m of a trail, in the order you reach them.
function sightsOn(t){const o=[];for(const[k,s]of Object.entries(S)){let b=[1e9,0];const p=[s[1],s[2]],c=Math.cos(p[0]*Math.PI/180);for(let i=1;i<t.path.length;i++){const a=t.path[i-1],z=t.path[i],x=(z[1]-a[1])*c,y=z[0]-a[0],q=x*x+y*y,f=q?Math.max(0,Math.min(1,((p[1]-a[1])*c*x+(p[0]-a[0])*y)/q)):0,d=dist(p,[a[0]+y*f,a[1]+(z[1]-a[1])*f]);if(d<b[0]-1)b=[d,t.cum[i-1]+(t.cum[i]-t.cum[i-1])*f]}if(b[0]<40)o.push([b[1],k])}
 o.sort((a,b)=>a[0]-b[0]);t.stops=o.map(x=>x[1]);t.sm=o.map(x=>x[0]);return t}
// Makes up to four different routes of about `want` metres that start and end at p. Best first.
// A route can be a loop or go out and come back the same way: whichever stays longer on good ground.
// Good ground is what local runners recorded, then park and clifftop paths. City streets are only a way to get there.
const ground=es=>{let g=0,m=0;for(const e of es){m+=e.d;g+=e.d*(e.g?1.2:e.h?1:0)}return g/m};
function rate(t,want){const k=t.m/1000,c=cues(t);t.turns=c.filter(x=>x.k=='left'||x.k=='right'||x.k=='back').length;const L=t.ev.filter(e=>e[1]=='L').length,U=t.ev.length-L,n=t.stops.length,full=Math.max(2,k*.6);
 return Math.min(n,full)/full*4+Math.max(0,n-full)*.1+t.nice*9-t.turns/k*1.7-L/k*2.6-U/k*1.1-t.rep*3-Math.max(0,t.rep-.5)*20-t.off/600}
function makeLoops(p,want,seed=1){const s=snap(p);if(s<0)return[];let z=seed*7919+13;const rnd=()=>(z=(z*16807)%2147483647)/2147483647;
 const home=ways(s),pts=[{v:s}],reach=want*.5;for(const[k,x]of Object.entries(S)){const v=snap([x[1],x[2]],60);if(v>=0&&v!=s&&home.d(v)<reach)pts.push({v,k})}
 const ns=pts.length,ring=[];NET.V.forEach((_,i)=>{const d=home.d(i);if(d>want*.12&&d<want*.45&&home.c(i)<d*1.35)ring.push(i)});for(let i=0;i<22&&ring.length;i++)pts.push({v:ring[Math.floor(rnd()*ring.length)]});
 const W=pts.map((x,i)=>i?ways(x.v):home),M=(a,b)=>a==b?0:W[a].d(pts[b].v),H=(a,b)=>a==b?0:W[a].c(pts[b].v),best=new Map();
 // try many short lists of places to pass, and keep those whose streets flow best for the distance
 for(let n=0;n<2600;n++){const q=2+Math.floor(rnd()*3),tour=[0];for(let g=0;tour.length<=q&&g<20;g++){const c=1+Math.floor(rnd()*(pts.length-1));if(tour.includes(c))continue;let b=[1e9,0];for(let i=0;i<tour.length;i++){const a=tour[i],e=tour[(i+1)%tour.length],x=M(a,c)+M(c,e)-M(a,e);if(x<b[0])b=[x,i]}tour.splice(b[1]+1,0,c)}
  let len=0,hard=0;for(let i=0;i<tour.length;i++){const a=tour[i],b=tour[(i+1)%tour.length];len+=M(a,b);hard+=H(a,b)}if(len<want*.8||len>want*1.06)continue;
  const key=tour.slice().sort().join(),sc=-hard/len*6-Math.abs(len-want*.96)/500+tour.filter(i=>i&&i<ns).length*.2;if(!(best.get(key)?.sc>=sc))best.set(key,{sc,tour})}
 const out=[],add=es=>{const t=sightsOn(describe(s,es));t.off=Math.abs(t.m-want);if(t.off>1000)return;let rep=0;const c=new Set();for(const x of es){if(c.has(x.i))rep+=x.d;c.add(x.i)}
  t.rep=rep/t.m;t.back=t.rep>.35;t.nice=ground(es);t.ids=c;t.score=rate(t,want);out.push(t)};
 // out and back: run to a place about half the distance away and return on the same streets
 const ends=[];NET.V.forEach((_,v)=>{const d=home.d(v);if(Math.abs(d-want/2)>250)return;const es=trace(home,v);if(es?.length)ends.push([home.c(v)/d-ground(es)*.8,v,es])});ends.sort((a,b)=>a[0]-b[0]);
 const far=[];for(const[,v,es]of ends){if(far.some(u=>dist(NET.V[u],NET.V[v])<350))continue;far.push(v);add([...es,...es.slice().reverse()]);if(far.length==8)break}
 for(const again of[1,0])for(const{tour}of[...best.values()].sort((a,b)=>b.sc-a.sc).slice(0,again?16:40)){const used=new Set(),es=[];let ok=true,came=-1;
  for(let i=0;i<tour.length&&ok;i++){const a=pts[tour[i]].v,b=pts[tour[(i+1)%tour.length]].v,w=ways(a,b,again?null:used,came),e=trace(w,b);if(!e?.length){ok=false;break}came=w.B[b];for(const x of e){used.add(x.i);es.push(x)}}
  if(!ok)continue;
  // cut out-and-back spikes and small detours round the block that do not lead to a sight
  const keep=new Set(tour.filter(i=>i&&i<ns).map(i=>pts[i].v));for(let cut=true;cut;){cut=false;const at=[s];let v=s;for(const e of es){v=e.a==v?e.b:e.a;at.push(v)}
   for(let i=0;i<at.length-1&&!cut;i++){let d=0,held=false;for(let j=i+1;j<at.length;j++){d+=es[j-1].d;if(d>900)break;if(at[j]==at[i]){if(!held&&j-i<es.length){es.splice(i,j-i);cut=true}break}if(keep.has(at[j]))held=true}}}
  if(es.length>2)add(es)}
 const near=out.filter(t=>t.off<=500),pool=near.length?near:out;pool.sort((a,b)=>b.score-a.score);const pick=[];
 for(const t of pool){if(pick.length&&t.score<pick[0].score-6)break;if(pick.length==3&&pick.every(o=>o.back==t.back)&&pool.some(x=>x.back!=t.back&&x.score>pick[0].score-5))continue;
  if(pick.every(o=>{let c=0,m=0;for(const i of t.ids){m+=NET.E[i].d;if(o.ids.has(i))c+=NET.E[i].d}return c/m<.7}))pick.push(t);if(pick.length==4)break}return pick}
