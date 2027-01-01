import json,urllib.request,os,concurrent.futures as cf
def g(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'}),timeout=60).read()
os.makedirs('ph',exist_ok=True)
def tex(n):
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}'));k=[x for x in f if x.lower() in('diffuse','diff','col','color') or x.lower().startswith('col')]
    open(f'ph/{n}.jpg','wb').write(g(f[k[0]]['1k']['jpg']['url']))
def mod(n):
    f=json.loads(g(f'https://api.polyhaven.com/files/{n}'))['gltf']['1k']['gltf'];os.makedirs(f'ph/{n}',exist_ok=True)
    open(f'ph/{n}/m.gltf','wb').write(g(f['url']))
    for p,i in f['include'].items():
        if p.endswith('.bin') or 'diff' in p.lower() or 'col' in p.lower():
            open(f'ph/{n}/'+os.path.basename(p),'wb').write(g(i['url']))
T='dark_wood grey_roof_tiles_02 plastered_wall_02 dirty_carpet forest_leaves_03 japanese_cedar_planks concrete_floor_02 leafy_grass marble_01 oak_wood_planks asphalt_02 fabric_pattern_05'.split()
M='Television_01 tea_set_01 wall_clock carrot_cake classic_laptop chinese_tea_table brass_vase_01 brass_goblets dining_table ceramic_vase_01 modern_arm_chair_01'.split()
with cf.ThreadPoolExecutor(8) as e:
    for n,r in [(n,e.submit(tex,n)) for n in T]+[(n,e.submit(mod,n)) for n in M]:
        try:r.result()
        except Exception as x:print(n,repr(x)[:120])
