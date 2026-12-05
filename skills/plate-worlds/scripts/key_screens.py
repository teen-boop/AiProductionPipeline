#!/usr/bin/env python3
"""Find the chroma-green screens in a generated plate and prepare it for a Plate World.

usage: key_screens.py PLATE.png NAME OUT_DIR [--keep 0,2] [--spill 28] [--despill-all] [--mobile 900]

Writes into OUT_DIR:
  NAME.jpg        the plate with every screen filled dark neutral and green spill removed around it
  NAME-m.jpg      a smaller copy for phones (width --mobile)
  NAME-mask.png   full-frame gray+alpha mask: opaque where a screen is, so a CSS mask-image lets
                  people and objects in front of a screen stay in front of the content
Prints JSON with each screen's rectangle in percent of the plate, ready for world.json.

Only ffmpeg and the Python standard library are needed.
"""
import argparse, json, struct, subprocess, sys, zlib

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('name'); ap.add_argument('out')
ap.add_argument('--keep', help='comma-separated indices of the screens to keep (default all)')
ap.add_argument('--spill', type=int, default=28, help='pixels around each screen where green spill is removed')
ap.add_argument('--despill-all', action='store_true', help='also remove green cast from the whole plate (reflections on floors, glass, bins)')
ap.add_argument('--mobile', type=int, default=900)
ap.add_argument('--min-cells', type=int, default=40, help='smallest screen, in 4x4 pixel cells')
a = ap.parse_args()

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-f', 'image2pipe', '-vcodec', 'ppm', '-'],
                     capture_output=True, check=True).stdout
head = raw.split(b'\n', 3); w, h = map(int, head[1].split()); px = bytearray(head[3])

# 1. strict chroma pixels on a 4 px grid, then connected components = screens
S = 4; gw, gh = w // S + 1, h // S + 1; grid = bytearray(gw * gh)
for j in range(w * h):
    r, g, b = px[3*j], px[3*j+1], px[3*j+2]
    if g > 170 and r < 120 and b < 120:
        c = (j // w) // S * gw + (j % w) // S
        if grid[c] < 255: grid[c] += 1
seen, comps = set(), []
for c in range(gw * gh):
    if grid[c] >= 4 and c not in seen:
        st = [c]; seen.add(c); xs, ys = [], []
        while st:
            k = st.pop(); x, y = k % gw, k // gw; xs.append(x); ys.append(y)
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < gw and 0 <= ny < gh:
                    n = ny * gw + nx
                    if grid[n] >= 4 and n not in seen: seen.add(n); st.append(n)
        if len(xs) >= a.min_cells:
            comps.append((min(xs)*S, min(ys)*S, (max(xs)+1)*S, (max(ys)+1)*S))
comps.sort(key=lambda r: (r[0], r[1]))
if a.keep: comps = [comps[int(i)] for i in a.keep.split(',')]

# 2. soft alpha inside each screen; keyed pixels become dark neutral, never tinted green
FILL = (12, 12, 14)
alpha = bytearray(w * h)
for (x0, y0, x1, y1) in comps:
    for y in range(max(0, y0-6), min(h, y1+6)):
        for x in range(max(0, x0-6), min(w, x1+6)):
            j = y * w + x; r, g, b = px[3*j], px[3*j+1], px[3*j+2]
            v = max(0, min(255, int((g - max(r, b) - 30) * 255 / 80)))
            if v:
                alpha[j] = max(alpha[j], v); t = v / 255
                px[3*j] = int(r*(1-t) + FILL[0]*t)
                px[3*j+1] = int(min(g, max(r, b))*(1-t) + FILL[1]*t)
                px[3*j+2] = int(b*(1-t) + FILL[2]*t)

# 3. despill: the screen's green glow on hair, walls and tables around it
for (x0, y0, x1, y1) in comps:
    m = a.spill
    for y in range(max(0, y0-m), min(h, y1+m)):
        for x in range(max(0, x0-m), min(w, x1+m)):
            j = y * w + x; r, g, b = px[3*j], px[3*j+1], px[3*j+2]
            lim = max(r, b)
            if g > lim + 6: px[3*j+1] = lim + (g - lim) // 6

if a.despill_all:   # far reflections of the screens: only clearly green pixels, gently
    for j in range(w * h):
        if alpha[j]: continue
        r, g, b = px[3*j], px[3*j+1], px[3*j+2]; lim = max(r, b)
        if g > lim + 14: px[3*j+1] = lim + (g - lim) // 3

def png_gray_alpha(wd, ht, al):
    rows = b''.join(b'\x00' + b''.join(b'\xff' + bytes([v]) for v in al[y*wd:(y+1)*wd]) for y in range(ht))
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return (b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', wd, ht, 8, 4, 0, 0, 0))
            + ch(b'IDAT', zlib.compress(rows, 9)) + ch(b'IEND', b''))

if comps:
    open(f'{a.out}/{a.name}-mask.png', 'wb').write(png_gray_alpha(w, h, alpha))
ppm = b'P6\n%d %d\n255\n' % (w, h) + bytes(px)
for suf, vf, q in (('', None, '3'), ('-m', f'scale={a.mobile}:-2', '5')):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-vcodec', 'ppm', '-i', '-']
    cmd += (['-vf', vf] if vf else []) + ['-q:v', q, f'{a.out}/{a.name}{suf}.jpg']
    subprocess.run(cmd, input=ppm, check=True)

print(json.dumps({a.name: [dict(x=round(x0/w*100, 2), y=round(y0/h*100, 2), w=round((x1-x0)/w*100, 2),
                                 h=round((y1-y0)/h*100, 2)) for x0, y0, x1, y1 in comps]}, indent=1))
if not comps: print('no chroma screens found', file=sys.stderr)
