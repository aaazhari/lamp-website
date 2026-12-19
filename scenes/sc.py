exec(open('/home/claude/kit.py').read())
V3=(.55,.12,1);WARM=(1,.78,.46)
def floor(m=None,s=60,z=0):bpy.ops.mesh.primitive_plane_add(size=s,location=(0,0,z));return add(bpy.context.object,m or mat((.02,.012,.04),.16,bump=.06,bs=6))
def backdrop(c=(.03,.012,.07),y=9):bpy.ops.mesh.primitive_plane_add(size=60,location=(0,y,0),rotation=(math.pi/2,0,0));add(bpy.context.object,mat(c,.9))
def tri(cx,z,w,h):return[(cx-w/2,z),(cx+w/2,z),(cx,z+h)]
if name=='invite':
    floor(mat((.016,.01,.032),.12,bump=.03,bs=3));backdrop()
    box(.62,0,1.02,2.5,.34,2.04,NIGHT(.28),.03);text('2040',.62,-.172,1.18,.84,GOLD(.18),.02,bev=.004);text('You were there.',.62,-.172,.52,.17,GOLD(.3),.004,w=500)
    prism(tri(.62,1.66,.2,.18),-.185,-.15,GOLD(.2))
    # opened envelope lying in front
    box(-1.35,-.75,.03,1.7,1.1,.05,mat((.2,.03,.5),.55),.01,rz=.42);box(-1.15,-.95,.075,1.35,.9,.02,mat((.95,.86,.7),.6),.004,rz=.3)
    cham(.95,-.2,2.04,1.75,em=.22)
    glow(.7,1.9,5.5,(.42,.05,.9),.5);glow(.4,2.4,3.0,(1,.3,.08),.75,5.8);haze(.02,size=24,z=8)
    spot(.3,-3.2,6,.6,0,1.2,2600,WARM,34,.7);area(-4,-2,2.5,0,0,1,120,V3,2);area(4.5,1.5,3,1,0,1.5,180,(1,.25,.3),1.5);area(.6,-5,1.2,.6,0,1.1,35,(1,.9,.8),3)
    cam(-.15,-8.2,1.75,-.15,0,1.62,50,8,2.2)
if name=='door':
    floor(mat((.02,.012,.03),.09,bump=.08,bs=4));W_=mat((.03,.018,.06),.75,bump=.25,bs=14)
    # wall with a triangular door
    a,b,h=2.0,14,5.2
    mesh([(-b,4,-1),(-a-.39,4,-1),(0,4,h),(0,4,12),(-b,4,12),(a+.39,4,-1),(b,4,-1),(b,4,12)],[(0,1,2,3,4),(5,6,7,3,2)],W_)
    for s in(-1,1):mesh([(s*a,4,0),(0,4,h),(0,5.2,h),(s*a,5.2,0)],[(0,1,2,3)],mat((.9,.5,.2),.4,e=(1,.45,.14),es=.9))
    E_=mat(e=(1,.6,.22),es=7);tube([(-a-.12,3.95,0),(0,3.95,h+.18),(a+.12,3.95,0)],.045,E_,poly=True)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,11,3),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(5.2,9,1);add(o,mat(e=(1,.42,.12),es=1.15))
    text('2040',0,9,2.5,2.0,mat(e=(1,.9,.7),es=5),.02)
    cham(.1,-.35,.42,1.4,em=.2,hue=.6);box(0,0,.2,1.5,.66,.42,NIGHT(.3),.02)
    area(0,3,7,0,0,0,260,V3,4);area(-6,-3,4,0,1,0,160,(1,.2,.35),3);spot(0,-4,6,.1,0,.8,420,WARM,24,.8)
    haze(.022,size=34,z=12);cam(0,-9.6,1.55,0,0,2.1,40,shx=-.13)
