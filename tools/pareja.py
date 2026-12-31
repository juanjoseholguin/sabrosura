# Sabrosura: la pareja. Cuerpos MPFB (CC0) y trajes propios de salsa caleña (lentejuela, flecos, zapato plateado).
# blender -b -P pareja.py -- salida.png vista(pareja|ella|el|caras) pct muestras [guardar.blend]
import bpy,bmesh,math,os,random,sys
from mathutils import Vector,Matrix,Quaternion,noise
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
D=LS.get_user_data(); GES=os.path.join(LS.get_mpfb_data('targets'),'expression','units'); X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
upd=lambda:bpy.context.view_layer.update()
def mat(n,c,r=.5,metal=0,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m,m.node_tree.nodes,m.node_tree.links,b
def lentejuela(n,c,esc=230,desorden=.55):
    m,N,L,b=mat(n,c,.24,.92); t=N.new('ShaderNodeTexCoord'); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=esc; v.inputs['Randomness'].default_value=.35; L.new(t.outputs['Object'],v.inputs['Vector'])
    s=N.new('ShaderNodeVectorMath'); s.operation='SUBTRACT'; s.inputs[1].default_value=(.5,.5,.5); L.new(v.outputs['Color'],s.inputs[0]); q=N.new('ShaderNodeVectorMath'); q.operation='SCALE'; q.inputs['Scale'].default_value=desorden; L.new(s.outputs[0],q.inputs[0])
    g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeVectorMath'); a.operation='ADD'; L.new(g.outputs['Normal'],a.inputs[0]); L.new(q.outputs[0],a.inputs[1]); z=N.new('ShaderNodeVectorMath'); z.operation='NORMALIZE'; L.new(a.outputs[0],z.inputs[0]); L.new(z.outputs[0],b.inputs['Normal'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.45; r.color_ramp.elements[0].color=(*c,1); r.color_ramp.elements[1].position=.72; r.color_ramp.elements[1].color=(*[x*.12 for x in c],1); L.new(v.outputs['Distance'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); return m
def saten(n,c):
    m,N,L,b=mat(n,c,.34,0,Anisotropic=.5); t=N.new('ShaderNodeTexCoord'); w=N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=9; L.new(t.outputs['Object'],w.inputs['Vector']); u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.25; u.inputs['Distance'].default_value=.012; L.new(w.outputs[0],u.inputs['Height']); L.new(u.outputs[0],b.inputs['Normal']); return m
def tinte(o,c,todos=False,gamma=1):
    for s in o.material_slots:
        if not s.material: continue
        T=s.material.node_tree
        for t in [x for x in T.nodes if x.type=='TEX_IMAGE' and x.image and (todos or 'diffuse' in (x.image.name+x.name+x.label).lower()) and x.outputs[0].links]:
            ds=[l.to_socket for l in t.outputs[0].links]; g=T.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value=gamma; T.links.new(t.outputs[0],g.inputs[0]); m=T.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='MULTIPLY'; m.inputs[0].default_value=1; m.inputs[7].default_value=(*c,1); T.links.new(g.outputs[0],m.inputs[6])
            for d in ds: T.links.new(m.outputs[2],d)
def pieza(P,n,keep,off,mt,cortes=(),sub=2,gr=.0022,grupo='helper-tights'):
    """ropa a la medida: copia las caras del cuerpo que cumplen keep, las separa y corta bordes limpios"""
    b,rig=P['b'],P['rig']; gi={g.name:g.index for g in b.vertex_groups}; ht=gi[grupo]; me=b.data; ok={v.index for v in me.vertices if any(g.group==ht and g.weight>.5 for g in v.groups) and keep(v.co)}
    F=[p for p in me.polygons if all(i in ok for i in p.vertices)]; us=sorted({i for p in F for i in p.vertices}); mp={i:k for k,i in enumerate(us)}; m=bpy.data.meshes.new(n); m.from_pydata([me.vertices[i].co for i in us],[],[[mp[i] for i in p.vertices] for p in F]); m.update()
    for v,nn in zip(m.vertices,[v.normal.copy() for v in m.vertices]): v.co+=nn*(off(v.co) if callable(off) else off)
    o=bpy.data.objects.new(n,m); bpy.context.collection.objects.link(o); o.parent=rig; m.materials.append(mt); H={x.name for x in rig.data.bones}; ix={i:q for q,i in gi.items() if q in H}
    for i in us:
        for g in me.vertices[i].groups:
            if g.group in ix: (o.vertex_groups.get(ix[g.group]) or o.vertex_groups.new(name=ix[g.group])).add([mp[i]],g.weight,'REPLACE')
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='s'); bm=bmesh.new(); bm.from_mesh(m)
    for co,no,fl in cortes:
        Q=[f for f in bm.faces if fl is None or fl(f.calc_center_median())]; bmesh.ops.bisect_plane(bm,geom=list({v for f in Q for v in f.verts})+list({e for f in Q for e in f.edges})+Q,plane_co=co,plane_no=no,dist=1e-5); no=Vector(no); bmesh.ops.delete(bm,geom=[f for f in bm.faces if (fl is None or fl(f.calc_center_median())) and (f.calc_center_median()-Vector(co)).dot(no)>0],context='FACES')
    bm.to_mesh(m); bm.free()
    for p in m.polygons: p.use_smooth=True
    a=o.modifiers.new('A','ARMATURE'); a.object=rig; t=o.modifiers.new('t','SOLIDIFY'); t.thickness=gr; t.offset=1; P['ropa'].append(o); return o
