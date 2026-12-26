"""Turns raw open map data (data/raw) into public/world.json.
Metres, origin = Chhahmuhan, +x east, +z south. Integers in the output are decimetres.
Run: python tools/build_world.py   (needs shapely, numpy)"""
import json, math, random, base64, os, collections
import numpy as np
from shapely.geometry import shape, LineString, Polygon, Point, box, MultiPolygon
from shapely.ops import unary_union, substring
from shapely.strtree import STRtree
from shapely import affinity

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RAW = os.path.join(ROOT, 'data/raw/')
random.seed(822101); np.random.seed(822101)
LAT0, LON0 = 24.0397, 84.0633
KX, KZ = 101640, 110770
XZ = lambda lat, lon: ((lon-LON0)*KX, -(lat-LAT0)*KZ)
P = lambda c: ((c[0]-LON0)*KX, -(c[1]-LAT0)*KZ)
AREA = box(-2400, -2500, 3300, 2900)
C = 200
load = lambda n: json.load(open(RAW+n))['features']
dm = lambda pts: [int(round(v*10)) for p in pts for v in p[:2]]
def polys(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for h in getattr(g, 'geoms', []) for p in polys(h)]
def topoly(f):
    g = f['geometry']
    cs = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    return [Polygon([P(c) for c in r[0]], [[P(c) for c in h] for h in r[1:]]).buffer(0) for r in cs]

# ---------- roads ----------
W = dict(trunk=11, primary=9, secondary=8, tertiary=6.6, unclassified=5, residential=4.4, service=4, unknown=3.4, path=2, footway=2, steps=2)
MAIN = {'trunk', 'primary', 'secondary', 'tertiary'}
segs, rails, bridges, foot = [], [], [], None
nodes = {}; edges = []
def node(cid, x, z):
    if cid not in nodes: nodes[cid] = [len(nodes), x, z]
    return nodes[cid][0]
for f in load('segment.geojson'):
    q = f['properties']; L = LineString([P(c) for c in f['geometry']['coordinates']])
    if not L.intersects(AREA): continue
    if q['subtype'] == 'rail':
        for g in getattr(L.intersection(AREA), 'geoms', [L.intersection(AREA)]): rails.append(g)
        continue
    if q['subtype'] != 'road': continue
    cls = q.get('class') or 'unknown'; name = (q.get('names') or {}).get('primary')
    br = next((r.get('between') or [0, 1] for r in (q.get('road_flags') or []) if 'is_bridge' in r['values']), None)
    if name == 'Railway foot over bridge': foot = L; continue
    if cls in ('footway', 'path', 'steps') and br: continue
    segs.append(dict(L=L, cls=cls, name=name, br=br, con=q.get('connectors') or []))

RAIL = unary_union(rails)
for s in segs:
    if s['br'] and s['cls'] in MAIN:
        a, b = s['br']; B = substring(s['L'], a, b, normalized=True)
        if not B.intersects(AREA): continue
        rail = B.intersects(RAIL.buffer(2))
        bridges.append(dict(L=B, w=W[s['cls']]+1.5, H=6.6 if rail else .5, ramp=.4*B.length if rail else 12, rail=rail))
print('bridges', [(round(b['L'].length), b['rail'], [round(v) for v in b['L'].bounds]) for b in bridges])
def deck(x, z, slack=0):
    best = None; p = Point(x, z)
    for b in bridges:
        if b['L'].distance(p) <= b['w']/2+slack:
            s = b['L'].project(p); t = min(1, min(s, b['L'].length-s)/b['ramp'])
            h = b['H']*t*t*(3-2*t); best = h if best is None else max(best, h)
    return best

