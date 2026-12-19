import bpy,sys,math,random
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
name=A[0];PORT=float(A[2]) if len(A)>2 else 0;Q=A[1] if len(A)>1 else 'lo'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=bpy.context.collection
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=8;S.cycles.transmission_bounces=8;S.cycles.caustics_reflective=False;S.cycles.caustics_refractive=False
S.cycles.samples={'lo':20,'hi':20}[Q];S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.04;S.cycles.sample_clamp_indirect=6
S.render.resolution_x,S.render.resolution_y=(1520,950);S.render.resolution_percentage=32 if Q=='lo' else 100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;bgN=W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground')
def world(c,s=1):bgN.inputs[0].default_value=(*c,1);bgN.inputs[1].default_value=s
world((.02,.012,.045),1)
def mat(c=(.8,.8,.8),r=.5,m=0,e=None,es=0,t=0,ior=1.45,coat=0,bump=0,bs=30):
    M=bpy.data.materials.new('m');M.use_nodes=True;n=M.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m;p.inputs['Transmission Weight'].default_value=t;p.inputs['IOR'].default_value=ior;p.inputs['Coat Weight'].default_value=coat
    if e:p.inputs['Emission Color'].default_value=(*e,1);p.inputs['Emission Strength'].default_value=es
    if bump:
        x=n.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=bs;x.inputs['Detail'].default_value=6;b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.02;M.node_tree.links.new(x.outputs[0],b.inputs['Height']);M.node_tree.links.new(b.outputs[0],p.inputs['Normal'])
    return M
GOLD=lambda r=.25:mat((1,.58,.18),r,1,e=(1,.5,.12),es=.3);NIGHT=lambda r=.35:mat((.018,.011,.035),r,0,coat=.6)
def add(o,m=None,bev=0,seg=3):
    if m:o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE'
        for f in getattr(o.data,'polygons',[]):f.use_smooth=True
    return o
def box(x,y,z,sx,sy,sz,m,bev=0,rz=0,rx=0,ry=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(rx,ry,rz));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(o,m,bev)
def cyl(x,y,z,r,h,m,bev=0,v=64,r2=None,rx=0,ry=0):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=(x,y,z),rotation=(rx,ry,0))
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=v,location=(x,y,z),rotation=(rx,ry,0))
    return add(bpy.context.object,m,bev)
def mesh(vs,fs,m,bev=0):
    d=bpy.data.meshes.new('d');d.from_pydata(vs,[],fs);d.update();o=bpy.data.objects.new('o',d);C.objects.link(o);return add(o,m,bev)
def prism(pts,y0,y1,m,bev=0):# polygon in xz pushed along y
    n=len(pts);v=[(a,y0,b) for a,b in pts]+[(a,y1,b) for a,b in pts];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    o=mesh(v,f,m);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
    if bev:add(o,None,bev)
    return o
F={}
def text(s,x,y,z,h,m,ext=.01,rx=90,rz=0,al='CENTER',w=600,bev=0):
    if w not in F:F[w]=bpy.data.fonts.load(f'/home/claude/pop{w}.ttf')
    c=bpy.data.curves.new('t','FONT');c.body=s;c.font=F[w];c.size=h;c.extrude=ext;c.bevel_depth=bev;c.align_x=al;c.align_y='CENTER';c.resolution_u=6;o=bpy.data.objects.new('t',c);C.objects.link(o);o.location=(x,y,z);o.rotation_euler=(math.radians(rx),0,math.radians(rz));c.materials.append(m);return o
def tube(pts,r,m,cyc=False,poly=False):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('POLY' if poly else 'NURBS');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_cyclic_u=cyc
    if not poly:s.use_endpoint_u=not cyc;s.order_u=min(4,len(pts))
    o=bpy.data.objects.new('c',c);C.objects.link(o);c.materials.append(m);return o
def area(x,y,z,tx,ty,tz,e,c=(1,.82,.58),s=1,s2=None,spread=180):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.color=c;d.size=s
    if s2:d.shape='RECTANGLE';d.size_y=s2
    d.spread=math.radians(spread);o=bpy.data.objects.new('a',d);C.objects.link(o);o.visible_glossy=False;o.visible_transmission=False;o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,tz))-o.location).to_track_quat('-Z','Y').to_euler();return o