def rigido(P,n,verts,caras,hueso,mt,sub=1):
    m=bpy.data.meshes.new(n); m.from_pydata(verts,[],caras); m.update(); m.materials.append(mt); o=bpy.data.objects.new(n,m); bpy.context.collection.objects.link(o); o.parent=P['rig']; g=o.vertex_groups.new(name=hueso); g.add(range(len(verts)),1,'REPLACE'); a=o.modifiers.new('A','ARMATURE'); a.object=P['rig']
    for p in m.polygons: p.use_smooth=True
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
TOR={'lowerarm':((0,None),(.5,'lowerarm_t1'),(1,'lowerarm_t2')),'upperarm':((0,'upperarm_t0'),(.5,'upperarm_t1'),(1,None))}
def huesos_torsion(b,rig):
    """reparte el giro a lo largo del antebrazo y del brazo, como el radio sobre el cubito: la muneca no se estrangula"""
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=rig; rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); E=rig.data.edit_bones
    for h,T in TOR.items():
        for s in 'lr':
            for _,n in T:
                if n: o=E[f'{h}_{s}']; q=E.new(f'{n}_{s}'); q.head,q.tail,q.roll=o.head,o.tail,o.roll; q.parent=o; q.use_deform=True
    bpy.ops.object.mode_set(mode='OBJECT'); B=rig.data.bones
    for h,T in TOR.items():
        for s in 'lr':
            g=b.vertex_groups[f'{h}_{s}']; a=B[f'{h}_{s}'].head_local; c=B[('hand_' if h=='lowerarm' else 'lowerarm_')+s].head_local; ax=c-a; G=[(p,g if n is None else b.vertex_groups.new(name=f'{n}_{s}')) for p,n in T]
            for v in b.data.vertices:
                w=next((x.weight for x in v.groups if x.group==g.index),0)
                if w<=0: continue
                t=max(0,min(1,(v.co-a).dot(ax)/ax.length_squared)); 
                for p,q in G:
                    k=max(0,1-abs(t-p)*2)
                    if q==g or k>0: q.add([v.index],w*k,'REPLACE')
def cuerpo(mujer):
    d=TS.get_default_macro_info_dict(); d.update(gender=0. if mujer else 1.,age=.5,muscle=.62 if mujer else .66,weight=.46 if mujer else .42,height=.52 if mujer else .56,proportions=.75,cupsize=.45,firmness=.7); d['race']=dict(asian=.12,caucasian=.40 if mujer else .55,african=.48 if mujer else .33)
    b=HS.create_human(scale=.1,macro_detail_dict=d); TG=LS.get_mpfb_data('targets')
    # rasgos propios: que no parezcan el maniquí de fábrica
    R={'head/head-oval':.45,'*cheek/%s-cheek-bones-incr':.45,'nose/nose-scale-horiz-decr':.30,'nose/nose-width3-decr':.25,'nose/nose-point-up':.25,'mouth/mouth-upperlip-volume-incr':.45,'mouth/mouth-lowerlip-volume-incr':.45,'mouth/mouth-cupidsbow-incr':.4,'*eyes/%s-eye-scale-incr':.50,'*eyes/%s-eye-corner2-up':.35,'*eyes/%s-eye-height2-incr':.45,'chin/chin-width-decr':.30,'chin/chin-height-decr':.15,'forehead/forehead-scale-vert-decr':.25} if mujer else {'head/head-rectangular':.30,'head/head-fat-decr':.35,'*cheek/%s-cheek-bones-incr':.40,'chin/chin-width-incr':.25,'chin/chin-prominent-incr':.30,'chin/chin-cleft-incr':.25,'forehead/forehead-scale-vert-decr':.55,'nose/nose-scale-vert-decr':.15,'nose/nose-width3-decr':.20,'*eyes/%s-eye-scale-incr':.35,'*eyes/%s-eye-height2-incr':.35,'mouth/mouth-scale-horiz-incr':.15,'mouth/mouth-lowerlip-volume-incr':.25}
    for k,w in R.items():
        for q in ([k[1:]%x for x in 'lr'] if k[0]=='*' else [k]): TS.load_target(b,os.path.join(TG,q+'.target.gz'),weight=w,name=q.split('/')[1])
    TS.bake_targets(b); rig=HS.add_builtin_rig(b,'game_engine'); f=lambda k,n:os.path.join(D,k,n,n+'.mhclo'); s='young_african_female' if mujer else 'young_african_male'; HS.set_character_skin(os.path.join(D,'skins',s,s+'.mhmat'),b,skin_type='ENHANCED_SSS')
    P=dict(b=b,rig=rig,ropa=[],mujer=mujer); P['ojos']=HS.add_mhclo_asset(f('eyes','high-poly'),b,asset_type='Eyes',subdiv_levels=0)
    for k,n in(('eyebrows','eyebrow006' if mujer else 'eyebrow001'),('eyelashes','eyelashes02' if mujer else 'eyelashes01'),('hair','ponytail01' if mujer else 'short04')): P[k]=HS.add_mhclo_asset(f(k,n),b,asset_type=k.capitalize(),subdiv_levels=0)
    tinte(b,(1.,.93,.86) if mujer else (1.,.90,.80),gamma=.80 if mujer else .66); tinte(P['hair'],(.16,.12,.11) if mujer else (.35,.30,.28),True)
    for sl in b.material_slots:
        if not sl.material: continue
        for T in [sl.material.node_tree]+[x.node_tree for x in sl.material.node_tree.nodes if x.type=='GROUP' and x.node_tree]:
            for q in [x for x in T.nodes if x.type=='BSDF_PRINCIPLED' and not x.inputs['Normal'].links]:
                t=T.nodes.new('ShaderNodeTexCoord'); v=T.nodes.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value=420; v.inputs['Detail'].default_value=3; T.links.new(t.outputs['Object'],v.inputs['Vector']); u=T.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.22; u.inputs['Distance'].default_value=.0009; T.links.new(v.outputs[0],u.inputs['Height']); T.links.new(u.outputs[0],q.inputs['Normal'])
    huesos_torsion(b,rig)
    B=rig.data.bones; P['h']=lambda n:B[n].head_local.copy()
    if mujer: P['afro']=HS.add_mhclo_asset(f('hair','afro01'),b,asset_type='Hair',subdiv_levels=0)
    else: P['hat']=HS.add_mhclo_asset(f('clothes','fedora01'),b,asset_type='Clothes',subdiv_levels=1)
    P['_']=0; rig.name='Ella' if mujer else 'El'; return P
def sonrisa(P,w):
    r='african' if P['mujer'] else 'caucasian'
    for n,k in w.items(): TS.load_target(P['b'],os.path.join(GES,r,n+'.target.gz'),weight=k,name=n)
