// Prints walked tracks for the tests: node paths.js trail [startMetre] [reverse] [hostelLat hostelLon]
const X=require('./close.js'),fs=require('fs');const D=JSON.parse(fs.readFileSync('data.json')).routes,o={};
for(const[k,r]of Object.entries(D)){const P=[];for(const l of r.legs)P.push(...X.dec(l).slice(P.length?1:0));o[k]=P}
const h=[-12.1262,-77.0262],P=o.loop,t={path:P,cum:[0]};for(let i=1;i<P.length;i++)t.cum.push(t.cum[i-1]+X.dist(P[i-1],P[i]));const s=X.locate(t,h,-1e9)[1],i=t.cum.findIndex(x=>x>s),g=X.pointAt(t,s),c=X.route(h,g).path;
const ring=[g,...P.slice(i),...P.slice(1,i),g],back=c.slice().reverse();console.log(JSON.stringify({trails:o,fwd:[...c,...ring.slice(1),...back.slice(1)],rev:[...c,...ring.slice().reverse().slice(1),...back.slice(1)]}));
