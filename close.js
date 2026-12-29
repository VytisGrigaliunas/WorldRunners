// Closes the one-way trails with a different way back, and saves data.json
const fs=require('fs'),vm=require('vm');const src=fs.readFileSync('src.html','utf8'),sights=src.slice(src.indexOf('const S={'),src.indexOf('// ---------- HELPERS'));
const app=fs.readFileSync('app.js','utf8'),a=app.slice(app.indexOf("const A='"),app.indexOf('const clock='));
const D=JSON.parse(fs.readFileSync('data-v2.json','utf8')),G=JSON.parse(fs.readFileSync('graph.json','utf8'));
const code=`${sights};const lx=s=>String(s).replace(/«([^«|»]*)\\|([^«»]*)»/g,'$1');${fs.readFileSync('engine.js','utf8')};${a};const GRAPH=__G;${fs.readFileSync('planner.js','utf8')};__X={S,T,dec,A,dist,route,ways,snap,trace,describe,makeLoops,get NET(){return NET??=loadNet()},pointAt,reversed,rotated,joined,sightsOn,locate,cues,part}`;
const c={__G:G,__X:null,console,Math};vm.createContext(c);vm.runInContext(code,c);const X=c.__X;module.exports=X;
const enc=ps=>{let a=-1213000,b=-7703000,s='';for(const p of ps){const y=Math.round(p[0]*1e5),x=Math.round(p[1]*1e5);for(let v of[y-a,x-b]){v=v<0?-2*v-1:2*v;while(v>=32){s+=X.A[32+(v&31)];v>>=5}s+=X.A[v]}a=y;b=x}return s};
if(require.main===module){for(const id of['cliff','barr','coast']){const r=D.routes[id],P=[];for(const l of r.legs)P.push(...X.dec(l).slice(P.length?1:0));
  const used=new Set(),on=new Set(P.map(String));for(const e of X.NET.E)if(on.has(String(e.p[0]))&&on.has(String(e.p.at(-1))))used.add(e.i);
  const b=X.route(P.at(-1),P[0],used);console.log(id,r.m,'back',Math.round(b.m),'lights',b.ev.filter(e=>e[1]=='L').length,'cross',b.ev.filter(e=>e[1]!='L').length,b.nm.map(x=>x[1]).join(' > '));
  r.legs.push(enc(b.path));r.ev.push(...b.ev.map(e=>[Math.round(e[0]+r.m),...e.slice(1)]));r.nm.push(...b.nm.map(x=>[Math.round(x[0]+r.m),x[1]]));r.m=Math.round(r.m+b.m)}
 fs.writeFileSync('data.json',JSON.stringify(D))}