def spot(x,y,z,tx,ty,tz,e,c=(1,.82,.55),ang=40,bl=.6,r=.15):
    d=bpy.data.lights.new('s','SPOT');d.energy=e;d.color=c;d.spot_size=math.radians(ang);d.spot_blend=bl;d.shadow_soft_size=r;o=bpy.data.objects.new('s',d);C.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,tz))-o.location).to_track_quat('-Z','Y').to_euler();return o
def cam(x,y,z,tx,ty,tz,lens=50,f=None,st=2.8,shx=0,shy=0):
    d=bpy.data.cameras.new('c');d.lens=lens;d.shift_x=shx;d.shift_y=shy;o=bpy.data.objects.new('c',d);C.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,tz))-o.location).to_track_quat('-Z','Y').to_euler();S.camera=o
    if PORT:d.sensor_fit='HORIZONTAL';d.lens=lens*PORT;d.shift_x=0
    if f:d.dof.use_dof=True;d.dof.focus_distance=f;d.dof.aperture_fstop=st
    return o
def card(path,x,y,z,h,px=.5,pz=0,em=.35,hue=.5,sat=1,val=1,flip=False,rz=0,rough=.5,tint=None):
    """photo cut-out standing in the set: anchor (px,pz) of the picture sits at x,z"""
    im=bpy.data.images.load(path,check_existing=True);a=im.size[0]/im.size[1];w=h*a;l=-px*w;b=-pz*h
    if flip:l=-(1-px)*w
    d=bpy.data.meshes.new('p');d.from_pydata([(l,0,b),(l+w,0,b),(l+w,0,b+h),(l,0,b+h)],[],[(0,1,2,3)]);u=d.uv_layers.new();
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[i].uv=(1-q[0] if flip else q[0],q[1])
    o=bpy.data.objects.new('p',d);C.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,rz)
    M=bpy.data.materials.new('p');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;N.clear();t=N.new('ShaderNodeTexImage');t.image=im;hs=N.new('ShaderNodeHueSaturation');hs.inputs['Hue'].default_value=hue;hs.inputs['Saturation'].default_value=sat;hs.inputs['Value'].default_value=val
    p=N.new('ShaderNodeBsdfPrincipled');p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=.15;tr=N.new('ShaderNodeBsdfTransparent');mx=N.new('ShaderNodeMixShader');out=N.new('ShaderNodeOutputMaterial');L.new(t.outputs['Color'],hs.inputs['Color']);col=hs.outputs['Color']
    L.new(col,p.inputs['Base Color']);L.new(col,p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=em;L.new(t.outputs['Alpha'],mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(p.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],out.inputs[0]);d.materials.append(M);return o
CH='/home/claude/cham.png'
def cham(x,y,z,h=1,**k):return card(CH,x,y,z,h,px=.45,pz=.272,**k)
def haze(d=.02,c=(1,1,1),size=40,z=8,an=.5):
    M=bpy.data.materials.new('v');M.use_nodes=True;N=M.node_tree.nodes;N.clear();v=N.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=d;v.inputs['Color'].default_value=(*c,1);v.inputs['Anisotropy'].default_value=an;o=N.new('ShaderNodeOutputMaterial');M.node_tree.links.new(v.outputs[0],o.inputs['Volume']);b=box(0,0,z/2,size,size,z,M);return b
def shoot(wh=None):
    if wh:S.render.resolution_x,S.render.resolution_y=wh
    if PORT:S.render.resolution_x,S.render.resolution_y=(900,1500)
    S.render.image_settings.file_format='PNG';S.render.filepath=f'/home/claude/r/{name}{"P" if PORT else ""}_{Q}.png';bpy.ops.render.render(write_still=True)

def glow(x,z,r,c,es,y=6):
    bpy.ops.mesh.primitive_plane_add(size=2*r,location=(x,y,z),rotation=(math.pi/2,0,0));o=bpy.context.object;M=bpy.data.materials.new('g');M.use_nodes=True;N=M.node_tree.nodes;L=M.node_tree.links;N.clear();t=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/r,1/r,1/r);g=N.new('ShaderNodeTexGradient');g.gradient_type='QUADRATIC_SPHERE';e=N.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=es;tr=N.new('ShaderNodeBsdfTransparent');ad=N.new('ShaderNodeAddShader');u=N.new('ShaderNodeOutputMaterial');L.new(t.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],g.inputs[0]);L.new(g.outputs[0],mu.inputs[0]);L.new(mu.outputs[0],e.inputs[1]);L.new(e.outputs[0],ad.inputs[0]);L.new(tr.outputs[0],ad.inputs[1]);L.new(ad.outputs[0],u.inputs[0]);o.data.materials.append(M);return o
