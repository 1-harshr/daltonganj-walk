"""Draws the loading-screen town (public/loader/*.svg). Original art, no outside images. Run: python3 tools/make_loader.py"""
import random, math, os
R = random.Random(8); OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'loader')
CREAM, RED, YEL, BLUE, DARK, GRN, CLAY, PINK = '#e9dcb8', '#b3211c', '#f5cf2a', '#2c6a7c', '#10241e', '#24513f', '#b56a43', '#b5443f'
G = 520; o = []
def r(x, y, w, h, f, e=''): o.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{f}" {e}/>')
def p(d, f, e=''): o.append(f'<path d="{d}" fill="{f}" {e}/>')
def c(x, y, q, f): o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.0f}" fill="{f}"/>')
def line(d, w=2, f=DARK): p(d, 'none', f'stroke="{f}" stroke-width="{w}" stroke-linecap="round"')
def text(x, y, s, t, f, a='middle'): o.append(f'<text x="{x}" y="{y}" font-size="{s}" font-weight="800" text-anchor="{a}" fill="{f}" font-family="Mukta,Noto Sans Devanagari,Kohinoor Devanagari,sans-serif">{t}</text>')
def tree(x, h, k=1): r(x-6*k, G-h*.5, 12*k, h*.5, '#4a2f22'); [c(x+a*k, G-h*b, q*k, f) for a, b, q, f in ((-34, .55, 40, '#1b4334'), (34, .58, 42, '#1b4334'), (0, .78, 50, GRN), (-14, .84, 26, '#34704f'))]
def palm(x, h):
    line(f'M{x} {G}q10 {-h*.5} 2 {-h}', 9, '#5b3d2a')
    for a in range(-170, 21, 27): t = math.radians(a); line(f'M{x+2} {G-h}q{math.cos(t)*30:.0f} {math.sin(t)*30-14:.0f} {math.cos(t)*62:.0f} {math.sin(t)*40+16:.0f}', 8, GRN)
def pole(x, x2=None):
    r(x-4, 210, 8, G-210, '#26332e'); r(x-26, 224, 52, 6, '#26332e'); r(x-20, 246, 40, 5, '#26332e')
    if x2:
        for dy, dx, s in ((224, -24, 44), (224, 24, 58), (246, -18, 50), (246, 18, 70)): line(f'M{x+dx} {dy}Q{(x+x2)/2+dx} {dy+s} {x2+dx} {dy}', 1.6, '#17261f')