for s in segs:
    cons = sorted((c['at'], c['connector_id']) for c in s['con'])
    for (a, ca), (b, cb) in zip(cons, cons[1:]):
        g = substring(s['L'], a, b, normalized=True)
        if g.geom_type != 'LineString' or g.length < 1 or not AREA.contains(g): continue
        pts = list(g.coords); hs = None
        if s['br'] and s['cls'] in MAIN:
            n = max(2, int(g.length/6)); pts = [g.interpolate(i/n, normalized=True).coords[0] for i in range(n+1)]
            hs = [int(10*(deck(*p, 1) or 0)) for p in pts]
        e = [node(ca, *pts[0]), node(cb, *pts[-1]), s['cls'], int(W[s['cls']]*10), dm(pts)]
        if hs: e.append(hs)
        edges.append(e)
# drop small disconnected islands from the traffic graph
adj = collections.defaultdict(list)
for e in edges: adj[e[0]].append(e[1]); adj[e[1]].append(e[0])
seen, best = set(), set()
for n in list(adj):
    if n in seen: continue
    st, comp = [n], {n}
    while st:
        for m in adj[st.pop()]:
            if m not in comp: comp.add(m); st.append(m)
    seen |= comp
    if len(comp) > len(best): best = comp
edges = [e for e in edges if e[0] in best]
print('graph', len(nodes), len(edges))

bridgeU = unary_union([b['L'].buffer(b['w']/2, cap_style='flat') for b in bridges])
corr = [s['L'].buffer(W[s['cls']]/2, quad_segs=4) for s in segs]
roadU = unary_union(corr)
layer = lambda sel, ex: unary_union([s['L'].buffer(W[s['cls']]/2+ex, quad_segs=3) for s in segs if sel(s)]).difference(bridgeU).simplify(.08)
asphalt = layer(lambda s: s['cls'] in MAIN, 0)
lanes = layer(lambda s: s['cls'] not in MAIN, 0)
dirt = unary_union([layer(lambda s: s['cls'] in MAIN, 2.2), layer(lambda s: s['cls'] not in MAIN, .7)])
RAILBED = RAIL.buffer(2.6)

# ---------- water ----------
wf = load('water.geojson'); river, ponds, rline = [], [], []
for f in wf:
    c = f['properties']['class']
    if f['geometry']['type'] == 'LineString': rline.append(LineString([P(x) for x in f['geometry']['coordinates']]))
    else: (river if c == 'river' else ponds).extend(topoly(f))
river = unary_union(river).intersection(AREA.buffer(300)).buffer(0); ponds = unary_union(ponds).intersection(AREA)
rline = unary_union(rline)
WATER = unary_union([river, ponds])
G = 10; gx0, gz0 = -2400, -2500; gw, gh = 571, 541
grid = np.zeros((gh, gw), dtype=np.uint8); near = river.buffer(1)
import shapely; shapely.prepare(near)
bd = river.boundary
for j in range(gh):
    for i in range(gw):
        p = Point(gx0+i*G, gz0+j*G)
        if near.contains(p):
            t = min(1, bd.distance(p)/16); d = 3.4*t*t*(3-2*t)
            wob = 38*math.sin(p.x*.006)+22*math.sin(p.y*.011+2)
            q = abs(rline.distance(p)-abs(wob)) if not rline.is_empty else 99
            k = max(0, 1-q/26); d += t*1.5*k*k*(3-2*k)+t*.25*math.sin(p.x*.05)*math.sin(p.y*.04)
            grid[j, i] = int(max(0, min(255, d*20)))

