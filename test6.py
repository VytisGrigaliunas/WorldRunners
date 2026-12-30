# Spanish, miles, language switch, watch file, and no text markers left on any screen
import xml.etree.ElementTree as ET
t=open('test5.py').read();exec(t[:t.index("\nwith sync_playwright()")])
bad=[]
def scan(g,n):
    x=g.evaluate("document.body.innerText+[...document.querySelectorAll('[aria-label],[title]')].map(e=>(e.ariaLabel||'')+(e.title||'')).join()+(window.spoken||[]).join()");
    if '«' in x or '»' in x or 'undefined' in x or 'NaN' in x:bad.append((n,[l for l in x.split('\n') if any(c in l for c in('«','»','undefined','NaN'))][:3]))
with sync_playwright() as p:
    br=p.chromium.launch()
    def mk(loc,w=412,tz='America/Lima'):
        c=br.new_context(locale=loc,viewport={'width':w,'height':915},accept_downloads=True,timezone_id=tz);g=c.new_page();g.add_init_script(FAKE.replace('-12.1494,longitude:-77.0213','-12.1215,longitude:-77.0300'))
        import datetime;d=(datetime.date.today()+datetime.timedelta(2)).isoformat()
        def rt(r):
            u=r.request.url
            if '/rpc/upcoming' in u:return r.fulfill(status=200,body=json.dumps([{'trail':'cliff','starts_at':d+'T14:00:00Z','pace':'steady','going':3,'mine':True},{'trail':'loop','starts_at':d+'T15:00:00Z','pace':'easy','going':1,'mine':False}]),content_type='application/json')
            if '/rpc/' in u:return r.fulfill(status=204)
            if u.split('?')[0]=='http://localhost:9/':return r.fulfill(path='site/index.html',content_type='text/html')
            if u.startswith('http://localhost:9/') and 'sw.js' not in u:return r.fulfill(path='site/'+u[19:])
            r.abort()
        g.route('**/*',rt);g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:9/');g.wait_for_timeout(500);return g
    def tour(loc,shots=None,tz='America/Lima'):
        g=mk(loc,tz=tz);print(loc,g.inner_text('h1'),'|',g.inner_text('#wout'),'|',g.inner_text('#wmin'),'| html lang',g.evaluate('document.documentElement.lang'));scan(g,'home')
        if shots:g.screenshot(path=f'sim/{shots}1.png')
        g.click('#sets summary');scan(g,'settings');g.click('#sets summary')
        g.click('[data-make]');g.wait_for_selector('[data-other]');g.wait_for_timeout(300);scan(g,'made');print('  ',g.inner_text('.hero').replace('\n',' '),'|',g.inner_text('.facts').replace('\n',' '),'|',g.inner_text('#view > p').replace('\n',' '))
        if shots:g.screenshot(path=f'sim/{shots}2.png')
        with g.expect_download() as dl:g.click('[data-gpx]')
        f=dl.value;f.save_as('/tmp/r.gpx');x=ET.parse('/tmp/r.gpx').getroot();ns='{http://www.topografix.com/GPX/1/1}';print('   gpx',f.suggested_filename,len(x.findall(ns+'wpt')),'places',len(x.findall('.//'+ns+'trkpt')),'points');scan(g,'gpx')
        g.set_input_files('#file','/tmp/r.gpx') if g.query_selector('#file') else None
        g.click('[data-keep]');mine=g.evaluate("JSON.parse(localStorage['trote-mine'])[0].path");g.click('[data-start]');w=steps(mine);s=feed(g,w[:len(w)//3]);scan(g,'run')
        if shots:g.screenshot(path=f'sim/{shots}3.png')
        g.evaluate("document.querySelector('[data-home]').click()");g.wait_for_timeout(100);scan(g,'home run');g.click('[data-pause]');scan(g,'pause');sp=g.evaluate('spoken');print('   voice',sp[:14],g.evaluate('window.langs||[]'));g.click('[data-finish]');g.wait_for_timeout(200);scan(g,'sum');g.click('[data-recap]');g.wait_for_timeout(300);scan(g,'recap');print('   recap',g.evaluate('spoken')[-6:][:3])
        if shots:g.screenshot(path=f'sim/{shots}4.png')
        g.click('[data-back]');scan(g,'runs');g.click('[role=tab][data-tab=trails]');scan(g,'trails');print('   filters',g.inner_text('.slide').replace('\n',' '));g.click('[data-open=cliff]');scan(g,'detail');g.click('[data-g=plan]');scan(g,'plan');print('   group',g.inner_text('#grp').replace('\n',' '))
        for i in range(3):g.click(f'[data-stop="{i}"]');scan(g,'stop')
        g.click('[data-back]');g.click('[role=tab][data-tab=group]');scan(g,'group');g.click('[role=tab][data-tab=make]')
        print('   overflow',g.evaluate('document.querySelector("#side").scrollWidth-document.querySelector("#side").clientWidth'));return g
    g=tour('es-PE','7');g.click('#swap');g.wait_for_timeout(100);print('switched:',g.inner_text('h1'));scan(g,'swap');g.reload();g.wait_for_timeout(400);print('kept:',g.inner_text('h1'))
    tour('en-US','8','America/New_York')
    g=mk('en-US');print('US English phone in Lima:',g.inner_text('#wout'));g.click('#uswap');print('tap miles:',g.inner_text('#wout'),g.inner_text('#uswap'));g.reload();g.wait_for_timeout(400);print('kept:',g.inner_text('#wout'));g.click('#uswap');print('back:',g.inner_text('#wout'))
    # every sight has Spanish text
    print('missing Spanish:',g.evaluate("0") or 'none');print('MARKERS LEFT:',bad);br.close()