if name=='hall':
    floor(mat((.02,.013,.035),.07,bump=.05,bs=3))
    ys=[(2027,'12 cities'),(2030,'1 million'),(2034,'First in region'),(2037,'30 countries')]
    for s in(-1,1):
        for i in range(5):
            y=i*3.2;x=s*3.1;box(x+s*.25,y,2.1,.12,2.5,4.2,NIGHT(.35),.02)
            c=[(1,.5,.1),(1,.09,.1),(.5,.04,1),(.06,.22,1),(1,.35,.05)][(i+(s>0)*2)%5]
            e=mat((.1,.06,.1),.3,e=c,es=.85);box(x+s*.16,y,2.15,.03,2.2,3.5,e,.01)
            yr=str(2027+i*3+(1 if s>0 else 0));text(yr,x+s*.12,y,2.5,.78,mat(e=(1,.93,.8),es=3.2),.01,rz=90 if s<0 else -90)
            tube([(x+s*.1,y-1.1,.25),(x+s*.1,y+1.1,.25)],.02,mat(e=c,es=7),poly=True)
    prism([(-1.5,.0),(1.5,.0),(0,3.4)],16.2,16.5,mat(e=(1,.62,.25),es=3));text('2040',0,16.1,.95,.8,mat((.05,.02,.06),.4),.01)
    for i in range(6):tube([(-2.2,i*3.2-1.6,5.2),(2.2,i*3.2-1.6,5.2)],.03,mat(e=(1,.8,.55),es=9),poly=True)
    cyl(.95,-2.6,.5,.62,1.0,NIGHT(.25),.02);cyl(.95,-2.6,1.0,.635,.03,GOLD(.2));cham(.93,-3.1,1.02,1.5,em=.2,hue=.43)
    spot(.4,-6,6,.95,-2.6,1.4,620,WARM,24,.8);area(0,6,5.4,0,6,0,260,(1,.7,.5),3,14)
    haze(.012,size=44,z=9);cam(-.15,-9,1.7,-.1,0,1.85,34,shx=-.06)
