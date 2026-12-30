// ---------- GUIDE VIEW: a tilted map that turns with the runner. Drawn on the phone from the app's own street data ----------
const nav={on:false,top:96,x:0,y:0,h:0,s:3,zoom:1,to:null,raf:0,last:0,C:null,
 // metres east and north of a fixed point in Lima
 xy(p){return[(p[1]+77.03)*108830,(p[0]+12.12)*110600]},
 load(){if(this.W)return;NET??=loadNet();const W={r:7,t:10,s:13,p:17,f:4,x:4};this.W=[];
  const put=(l,w,k)=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/45));for(let j=0;j<n;j++)this.W.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,a[0]+(b[0]-a[0])*(j+1)/n,a[1]+(b[1]-a[1])*(j+1)/n,w,k])}};
  for(const e of NET.E)put(e.p.map(this.xy),W[e.c],'fx'.includes(e.c)?1:0);
  for(const[k,w]of[['minor',7],['major',13]])for(const l of DATA.base[k].split('.').map(dec))if(l[0][0]>-12.085)put(l.map(this.xy),w,0);
  this.parks=DATA.base.park.split('.').map(dec).map(l=>l.map(this.xy));this.land=LAND.map(this.xy);
  const by={};for(const e of NET.E)if(e.n&&!'fx'.includes(e.c)&&e.d>45){const m=e.p.length>2?e.p[e.p.length>>1]:[(e.p[0][0]+e.p[1][0])/2,(e.p[0][1]+e.p[1][1])/2];(by[e.n]??=[]).push(this.xy(m))}this.names=Object.entries(by).map(([n,l])=>[n.replace(/^Avenida /,'Av. ').replace(/^Calle /,'').replace(/^Jirón /,'Jr. '),l])},
 colours(){this.C=Object.fromEntries(['sea','land','road','edge','path','park','go','ongo','done','ink','bg','sun','later','soft'].map(k=>[k,css('--'+k)]))},
 show(v){this.on=v;$('#nav').hidden=!v;$('#navb').hidden=!v;$('#app').classList.toggle('nav',v);if(v){this.load();this.colours();this.size();this.kick()}else{cancelAnimationFrame(this.raf);this.raf=0}},
 size(){const c=$('#nav'),r=c.parentNode.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);this.w=r.width;this.H=r.height;c.width=r.width*d;c.height=r.height*d;this.d=d},
 // where to look: position and direction of travel
 aim(p,h,s,jump){const[x,y]=this.xy(p);this.to={x,y,h:h??this.h,s};if(jump||!this.C||matchMedia('(prefers-reduced-motion:reduce)').matches)Object.assign(this,this.to);this.kick()},
 kick(){if(this.on&&!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t))},
 tick(t){this.raf=0;if(!this.on)return;if(t-this.last<45){return this.kick()}const k=1-Math.exp(-Math.min(200,t-this.last)/380),q=this.to;this.last=t;let move=0;
  if(q){const dh=((q.h-this.h+540)%360+360)%360-180;move=Math.abs(q.x-this.x)+Math.abs(q.y-this.y)+Math.abs(dh)+Math.abs(q.s-this.s)*20;this.x+=(q.x-this.x)*k;this.y+=(q.y-this.y)*k;this.h+=dh*k;this.s+=(q.s-this.s)*k}
  this.draw();if(move>.25)this.kick()},
 draw(){const c=$('#nav').getContext('2d'),{w,H,C}=this;if(!w)return;c.setTransform(this.d,0,0,this.d,0,0);c.lineCap=c.lineJoin='round';
  const a=this.h*Math.PI/180,sa=Math.sin(a),ca=Math.cos(a),D=230,tc=Math.cos(.9),ts=Math.sin(.9),Z=this.s*this.zoom*Math.max(1,Math.min(1.5,w/400)),F=Z*D,cx=w/2,cy=H*.74,near=-150;
  // turn to the runner's direction, then tilt
  const v=(x,y)=>{x-=this.x;y-=this.y;return[x*ca-y*sa,x*sa+y*ca]},pr=q=>{const z=D+q[1]*tc;return[cx+F*q[0]/z,cy-F*q[1]*ts/z,F/z]},P=(x,y)=>pr(v(x,y));
  const poly=(l,f)=>{const o=[],q=l.map(p=>v(p[0],p[1]));for(let i=0;i<q.length;i++){const m=q[i],n=q[(i+1)%q.length],mi=m[1]>near,ni=n[1]>near;if(mi)o.push(m);if(mi!=ni){const f=(near-m[1])/(n[1]-m[1]);o.push([m[0]+(n[0]-m[0])*f,near])}}if(o.length<3)return;c.beginPath();o.forEach((p,i)=>{const s=pr(p);i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1])});c.fillStyle=f;c.fill()};
  c.fillStyle=C.sea;c.fillRect(0,0,w,H);poly(this.land,C.land);for(const l of this.parks)poly(l,C.park);
  const R=[];for(const s of this.W){if(Math.abs(s[0]-this.x)>900||Math.abs(s[1]-this.y)>900)continue;const m=v(s[0],s[1]),n=v(s[2],s[3]);if(m[1]<near||n[1]<near||m[1]>800&&n[1]>800)continue;const A=pr(m),B=pr(n);if(Math.max(A[0],B[0])<-30||Math.min(A[0],B[0])>w+30||Math.max(A[1],B[1])<-30)continue;R.push([A,B,s[4],s[5]])}
  const seg=(A,B,W,col)=>{c.strokeStyle=col;c.lineWidth=W;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.stroke()};
  for(const[A,B,W,k]of R)if(!k)seg(A,B,W*(A[2]+B[2])/2+2.5,C.edge);for(const[A,B,W,k]of R)if(k)seg(A,B,Math.max(2,W*(A[2]+B[2])/2),C.path);for(const[A,B,W,k]of R)if(!k)seg(A,B,Math.max(1.5,W*(A[2]+B[2])/2),C.road);
  const line=(l,col,W,min)=>{for(let i=1;i<l.length;i++){const m=v(...l[i-1]),n=v(...l[i]);if(m[1]<near||n[1]<near)continue;const A=pr(m),B=pr(n);seg(A,B,Math.max(min,W*(A[2]+B[2])/2),col)}};
  // part of the route between two distances, cut into short pieces so that it tapers with the tilt
  const r=st.run,t=r?.t,cut=(m,n)=>{const o=[];n=Math.min(t.m,n);for(let x=Math.max(0,m);x<n;x+=12)o.push(x);o.push(n);for(let i=1;i<t.path.length-1;i++)if(t.cum[i]>m&&t.cum[i]<n)o.push(t.cum[i]);return o.sort((a,b)=>a-b).map(x=>this.xy(pointAt(t,x)))};
  let turn=null;
  if(t){const m=r.on?r.m:0;line(cut(m+420,m+1100),C.later,7,4);if(r.on)line(cut(m-160,m),C.done,7,6);const l=cut(m,m+420);line(l,C.bg,13,13);line(l,C.go,8.5,8.5);
   turn=r.on&&!(r.off>2)&&r.cues.find(q=>q.m>r.m-6&&(q.k=='left'||q.k=='right'||q.k=='back'));
   // small arrows show which way to run
   for(let x=Math.ceil((m+18)/45)*45;x<Math.min(m+330,t.m-10);x+=45){if(turn&&Math.abs(x-turn.m)<36)continue;const A=P(...this.xy(pointAt(t,x-4))),B=P(...this.xy(pointAt(t,x+4))),g=Math.atan2(B[1]-A[1],B[0]-A[0]),z=Math.max(3,B[2]*2.2);c.strokeStyle=C.ongo;c.lineWidth=Math.max(1.6,z*.55);c.beginPath();c.moveTo(B[0]+z*Math.cos(g+2.4),B[1]+z*Math.sin(g+2.4));c.lineTo(B[0],B[1]);c.lineTo(B[0]+z*Math.cos(g-2.4),B[1]+z*Math.sin(g-2.4));c.stroke()}
   // the next turn, as one big arrow
   if(turn&&turn.k!='back'&&turn.m-r.m<330){const q=cut(turn.m-32,turn.m+30),A=P(...q.at(-3)),B=P(...q.at(-1)),g=Math.atan2(B[1]-A[1],B[0]-A[0]),z=Math.max(13,B[2]*8),head=(e,col,f)=>{c.fillStyle=col;c.beginPath();c.moveTo(B[0]+(e*1.2+f)*Math.cos(g),B[1]+(e*1.2+f)*Math.sin(g));c.lineTo(B[0]+e*1.1*Math.cos(g+2.1),B[1]+e*1.1*Math.sin(g+2.1));c.lineTo(B[0]+e*1.1*Math.cos(g-2.1),B[1]+e*1.1*Math.sin(g-2.1));c.fill()};
    line(q,C.ink,10,12);head(z*1.45,C.ink,0);line(q,C.bg,5.5,6.5);head(z,C.bg,0)}
   for(const e of t.ev)if(e[1]=='L'&&e[0]>m-10&&e[0]<m+380){const q=P(...this.xy(pointAt(t,e[0]))),z=Math.max(5,q[2]*2.4);c.fillStyle=C.ink;c.beginPath();c.roundRect(q[0]+z*2.2,q[1]-z*4,z*2,z*4.6,z*.7);c.fill();['#ff5a4d','#ffc24a','#48c774'].forEach((f,i)=>{c.fillStyle=f;c.beginPath();c.arc(q[0]+z*3.2,q[1]-z*(3.1-i*1.4),z*.52,0,7);c.fill()})}
  }else if(r?.k.pts.length)line(r.k.pts.slice(-80).map(p=>this.xy(p)),C.go,6,6);
  if(r?.off>2&&r.near&&r.p){const A=P(...this.xy(r.p)),B=P(...this.xy(r.near));c.setLineDash([2,11]);seg(A,B,5,C.ink);c.setLineDash([])}
  // labels: a few street names and the next sights
  const taken=[[cx-60,cy-60,120,110]],text=(s,x,y,col,halo,font)=>{c.font=font;const W=c.measureText(s).width,b=[x-W/2-6,y-12,W+12,24];if(b[0]<2||b[0]+b[2]>w-2||y<this.top||y>H-24||taken.some(q=>b[0]<q[0]+q[2]&&q[0]<b[0]+b[2]&&b[1]<q[1]+q[3]&&q[1]<b[1]+b[3]))return;taken.push(b);c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle=halo;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);return true};
  if(t)t.stops.forEach((k,i)=>{if(r.on&&(t.sm[i]<r.m-40||t.sm[i]>r.m+700))return;const q=v(...this.xy([S[k][1],S[k][2]]));if(q[1]<near)return;const s=pr(q);if(s[0]<8||s[0]>w-8||s[1]<this.top||s[1]>H)return;c.beginPath();c.arc(s[0],s[1],8,0,7);c.fillStyle=C.sun;c.fill();c.lineWidth=2.5;c.strokeStyle=C.bg;c.stroke();text(S[k][0],s[0],s[1]-20,C.ink,C.land,'600 15px Barlow,sans-serif')});
  let n=0;for(const[name,l]of this.names){let b=null;for(const p of l){if(Math.abs(p[0]-this.x)>330||Math.abs(p[1]-this.y)>330)continue;const q=v(...p),d=Math.hypot(q[0],q[1]-90);if(q[1]>-30&&(!b||d<b[0]))b=[d,q]}if(b)(this.tmp??=[]).push([b[0],name,b[1]])}
  for(const[,name,q]of(this.tmp??[]).sort((a,b)=>a[0]-b[0])){const s=pr(q);if(text(name,s[0],s[1],C.soft,C.road,'500 13px Barlow,sans-serif')&&++n>=5)break}this.tmp=[];
  c.font='11px Barlow,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.lineWidth=3;c.strokeStyle=C.land;c.strokeText('© OpenStreetMap',8,H-8);c.fillStyle=C.soft;c.fillText('© OpenStreetMap',8,H-8);
  // you
  if(r?.p){c.save();c.translate(cx,cy);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=8;c.beginPath();c.arc(0,0,21,0,7);c.fillStyle=C.ink;c.fill();c.shadowBlur=0;c.lineWidth=3.5;c.strokeStyle=C.bg;c.stroke();c.beginPath();c.moveTo(0,-13);c.lineTo(10,10);c.lineTo(0,5);c.lineTo(-10,10);c.closePath();c.fillStyle=C.bg;c.fill();c.restore()}},
 // Which way is up: along the route while you are on it, so the map stays steady. Your own direction when you leave it.
 follow(r,first){if(!this.on||!r.p)return;const t=r.t,off=t&&r.on?r.dn??0:99,on=off<35&&!(r.off>2);let h=r.head??this.h,p=r.p;if(on){h=bearing(pointAt(t,Math.max(0,r.m-9)),pointAt(t,Math.min(t.m,r.m+11)));if(off<18)p=pointAt(t,r.m)}else if(t&&r.head==null)h=bearing(r.p,r.near??t.path[Math.min(3,t.path.length-1)]);
  const n=on&&r.cues.find(q=>q.m>r.m-6&&'leftrightback'.includes(q.k)),d=n?n.m-r.m:999;this.aim(p,h,d<70?3.6:2.7,first)}};
