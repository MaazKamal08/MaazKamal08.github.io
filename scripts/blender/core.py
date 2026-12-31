"""The device behind the site: four layers, one per service. Exploded and closed by scroll.
OUT=dir python core.py W H SAMPLES FRAMES list|all      (portrait when H>W)      python core.py export file.json"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from prim import *
LAY=['auto','ai','sec','ops']
Z0={'lid':2.98,'auto':2.38,'ai':1.78,'sec':1.0,'ops':0.0}           # closed: bottom of each layer
ZX={'lid':10.9,'auto':8.2,'ai':5.7,'sec':3.1,'ops':0.0}            # exploded
HT={'lid':.26,'auto':.52,'ai':.52,'sec':.70,'ops':.92}
W=4.4
def tray(p,h,m='body'):
    p.add(m,(0,0,h*.31),W,W,h*.62,.42,.05,n=9)
    for s in(-1,1):p.add(m,(s*(W/2-.09),0,h*.5),.18,W-.5,h,.08,.05);p.add(m,(0,s*(W/2-.09),h*.5),W-.5,.18,h,.08,.05)
    for x in(-1,1):
        for y in(-1,1):p.cyl('steel',(x*(W/2-.3),y*(W/2-.3),h*.6),(x*(W/2-.3),y*(W/2-.3),h),.13,n=6);p.cyl('dark',(x*(W/2-.3),y*(W/2-.3),h),(x*(W/2-.3),y*(W/2-.3),h+.012),.07,n=2,e=.004)
    p.add('seam',(0,0,-.012),W-.16,W-.16,.03,.4,.01,n=9)
def tube(p,m,P,r,n=5):
    for a,b in zip(P,P[1:]):p.cyl(m,a,b,r,n=n,e=r*.5)
def curve(a,b,z,lift=.0,N=9):
    a,b=np.array(a,float),np.array(b,float);O=[]
    for i in range(N+1):
        u=i/N;q=u*u*(3-2*u);O.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*q,z+lift*math.sin(math.pi*u)))
    return O
def L_auto(p,x):
    h=HT['auto'];tray(p,h);z=h*.62+.02;p.add('pcb',(0,0,z),3.7,3.7,.04,.2,.01)
    N=[(-1.35,.95,'mail'),(-1.35,-.15,'chat'),(-1.35,-1.25,'sheet'),(0,.35,'gear'),(0,-.95,'db'),(1.35,.85,'send'),(1.35,-.45,'ok')]
    zz=z+.13+.35*x
    for a,b in((0,3),(1,3),(2,4),(3,5),(3,6),(4,6)):
        A,B=N[a],N[b];tube(p,'wire',curve((A[0]+.40,A[1]),(B[0]-.40,B[1]),zz,.0),.026)
        for q,s in((A,.40),(B,-.40)):p.cyl('steel',(q[0]+s-.03,q[1],zz),(q[0]+s+.03,q[1],zz),.062,n=4,e=.01)
    for cx,cy,k in N:
        p.add('tile',(cx,cy,zz),.78,.78,.22,.17,.04,n=6);t=zz+.115;A=lambda m,x_,y_,w,h_,d=.05,r=.02,R=I:p.add(m,(cx+x_,cy+y_,t+d/2),w,h_,d,r,.008,R)
        if k=='mail':A('coral',0,0,.46,.31,.05,.04);[A('tile',s*.112,.05,.27,.028,.062,.01,Rz(s*.58)) for s in(-1,1)]
        elif k=='chat':A('coral',0,.03,.46,.30,.05,.12);A('coral',-.13,-.13,.12,.12,.05,.02,Rz(.785));[A('tile',s*.11,.03,.055,.055,.065,.026) for s in(-1,0,1)]
        elif k=='sheet':A('coral',0,0,.34,.44,.05,.03);[A('tile',0,.11-.1*i,.22,.03,.062,.01) for i in range(3)]
        elif k=='gear':
            for i in range(4):A('coral',0,0,.50,.11,.05,.02,Rz(i*math.pi/4))
            p.cyl('coral',(cx,cy,t),(cx,cy,t+.06),.18,n=8,e=.01);p.cyl('tile',(cx,cy,t),(cx,cy,t+.075),.08,n=6,e=.01)
        elif k=='db':[p.cyl('coral',(cx,cy,t+i*.085),(cx,cy,t+.07+i*.085),.19,n=8,e=.02) for i in range(3)]
        elif k=='send':A('coral',-.02,.07,.40,.08,.05,.03,Rz(-.5));A('coral',-.02,-.07,.40,.08,.05,.03,Rz(.5));A('coral',-.08,0,.16,.07,.05,.02)
        else:A('coral',-.09,-.04,.20,.075,.05,.03,Rz(-.785));A('coral',.07,.03,.36,.075,.05,.03,Rz(.87))
def L_ai(p,x):
    h=HT['ai'];tray(p,h);z=h*.62+.02;p.add('pcb',(0,0,z),3.7,3.7,.04,.2,.01)
    for s in range(4):
        R=Rz(s*math.pi/2)
        for i in range(17):
            u=(i-8)*.145;v=(i-8)*.195;L=[np.array([u,1.2,z+.03]),np.array([u,1.32+.035*abs(i-8)*.6,z+.03]),np.array([v,1.52,z+.03]),np.array([v,1.78,z+.03])]
            for a,b in zip(L,L[1:]):p.cyl('hot' if i%4==2 else 'gold',R@a,R@b,.017,n=2,e=.004)
            p.add('gold',R@np.array([v,1.80,z+.035]),.09,.09,.03,.03,.006,R)
        for i in range(6):p.add('dark',R@np.array([(i-2.5)*.42,1.42,z+.07]),.16,.09,.1,.02,.01,R);[p.add('steel',R@np.array([(i-2.5)*.42+q*.085,1.42,z+.07]),.035,.094,.104,.01,.006,R) for q in(-1,1)]
    p.add('sub',(0,0,z+.07),2.5,2.5,.12,.08,.02)
    for i in range(20):
        for j in range(20):
            if max(abs(i-9.5),abs(j-9.5))>7.6:p.add('gold',((i-9.5)*.118,(j-9.5)*.118,z+.136),.05,.05,.012,.02,.003,n=1)
    q=z+.15+.62*x;p.add('die',(0,0,z+.17),1.15,1.15,.06,.03,.01)
    for i in range(5):
        for j in range(5):p.add('hot' if (i*3+j*2)%5 in(0,2) else 'die2',((i-2)*.205,(j-2)*.205,z+.206),.17,.17,.012,.02,.003,n=1)
    p.add('steel',(0,0,q+.07),1.82,1.82,.15,.14,.05,n=7);p.add('steel',(0,0,q+.165),1.5,1.5,.06,.1,.03,n=7)
    b=lambda a,c:p.add('hot',((a[0]+c[0])/2,(a[1]+c[1])/2,q+.205),math.dist(a,c)+.05,.13,.035,.03,.008,Rz(math.atan2(c[1]-a[1],c[0]-a[0])))
    b((-.48,-.36),(-.2,.36));b((-.2,.36),(.08,-.36));b((-.36,-.12),(-.04,-.12));b((.38,-.36),(.38,.36))
def ring(p,m,r,z,t,N=36,n=6):
    P_=[(r*math.cos(i*2*math.pi/N),r*math.sin(i*2*math.pi/N),z) for i in range(N+1)];tube(p,m,P_,t,n)
def L_sec(p,x):
    h=HT['sec'];tray(p,h);z=h*.62;p.cyl('dark',(0,0,z),(0,0,z+.06),1.92,n=20,e=.02);ring(p,'hot',1.80,z+.07,.022,48,3)
    p.cyl('steel',(0,0,z+.04),(0,0,z+.24),1.62,n=20,e=.06);p.cyl('body',(0,0,z+.2),(0,0,z+.30),1.32,n=20,e=.04)
    for i in range(12):
        a=i*math.pi/6;R=Rz(a);out=.28*(1-x)
        p.cyl('steel',R@np.array([1.45,0,z+.15]),R@np.array([1.72+out*.6,0,z+.15]),.085,n=6,e=.03);p.cyl('gold',R@np.array([1.46,0,z+.25]),R@np.array([1.46,0,z+.29]),.055,n=4,e=.01)
    q=z+.32+.55*x;rot=x*1.2;p.cyl('steel',(0,0,z+.28),(0,0,q+.22),.16,n=8);p.cyl('steel',(0,0,q+.08),(0,0,q+.32),.34,n=12,e=.06)
    for i in range(5):
        a=rot+i*2*math.pi/5;p.cyl('steel',(.25*math.cos(a),.25*math.sin(a),q+.2),(.98*math.cos(a),.98*math.sin(a),q+.2),.06,n=6);p.cyl('steel',(1.0*math.cos(a),1.0*math.sin(a),q+.16),(1.0*math.cos(a),1.0*math.sin(a),q+.42),.085,n=6,e=.05)
    ring(p,'steel',1.0,q+.2,.075)
    p.cyl('hot',(0,.05,q+.32),(0,.05,q+.335),.10,n=8,e=.004);p.add('hot',(0,-.09,q+.328),.075,.2,.014,.02,.004)
def L_ops(p,x):
    h=HT['ops'];tray(p,h);z=h*.62+.02
    p.add('pcb',(0,0,z),3.7,3.7,.04,.2,.01)
    R=Rx(.42*x);c=np.array([0,.25,z+.12+.30*x]);A=lambda m,x_,y_,z_,w,h_,d,r=.02:p.add(m,c+R@np.array([x_,y_,z_]),w,h_,d,r,.008,R)
    A('dark',0,0,0,3.3,1.9,.14,.1);A('screen',0,0,.075,3.1,1.7,.01,.06)
    H=[.35,.5,.42,.7,.55,.88,.62,1.0,.45,.3,.24,.2]
    for i,v in enumerate(H):A('hot' if i<8 else 'cool',-1.32+.17*i,-.62+v*.5,.09,.105,v,.014,.02)
    for i in range(5):A('cool' if i%2 else 'bone',1.08,.55-.24*i,.09,.62,.07,.012,.02);A('hot' if i==1 else 'cool',.66,.55-.24*i,.09,.09,.09,.012,.04)
    for i in range(9):p.cyl('steel',(-1.5+.3*i,-1.3,z),(-1.5+.3*i,-1.3,z+.12),.07,n=6);p.add('hot' if i in(2,5) else 'bone',(-1.5+.3*i,-1.55,z+.03),.12,.05,.03,.02,.006)
    p.cyl('dark',(1.5,-1.35,z),(1.5,-1.35,z+.2),.24,n=10,e=.04);p.cyl('hot',(1.5,-1.35,z+.2),(1.5,-1.35,z+.215),.05,n=5,e=.004)
    for s in(0,1,2,3):
        R=Rz(s*math.pi/2)
        for i in range(12):p.add('dark',R@np.array([-1.65+.13*i,-W/2-.002,.44]),.07,.02,.44,.03,.006,R)
        for i in range(3):p.add('steel',R@np.array([.75+.42*i,-W/2-.01,.44]),.36,.03,.46,.03,.01,R);p.add('hot' if (i+s)%3==1 else 'cool',R@np.array([.75+.42*i,-W/2-.028,.60]),.10,.012,.035,.012,.004,R)
def L_lid(p,x):
    p.add('body',(0,0,.13),W,W,.26,.42,.06,n=9);p.add('seam',(0,0,-.012),W-.16,W-.16,.03,.4,.01,n=9);p.add('dark',(0,0,.262),2.9,2.9,.012,.3,.004,n=8)
    b=lambda a,c:p.add('hot',((a[0]+c[0])/2,(a[1]+c[1])/2,.275),math.dist(a,c)+.10,.13,.02,.03,.006,Rz(math.atan2(c[1]-a[1],c[0]-a[0])))
    b((-.85,-.4),(-.85,.4));b((-.85,.4),(-.5,-.02));b((-.5,-.02),(-.15,.4));b((-.15,.4),(-.15,-.4));b((.3,-.4),(.3,.4));b((.3,-.02),(.82,.4));b((.44,.08),(.86,-.4))
    for x_ in(-1,1):
        for y in(-1,1):p.cyl('steel',(x_*1.9,y*1.9,.26),(x_*1.9,y*1.9,.29),.13,n=6);p.add('dark',(x_*1.9,y*1.9,.292),.16,.035,.01,.01,.003,Rz(.6*x_))
FN={'auto':L_auto,'ai':L_ai,'sec':L_sec,'ops':L_ops,'lid':L_lid}
FOC=[('auto',.42),('ai',.565),('sec',.71),('ops',.855)]
def build(k,sub):
    o=P()
    for n,f in FN.items():
        q=P();f(q,sub.get(n,0));z=Z0[n]+(ZX[n]-Z0[n])*k
        for m,c,w,h,d,r,e,R,t0,nn in q.L:o.L.append((m,c+[0,0,z],w,h,d,r,e,R,t0,nn))
    if k>.02:
        for x in(-1,1):
            for y in(-1,1):o.cyl('gold',(x*1.9,y*1.9,.5),(x*1.9,y*1.9,Z0['lid']+(ZX['lid']-Z0['lid'])*k),.035,n=4)
    return o
if __name__=='__main__' and sys.argv[1]=='export':
    J={}
    for n,f in FN.items():
        q=P();f(q,1 if n!='lid' else 0);J[n]=[[m,*[round(float(v),3) for v in(*c,w,h,d,r,e)],*([] if np.allclose(R,I) else [round(float(v),3) for v in R.ravel()])] for m,c,w,h,d,r,e,R,t0,nn in q.L]
    json.dump(J,open(sys.argv[2],'w'),separators=(',',':'));print({k:len(v) for k,v in J.items()},os.path.getsize(sys.argv[2]));sys.exit()
import bpy
from mathutils import Vector
C=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))
HERE=os.path.dirname(os.path.abspath(__file__))
def mats(g):   # g: how brightly the device itself glows
    M={}
    def b(n,col,rough=.5,metal=0,coat=0,em=None,es=0,grain=0):
        m=bpy.data.materials.new(n);m.use_nodes=True;T=m.node_tree;q=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED');i=q.inputs;i['Base Color'].default_value=(*C(col),1);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.1
        if em:i['Emission Color'].default_value=(*C(em),1);i['Emission Strength'].default_value=es
        if em and n in('seam','hot','wire','cool'):
            lp=T.nodes.new('ShaderNodeLightPath');mr=T.nodes.new('ShaderNodeMapRange');mr.inputs[3].default_value=es;mr.inputs[4].default_value=es*(.16 if n=='seam' else .3);T.links.new(lp.outputs['Is Diffuse Ray'],mr.inputs[0]);T.links.new(mr.outputs[0],i['Emission Strength'])
        if grain:
            v=T.nodes.new('ShaderNodeNewGeometry');a=T.nodes.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=grain;a.inputs['Detail'].default_value=8;T.links.new(v.outputs['Position'],a.inputs['Vector']);r=T.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=max(.02,rough-.16);r.inputs[4].default_value=rough+.2;T.links.new(a.outputs[0],r.inputs[0]);T.links.new(r.outputs[0],i['Roughness'])
        M[n]=m
    b('body','#3a2c3c',.36,.7,.5,grain=5);b('dark','#0d090c',.4,.4);b('steel','#e6d9d2',.27,1,grain=7);b('gold','#f0b27a',.28,1);b('pcb','#241748',.42,.1,.5);b('sub','#3a2470',.45,0,.4);b('die','#120a10',.15,.3,1);b('die2','#3b2230',.2,.5,1)
    b('tile','#f0dfd6',.35,0,.5);b('coral','#f0402c',.4,0,.4,'#f0402c',.12);b('wire','#ff7a4d',.4,em='#ff5a34',es=3+2*g);b('hot','#ff6a45',.4,em='#ff4f2e',es=2.6+1.6*g);b('seam','#ff5a3a',.4,em='#ff4526',es=2.4+2.6*g);b('cool','#b9c4ff',.4,em='#8fa2ff',es=2.4);b('bone','#ffe9dc',.4,em='#ffd8c2',es=1.6);b('screen','#150e2a',.55)
    b('type','#f6e6da',.42,.0,.3);b('dust','#ffb08c',.5,em='#ff9a70',es=5)
    b('floor','#170a10',.2,0,0,grain=.9);return M
KEY=[ # t, camera, target, focus point, blur, lens
 (0,(-1.6,-17.2,1.7),(0,0,1.7),(0,-2.2,1.6),.9,33),(.11,(-3.2,-10.6,2.7),(0,0,1.75),(0,-2.2,1.6),1.2,36),(.275,(-8.2,-27.8,11.4),(0,0,5.6),(0,-1.5,5.3),.8,38),
 (.42,(-3.4,-7.0,11.6),(0,.75,8.75),(0,-.6,8.7),1.,36),(.565,(3.2,-6.9,9.0),(0,.75,6.2),(0,-.5,6.1),1.,36),(.71,(-3.2,-7.0,6.6),(0,.75,3.75),(0,-.5,3.7),1.,36),(.855,(3.1,-7.2,3.9),(0,.6,.95),(0,-.3,1.),1.,36),(1.,(-1.2,-17.4,1.8),(0,0,1.7),(0,-2.2,1.6),.9,33)]
def cam_at(t):
    for a,b in zip(KEY,KEY[1:]):
        if t<=b[0]:
            u=sm(t,a[0],b[0]);u=.82*u+.18*(t-a[0])/(b[0]-a[0]);f=lambda i:np.array(a[i],float)+(np.array(b[i],float)-np.array(a[i],float))*u;return [f(i) for i in range(1,6)]
WORD={'auto':'AUTOMATION','ai':'AI','sec':'SECURITY','ops':'OPERATIONS'}
def render(t,res,sp,path):
    bpy.ops.wm.read_factory_settings(use_empty=True);tall=res[1]>res[0];k=sm(t,.13,.265)*(1-sm(t,.875,.965));sub={n:max(0,sm(t,c-.10,c-.015)*(1-sm(t,.865,.93))) for n,c in FOC};end=sm(t,.94,1);g=.25+.75*max(k,end);M=mats(g)
    S=bpy.context.scene;by={};cache={}
    for m,c,w,h,d,r,e,R,_,n in build(k,sub).L:
        q=(round(w,4),round(h,4),round(d,4),round(r,4),round(e,4),n)
        if q not in cache:cache[q]=mesh(*q)
        V,Q,F=cache[q];by.setdefault(m,[]).append((V@R.T+c,Q@R.T,F))
    G=np.random.default_rng(4);V,Q,F=mesh(.05,.05,.05,.024,.024,3)
    for i in range(70):
        c=G.uniform((-11,-9,.3),(11,9,12));
        if abs(c[0])<2.8 and abs(c[1])<2.8:continue
        by.setdefault('dust',[]).append((V*G.uniform(.4,1.1)+c+[.4*math.sin(t*6+i),0,.8*t],Q,F))
    for m,L in by.items():
        o=0;A=[];N=[];FF=[]
        for V,Q,F in L:A.append(V);N.append(Q);FF.append(F+o);o+=len(V)
        A=np.concatenate(A);N=np.concatenate(N);F=np.concatenate(FF);me=bpy.data.meshes.new(m);me.vertices.add(len(A));me.vertices.foreach_set('co',A.astype('f4').ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.astype('i4').ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i4'));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.normals_split_custom_set_from_vertices(N.tolist());me.materials.append(M[m]);S.collection.objects.link(bpy.data.objects.new(m,me))
    me=bpy.data.meshes.new('f');me.from_pydata([(-90,-60,0),(90,-60,0),(90,30,0),(-90,30,0)],[],[(0,1,2,3)]);me.materials.append(M['floor']);S.collection.objects.link(bpy.data.objects.new('f',me))
    font=bpy.data.fonts.load(HERE+'/archivo.ttf')
    def word(s,width,loc,rz=0,sc=1,grow=1):
        if sc<=.01 or os.environ.get('NOWORD'):return
        cu=bpy.data.curves.new(s,'FONT');cu.body=s;cu.font=font;cu.align_x='CENTER';cu.size=1;cu.extrude=.09;cu.bevel_depth=.008;cu.bevel_resolution=2;cu.space_character=.98;cu.materials.append(M['type']);o=bpy.data.objects.new(s,cu);S.collection.objects.link(o);bpy.context.view_layer.update();f=width/o.dimensions.x;o.scale=(f,f*grow,f);o.rotation_euler=(math.pi/2,0,rz);o.location=loc
    nm=1-sm(t,.10,.20)+sm(t,.90,.985)
    if nm>0:
        if tall:word('MAAZ',7.6,(0,3.4,3.55-7*(1-nm)));word('KAMAL',5.6,(0,-4.0,.02-4*(1-nm)))
        else:word('MAAZ',5.1,(-5.75,1.2,.02-3*(1-nm)),-.08);word('KAMAL',6.4,(6.35,1.2,.02-3*(1-nm)),.08)
    for n,c in FOC:
        a=max(sm(t,.17,.27)*(1-sm(t,.31,.36)),sm(t,c-.09,c-.03)*(1-sm(t,c+.035,c+.08)))
        if a>.02:
            zz=Z0[n]+(ZX[n]-Z0[n])*k;yaw=-math.atan2(cam_at(c)[0][0],-cam_at(c)[0][1]-3)*.55;wd={'ai':2.7}.get(n,(4.6 if tall else 8.4));right=cam_at(c)[0][0]>0;x_=0 if tall else (-3.3 if n=='ai' and t>.34 else -1.5 if right and t>.34 else -.9);word(WORD[n],wd,(x_,3.3,zz+({'ops':1.15,'sec':.6,'ai':.45,'auto':.4}[n] if n!='ai' or t<.34 else .15)),-yaw if t>.34 else -.2,1,a)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(*C('#4a3a7a'),1);bg.inputs[1].default_value=.10
    ca,tg,fo,bl,ln=cam_at(t)
    def lamp(en,col,loc,tgt,sx,sy,gl=True):
        l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.energy=en;l.color=C(col);l.size=sx;l.size_y=sy;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_glossy=gl
    cz=tg[2];up=max(0,cz-2)
    lamp(1150,'#ffd9bd',(-7,4.5,cz+6.5),(0,0,cz),1.6,6);lamp(900,'#7f78ff',(8.5,3,cz+3.5),(0,0,cz),1.0,7);lamp(330,'#ffe6d6',(-3.5,-7,cz+8),(0,0,cz),3.5,3.5);lamp(170,'#c9b8ff',(6,-14,cz+3),(0,0,cz),7,5);lamp(240,'#ff5a3c',(-8,-3,cz-.5),(0,0,cz),.6,4)
    if nm>0:lamp(1300*nm,'#ffcdb0',(-12,-5,6.5),(-5,2,1.2),1.5,5,False);lamp(1300*nm,'#8a83ff',(13,-5,6),(6,2,1.2),1.5,5,False)
    if k>.3:lamp(520*k,'#ffd3bb',(-6,-1,cz+3),(0,3.3,cz+.9),1,4)
    me=bpy.data.meshes.new('bd');me.from_pydata([(-70,30,-12),(70,30,-12),(70,30,60),(-70,30,60)],[],[(0,1,2,3)]);bm=bpy.data.materials.new('bd');bm.use_nodes=True;T_=bm.node_tree;T_.nodes.clear();ge=T_.nodes.new('ShaderNodeNewGeometry');mp=T_.nodes.new('ShaderNodeMapping');mp.vector_type='TEXTURE';mp.inputs['Location'].default_value=(4,30,cz+1);mp.inputs['Scale'].default_value=(27,30,15);gr=T_.nodes.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';rp=T_.nodes.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].color=(*C('#0b0714'),1);e[1].color=(*C('#8a2a52'),1);e.new(.45).color=(*C('#33163f'),1);rp.color_ramp.interpolation='EASE';em=T_.nodes.new('ShaderNodeEmission');em.inputs[1].default_value=.62;ou=T_.nodes.new('ShaderNodeOutputMaterial');L_=T_.links;L_.new(ge.outputs['Position'],mp.inputs[0]);L_.new(mp.outputs[0],gr.inputs[0]);L_.new(gr.outputs[0],rp.inputs[0]);L_.new(rp.outputs[0],em.inputs[0]);L_.new(em.outputs[0],ou.inputs[0]);me.materials.append(bm);S.collection.objects.link(bpy.data.objects.new('bd',me))
    cam=bpy.data.cameras.new('c');cam.lens=ln;cam.sensor_fit='HORIZONTAL';co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);T=Vector(tg);L=Vector(ca)
    if tall:cam.lens=ln*1.35;f=lambda q:.86+(-.18)*sm(q,.1,.27)+.40*sm(q,.28,.42)-.22*sm(q,.86,1);L=T+(L-T)*f(t);cam.shift_y=-.27
    else:v=1-sm(t,.02,.13)+sm(t,.92,1);cam.shift_x=-.15*(1-v);cam.shift_y=-.085*v
    if os.environ.get('NOWORD'):cam.shift_x=0
    co.location=L;co.rotation_euler=(T-L).to_track_quat('-Z','Y').to_euler();S.camera=co;ax=(T-L).normalized();cam.dof.use_dof=True;cam.dof.focus_distance=(Vector(fo)-L).dot(ax);cam.dof.aperture_fstop=.16/bl*(.7 if tall else 1);cam.dof.aperture_blades=7
    S.render.engine='CYCLES';y=S.cycles;y.samples=sp;y.use_denoising=True;y.device='CPU';y.max_bounces=5;y.diffuse_bounces=2;y.glossy_bounces=3;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.caustics_reflective=False;y.sample_clamp_indirect=4
    S.render.resolution_x,S.render.resolution_y=res;S.render.image_settings.file_format='PNG';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35;S.render.filepath=path;bpy.ops.render.render(write_still=True)
OUT=os.environ.get('OUT','ctest');os.makedirs(OUT,exist_ok=True);w_,h_,SPP,N=map(int,sys.argv[1:5])
for i in(range(N) if sys.argv[5]=='all' else [int(x) for x in sys.argv[5].split(',')]):
    f=f'{os.path.abspath(OUT)}/{i:03d}.png'
    if sys.argv[5]=='all' and os.path.exists(f):continue
    a=time.time();render(i/(N-1),(w_,h_),SPP,f);print('DONE',i,round(time.time()-a,1),flush=True)