if name=='crystal' or name=='desk':
    day=name=='desk'
    G=mat((1,1,1),.0,t=1,ior=1.5)
    def crystal(x,y,z,k=1):
        prism([(x-.62*k,z),(x+.62*k,z),(x,z+1.75*k)],y-.2*k,y+.2*k,G,.02*k);text('Sara',x,y-.02,z+.46*k,.27*k,GOLD(.2) if not day else mat((.9,.5,.12),.3,.9,e=(1,.6,.2),es=.25),.012);text('2040',x,y-.02,z+.2*k,.13*k,GOLD(.2) if not day else mat((.9,.5,.12),.3,.9,e=(1,.6,.2),es=.25),.008,w=500)
    if not day:
        floor(mat((.015,.01,.03),.1,bump=.03,bs=3));backdrop((.02,.008,.05),7)
        for i,(x,y) in enumerate([(-3.6,3),(-1.9,4.2),(2.9,3.4),(4.6,4.6),(.6,5.4)]):
            cyl(x,y,.55,.5,1.1,NIGHT(.3),.02);crystal(x,y,1.1,.85);spot(x,y-1,6,x,y,1.4,900,[(1,.7,.4),(.8,.3,1),(1,.35,.3)][i%3],18,.7)
        cyl(.35,0,.5,.95,1.0,NIGHT(.2),.03);cyl(.35,0,1.0,.96,.035,GOLD(.2));crystal(-.02,-.12,1.02,1.12)
        glow(.2,2.2,5.5,(.45,.05,.95),.5);glow(-.1,1.9,2.9,(1,.36,.08),1.1,5.8);haze(.018,size=24,z=8)
        box(1.15,.2,.5,.6,.6,1.0,NIGHT(.3),.02);cham(1.2,-.18,1.02,1.5,em=.2,hue=.56)
        spot(-.2,-2.6,6.4,.2,0,1.6,2200,WARM,26,.7);area(-3.5,1.5,2.5,0,0,1.8,45,V3,1.6);area(3.2,2,2.5,.2,0,1.8,70,(1,.3,.3),1.2);area(0,2.6,1.9,0,0,1.8,60,(1,.9,.8),1.6)
        cam(.2,-7.2,2.05,.2,0,1.88,43,7,2.4,shx=-.16)
    else:
        world((1,.8,.62),.22);wood=mat((.36,.19,.09),.38,coat=.25,bump=.12,bs=22)
        box(0,.4,-.06,8,3.4,.12,wood,.02)
        box(0,3.6,2,16,.1,9,mat((.62,.5,.42),.9))
        # window light with bars
        for x in(-3.1,-1.5,.1):box(x,3.45,2.5,.09,.12,5,mat((.95,.93,.9),.5))
        box(-1.5,3.45,3.6,3.3,.12,.09,mat((.95,.93,.9),.5));box(-1.5,3.52,2.6,3.2,.02,4.6,mat(e=(1,.88,.7),es=1.7))
        crystal(-.35,-.35,0,1.0)
        for i,(c,r) in enumerate([((.35,.05,.5),.05),((.9,.35,.2),-.07),((.05,.06,.18),.02)]):box(1.3,.15,.09+i*.18,1.75,1.15,.17,mat(c,.6),.012,rz=r)
        cham(1.15,-.5,.54,1.4,em=.16,hue=.36)
        box(-2.45,.55,.03,1.7,1.15,.05,mat((.55,.55,.58),.3,.9),.02,rz=.25);box(-2.6,1.12,.62,1.7,.05,1.15,mat((.05,.05,.07),.2),.02,rz=.25,rx=-.22)
        cyl(-1.45,-.75,.17,.19,.34,mat((.93,.9,.86),.25,coat=1),.02);cyl(-1.45,-.75,.33,.165,.02,mat((.12,.05,.02),.15))
        d=bpy.data.lights.new('sun','SUN');d.energy=3.4;d.color=(1,.78,.52);d.angle=.02;o=bpy.data.objects.new('sun',d);C.objects.link(o);o.rotation_euler=(math.radians(52),0,math.radians(-58));area(-1.5,3.2,3,0,0,0,170,(1,.85,.65),3);area(1,-4,3,0,0,.6,60,(1,.9,.85),4)
        cam(.2,-6.9,1.4,.2,0,1.02,43,6.5,2.2,shx=-.15)
if name=='wall':
    floor(mat((.03,.02,.04),.12,bump=.04,bs=3));bpy.ops.mesh.primitive_plane_add(size=40,location=(0,2,0),rotation=(math.pi/2,0,0));add(bpy.context.object,mat((.02,.013,.035),.45))
    random.seed(4);P=[(1,.5,.1),(1,.2,.04),(1,.05,.12),(.5,.03,1)];ms=[mat(e=c,es=2.6) for c in P];off=mat((.07,.05,.11),.4,coat=.3)
    R=13;w=.42;h=.37;cx=.35
    for r in range(R):
        for i in range(2*(R-r)-1):
            up=i%2==0;x=cx-(R-r-1)*w/2+i*w/2;z=.75+r*h;p=[(x-w*.42,z+.03),(x+w*.42,z+.03),(x,z+h*.9)] if up else [(x-w*.42,z+h*.94),(x+w*.42,z+h*.94),(x,z+h*.07)]
            on=random.random()<.93-.055*r;k=min(3,max(0,int((x-cx+2.6)/1.3)));prism(p,1.9,1.96,ms[k] if on else off)
    box(2.2,-.55,.5,1.5,.8,1.0,NIGHT(.3),.02);cham(2.15,-.98,1.0,1.5,em=.2,hue=.54)
    spot(1,-5,5,1.9,-.7,1,420,WARM,24,.8);area(-4,-3,3,0,0,1,60,V3,3)
    haze(.012,size=30,z=9);cam(.3,-9.6,2.3,.3,0,2.6,38,shx=-.14)
