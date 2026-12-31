# pareja.blend -> GLB liviano para la web: blender -b pareja.blend -P exporta.py
import bpy,os,sys,glob,random,math
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import pareja as PJ
from mathutils import Vector
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
D=LS.get_user_data(); O=bpy.data.objects
for r in(O['Ella'],O['El']):
    r.location=(0,0,0); r.rotation_euler=(0,0,0)
    for b in r.pose.bones: b.matrix_basis.identity()
O.remove(O['Flecos']); bpy.context.view_layer.update()
E={'b':O['Human'],'rig':O['Ella'],'falda':O['Falda'],'mujer':True}
f=PJ.flecos(E,((.62,.115),(.30,.120),(0,.135)),O['Falda'].data.materials[0],Vector((0,0,0)),paso=.0075)
uv=f.data.uv_layers.new(name='UVMap'); n=16
for p in f.data.polygons:
    for li in p.loop_indices: v=f.data.loops[li].vertex_index%n; uv.data[li].uv=(v%2,(v//2)/7)
f.parent=O['Ella']; g=f.vertex_groups.new(name='pelvis'); g.add(range(len(f.data.vertices)),1,'REPLACE'); a=f.modifiers.new('A','ARMATURE'); a.object=O['Ella']
RED={'Camisa':.55,'Pantalon':.26,'Top':.75,'Falda':.8}
simples={}
def simple(n,tex=None,alfa=False,c=(.8,.8,.8),r=.5,m=0):
    if n in simples: return simples[n]
    M=bpy.data.materials.new('w_'+n); M.use_nodes=True; b=next(x for x in M.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if tex:
        t=M.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); M.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        if alfa: M.node_tree.links.new(t.outputs[1],b.inputs['Alpha'])
    simples[n]=M; return M
import numpy as np
import maquilla,bmesh
def mayor(me):   # deja la copa y el ala, quita la pluma
    b=bmesh.new(); b.from_mesh(me); v=set(b.verts); G=[]
    while v:
        q=[v.pop()]; g=set(q)
        while q:
            for e in q.pop().link_edges:
                for w in e.verts:
                    if w in v: v.discard(w); g.add(w); q.append(w)
        G.append(g)
    G.sort(key=len); print('SOMBRERO',[len(g) for g in G]); bmesh.ops.delete(b,geom=[w for g in G[:-1] for w in g],context='VERTS'); b.to_mesh(me); b.free()
def imagen(src,dst,lado,tin=(1,1,1),gam=1,pinta=None):
    i=bpy.data.images.load(src); i.scale(lado,lado); a=np.empty(lado*lado*4,np.float32); i.pixels.foreach_get(a); a=a.reshape(-1,4)
    a[:,:3]=np.clip(np.power(a[:,:3],1),0,1); lin=np.where(a[:,:3]<=.04045,a[:,:3]/12.92,((a[:,:3]+.055)/1.055)**2.4); lin=lin**gam*np.array(tin,np.float32); a[:,:3]=np.where(lin<=.0031308,lin*12.92,1.055*np.power(np.maximum(lin,1e-6),1/2.4)-.055)
    if pinta: a=pinta(a.reshape(lado,lado,4)).reshape(-1,4)
    o=bpy.data.images.new('x'+os.path.basename(dst),lado,lado,alpha=True); o.pixels.foreach_set(a.ravel()); o.filepath_raw=os.path.join(H,'tex',dst); o.file_format='PNG'; o.save(); return o.filepath_raw
def busca(*q):
    for x in q:
        r=glob.glob(os.path.join(D,x))
        if r: return r[0]
    raise SystemExit('no esta '+str(q))
sk={'Ella':('young_african_female',(1.,.93,.86),.80),'El':('young_african_male',(1.,.90,.80),.66)}
print('PIELES',[os.path.basename(x) for x in glob.glob(os.path.join(D,'skins','young_african_female','*'))+glob.glob(os.path.join(D,'skins','young_african_male','*'))])
dg=bpy.context.evaluated_depsgraph_get(); tot={}
for rn in('Ella','El'):
    rig=O[rn]; s,t,g_=sk[rn]; d=busca(f'skins/{s}/*diffuse*.png',f'skins/{s}/*.png'); piel=simple('Piel'+rn,imagen(d,f'piel_{rn}.png',2048,t,g_,maquilla.ella if rn=='Ella' else maquilla.el),r=.42)
    eq=[o for o in O if o.type=='MESH' and o.parent==rig]; [o.hide_set(False) for o in eq]
    for o in eq:
        for m in o.modifiers:
            if m.type=='ARMATURE': m.show_viewport=False
            if m.type=='SOLIDIFY' and o.name in('Camisa','Pantalon','Top','Falda'): m.show_viewport=False
            if m.type=='SUBSURF': m.levels=1; m.show_viewport=o.name!='Human.shoes03'
        if o.name in RED: q=o.modifiers.new('dec','DECIMATE'); q.ratio=RED[o.name]
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for o in eq:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
        if o.data.shape_keys: o.shape_key_clear()
        o.modifiers.clear(); o.data=me; a=o.modifiers.new('A','ARMATURE'); a.object=rig
        nm=o.data.materials[0].name if o.data.materials else ''
        if o.name.startswith('Human') and o.name in('Human','Human.001'): mt=piel
        elif 'high-poly' in o.name: mt=simple('Ojo',busca('eyes/materials/brown_eye.png','eyes/*/brown_eye.png','eyes/*/materials/brown_eye.png'),r=.08)
        elif 'ponytail' in o.name: mt=simple('PeloElla',imagen(bpy.data.images['ponytail01_diffuse.png'].filepath_from_user(),'pelo_ella.png',1024,(.16,.12,.11)),True,r=.42)
        elif 'afro01' in o.name: mt=simple('PeloAfro',imagen(bpy.data.images['afro_diffuse.png'].filepath_from_user(),'pelo_afro.png',1024,(.30,.22,.19)),True,r=.6)
        elif 'fedora' in o.name: mt=simple('Sombrero'); o.name='Sombrero'; mayor(o.data)
        elif 'short04' in o.name: mt=simple('PeloEl',imagen(bpy.data.images['short04_diffuse.png'].filepath_from_user(),'pelo_el.png',1024,(.35,.30,.28)),True,r=.42)
        elif 'eyebrow' in o.name or 'eyelash' in o.name: q=nm.split('.')[1]; mt=simple(q,bpy.data.images[q+'.png'].filepath_from_user(),True)
        else: mt=simple(nm)
        o.data.materials.clear(); o.data.materials.append(mt)
        for p in o.data.polygons: p.material_index=0
        k=sum(len(p.vertices)-2 for p in o.data.polygons); tot[rn]=tot.get(rn,0)+k; print('TRI',rn,o.name,k,mt.name)
        o.name={'Human':'Cuerpo','Human.001':'Cuerpo'}.get(o.name,o.name)
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); [o.select_set(True) for o in eq]; bpy.context.view_layer.objects.active=rig
    bpy.ops.export_scene.gltf(filepath=os.path.join(H,'web','public','m',rn.lower()+'.glb'),use_selection=True,export_format='GLB',export_apply=False,export_animations=False,export_skins=True,export_morph=False,export_image_format='WEBP',export_image_quality=88,export_all_influences=False,export_tangents=False)
print('TOTAL',tot)
