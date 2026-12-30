// Routes that people have run and found good, used as the base for every made route.
//   node good.js add recording.gpx "Name" [--keep-ends]   cleans a recording and adds it to good-routes.json
//   node good.js                                           builds graph.json from graph-base.json and good-routes.json
// The recording itself is never stored: times are dropped and the first and last 200 m are cut, because they show where someone lives or stays.
const fs=require('fs');const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const dec=s=>{const v=[];let n=0,h=0;for(const c of s){const d=A.indexOf(c);n|=(d&31)<<h;h+=5;if(d<32){v.push(n&1?-(n+1)/2:n/2);n=h=0}}let a=-1213000,b=-7703000;const o=[];for(let i=0;i<v.length;i+=2)o.push([(a+=v[i])/1e5,(b+=v[i+1])/1e5]);return o};
const enc=ps=>{let a=-1213000,b=-7703000,s='';for(const p of ps){const y=Math.round(p[0]*1e5),x=Math.round(p[1]*1e5);for(let v of[y-a,x-b]){v=v<0?-2*v-1:2*v;while(v>=32){s+=A[32+(v&31)];v>>=5}s+=A[v]}a=y;b=x}return s};
const dist=(a,b)=>{const r=Math.PI/180;return Math.hypot((b[1]-a[1])*r*Math.cos((a[0]+b[0])/2*r),(b[0]-a[0])*r)*6371000};
const bear=(a,b)=>Math.atan2((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0])*180/Math.PI;
const apart=(x,y)=>{const d=Math.abs(((x-y)%180+180)%180);return Math.min(d,180-d)};
const len=p=>p.reduce((s,x,i)=>i?s+dist(p[i-1],x):0,0);
// Points every `step` metres, each with the direction of travel.
function even(p,step=10){const o=[];let left=0;for(let i=1;i<p.length;i++){const d=dist(p[i-1],p[i]);if(!d)continue;const h=bear(p[i-1],p[i]);let x=left;for(;x<d;x+=step)o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*x/d,p[i-1][1]+(p[i][1]-p[i-1][1])*x/d,h]);left=x-d}return o}
function onLine(p,a,b){const k=Math.cos(p[0]*Math.PI/180),x=(b[1]-a[1])*k,y=b[0]-a[0],q=x*x+y*y,f=q?Math.max(0,Math.min(1,((p[1]-a[1])*k*x+(p[0]-a[0])*y)/q)):0,c=[a[0]+y*f,a[1]+(b[1]-a[1])*f];return[dist(p,c),c]}
const simple=(p,tol)=>{if(p.length<3)return p;let b=[0,0];for(let i=1;i<p.length-1;i++){const d=onLine(p[i],p[0],p.at(-1))[0];if(d>b[0])b=[d,i]}return b[0]<tol?[p[0],p.at(-1)]:[...simple(p.slice(0,b[1]+1),tol).slice(0,-1),...simple(p.slice(b[1]),tol)]};
function clean(p,keep){ // drop jumps, smooth, cut the ends
 p=p.filter((x,i)=>!i||dist(p[i-1],x)<150);p=p.map((_,i)=>{const w=p.slice(Math.max(0,i-2),i+3);return[0,1].map(j=>w.reduce((s,x)=>s+x[j],0)/w.length)});let e=even(p).map(x=>[x[0],x[1]]);if(!keep)e=e.slice(20,-20);if(e.length<20)throw Error('Too short after cutting 200 m from each end');return simple(e,3).map(x=>x.map(v=>+v.toFixed(5)))}