def medidas(P):
    h=P['h']; wr,el=h('hand_l'),h('lowerarm_l'); ax=(wr-el).normalized(); P['br']=lambda c:(Vector((abs(c.x),c.y,c.z))-wr).dot(ax)
    P['corte']=lambda t:[(wr-ax*t,ax,lambda c:c.x>.25),(Vector((-(wr-ax*t).x,(wr-ax*t).y,(wr-ax*t).z)),Vector((-ax.x,ax.y,ax.z)),lambda c:c.x<-.25)]; return h('pelvis').z,h('neck_01').z,h('foot_l').z,abs(h('upperarm_l').x)
def viste_ella(P):
    zc,nk,ank,hb=medidas(P); fu=lentejuela('LentejuelaFucsia',(.86,.035,.26)); P['fleco_mat']=fu; oro=lentejuela('LentejuelaOro',(.95,.55,.16),260); pl,*_=mat('Plata',(.82,.82,.86),.22,1); P['plata']=pl
    pec=nk-.215   # linea del pecho
    def pl2(a,b,fuera): d=(Vector(b)-Vector(a)).normalized(); n=Vector((d.z,0,-d.x)); return n if n.dot(Vector(fuera))>0 else -n
    ex=((hb-.020,0,pec+.020),(.062,0,nk+.012)); en=((0,0,pec-.020),(.030,0,nk+.0)); ko=[]
    for k in(1,-1): m_=lambda q:Vector((q[0]*k,0,q[2])); ko+=[(m_(ex[0]),pl2(m_(ex[0]),m_(ex[1]),(k,0,.3)),lambda c,k=k:c.x*k>=0 and c.z>pec+.02 and c.y<0),(m_(en[0]),pl2(m_(en[0]),m_(en[1]),(-k,0,.3)),lambda c,k=k:c.x*k>=0 and c.y<0)]
    P['top']=pieza(P,'Top',lambda c:pec-.17<c.z<nk+.07 and abs(c.x)<hb+.03,.0055,fu,[((0,0,pec-.085),-Z,None),((0,0,nk+.018),Z,None),((0,0,pec-.02),Z,lambda c:c.y>=0 and abs(c.x)<hb+.05)]+ko)
    pieza(P,'Gargantilla',lambda c:nk-.05<c.z<nk+.08 and abs(c.x)<.13,.0075,oro,[((0,0,nk+.034),Z,None),((0,0,nk+.014),-Z,None)],gr=.003)
    pieza(P,'BandaTop',lambda c:pec-.17<c.z<pec and abs(c.x)<.26,.0085,oro,[((0,0,pec-.088),-Z,None),((0,0,pec-.066),Z,None)],gr=.003)
    P['falda']=pieza(P,'Falda',lambda c:zc-.21<c.z<zc+.16 and abs(c.x)<.30,lambda c:.007+.010*sm(zc,zc-.12,c.z),fu,[((0,0,zc+.055),Z,None),((0,0,zc-.115),-Z,None)])
    pieza(P,'Pretina',lambda c:zc-.06<c.z<zc+.17 and abs(c.x)<.30,.0115,oro,[((0,0,zc+.062),Z,None),((0,0,zc+.034),-Z,None)],gr=.003)
    for s in(.030,): pieza(P,'Pulsera',lambda c:-.16<P['br'](c)<.02 and abs(c.x)>.25,.006,oro,P['corte'](.030)+[(p,-n,f) for p,n,f in P['corte'](.075)],gr=.003)
    ta=[P['h'](x+'_l') for x in('foot','ball')]
    for sx in(1,-1):   # aretes
        hd=P['h']('head'); V=[v.co for v in P['b'].data.vertices if hd.z+.02<v.co.z<hd.z+.085 and v.co.x*sx>0 and abs(v.co.y-hd.y)<.05]; e=max(V,key=lambda c:c.x*sx); c0=Vector((e.x-.004*sx,e.y,e.z-.052)); R,r=.021,.0016; vs=[];fs=[]
        for i in range(32):
            for j in range(8): a,q=i*math.tau/32,j*math.tau/8; vs.append(c0+Vector((r*math.sin(q),(R+r*math.cos(q))*math.sin(a),(R+r*math.cos(q))*math.cos(a)))); fs.append((i*8+j,((i+1)%32)*8+j,((i+1)%32)*8+(j+1)%8,i*8+(j+1)%8))
        rigido(P,'Arete',vs,fs,'head',oro,0)
    vuelo(P); flor(P); tacon(P,pl)
def vuelo(P,largo=.40):
    """falda de vuelo a media pierna: sigue la cadera de verdad y abre en ondas"""
    zc=P['h']('pelvis').z+.052; N,K=120,16; V=[v.co for v in P['b'].data.vertices if v.index<13380 and abs(v.co.x)<.27 and zc-.5<v.co.z<zc+.05]; cy=sum(v.y for v in V if abs(v.z-zc)<.03)/max(1,sum(abs(v.z-zc)<.03 for v in V)); vs=[];uv=[];R=[0]*N
    for k in range(K+1):
        t=k/K; z=zc-largo*t; q=[v for v in V if abs(v.z-z)<.018]; rad=[max([math.hypot(v.x,v.y-cy) for v in q if abs((math.atan2(v.y-cy,v.x)-i*math.tau/N+math.pi)%math.tau-math.pi)<.13] or [0]) if t<.55 else 0 for i in range(N)]
        for i in range(N): a=i*math.tau/N; R[i]=max(rad[i]+.013+.016*sm(.05,.35,t),R[i]+(.0125 if k else 0)*(.55+.45*t))
        S=[sum(R[(i+j)%N] for j in range(-3,4))/7 for i in range(N)]
        for i in range(N): a=i*math.tau/N; w=.024*t**1.4*math.sin(a*11+.6*math.sin(a*3)); vs.append(Vector(((max(S[i],R[i]*.985)+w)*math.cos(a),cy+(max(S[i],R[i]*.985)+w)*math.sin(a),z))); uv.append((i/N,t))
    fs=[(k*N+i,(k+1)*N+i,(k+1)*N+(i+1)%N,k*N+(i+1)%N) for k in range(K) for i in range(N)]; m=bpy.data.meshes.new('Vuelo'); m.from_pydata(vs,[],fs); m.update(); L=m.uv_layers.new(name='UVMap')
    for p in m.polygons:
        p.use_smooth=True
        for li in p.loop_indices: L.data[li].uv=uv[m.loops[li].vertex_index]
    mt,*_=mat('TelaVuelo',(.5,.05,.05)); m.materials.append(mt); o=bpy.data.objects.new('Vuelo',m); bpy.context.collection.objects.link(o); o.parent=P['rig']; g={n:o.vertex_groups.new(name=n) for n in('pelvis','thigh_l','thigh_r')}
    for i,(v,(u,t)) in enumerate(zip(vs,uv)): h=.72*sm(.04,.55,t); l=sm(-.13,.13,v.x); g['pelvis'].add([i],1-h,'REPLACE'); g['thigh_l'].add([i],h*l,'REPLACE'); g['thigh_r'].add([i],h*(1-l),'REPLACE')
    a=o.modifiers.new('A','ARMATURE'); a.object=P['rig']; o.hide_render=True; P['vuelo']=o; return o
