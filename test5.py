import json,math,random,subprocess,sys
from playwright.sync_api import sync_playwright
t3=open('test3.py').read();exec(t3.split('with sync_playwright()')[0].replace("json.load(open('data.json'))","json.load(open('data-v2.json'))"))
Q=json.loads(subprocess.run(['node','paths.js'],capture_output=True,text=True).stdout);TR=Q['trails']
def steps(P,v=3.0):
    out=[];c=0
    for a,b in zip(P,P[1:]):
        d=math.hypot((b[1]-a[1])*108700,(b[0]-a[0])*111195);x=c
        while x<d:out.append((a[0]+(b[0]-a[0])*x/d,a[1]+(b[1]-a[1])*x/d));x+=v
        c=x-d
    return out+[P[-1]]*4
turn=lambda P,k:P[k:]+P[1:k+1]
st=lambda g:(g.inner_text('#turn').replace('\n',' / '),'km',g.inner_text('#nD'))
def rep(g,n,k=1):
    sp=g.evaluate('spoken');print(n,'|',*st(g),'| off',sum('left the trail' in x for x in sp),'| around',sum('other way' in x for x in sp),'| back',sum('Turned around' in x for x in sp),'| sights',len(g.evaluate("JSON.parse(localStorage['trote-active']).seen")),'| done',sum('back where you' in x for x in sp),'of',g.evaluate("(document.querySelectorAll('.pin').length)"))
random.seed(4)
with sync_playwright() as p:
    br=p.chromium.launch()
    def mk(w=412,dark=False):
        c=br.new_context(locale='en-GB',viewport={'width':w,'height':915},color_scheme='dark' if dark else 'light');g=c.new_page();g.add_init_script(FAKE.replace('-12.1494,longitude:-77.0213','-12.1215,longitude:-77.0300'))
        def rt(r):
            u=r.request.url
            if '/rpc/' in u:return r.fulfill(status=200,body='[]',content_type='application/json')
            if u.split('?')[0]=='http://localhost:9/':return r.fulfill(path='site/index.html',content_type='text/html')
            if u.startswith('http://localhost:9/') and 'sw.js' not in u:return r.fulfill(path='site/'+u[19:])
            r.abort()
        g.route('**/*',rt);g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:9/');g.wait_for_timeout(400);return g
    def run(tid,pts):
        g=mk();g.click('[data-tab=trails]');g.click(f'[data-open={tid}]');g.click('[data-start]');feed(g,pts);return g
    g=mk();g.screenshot(path='sim/50.png');g.click('[data-make]');g.wait_for_selector('[data-other]');g.wait_for_timeout(200);g.screenshot(path='sim/51.png');print(g.inner_text('.facts').replace('\n',' '));g.click('[data-tab]') if 0 else None;g.click('[data-back]');print('tab',g.inner_text('[aria-selected=true]'));g.click('[role=tab][data-tab=trails]');g.wait_for_timeout(200);g.screenshot(path='sim/52.png');print('overflow',g.evaluate('document.querySelector("#side").scrollWidth-document.querySelector("#side").clientWidth'))
    for tid,P in TR.items():
        n=len(P);rep(run(tid,steps(P)),tid+' from start');rep(run(tid,steps(turn(P,n//3))),tid+' from 1/3');rep(run(tid,steps(turn(P,n//2)[::-1])),tid+' from middle, reversed')
    g=mk();g.click('[data-tab=trails]');g.click('[data-open=cliff]');g.screenshot(path='sim/32.png');g.click('[data-start]')
    rep(run('loop',steps(Q['fwd'])),'hostel, loop, hostel');g=run('loop',steps(Q['rev']));rep(g,'hostel, loop reversed, hostel');print(g.evaluate('spoken')[:3])
    w=steps(TR['cliff']);k=len(w)//3;rep(run('cliff',w[:k]+w[:k][::-1]),'turn back after a third')
    g=run('cliff',w[:k]);g.evaluate("document.querySelector('[data-home]').click()");g.wait_for_timeout(200);print('HOME',st(g),g.evaluate('spoken')[-1])
    g.reload();g.wait_for_timeout(400);g.click('[data-cont]');g.wait_for_timeout(200);print('after reload',g.inner_text('#nx'),g.inner_text('#nd'))
    # loop maker
    g=mk();g.fill('#want','8');g.screenshot(path='sim/34.png');g.click('[data-make]');g.wait_for_selector('[data-other]');print('MADE',g.inner_text('#view')[:420].replace('\n',' / '));g.screenshot(path='sim/35.png')
    for i in range(3):g.click('[data-other]');g.wait_for_timeout(100);print('  ',g.inner_text('.hero').replace('\n',' '),g.inner_text('.facts').replace('\n',' '));g.screenshot(path=f'sim/4{i}.png')
    P=g.evaluate("null");g.click('[data-keep]');mine=g.evaluate("JSON.parse(localStorage['trote-mine'])[0].path");g.click('[data-start]');w=steps(mine);s=feed(g,w[:len(w)//2]);g.screenshot(path='sim/36.png');feed(g,w[len(w)//2:],s);rep(g,'made loop');print(g.evaluate('spoken')[-3:]);g.click('[data-pause]');g.click('[data-finish]');g.wait_for_timeout(200);print(g.inner_text('.facts').replace('\n',' '))
    g.click('[data-back]');g.click('[data-tab=trails]');g.click('[data-max=mine]');print('saved:',g.inner_text('.bib').replace('\n',' '))
    # out of area, distance limits
    g=mk();g.evaluate("void(navigator.geolocation.getCurrentPosition=a=>a({coords:{latitude:-12.05,longitude:-77.03,accuracy:8}}))");g.click('[data-make]');g.wait_for_timeout(500);print('outside:',g.inner_text('.perr'));g.select_option('#from','puente');g.click('[data-make]');g.wait_for_selector('[data-other]');print(g.inner_text('.hero'))
    # free run then home
    g=mk();g.click('[data-free]');s=feed(g,steps(TR['loop'])[:500]);g.evaluate("document.querySelector('[data-home]').click()");g.wait_for_timeout(100);print('free home',st(g));
    # demos
    g=mk(1200,True);g.click('[data-tab=trails]');g.click('[data-open=coast]');g.wait_for_timeout(300);g.screenshot(path='sim/37.png');g.click('[data-preview]');g.wait_for_timeout(3000);print('demo',st(g))
    br.close()
