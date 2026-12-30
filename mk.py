import re
s=open('src.html').read()
# reuse head, styles, sights and trail text from version 1
head,rest=s.split('<div id="app">',1)
style=rest[:rest.index('<div id="map"')]
sights=rest[rest.index('const S={'):rest.index('// ---------- HELPERS')]
head=head.replace('Pick one of seven ready-made running or walking routes on a map, filter by distance, read about each monument, and follow the trail stop by stop. Similar to a city running guide or self-guided tour app. Shows race-bib style trail cards beside a full map.','Pick a ready-made running trail, then follow it while the app tells you where to turn, warns of traffic lights and tells the story of each monument aloud. Schedule a trail and join others, showing only how many are going. Works alongside Strava. Similar to an audio city tour made for runners. Race-bib style trail cards beside a full map.')
head=head.replace('</head>','<!--PWA--></head>')
new='''
.go,.alt{white-space:nowrap}.tabs{display:grid;grid-template-columns:repeat(4,auto);border-bottom:1px solid var(--line);margin:14px 0 4px}.tabs button{min-height:48px;border:0;background:none;font-weight:600;color:var(--soft);border-bottom:4px solid transparent}.tabs button[aria-selected=true]{color:var(--ink);border-color:var(--go)}
.nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 10px;margin:4px 0 10px}.nums b{display:block;font:700 clamp(38px,11vw,50px)/1 "Barlow Condensed",sans-serif;font-variant-numeric:tabular-nums}.nums.sm b{font-size:26px}.nums span{font-size:14px;color:var(--soft)}
#turn{position:absolute;z-index:900;left:10px;right:64px;top:10px;background:var(--ink);color:var(--bg);border-radius:6px;padding:10px 12px;display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px;align-items:center}
#turn[hidden]{display:none}#turn svg{width:44px;height:44px}#turn b{font:700 34px/1 "Barlow Condensed",sans-serif;display:block}#turn span{font-weight:500;line-height:1.25;display:block;margin-top:3px}
#wrap{position:relative;grid-column:2;grid-row:1;min-height:0}#wrap #map{position:absolute;inset:0}
#center{position:absolute;z-index:900;right:10px;bottom:28px;min-height:44px;border:0;border-radius:6px;background:var(--ink);color:var(--bg);font-weight:600;padding:0 14px}#center[hidden]{display:none}
@media(max-width:760px){#wrap{grid-column:1;grid-row:1}}
.sight{border-top:1px solid var(--line);padding:10px 0;display:flex;justify-content:space-between;gap:12px}.sight b{font-weight:600}
.cap{font-size:15px;color:var(--soft);min-height:24px;margin-bottom:10px}
#pocket{position:fixed;inset:0;z-index:2000;background:#000;color:#9aa5a7;display:grid;place-content:center;text-align:center;gap:14px;touch-action:none;user-select:none;-webkit-user-select:none}#pocket[hidden]{display:none}#pocket b{font:700 64px/1 "Barlow Condensed",sans-serif;color:#d8dfe0}#pocket button{min-height:64px;padding:0 28px;border:1px solid #566;border-radius:32px;background:none;color:#d8dfe0;font-weight:600}
.split{display:grid;grid-template-columns:44px minmax(0,1fr) 62px;gap:10px;align-items:center;padding:4px 0;font-variant-numeric:tabular-nums}.split div{height:18px;background:var(--go);border-radius:3px}
.runrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;width:100%;text-align:left;border:0;border-top:1px solid var(--line);background:none;padding:14px 0}.runrow span{color:var(--soft);font-size:15px}.runrow b.big{font-size:28px}
details{border-top:1px solid var(--line);padding:4px 0}summary{min-height:48px;display:flex;align-items:center;font-weight:600;cursor:pointer}summary::after{content:"+";margin-left:auto;font-size:22px}details[open] summary::after{content:"\\2212"}
.set{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;flex-wrap:wrap}.set p{font-size:14px;color:var(--soft)}
input[type=text]{font:inherit;width:100%;min-height:48px;padding:0 12px;border:1px solid var(--soft);border-radius:6px;background:var(--bg);color:var(--ink);margin:6px 0 10px}
#nav{position:absolute;inset:0;width:100%;height:100%;z-index:800;background:var(--land)}#nav[hidden],#navb[hidden],#mode[hidden],#opts[hidden]{display:none}
#navb{position:absolute;z-index:900;right:10px;bottom:70px;display:grid;gap:8px}#navb button{width:48px;height:48px;border:0;border-radius:50%;background:var(--bg);color:var(--ink);font-size:24px;box-shadow:0 1px 5px #0004;outline:1px solid var(--line)}
#mode{position:absolute;z-index:900;right:10px;bottom:14px;min-height:46px;padding:0 16px;border:0;border-radius:23px;background:var(--bg);color:var(--ink);font-weight:600;box-shadow:0 1px 5px #0004;outline:1px solid var(--line)}
#app.run{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}#app.run #wrap{grid-column:1;grid-row:1}#app.run #side{grid-column:1;grid-row:2;border:0;max-height:52vh;background:var(--bg)}#app.run .pad{padding:10px 16px 14px;max-width:560px;margin:0 auto}#app.run #turn{right:10px}#app.run .leaflet-top{display:none}#app.run #center{right:auto;left:10px;bottom:14px;border-radius:23px;min-height:46px}
#app.run .nums{margin:6px 0 10px;text-align:center}#app.run .nums b{font-size:34px}#opts{margin-top:10px}#app.run #opts .cap{margin:0}#app.run .msg{margin:0 0 8px;padding:9px 12px}
.nxt{display:flex;gap:8px;align-items:baseline;font-size:16px;color:var(--soft)}.nxt b{color:var(--ink);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nxt #nd{margin-left:auto;white-space:nowrap;color:var(--ink);font-weight:600}
#turn .warn{font-weight:600;color:light-dark(#ffc9a8,#a13c00)}
.light{background:none;border:0}.light i{display:block;width:12px;height:12px;border-radius:50%;background:#e23b2e;border:2px solid #fff;box-shadow:0 0 0 1px #16181d}
.tog{margin:22px 0;padding-top:16px;border-top:1px solid var(--line)}.tog h2{font-size:24px;margin-bottom:6px}.grun{border-top:1px solid var(--line);padding:12px 0;display:grid;gap:10px}.grun.mine{border-left:5px solid var(--go);padding-left:12px}.gtop{display:flex;justify-content:space-between;align-items:center;gap:12px}.gtop .big{font-size:24px}.gtop p{color:var(--soft);font-size:15px}.gname{display:block;border:0;background:none;padding:0;min-height:44px;text-align:left;font-weight:600;color:var(--go)}.gnext:empty{display:none}.bib .gnext{color:var(--go);font-weight:600}.lnk{display:inline-flex;align-items:center;text-decoration:none}
.plan{margin-top:14px;padding:16px;border:1px solid var(--line);border-radius:6px;display:grid;gap:12px}.plan h3{font-size:22px}.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.two label{font-weight:600;font-size:15px}.two input{font:inherit;font-weight:400;width:100%;min-height:48px;padding:0 10px;margin-top:4px;border:1px solid var(--soft);border-radius:6px;background:var(--bg);color:var(--ink)}.perr{color:var(--go);font-weight:600}.perr:empty{display:none}button:disabled{opacity:.6}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.top .chip{flex:none;margin-top:2px}.facts.four{grid-template-columns:repeat(4,auto)}.dotm{border-radius:50%;background:var(--sun);border:2px solid var(--onsun)}.slide{flex-wrap:nowrap;overflow-x:auto;margin:0 -18px;padding:2px 18px;scrollbar-width:none}.slide::-webkit-scrollbar{display:none}.slide .chip{flex:none}.home{border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-content:center;border:2px solid var(--bg)}
.dist{display:grid;grid-template-columns:56px 1fr 56px;align-items:center;text-align:center;margin:6px 0}.dist .big{font-size:52px}.dist .alt{font-size:24px}input[type=range]{width:100%;height:44px;accent-color:var(--go);margin:0}select{font:inherit;width:100%;min-height:50px;padding:0 10px;margin:6px 0 16px;border:1px solid var(--soft);border-radius:6px;background:var(--bg);color:var(--ink)}
.arrow svg{display:block;overflow:visible}.leaflet-basemap-pane{pointer-events:none}
.leaflet-tile-pane{filter:grayscale(1) contrast(.85) brightness(1.06)}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .leaflet-tile-pane{filter:grayscale(1) invert(1) brightness(.8) contrast(.85)}}:root[data-theme=dark] .leaflet-tile-pane{filter:grayscale(1) invert(1) brightness(.8) contrast(.85)}
.num{background:var(--tint)!important;color:var(--ontint)!important}
.num[style]{background:var(--c)!important;color:#fff!important}.num[style] *{color:#fff!important}
.tag{background:none;border:0}.tag b{display:block;width:44px;height:26px;line-height:22px;box-sizing:border-box;border:2px solid var(--bg);border-radius:13px;color:#fff;text-align:center;font:700 14px/22px Barlow,sans-serif;box-shadow:0 1px 4px #0005}
</style>
'''
i=style.rindex('</style>');style=style[:i]+new.lstrip()+style[i+8:]
body='<div id="app">'+style+'''<div id="wrap"><div id="map" role="application" aria-label="Map"></div><canvas id="nav" role="img" aria-label="Guide map" hidden></canvas><div id="turn" role="status" hidden></div><div id="navb" hidden><button id="zin" aria-label="Zoom in">+</button><button id="zout" aria-label="Zoom out">−</button></div><button id="mode" hidden></button><button id="center" hidden>Follow me</button></div>
</div>
<div id="pocket" hidden><div><b id="pk"></b><p id="pk2"></p></div><button id="unlock">Hold to unlock</button></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script>
{
// ---------- MAP DATA (from OpenStreetMap, compressed) ----------
const DATA=/*DATA*/;
const GRAPH=/*GRAPH*/;

// ---------- SIGHTS: name, latitude, longitude, text. This text is also read aloud. ----------
'''+sights+open('stories.js').read()+open('i18n.js').read()+open('engine.js').read()+open('planner.js').read()+open('nav.js').read()+open('social.js').read()+open('app.js').read()+'}\n</script></body></html>\n'
out=(head+body).replace('/*DATA*/',open('data.json').read()).replace('/*GRAPH*/',open('graph.json').read())
open('index.html','w').write(out.replace('<!--PWA-->',''))
import os,shutil
os.makedirs('site',exist_ok=True)
pwa='<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#16181d"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'
h=out.replace('<!--PWA-->',pwa).replace('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','leaflet.js').replace('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','leaflet.css')
h=h.replace('<script>\n{','<script src="config.js"></script>\n<script>\n{',1);assert 'config.js' in h
if not os.path.exists('site/config.js'):shutil.copy('config.js','site/config.js')
open('site/index.html','w').write(h)
for f in('leaflet.js','leaflet.css'):shutil.copy('t/package/dist/'+f,'site/'+f)
open('site/manifest.webmanifest','w').write('{"name":"WorldRunners","short_name":"WorldRunners","start_url":"./","display":"standalone","orientation":"portrait","background_color":"#16181d","theme_color":"#16181d","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-mask.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}')
open('site/sw.js','w').write('''// Keeps the app working without internet. Map pictures you have already seen are kept too.
const C='trote-11',T='trote-tiles',F=['./','index.html','config.js','leaflet.js','leaflet.css','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!=T).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!='GET'||!u.startsWith('http'))return;
 if(/tile\\.openstreetmap|fonts\\.g/.test(u))return e.respondWith(caches.open(T).then(async c=>{const h=await c.match(u);if(h)return h;const r=await fetch(e.request);if(r.ok||r.type=='opaque')c.put(u,r.clone());return r}));
 if(u.startsWith(self.location.origin))e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
''')