def flor(P):
    """flor de tela detrás de la oreja"""
    hd=P['h']('head'); V=[v.co for v in P['b'].data.vertices if v.index<13380 and hd.z+.09<v.co.z<hd.z+.13 and v.co.x>0 and abs(v.co.y-hd.y-.01)<.03]; c=max(V,key=lambda q:q.x).copy(); c.x+=.013; n=Vector((.92,-.30,.22)).normalized(); u=n.cross(Z).normalized(); w=n.cross(u); vs=[];fs=[]
    for capa,(r,al,m_) in enumerate(((.040,.004,6),(.029,.012,5),(.017,.019,4))):
        for j in range(m_):
            a0=j*math.tau/m_+capa*.5; i0=len(vs)
            for i in range(6):
                t=i/5; an=math.sin(math.pi*min(1,t*.86+.05))*r*.62
                for k in(-1,-.4,.4,1): d=u*math.cos(a0)+w*math.sin(a0); e=u*-math.sin(a0)+w*math.cos(a0); vs.append(c+n*(al+.010*t*t-.004*k*k+.004*math.sin(j*2+t*3))+d*(r*t)+e*(an*k))
            fs+=[(i0+i*4+k,i0+i*4+k+1,i0+i*4+k+5,i0+i*4+k+4) for i in range(5) for k in range(3)]
    mt,*_=mat('TelaFlor',(.8,.02,.2)); o=rigido(P,'Flor',vs,fs,'head',mt,1); o.hide_render=True
def tacon(P,pl,ang=34):
    """sandalia de baile: tiras a la medida, plantilla y tacon pensado para el pie en punta (ang grados)"""
    me=P['b'].data; h=P['h']; P['tacon']=ang; T='helper-tights'; tal,met=h('foot_l'),h('ball_l'); pie=[v.co.copy() for v in me.vertices if v.co.z<tal.z+.01 and v.co.x>0 and v.index<13380]; z0=min(v.z for v in pie); y0,y1=min(v.y for v in pie),max(v.y for v in pie); P['z0']=z0; P['y1']=y1
    for n,a,b in(('TiraDedos',met.y-.020,met.y+.012),): pieza(P,n,lambda c:c.z<tal.z+.02 and a-.06<c.y<b+.06,.0035,pl,[((0,b,0),Y,None),((0,a,0),-Y,None)],gr=.003)
    pieza(P,'TiraTobillo',lambda c:tal.z-.06<c.z<tal.z+.12,.0045,pl,[((0,0,tal.z+.040),Z,None),((0,0,tal.z+.022),-Z,None)],gr=.003); pieza(P,'Talonera',lambda c:c.z<tal.z+.06 and c.y>tal.y-.04,.0035,pl,[((0,0,tal.z-.018),Z,None),((0,tal.y+.018,0),-Y,None)],gr=.003)
    for sx,s in((1,'l'),(-1,'r')):
        for n,ya,yb,hu in(('SuelaD',y0-.006,met.y,'ball_'),('SuelaT',met.y-.004,y1+.006,'foot_')):   # plantilla por secciones del contorno del pie
            vs=[];fs=[];K=14
            for i in range(K+1):
                y=ya+(yb-ya)*i/K; q=[v for v in pie if abs(v.y-max(y0+.006,min(y1-.006,y)))<.013 and v.z<z0+.03]; a,b=min(v.x for v in q)-.001,max(v.x for v in q)+.001; c,w=(a+b)/2,(b-a)/2
                if (hu=='ball_' and i==0) or (hu=='foot_' and i==K): w*=.55
                for x,z in((c-w,z0+.001),(c+w,z0+.001),(c+w*.97,z0-.007),(c-w*.97,z0-.007)): vs.append((x*sx,y,z))
            for i in range(K):
                for j in range(4): fs.append((i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4))
            fs+=[(0,1,2,3),(K*4+3,K*4+2,K*4+1,K*4)]; rigido(P,n+s,vs,fs,hu+s,pl,1)
        g=math.radians(ang); eje=Vector((0,-math.sin(g),-math.cos(g))); base=Vector((tal.x*sx,y1-.026,z0-.004)); la=(base.y-met.y)*math.tan(g)*math.cos(g)+.0; vs=[];fs=[]; lat=Vector((0,math.cos(g),-math.sin(g)))
        for i in range(9):
            u=i/8; r=.024*(1-u)**2.2+.0072
            for j in range(16): a=j*math.tau/16; vs.append(base+eje*la*u+X*(r*math.cos(a)*.92)+lat*(r*math.sin(a)-.010*math.sin(u*math.pi)*.6))
        for i in range(8):
            for j in range(16): fs.append((i*16+j,(i+1)*16+j,(i+1)*16+(j+1)%16,i*16+(j+1)%16))
        fs.append(tuple(8*16+j for j in range(16))); rigido(P,'Tacon'+s,vs,fs,'foot_'+s,pl,0)