def shop(x, w, n, col, board=None, bc=RED):
    h = 88 + n*72; y = G-h; r(x, y, w, h, col); r(x-5, y-9, w+10, 11, DARK, 'opacity=".55"'); r(x+w-w*.16, y, w*.16, h, DARK, 'opacity=".16"')
    k = max(2, int(w//52))
    for f in range(n):
        for i in range(k):
            wx = x + (i+.5)*w/k - 13; wy = y+20+f*72; r(wx, wy, 26, 36, YEL if R.random() < .45 else '#1d3a35'); r(wx+12, wy, 2, 36, DARK)
        if R.random() < .6: r(x-7, y+62+f*72, w+14, 5, '#fff5d8'); [r(x-5+j*9, y+46+f*72, 2, 16, '#fff5d8') for j in range(int((w+10)//9)+1)]
    r(x+6, G-84, w-12, 24, bc); board and text(x+w/2, G-66, 18, board, CREAM if bc != YEL else DARK)
    m = max(1, int(w//70)); sw = (w-16)/m
    for i in range(m):
        q = R.random() < .6; r(x+10+i*sw, G-56, sw-5, 56, '#ffdf7a' if q else '#33514d')
        if q: [r(x+14+i*sw+j*12, G-20-R.randint(0, 14), 9, 34, R.choice([RED, BLUE, GRN, CLAY])) for j in range(int((sw-12)//12))]
        else: [r(x+10+i*sw, G-50+j*8, sw-5, 2, DARK, 'opacity=".5"') for j in range(7)]
    if R.random() < .5: r(x+w*.6, y-34, 34, 26, '#1b2b27')
def cart(x, f):
    p(f'M{x-46} {G-78}Q{x} {G-122} {x+46} {G-78}Z', f); p(f'M{x-15} {G-78}Q{x} {G-122} {x+15} {G-78}Z', CREAM); r(x-2, G-80, 4, 50, DARK); r(x-40, G-36, 80, 10, '#6b4128')
    [c(x-32+i*11, G-41, 7, R.choice([YEL, RED, '#e88b2d', '#7fae4a'])) for i in range(7)]; [c(x+s, G-10, 11, DARK) or c(x+s, G-10, 6, '#8b7a58') for s in (-24, 24)]
def flag(x, y): r(x, y-60, 3, 60, '#5b3d2a'); p(f'M{x+3} {y-60}l34 11l-34 12z', '#ee7d1e')

# 1 station
tree(60, 230); shop(120, 150, 1, CLAY, 'चाय नाश्ता', BLUE)
r(300, 392, 330, 128, CREAM); r(300, 384, 330, 12, '#7c2a1f'); [r(318+i*50, 416, 26, 32, '#1d3a35') for i in range(6)]
r(610, 350, 250, 170, '#dccb9f'); p('M590 352L735 286L880 352Z', '#7c2a1f'); p('M690 520V440a45 45 0 0 1 90 0V520Z', '#ffdf7a'); r(733, 396, 4, 124, DARK)
c(735, 328, 15, CREAM); line('M735 328v-9M735 328h7', 2)
r(330, 458, 6, 62, DARK); r(554, 458, 6, 62, DARK); r(318, 420, 254, 58, YEL); text(445, 462, 36, 'डालटनगंज', DARK)
palm(910, 210); cart(960, RED); shop(1010, 130, 2, BLUE, 'होटल', YEL); pole(985, 1290)
# 2 court: deep red with square turrets
tree(1185, 270, 1.1); r(1240, 350, 400, 170, PINK)
for x in (1228, 1396, 1596): r(x, 306, 56, 214, '#9c332f'); r(x-6, 300, 68, 10, CREAM); [r(x+i*22, 288, 12, 14, '#9c332f') for i in range(3)]; r(x+16, 330, 24, 40, YEL)
for i in range(2): [r(1296+i*168+j*34, 372, 22, 34, '#3a1512') for j in range(3)]
[p(f'M{1296+i*168+j*34} 480v-34a11 11 0 0 1 22 0v34z', '#3a1512') for i in range(2) for j in range(3)]
r(1240, 486, 412, 34, CREAM); [p(f'M{1262+i*36} 490l10 13l-10 13l-10 -13z', YEL) for i in range(11)]
palm(1690, 190); pole(1290, 1720)
# 3 Chhahmuhan: curved balcony market and the clock tower
shop(1740, 120, 2, '#8d6e4c', 'मिठाई', RED); shop(1864, 110, 3, CREAM, 'मोबाइल', BLUE)
r(1980, 252, 210, 268, '#a9aca0'); [p(f'M1970 {y}H2190Q2222 {y} 2222 {y+22}H1970Z', '#dfe0d2') for y in (300, 372, 440)]; [r(1996+i*48, y+30, 34, 38, YEL if (i+y) % 3 == 0 else '#33514d') for y in (300, 372) for i in range(4)]; [r(1990+i*50, 464, 44, 56, '#ffdf7a' if i % 2 else '#2c6a7c') for i in range(4)]
[r(x, 330, 13, 190, '#171d1b') for x in (2306, 2342, 2392, 2428)]
p('M2270 336Q2374 280 2478 336Z', '#f4efdf'); [c(2288+i*34.5, 338, 17, '#f4efdf') for i in range(6)]
r(2326, 178, 96, 122, '#f4efdf'); r(2400, 178, 22, 122, '#c9c5b3'); r(2340, 196, 52, 84, '#2f9bb0'); c(2366, 226, 19, CREAM); line('M2366 226v-13M2366 226l9 5', 3); p('M2300 150L2452 134L2436 180H2314Z', '#f4efdf')
r(2280, 484, 190, 36, '#d5d0bd'); [c(2290+i*17, 480, 13, GRN if i % 2 else '#34704f') for i in range(11)]
cart(2235, '#2f7fa8'); cart(2540, '#3f9a55'); pole(1720, 2210); pole(2210, 2620)
# 4 bazaar and temple
shop(2610, 140, 3, '#6d8a83', 'ज्वेलर्स', RED); shop(2754, 110, 2, CLAY, 'दवाखाना', GRN); shop(2868, 150, 3, '#c79a4e', 'वस्त्रालय', BLUE); pole(2620, 3040); pole(3040)
r(3080, 400, 220, 120, RED); r(3070, 390, 240, 14, CREAM)
p('M3120 392Q3128 270 3190 196Q3252 270 3260 392Z', '#e06d2c'); [line(f'M{3190-d} 392Q{3190-d*.9} 280 3190 200', 3, '#8e2f16') for d in (-46, -22, 0, 22, 46)]; c(3190, 194, 9, YEL); flag(3188, 188)
p('M3160 520v-58a30 30 0 0 1 60 0v58z', '#ffdf7a'); [p(f'M{x-14} 520v-44a14 14 0 0 1 28 0v44z', '#5e100d') for x in (3116, 3264)]; r(3060, 508, 260, 12, CREAM)
tree(3390, 300, 1.25); cart(3380, '#d9812b')
shop(3480, 110, 1, '#4f7d8d', 'चाय', RED)
# 5 Koel: ghat steps, river, bridge
for i in range(6): r(3610+i*18, 440+i*14+4, 40+i*4, 80-i*14, '#a99a78' if i % 2 else '#bfb08a')
r(3730, 470, 670, 50, '#5fa39a'); [r(3750+R.randint(0, 600), 478+R.randint(0, 34), R.randint(30, 110), 3, '#f3d978', 'opacity=".8"') for _ in range(24)]
r(3700, 384, 700, 20, CREAM); r(3700, 404, 700, 8, '#8f8566')
[p(f'M{x} 412h30l-5 92h-20z', '#c8bb95') for x in range(3790, 4400, 130)]; [r(3704+i*20, 364, 4, 20, CREAM) for i in range(35)]; r(3700, 360, 700, 5, CREAM)
r(3900, 338, 96, 40, RED); r(3996, 350, 30, 28, YEL); [c(x, 380, 9, DARK) for x in (3920, 3976, 4012)]
# street
road = f'<rect y="{G}" width="4400" height="80" fill="#1a2d27"/>' + ''.join(f'<rect x="{x}" y="{G}" width="40" height="9" fill="{YEL if x//40 % 2 else DARK}"/>' for x in range(0, 4400, 40)) + ''.join(f'<rect x="{x}" y="566" width="62" height="5" fill="{CREAM}" opacity=".5"/>' for x in range(20, 4400, 130))
open(OUT+'/town.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4400 600">{"".join(o)}{road}</svg>')

# far side: hills across the Koel, with the fort on the last rise
f = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2600 300">']
def hill(col, base, amp, s): f.append(f'<path fill="{col}" d="M0 300' + ''.join(f'L{x} {base-amp*(math.sin(x/210+s)+.5*math.sin(x/83+s*2)):.0f}' for x in range(0, 2601, 20)) + 'V300Z"/>')
hill('#8fa468', 120, 42, 1); hill('#4f8167', 170, 26, 3.1)
f.append('<path fill="#35614f" d="M2090 190V120h26v-16h10v16h12v-16h10v16h110v-28h50v28h100v-16h10v16h12v-16h10v16h26v140H2090z"/>'); hill('#35614f', 222, 16, 5)
open(OUT+'/hills.svg', 'w').write(''.join(f)+'</svg>')
