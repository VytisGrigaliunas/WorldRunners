// ---------- TRACKING ENGINE: turns raw GPS points into distance, time, pace and splits ----------
const dist=(a,b)=>{const r=Math.PI/180;return Math.hypot((b[1]-a[1])*r*Math.cos((a[0]+b[0])/2*r),(b[0]-a[0])*r)*6371000};
class Tracker{
 constructor(auto=true){Object.assign(this,{auto,pts:[],dist:0,mov:0,start:null,paused:false,hold:false,splits:[],a:null,f:null,v:0,bad:0,weak:false,lastT:0,wall:0,seg:true})}
 // p=[lat,lon], t in milliseconds, acc in metres. Returns what changed.
 add(p,t,acc=10){const ev={};this.lastT=t;this.wall=Date.now();this.weak=acc>40;if(this.weak||this.hold)return ev;
  // smooth the position, trusting accurate readings more
  if(!this.f){this.f=p.slice();this.v=acc*acc;this.ft=t}else{this.v+=Math.max(0,t-this.ft)/1000*9;this.ft=t;const k=this.v/(this.v+acc*acc);this.f=[this.f[0]+k*(p[0]-this.f[0]),this.f[1]+k*(p[1]-this.f[1])];this.v*=1-k}
  const q=this.f;if(this.start==null)this.start=t;
  if(!this.a){this.a={p:q.slice(),t};this.push(q,t,true);return ev}
  const d=dist(this.a.p,q),dt=(t-this.a.t)/1000;if(dt<=0)return ev;
  // ignore sudden jumps faster than anyone runs, unless they persist
  if(d/dt>8.5&&d>20){if(++this.bad<5)return ev;this.bad=0;this.f=p.slice();this.v=acc*acc;this.a={p:p.slice(),t};this.push(p,t,true);return ev}
  this.bad=0;
  if(d>=(this.paused?11:Math.max(8,Math.min(14,acc*.7)))){
   if(this.paused){this.mov+=Math.min(dt,d/2.5);this.paused=false;ev.resume=true}else this.mov+=dt;
   this.dist+=d;this.a={p:q.slice(),t};this.push(q,t,false);
   while(this.dist>=(this.splits.length+1)*1000){const before=this.splits.reduce((s,x)=>s+x,0);this.splits.push(this.mov-before);ev.split=this.splits.length}
  }else if(this.auto&&!this.paused&&dt>10){this.paused=true;ev.pause=true}
  return ev}
 push(p,t,brk){this.pts.push([+p[0].toFixed(6),+p[1].toFixed(6),t,Math.round(this.dist*10)/10,Math.round(this.mov*10)/10,brk?1:0])}
 pause(){this.hold=true;this.a=null;this.f=null}
 resume(){this.hold=false;this.paused=false;this.a=null;this.f=null}
 // seconds of running, including the moment since the last counted point
 time(live){if(this.hold||this.paused||!this.a)return this.mov;return this.mov+Math.max(0,Math.min(10,(this.lastT-this.a.t+(live?Date.now()-this.wall:0))/1000))}
 // seconds per km over the last half minute
 pace(){if(this.hold||this.paused||this.pts.length<3)return 0;const z=this.pts.at(-1);let i=this.pts.length-1;while(i>0&&!this.pts[i][5]&&z[4]-this.pts[i][4]<25)i--;const d=z[3]-this.pts[i][3],s=z[4]-this.pts[i][4];return d>25?s/d*1000:0}
}
// ---------- ROUTE MATHS ----------
const bearing=(a,b)=>Math.atan2((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0])*180/Math.PI;
function pointAt(t,m){let i=1;while(i<t.cum.length-1&&t.cum[i]<m)i++;const f=Math.max(0,Math.min(1,(m-t.cum[i-1])/((t.cum[i]-t.cum[i-1])||1))),a=t.path[i-1],b=t.path[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
// Where you are along the trail: looks near your last position first, so loops do not confuse it.
function locate(t,p,last){const scan=(lo,hi)=>{let best=[1e9,0,p];const k=Math.cos(p[0]*Math.PI/180);for(let i=1;i<t.path.length;i++){if(t.cum[i]<lo||t.cum[i-1]>hi)continue;const a=t.path[i-1],b=t.path[i],x=(b[1]-a[1])*k,y=b[0]-a[0],q=x*x+y*y,f=q?Math.max(0,Math.min(1,((p[1]-a[1])*k*x+(p[0]-a[0])*y)/q)):0,c=[a[0]+y*f,a[1]+(b[1]-a[1])*f],d=dist(p,c);if(d<best[0]-1)best=[d,t.cum[i-1]+(t.cum[i]-t.cum[i-1])*f,c]}return best};
 const n=scan(last-60,last+250);return n[0]<=45?n:scan(0,1e9)}
const nameAt=(t,m)=>{let n='';for(const x of t.nm||[])if(x[0]<=m)n=x[1];return n[0]=='#'?'':n};
// Builds the list of instructions: turns, crossings and stairs, in order.
function cues(t){const raw=[],end=t.cum.at(-1);for(let i=1;i<t.path.length-1;i++){const m=t.cum[i];if(m<25||m>end-25||t.bd?.some(x=>Math.abs(x-m)<1.5))continue;const p=pointAt(t,m);let d=bearing(p,pointAt(t,m+22))-bearing(pointAt(t,m-22),p);d=((d+540)%360)-180;const n=nameAt(t,m+15);if(Math.abs(d)>(n?48:62))raw.push({m,d,n})}
 const turns=[];for(const r of raw){const l=turns.at(-1);if(l&&r.m-l.m<32){if(Math.abs(r.d)>Math.abs(l.d))turns[turns.length-1]=r}else turns.push(r)}
 const out=turns.map(r=>{const back=Math.abs(r.d)>150,side=r.d<0?'left':'right';return{m:r.m,k:back?'back':side,text:lx(back?'«Turn around|Da la vuelta»':(side=='left'?'«Turn left|Gira a la izquierda»':'«Turn right|Gira a la derecha»')+(r.n&&r.n!=nameAt(t,r.m-20)?'« onto | por »'+r.n:''))}});
 for(const e of t.ev||[])out.push({m:e[0],k:e[1]=='L'?'light':'cross',text:lx(e[1]=='L'?(e[3]?`«Traffic lights at|Semáforo en» ${e[3]}`:'«Traffic lights ahead|Semáforo»'):e[1]=='X'?(e[3]?`«Crossing at|Cruce en» ${e[3]}`:'«Crossing ahead|Cruce»'):e[3]?`«Watch for cars, crossing|Cuidado con el tráfico al cruzar» ${e[3]}`:'«Watch for cars, crossing ahead|Cuidado con el tráfico al cruzar»')});
 for(const n of t.nm||[])if(n[1]=='#steps'&&n[0]>20)out.push({m:n[0],k:'steps',text:lx('«Steps ahead|Escaleras»')});
 return out.sort((a,b)=>a.m-b.m)}
