"""从 build/ 里的文本源生成 data-*.js、en-*.js、lib/geo.js。用法: python3 build.py <含 Natural Earth geojson 的文件夹（可省略，省略则保留现有 lib/geo.js）>"""
import json, sys, os, math, re, shutil
import maps as M
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.dirname(here)
J=lambda o: json.dumps(o, ensure_ascii=False, separators=(',',':'))
def lines(f): return [l.rstrip('\n') for l in open(os.path.join(here,f),encoding='utf-8') if l.strip()]
def W(name, body): open(os.path.join(out,name),'w',encoding='utf-8').write(body)
def wjs(name, d): W(name, ''.join(f'window.{k}={J(v)};\n' for k,v in d.items()))
def wen(name, d): W(name, 'var EN = window.EN = window.EN || {};\n'+''.join(f'EN.{k}={J(v)};\n' for k,v in d.items()))
num=lambda s: int(s) if s.strip() else None

GROUPS=[('pre','史前','Prehistory','#8c6a2f'),('early','早期王国与城邦','Early kingdoms and city states','#0f766e'),('north','素可泰、兰纳与各邦','Sukhothai, Lan Na and other states','#c2410c'),
 ('ayu','阿瑜陀耶王国','The Ayutthaya Kingdom','#9f1239'),('bkk','吞武里与曼谷王朝','Thonburi and Bangkok','#1d4ed8'),('con','立宪时代（1932年至今）','Constitutional era, 1932 to today','#6b4c9a')]
# 时期
L=lines('periods.txt'); PER=[]; EP={}
for i in range(0,len(L),5):
    a=L[i].split('|'); assert len(a)==16, a
    pid,g,fl,s,e,n,full,en,enfull,cap,ecap,f,ef,l,el,q=a
    d,de=L[i+1],L[i+2]; h,he=L[i+3].split(';'),L[i+4].split(';'); assert len(h)==len(he),pid
    PER.append(dict(id=pid,n=n,full=full,en=en,s=int(s),e=num(e),approx=int('a' in fl),period=int('p' in fl),g=g,cap=cap,f=f,l=l,d=d,h=h,q=q))
    EP[pid]=dict(n=en,full=enfull,cap=ecap,f=ef,l=el,d=de,h=he)
PIDS={p['id'] for p in PER}
wjs('data-periods.js',{'GROUPS':[dict(id=g,n=z,c=c) for g,z,e,c in GROUPS],'PER':PER}); wen('en-periods.js',{'GROUPS':{g:e for g,z,e,c in GROUPS},'PER':EP})
# 君主
RUL={}; ER={}; p=None
for l in lines('rulers.txt'):
    if l[0]=='@': p=l[1:]; assert p in PIDS,p; continue
    a=l.split('|'); t,en,s,e,z,en_note=a[:6]; ap=0; b=dd=None
    for x in a[6:]:
        if x=='a': ap=1
        elif x.startswith('b'): b=int(x[1:])
        elif x.startswith('d'): dd=int(x[1:])
    s=int(s); e=num(e)
    
    RUL.setdefault(p,[]).append([t,en,s,e,z,ap,t.split('（')[0].split('·')[0],b,dd]); ER.setdefault(p,[]).append([en,en_note])
wjs('data-rulers.js',{'RUL':RUL}); wen('en-rulers.js',{'RUL':ER})
# 总理
PARTIES={'ind':('无党派','Independent','#8a8172'),'ppl':('人民党（1932）及盟友','People’s Party (1932) and allies','#7c3aed'),'mil':('军方','Military','#4d5d2a'),'dem':('民主党','Democrat Party','#0ea5e9'),
 'sap':('社会行动党','Social Action Party','#d97706'),'chart':('泰国党','Chart Thai Party','#be185d'),'nap':('新希望党','New Aspiration Party','#15803d'),'trt':('泰爱泰党','Thai Rak Thai','#1e3a8a'),
 'ppp':('人民力量党','People’s Power Party','#7f1d1d'),'pt':('为泰党','Pheu Thai','#dc2626'),'bjt':('自豪泰党','Bhumjaithai','#1d4ed8')}
PM=[]; EPM=[]
for l in lines('presidents.txt'):
    no,n,en,pt,terms,b,dd,z,ze=l.split('|')
    PM.append([num(no),n,en,pt,[[x.split('~')[0], x.split('~')[1] or None] for x in terms.split(',')],num(b),num(dd),z,n.split('（')[0]]); EPM.append(ze)
wjs('data-pms.js',{'PARTIES':{k:dict(n=v[0],c=v[2]) for k,v in PARTIES.items()},'PM':PM,'PRES':[]}); wen('en-rulers.js',{'RUL':ER,'PM':EPM,'PRES':[],'PARTIES':{k:v[1] for k,v in PARTIES.items()}})
# 大事与地点
LOC={}
for l in lines('loc.txt'):
    k,z,lon,lat=l.split('|'); LOC[k]=[z,float(lon),float(lat)]
