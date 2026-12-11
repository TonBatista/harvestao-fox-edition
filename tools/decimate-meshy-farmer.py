import sys
import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path(sys.argv[-2]).resolve()))
o=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bpy.context.view_layer.objects.active=o
weld=o.modifiers.new('Une vértices coincidentes sem remover UV','WELD'); weld.merge_threshold=.000025; bpy.ops.object.modifier_apply(modifier=weld.name)
m=o.modifiers.new('LOD Harvestão','DECIMATE'); m.ratio=.125; m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=m.name)
print('LOD',len(o.data.vertices),len(o.data.polygons),[(i.name,tuple(i.size)) for i in bpy.data.images])
bpy.ops.export_scene.gltf(filepath=str(Path(sys.argv[-1]).resolve()),export_format='GLB',export_yup=True)
