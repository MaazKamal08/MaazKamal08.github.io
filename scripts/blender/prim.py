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
