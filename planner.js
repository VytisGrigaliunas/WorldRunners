// ---------- TRAIL MATHS: every trail is a circle, so it can be turned to start anywhere and run either way ----------
const part=(path,cum,m,o={})=>({path,cum,m,stops:o.stops??[],sm:o.sm??[],ev:o.ev??[],nm:o.nm??[]});
function reversed(t){const L=t.m,n=t.nm.map((x,i)=>[L-(t.nm[i+1]?.[0]??L),x[1]]).reverse();
 return part(t.path.slice().reverse(),t.cum.map(x=>L-x).reverse(),L,{stops:t.stops.slice().reverse(),sm:t.sm.map(x=>L-x).reverse(),ev:t.ev.map(e=>[L-e[0],...e.slice(1)]).reverse(),nm:n})}
function rotated(t,s){const L=t.m;if(s<1||s>L-1)return part(t.path,t.cum,L,t);const p=pointAt(t,s),i=t.cum.findIndex(x=>x>s),w=x=>(x-s+L)%L,
 by=(a,f)=>a.map(x=>[w(f(x)),x]).sort((a,b)=>a[0]-b[0]),st=by(t.stops.map((k,i)=>[t.sm[i],k]),x=>x[0]);let at='';for(const x of t.nm)if(x[0]<=s)at=x[1];
 return part([p,...t.path.slice(i),...t.path.slice(1,i),p],[0,...t.cum.slice(i).map(x=>x-s),...t.cum.slice(1,i).map(x=>x+L-s),L],L,{stops:st.map(x=>x[1][1]),sm:st.map(x=>x[0]),ev:by(t.ev,x=>x[0]).map(([m,e])=>[m,...e.slice(1)]),nm:[[0,at],...by(t.nm.filter(x=>x[0]!=s),x=>x[0]).map(([m,x])=>[m,x[1]])]})}
function joined(...l){const o=part([],[],0);for(const t of l){const b=o.m;o.path.push(...t.path);o.cum.push(...t.cum.map(x=>x+b));t.stops.forEach((k,i)=>{if(!o.stops.includes(k)){o.stops.push(k);o.sm.push(t.sm[i]+b)}});o.ev.push(...t.ev.map(e=>[e[0]+b,...e.slice(1)]));o.nm.push(...t.nm.map(x=>[x[0]+b,x[1]]));o.m+=t.m}return o}

// ---------- LOOP MAKER: works on the phone, so your location is never sent anywhere ----------
let NET;const loadNet=()=>{const V=[],id=new Map(),adj=[],node=p=>{const k=p[0]+','+p[1];let i=id.get(k);if(i==null){i=V.length;id.set(k,i);V.push(p);adj.push([])}return i};const E=[];
 for(const s of GRAPH.edges.split('.')){const j=s.indexOf(':'),p=dec(s.slice(j+1)),a=node(p[0]),b=node(p.at(-1));let d=0;for(let i=1;i<p.length;i++)d+=dist(p[i-1],p[i]);const e={i:E.length,a,b,p,d,c:s[0],n:GRAPH.names[+s.slice(1,j)]};E.push(e);adj[a].push(e);adj[b].push(e)}
 const lit=new Uint8Array(V.length);for(const p of dec(GRAPH.lights)){const i=id.get(p[0]+','+p[1]);if(i!=null)lit[i]=1}
 return{V,adj,E,lit}};
const EASE={f:.75,x:1.2,r:1,t:1.15,s:1.35,p:1.8};
// Best way from one point to all others (or to one). Quiet streets and paths are preferred, streets already used are avoided.
function ways(from,to=-1,used=null){const n=NET.V.length,C=new Float64Array(n).fill(1e9),D=new Float64Array(n),P=new Array(n),h=[[0,from]];C[from]=0;
 while(h.length){const top=h[0],l=h.pop();if(h.length){let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=l[0])break;h[i]=h[c];i=c}h[i]=l}
  const[c,a]=top;if(c>C[a])continue;if(a==to)break;
  for(const e of NET.adj[a]){const b=e.a==a?e.b:e.a,x=c+e.d*EASE[e.c]*(used?.has(e.i)?3.5:1)+(NET.lit[b]?30:0);if(x<C[b]){C[b]=x;D[b]=D[a]+e.d;P[b]=e;let i=h.length;h.push(0);while(i){const u=(i-1)>>1;if(h[u][0]<=x)break;h[i]=h[u];i=u}h[i]=[x,b]}}}
 return{C,D,P,from}}
function trace(w,to){const o=[];let v=to;while(v!=w.from){const e=w.P[v];if(!e)return null;o.push(e);v=e.a==v?e.b:e.a}return o.reverse()}
const snap=(p,max=300)=>{NET??=loadNet();let b=[max,-1];NET.V.forEach((v,i)=>{if(Math.abs(v[0]-p[0])<.004&&Math.abs(v[1]-p[1])<.004){const d=dist(p,v);if(d<b[0])b=[d,i]}});return b[1]};
// Turns a list of streets into a trail with street names, traffic lights and crossings.
function describe(from,es){const path=[NET.V[from]],cum=[0],ev=[],nm=[];let v=from,m=0,pe=null;const add=(k,n)=>{const l=ev.at(-1);if(l&&m-l[0]<32){if(k=='L'&&l[1]!='L')ev[ev.length-1]=[m,k,0,n];return}ev.push([m,k,0,n])};
 for(const e of es){const o=NET.adj[v].filter(x=>x!=e&&x!=pe),big=o.find(x=>'tsp'.includes(x.c)&&x.n!=e.n&&x.n!=pe?.n),cross=big??('fx'.includes(e.c)&&pe&&'fx'.includes(pe.c)?o.find(x=>x.c=='r'):null);
  if(pe&&NET.lit[v])add('L',(big??o.find(x=>x.n&&x.n!=e.n))?.n??'');else if(pe&&cross)add('U',cross.n);
  const nn=e.c=='x'?'#steps':e.n;if(nm.at(-1)?.[1]!=nn)nm.push([m,nn]);
  const q=e.a==v?e.p:e.p.slice().reverse();for(let i=1;i<q.length;i++){m+=dist(q[i-1],q[i]);path.push(q[i]);cum.push(m)}v=e.a==v?e.b:e.a;pe=e}
 return part(path,cum,m,{ev,nm})}