CATS=['政治','战争','宗教','文化','科技','经济','对外交流']; ECATS=['Politics','War','Religion','Culture','Science & Technology','Economy','Foreign Contacts']
EVT=[]; EE=[]
for l in lines('events.txt'):
    s,e,p,c,pl,t,te,d,de=l.split('|'); assert p in PIDS,p; assert not pl or pl in LOC,pl
    EVT.append([int(s),num(e),t,p,CATS[int(c)],d,t.strip('《》'),pl]); EE.append([te,de])
wjs('data-events.js',{'CATS':CATS,'EVT':EVT}); wjs('data-loc.js',{'LOC':LOC})
LAWCATS=['王权与宪政','官制与行政','宗教','司法','土地与经济','社会与教育','条约与对外']
ELC=['Crown & constitution','Government','Religion','Justice','Land & economy','Society & education','Treaties']
LAWS=[]; EL=[]
for l in lines('laws.txt'):
    y,t,en,c,p,d,de=l.split('|'); assert p in PIDS,p
    LAWS.append([int(y),t,en,LAWCATS[int(c)],p,d,t.strip('《》')]); EL.append(de)
wjs('data-laws.js',{'LAWCATS':LAWCATS,'LAWS':LAWS}); wen('en-events.js',{'CATS':dict(zip(CATS,ECATS)),'LAWCATS':dict(zip(LAWCATS,ELC)),'EVT':EE,'LAWS':EL})
PCATS=['宗教与哲人','科学与学者','建筑与工程','作家与史家','艺术与娱乐','实业与改革','王后与将领','政治与社会','体育','外来人物']
EPC=['Religion & philosophy','Science & scholarship','Architecture','Writers & historians','Arts & entertainment','Business & reform','Queens & commanders','Politics & society','Sport','Visitors & foreigners']
PEOPLE=[]; EPE=[]
for l in lines('people.txt'):
    n,en,b,dd,c,p,d,de=l.split('|'); assert p in PIDS,p
    PEOPLE.append([n,en,num(b),num(dd),PCATS[int(c)],p,d,n]); EPE.append(de)
o=sorted(range(len(PEOPLE)),key=lambda i:(PEOPLE[i][2] if PEOPLE[i][2] is not None else (PEOPLE[i][3]-50 if PEOPLE[i][3] is not None else next(x['s'] for x in PER if x['id']==PEOPLE[i][5])),i))
wjs('data-people.js',{'PCATS':PCATS,'PEOPLE':[PEOPLE[i] for i in o]}); wen('en-people.js',{'PCATS':dict(zip(PCATS,EPC)),'PEOPLE':[EPE[i] for i in o]})
# 地名与地图
PL=[]; EPL=[]
for l in lines('places.txt'):
    old,orig,today,etoday,lon,lat,ids,d,de=l.split('|'); assert set(ids.split(','))<=PIDS,ids
    PL.append([old,orig,today,etoday,float(lon),float(lat),ids,d]); EPL.append([orig,etoday,de])
LINES={k:dict(n=v[0],c=v[2],pts=v[3]) for k,v in M.LINES.items()}
MAPS=[]; EM={}
for mid,n,t,per,year,d,de,areas,marks,ln,pts in M.MAPS:
    assert per in PIDS and set(pts.split(','))<=PIDS, mid
    MAPS.append(dict(id=mid,n=n,t=t,per=per,year=year,d=d,areas=[a for a in areas],marks=marks,lines=ln,pts=pts,wide=1))
EMN={'m_800':('c. 800','Dvaravati, Haripunjaya and southern ports'),'m_1180':('c. 1180','Angkor at its height'),'m_1300':('c. 1300','Sukhothai, Lan Na and Lavo'),'m_1480':('c. 1480','Ayutthaya against Lan Na'),'m_1600':('c. 1600','The age of Naresuan'),'m_1685':('c. 1685','King Narai and sea trade'),'m_1775':('c. 1775','Thonburi reunifies Siam'),'m_1830':('c. 1830',"Bangkok's sphere"),'m_1909':('1893–1909','Cessions and borders'),'m_1943':('1941–45','The Second World War'),'m_now':('Today','Thailand and its neighbours')}
for m,row in zip(MAPS,M.MAPS): EM[m['id']]=dict(n=EMN[m['id']][0],t=EMN[m['id']][1],d=row[6])
wjs('data-places.js',{'PL':PL,'LINES':LINES,'MAPS':MAPS}); wen('en-places.js',{'PL':EPL,'LINES':{k:v[1] for k,v in M.LINES.items()},'MAPS':EM})
def jarr(f,key):
    s=open(os.path.join(out,'..','india-history',f),encoding='utf-8').read(); i=s.index('[',s.index(key)); return json.JSONDecoder().raw_decode(s[i:])[0]
WREG=jarr('data-world.js','window.WREG'); W0=jarr('data-world.js','window.WORLD'); E0=jarr('en-world.js','EN.WORLD=' if 'EN.WORLD=' in open(os.path.join(out,'..','india-history','en-world.js'),encoding='utf-8').read() else 'EN.WORLD'); EWR=['China','Southeast Asia','Rest of Asia','Europe','Middle East & Africa','Americas','Global']
assert len(W0)==len(E0)
pairs=[(w,t) for w,t in zip(W0,E0) if not ('素可泰' in w[2])]
for l in lines('world.txt'):
    y,r,t,q,te=l.split('|'); pairs.append(([int(y),WREG[int(r)],t,q],te))
