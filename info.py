import json
def hs(s):
    h=0
    for c in s:h=(h*31+ord(c))%1000003
    return h
d=json.load(open('data.json'));L=[]
for l in open('centro.txt'):
    a,b=l.split();assert hs(a)==int(b),a;L.append(a)
d['routes']['centro']={'m':4131,'legs':L}
x=open('info.txt').read().split('\n')
for i in range(0,len(x)-2,3):
    r=d['routes'][x[i]]
    r['ev']=[[int(p[0]),p[1][0],int(p[1][1]),p[2]] for p in (q.split(':') for q in x[i+1].split('; ') if q)]
    r['nm']=[[int(q.split(':')[0]),q.split(':')[1]] for q in x[i+2].split('; ')]
json.dump(d,open('data.json','w'),ensure_ascii=False)
print({k:(len(r['ev']),sum(e[1]=='L' for e in r['ev']),sum(1 for n in r['nm'] if n[1]=='#steps')) for k,r in d['routes'].items()})
