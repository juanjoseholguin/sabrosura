# vecinos de la cuadra: blender -b -P publico.py -> web/public/m/v0..v5.glb
import bpy,os,sys,glob
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import pareja as PJ
from pareja import HS,TS,D
def busca(q): return glob.glob(os.path.join(D,q))[0]
#  nombre genero edad raza(as,ca,af) musculo peso alto piel ropa zapato pelo
G=[(0,.55,(.1,.3,.6),.5,.55,.45,'young_african_female','female_casualsuit01','shoes03','afro01'),
   (1,.75,(.1,.6,.3),.5,.62,.5,'middleage_caucasian_male','male_casualsuit04','shoes01','short02'),
   (1,.5,(.05,.1,.85),.6,.45,.6,'young_african_male','male_casualsuit02','shoes02','short01'),
   (0,.8,(.1,.6,.3),.4,.66,.4,'middleage_caucasian_female','female_casualsuit02','shoes03','bob02'),
   (1,.92,(.1,.35,.55),.4,.55,.45,'old_african_male','male_casualsuit06','shoes01','short01'),
   (0,.5,(.2,.55,.25),.5,.45,.5,'young_caucasian_female','female_sportsuit01','shoes02','long01'),
   (1,.55,(.3,.4,.3),.55,.5,.5,'young_caucasian_male','male_casualsuit04','shoes02','short04'),
   (0,.78,(.05,.2,.75),.45,.7,.45,'middleage_african_female','female_casualsuit01','shoes03','ponytail01')]
# rasgos de cada cara, para que nadie se repita: (carpeta/rasgo, peso)
RA=[[('nose/nose-flaring-incr',.4),('mouth/mouth-lowerlip-volume-incr',.5),('mouth/mouth-upperlip-volume-incr',.4),('cheek/l-cheek-bones-incr',.4),('cheek/r-cheek-bones-incr',.4)],
    [('nose/nose-hump-incr',.6),('nose/nose-scale-horiz-incr',.4),('chin/chin-width-incr',.5),('mouth/mouth-laugh-lines-in',.6),('cheek/l-cheek-volume-incr',.5),('cheek/r-cheek-volume-incr',.5)],
    [('nose/nose-width1-incr',.4),('chin/chin-triangle',.4),('mouth/mouth-scale-horiz-incr',.4)],
    [('nose/nose-point-up',.5),('cheek/l-cheek-volume-incr',.6),('cheek/r-cheek-volume-incr',.6),('chin/chin-height-decr',.4),('mouth/mouth-laugh-lines-in',.5)],
    [('nose/nose-scale-vert-incr',.5),('nose/nose-volume-incr',.5),('chin/chin-prominent-incr',.4),('mouth/mouth-laugh-lines-in',.8)],
    [('nose/nose-curve-concave',.4),('mouth/mouth-upperlip-volume-incr',.4),('chin/chin-triangle',.5)],
    [('nose/nose-curve-convex',.5),('chin/chin-cleft-incr',.5),('chin/chin-width-incr',.4),('mouth/mouth-scale-horiz-incr',.3)],
    [('nose/nose-scale-horiz-incr',.4),('cheek/l-cheek-volume-incr',.5),('cheek/r-cheek-volume-incr',.5),('mouth/mouth-lowerlip-volume-incr',.5)]]
