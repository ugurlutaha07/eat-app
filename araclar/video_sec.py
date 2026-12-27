import json,sys,re,urllib.request,urllib.parse,urllib.error
from concurrent.futures import ThreadPoolExecutor
H=sys.argv[1]
def sade(s): return s.lower().replace('i̇','i').translate(str.maketrans('çğıöşüâî','cgiosuai'))
def izin(v):
    try: urllib.request.urlopen('https://www.youtube.com/oembed?format=json&url='+urllib.parse.quote('https://www.youtube.com/watch?v='+v),timeout=15); return True
    except urllib.error.HTTPError: return False
    except Exception: return None
def sec(l):
    k,_,ad,*_x=l.strip().split('|'); L=json.load(open(f'{H}/{k}.video.json')); kel=[w[:5] for w in sade(ad).split() if len(w)>3 and w not in('corbasi','salatasi','tatlisi','yemegi','usulu','firinda','zeytinyagli','kebabi')] or [sade(ad)[:5]]
    a=[x for x in L if len(x)==5 and x[1].isdigit() and re.match(r'^\d+',x[2]) and 80<=float(x[2])<=1500]
    def p(x):
        t=sade(x[4]); return (all(w in t for w in kel)*3+any(w in t for w in kel)*3)-(6 if re.search(r'\b(recipe|how to|make|soup|turkish|with|the|easy)\b',t) else 0)-(3 if 'asmr' in t else 0)+min(3,int(x[1])/2e6)
    for x in sorted(a,key=lambda x:-p(x)):
        if izin(x[0]): return k,[x[0],x[3]],x[4],int(x[1]),p(x)
    return k,None,'',0,0
R=list(ThreadPoolExecutor(6).map(sec,open('yemekler.txt')))
json.dump({k:v for k,v,*_ in R if v},open('veri/videolar.json','w'),ensure_ascii=False,indent=0)
print(sum(1 for r in R if r[1]))
for k,v,t,n,p in R:
    if p<4: print(k,'|',v and v[1],'|',t[:80],n)