# ---------- landmarks ----------
LM = [ # key, English, Hindi, lat, lon, width, depth, exact?
 ('station','Daltonganj Railway Station','डालटनगंज रेलवे स्टेशन',24.0338,84.0739,62,13,1),
 ('busstand','Bus Stand','बस स्टैंड',24.0408,84.0640,46,34,0),
 ('court','Civil Court','व्यवहार न्यायालय',24.0386,84.0694,42,15,1),
 ('dcoffice','Collectorate','समाहरणालय',24.0394,84.0709,46,15,1),
 ('school','Palamu Zila School','पलामू जिला स्कूल',24.0392,84.0627,40,10,1),
 ('college','YSN Mahila College','योध सिंह नामधारी महिला महाविद्यालय',24.03878,84.06416,34,12,1),
 ('gla','GLA College','गणेश लाल अग्रवाल महाविद्यालय',24.04514,84.09364,52,14,1),
 ('hospital','Sadar Hospital','सदर अस्पताल',24.04489,84.06003,44,14,1),
 ('post','Head Post Office','प्रधान डाकघर',24.0415,84.0613,16,10,1),
 ('police','Town Police Station','शहर थाना',24.0414,84.0627,18,10,1),
 ('theatre','Mohan Theatre','मोहन थिएटर',24.0410,84.0651,20,24,1),
 ('vishnu','Vishnu Mandir','विष्णु मंदिर',24.0420,84.0603,13,15,1),
 ('kali','Kali Mandir, Redma','काली मंदिर',24.03796,84.0767,8,9,1),
 ('hanuman','Hanuman Mandir','हनुमान मंदिर',24.0338,84.0682,8,9,1),
 ('pahari','Pahari Mandir','पहाड़ी मंदिर',24.0380,84.0796,16,18,1),
 ('gayatri','Gayatri Mandir','गायत्री मंदिर',24.0486,84.0715,12,13,1),
 ('shani','Shani Mandir','शनि मंदिर',24.04341,84.06099,7,7,1),
 ('surya','Surya Mandir','सूर्य मंदिर',24.0516,84.0597,10,11,1),
 ('jain','Digambar Jain Mandir','दिगंबर जैन मंदिर',24.0405,84.0609,11,12,1),
 ('hera','Hera Masjid','हेरा मस्जिद',24.0299,84.0689,17,14,1),
 ('madina','Madina Masjid','मदीना मस्जिद',24.0418,84.0562,15,12,1),
 ('church','Catholic Ashram Church','कैथोलिक चर्च',24.0365,84.0717,13,26,1),
 ('fort','Shahpur Fort','शाहपुर किला',24.02984,84.0561,46,38,1),
 ('park','Gandhi Udyan Park','गांधी उद्यान पार्क',24.0322,84.0722,56,44,0),
]
B0 = []
for f in load('building.geojson'):
    for p in topoly(f):
        c = p.centroid
        if AREA.contains(c) and p.area > 9: B0.append(p)
bt = STRtree(B0); landmarks = []; LMU = []
block = unary_union([roadU.buffer(.8), RAILBED, WATER, bridgeU.buffer(2)]); shapely.prepare(block)
def nearest_road(p):
    d = min(segs, key=lambda s: s['L'].distance(p)+(0 if s['cls'] in MAIN else 1.5)); q = d['L'].interpolate(d['L'].project(p)); return q
for key, en, hi, la, lo, w, d, ex in LM:
    x0, z0 = XZ(la, lo); best = None
    step, R = (4, 52) if max(w, d) < 30 else (6, 120)
    for ox in range(-R, R+1, step):
        for oz in range(-R, R+1, step):
            r = math.hypot(ox, oz)
            if r > R or (best and r*1.0 > best[0]): continue
            c = Point(x0+ox, z0+oz)
            if key == 'station':
                near_r = min(rails, key=lambda g: g.distance(c)); s = near_r.project(c); a = near_r.interpolate(max(0, s-20)); b = near_r.interpolate(min(near_r.length, s+20))
                ang = math.atan2(-(b.y-a.y), b.x-a.x); q = near_r.interpolate(s)
                f = (c.x-q.x, c.y-q.y); n = (math.sin(ang), math.cos(ang))
                if n[0]*f[0]+n[1]*f[1] < 0: ang += math.pi
            else:
                q = nearest_road(c); ang = math.atan2(q.x-c.x, q.y-c.y)
            for da in ((0,) if key == 'station' else (0, math.pi/2, -math.pi/2)):
                A = ang+da
                bx = affinity.translate(affinity.rotate(box(-w/2, -d/2, w/2, d/2), -A, origin=(0, 0), use_radians=True), c.x, c.y)
                if block.intersects(bx) or any(bx.intersects(o) for o in LMU): continue
                hit = sum(B0[i].intersection(bx).area for i in bt.query(bx))
                sc = r+hit*.05+(25 if da else 0)+(0 if key == 'station' else 0.5*c.distance(q))
                if best is None or sc < best[0]: best = (sc, c.x, c.y, A, bx, r)
    if not best: print('!! no room for', key); continue
    _, x, z, A, bx, r = best; LMU.append(bx.buffer(1.5))
    landmarks.append(dict(k=key, en=en, hi=hi, x=round(x, 1), z=round(z, 1), a=round(A, 3), w=w, d=d, ex=ex)); print(key, round(x), round(z), 'moved', round(r))
