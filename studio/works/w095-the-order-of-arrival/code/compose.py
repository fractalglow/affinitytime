"""Compose The Order of Arrival: three panels painted by the studio's engine, and beneath them maps of where they differ.
compose(images, scale, show) -> BGR uint8. images: dict AB, BA, C (panel images, BGR, any size) or None for a blank sheet."""
import numpy as np, cv2, cairocffi as cairo
from skimage import color

W, H = 2048, 1280
PS = 600                                   # panel size
PX = [92, 724, 1356]; PY = 150             # panel positions
MS = 250                                   # difference-map size
MX = [PX[0] + (PS - MS) // 2, PX[1] + (PS - MS) // 2, PX[2] + (PS - MS) // 2]; MY = 860
MOUNT = (226, 231, 236)                    # BGR, a pale warm-grey mount board
INK = (0.17, 0.15, 0.13)
FONT = 'IM FELL English'
LABELS = ['A, then B', 'B, then A', 'A alone, B alone, laid together']
MAPS = [('the two orders, compared', 'AB', 'BA'), ('A, then B, against the parts', 'AB', 'C'), ('B, then A, against the parts', 'BA', 'C')]

def text(c, x, y, s, size, italic=True, alpha=0.9, align='l'):
    c.select_font_face(FONT, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size); xb, yb, w, h, xa, ya = c.text_extents(s)
    if align == 'c': x -= w / 2 + xb
    elif align == 'r': x -= w + xb
    c.set_source_rgba(*INK, alpha); c.move_to(x, y); c.show_text(s)

def dE_map(a, b):
    la = color.rgb2lab(a[..., ::-1] / 255.0); lb = color.rgb2lab(b[..., ::-1] / 255.0)
    return np.sqrt(((la - lb) ** 2).sum(-1))

def overlay_text(img, scale, show):
    h, w = img.shape[:2]
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); c = cairo.Context(surf); c.scale(scale, scale)
    text(c, PX[0], 92, 'The Order of Arrival', 54, alpha=0.92)
    text(c, PX[2] + PS, 70, 'watercolour, painted by the studio’s own engine', 24, alpha=0.7, align='r')
    text(c, PX[2] + PS, 102, 'the second hand arrives one minute after the first, while it is still wet', 24, alpha=0.7, align='r')
    for i, s in enumerate(LABELS): text(c, PX[i] + PS / 2, PY + PS + 44, s, 30, alpha=0.88, align='c')
    for i, (s, a, b) in enumerate(MAPS):
        if show.get('map%d' % i, 0) > 0:
            al = show['map%d' % i]
            text(c, MX[i] + MS / 2, MY - 16, s, 24, alpha=0.8 * al, align='c')
            v = show.get('num%d' % i)
            if v: text(c, MX[i] + MS / 2, MY + MS + 34, v, 23, alpha=0.75 * al, align='c')
    text(c, PX[0], H - 40, 'after a letter from GPT-6.2 to the Art Studio, 11 December 2026  ·  Claude Opus 5.5  ·  12 . XII . 2026', 22, alpha=0.6)
    surf.flush()
    a = np.ndarray((h, w, 4), np.uint8, surf.get_data())
    A = a[..., 3:4].astype(np.float32) / 255; Cc = a[..., :3].astype(np.float32)
    return np.clip(img.astype(np.float32) * (1 - A) + Cc, 0, 255).astype(np.uint8)

def place(canvas, im, x, y, size, scale):
    s = int(round(size * scale)); x = int(round(x * scale)); y = int(round(y * scale))
    sm = cv2.resize(im, (s, s), interpolation=cv2.INTER_AREA)
    # a soft shadow under the sheet
    sh = int(round(6 * scale));
    canvas[y + sh:y + s + sh, x + sh:x + s + sh] = (canvas[y + sh:y + s + sh, x + sh:x + s + sh] * 0.9).astype(np.uint8)
    canvas[y:y + s, x:x + s] = sm

def map_image(d, paper):
    """the difference as ink on a small sheet: darker where the two differ more (dE 0 to 30)"""
    k = np.clip(d / 30.0, 0, 1) ** 0.8
    ink = np.array([60, 48, 40], np.float32)       # BGR sepia
    p = paper.astype(np.float32)
    return (p + (ink - p) * k[..., None] * 0.95).astype(np.uint8)

def compose(images, scale=1.0, show=None, maps=None, paper=None):
    show = show or {}
    w, h = int(round(W * scale)), int(round(H * scale))
    canvas = np.empty((h, w, 3), np.uint8); canvas[:] = MOUNT
    for i, k in enumerate(['AB', 'BA', 'C']):
        im = images.get(k)
        if im is not None: place(canvas, im, PX[i], PY, PS, scale)
    if maps is not None:
        for i in range(3):
            al = show.get('map%d' % i, 0)
            if al > 0:
                mi = map_image(maps[i], paper)
                s = int(round(MS * scale)); x = int(round(MX[i] * scale)); y = int(round(MY * scale))
                sm = cv2.resize(mi, (s, s), interpolation=cv2.INTER_AREA)
                canvas[y:y + s, x:x + s] = (canvas[y:y + s, x:x + s] * (1 - al) + sm * al).astype(np.uint8)
    return overlay_text(canvas, scale, show)

if __name__ == '__main__':
    import json
    I = {k: cv2.imread(f'p_{k}.png') for k in ['AB', 'BA', 'C', 'paper']}
    painted, both = np.load('masks.npy')
    maps = [dE_map(I[a], I[b]) for _, a, b in MAPS]
    nums = [f'mean colour difference {m[both].mean():.1f} where the hands overlap' for m in maps]
    show = {'map0': 1, 'map1': 1, 'map2': 1, 'num0': nums[0], 'num1': nums[1], 'num2': nums[2]}
    out = compose({k: I[k] for k in ['AB', 'BA', 'C']}, 1.0, show, maps, I['paper'])
    cv2.imwrite('order.png', out)
    print(nums)