pairs.sort(key=lambda x:x[0][0])
WORLD=[p[0] for p in pairs]; EWD=[p[1] for p in pairs]
wjs('data-world.js',{'WREG':WREG,'WORLD':WORLD}); wen('en-world.js',{'WREG':dict(zip(WREG,EWR)),'WORLD':EWD})
# 故事
L=lines('stories.txt'); ST=[]; i=0
while i<len(L):
    a=L[i].split('|'); sid,p,y,leg,zh,en,ppl,q,qen=a; i+=1
    body=[]
    while i<len(L) and L[i][0]!='=': body.append(L[i]); i+=1
    assert len(body)==4 and p in PIDS, sid
    ST.append(dict(id=sid[1:],p=p,y=int(y),zh=zh,en=en,tzh='\n\n'.join(body[:2]),ten='\n\n'.join(body[2:]),legend=leg=='1',people=[x for x in ppl.split(',') if x],q=q,qen=qen))
wjs('data-stories.js',{'STORIES':ST})
G=[]
for gid,zh,en,dzh,den,nodes,edges in M.GRAPHS:
    ids={n[0] for n in nodes}; assert all(a in ids and b in ids for a,b,*_ in edges),gid
    G.append(dict(id=gid,zh=zh,en=en,dzh=dzh,den=den,nodes=[dict(id=n[0],x=n[1],y=n[2],zh=n[3],en=n[4],szh=n[5],sen=n[6],k='m' if n[7] else 'p') for n in nodes],edges=[dict(a=a,b=b,t=t,zh=z,en=e) for a,b,t,z,e in edges]))
wjs('data-graphs.js',{'GRAPHS':G})
assert all(m[0] in PIDS for m in M.MEDIA)
wjs('data-media.js',{'MEDIA':[list(m) for m in M.MEDIA]})
shutil.copy(os.path.join(out,'..','india-history','data-china.js'), os.path.join(out,'data-china.js'))
# 底图（需要 world-atlas 的 countries-50m.json）
if len(sys.argv)>1:
    T=json.load(open(sys.argv[1],encoding='utf-8')); sc,tr=T['transform']['scale'],T['transform']['translate']
    arcs=[]
    for arc in T['arcs']:
        x=y=0; pts=[]
        for dx,dy in arc: x+=dx; y+=dy; pts.append((x*sc[0]+tr[0], y*sc[1]+tr[1]))
        arcs.append(pts)
    def ring(ids):
        r=[]
        for i in ids:
            a=arcs[i] if i>=0 else arcs[~i][::-1]
            r+=a[1:] if r else a
        return r
    MINLON,MAXLON,MINLAT,MAXLAT,K=92,110,3,22.5,0.97
    PX=lambda lon,lat: (round((lon-MINLON)*K*30,1), round((MAXLAT-lat)*30,1))
    def clip(r):
        for ax,v,keep in ((0,MINLON,1),(0,MAXLON,-1),(1,MINLAT,1),(1,MAXLAT,-1)):
            res=[]
            for i,cur in enumerate(r):
                prv=r[i-1]; ci=(cur[ax]-v)*keep>=0; pi=(prv[ax]-v)*keep>=0
                if ci!=pi:
                    t=(v-prv[ax])/(cur[ax]-prv[ax]); res.append((prv[0]+t*(cur[0]-prv[0]), prv[1]+t*(cur[1]-prv[1])))
                if ci: res.append(cur)
            r=res
            if not r: break
        return r
    def path(pts, close):
        q=[]
        for p in pts:
            x=PX(*p)
            if not q or abs(x[0]-q[-1][0])+abs(x[1]-q[-1][1])>.8: q.append(x)
        if len(q)<(3 if close else 2): return ''
        return 'M'+' '.join(f'{x:g},{y:g}' for x,y in q)+('Z' if close else '')
    P={}
    for g in T['objects']['countries']['geometries']:
        polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']] if g['type']=='Polygon' else []
        d=''.join(path(clip(ring(poly[0])),True) for poly in polys)
        if d: P[g['properties']['name']]=d
    riv=''.join(path(r,False) for r in M.RIVERS)
    os.makedirs(os.path.join(out,'lib'),exist_ok=True)
    W('lib/geo.js','// 底图：Natural Earth 1:50m 国家（公有领域，经 world-atlas）；河流为手绘示意。国界按原样，不代表任何立场\nwindow.GEO='+J(dict(k=K,w=PX(MAXLON,MAXLAT)[0],h=PX(MINLON,MINLAT)[1],minLon=MINLON,maxLat=MAXLAT,p=P,rivers=riv,disputed=''))+';\n')
print('periods',len(PER),'rulers',sum(map(len,RUL.values())),'pms',len(PM),'events',len(EVT),'laws',len(LAWS),'people',len(PEOPLE),'places',len(PL),'maps',len(MAPS),'world',len(WORLD),'stories',len(ST),'graphs',len(G),'videos',len(M.MEDIA))