LMX = unary_union(LMU)

# ---------- open areas ----------
playg = [p for f in load('land_use.geojson') if f['properties']['class'] in ('playground', 'pitch') for p in topoly(f) if AREA.intersects(p)]
playU = unary_union(playg).difference(LMX)

# ---------- buildings ----------
cut = unary_union([roadU.buffer(.35), RAILBED.buffer(1), river, ponds, bridgeU.buffer(1.5), LMX, playU]); shapely.prepare(cut)
B0.sort(key=lambda p: -p.area); keep = []; lost = 0
cutparts = polys(cut); ct = STRtree(cutparts)
bt = STRtree(B0); done = [None]*len(B0)
for i, p in enumerate(B0):
    q = p
    for k in bt.query(p):
        if k < i and done[k] is not None and done[k].intersects(q): q = q.difference(done[k].buffer(.05))
    hit = [cutparts[k] for k in ct.query(q)]
    if hit: q = q.difference(unary_union(hit))
    q = max(polys(q), key=lambda g: g.area, default=None)
    if q is None or q.area < 11 or q.area < .18*p.area: lost += 1; continue
    q = Polygon(q.exterior).simplify(.45)
    q = max(polys(q.buffer(0)), key=lambda g: g.area, default=None)
    if q is None or q.area < 10 or q.area/q.length < .9: lost += 1; continue
    done[i] = q; keep.append(q)
print('buildings', len(B0), 'kept', len(keep), 'lost', lost)

rt = STRtree([s['L'] for s in segs])
CL = dict(trunk=.95, primary=.9, secondary=.88, tertiary=.72, unclassified=.3, residential=.2, service=.15, unknown=.12, path=0, footway=0, steps=0)
bld = []; bays = []
def cl(s, c):  # small lanes inside the bazaar are full of shops too
    b = CL[s['cls']]
    d = min(math.hypot(c.x+230, c.y+90)/620, math.hypot(c.x-290, c.y-480)/330, math.hypot(c.x-1370, c.y-220)/380, math.hypot(c.x-940, c.y-500)/260)
    return max(b, (.85 if s['cls'] in ('unclassified', 'residential') else .5)*max(0, 1.25-d)) if d < 1.1 and b else b