function build(base,routes,data,sights){
 const E=base.edges.split('.').map(s=>{const j=s.indexOf(':');return{c:s[0],n:+s.slice(1,j),p:dec(s.slice(j+1)),g:0}}),key=p=>p[0].toFixed(5)+','+p[1].toFixed(5);const report=[];
 // a coarse grid finds the streets near a point quickly
 const cell=p=>Math.floor(p[0]/.001)+','+Math.floor(p[1]/.001);let grid;const index=()=>{grid=new Map();for(const e of E)for(let i=1;i<e.p.length;i++)for(const q of[...even([e.p[i-1],e.p[i]],40),e.p[i]])for(const a of[-1,0,1])for(const b of[-1,0,1]){const k=(Math.floor(q[0]/.001)+a)+','+(Math.floor(q[1]/.001)+b);(grid.get(k)??grid.set(k,new Set()).get(k)).add(e)}};index();
 const nearest=(p,h,max)=>{let b=null;for(const e of grid.get(cell(p))??[])for(let i=1;i<e.p.length;i++){if(h!=null&&apart(h,bear(e.p[i-1],e.p[i]))>35)continue;const[d,c]=onLine(p,e.p[i-1],e.p[i]);if(d<max&&(!b||d<b.d))b={d,c,e,i}}return b};
 const join=p=>{const b=nearest(p,null,45);if(!b)return null;const c=b.c.map(x=>+x.toFixed(5)),{e,i}=b;for(const q of[e.p[0],e.p.at(-1)])if(dist(q,c)<12)return q;const at=e.p.findIndex(q=>key(q)==key(c)),j=at>0?at:i,x=at>0?e.p[at]:c;E.push({...e,p:[x,...e.p.slice(at>0?at+1:i)]});e.p=[...e.p.slice(0,j),x];index();return x};
 for(const r of routes){const P=even(dec(r.line));
  // stretches that are not on the map yet become new paths
  let run=[],made=0;const flush=()=>{if(run.length>6){const a=join(run[0]),b=join(run.at(-1));if(a&&b&&key(a)!=key(b)){const p=simple([a,...run.slice(1,-1).map(x=>[+x[0].toFixed(5),+x[1].toFixed(5)]),b],4);E.push({c:'f',n:0,p,g:1});made+=len(p);index()}}run=[]};
  for(const q of P){if(nearest(q,q[2],22))flush();else run.push(q)}flush();
  const near=new Map();for(const q of P){const k=cell(q);(near.get(k)??near.set(k,[]).get(k)).push(q)}
  const hit=q=>{for(const a of[-1,0,1])for(const b of[-1,0,1])for(const x of near.get((Math.floor(q[0]/.001)+a)+','+(Math.floor(q[1]/.001)+b))??[])if(dist(q,x)<22&&apart(q[2],x[2])<35)return true};
  let ok=0;for(const e of E){const s=even(e.p,8);if(s.length&&s.filter(hit).length/s.length>=.8){e.g=1;ok+=len(e.p)}}
  report.push(`${r.name}: ${(len(P)/1000).toFixed(1)} km recorded, ${(ok/1000).toFixed(1)} km of good streets and paths, ${(made/1000).toFixed(1)} km new on the map`)}
 // parks and the seafront, from the map
 const parks=data.base.park.split('.').map(dec),coast=data.base.coast.split('.').map(dec).flat(),inside=(p,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][0]>p[0])!=(q[j][0]>p[0])&&p[1]<(q[j][1]-q[i][1])*(p[0]-q[i][0])/(q[j][0]-q[i][0])+q[i][1])c=!c;return c};
 const nice=[];E.forEach((e,i)=>{const s=even(e.p,15);if(s.filter(q=>parks.some(k=>inside(q,k))||e.c=='f'&&coast.some(k=>dist(k,q)<250)||'fr'.includes(e.c)&&dist(q,sights.olivar)<150||'fr'.includes(e.c)&&/^(Ciclovía )?Malecón/.test(base.names[e.n])&&coast.some(k=>dist(k,q)<300)).length>s.length*.6)nice.push(i)});
 return{graph:{names:base.names,edges:E.map(e=>e.c+e.n+':'+enc(e.p)).join('.'),lights:base.lights,good:E.flatMap((e,i)=>e.g?[i]:[]),nice},report}}
module.exports={build,clean,enc,dec,dist,len,even};
if(require.main===module){const[, ,cmd,file,name]=process.argv;const R=read('good-routes.json');
 if(cmd=='add'){const x=fs.readFileSync(file,'utf8'),p=[...x.matchAll(/<(?:trkpt|rtept)\b([^>]*)>/g)].map(m=>['lat','lon'].map(k=>+m[1].match(new RegExp(k+'="([^"]+)"'))[1]));const line=enc(clean(p,process.argv.includes('--keep-ends')));R.push({name:name||'Route '+(R.length+1),added:new Date().toISOString().slice(0,10),line});fs.writeFileSync('good-routes.json',JSON.stringify(R,null,1))}
 const o=fs.readFileSync('src.html','utf8').match(/olivar:\['[^']*',(-[\d.]+),(-[\d.]+)/);const{graph,report}=build(read('graph-base.json'),R,read('data.json'),{olivar:[+o[1],+o[2]]});fs.writeFileSync('graph.json',JSON.stringify(graph));console.log(report.join('\n')||'No recordings yet','| nice stretches',graph.nice.length)}