function route(p,q,used){const a=snap(p),b=snap(q);if(a<0||b<0)return null;if(a==b)return null;const e=trace(ways(a,b,used),b);if(!e)return null;const t=describe(a,e);
 // include the few metres between you and the nearest corner
 const lead=(x,y)=>{const d=dist(x,y);return part([x,y],[0,d],d,{nm:[[0,'']]})};return joined(lead(p,NET.V[a]),t,lead(NET.V[b],q))}
// Sights within 40 m of a trail, in the order you reach them.
function sightsOn(t){const o=[];for(const[k,s]of Object.entries(S)){let b=[1e9,0];const p=[s[1],s[2]],c=Math.cos(p[0]*Math.PI/180);for(let i=1;i<t.path.length;i++){const a=t.path[i-1],z=t.path[i],x=(z[1]-a[1])*c,y=z[0]-a[0],q=x*x+y*y,f=q?Math.max(0,Math.min(1,((p[1]-a[1])*c*x+(p[0]-a[0])*y)/q)):0,d=dist(p,[a[0]+y*f,a[1]+(z[1]-a[1])*f]);if(d<b[0]-1)b=[d,t.cum[i-1]+(t.cum[i]-t.cum[i-1])*f]}if(b[0]<40)o.push([b[1],k])}
 o.sort((a,b)=>a[0]-b[0]);t.stops=o.map(x=>x[1]);t.sm=o.map(x=>x[0]);return t}
// Makes up to four different loops of about `want` metres that start and end at p. Best first.
function makeLoops(p,want,seed=1){const s=snap(p);if(s<0)return[];let z=seed*7919+13;const rnd=()=>(z=(z*16807)%2147483647)/2147483647;
 const home=ways(s),pts=[{v:s}],reach=want*.52;for(const[k,x]of Object.entries(S)){const v=snap([x[1],x[2]],60);if(v>=0&&v!=s&&home.D[v]&&home.D[v]<reach)pts.push({v,k})}
 const ns=pts.length,ring=[];NET.V.forEach((_,i)=>{const d=home.D[i];if(d>want*.12&&d<want*.42&&home.C[i]<d*1.25)ring.push(i)});for(let i=0;i<16&&ring.length;i++)pts.push({v:ring[Math.floor(rnd()*ring.length)]});
 const W=pts.map((x,i)=>i?ways(x.v):home),M=(a,b)=>W[a].D[pts[b].v]||(a==b?0:1e9),best=new Map();
 for(let n=0;n<900;n++){const tour=[0],left=pts.map((_,i)=>i).slice(1).map(i=>[rnd()-(i<ns?.55:0),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);let len=0,k=0;
  for(const c of left){if(tour.length>9)break;let g=[1e9,0];for(let i=0;i<tour.length;i++){const a=tour[i],b=tour[(i+1)%tour.length],x=M(a,c)+M(c,b)-(a==b?0:M(a,b));if(x<g[0])g=[x,i]}if(len+g[0]<=want*1.02){tour.splice(g[1]+1,0,c);len+=g[0];if(c<ns)k++}if(len>want*.93&&rnd()<.5)break}
  if(tour.length<2||len<want*.75)continue;const key=tour.slice().sort().join();const sc=k-Math.abs(len-want*.95)/600;if(!(best.get(key)?.sc>=sc))best.set(key,{sc,tour})}
 const out=[];for(const{tour}of[...best.values()].sort((a,b)=>b.sc-a.sc).slice(0,36)){const used=new Set(),es=[];let ok=true;
  for(let i=0;i<tour.length&&ok;i++){const a=pts[tour[i]].v,b=pts[tour[(i+1)%tour.length]].v,e=trace(ways(a,b,used),b);if(!e){ok=false;break}for(const x of e){used.add(x.i);es.push(x)}}
  if(!ok)continue;
  // cut out-and-back spikes that do not lead to a sight
  const keep=new Set(tour.filter(i=>i<ns).map(i=>pts[i].v));for(let i=1;i<es.length;){const a=es[i-1],b=es[i];if(a==b&&i>0){const u=es[i-2],tip=u?(a.a==u.a||a.a==u.b?a.b:a.a):(a.a==s?a.b:a.a);if(!keep.has(tip)){es.splice(i-1,2);i=Math.max(1,i-1);continue}}i++}
  if(es.length<3)continue;const t=sightsOn(describe(s,es)),off=Math.abs(t.m-want);let rep=0;const c=new Set();for(const x of es){if(c.has(x.i))rep+=x.d;c.add(x.i)}
  t.rep=rep/t.m;t.ids=c;t.off=off;t.score=t.stops.length-t.rep*9-off/500-t.ev.filter(e=>e[1]=='L').length/t.m*1000*.35;out.push(t)}
 const near=out.filter(t=>t.off<=500),pool=near.length?near:out.filter(t=>t.off<=1000);pool.sort((a,b)=>b.score-a.score);const pick=[];
 for(const t of pool){if(pick.every(o=>{let c=0;for(const i of t.ids)if(o.ids.has(i))c+=NET.E[i].d;return c/t.m<.7}))pick.push(t);if(pick.length==4)break}return pick}
