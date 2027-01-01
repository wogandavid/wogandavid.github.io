import numpy as np,json,re,os,sys
from PIL import Image
D='/tmp/mh/deb/x/usr/share/makehuman/data/';R='/tmp/mh/makehuman/data/'
def npz(p):return dict(np.load(p))
def groups(d):
    st=d['fgstr'].tobytes().decode();ix=list(d['fgidx'])+[len(st)];return [st[ix[i]:ix[i+1]] for i in range(len(ix)-1)]
B=npz(D+'3dobjs/base.npz');base=B['coord'].astype(float);gn=groups(B)
TC={}
def tgt(p):
    if p not in TC:
        a=np.zeros((len(base),3))
        for l in open(R+'targets/'+p+'.target'):
            q=l.split()
            if len(q)==4 and q[0].isdigit():
                if int(q[0])<len(a):a[int(q[0])]=[float(x) for x in q[1:]]
        TC[p]=a
    return TC[p]
W=json.load(open(D+'rigs/default_weights.mhw'))['weights'];SK=json.load(open(D+'rigs/default.mhskel'));BN=SK['bones'];J=SK['joints']
BONES=['hips','spine','chest','neck','head']+[b+s for s in 'LR' for b in('arm','fore','hand','fing','fin2','thum','thigh','shin','foot')]
PAR={'hips':None,'spine':'hips','chest':'spine','neck':'chest','head':'neck'}
for s in 'LR':PAR.update({'arm'+s:'chest','fore'+s:'arm'+s,'hand'+s:'fore'+s,'fing'+s:'hand'+s,'fin2'+s:'fing'+s,'thum'+s:'hand'+s,'thigh'+s:'hips','shin'+s:'thigh'+s,'foot'+s:'shin'+s})
HEADJ={'hips':'root','spine':'spine04','chest':'spine02','neck':'neck01','head':'head'}
for s in 'LR':HEADJ.update({'arm'+s:'upperarm01.'+s,'fore'+s:'lowerarm01.'+s,'hand'+s:'wrist.'+s,'fing'+s:'finger3-1.'+s,'fin2'+s:'finger3-2.'+s,'thum'+s:'finger1-1.'+s,'thigh'+s:'upperleg01.'+s,'shin'+s:'lowerleg01.'+s,'foot'+s:'foot.'+s})
def red(b):
    s=b[-1] if b[-2:] in('.L','.R') else ''
    for k,v in(('upperarm','arm'),('lowerarm','fore'),('wrist','hand'),('metacarpal','hand'),('finger1','thum'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','foot')):
        if b.startswith(k):return v+s
    if re.match(r'finger[2-5]-1',b):return 'fing'+s
    if re.match(r'finger[2-5]',b):return 'fin2'+s
    if b in('root','spine05','pelvis.L','pelvis.R'):return 'hips'
    if b in('spine04','spine03'):return 'spine'
    if b in('spine02','spine01') or b[:4] in('brea','clav','shou'):return 'chest'
    if b.startswith('neck'):return 'neck'
    return 'head'
BW=np.zeros((len(base),len(BONES)))
for b,l in W.items():
    i=BONES.index(red(b))
    for v,w in l:BW[v,i]+=w
BW/=np.maximum(BW.sum(1,keepdims=True),1e-9)
def clo(p):
    o={'v':[],'del':set(),'sc':{}};m=None
    for l in open(p):
        q=l.split()
        if l.startswith('#') or not q:
            continue
        if q[0] in('x_scale','y_scale','z_scale'):o['sc'][q[0][0]]=(int(q[1]),int(q[2]),float(q[3]));continue
        if q[0]=='verts':m='v';continue
        if q[0]=='delete_verts':m='d';continue
        if q[0][0].isalpha():m=None;continue
        if m!='d':
            if len(q)==1:o['v'].append((int(q[0]),)*3+(1,0,0,0,0,0))
            else:
                a=[float(x) for x in q];o['v'].append((int(a[0]),int(a[1]),int(a[2]),*a[3:9]) if len(a)>=9 else (int(a[0]),int(a[1]),int(a[2]),*a[3:6],0,0,0))
        if m=='d':
            i=0
            while i<len(q):
                if i+2<len(q) and q[i+1]=='-':o['del'].update(range(int(q[i]),int(q[i+2])+1));i+=3
                else:o['del'].add(int(q[i]));i+=1
    o['v']=np.array(o['v'],float);return o
def fit(o,X):
    v=o['v'];i=v[:,:3].astype(int);w=v[:,3:6];d=v[:,6:9].copy()
    for k,ax in(('x',0),('y',1),('z',2)):
        if k in o['sc']:a,b,den=o['sc'][k];d[:,ax]*=abs(X[a,ax]-X[b,ax])/den
    return (X[i]*w[:,:,None]).sum(1)+d
def cw(o):
    v=o['v'];i=v[:,:3].astype(int);w=np.abs(v[:,3:6])
    r=(BW[i]*w[:,:,None]).sum(1);return r/np.maximum(r.sum(1,keepdims=True),1e-9)
def find(d):
    p=D+d+'/';return p+[f for f in os.listdir(p) if f.endswith('.mhclo')][0]
AS='expression/units/asian/'
SHOCK={'mouth-open':1.6,'mouth-parling':.5,'eyebrows-left-up':1.5,'eyebrows-right-up':1.5,'eyebrows-left-inner-up':.6,'eyebrows-right-inner-up':.6,'eye-left-opened-up':1.7,'eye-right-opened-up':1.7,'nose-depression':.4}
DEAD={'eyebrows-left-down':.35,'eyebrows-right-down':.35,'mouth-depression':.35,'eye-left-slit':.25,'eye-right-slit':.25}
def emit(parts,name,mat,P,S,uv,fv,fu,w,keep=None,simp=1.,inflate=None):
    # split by (v,uv), quads->tris
    if keep is not None:fv,fu=fv[keep],fu[keep]
    key={};idx=[]
    for a,b in zip(fv,fu):
        q=[]
        for v,t in zip(a,b):
            k=(int(v),int(t));
            if k not in key:key[k]=len(key)
            q.append(key[k])
        idx+=[q[0],q[1],q[2]]
        if a[3]!=a[0]:idx+=[q[0],q[2],q[3]]
    V=np.array([k[0] for k in key]);U=np.array([k[1] for k in key])
    idx=np.array(idx).reshape(-1,3)
    def nor(X):
        n=np.zeros_like(X);f=fv if (fv[:,3]!=fv[:,0]).any() else fv
        a=X[f[:,0]];n_=np.cross(X[f[:,2]]-a,X[f[:,3]]-X[f[:,1]])
        for c in range(4):np.add.at(n,f[:,c],n_)
        return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    N=nor(P)
    if inflate is not None:P=P+N*inflate[:,None];S=S+N*inflate[:,None] if S is not None else None
    top=np.argsort(-w[V],1)[:,:4];tw=np.take_along_axis(w[V],top,1);tw/=tw.sum(1,keepdims=True)
    o={'name':name,'mat':mat,'simp':simp,'pos':P[V].round(5).ravel().tolist(),'nor':N[V].round(4).ravel().tolist(),'uv':(uv[U] if uv is not None else np.zeros((len(V),2))).round(5).ravel().tolist(),'si':top.ravel().tolist(),'sw':tw.round(4).ravel().tolist(),'idx':idx.ravel().tolist()}
    if S is not None and np.abs(S-P).max()>1e-4:o['mor']=(S-P)[V].round(5).ravel().tolist();o['mno']=(nor(S)-N)[V].round(4).ravel().tolist()
    parts.append(o)
def make(nm,g,age,bw,height='',heightv=0,cloth=None,hair=None,skin='',robe=None,bald=False,shoes='shoes03',mods={},race='asian',dead=DEAD,shock=SHOCK,allcloth=False,hairfit=1.0,brow='eyebrow001'):
    X=base+tgt(f'macrodetails/{race}-{g}-{age}')+tgt(f'macrodetails/universal-{g}-{age}-{bw}')
    if height:X=X+heightv*tgt(f'macrodetails/height/{g}-{age}-{bw}-{height}')
    for k,v in mods.items():X=X+v*tgt(k)
    Y=X.copy();Z=X.copy()
    for k,v in dead.items():Y+=v*tgt(AS+k)
    for k,v in shock.items():Z+=v*tgt(AS+k)
    # ground + metres
    ft=Y[13380:,1].min() if False else Y[:13380,1].min();
    sc=lambda A:(A-[0,ft,0])*.1
    Y,Z=sc(Y),sc(Z)
    parts=[];fv,fu,uv=B['fvert'].astype(int),B['fuvs'].astype(int),B['texco'];grp=np.array([gn[i] for i in B['group']])
    dom=BW.argmax(1);hide=np.zeros(len(base),bool);co=[]
    for c in ([cloth] if cloth else [])+([shoes] if shoes else []):
        o=clo(find('clothes/'+c));hide[list(o['del'])]=True;co.append((c,o))
    if robe:
        ok=np.isin(dom,[BONES.index(b) for b in BONES if b in('head','neck') or b[:4] in('hand','fing','fin2','thum') or (b[:4]=='foot' and not shoes)])
        sh=Y[J[BN['neck01']['head']]].mean(0)[1];hide|=~(ok|((dom==2)&(Y[:,1]>sh-.055)&(Y[:,2]>-.02)))
        fa=np.array([BW[:,BONES.index('fore'+s)] for s in'LR']).max(0);
        hide&=~((fa>.3)&(fa<.75))
    kb=(grp=='body')&~hide[fv].any(1)
    tp=find('teeth/teeth_base');m0=fit(clo(tp),Y).mean(0);m1=fit(clo(tp),Z).mean(0);bd=np.unique(fv[grp=='body']);q=bd[(abs(Y[bd,0])<.034)&(abs(Y[bd,1]-m0[1])<.032)&(Y[bd,2]>m0[2]-.05)]
    c=np.round(Y[q][:,:2]/.004).astype(int);zm={}
    for (a,b),z in zip(map(tuple,c),Y[q,2]):
        for i in(-1,0,1):
            for j in(-1,0,1):zm[a+i,b+j]=max(zm.get((a+i,b+j),-9),z)
    inn=q[[Y[v,2]<zm[tuple(k)]-.009 for v,k in zip(q,c)]];print('inner',len(inn),len(q))
    Z[inn]=m1+(Z[inn]-m1)*[.62,.8,.8]+[0,.004,-.012]
    emit(parts,'skin','skin',Y,Z,uv,fv,fu,BW,kb,.62)
    for nme,mat,d,s in [('eyes','eye','eyes/low-poly',1),('brow','brow','eyebrows/'+brow,1),('lash','lash','eyelashes/eyelashes01',1)]:
        o=clo(find(d));c=npz(find(d)[:-6]+'.npz');P,S=fit(o,Y),fit(o,Z)
        if nme=='eyes':
            EY=[[*((P[sd].max(0)+P[sd].min(0))/2).round(5).tolist(),float(np.ptp(P[sd][:,1])/2)] for sd in(P[:,0]>0,P[:,0]<0)];continue
        if nme in('teeth','tongue'):
            m=S.mean(0);S=m+(S-m)*[.6,.95,.78]+[0,.003,-.012]
        emit(parts,nme,mat,P,S,c['texco'],c['fvert'].astype(int),c['fuvs'].astype(int),cw(o),None,s)
    for c,o in co:
        d=npz(find('clothes/'+c)[:-6]+'.npz');emit(parts,c,c,fit(o,Y),None,d['texco'],d['fvert'].astype(int),d['fuvs'].astype(int),cw(o),None,.55 if 'suit' in c else .35)
    if robe:
        fo=BW[:,[BONES.index('foreL'),BONES.index('foreR')]].sum(1);ar=BW[:,[BONES.index('armL'),BONES.index('armR')]].sum(1)
        inf=np.full(len(base),.012)+fo*.03+ar*.012
        kt=(grp=='helper-tights')&~(np.isin(dom[fv],[BONES.index(b) for b in BONES if b[:4] in('head','hand','fing','fin2','thum','foot')]).any(1))
        if robe=='body':inf[:]=.004
        emit(parts,'robe','robe',Y,None,None,fv,fu,BW,kt|((grp=='helper-skirt')&(robe!='body')),1,inf)
    if hair:
        o=clo(find('hair/'+hair));d=npz(find('hair/'+hair)[:-6]+'.npz');P=fit(o,Y)
        emit(parts,'hair',hair,P,None,d['texco'],d['fvert'].astype(int),d['fuvs'].astype(int),cw(o)*0+np.eye(len(BONES))[4],None,.6)
    jt=[(Y[J[BN[HEADJ[b]]['head']]].mean(0)).round(5).tolist() for b in BONES]
    tip={s:Y[J[BN['finger3-3.'+s]['tail']]].mean(0).round(5).tolist() for s in'LR'}
    json.dump({'name':nm,'skin':skin,'bones':BONES,'par':[BONES.index(PAR[b]) if PAR[b] else -1 for b in BONES],'jt':jt,'tip':tip,'eyes':EY,'parts':parts},open(f'raw/{nm}.json','w'))
    print(nm,[(p['name'],len(p['idx'])//3) for p in parts],'h',Y[:13380,1].max().round(2))
A='averagemuscle-averageweight'
make('dad','male','young',A,cloth='male_elegantsuit01',hair='short04',skin='ym')
make('boss','male','old','averagemuscle-maxweight',cloth='male_elegantsuit01',hair='short04',skin='om',mods={'head/head-fat-incr':.6},brow='eyebrow006')
make('lady','female','young',A,cloth='female_elegantsuit01',hair='ponytail01',skin='yf',brow='eyebrow009')
make('gran','female','old',A,robe='skirt',hair='ponytail01',skin='of',brow='eyebrow009',shoes=None)
make('kid','male','young','minmuscle-minweight',cloth='male_casualsuit05',hair='short03',skin='ym2',shoes='shoes05')
make('mom','female','young',A,cloth='female_casualsuit01',hair='ponytail01',skin='yf2',brow='eyebrow009')
make('bride','female','young','averagemuscle-minweight',robe='skirt',hair='long01',skin='yf',brow='eyebrow009',shoes=None)
make('monk','male','middle' if 0 else 'old',A,robe='skirt',skin='mm',shoes=None,brow='eyebrow006')
make('buddha','male','young','averagemuscle-maxweight',robe='body',skin='gold',shoes=None,mods={'head/head-round':1,'head/head-fat-incr':.8},dead={'eye-left-closure':.62,'eye-right-closure':.62,'mouth-corner-puller':.35})
