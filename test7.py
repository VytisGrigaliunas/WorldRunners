# Out-and-back routes, the guide view, and recordings used as good stretches
t=open('test5.py').read();exec(t[:t.index("\nwith sync_playwright()")])
with sync_playwright() as p:
    br=p.chromium.launch()
    def mk():
        c=br.new_context(locale='en-GB',viewport={'width':412,'height':800},accept_downloads=True,timezone_id='America/Lima');g=c.new_page();g.add_init_script(FAKE.replace('-12.1494,longitude:-77.0213','-12.1317,longitude:-77.0304'))
        def rt(r):
            u=r.request.url
            if '/rpc/' in u:return r.fulfill(status=200,body='[]',content_type='application/json')
            if u.split('?')[0]=='http://localhost:9/':return r.fulfill(path='site/index.html',content_type='text/html')
            if u.startswith('http://localhost:9/') and 'sw.js' not in u:return r.fulfill(path='site/'+u[19:])
            r.abort()
        g.route('**/*',rt);g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:9/');g.wait_for_timeout(400);return g
    for want in('5','8','12'):
        g=mk();g.fill('#want',want);g.click('[data-make]');g.wait_for_selector('[data-other]')
        for i in range(4):
            if 'Out and back' in g.inner_text('#view'):break
            g.click('[data-other]')
        assert 'Out and back' in g.inner_text('#view');g.click('[data-keep]');P=g.evaluate("JSON.parse(localStorage['trote-mine'])[0].path");g.click('[data-start]');w=steps(P);n=len(w)
        s=feed(g,w[:n//2-20]);print(want,'before the end:',g.inner_text('#turn').replace('\n',' / '));s=feed(g,w[n//2-20:n//2+60],s);print('   after it:',g.inner_text('#turn').replace('\n',' / '));feed(g,w[n//2+60:],s);rep(g,want+' km out and back');print('   turn said',[x for x in g.evaluate('spoken') if 'urn around' in x])
        g.click('[data-finish]');g.wait_for_timeout(200)
        with g.expect_download() as dl:g.click('[data-rec]')
        dl.value.save_as('/tmp/rec.gpx');print('   recording',open('/tmp/rec.gpx').read().count('<trkpt'),'points')
        g=mk();g.fill('#want',want);g.click('[data-free]') if 0 else None
    # turn back early
    g=mk();g.click('[data-make]');g.wait_for_selector('[data-other]')
    for i in range(4):
        if 'Out and back' in g.inner_text('#view'):break
        g.click('[data-other]')
    g.click('[data-keep]');P=g.evaluate("JSON.parse(localStorage['trote-mine'])[0].path");g.click('[data-start]');w=steps(P);k=len(w)//4;feed(g,w[:k]+w[:k][::-1]);rep(g,'turned back early')
    # drawing speed with a phone about 4 times slower
    g=mk();g.click('[role=tab][data-tab=trails]');g.click('[data-open=loop]');g.click('[data-start]');s=feed(g,walk('loop')[:200]);cd=g.context.new_cdp_session(g);cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    print('frames in 3 s while moving, slow phone:',g.evaluate("""async()=>{let n=0;const c=document.querySelector('#nav').getContext('2d'),f=c.fillText.bind(c);c.fillText=(s,...a)=>{if(s=='© OpenStreetMap')n++;f(s,...a)};const t=performance.now();let i=0;while(performance.now()-t<3000){gps(-12.1285-.00003*i,-77.0296,9000+i++);await new Promise(r=>setTimeout(r,250))}return n}"""))
    br.close()
