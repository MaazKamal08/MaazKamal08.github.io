"""Maaz's machine. OUT=dir python machine.py W H SAMPLES FRAMES list|all     |  python machine.py export file.json"""
import sys,os,math,json,time,numpy as np
cl=lambda x,a=0.,b=1.:max(a,min(b,x))
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(cl((x-a)/(b-a)))
def Rz(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def Rx(a):c,s=math.cos(a),math.sin(a);return np.array([[1.,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1.,0],[-s,0,c]])
I=np.eye(3)
class P:
    """one primitive: a rounded plate w*h*d (local x,y,z), corner radius r, edge radius e"""
    def __init__(s):s.L=[]
    def add(s,m,c,w,h,d,r=.05,e=None,R=I,t0=0,n=5):
        r=min(r,w/2-1e-4,h/2-1e-4);e=min(r*.98,d*.49,.05 if e is None else e);s.L.append((m,np.array(c,float),w,h,d,r,e,R,t0,n))
    def cyl(s,m,p,q,r,t0=0,e=.03,n=9):
        p,q=np.array(p,float),np.array(q,float);v=q-p;l=np.linalg.norm(v);z=v/l;a=np.array([1.,0,0]) if abs(z[0])<.9 else np.array([0,1.,0]);x=np.cross(a,z);x/=np.linalg.norm(x);y=np.cross(z,x);s.add(m,(p+q)/2,2*r,2*r,l,r,e,np.stack([x,y,z],1),t0,n)
def mesh(w,h,d,r,e,n,k=2):
    pts=[];nr=[]
    for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for j in range(n+1):
            a=math.pi/2*(q+j/n);u=(math.cos(a),math.sin(a));pts.append((sx*(w/2-r),sy*(h/2-r)));nr.append(u)
    c=np.array(pts);u=np.array(nr);N=len(c);V=[];Q=[];F=[]
    prof=[(-math.pi/2*(1-j/k),-1) for j in range(k+1)]+[(math.pi/2*j/k,1) for j in range(k+1)]
    for a,sg in prof:
        V.append(np.c_[c+u*(r-e*(1-math.cos(a))),np.full(N,sg*(d/2-e)+e*math.sin(a))]);Q.append(np.c_[u*math.cos(a),np.full(N,math.sin(a))])
    i=np.arange(N);j=(i+1)%N
    for g in range(len(prof)-1):F.append(np.c_[g*N+i,g*N+j,(g+1)*N+j,(g+1)*N+i])
    o=len(prof)*N
    for sg,rg in((-1,0),(1,len(prof)-1)):
        V.append(V[rg]);Q.append(np.tile([0,0,sg],(N,1)));V.append([[0,0,sg*d/2]]);Q.append([[0,0,sg]]);a=np.arange(0,N,2);f=np.c_[np.full(len(a),o+N),o+a,o+a+1,o+(a+2)%N];F.append(f if sg>0 else f[:,::-1]);o+=N+1
    return np.concatenate(V),np.concatenate(Q),np.concatenate(F)
BZ=1.55            # belt surface height
X0,XE=-6.0,3.3     # belt start / end
HOP,RD,GT,ARM=-5.0,-2.3,.9,(4.75,1.25)
TR=[(4.0,-2.35),(5.45,-2.35),(6.75,-.9)]  # trays: mail, documents, chats
CAGE=(.9,-3.0)
def machine(p):
    B='blue';D='dark';Y='yel';S='steel';W='white'
    # belt
    for i,x in enumerate(np.linspace(X0+.4,XE-.4,5)):
        for y in(-.52,.52):p.add(S,(x,y,.72),.14,.14,1.44,.05,.02,t0=.15+.018*i);p.add(D,(x,y,.05),.32,.32,.1,.1,.03,t0=.15+.018*i)
        p.add(S,(x,0,.5),.09,1.0,.09,.03,.02,t0=.15+.018*i)
    for y in(-.62,.62):p.add(B,((X0+XE)/2,y,BZ-.12),XE-X0+.3,.14,.42,.06,.05,t0=.22);p.add(Y,((X0+XE)/2,y*1.125,BZ-.12),XE-X0-.5,.02,.07,.009,.005,t0=.24)
    for i,x in enumerate(np.linspace(X0+.12,XE-.12,24)):p.cyl(S,(x,-.55,BZ-.13),(x,.55,BZ-.13),.09,t0=.2+.003*i,n=5)
    p.add('belt',((X0+XE)/2,0,BZ-.02),XE-X0+.12,1.06,.045,.03,.02,t0=.26)
    for y in(-.71,.71):
        for x in np.linspace(X0+.3,XE-.3,7):p.cyl(S,(x,y-.03*np.sign(y),BZ-.0),(x,y+.02*np.sign(y),BZ-.0),.045,t0=.24,n=4)
    # hopper: four leaning plates on a collar
    z=BZ+1.05;a=.52
    p.add(B,(HOP,0,BZ+.98),1.5,1.5,.24,.18,.06,t0=.29)
    for sx,sy in((1,0),(-1,0),(0,1),(0,-1)):
        ang=math.atan2(sy,sx);R=Rz(ang)@Ry(a);c=np.array([HOP,0,z+.62])+Rz(ang)@np.array([1.0,0,0]);p.add(B,c,.09,2.05,1.45,.04,.03,R=R,t0=.30)
    for q in range(4):
        a1,a2=q*math.pi/2-math.pi/4,q*math.pi/2+math.pi/4;r=1.93;p.cyl(Y,(HOP+r*math.cos(a1),r*math.sin(a1),z+1.22),(HOP+r*math.cos(a2),r*math.sin(a2),z+1.22),.075,t0=.32,n=5)
    for sx in(-.62,.62):
        for sy in(-.72,.72):p.add(D,(HOP+sx,sy,(BZ+.9)/2),.13,.13,BZ+.9,.05,.02,t0=.28)
    # reader: a big rounded arch with a lens and a light bar
    for y in(-.98,.98):p.add(B,(RD,y,1.6),1.75,.42,3.2,.16,.08,t0=.37)
    p.add(B,(RD,0,3.42),1.75,2.38,.95,.2,.09,t0=.39);p.add(W,(RD,-1.215,1.9),1.2,.05,1.25,.02,.02,t0=.40)
    p.add('scan',(RD,0,2.925),.16,1.3,.06,.03,.02,t0=.41)
    for k in range(4):p.add('ink',(RD-.2-.0*k,-1.25,2.3-.24*k),.62-.13*(k%2),.02,.07,.009,.005,t0=.41);p.add('scan' if k<3 else 'amber',(RD+.38,-1.25,2.3-.24*k),.1,.02,.1,.009,.005,t0=.41)
    p.cyl(D,(RD,-1.1,3.42),(RD,-1.42,3.42),.36,t0=.42,n=12);p.cyl(S,(RD,-1.38,3.42),(RD,-1.46,3.42),.40,t0=.42,n=12);p.cyl('lens',(RD,-1.40,3.42),(RD,-1.52,3.42),.29,t0=.43,e=.05,n=12)
    p.cyl(S,(RD+.4,.5,3.85),(RD+.4,.5,4.75),.035,t0=.43,n=5);p.cyl(Y,(RD+.4,.5,4.7),(RD+.4,.5,4.88),.1,t0=.43,e=.07,n=6)
    for i in range(5):p.add(D,(RD-.55+.2*i,0,3.905),.1,1.3,.05,.03,.02,t0=.42)
    # gate
    for y in(-.95,.95):p.add(Y,(GT,y,1.5),.5,.34,3.0,.1,.06,t0=.55)
    p.add(Y,(GT,0,3.12),.62,2.5,.4,.1,.07,t0=.57)
    for i in range(5):p.add(D,(GT-.262,-.95,.5+.52*i),.012,.36,.2,.005,.004,t0=.57);p.add(D,(GT+.0,-1.125,.5+.52*i),.52,.012,.2,.005,.004,t0=.57)
    p.cyl(D,(GT,0,3.3),(GT,0,3.42),.2,t0=.59);p.cyl('red_l',(GT,0,3.42),(GT,0,3.78),.17,t0=.6,e=.14)
    # chute and cage
    for dy in(0,):p.add(S,(CAGE[0],-1.62,1.18),.95,1.35,.05,.03,.02,R=Rx(.62),t0=.60)
    for x in(-.48,.48):p.add(Y,(CAGE[0]+x,-1.62,1.27),.05,1.35,.24,.02,.02,R=Rx(.62),t0=.60)
    cx,cy=CAGE;w=1.75;dp=1.45;hh=1.35
    p.add(D,(cx,cy,.08),w+.14,dp+.14,.16,.06,.03,t0=.61)
    for i in range(8):
        x=cx-w/2+w*i/7;p.cyl(D,(x,cy-dp/2,.1),(x,cy-dp/2,hh),.032,t0=.62,n=4)
        if not 1<i<6:p.cyl(D,(x,cy+dp/2,.1),(x,cy+dp/2,hh),.032,t0=.62,n=4)
    for i in range(1,6):
        for s in(-1,1):p.cyl(D,(cx+s*w/2,cy-dp/2+dp*i/6,.1),(cx+s*w/2,cy-dp/2+dp*i/6,hh),.032,t0=.62,n=4)
    for s in(-1,1):p.add('red',(cx,cy+s*dp/2,hh),w+.14,.1,.1,.03,.03,t0=.63);p.add('red',(cx+s*w/2,cy,hh),.1,dp+.1,.1,.03,.03,t0=.63)
    p.add(Y,(cx,cy-dp/2-.07,.72),.36,.12,.34,.07,.04,t0=.64);p.cyl(S,(cx-.1,cy-dp/2-.07,.87),(cx-.1,cy-dp/2-.07,1.05),.03,t0=.64,n=4);p.cyl(S,(cx+.1,cy-dp/2-.07,.87),(cx+.1,cy-dp/2-.07,1.05),.03,t0=.64,n=4);p.cyl(S,(cx-.13,cy-dp/2-.07,1.05),(cx+.13,cy-dp/2-.07,1.05),.03,t0=.64,n=4)
    # trays
    for i,(x,y) in enumerate(TR):
        t=.70+.015*i;p.add(B if i!=1 else W,(x,y,.12),1.22,1.12,.16,.08,.05,t0=t)
        for s in(-1,1):p.add(B if i!=1 else W,(x+s*.58,y,.36),.07,1.12,.5,.03,.03,t0=t)
        p.add(B if i!=1 else W,(x,y+.53,.36),1.2,.07,.5,.03,.03,t0=t)
    # arm base
    ax,ay=ARM;p.cyl(D,(ax,ay,0),(ax,ay,.22),.72,t0=.72,n=12);p.cyl(Y,(ax,ay,.2),(ax,ay,.95),.5,t0=.73,e=.08,n=12)
    # cabinet behind, with cables
    p.add(W,(-.6,3.1,1.25),2.1,1.0,2.5,.12,.08,t0=.44);p.add(D,(-.6,2.585,1.75),1.6,.03,.95,.014,.01,t0=.45)
    for i in range(3):p.add(['scan','amber','grn'][i],(-1.15+.5*i,2.56,1.98),.3,.02,.1,.009,.005,t0=.46);p.add('steel',(-.7,2.56,1.72-.16*i),.95,.02,.05,.009,.005,t0=.46)
    for x,y in((RD,1.2),(GT,1.1),(ARM[0],ARM[1]+.5)):
        yy=2.2;p.cyl('cable',(x,y,.07),(x,yy,.07),.055,t0=.47 if x<0 else .6 if x<2 else .74,n=4);p.cyl('cable',(x,yy,.07),(-.6,yy,.07),.055,t0=.47 if x<0 else .6 if x<2 else .74,n=4);p.cyl('cable',(-.6,yy,.07),(-.6,2.7,.07),.055,t0=.47,n=4)
    # two street-size lamps that come on at night
    for x,y in((-6.9,3.3),(7.0,2.9)):p.cyl(D,(x,y,0),(x,y,4.1),.05,t0=.2,n=5);p.cyl(D,(x,y,4.1),(x-.7*np.sign(x),y-.35,4.1),.04,t0=.2,n=5);p.cyl('lamp',(x-.7*np.sign(x),y-.35,3.95),(x-.7*np.sign(x),y-.35,4.08),.2,t0=.2,e=.05)
def slab(p):p.add('slab',(0,0,-.22),15.4,8.9,.44,.9,.09,n=12)
# items: 0 mail 1 document 2 chat 3 threat
def item(p,k,c,R,s=1,n=2):
    A=lambda m,o,w,h,d,r,e,RR=I,nn=n:p.add(m,c+R@(np.array(o)*s),w*s,h*s,d*s,r*s,e*s,R@RR,0,nn)
    if k in(0,3):
        a,b=('paper','fold') if k==0 else('red','redd');A(a,(0,0,0),.86,.56,.05,.03,.012)
        for q in(-1,1):A(b,(q*.21,.115,.028),.50,.022,.01,.005,.003,Rz(q*-.0+q*.62))
        if k==3:A('paper',(0,-.1,.03),.2,.045,.012,.01,.004);A('paper',(0,.02,.03),.045,.2,.012,.01,.004,Rz(.0)) if 0 else None
        else:A('stamp',(.31,-.16,.028),.11,.13,.008,.01,.003)
    elif k==1:
        A('sheet',(0,0,0),.60,.78,.028,.02,.008)
        for i in range(5):A('ink' if i==0 else 'line',(-.04-(.06 if i%2 else 0),.25-.12*i,.016),(.42 if i%2==0 else .3),.035,.008,.004,.002)
    else:
        A('chat',(0,0,0),.80,.52,.06,.17,.015,nn=4);A('chat',(-.24,-.27,0),.2,.2,.058,.02,.012,Rz(.785))
        for i in(-1,0,1):A('sheet',(i*.17,0,.032),.085,.085,.012,.042,.004,nn=3)
NG,PER,SP,XG=60,4,.9,55
def D(t):   # how far the belt has run
    K=[(0,-3),(.33,-3),(.36,0),(.47,RD-HOP+.9),(.64,GT-HOP+.6),(.80,XE-HOP),(1.,XE-HOP+2.02*SP*12+18*SP)]
    for a,b in zip(K,K[1:]):
        if t<=b[0]:return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])
    return K[-1][1]