def chair(x,y,m,rz=0):
    box(x,y,.46,.44,.42,.05,m,.02,rz=rz);box(x,y-.2,.78,.44,.04,.5,m,.02,rz=rz)
    for i in(-1,1):
        for j in(-1,1):cyl(x+i*.18,y+j*.17,.22,.013,.45,mat((.5,.5,.52),.3,1),v=12)
GREY=lambda v=.5,r=.6:mat((v,v,v*1.02),r)
def dull():world((.75,.78,.8),.42);floor(GREY(.3,.5));bpy.ops.mesh.primitive_plane_add(size=40,location=(0,5,0),rotation=(math.pi/2,0,0));add(bpy.context.object,GREY(.5,.9));area(0,-1,6,0,0,0,330,(.93,.97,1),5)
def table(night):
    if night:floor(mat((.015,.01,.03),.1,bump=.03,bs=3));backdrop((.03,.01,.07),6);glow(0,2.0,5.6,(.45,.05,.95),.42,5.9);glow(0,2.1,3.0,(1,.32,.08),.8,5.8);haze(.02,size=24,z=8);box(0,.2,.45,7,2.6,.9,NIGHT(.14),.02)
    else:dull();box(0,.2,.45,7,2.6,.9,GREY(.6,.5),.02)
def lampon(x=0,e=1300):spot(x-.3,-3,6.4,x,0,1.6,e*1.7,WARM,34,.8);area(-4,1.6,2.6,0,0,1.6,200,V3,1.6);area(4,1.4,2.6,0,0,1.6,170,(1,.2,.25),1.4);area(0,-5,2.2,0,0,1.6,45,(1,.9,.8),3)
TC=lambda:cam(0,-7.4,2.15,0,0,1.82,50)
B_='/home/claude/'
if name=='u_gift':
    table(0);w=mat((.78,.78,.77),.5);box(0,0,1.32,1.5,1.2,.84,w,.02);box(0,0,1.78,1.58,1.28,.16,w,.02);rb=GREY(.42,.4)
    box(0,0,1.36,.2,1.22,.86,rb,.005);box(0,0,1.79,.2,1.3,.17,rb,.005);box(0,0,1.79,1.6,.2,.17,rb,.005)
    for s_ in(-1,1):tube([(0,0,1.88),(s_*.3,0,2.16),(s_*.5,0,2.0),(s_*.28,0,1.89),(0,0,1.88)],.035,rb)
    TC()
if name=='l_gift':
    table(1);card(B_+'book.png',.05,-.2,.9,2.15,px=.5,pz=.018,em=.5,rough=.4);lampon(0,1500);TC()
if name=='u_sales':
    table(0);fr=GREY(.16,.4);box(0,0,1.75,1.95,.07,1.45,fr,.015,rx=-.1);box(0,-.05,1.75,1.8,.03,1.3,mat((.86,.86,.84),.7),0,rx=-.1)
    text('CERTIFICATE',0,-.14,2.12,.19,GREY(.2),.002,rx=84);text('of appreciation',0,-.12,1.93,.1,GREY(.3),.002,rx=84,w=500);box(0,-.085,1.62,1.0,.01,.012,GREY(.4),0,rx=-.1);box(-.45,-.07,1.3,.45,.01,.01,GREY(.4),0,rx=-.1);box(.45,-.07,1.3,.45,.01,.01,GREY(.4),0,rx=-.1)
    TC()
if name=='l_sales':
    table(1);card(B_+'troph.png',.62,-.2,.9,2.45,px=.5,pz=.03,em=.4,rough=.35);card(B_+'game.png',-.78,-.1,.9,2.0,px=.5,pz=.03,em=.75,rough=.3);lampon(.2,1300);TC()
