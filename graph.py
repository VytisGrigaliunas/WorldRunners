# Builds graph.json: the streets and paths that can be used to make running loops (Miraflores, San Isidro, Barranco).
# Streets: OpenStreetMap through github.com/rodrigolopezu/road-network-extraction-lima-osmnx. Paths: this app's own trails.
import csv,json,math,re
import networkx as nx
from shapely.geometry import shape,Point,LineString
from shapely.ops import unary_union
src=open('prep.py').read();exec(src[src.index("A='"):src.index('base={}')])
R=lambda y,x:(round(y,5),round(x,5))
D=json.load(open('../ext/data-peru-geojson-datasets/lima_callao_distritos.geojson'))['features']
area=unary_union([shape(f['geometry']) for f in D if f['properties']['distrito'] in('MIRAFLORES','BARRANCO','SAN ISIDRO')]).buffer(.0006)
CL={'residential':'r','living_street':'r','unclassified':'r','tertiary':'t','secondary':'s','primary':'p',"['living_street', 'residential']":'r'}
G=nx.Graph();sig=set()
N={d['osmid']:d for d in csv.DictReader(open('../ext/rodrigo/nodos.csv'))}
for d in N.values():
    if d['highway']=='traffic_signals' or (d['highway']=='crossing' and 'sig' in d['railway']):sig.add(R(float(d['y']),float(d['x'])))
for d in csv.DictReader(open('../ext/rodrigo/aristas.csv')):
    c=CL.get(d['highway']);n=d['name']
    if n.startswith('['):n=re.findall(r"['\"](.*?)['\"][,\]]",n)[0]
    if not c or d['tunnel'] or (c!='r' and re.match('Bajada',n)):continue
    P=[R(*map(float,reversed(p.split()))) for p in d['geometry'][12:-1].split(', ')]
    if not all(area.contains(Point(p[1],p[0])) for p in P):continue
    for a,b in zip(P,P[1:]):
        if a!=b:G.add_edge(a,b,c=c,n=n)
streets=set(G)
J=json.load(open('data-v2.json'))['routes']
for k,r in J.items():
    if k=='centro':continue
    P=[]
    for l in r['legs']:P+=dec(l)[1 if P else 0:]
    P=[R(*p) for p in P];m=0;tot=sum(hav(a,b) for a,b in zip(P,P[1:]));f=r['m']/tot
    print(k,len(P),'shared with streets',sum(p in streets for p in P))
    for a,b in zip(P,P[1:]):
        h=hav(a,b)*f;nm=[x[1] for x in r['nm'] if x[0]<=m+h/2+1][-1];m+=h
        if a!=b and not G.has_edge(a,b):G.add_edge(a,b,c='x' if nm=='#steps' else 'f',n='' if nm[:1]=='#' else nm)
    for e in r['ev']:
        if e[1]=='L':
            q=0;best=(1e9,None)
            for a,b in zip(P,P[1:]):
                q+=hav(a,b)*f;best=min(best,(abs(q-e[0]),b))
            sig.add(best[1])
# join path vertices that lie on a street without sharing a point with it
big=max(nx.connected_components(G),key=len);print('parts',sorted(map(len,nx.connected_components(G)),reverse=True)[:6])
for comp in [c for c in nx.connected_components(G) if c is not big and len(c)>0 and any(G[a][b]['c'] in 'fx' for a in c for b in G[a])]:
    a,b=min(((a,b) for a in comp for b in big if abs(a[0]-b[0])<.0006 and abs(a[1]-b[1])<.0006),key=lambda q:hav(*q),default=(0,0))
    if a and hav(a,b)<45:G.add_edge(a,b,c='f',n='')
G=G.subgraph(max(nx.connected_components(G),key=len)).copy()
# a path that crosses a street next to its traffic lights has lights too
streetsig=[x for x in sig if x in streets]
for n in list(G):
    k={G[n][x]['c'] for x in G[n]}
    if k&{'f','x'} and k&set('rtsp') and any(abs(n[0]-x[0])<.0004 and hav(n,x)<22 for x in streetsig):sig.add(n)
# drop dead ends shorter than 60 m? keep: they may lead to a hotel.
keep={n for n in G if G.degree(n)!=2 or n in sig or len({(G[n][x]['c'],G[n][x]['n']) for x in G[n]})>1}
for la,lo in re.findall(r"^\w+:\['[^']*',(-[\d.]+),(-[\d.]+),",open('src.html').read(),re.M):
    p=(float(la),float(lo));b=min(G,key=lambda n:hav(n,p));print('sight',round(hav(b,p)),end=' ') if hav(b,p)<5000 else 0;keep.add(b) if hav(b,p)<60 else 0
names=[''];E=[];seen=set();tot=0
for n in keep:
    for x in G[n]:
        if (n,x) in seen:continue
        p=[n,x];e=G[n][x]
        while p[-1] not in keep:p.append(next(y for y in G[p[-1]] if y!=p[-2]))
        seen|={(p[0],p[1]),(p[-1],p[-2])}
        if p[0]==p[-1]:continue
        if e['n'] not in names:names.append(e['n'])
        tot+=sum(hav(a,b) for a,b in zip(p,p[1:]))
        q=[p[0]]+[c for c in ([(y,x) for x,y in LineString([(b,a) for a,b in p]).simplify(.00005).coords][1:-1] if len(p)>2 else [])]+[p[-1]]
        E.append(e['c']+str(names.index(e['n']))+':'+enc(q))
S=sorted(n for n in keep if n in sig)
out={'names':names,'edges':'.'.join(E),'lights':enc(S)}
json.dump(out,open('graph.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print('nodes',len(keep),'edges',len(E),'km',round(tot/1000),Counter(e[0] for e in E),'lights',len(S),'bytes',len(open('graph.json').read()))