def ik(tgt):
    ax,ay=ARM;s=np.array([ax,ay,1.15]);v=tgt-s;L1,L2=2.35,2.35;d=min(np.linalg.norm(v),L1+L2-.03);u=v/np.linalg.norm(v);h=np.array([0,0,1.])-u*u[2];h/=np.linalg.norm(h)+1e-6;a=math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));return s,s+(u*math.cos(a)+h*math.sin(a))*L1,s+u*d
def kind(g,j):
    if g%6==4:return 3
    return [0,2,1,0,1,2][(g)%6]
def items(p,t):
    G=np.random.default_rng(11);d=D(t);cnt=[0,0,0,0];tip=np.array([XE+.25,0,2.7]);d2=TR[0]
    for g in range(NG+XG):
        for j in range(PER):
            u,v,w1,w2,w3,w4=G.random(6);k=kind(g,j);i=g*PER+j
            # heap
            rr=4.0*math.sqrt(u);a=v*6.283;Hh=4.4*(1-rr/4.0)**.8+.15;hz=.08+Hh*(w1**.38);tl=.3+.5*(rr/4.0)*(w1);hp=np.array([rr*math.cos(a)*1.25-.2,rr*math.sin(a)*.92,hz]);hR=Rz(w2*6.28)@Rx((w3-.5)*2*tl)@Ry((w4-.5)*2*tl)
            x=d-g*SP                        # belt distance
            st=.07+.13*(1-hz/4.7)+.03*w2;f=sm(t,st,st+.13)
            if g>=NG:
                if f>=1:continue
                x=-(g-NG+.5)/XG*NG*SP
            if x<=0:
                s=cl(-x/(NG*SP)+.004*j);ang=w2*1.2+s*15+t*7+j*1.57;r=.3+3.3*s**.75+.35*w3*min(1,s*5);c=np.array([HOP+4.3*s**1.0+r*math.cos(ang),r*math.sin(ang)*.85,BZ+2.35+3.6*s**.72+.5*w4*min(1,s*4)])
                R2=Rz(ang+1.57)@Rx(.5+.7*w3)@Ry((w4-.5)*1.2)
                c=hp*(1-f)+c*f+np.array([0,0,1.1*math.sin(math.pi*f)]);a1=f*6.28*(w1-.3);R=hR if f==0 else (Rz(a1)@hR if f<.5 else Rz(a1)@R2);sc=1.36-.36*f
                if g>=NG:sc*=1-f
                item(p,k,c,R,sc);continue
            lay=.055*j+.04;end=XE-HOP
            gx=GT-HOP
            if k==3 and x>gx:
                q=cl((x-gx)/1.6)
                if q<1:c=np.array([GT,-.4-2.0*q,BZ+.1-1.0*q*q+lay]);R=Rx(.62*min(1,q*4))
                else:
                    n=cnt[3];cnt[3]+=1
                    if n>26:continue
                    c=np.array([CAGE[0]-.4+.8*(n%2)+.08*(w1-.5),CAGE[1]-.33+.64*((n//2)%2)+.06*(w2-.5),.2+.07*(n//4)+.02*(n%4)]);R=Rz((w3-.5)*.5)@Rx((w4-.5)*.12)
                item(p,k,c,R);continue
            if x<=end:
                item(p,k,np.array([HOP+x,.03*(w1-.5),BZ+lay]),Rz((w3-.5)*.16+(1.571 if k==1 else 0)));continue
            q=(x-end)/(SP*1.0);n=cnt[k];cnt[k]+=1;tx,ty=TR[k];n_=min(n,[30,38,26][k]+1);dst=np.array([tx+.02*(w1-.5),ty,.235+.052*n_*(1.15 if k==2 else .62 if k==1 else 1)])
            if q<1:
                q=sm(q,0,1);src=np.array([XE,0,BZ+lay]);c=src*(1-q)+dst*q+[0,0,1.5*math.sin(math.pi*q)];tip=c+[0,0,.42-lay*0];item(p,k,c,Rz(1.571*(1-q) if k==1 else 0))
            elif n<=[30,38,26][k]:item(p,k,dst,Rz((w3-.5)*.09))
    return tip
def arm(p,tip,t0=.74):
    s,e,h=ik(np.array(tip)+[0,0,.35]);p.add('yel',s,.62,.62,.62,.2,.1,t0=t0);
    for a,b,r in((s,e,.19),(e,h,.15)):p.cyl('yel',a,b,r,t0=t0,e=.06,n=8)
    for q,r in((s,.33),(e,.28),(h,.2)):
        v=np.cross(h-s,[0,0,1.]);v/=np.linalg.norm(v)+1e-6;p.cyl('dark',q-v*(r+.03),q+v*(r+.03),r*.86,t0=t0,n=9)
    p.cyl('steel',h,h-[0,0,.3],.08,t0=t0,n=6);p.add('dark',h-[0,0,.34],.62,.4,.1,.08,.03,t0=t0)
def frame(t):
    p=P();slab(p);machine(p);tip=items(p,t);arm(p,tip);out=[]
    for m,c,w,h,d,r,e,R,t0,n in p.L:
        if t0:
            k=cl((t-t0)/.075)
            if k<=0:continue
            c=c+np.array([0,0,2.6*(1-k)**2.4]);g=min(1,.35+k*2.2);w,h,d,r,e=w*g,h*g,d*g,r*g,e*g
        out.append((m,c,w,h,d,r,e,R,n))
    return out
if sys.argv[1]=='export':
    p=P();slab(p);machine(p);J=[]
    for m,c,w,h,d,r,e,R,t0,n in p.L:J.append([m,*[round(float(v),3) for v in(*c,w,h,d,r,e)],*([] if np.allclose(R,I) else [round(float(v),3) for v in R.ravel()])])
    json.dump(J,open(sys.argv[2],'w'),separators=(',',':'));print(len(J),os.path.getsize(sys.argv[2]));sys.exit()
import bpy
from mathutils import Vector
C=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))
lerp=lambda a,b,t:tuple(p+(q-p)*t for p,q in zip(a,b))
def mats(nt):
    M={}
    def b(n,col,rough=.5,metal=0,coat=0,em=None,es=0,grain=0,sss=0):
        m=bpy.data.materials.new(n);m.use_nodes=True;T=m.node_tree;q=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED');i=q.inputs;i['Base Color'].default_value=(*C(col),1);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.12
        if em:i['Emission Color'].default_value=(*C(em),1);i['Emission Strength'].default_value=es
        if grain:
            g=T.nodes.new('ShaderNodeNewGeometry');a=T.nodes.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=9;a.inputs['Detail'].default_value=7;T.links.new(g.outputs['Position'],a.inputs['Vector']);u=T.nodes.new('ShaderNodeBump');u.inputs['Distance'].default_value=grain;T.links.new(a.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],i['Normal'])
            r=T.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=rough-.12;r.inputs[4].default_value=rough+.14;T.links.new(a.outputs[0],r.inputs[0]);T.links.new(r.outputs[0],i['Roughness'])
        M[n]=m
    b('blue','#1d49d6',.42,coat=.6,grain=.002);b('yel','#ffb800',.42,coat=.5,grain=.002);b('white','#eef1f6',.45,coat=.3);b('dark','#1b2030',.5,.2);b('steel','#aab3c0',.3,1);b('belt','#262b3a',.75,grain=.006)
    b('slab','#c6d2e6',.75,grain=.006);b('cable','#141826',.6);b('lens','#0a1230',.04,coat=1,em='#2f7bff',es=.35+1.2*nt);b('ink','#22305c',.6);b('line','#a9b4c9',.7)
    b('paper','#f6e7c6',.8,grain=.003);b('fold','#cfb789',.8);b('stamp','#1d49d6',.7);b('sheet','#fbfbf8',.75);b('chat','#37b6e9',.4,coat=.3);b('red','#e3262e',.5,coat=.2);b('redd','#8f0f1a',.6)
    b('scan','#dff4ff',.4,em='#8fdcff',es=2.5+5*nt);b('amber','#ffcf66',.4,em='#ffb020',es=1.5+4*nt);b('grn','#86efac',.4,em='#35d07f',es=1.5+4*nt);b('red_l','#ff4a4a',.25,em='#ff2a2a',es=.9+6*nt);b('lamp','#fff3d6',.5,em='#ffd49a',es=.2+22*nt)
    return M
KEY=[(0,-.55,.72,3.6,'#fff1dc','#8fb8ea','#e9f1fb',.85,0),(.5,-.95,.85,3.9,'#fff6ea','#7fb0ea','#dfeafb',.9,0),(.76,-2.35,.38,3.6,'#ffc58a','#7d9ada','#ffd0a8',.75,0),(.88,-2.6,.16,1.8,'#ff9460','#41549a','#e08a80',.55,.45),(1,-.95,.75,1.25,'#b4c8ff','#2b409a','#4a62bb',.72,1)]
def tod(t):
    for p,q in zip(KEY,KEY[1:]):
        if t<=q[0]:
            k=(t-p[0])/(q[0]-p[0]);f=lambda i:p[i]+(q[i]-p[i])*k;h=lambda i:lerp(C(p[i]),C(q[i]),k);return f(1),f(2),f(3),h(4),h(5),h(6),f(7),f(8)
def render(t,res,sp,path,lt=None,view=None):
    bpy.ops.wm.read_factory_settings(use_empty=True);az,el,sst,scol,top,hor,ws,nt=tod(t if lt is None else lt);M=mats(nt);by={}
    cache={}
    for m,c,w,h,d,r,e,R,n in frame(t):
        k=(w,h,d,r,e,n)
        if k not in cache:cache[k]=mesh(*k)
        V,Q,F=cache[k];by.setdefault(m,[]).append((V@R.T+c,Q@R.T,F))
    for m,L in by.items():
        o=0;A=[];N=[];FF=[]
        for V,Q,F in L:A.append(V);N.append(Q);FF.append(F+o);o+=len(V)
        A=np.concatenate(A);N=np.concatenate(N);F=np.concatenate(FF);me=bpy.data.meshes.new(m);me.vertices.add(len(A));me.vertices.foreach_set('co',A.astype('f4').ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.astype('i4').ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i4'));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.normals_split_custom_set_from_vertices(N.tolist());me.materials.append(M[m]);bpy.context.collection.objects.link(bpy.data.objects.new(m,me))
    S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;T=w.node_tree;bg=next(x for x in T.nodes if x.type=='BACKGROUND');tc=T.nodes.new('ShaderNodeTexCoord');sx=T.nodes.new('ShaderNodeSeparateXYZ');r=T.nodes.new('ShaderNodeValToRGB');T.links.new(tc.outputs['Generated'],sx.inputs[0]);T.links.new(sx.outputs['Z'],r.inputs[0]);e=r.color_ramp.elements;e[0].color=(*hor,1);e[1].position=.6;e[1].color=(*top,1);T.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=ws
    def lamp(k,en,col,loc,tgt,size):
        l=bpy.data.lights.new(k,k);l.energy=en;l.color=col
        if k=='SUN':l.angle=size
        else:l.size=size
        o=bpy.data.objects.new(k,l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    lamp('SUN',sst,scol,(20*math.cos(az)*math.cos(el),20*math.sin(az)*math.cos(el),20*math.sin(el)),(0,0,0),.09)
    if nt>0:
        for x in(-6.2,6.3):lamp('AREA',330*nt,C('#ffcf96'),(x,2.7,3.9),(x*.6,0,0),.8)
        lamp('AREA',900*nt,C('#ffd9ad'),(-7,-9,8),(0,0,1),4)
    caz=-.62+.95*t+.0;pit=.50-.06*math.sin(math.pi*t);dist=30.5;tg=Vector((.1,0,2.35));
    if view:tg,dist,caz,pit=Vector(view[0]),*view[1:]
    cam=bpy.data.cameras.new('c');cam.lens=62;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);co.location=tg+Vector((math.sin(caz)*math.cos(pit),-math.cos(caz)*math.cos(pit),math.sin(pit)))*dist;co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler();S.camera=co
    S.render.engine='CYCLES';y=S.cycles;y.samples=sp;y.use_denoising=True;y.device='CPU';y.max_bounces=4;y.diffuse_bounces=2;y.glossy_bounces=2;y.use_adaptive_sampling=True;y.adaptive_threshold=.04;y.caustics_reflective=False
    S.render.film_transparent=True;S.render.resolution_x,S.render.resolution_y=res;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='Khronos PBR Neutral';S.render.filepath=path;bpy.ops.render.render(write_still=True)
OUT=os.environ.get('OUT','test');os.makedirs(OUT,exist_ok=True)
if sys.argv[1]=='stills':
    W,H,q=map(int,sys.argv[2:5])
    for n,t,lt,v in [('read',.93,.3,((RD+.2,-.2,2.35),13,-.5,.3)),('gate',.93,.3,((GT+.1,-1.5,1.55),13.5,-.62,.42)),('sort',.95,.3,((5.0,-.6,1.75),14.5,.55,.42)),('feed',.6,.3,((HOP+.9,0,4.0),19,.5,.22))]:render(t,(W,H),q,f'{os.path.abspath(OUT)}/{n}.png',lt,v)
    sys.exit()
W,H,SPP,N=map(int,sys.argv[1:5])
for i in(range(N) if sys.argv[5]=='all' else [int(x) for x in sys.argv[5].split(',')]):
    f=f'{os.path.abspath(OUT)}/{i:03d}.png'
    if sys.argv[5]=='all' and os.path.exists(f):continue
    a=time.time();render(i/(N-1),(W,H),SPP,f);print('DONE',i,round(time.time()-a,1),flush=True)