def crowd(rows,cols,m,y0=-2.4,dx=.72,dy=.85):
    for j in range(rows):
        for i in range(cols):chair((i-(cols-1)/2)*dx,y0+j*dy,m)
if name=='u_launch':
    dull();box(0,3.6,.2,7,2,.4,GREY(.2),.01);box(0,4.2,2.35,4.6,.08,2.6,mat((.1,.1,.1),.4,e=(.8,.84,.9),es=.75),.01)
    text('Our strategy',-1.95,4.13,3.2,.36,GREY(.15),.002,al='LEFT')
    for i,w_ in enumerate((3.4,2.9,3.2,2.2)):box(-1.8,4.14,2.68-i*.34,.07,.01,.07,GREY(.25));box(-1.6+w_/2,4.14,2.68-i*.34,w_,.01,.07,GREY(.35))
    box(2.75,3.1,.95,.55,.4,1.15,GREY(.25),.01);crowd(5,9,GREY(.22));cam(0,-8.2,2.7,0,1,1.75,38)
if name=='l_launch':
    floor(mat((.02,.013,.035),.07,bump=.05,bs=3))
    for s in(-1,1):
        for i in range(5):
            y=i*3.2;x=s*3.1;c=[(1,.5,.1),(1,.09,.1),(.5,.04,1),(.06,.22,1),(1,.35,.05)][(i+(s>0)*2)%5];box(x+s*.25,y,2.1,.12,2.5,4.2,NIGHT(.35),.02);box(x+s*.16,y,2.15,.03,2.2,3.5,mat((.1,.06,.1),.3,e=c,es=.85),.01);text(str(2027+i*3+(s>0)),x+s*.12,y,2.5,.78,mat(e=(1,.93,.8),es=3.2),.01,rz=90 if s<0 else -90);tube([(x+s*.1,y-1.1,.25),(x+s*.1,y+1.1,.25)],.02,mat(e=c,es=7),poly=True)
    prism([(-1.9,0),(1.9,0),(0,4.3)],12.2,12.5,mat(e=(1,.62,.25),es=3));text('2040',0,12.1,1.2,1.0,mat((.05,.02,.06),.4),.01)
    haze(.012,size=44,z=9);cam(0,-8.2,1.9,0,0,2.0,36)