for q in keep:
    q = shapely.geometry.polygon.orient(q, 1); pts = list(q.exterior.coords)[:-1]; c = q.centroid
    dist = math.hypot(c.x, c.y); rng = random.random()
    urban = max(0, 1-dist/1500); red = max(0, 1-math.hypot(c.x-1370, c.y-230)/700); urban = max(urban, red*.9)
    shops = []; bc = 0
    near = [(segs[k], segs[k]['L'].distance(q)-W[segs[k]['cls']]/2) for k in rt.query(q.buffer(14))]
    near = [(s, d) for s, d in near if d < 7]
    for s, _ in near: bc = max(bc, cl(s, c))
    pshop = min(.97, bc*(.45+urban*.8))
    if near and rng < pshop:
        for e in range(len(pts)):
            a, b = pts[e], pts[(e+1) % len(pts)]; l = math.dist(a, b)
            if l < 2.6: continue
            m = ((a[0]+b[0])/2, (a[1]+b[1])/2); n = ((b[1]-a[1])/l, -(b[0]-a[0])/l)
            if Polygon(pts).contains(Point(m[0]+n[0]*.3, m[1]+n[1]*.3)): n = (-n[0], -n[1])
            for s, _ in near:
                if cl(s, c) < bc*.6: continue
                pr = s['L'].interpolate(s['L'].project(Point(m))); v = (pr.x-m[0], pr.y-m[1]); vl = math.hypot(*v) or 1
                if (v[0]*n[0]+v[1]*n[1])/vl > .72 and vl-W[s['cls']]/2 < 8:
                    k = max(1, int(l/4)); shops.append((e, k))
                    for i in range(k):
                        t = (i+.5)/k; bays.append([len(bld), e, i, a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, n[0], n[1], l/k, bc, 0])
                    break
    A = q.area
    if A < 26: fl = 1
    elif shops and urban > .35: fl = random.choice([2, 2, 3, 3, 3, 4] if A > 60 else [1, 2, 2, 3])
    elif urban > .3: fl = random.choice([1, 2, 2, 2, 3, 3] if A > 50 else [1, 1, 2, 2])
    else: fl = random.choice([1, 1, 1, 2, 2] if A > 70 else [1, 1, 1, 2])
    if A > 420: fl = min(fl, 3)
    r = random.random()
    if A > 500 and urban < .5: st = 4
    elif bc > .8 and shops and A > 130 and r < .3: st = 2; fl = max(fl, 3)
    elif urban < .25 and fl == 1 and r < .38: st = 5
    elif urban > .7 and r < .3 and fl > 1: st = 3
    elif r < .32: st = 1
    else: st = 0
    bld.append([st, fl, dm(pts), [v for s in shops for v in s]])
print('bays', len(bays))

# ---------- named shops ----------
SKIP = {(24.0482, 84.0769), (24.0333, 84.0667), (24.0552, 84.0804), (24.0504, 84.073), (24.0498, 84.0617), (24.0493, 84.0639)}
BAD = ('mandir', 'masjid', 'church', 'temple', 'chowk', 'chauk', 'airport', 'medininagar', 'heart', 'court', 'office', 'thana', 'college', 'police', 'daltonganj railway', 'betla', 'kechki', 'atm', 'agent', 'residence', 'campus', 'sangam', 'airstrip', 'maidan', 'distributor', 'theatre', 'pictures palace', 'sadar hospital', 'zila school')
bpt = STRtree([Point(b[3], b[4]) for b in bays]); signs = {}; used = set(); names = set(); places = []
cand = []
for f in load('place.geojson'):
    q = f['properties']; n = q['names']['primary'].strip(); lo, la = f['geometry']['coordinates']
    if q['confidence'] < .5 or (round(la, 4), round(lo, 4)) in SKIP or any(k in n.lower() for k in BAD) or n.lower() in names or len(n) > 44: continue
    names.add(n.lower()); cand.append((q['confidence'], n, *XZ(la, lo), (q.get('taxonomy') or {}).get('primary') or ''))
for conf, n, x, z, cat in sorted(cand, reverse=True):
    ks = sorted((math.hypot(bays[k][3]-x, bays[k][4]-z)-8*bays[k][8], k) for k in bpt.query(Point(x, z).buffer(60)) if k not in used)
    if not ks: continue
    k = ks[0][1]; used.add(k); b = bays[k]
    signs[k] = n; places.append([n, cat, round(b[3]+b[5]*2, 1), round(b[4]+b[6]*2, 1)])
print('named shops placed', len(signs))