def viste_el(P):
    zc,nk,ank,hb=medidas(P); ne=lentejuela('LentejuelaNegra',(.045,.043,.055),240,.6); fu=saten('SatenFucsia',(.42,.006,.085)); pa,*_=mat('PanoNegro',(.012,.011,.015),.70,0,Specular_IOR_Level=.25); oro=lentejuela('LentejuelaOro2',(.95,.55,.16),260)
    br=P['br']; V=nk-.27
    P['pantalon']=pieza(P,'Pantalon',lambda c:ank-.09<c.z<zc+.17 and (br(c)<-.12 or c.z<zc-.1) and abs(c.x)<.36,lambda c:.009+.012*sm(zc-.05,zc-.35,c.z)+.020*sm(ank+.28,ank,c.z),pa,[((0,0,ank-.012),-Z,None),((0,0,zc+.115),Z,None)])
    P['camisa']=pieza(P,'Camisa',lambda c:br(c)<.03 and c.z>zc+.02 and c.z<nk+.07 and not(abs(c.x)>.24 and c.z<zc-.02 and br(c)<-.3),lambda c:.010+.010*sm(.27,.40,abs(c.x))+.006*sm(zc+.25,zc+.10,c.z),ne,P['corte'](.012)+[((0,0,zc+.095),-Z,lambda c:abs(c.x)<.26),((0,0,nk+.010),Z,lambda c:abs(c.x)<.12),((0,0,V),(-.93,0,.36),lambda c:c.y<.0 and 0<=c.x<.14),((0,0,V),(.93,0,.36),lambda c:c.y<.0 and -.14<c.x<0)])
    def solapa(sx):   # ribete de saten en el escote
        n=Vector((-.93*sx,0,.36)); q=Vector((0,0,V)); fl=lambda c:c.y<.0 and c.x*sx>-.002; pieza(P,'Solapa',lambda c:V-.06<c.z<nk+.06 and c.y<.02 and c.x*sx>-.02 and abs(c.x)<.17,.0205,fu,[(q+n*.006,n,None),(q-n*.028,-n,None),((0,0,nk+.008),Z,None),((0,0,0),(-sx,0,0),None),((0,.0,0),Y,None)],gr=.004)
    solapa(1); solapa(-1)
    pieza(P,'Cuello',lambda c:nk-.06<c.z<nk+.09 and abs(c.x)<.14,lambda c:.016+.015*sm(nk+.05,nk-.01,c.z),fu,[((0,0,nk+.002),-Z,None),((0,0,nk+.044),Z,None),((.030,0,0),-X,lambda c:c.y<0 and 0<c.x<.10),((-.030,0,0),X,lambda c:c.y<0 and -.10<c.x<0)],gr=.004)
    pieza(P,'Faja',lambda c:zc+.0<c.z<zc+.24 and abs(c.x)<.24,.0175,fu,[((0,0,zc+.150),Z,None),((0,0,zc+.078),-Z,None)],gr=.004); pieza(P,'Punos',lambda c:-.14<br(c)<.03 and abs(c.x)>.25,.0215,fu,P['corte'](.010)+[(p,-n,f) for p,n,f in P['corte'](.055)],gr=.004)
    for sx in(1,-1): lx=P['h']('thigh_l').x; pieza(P,'Franja',lambda c:ank-.09<c.z<zc+.10 and c.x*sx>.05 and (br(c)<-.12 or c.z<zc-.1) and abs(c.x)<.36,lambda c:.0115+.012*sm(zc-.05,zc-.35,c.z)+.020*sm(ank+.28,ank,c.z),oro,[((0,P['h']('calf_l').y+.012,0),Y,None),((0,P['h']('calf_l').y-.012,0),-Y,None),((0,0,ank-.012),-Z,None),((0,0,zc+.08),Z,None),((lx*sx,0,0),(-sx,0,0),None)],gr=.0015)
    z=HS.add_mhclo_asset(os.path.join(D,'clothes','shoes03','shoes03.mhclo'),P['b'],asset_type='Clothes',subdiv_levels=1); P['zap']=z; pl,*_=mat('PlataEl',(.80,.80,.84),.26,1); P['suela']=min(v.co.z for v in z.data.vertices)
    for s in z.material_slots: s.material=pl
# ---- pose
def direc(rig,n,d,giro=0):
    pb=rig.pose.bones[n]; rb=pb.bone; upd(); r=(rb.tail_local-rb.head_local).normalized(); q0=rb.matrix_local.to_quaternion()
    if pb.parent: p=pb.parent.matrix.to_quaternion()@pb.parent.bone.matrix_local.to_quaternion().inverted(); q0=p@q0; r=p@r
    d=Vector(d).normalized(); q=Quaternion(d,giro)@r.rotation_difference(d)@q0; m=q.to_matrix().to_4x4(); m.translation=pb.matrix.translation; pb.matrix=m
def girar(rig,n,eje,g): pb=rig.pose.bones[n]; upd(); m=pb.matrix.copy(); t=m.translation.copy(); m=Matrix.Rotation(math.radians(g),4,eje)@m; m.translation=t; pb.matrix=m
def absol(rig,n,q): pb=rig.pose.bones[n]; upd(); m=(q@pb.bone.matrix_local.to_quaternion()).to_matrix().to_4x4(); m.translation=pb.matrix.translation; pb.matrix=m
def ik(rig,a,b,obj,polo):
    upd(); A,B=rig.pose.bones[a],rig.pose.bones[b]; h=A.matrix.translation.copy(); c=next(x for x in B.bone.children if x.name.startswith(('hand_','foot_'))); L1=(B.bone.head_local-A.bone.head_local).length; L2=(c.head_local-B.bone.head_local).length; v=Vector(obj)-h; d=min(v.length,(L1+L2)*.997); u=v.normalized(); x=(L1*L1-L2*L2+d*d)/(2*d); y=math.sqrt(max(L1*L1-x*x,0)); p=Vector(polo)-h; p=(p-u*p.dot(u)).normalized(); k=h+u*x+p*y; direc(rig,a,k-h); direc(rig,b,h+u*d-k); return v.length-d
def pie(P,s,xy,yaw,punta=None,alto=0):
    """planta el pie: xy del metatarso, yaw en grados; con tacon el talon sube y los dedos quedan planos"""
    rig=P['rig']; B=rig.data.bones; ang=P.get('tacon',0) if punta is None else punta; q=Quaternion(Z,math.radians(yaw)); fo,ba=B['foot_'+s].head_local,B['ball_'+s].head_local; inc=Quaternion(X,math.radians(ang)); suelo=P['z0']-.007 if P['mujer'] else P['suela']
    m=Vector((xy[0],xy[1],ba.z-suelo+alto)); t=m+q@(inc@(fo-ba)); sg=1 if s=='l' else -1; e=ik(rig,'thigh_'+s,'calf_'+s,t,t+q@Vector((.10*sg,-1.2,.6))); absol(rig,'foot_'+s,q@inc); absol(rig,'ball_'+s,q); P.setdefault('err',[]).append(round(e*1000,1))
