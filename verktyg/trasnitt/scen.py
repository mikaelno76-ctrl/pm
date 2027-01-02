"""Från skulptur till bild i Blender: material, ljus, kamera och de fyra lager som träsnittet skärs ur."""
import bpy,math,numpy as np,os,time
from mathutils import Matrix,Vector
# material: gråvärde i leran, platta (0 svart, 1 röd, 2 blå, 3 ockra, 4 grön), snittens riktning
from scen_data import MAT
ID={n:i+1 for i,n in enumerate(MAT)}
def borja(w=900,h=900,prov=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=prov; s.cycles.use_denoising=False; s.cycles.max_bounces=3; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=False; s.view_settings.view_transform='Raw'
    v=s.view_layers[0]; v.use_pass_normal=True; v.use_pass_z=True; v.use_pass_material_index=True; v.use_pass_object_index=True; v.use_pass_position=True
    s.world=bpy.data.worlds.new('v'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); s.world.node_tree.nodes['Background'].inputs[1].default_value=.35; return s
def mat(n,lys=0):
    m=bpy.data.materials.get(n)
    if m: return m
    g,_=MAT[n]; m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(g,g,g,1); b.inputs['Roughness'].default_value=.35 if n in('jarn','svart','massing') else .55 if n=='vatten' else .8; b.inputs['Specular IOR Level'].default_value=.5 if n in('jarn','vatten','massing') else .2; m.pass_index=ID[n]
    if n=='eld': b.inputs['Emission Color'].default_value=(1,1,1,1); b.inputs['Emission Strength'].default_value=4
    return m
_nr=[0]
def natobj(v,f,m,namn='d',mjuk=True,nr=None):
    me=bpy.data.meshes.new(namn); v=np.asarray(v,np.float32); f=np.asarray(f,np.int32); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,f.shape[1],dtype=np.int32)); me.update(calc_edges=True)
    if mjuk: me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    ob=bpy.data.objects.new(namn,me); bpy.context.collection.objects.link(ob); me.materials.append(mat(m)); ob.pass_index=nr if nr is not None else _nr[0]; return ob
def nasta(): _nr[0]+=1; return _nr[0]
def stall(obs,plats=(0,0,0),vrid=0,skala=1):
    M=Matrix.Translation(plats)@Matrix.Rotation(math.radians(vrid),4,'Z')@Matrix.Scale(skala,4)
    for o in obs: o.matrix_world=M@o.matrix_world
    return obs
def figur(F,plats=(0,0,0),vrid=0):
    from sdf import nat
    nasta(); ut=[]
    for n,f,m,st in F.delar:
        r=nat(f,st)
        if r is not None: ut.append(natobj(r[0],r[1],m,F.typ+'_'+n))
    return stall(ut,plats,vrid,F.skala)
def sdfobj(f,m,steg=.012,plats=(0,0,0),vrid=0,ny=True):
    from sdf import nat
    if ny: nasta()
    r=nat(f,steg); return stall([natobj(r[0],r[1],m)],plats,vrid)[0]
def sol(fran=(4,-5,6),styrka=3.2,mjuk=.06):
    l=bpy.data.lights.new('sol','SUN'); l.energy=styrka; l.angle=mjuk; o=bpy.data.objects.new('sol',l); o.rotation_euler=Vector(fran).to_track_quat('Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def lampa(p,styrka=60,r=.15):
    l=bpy.data.lights.new('l','POINT'); l.energy=styrka; l.shadow_soft_size=r; o=bpy.data.objects.new('l',l); o.location=p; bpy.context.collection.objects.link(o); return o
def kamera(fran,mot,mm=50,ort=None):
    c=bpy.data.cameras.new('k'); c.lens=mm; c.clip_end=2000; c.sensor_fit='HORIZONTAL'; o=bpy.data.objects.new('k',c)
    if ort: c.type='ORTHO'; c.ortho_scale=ort
    o.location=fran; o.rotation_euler=(Vector(mot)-Vector(fran)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def rendera(ut):
    s=bpy.context.scene; s.render.image_settings.media_type='MULTI_LAYER_IMAGE'; s.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; s.render.image_settings.color_depth='16'; s.render.image_settings.exr_codec='ZIP'; s.render.filepath=ut; import json; json.dump(dict(R=[list(r)[:3] for r in s.camera.matrix_world.to_3x3()]),open(ut+'.json','w')); t=time.time(); bpy.ops.render.render(write_still=True); print('ritad',ut,round(time.time()-t,1),'s')
