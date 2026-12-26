"""Downloads Poly Haven textures / skies / small props into public/."""
import json, urllib.request, os
from concurrent.futures import ThreadPoolExecutor
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
def get(u, f=None):
    d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'walk-game-asset-fetch/1.0'}), timeout=60).read()
    if f: os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(d)
    return d
TEX = ['asphalt_02', 'dirt_floor', 'concrete_floor_worn_001', 'aerial_grass_rock', 'sand_01', 'painted_plaster_wall', 'brick_wall_006', 'worn_plaster_wall', 'clay_roof_tiles_02', 'corrugated_iron_02', 'rusty_metal_shutter', 'red_sandstone_wall', 'dirty_concrete', 'gravelly_sand', 'red_brick_pavers', 'coast_sand_01', 'dirt', 'brick_wall_001', 'forrest_ground_01', 'gravel_floor']
HDR = ['kloofendal_48d_partly_cloudy_puresky', 'qwantani_dusk_2_puresky', 'qwantani_night_puresky', 'kloofendal_overcast_puresky', 'kloofendal_misty_morning_puresky']
MOD = ['plastic_monobloc_chair_01', 'painted_wooden_bench', 'small_lpg_tank', 'BarberShopChair_01', 'CashRegister_01', 'ceiling_fan', 'brass_diya_lantern', 'brass_pot_01', 'cardboard_box_01', 'plastic_crate_01', 'cement_bag', 'street_lamp_01', 'metal_trash_can', 'exterior_aircon_unit', 'wooden_display_shelves_01', 'steel_frame_shelves_01', 'wooden_table_02', 'tea_set_01', 'Television_01', 'modular_electricity_poles', 'wall_clock', 'decorative_book_set_01', 'boombox', 'old_tyre', 'trashbag', 'covered_car', 'jacaranda_tree', 'shrub_02', 'food_apple_01', 'yellow_onion', 'bananas', 'grass_medium_01']
def tex(n):
    f = json.loads(get(f'https://api.polyhaven.com/files/{n}'))
    for k, s in (('Diffuse', 'd'), ('nor_gl', 'n')):
        if k in f: get(f[k]['1k']['jpg']['url'], f'{R}/tex/{n}_{s}.jpg')
    return n
def hdr(n): get(json.loads(get(f'https://api.polyhaven.com/files/{n}'))['hdri']['1k']['hdr']['url'], f'{R}/sky/{n}.hdr'); return n
def mod(n):
    g = json.loads(get(f'https://api.polyhaven.com/files/{n}'))['gltf']['1k']['gltf']; d = f'{R}/../data/ph/{n}/'
    get(g['url'], d+n+'.gltf')
    for k, v in g['include'].items():
        assert '..' not in k; get(v['url'], d+k)
    return n, sum(v['size'] for v in g['include'].values())//1024
def safe(f):
    def h(n):
        try: return f(n)
        except Exception as e: return n, 'FAILED', str(e)[:60]
    return h
with ThreadPoolExecutor(6) as e:
    for f, l in ((tex, TEX), (hdr, HDR), (mod, MOD)):
        for r in e.map(safe(f), l): print(r)
