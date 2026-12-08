"""Trace the pen strokes of Skyler's handwritten name, for the hover redraw.

    python3 scripts/name-strokes.py <skyler-luk-white-transparent-4x.png>

Input: the white-ink-on-transparent extraction of the photographed name
(Skyler Personal/output/recreated-image, made by recreate.py). Needs Pillow
and NumPy.

Writes:
  public/assets/about/name-handwritten.webp  the ink, black on transparent
  src/components/about/nameStrokes.ts        centre-line paths, in writing
                                             order, in the image's own
                                             coordinates

The site shows the real ink image masked by these paths drawn with a wide
pen, so animating the paths "writes" the name again, and the finished frame
is exactly the original handwriting.
"""
import sys
from pathlib import Path
from collections import defaultdict

import numpy as np
from PIL import Image

OUT_W = 640  # px; the name shows ~200 CSS px wide, so this is sharp at 3x
INK = (35, 31, 27)

src = Image.open(sys.argv[1]).convert('RGBA')
alpha4 = np.asarray(src)[:, :, 3]

# Trim to the ink, with a little margin, then work at OUT_W wide.
ys, xs = np.where(alpha4 > 20)
pad = 16
box = (max(0, xs.min() - pad), max(0, ys.min() - pad),
       min(alpha4.shape[1], xs.max() + pad), min(alpha4.shape[0], ys.max() + pad))
crop = src.crop(box)
scale = OUT_W / crop.width
size = (OUT_W, round(crop.height * scale))
small = crop.resize(size, Image.Resampling.LANCZOS)
a = np.asarray(small)[:, :, 3]

# 1) The ink image, black on transparent.
rgba = np.zeros((size[1], size[0], 4), np.uint8)
rgba[:, :, :3] = INK
rgba[:, :, 3] = a
Path('public/assets/about').mkdir(parents=True, exist_ok=True)
Image.fromarray(rgba).save('public/assets/about/name-handwritten.webp', quality=90, alpha_quality=100, method=6)

# 2) Thin the ink to a one-pixel centre-line (Zhang-Suen).
img = (a > 90).astype(np.uint8)
img = np.pad(img, 1)


def neighbours(m):
    p2 = np.roll(m, 1, 0); p3 = np.roll(np.roll(m, 1, 0), -1, 1)
    p4 = np.roll(m, -1, 1); p5 = np.roll(np.roll(m, -1, 0), -1, 1)
    p6 = np.roll(m, -1, 0); p7 = np.roll(np.roll(m, -1, 0), 1, 1)
    p8 = np.roll(m, 1, 1); p9 = np.roll(np.roll(m, 1, 0), 1, 1)
    return [p2, p3, p4, p5, p6, p7, p8, p9]


changed = True
while changed:
    changed = False
    for step in (0, 1):
        P = neighbours(img)
        B = sum(P)
        seq = P + [P[0]]
        A = sum(((seq[i] == 0) & (seq[i + 1] == 1)).astype(np.uint8) for i in range(8))
        p2, p3, p4, p5, p6, p7, p8, p9 = P
        if step == 0:
            c = (p2 * p4 * p6 == 0) & (p4 * p6 * p8 == 0)
        else:
            c = (p2 * p4 * p8 == 0) & (p2 * p6 * p8 == 0)
        kill = (img == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
        if kill.any():
            img[kill] = 0
            changed = True
skel = img[1:-1, 1:-1]

# Reveal-pen width: ~1.8x the average ink thickness (ink area per pixel of
# centre-line), wide enough to uncover the stroke, narrow enough not to
# uncover the neighbouring letters early.
pen = float(round(1.8 * (a > 90).sum() / max(1, skel.sum()), 1))

# 3) Walk the skeleton into polylines.
pts = set(zip(*np.where(skel)))
OFF = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
nbr = {p: [(p[0] + dy, p[1] + dx) for dy, dx in OFF if (p[0] + dy, p[1] + dx) in pts] for p in pts}
used = set()


def edge(p, q):
    return (p, q) if p < q else (q, p)


def walk(start, nxt):
    line = [start, nxt]
    used.add(edge(start, nxt))
    cur = nxt
    while len(nbr[cur]) == 2:
        cand = [q for q in nbr[cur] if edge(cur, q) not in used]
        if not cand:
            break
        used.add(edge(cur, cand[0]))
        line.append(cand[0])
        cur = cand[0]
    return line


lines = []
ends = sorted([p for p in pts if len(nbr[p]) != 2], key=lambda p: (p[1], p[0]))
for p in ends:
    for q in nbr[p]:
        if edge(p, q) not in used:
            lines.append(walk(p, q))
for p in sorted(pts, key=lambda p: (p[1], p[0])):  # closed loops (e.g. the 'e')
    for q in nbr[p]:
        if edge(p, q) not in used:
            lines.append(walk(p, q))

# Drop tiny spurs, simplify (Ramer-Douglas-Peucker), order left to right.


def rdp(points, eps):
    if len(points) < 3:
        return points
    (y0, x0), (y1, x1) = points[0], points[-1]
    dy, dx = y1 - y0, x1 - x0
    norm = (dx * dx + dy * dy) ** 0.5 or 1
    d = [abs(dy * (x - x0) - dx * (y - y0)) / norm for y, x in points]
    i = int(np.argmax(d))
    if d[i] > eps:
        return rdp(points[: i + 1], eps)[:-1] + rdp(points[i:], eps)
    return [points[0], points[-1]]


lines = [l for l in lines if len(l) >= 6]
for i, l in enumerate(lines):  # write each stroke left to right
    if l[0][1] > l[-1][1]:
        lines[i] = l[::-1]
lines.sort(key=lambda l: min(x for _, x in l))

# Chain pieces that meet end to end back into continuous strokes, so a letter
# is drawn in one or two motions rather than jumping between fragments.
def near(p, q, r=4):
    return abs(p[0] - q[0]) <= r and abs(p[1] - q[1]) <= r


chained, left = [], lines[:]
while left:
    cur = left.pop(0)
    grew = True
    while grew:
        grew = False
        for i, l in enumerate(left):
            if near(cur[-1], l[0]):
                cur = cur + l[1:]
            elif near(cur[-1], l[-1]):
                cur = cur + l[::-1][1:]
            else:
                continue
            left.pop(i)
            grew = True
            break
    chained.append(cur)
lines = chained
paths = []
for l in lines:
    s = rdp(l, 0.6)
    paths.append('M' + ' L'.join(f'{x + 0.5:.1f} {y + 0.5:.1f}' for y, x in s))

ts = (
    '// Generated by scripts/name-strokes.py — centre-lines of the handwritten\n'
    '// name, in writing order, in the coordinates of name-handwritten.webp.\n'
    f'export const nameSize = {{ width: {size[0]}, height: {size[1]} }}\n'
    f'export const namePen = {pen}\n'
    'export const nameStrokes: string[] = [\n'
    + ''.join(f"  '{p}',\n" for p in paths)
    + ']\n'
)
Path('src/components/about/nameStrokes.ts').write_text(ts)
print({'size': size, 'strokes': len(paths), 'pen': pen, 'skeleton_px': int(skel.sum())})