def dedos(rig,s,g,abre=4):
    k=1 if s=='l' else -1
    for i,f in enumerate(('index','middle','ring','pinky')):
        for j in(1,2,3): pb=rig.pose.bones[f'{f}_0{j}_{s}']; upd(); d=(pb.tail-pb.head).normalized(); h=rig.pose.bones['hand_'+s]; w=(rig.pose.bones['index_01_'+s].head-rig.pose.bones['pinky_01_'+s].head).normalized(); girar(rig,pb.name,w,-k*(g+i*3)*(1 if j<3 else .6))
def flecos(P,filas,mt,viento=Vector(),largo=.13,paso=.0042):
    """flecos de cuentas colgando de la falda ya posada: tiras finas con caida y vuelo por el giro"""
    dg=bpy.context.evaluated_depsgraph_get(); o=P['falda']; e=o.evaluated_get(dg); m=e.to_mesh(); W=o.matrix_world; c=W@P['rig'].pose.bones['pelvis'].head; rnd=random.Random(5); vs=[];fs=[]; rp=o.data; zs=[v.co.z for v in rp.vertices]; za,zb=min(zs),max(zs); n0=len(rp.vertices)
    for u,la in filas:
        zz=za+(zb-za)*u; ant=None; ed=[]
        for q in rp.edges:
            a,b=q.vertices; A,B_=rp.vertices[a].co.z-zz,rp.vertices[b].co.z-zz
            if A*B_<0 or (u==0 and abs(A)<2e-4 and abs(B_)<2e-4): t=abs(A)/(abs(A)+abs(B_)+1e-9); ed.append((W@m.vertices[a+0].co).lerp(W@m.vertices[b+0].co,t) if u else (W@m.vertices[a].co,W@m.vertices[b].co))
        if u==0: pts=[a.lerp(b,(k+.5)/max(1,round((a-b).length/paso))) for a,b in ed for k in range(max(1,round((a-b).length/paso)))]
        else:
            ed.sort(key=lambda p:math.atan2(p.y-c.y,p.x-c.x)); pts=[]
            for a,b in zip(ed,ed[1:]+ed[:1]): n=max(1,round((a-b).length/paso)); pts+=[a.lerp(b,(k+rnd.random()*.5)/n) for k in range(n)] if (a-b).length<.05 else []
        for p in pts:
            r=Vector((p.x-c.x,p.y-c.y,0)); r.normalize(); tg=Vector((-r.y,r.x,0)); L=la*rnd.uniform(.93,1.05); w=.0014; f=.16+rnd.uniform(-.05,.05)+.10*noise.noise(p*14); K=7; i0=len(vs); q=p+r*.005
            for k in range(K+1):
                t=k/K; x=q+r*(L*f*(t**.9))+viento*(L*t*t)+tg*(.004*math.sin(t*5+p.x*60))-Z*(L*t*math.sqrt(max(.1,1-f*f))); vs+=[x-tg*w,x+tg*w]
            fs+=[(i0+2*k,i0+2*k+1,i0+2*k+3,i0+2*k+2) for k in range(K)]
    e.to_mesh_clear(); M=bpy.data.meshes.new('Flecos'); M.from_pydata(vs,[],fs); M.update(); M.materials.append(mt); f=bpy.data.objects.new('Flecos',M); bpy.context.collection.objects.link(f); return f
J=Vector((.0,-.31,1.12))
def mundo(P,p): return P['rig'].matrix_world.inverted()@Vector(p)
def mano(P,s,palma,dedos_,normal):
    """lleva el centro de la palma a un punto del mundo; dedos_ = hacia donde apuntan, normal = hacia donde mira la palma"""
    rig=P['rig']; R=rig.matrix_world.to_quaternion().inverted(); d=(R@Vector(dedos_)).normalized(); n=R@Vector(normal); n=(n-d*n.dot(d)).normalized(); B=rig.data.bones; h=lambda x:B[x+'_l'].head_local; k=1 if s=='l' else -1
    d0=(h('middle_01')-h('hand')).normalized(); n0=d0.cross(h('index_01')-h('pinky_01')).normalized(); d0,n0=Vector((k*d0.x,d0.y,d0.z)),Vector((k*n0.x,n0.y,n0.z)); M=lambda a,b:Matrix((a,b,a.cross(b))).transposed(); q=(M(d,n)@M(d0,n0).transposed()).to_quaternion(); t=mundo(P,palma)-d*.085-n*.020
    return t,q
def torsion(q,eje): e=Vector(eje).normalized(); t=2*math.atan2(Vector((q.x,q.y,q.z)).dot(e),q.w); return (t+math.pi)%math.tau-math.pi
def relativo(rig,a,b): P=rig.pose.bones; g=lambda p:p.matrix.to_quaternion()@p.bone.matrix_local.to_quaternion().inverted(); upd(); return g(P[a]).inverted()@g(P[b])
def brazo(P,s,palma,d,n,polo):
    """hombro libre, codo bisagra (sin giro propio) y pronacion repartida en el antebrazo"""
    rig=P['rig']; B=rig.data.bones; t,q=mano(P,s,palma,d,n); U,F,Hn=(x+'_'+s for x in('upperarm','lowerarm','hand')); e=ik(rig,U,F,t,mundo(P,polo)); PB=rig.pose.bones; upd()
    u=(PB[F].head-PB[U].head).normalized(); f=(PB[Hn].head-PB[F].head).normalized(); u0=(B[F].head_local-B[U].head_local).normalized(); f0=(B[Hn].head_local-B[F].head_local).normalized(); fr=lambda a,b:Matrix((a,b,a.cross(b))).transposed(); b1=u.cross(f).normalized(); b0=u0.cross(-Y).normalized(); f0h=(f0-b0*f0.dot(b0)).normalized()
    absol(rig,U,(fr(u,b1)@fr(u0,b0).transposed()).to_quaternion()); absol(rig,F,(fr(f,b1)@fr(f0h,b0).transposed()).to_quaternion())
    upd(); f1=(PB[Hn].head-PB[F].head).normalized(); m=PB[F].matrix.copy(); tr=m.translation.copy(); m=f1.rotation_difference(f).to_matrix().to_4x4()@m; m.translation=tr; PB[F].matrix=m
    absol(rig,Hn,q); g=torsion(relativo(rig,F,Hn),f0); doblez=(relativo(rig,F,Hn)@f0).angle(f0); hb=torsion(relativo(rig,'clavicle_'+s,U),u0)
    for k,n_ in((.5,'lowerarm_t1_'),(.92,'lowerarm_t2_')): PB[n_+s].matrix_basis=Matrix.Rotation(g*k,4,(B[n_+s].matrix_local.to_quaternion().inverted()@f0))
    for k,n_ in((-.85,'upperarm_t0_'),(-.42,'upperarm_t1_')): PB[n_+s].matrix_basis=Matrix.Rotation(hb*k,4,(B[n_+s].matrix_local.to_quaternion().inverted()@u0))
    print('BRAZO',rig.name,s,'falta mm',round(e*1000,1),'pronacion',round(math.degrees(g)),'doblez muneca',round(math.degrees(doblez)),'giro hombro',round(math.degrees(hb)),'codo',round(math.degrees(u.angle(f))))
