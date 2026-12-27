# veri/*.txt + seçilen fotoğraf ve videolar -> public/arsiv/arsiv.json
import json,os,sys,time
B=os.path.dirname(os.path.abspath(__file__)); V=B+'/veri/'; P=B+'/../public/arsiv/'
M={}
for l in open(V+'malzemeler.txt'):
    if l.startswith('#') or not l.strip(): continue
    k,ad,r,n,o,_=l.strip().split('|'); M[k]=dict(ad=ad,r=r,n=[float(x) for x in n.split(',')],o=[[x.rsplit('=',1)[0],float(x.rsplit('=',1)[1])] for x in o.split(';') if x])
AD={}; 
for l in open(B+'/yemekler.txt'): k,kat,ad,*_=l.strip().split('|'); AD[k]=(kat,ad)
video=json.load(open(V+'videolar.json')) if os.path.exists(V+'videolar.json') else {}
# Kapak görselinin yatay odağı (yüzde); verilmezse 54
KONUM=json.load(open(V+'konum.json')) if os.path.exists(V+'konum.json') else {}
T=[]; hata=[]
for d in ('t1','t2','t3','t4'):
    t=None
    for l in open(V+d+'.txt'):
        l=l.rstrip('\n')
        if l.startswith('#') or not l: continue
        if l[0]=='@':
            k,kisi,hz,ps,et,ack=l[1:].split('|'); kat,ad=AD[k]; t=dict(id=k,ad=ad,kat=kat,kisi=int(kisi),hz=int(hz),ps=int(ps),et=[x for x in et.split(',') if x],ack=ack,m=[],adim=[]); T.append(t)
            if k in video: t['v'],t['vk']=video[k][:2]; t.update({'p':KONUM[k]} if k in KONUM else {})
        elif l[0]=='>':
            s=l[1:].strip(); dk=0
            if s.endswith(']'): s,dk=s[:-1].rsplit('[',1); dk=int(dk); s=s.strip()
            t['adim'].append([s,dk])
        else:
            for x in l.split(','):
                a,g=x.rstrip('?').split('=')
                if a not in M: hata.append((t['id'],a))
                t['m'].append([a,float(g)])
print('tarif',len(T),'tatlı',sum(t['kat']=='tatli' for t in T),'video',sum('v' in t for t in T))
if hata: print('BİLİNMEYEN MALZEME',hata)
print('tarifi yazılmamış:',[k for k in AD if k not in {t['id'] for t in T}])
for t in T:
    k=sum(M[a]['n'][0]*g/100 for a,g in t['m'] if a in M)/t['kisi']; t_=t['kat']
    lim={'corba':(60,420),'ana':(150,900),'pilav':(150,850),'salata':(40,420),'tatli':(100,620),'hamur':(200,720),'kahvalti':(150,600),'icecek':(20,260)}[t_]
    if not lim[0]<=k<=lim[1]: print('kontrol et:',t['id'],round(k),'kcal')
os.makedirs(P,exist_ok=True); json.dump(dict(v=int(time.time()),malzemeler=M,tarifler=T),open(P+'arsiv.json','w'),ensure_ascii=False,separators=(',',':'))