# ---------- shops you can enter (invented names) ----------
ENT = [('sweets','मिठास मिष्ठान भंडार','Mithaas Sweets',24.0399,84.0622),('chai','कोयल चाय दुकान','Koel Chai',24.0395,84.0640),
 ('jewel','स्वर्ण कमल ज्वेलर्स','Swarna Kamal Jewellers',24.0405,84.0605),('medical','संजीवनी मेडिकल','Sanjeevani Medical',24.0441,84.0606),
 ('cloth','रंगोली वस्त्रालय','Rangoli Vastralaya',24.0412,84.0600),('mobile','हेलो मोबाइल','Hello Mobile',24.0386,84.0620),
 ('kirana','पलामू किराना स्टोर','Palamu Kirana',24.0382,84.0605),('books','ज्ञानदीप पुस्तक भंडार','Gyandeep Books',24.0384,84.0645),
 ('barber','स्टाइल सैलून','Style Salon',24.0355,84.0662),('dhaba','बेतला भोजनालय','Betla Bhojanalaya',24.0352,84.0726),
 ('hardware','मजबूत हार्डवेयर','Mazboot Hardware',24.0376,84.0757),('music','सुर संगम म्यूजिक','Sur Sangam Music',24.0373,84.0775)]
enter = []
for t, hi, en, la, lo in ENT:
    x, z = XZ(la, lo); ks = [k for k in bpt.query(Point(x, z).buffer(170)) if k not in used and bays[k][8] > .5 and bays[k][7] > 2.8]
    ks = [k for k in ks if deck(bays[k][3], bays[k][4], 9) is None] or ks
    k = min(ks, key=lambda k: math.hypot(bays[k][3]-x, bays[k][4]-z)); used.add(k); b = bays[k]; signs[k] = '*'+t
    enter.append([t, hi, en, round(b[3], 2), round(b[4], 2), round(b[5], 3), round(b[6], 3)])
for k, n in signs.items():
    b = bld[bays[k][0]]
    if len(b) == 4: b.append([])
    b[4] += [bays[k][1], bays[k][2], n]

# ---------- trees, poles ----------
solid = unary_union([dirt, bridgeU.buffer(2), RAILBED.buffer(2), WATER, LMX, playU]); shapely.prepare(solid)
kt = STRtree(keep); trees = []
def clear(x, z, r): 
    c = Point(x, z).buffer(r); return not solid.intersects(c) and not any(keep[i].intersects(c) for i in kt.query(c))
tries = 0
while len(trees) < 15000 and tries < 90000:
    tries += 1; x, z = random.uniform(-2390, 3290), random.uniform(-2490, 2890)
    if tries % 3 == 0: x, z = random.gauss(500, 900), random.gauss(100, 800)
    n = math.sin(x*.011)*math.sin(z*.013)+math.sin(x*.004+1)*math.sin(z*.0047)
    if n < -.35 and random.random() < .7: continue
    big = random.random(); t = 0 if big < .5 else 3 if big < .72 else 4 if big < .84 else 2 if big < .95 else 1
    if clear(x, z, [2.2, 3.4, 1.2, .8, 1.3][t]): trees.append([int(x*10), int(z*10), t, int(random.uniform(75, 135))])
