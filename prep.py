import sys,json,math,re;sys.path.insert(0,'/home/claude')
from load import ways,T
import networkx as nx
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def hs(s):
    h=0
    for c in s:h=(h*31+ord(c))%1000003
    return h
def dec(s):
    v=[];n=sh=0
    for c in s:
        d=A.index(c);n|=(d&31)<<sh;sh+=5
        if d<32:v.append(-(n+1)//2 if n&1 else n//2);n=sh=0
    a,b=-1213000,-7703000;o=[]
    for i in range(0,len(v)-1,2):a+=v[i];b+=v[i+1];o.append((a/1e5,b/1e5))
    return o
def enc(ps):
    a,b=-1213000,-7703000;s=''
    for p in ps:
        y,x=round(p[0]*1e5),round(p[1]*1e5)
        for v in(y-a,x-b):
            v=-2*v-1 if v<0 else 2*v
            while v>=32:s+=A[32+(v&31)];v>>=5
            s+=A[v]
        a,b=y,x
    return s
def hav(a,b):
    r=math.pi/180;return math.hypot((b[1]-a[1])*r*math.cos((a[0]+b[0])/2*r),(b[0]-a[0])*r)*6371000
base={};bad=0
for l in open('base.txt'):
    l=l.split()
    if len(l)==1:k=l[0];base[k]=[];continue
    if hs(l[0])!=int(l[1]):print('BAD',k,l[0][:30]);bad+=1
    else:base[k]+=l[0].split('.')
R={}
for l in open('routes.txt'):
    l=l.split()
    if ',' in l[-1]:k=l[0];R[k]={'m':int(l[1]),'legs':[],'e':[int(x) for x in l[2].split(',')]};continue
    if hs(l[0])!=int(l[1]):print('BAD',k,l[0][:30]);bad+=1
    R[k]['legs'].append(l[0])
for k,r in R.items():
    d=[dec(x) for x in r['legs']];ln=[round(sum(hav(p[i],p[i+1]) for i in range(len(p)-1))) for p in d]
    print(k,ln,r['e'],'joins',[round(hav(d[i][-1],d[i+1][0]),1) for i in range(len(d)-1)])
# centre
C=dict(footway=1,pedestrian=1,living_street=1.1,steps=1.5,residential=1.35,service=1.7,tertiary=1.6,secondary=1.9,primary=2.3,corridor=9)
G=nx.Graph();W=list(ways());maj=[];mnr=[]
for w in W:
    p=[tuple(reversed(T.transform(*c[:2]))) for c in w['geom'].coords];q=[tuple(round(v,6) for v in x) for x in p]
    if w['highway']=='corridor' or w['name']=='Escalera de Honor':continue
    for a,b in zip(q,q[1:]):
        d=hav(a,b);G.add_edge(a,b,w=d*C[w['highway']],d=d,n=w['name'] or w['highway'])
    g=w['geom'].simplify(3);s=enc([tuple(reversed(T.transform(*c[:2]))) for c in g.coords])
    if w['highway'] in('primary','secondary','tertiary'):maj.append(s)
    elif w['highway'] in('residential','living_street','pedestrian','service'):mnr.append(s)
big=max(nx.connected_components(G),key=len)
pts=[(-12.05165,-77.03463),(-12.04815,-77.03290),(-12.04591,-77.03062),(-12.04455,-77.03194),(-12.04442,-77.02876),(-12.04530,-77.02743),(-12.04442,-77.02631),(-12.04761,-77.02611),(-12.04860,-77.02943),(-12.05165,-77.03463)]
nr=[min(big,key=lambda n:hav(n,p)) for p in pts]
print('snap',[round(hav(a,b)) for a,b in zip(nr,pts)])
legs=[];L=[]
for a,b in zip(nr,nr[1:]):
    p=nx.shortest_path(G,a,b,weight='w');L.append(round(sum(G[x][y]['d'] for x,y in zip(p,p[1:]))));legs.append(enc(p))
    ns=[];[ns.append(G[x][y]['n']) for x,y in zip(p,p[1:]) if not ns or ns[-1]!=G[x][y]['n']];print(L[-1],ns)
    for x,y in zip(p,p[1:]):G[x][y]['w']*=1.8
R['centro']={'m':sum(L),'legs':legs};print('centro',sum(L),'bad',bad)
base['major']+=maj;base['minor']+=mnr
json.dump({'base':{k:'.'.join(v) for k,v in base.items()},'routes':{k:{'m':r['m'],'legs':r['legs']} for k,r in R.items()}},open('data.json','w'))