def cerrar(P,s,otro,tope=(46,52,34)):
    """cada falange de P se cierra hasta tocar la mano del otro"""
    from mathutils.bvhtree import BVHTree
    rig=P['rig']; k=1 if s=='l' else -1; T=BVHTree.FromPolygons(*malla(otro['b'])); W=rig.matrix_world; PB=rig.pose.bones; out={}
    for f in('index','middle','ring','pinky'):
        for j in(1,2,3):
            n=f'{f}_0{j}_{s}'; g=0
            def cerca():
                upd()
                for i in range(j,4):
                    b=PB[f'{f}_0{i}_{s}']
                    for u in(.3,.6,.95):
                        if T.find_nearest(W@b.head.lerp(b.tail,u))[3]<(.0092,.0084,.0074)[i-1]: return True
            while g<tope[j-1] and not cerca(): w=(PB['index_01_'+s].head-PB['pinky_01_'+s].head).normalized(); girar(rig,n,w,-k*3); g+=3
            out[n]=g
    print('CIERRE',rig.name,out)
def posa(E,L):
    """paso basico caleño congelado en la patadita: peso en una pierna, cadera afuera, torso contrario, mano con mano"""
    er,lr=E['rig'],L['rig']; er.location=(.27,-.06,0); er.rotation_euler.z=math.radians(-40); lr.location=(-.31,.08,0); lr.rotation_euler.z=math.radians(42); upd()
    for P,dz,dx,rz in((E,-.055,.065,16),(L,-.085,-.060,-13)):
        r=P['rig']; pb=r.pose.bones['pelvis']; upd(); m=pb.matrix.copy(); m.translation+=Vector((dx,.02,dz+(math.sin(math.radians(34))*.125 if P['mujer'] else 0))); pb.matrix=m; k=1 if dx>0 else -1
        girar(r,'pelvis',Y,-11*k); girar(r,'pelvis',Z,rz); girar(r,'pelvis',X,5); girar(r,'spine_01',Y,8*k); girar(r,'spine_02',Y,9*k); girar(r,'spine_02',Z,-rz*.9); girar(r,'spine_03',Z,-rz*.9); girar(r,'spine_03',X,-7); girar(r,'neck_01',Y,-5*k); girar(r,'head',Z,-6 if P['mujer'] else 5); girar(r,'head',X,3 if P['mujer'] else 8); girar(r,'head',Y,7*k)
    pie(E,'l',(.115,-.06),12); pie(E,'r',(-.10,-.30),-16,punta=50,alto=.13); pie(L,'r',(-.14,-.08),-16,alto=.0047); pie(L,'l',(.17,-.21),22,punta=32,alto=-.0039)
    # agarre de baile: los dedos de ella descansan sobre los de el
    brazo(E,'r',J+Vector((.052,-.012,.030)),(-.90,-.34,-.10),(-.10,.12,-1),(.55,-.10,.55)); brazo(L,'l',J+Vector((-.052,.004,-.012)),(.90,-.34,.05),(-.05,-.10,1),(-.35,-.10,.60))
    brazo(E,'l',(.80,-.22,1.62),(.84,-.16,.46),(.25,-.75,-.55),(.85,.10,.85)); brazo(L,'r',(-.90,-.20,1.40),(-.93,-.18,.10),(-.05,-.55,-.80),(-.75,.20,.75))
    dedos(er,'r',9); cerrar(L,'l',E); dedos(er,'l',6); dedos(lr,'r',9)
    print('ERROR IK mm',E['err'],L['err'])
def malla(o): dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); m=e.to_mesh(); W=o.matrix_world; r=[W@v.co for v in m.vertices],[tuple(p.vertices) for p in m.polygons]; e.to_mesh_clear(); return r
def revisa(E,L):
    """contacto con el piso y choque entre los dos cuerpos"""
    from mathutils.bvhtree import BVHTree
    for P in(E,L):
        for s in 'lr': z=min(v.z for o in bpy.data.objects if o.parent==P['rig'] and (o.name.startswith(('SuelaD'+s,'SuelaT'+s,'Tacon'+s)) or o==P.get('zap')) for v in malla(o)[0] if o!=P.get('zap') or ((v-P['rig'].matrix_world@P['rig'].pose.bones['foot_'+s].head).length<.32 and (v-P['rig'].matrix_world@P['rig'].pose.bones['foot_'+s].head).length<(v-P['rig'].matrix_world@P['rig'].pose.bones['foot_'+('r' if s=='l' else 'l')].head).length)); print('PISO',P['rig'].name,s,'mm',round(z*1000,1))
    A,B=[BVHTree.FromPolygons(*malla(P['b'])) for P in(E,L)]; V=malla(E['b'])[0]; C=A.overlap(B); F=[p for p in malla(E['b'])[1]]; pts=[sum((V[i] for i in F[a]),Vector())/len(F[a]) for a,_ in C]; j=J; print('CHOQUE caras',len(C),'fuera de las manos',sum((q-j).length>.16 for q in pts))
