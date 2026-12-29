import json,subprocess,time
from playwright.sync_api import sync_playwright
SIG={'upcoming_runs':['p_member'],'join_run':['p_member','p_trail','p_starts_at','p_pace'],'leave_run':['p_member','p_trail','p_starts_at','p_pace']}
down=[False]
def rpc(f,b):
    a=','.join(f"{k} => '"+str(b[k]).replace("'","''")+"'" for k in SIG[f])
    q=f"set role anon; select coalesce(json_agg(x),'[]') from public.{f}({a}) x;" if f=='upcoming_runs' else f"set role anon; select public.{f}({a});"
    r=subprocess.run(['psql','-qAt','-c',q],capture_output=True,text=True)
    if r.returncode:return 400,json.dumps({'code':'P0001','message':r.stderr.split('ERROR:')[1].split('\n')[0].strip()})
    return (200,r.stdout) if f=='upcoming_runs' else (204,'')
CL='''window.claude={use:async n=>n=='user'?{id:async()=>'u1'}:{doc:p=>({get:async()=>{const d=DB[p.split('/')[1]];return{exists:!!d,data:()=>d}},set:async v=>{DB[p.split('/')[1]]=v}}),collection:()=>({get:async()=>({docs:Object.entries(DB).map(([id,d])=>({id,data:()=>d}))}),onSnapshot(){}})}};
window.DB={"example-1":{runs:["cliff|"+Date.parse(new Date(Date.now()+2*864e5).toISOString().slice(0,10)+"T09:00-05:00")+"|any","bad|x|y","<img>|1|any"]},"example-2":{runs:["cliff|"+Date.parse(new Date(Date.now()+2*864e5).toISOString().slice(0,10)+"T09:00-05:00")+"|any"]}};'''
with sync_playwright() as p:
    br=p.chromium.launch()
    def mk(tz='America/Lima',cfg=True,q='',host='http://localhost:9/',f='site/',w=412,init=None,dark=False):
        c=br.new_context(locale='en-GB',viewport={'width':w,'height':915},timezone_id=tz,color_scheme='dark' if dark else 'light');g=c.new_page()
        if init:g.add_init_script(init)
        def rt(r):
            u=r.request.url
            if '/rpc/' in u:
                if down[0]:return r.abort()
                s,b=rpc(u.split('/')[-1],r.request.post_data_json);return r.fulfill(status=s,body=b,content_type='application/json',headers={'access-control-allow-origin':'*'})
            if u.endswith('config.js') and cfg:return r.fulfill(body="window.TROTE={url:'http://localhost:9',key:'k'}",content_type='text/javascript')
            if 'leaflet' in u and u.endswith('.js'):r.fulfill(path='site/leaflet.js')
            elif 'leaflet' in u and u.endswith('.css'):r.fulfill(path='site/leaflet.css',content_type='text/css')
            elif u.split('?')[0]==host:r.fulfill(path=f+'index.html',content_type='text/html')
            elif u.startswith(host) and 'sw.js' not in u:r.fulfill(path='site/'+u[len(host):])
            else:r.abort()
        g.route('**/*',rt);g.on('pageerror',lambda e:print('ERR',e));g.goto(host+q);g.wait_for_timeout(700)
        if not q:g.click('[role=tab][data-tab=trails]')
        return g
    G=lambda g:g.inner_text('#grp').replace('\n',' / ')
    a=mk();a.click('[data-open=cliff]');print('A empty:',G(a))
    a.click('[data-g=plan]');a.fill('#pt','09:00');a.click('[data-g=pace][data-k=steady]');print('time kept',a.input_value('#pt'))
    a.locator('.plan').scroll_into_view_if_needed();a.wait_for_timeout(200);a.screenshot(path='20.png')
    a.fill('#pd','2020-01-01');a.click('[data-g=send]');print('past:',a.inner_text('#perr'))
    a.fill('#pd','');a.click('[data-g=send]');print('blank:',a.inner_text('#perr'))
    import datetime;d=(datetime.date.today()+datetime.timedelta(2)).isoformat();a.fill('#pd',d);a.click('[data-g=send]');a.wait_for_timeout(500);print('A:',G(a),'| form open',a.locator('.plan').count())
    a.screenshot(path='21.png');print('cal',a.get_attribute('.lnk','href')[:200])
    b=mk(tz='Europe/Madrid',q='?trail=cliff');print('B (Madrid, link):',b.inner_text('#view h1'),'|',G(b));b.click('[data-g=join]');b.wait_for_timeout(500);print('B joined:',G(b))
    b.click('[data-back]');print('card:',b.inner_text('[data-next=cliff]'));b.click('[data-tab=group]');print('B tab:',G(b))
    c=mk(q='?trail=cliff');print('C:',G(c));c.click('[data-back]');c.click('[data-tab=group]');c.click('[data-g=join]');c.wait_for_timeout(400);c.screenshot(path='22.png');c.click('.gname');print('name opens',c.inner_text('#view h1'))
    a.evaluate('document.dispatchEvent(new Event("visibilitychange"))');a.wait_for_timeout(400);print('A sees:',G(a))
    a.click('[data-g=leave]');a.wait_for_timeout(400);print('A left, others stay:',G(a))
    # same slot scheduled again merges
    a.click('[data-g=plan]');a.fill('#pd',d);a.fill('#pt','09:00');a.click('[data-g=pace][data-k=steady]');a.click('[data-g=send]');a.wait_for_timeout(400);print('A merges:',G(a))
    down[0]=True;b.click('[data-g=leave]');b.wait_for_timeout(400);print('offline leave:',G(b));e=mk(q='?trail=cliff');print('offline load:',G(e));down[0]=False;e.click('[data-g=again]');e.wait_for_timeout(400);print('retry:',G(e))
    # limit
    for i in range(11):s,m=rpc('join_run',{'p_member':'00000000-0000-0000-0000-000000000001','p_trail':'loop','p_starts_at':f'{d} {i+6:02}:00-05','p_pace':'any'})
    print('11th:',s,m);print('far',rpc('join_run',{'p_member':'00000000-0000-0000-0000-000000000002','p_trail':'loop','p_starts_at':'2030-01-01','p_pace':'any'}));print('bad',rpc('join_run',{'p_member':'00000000-0000-0000-0000-000000000002','p_trail':'<b>','p_starts_at':d,'p_pace':'any'}))
    # typing not disturbed by refresh
    e.click('[data-g=plan]');e.focus('#pt');e.evaluate('document.dispatchEvent(new Event("visibilitychange"))');e.wait_for_timeout(400);print('focus kept',e.evaluate('document.activeElement.id'))
    f=mk(cfg=False,q='?trail=loop');print('no db:',G(f));f.click('[data-g=plan]');f.click('[data-g=send]');f.wait_for_timeout(200);f.reload();f.wait_for_timeout(400);print('phone only:',G(f))
    h=mk(host='http://claude.localhost:9/',f='',init=CL,w=1200,dark=True);h.click('[data-open=cliff]');print('claude:',G(h));h.click('[data-g=join]');h.wait_for_timeout(300);print(G(h),h.evaluate('JSON.stringify(DB.u1)'));h.locator('.tog').scroll_into_view_if_needed();h.screenshot(path='23.png');h.click('[data-g=leave]');h.wait_for_timeout(300);print(G(h));h.click('[data-g=plan]');h.click('[data-g=send]');h.wait_for_timeout(300);print(G(h))
    print('overflow',[x.evaluate('document.querySelector("#side").scrollWidth-document.querySelector("#side").clientWidth') for x in(a,b,c)])
    br.close()