TONO=[(1,1,1),(.80,.66,.54),(1.15,1.08,1.02),(.86,.70,.58),(1.1,1.05,1),(.80,.62,.50),(.72,.56,.45),(1.1,1.02,.95)]
GE=[(1.,.35,.12),(.9,.0,.0),(1.,.30,.10),(1.,.25,.1),(.9,.1,.0),(1.,.30,.0),(.9,.2,.0),(1.,.35,.15)] # sonrisa, dientes, boca abierta
SOMB={4:'fedora01'}
only=[int(x) for x in sys.argv[sys.argv.index('--')+1:]] if '--' in sys.argv else range(8)
for i in only:
    g,ed,(as_,ca,af),mu,pe,al,piel,ropa,zap,pelo=G[i]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    d=TS.get_default_macro_info_dict(); d.update(gender=float(g),age=ed,muscle=mu,weight=pe,height=al,proportions=.6,cupsize=.5,firmness=.5); d['race']=dict(asian=as_,caucasian=ca,african=af)
    b=HS.create_human(scale=.1,macro_detail_dict=d); [TS.load_target(b,os.path.join(PJ.LS.get_mpfb_data('targets'),n+'.target.gz'),weight=w,name=os.path.basename(n)) for n,w in RA[i]]; TS.bake_targets(b); rig=HS.add_builtin_rig(b,'game_engine'); f=lambda k,n:os.path.join(D,k,n,n+'.mhclo')
    HS.set_character_skin(busca(f'skins/{piel}/*.mhmat'),b,skin_type='GAMEENGINE')
    P=[(b,.62,glob.glob(os.path.join(D,'skins',piel,'*diffuse*.png'))[0],'Piel')]
    for k,n,t,q,r in(('eyes','high-poly','Eyes','Ojo',.12),*([('teeth','teeth_base','Teeth','Diente',.35)] if os.path.exists(os.path.join(D,'teeth','teeth_base')) else []),*([('clothes',SOMB[i],'Clothes','Sombrero',.6)] if i in SOMB else []),('eyebrows','eyebrow001','Eyebrows','Ceja',1),('hair',pelo,'Hair','Pelo',.8),('clothes',ropa,'Clothes','Ropa',.7),('clothes',zap,'Clothes','Zapato',.5)):
        o=HS.add_mhclo_asset(f(k,n),b,asset_type=t,subdiv_levels=0); T=glob.glob(os.path.join(D,k,n,'*diffuse*.png')) or glob.glob(os.path.join(D,k,n,'*.png')) or [x for x in glob.glob(os.path.join(D,k,'materials','*.png'))+glob.glob(os.path.join(D,k,n,'..','*.png')) if ('brown' in x or n in x)]; tx=os.path.join(H,'tex',f'est_v{i}.png') if q=='Ropa' else T[0]; P.append((o,r,tx,q))
    bpy.context.view_layer.update(); [TS.load_target(b,os.path.join(PJ.GES,'caucasian',n+'.target.gz'),weight=w,name=n) for n,w in zip(('mouth-corner-puller','mouth-upward-retraction','mouth-open'),GE[i]) if w]; [TS.load_target(b,os.path.join(PJ.GES,'caucasian',n+'.target.gz'),weight=w,name=n) for n,w in (('eye-left-slit',.25),('eye-right-slit',.25),('eyebrows-left-up',.3),('eyebrows-right-up',.3))]; tot=0
    for o,r,tx,q in P:
        for m in o.modifiers:
            if m.type=='ARMATURE': m.show_viewport=False
            if m.type=='SUBSURF': m.show_viewport=False
        x=o.modifiers.new('dec','DECIMATE'); x.ratio=r
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for o,r,tx,q in P:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
        if o.data.shape_keys: o.shape_key_clear()
        o.modifiers.clear(); o.data=me; a=o.modifiers.new('A','ARMATURE'); a.object=rig; o.name=q
        im=bpy.data.images.load(tx); L=1024 if q in('Piel','Ropa') else 512 if q=='Pelo' else 256; im.scale(L,L)
        if q=='Piel':
            import numpy as np; px=np.empty(L*L*4,'f4'); im.pixels.foreach_get(px); px=px.reshape(-1,4); px[:,:3]*=np.array(TONO[i]); im.pixels.foreach_set(np.clip(px,0,1).ravel()); im.update()
        if q=='Ojo':
            import numpy as np; px=np.empty(L*L*4,'f4'); im.pixels.foreach_get(px); px=px.reshape(-1,4); k=((px[:,0]-px[:,2])>.10)[:,None]; px[:,:3]=np.where(k,px[:,:3]*np.array([.42,.30,.24]),px[:,:3]); im.pixels.foreach_set(px.ravel()); im.update()
        im.pack()
        M=bpy.data.materials.new('w_'+q); M.use_nodes=True; bs=next(n for n in M.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); t=M.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; M.node_tree.links.new(t.outputs[0],bs.inputs['Base Color'])
        if q in('Pelo','Ceja'): M.node_tree.links.new(t.outputs[1],bs.inputs['Alpha'])
        me.materials.clear(); me.materials.append(M)
        for p in me.polygons: p.material_index=0
        tot+=sum(len(p.vertices)-2 for p in me.polygons)
    if i in SOMB: # el pelo que queda bajo el sombrero se quita
        import bmesh; h=next(p[0] for p in P if p[3]=='Sombrero'); hp=next(p[0] for p in P if p[3]=='Pelo'); co=[h.matrix_world@v.co for v in h.data.vertices]; z0=min(c.z for c in co); cx=sum(c.x for c in co)/len(co); cy=sum(c.y for c in co)/len(co); bm=bmesh.new(); bm.from_mesh(hp.data)
        sup=max(c.z for c in co)-z0; bmesh.ops.delete(bm,geom=[v for v in bm.verts if (hp.matrix_world@v.co).z>z0+sup*.22],context='VERTS'); bm.to_mesh(hp.data); bm.free()
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); [p[0].select_set(True) for p in P]; bpy.context.view_layer.objects.active=rig
    bpy.ops.export_scene.gltf(filepath=os.path.join(H,'web','public','m',f'v{i}.glb'),use_selection=True,export_format='GLB',export_apply=False,export_animations=False,export_skins=True,export_morph=False,export_image_format='WEBP',export_image_quality=82)
    print('VECINO',i,tot,[os.path.basename(p[2]) for p in P])
