import bpy

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()

bpy.ops.import_scene.fbx(filepath=r"D:\Sophia baby\rp_sophia_animated_003_idling.fbx")

bpy.ops.export_scene.gltf(
    filepath=r"D:\ErgoAI_TMS\cockpit\public\models\avatar_ergonomie.glb",
    export_format='GLB',
    export_yup=True,
    export_apply=True,
    export_animations=True
)

print("EXPORT_OK:", r"D:\ErgoAI_TMS\cockpit\public\models\avatar_ergonomie.glb")