def plano(n,c): m,N,L,b=mat(n,(0,0,0)); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); L.new(e.outputs[0],next(x for x in N if x.type=='OUTPUT_MATERIAL').inputs[0]); return m
def siluetas(E,L,pre):
    """piel roja, ropa verde, resto oculto: OpenCV busca piel que se asome por la tela"""
    S=bpy.context.scene; S.render.resolution_x=S.render.resolution_y=900; S.render.resolution_percentage=100; S.cycles.samples=4; S.cycles.use_denoising=False; S.view_settings.view_transform='Standard'; ro,ve=plano('PR',(1,0,0)),plano('PV',(0,1,0)); S.world.node_tree.nodes['Background'].inputs[1].default_value=0; R=set(E['ropa']+L['ropa']+[L['zap']])
    for o in bpy.data.objects:
        if o.type!='MESH': continue
        if o in R or o in(E['b'],L['b']): [setattr(q,'material',ve if o in R else ro) for q in o.material_slots]
        else: o.hide_render=True
    c=bpy.data.objects.new('CS',bpy.data.cameras.new('CS')); bpy.context.collection.objects.link(c); S.camera=c; c.data.lens=50
    for i,g in enumerate((0,45,-45,90,180)): a=math.radians(g); p=Vector((3.6*math.sin(a),-3.6*math.cos(a),1.2)); c.location=p; c.rotation_euler=(Vector((0,-.05,.92))-p).to_track_quat('-Z','Y').to_euler(); S.render.filepath=f'{pre}sil{i}.png'; bpy.ops.render.render(write_still=True)
def luz(n,p,a,c,e,s): q=bpy.data.lights.new(n,'AREA'); q.energy=e; q.color=c; q.size=s; o=bpy.data.objects.new(n,q); o.location=p; o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def sala():
    m,N,L,b=mat('Baldosa',(.05,.02,.03),.12); t=N.new('ShaderNodeTexCoord'); c=N.new('ShaderNodeTexChecker'); c.inputs['Scale'].default_value=2.6; c.inputs['Color1'].default_value=(.20,.055,.05,1); c.inputs['Color2'].default_value=(.42,.33,.22,1); L.new(t.outputs['Object'],c.inputs['Vector']); L.new(c.outputs[0],b.inputs['Base Color'])
    bpy.ops.mesh.primitive_plane_add(size=14); bpy.context.object.data.materials.append(m); w,*_=mat('Pared',(.030,.050,.055),.85); bpy.ops.mesh.primitive_plane_add(size=14,location=(0,5.2,3),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(w)
    W=bpy.data.worlds.new('W'); bpy.context.scene.world=W; W.use_nodes=True; g=next(x for x in W.node_tree.nodes if x.type=='BACKGROUND'); g.inputs[0].default_value=(.10,.12,.2,1); g.inputs[1].default_value=.35
    luz('Clave',(-1.9,-2.8,2.9),(0,0,1.1),(1,.84,.66),150,1.1); luz('Relleno',(2.6,-2.4,1.6),(0,0,1),(.62,.74,1),38,2); luz('Contra',(1.9,2.2,2.8),(0,0,1.2),(1,.42,.55),170,.8); luz('Contra2',(-2.1,2.1,2.5),(0,0,1.2),(.40,.72,1),130,.8)
    bom,N_,L_,b_=mat('Bombillo',(0,0,0),Emission_Color=(1,.55,.2,1),Emission_Strength=14)
    for i in range(26):   # bombillos al fondo: puntos de brillo para la lentejuela
        x=-3.2+i*.256; y=3.4; z=2.30-.35*math.sin((i%13)/12*math.pi); bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.032,location=(x,y,z)); bpy.context.object.data.materials.append(bom); q=bpy.data.lights.new('B','POINT'); q.energy=3.2; q.color=(1,.66,.34); q.shadow_soft_size=.035; o=bpy.data.objects.new('B',q); o.location=(x,y,z); bpy.context.collection.objects.link(o)
VIS=dict(pareja=((-.02,-3.35,1.12),(-.02,0,.92),50),ella=((.45,-2.9,1.15),(.40,0,.95),50),el=((-.5,-2.9,1.2),(-.44,0,1.0),50),caras=((0,-2.5,1.50),(0,0,1.42),70),pies=((.1,-2.2,.45),(0,-.15,.16),60),espalda=((.7,3.1,1.35),(0,0,.95),42))
def camara(v):
    p,a,f=VIS[v]; c=bpy.data.cameras.new('C'); c.lens=f; o=bpy.data.objects.new('C',c); o.location=p; o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; bpy.ops.wm.read_factory_settings(use_empty=True) if False else [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
    E=cuerpo(True); viste_ella(E); L=cuerpo(False); viste_el(L)
    sonrisa(E,{'mouth-corner-puller':1.,'mouth-upward-retraction':.35,'eye-left-slit':.25,'eye-right-slit':.25,'eyebrows-left-up':.25,'eyebrows-right-up':.25}); sonrisa(L,{'mouth-corner-puller':1.,'mouth-upward-retraction':.2,'eye-left-slit':.25,'eye-right-slit':.25})
    [setattr(q,'hide_render',True) for q in(E['afro'],L['hat'])]; posa(E,L); upd(); revisa(E,L); flecos(E,((.62,.115),(.30,.120),(0,.135)),E['fleco_mat'],Vector((.10,.06,0))); sala()
    S=bpy.context.scene; S.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices(); [setattr(d,'use',d.type=='OPTIX') for d in pr.devices]; S.cycles.device='GPU'; S.cycles.samples=int(a[3]); S.cycles.use_denoising=True; S.cycles.denoiser='OPTIX'; S.view_settings.view_transform='AgX'; S.render.resolution_x=S.render.resolution_y=1400; S.render.resolution_percentage=int(a[2])
    for v in a[1].split(','): camara(v); S.render.filepath=a[0]+v+'.png'; bpy.ops.render.render(write_still=True); print('LISTA',v)
    if len(a)>4 and a[4]=='sil': siluetas(E,L,a[0])
    elif len(a)>4: bpy.ops.wm.save_as_mainfile(filepath=a[4])
