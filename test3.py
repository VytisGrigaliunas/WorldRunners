import json,random,math,time
from playwright.sync_api import sync_playwright
FAKE='''window.spoken=[];Object.defineProperty(window,'speechSynthesis',{value:{speak(u){spoken.push(u.text);setTimeout(()=>u.onend&&u.onend(),1)},cancel(){}}});
let cb,eb;const T0=Date.now()-36e5;Object.defineProperty(navigator,'geolocation',{value:{watchPosition(a,b){cb=a;eb=b;return 1},clearWatch(){cb=null},getCurrentPosition(a){a({coords:{latitude:-12.1494,longitude:-77.0213,accuracy:8}})}}});
window.gps=(la,lo,s,acc=6)=>cb&&cb({coords:{latitude:la,longitude:lo,accuracy:acc,heading:null},timestamp:T0+s*1000});window.gpsErr=c=>eb({code:c});'''
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
src=open('prep.py').read();ns={};exec('import math\n'+src[src.index("A='"):src.index('def enc')],ns);exec(src[src.index('def hav'):src.index('base={}')],dict(math=math),ns)
data=json.load(open('data.json'))['routes']
def walk(tid,v=3.0):
    P=[]
    for l in data[tid]['legs']:
        q=ns['dec'](l);P+=q if not P else q[1:]
    out=[];carry=0
    for a,b in zip(P,P[1:]):
        d=math.hypot((b[1]-a[1])*108700,(b[0]-a[0])*111195);x=carry
        while x<d:out.append((a[0]+(b[0]-a[0])*x/d,a[1]+(b[1]-a[1])*x/d));x+=v
        carry=x-d
    return out+[P[-1]]*4
def feed(g,pts,s0=0,n=3):
    x=y=0;b=[]
    for i,p in enumerate(pts):
        x=.9*x+random.gauss(0,1)*n*.436;y=.9*y+random.gauss(0,1)*n*.436;b.append([p[0]+y/111195,p[1]+x/108700,s0+i])
    for i in range(0,len(b),20):
        g.evaluate('async b=>{for(const x of b){gps(...x);await new Promise(r=>setTimeout(r,3))}}',b[i:i+20])
    return s0+len(b)
with sync_playwright() as p:
    br=p.chromium.launch()
    def mk(w=412,h=915,fake=True,host='http://localhost:9/',f='site/',**k):
        c=br.new_context(locale='en-GB',viewport={'width':w,'height':h},**k);g=c.new_page()
        if fake:g.add_init_script(FAKE)
        def rt(r):
            u=r.request.url
            if 'leaflet' in u and u.endswith('.js'):r.fulfill(path='site/leaflet.js')
            elif 'leaflet' in u and u.endswith('.css'):r.fulfill(path='site/leaflet.css',content_type='text/css')
            elif u.split('?')[0]==host:r.fulfill(path=f+'index.html',content_type='text/html')
            elif u.startswith(host) and 'sw.js' not in u:r.fulfill(path='site/'+u[len(host):])
            else:r.abort()
        g.route('**/*',rt);g.on('pageerror',lambda e:print('ERR',e));g.goto(host);g.wait_for_timeout(500);g.click('[role=tab][data-tab=trails]');return g
    for tid in data:
        g=mk();g.click(f'[data-open={tid}]')
        if tid=='loop':g.screenshot(path='13.png')
        g.click('[data-start]');w=walk(tid);n=len(w)
        pts=w
        if tid=='loop': # fast stretch over the sights 40-65%, then stand still 30 s
            f=walk(tid,4.4);cut=int(n*.40);k2=int(len(f)*.40);k3=int(len(f)*.60);pts=w[:cut]+f[k2:k3]+[f[k3]]*30+w[int(n*.60):]
        s=feed(g,pts[:len(pts)//2]);
        if tid=='loop':g.screenshot(path='8.png')
        feed(g,pts[len(pts)//2:],s);g.wait_for_timeout(200);sp=g.evaluate('spoken')
        print('==',tid,data[tid]['m'],'| banner',g.inner_text('#turn').replace('\n',' / '),'| km',g.inner_text('#nD'))
        if tid in('loop','centro'):print('   ','\n    '.join(sp))
        else:print('   ',[x for x in sp if 'Coming up' in x or 'on your' in x or 'ease off' in x])
        g.click('[data-pause]');g.click('[data-finish]');g.wait_for_timeout(300)
        if tid=='loop':
            g.screenshot(path='7.png');g.evaluate('spoken.length=0');g.click('[data-recap]');g.wait_for_timeout(500);print('RECAP',' '.join(g.evaluate('spoken')),'|',g.inner_text('[data-recap]'))
            g.click('[data-back]');g.wait_for_timeout(200);print('LOG',g.inner_text('#view').replace('\n',' ')[:260])
            g.click('[data-run="0"]');g.click('[data-astrail]');g.fill('#tn','T');g.click('[data-okname]');print(g.inner_text('#view h1'))
    g=mk();g.click('[data-open=barr]');g.click('[data-start]');w=walk('barr');s=feed(g,w[:400]);g.evaluate("document.querySelector('[data-quiet]').click()");print('quiet btn',g.inner_text('[data-quiet]'));s=feed(g,w[400:760],s);print([x for x in g.evaluate('spoken') if 'ease' in x]);g.evaluate("document.querySelector('[data-quiet]').click()");feed(g,w[760:790],s);print(g.evaluate('spoken')[-4:])
    g.evaluate("document.querySelector('[data-pocket]').click()");g.screenshot(path='9.png');g.reload();g.wait_for_timeout(300);print('resume',g.locator('[data-cont]').count());g.click('[data-savecut]');g.wait_for_timeout(200);print(g.inner_text('#view')[-120:])
    g=mk();g.click('[role=tab][data-tab=make]');g.click('[data-free]');feed(g,walk('cliff')[:700]);print('FREE',g.evaluate('spoken')[:9],g.inner_text('#nx'),g.inner_text('#nd'));g.screenshot(path='10.png')
    g=mk(1200,800,host='http://claude.localhost:9/',f='');g.click('[data-open=loop]');g.click('[data-preview]');g.wait_for_timeout(9000);g.screenshot(path='12.png');g.wait_for_timeout(65000);sp=g.evaluate('spoken');print('DEMO',[x for x in sp if 'ease' in x or 'wait, here' in x or 'Here is' in x or 'complete' in x]);g.click('[data-pause]');g.click('[data-finish]');print(g.inner_text('#view h1'),g.locator('a[href^=strava]').count())
    br.close()