# shade trees along main roads
poles = []; strings = []
for s in segs:
    L = s['L']; w = W[s['cls']]/2
    if s['cls'] in ('path', 'footway', 'steps') or L.length < 25 or not AREA.intersects(L): continue
    side = 1 if int(L.coords[0][0]) % 2 else -1; gap = 32 if s['cls'] in MAIN else 38; run = []
    off = w+(1.4 if s['cls'] in MAIN else .25); n = int(L.length//gap)
    for i in range(n+1):
        a = L.interpolate(min(L.length, 6+i*gap)); b = L.interpolate(min(L.length, 7+i*gap)); l = a.distance(b)
        if l < .1: break
        nx, nz = -(b.y-a.y)/l*side, (b.x-a.x)/l*side; ok = False
        for o in (off, off+.8):
            x, z = a.x+nx*o, a.y+nz*o; pt = Point(x, z)
            if AREA.contains(pt) and not roadU.contains(pt) and not river.contains(pt) and not bridgeU.buffer(1).contains(pt) and not RAILBED.contains(pt) and not any(keep[k].contains(pt) for k in kt.query(pt)): ok = True; break
        if ok: run.append(len(poles)); poles.append([int(x*10), int(z*10), round(math.atan2(-nx, -nz), 2), 1 if s['cls'] in MAIN else 0])
        else:
            if len(run) > 1: strings.append(run)
            run = []
    if len(run) > 1: strings.append(run)
    if s['cls'] in MAIN:
        for i in range(int(L.length//45)):
            a = L.interpolate(20+i*45); b = L.interpolate(21+i*45); l = a.distance(b)
            if l < .1: continue
            x, z = a.x+(b.y-a.y)/l*side*(w+3.4), a.y-(b.x-a.x)/l*side*(w+3.4); c = Point(x, z).buffer(1)
            if not roadU.intersects(c) and not any(keep[k].intersects(c) for k in kt.query(c)) and not WATER.intersects(c) and not LMX.intersects(c) and not RAILBED.intersects(c) and random.random() < .7: trees.append([int(x*10), int(z*10), random.choice([0, 0, 1]), int(random.uniform(80, 120))])
print('trees', len(trees), 'poles', len(poles))

# ---------- chunks ----------
ch = collections.defaultdict(lambda: dict(b=[], r=[], l=[], d=[], t=[], w=[], p=[]))
key = lambda x, z: f'{math.floor(x/C)},{math.floor(z/C)}'
for b, q in zip(bld, keep): ch[key(q.centroid.x, q.centroid.y)]['b'].append(b)
for t in trees: ch[key(t[0]/10, t[1]/10)]['t'] += t
for nm, g in (('r', asphalt), ('l', lanes), ('d', dirt), ('w', ponds), ('p', playU)):
    ps = polys(g); T = STRtree(ps)
    for i in range(-12, 17):
        for j in range(-13, 15):
            bx = box(i*C, j*C, (i+1)*C, (j+1)*C)
            for k in T.query(bx):
                for q in polys(ps[k].intersection(bx)):
                    if q.area > .3: ch[f'{i},{j}'][nm].append([dm(list(r.coords)[:-1]) for r in (q.exterior, *q.interiors)])
land = AREA.difference(river)
for i in range(-12, 17):
    for j in range(-13, 15):
        bx = box(i*C, j*C, (i+1)*C, (j+1)*C)
        if river.intersects(bx): ch[f'{i},{j}']['g'] = [[dm(list(r.coords)[:-1]) for r in (q.exterior, *q.interiors)] for q in polys(bx.difference(river))]
# a riverside ghat: bank point nearest the bazaar, away from the bridge
gb = [river.boundary.interpolate(d) for d in np.arange(0, river.boundary.length, 6)]
gp = min((p for p in gb if AREA.contains(p) and bridgeU.distance(p) > 90), key=lambda p: math.hypot(p.x+260, p.y-250))
t = river.boundary.project(gp); a, b = river.boundary.interpolate(t-4), river.boundary.interpolate(t+4)
gn = (b.y-a.y, -(b.x-a.x)); 
if not river.contains(Point(gp.x+gn[0], gp.y+gn[1])): gn = (-gn[0], -gn[1])
ghat = [round(gp.x, 1), round(gp.y, 1), round(math.atan2(gn[0], gn[1]), 3)]; print('ghat', ghat)
def simp(g, t=1.5): return [[dm(list(r.coords)[:-1]) for r in (q.exterior, *q.interiors)] for q in polys(g.simplify(t))]
# junctions: 'chowks' at the node nearest to each open-data position
deg = collections.Counter(n for e in edges if e[2] not in ('path', 'footway', 'steps', 'unknown', 'service') for n in e[:2])
idx = {v[0]: v for v in nodes.values()}
def chowk(k, en, hi, la, lo, r):
    x, z = XZ(la, lo); n = min((n for n in deg if deg[n] >= 3), key=lambda n: math.hypot(idx[n][1]-x, idx[n][2]-z)-6*deg[n]); return dict(k=k, en=en, hi=hi, x=round(idx[n][1], 1), z=round(idx[n][2], 1), r=r)
chowks = [chowk('chhah', 'Chhahmuhan', 'छहमुहान', 24.0397, 84.0633, 2.2), chowk('panch', 'Panch Muhan', 'पंचमुहान', 24.0405, 84.0610, 0), chowk('redma', 'Redma Chowk', 'रेड़मा चौक', 24.0377, 84.0768, 2.2),
 chowk('sadik', 'Sadik Manzil Chowk', 'सद्दीक मंजिल चौक', 24.0354, 84.0662, 0), chowk('kanni', 'Kanniram Chowk', 'कन्नीराम चौक', 24.0422, 84.0586, 0), chowk('hosp', 'Hospital Chowk', 'अस्पताल चौक', 24.0434, 84.0610, 0), chowk('bairiya', 'Bairiya Chowk', 'बैरिया चौक', 24.0571, 84.0768, 1.8), chowk('vivek', 'Vivekanand Chowk', 'विवेकानंद चौक', 24.0274, 84.0522, 0)]
print(chowks)
plat = [p for f in load('infrastructure.geojson') if f['properties']['class'] == 'platform' for p in topoly(f) if AREA.intersects(p)]
cross = []
for s in segs:
    if s['br'] or s['cls'] in ('path', 'footway'): continue
    i = s['L'].intersection(RAIL)
    if not i.is_empty:
        c = i.centroid
        if not AREA.contains(c): continue
        t = s['L'].project(c); a = s['L'].interpolate(max(0, t-3)); b = s['L'].interpolate(t+3); cross.append([round(c.x, 1), round(c.y, 1), round(math.atan2(b.x-a.x, b.y-a.y), 3), W[s['cls']]])
subs = [('Shahpur',24.03124,84.05429),('Belwatika',24.02995,84.07231),('Hamidganj',24.048,84.06127),('Kund Mohalla',24.0519,84.0631),('Sudna',24.05253,84.07201),('Abadganj',24.04299,84.07263),('Baralota',24.04016,84.08065),('Redma',24.03717,84.08174),('Bazaar',24.0409,84.0601)]
# line the train runs on: longest chain through the station
import shapely.ops
merged = shapely.ops.linemerge(rails); ml = sorted(getattr(merged, 'geoms', [merged]), key=lambda g: -g.length)
print('rail chains', [round(g.length) for g in ml[:8]])
out = dict(c=C, chunks=ch, river=simp(river.intersection(AREA)), pond=simp(ponds, .5), grid=dict(x=gx0, z=gz0, s=G, w=gw, h=gh, d=base64.b64encode(grid.tobytes()).decode()),
 nodes=[[int(v[1]*10), int(v[2]*10)] for v in nodes.values()], edges=edges, rails=[dm(g.simplify(.1).coords) for g in ml], bridges=[dict(p=dm(b['L'].coords), w=b['w'], H=b['H'], ramp=round(b['ramp'], 1), rail=b['rail']) for b in bridges],
 foot=dm(foot.coords) if foot else None, plat=[dm(list(p.exterior.coords)[:-1]) for p in plat], cross=cross, poles=poles, strings=strings, ghat=ghat, landmarks=landmarks, chowks=chowks, enter=enter, places=places, suburbs=[[n, *map(round, XZ(a, b))] for n, a, b in subs],
 roads=[[s['name'], dm(s['L'].coords)] for s in segs if s['name'] and AREA.intersects(s['L'])])
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
fn = os.path.join(ROOT, 'public/world.json'); json.dump(out, open(fn, 'w'), ensure_ascii=False, separators=(',', ':')); print('size MB', os.path.getsize(fn)/1e6)