if name=='u_match':
    dull();box(0,3.4,1.95,3.2,.09,1.85,mat((.02,.02,.02),.2),.02);bpy.ops.mesh.primitive_plane_add(size=1,location=(0,3.34,1.95),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(3.05,1.7,1);add(o,mat((.05,.05,.05),.3,e=(.32,.42,.34),es=.9))
    ln=mat(e=(.8,.85,.8),es=.9);box(0,3.33,1.95,.02,.005,1.6,ln);tube([(.32*math.cos(a*math.pi/12),3.33,1.95+.32*math.sin(a*math.pi/12)) for a in range(24)],.01,ln,True);box(0,3.33,1.95,2.8,.005,.0001,ln)
    for s_ in(-1,1):tube([(s_*1.4,3.33,1.55),(s_*1.0,3.33,1.55),(s_*1.0,3.33,2.35),(s_*1.4,3.33,2.35)],.01,ln,poly=True)
    cyl(0,3.5,.5,.05,1.0,GREY(.2));box(0,3.5,.04,1.3,.7,.06,GREY(.2),.01);crowd(4,7,mat((.72,.72,.72),.5),-1.6,.85,.95);cam(0,-7.6,2.4,0,1,1.6,40)
if name=='l_match':
    world((.1,.02,.14),.5);floor(mat((.5,.28,.2),.75,bump=.9,bs=3));bpy.ops.mesh.primitive_plane_add(size=50,location=(0,14,0),rotation=(math.pi/2,0,0));M=mat(e=(1,1,1),es=1);o=add(bpy.context.object,M);n=M.node_tree.nodes;g=n.new('ShaderNodeTexGradient');m_=n.new('ShaderNodeMapping');t=n.new('ShaderNodeTexCoord');cr=n.new('ShaderNodeValToRGB');L=M.node_tree.links;L.new(t.outputs['Object'],m_.inputs[0]);m_.inputs['Rotation'].default_value=(0,0,-math.pi/2);m_.inputs['Scale'].default_value=(.1,.1,.1);m_.inputs['Location'].default_value=(0,0,0);L.new(m_.outputs[0],g.inputs[0]);L.new(g.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements;e[0].color=(1,.25,.06,1);e[1].color=(.07,.01,.16,1);q=cr.color_ramp.elements.new(.4);q.color=(.8,.03,.25,1);L.new(cr.outputs[0],n['Principled BSDF'].inputs['Emission Color']);n['Principled BSDF'].inputs['Emission Strength'].default_value=.34
    PK=mat(e=(1,.05,.35),es=7);CY=mat(e=(.03,.7,1),es=6);OR=mat(e=(1,.35,.05),es=6)
    # neon palms
    def palm(x,y,h,k,ph):
        tube([(x,y,0),(x+.1*k,y,h*.5),(x+.35*k,y,h)],.045,OR)
        for i in range(8):
            a=math.pi*(i/7)*1.16-.25;l=1.15+.1*(i%2);dx=math.cos(a)*l;dz=math.sin(a)*l*.62;X=x+.35*k;tube([(X,y,h),(X+dx*.55,y+.05*i,h+dz*.8+.3),(X+dx*1.1,y+.05*i,h+dz*.5-.45)],.035,ph)
    palm(-2.6,2.2,3.3,1,PK);palm(2.9,3.2,3.7,-1,CY);palm(3.9,1.4,2.7,-1,PK)
    tube([(0+1.65*math.cos(a*math.pi/24),6,3.0+1.65*math.sin(a*math.pi/24)) for a in range(48)],.05,OR,True)
    for i in range(5):box(0,6.02,1.75+i*.3,2*math.sqrt(max(0,1.65**2-(1.25-i*.3)**2)),.03,.1,mat(e=(1,.2,.1),es=2.2))
    text('MIAMI',0,2.6,3.15,1.05,PK,.02,bev=.012);text('JEDDAH',0,2.6,2.45,.36,CY,.01,w=500)
    # lifeguard tower
    wd=mat((.1,.62,.62),.5);pk=mat((.95,.3,.42),.5);wh=mat((.9,.85,.8),.5);x=-.95;y=.3
    for i in(-1,1):
        for j in(-1,1):box(x+i*.5,y+j*.42,.42,.07,.07,.95,wh,ry=.12*i)
    box(x,y,.92,1.6,1.25,.07,wh,.01);box(x,y+.12,1.35,1.05,.85,.8,wd,.01);box(x,y-.32,1.36,.6,.02,.42,mat((.05,.02,.08),.1,e=(1,.5,.2),es=1.2));prism([(x-.85,1.74),(x+.85,1.74),(x,2.15)],y-.7,y+.7,pk,.01)
    for i in range(5):box(x+.95+i*.16,y-.1,.8-i*.17,.2,.55,.03,wh)
    cyl(1.5,-.2,.95,.02,1.9,wh,v=12);cyl(1.5,-.2,1.85,.95,.4,pk,v=8,r2=.03);box(1.35,-.55,.16,.6,1.35,.08,mat((1,.75,.2),.6),.02,rz=.2);box(1.22,.1,.36,.6,.08,.6,mat((1,.75,.2),.6),.02,rz=.2,rx=-.5)
    area(-1,-4,4,-.3,0,1,300,(1,.55,.35),3);area(3,-2,3,1,0,.8,120,(1,.15,.5),2);cam(0,-8.0,1.75,0,0,2.02,40)
if name[:2] in('u_','l_'):shoot((1360,1020))
else:shoot()
