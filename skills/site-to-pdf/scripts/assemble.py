"""Assemble page images into a PDF with an optional footer band (clickable link + credit).

usage:
  python assemble.py pages.txt out.pdf [--link https://example.com/pitch] [--credit "created by Name"] [--font path.ttf]
                     [--w 1600] [--h 900] [--split-tall]

pages.txt: one image path per line, in order ('#' lines ignored). Images are fitted to WxH:
  - an image taller than 1.25 x H can be split at its emptiest row with --split-tall (no cut headlines);
  - otherwise it is scaled to fit and centred on the page colour sampled from its corners.
The footer band sits UNDER each slide (never over content): link left, credit right, small mono type.
Needs Pillow and PyMuPDF (pip install pillow pymupdf).
"""
import argparse, io, os
import pymupdf
from PIL import Image, ImageStat

ap = argparse.ArgumentParser()
ap.add_argument('pages'); ap.add_argument('out')
ap.add_argument('--link'); ap.add_argument('--credit'); ap.add_argument('--font')
ap.add_argument('--w', type=int, default=1600); ap.add_argument('--h', type=int, default=900)
ap.add_argument('--split-tall', action='store_true')
A = ap.parse_args()
W, H = A.w, A.h


def bg_of(im):
    px = [im.getpixel(p) for p in ((2, 2), (im.width - 3, 2), (2, im.height - 3), (im.width - 3, im.height - 3))]
    return tuple(sorted(c[i] for c in px)[1] for i in range(3))


def emptiest_row(im, lo, hi):
    g = im.convert('L'); best, by = None, (lo + hi) // 2
    for y in range(lo, hi, 4):
        sd = ImageStat.Stat(g.crop((0, y, im.width, y + 4))).stddev[0]
        if best is None or sd < best: best, by = sd, y
    return by


def fit(im):
    im = im.convert('RGB')
    if im.width != W: im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    if im.height <= H * 1.02:
        page = Image.new('RGB', (W, H), bg_of(im)); page.paste(im, (0, (H - im.height) // 2)); return [page]
    if A.split_tall and im.height > H * 1.25:
        y = emptiest_row(im, int(im.height * .35), int(im.height * .65))
        return fit(im.crop((0, 0, W, y))) + fit(im.crop((0, y, W, im.height)))
    s = H / im.height; im2 = im.resize((round(W * s), H), Image.LANCZOS)
    page = Image.new('RGB', (W, H), bg_of(im)); page.paste(im2, ((W - im2.width) // 2, 0)); return [page]


pages = []
for line in open(A.pages):
    p = line.strip()
    if p and not p.startswith('#'): pages += fit(Image.open(p))

PW, PH = W / 2, H / 2                      # points at 144 dpi
band = 22 if (A.link or A.credit) else 0
font = A.font or next((f for f in [os.path.expanduser('~/Library/Fonts/IBMPlexMono-Light.ttf'),
                                   '/System/Library/Fonts/Supplemental/Andale Mono.ttf'] if os.path.exists(f)), None)
doc = pymupdf.open()
F = pymupdf.Font(fontfile=font) if font else pymupdf.Font('cour')
for im in pages:
    buf = io.BytesIO(); im.save(buf, 'PNG')
    pg = doc.new_page(width=PW, height=PH + band)
    pg.draw_rect(pg.rect, color=None, fill=(0.039, 0.039, 0.047))
    pg.insert_image(pymupdf.Rect(0, 0, PW, PH), stream=buf.getvalue())
    if band:
        if font: pg.insert_font(fontname='ft', fontfile=font)
        fn = 'ft' if font else 'cour'; y = PH + band / 2 + 2.4
        if A.link:
            text = A.link.split('://', 1)[-1].rstrip('/')
            pg.insert_text((24, y), text, fontname=fn, fontsize=7, color=(0.95, 0.94, 0.91))
            pg.insert_link({'kind': pymupdf.LINK_URI, 'from': pymupdf.Rect(20, PH + 2, 28 + F.text_length(text, 7), PH + band - 2), 'uri': A.link})
        if A.credit:
            pg.insert_text((PW - 24 - F.text_length(A.credit, 5.5), y - .3), A.credit, fontname=fn, fontsize=5.5, color=(0.6, 0.6, 0.6))
doc.save(A.out, deflate=True, garbage=3)
print(len(doc), 'pages ->', A.out)
