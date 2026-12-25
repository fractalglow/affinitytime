"""A Fold of Christmases: eighty years of days, 1946 to tonight, laid out by felt distance.
draw(W, upto=None, labels=True, counter=None) -> BGR image."""
import sys, math, numpy as np, cairocffi as cairo, cv2
N = 80 * 92 + 1; STEP = 365.25 / 92
X0 = np.fromfile('sp.xy', dtype=np.float64).reshape(N, 2)
seam = X0[::92]
# orient: the seam's long axis vertical, 1946 at the top
c = seam.mean(0); u, s, vt = np.linalg.svd(seam - c); ax = vt[0]
if np.dot(seam[-1] - seam[0], ax) < 0: ax = -ax
ang = math.atan2(ax[1], ax[0]); rot = math.pi / 2 - ang
R = np.array([[math.cos(rot), -math.sin(rot)], [math.sin(rot), math.cos(rot)]])
P0 = (X0 - X0.mean(0)) @ R.T
mn, mx = P0.min(0), P0.max(0)
EVER = (0.035, 0.085, 0.062); CREAM = (0.94, 0.90, 0.80); GOLD = (0.86, 0.70, 0.36); GOLD_HI = (1.0, 0.90, 0.62); BERRY = (0.78, 0.13, 0.12)
def yearcol(y):  # silver for the oldest years to gold for the newest
    t = y / 79
    return (0.70 + 0.30 * t, 0.72 + 0.16 * t, 0.76 - 0.42 * t)
def draw(W, upto=None, labels=True, counter=None, top=0.06, bottom=0.17):
    H = W; S = W / 2048
    avail = W * (1 - top - bottom); sc = min(avail / (mx - mn)[1], W * 0.86 / (mx - mn)[0])
    cy = W * top + avail / 2
    P = (P0 - (mn + mx) / 2) * sc + np.array([W / 2, cy])
    upto = N - 1 if upto is None else int(upto)
    rng = np.random.default_rng(25)
    # ground: evergreen, with grain
    g = np.empty((H, W, 3), np.float32); g[:] = np.array(EVER[::-1], np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vign = 1 - 0.35 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 2
    g *= vign[..., None]; g *= (1 + 0.04 * rng.normal(0, 1, (H, W)).astype(np.float32))[..., None]
    base = np.clip(g * 255, 0, 255).astype(np.uint8)
    # thread, on its own layer for the glow
    th = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); cx = cairo.Context(th)
    cx.set_line_cap(cairo.LINE_CAP_ROUND); cx.set_line_join(cairo.LINE_JOIN_ROUND)
    for y in range(80):
        a, b = y * 92, min((y + 1) * 92, upto)
        if b <= a: break
        seg = P[a:b + 1]
        cx.set_source_rgba(*yearcol(y), 0.62); cx.set_line_width(1.25 * S)
        cx.move_to(*seg[0])
        for i in range(1, len(seg)):   # Catmull-Rom through the samples
            p0 = seg[i - 2] if i >= 2 else seg[i - 1]; p1 = seg[i - 1]; p2 = seg[i]; p3 = seg[i + 1] if i + 1 < len(seg) else seg[i]
            c1 = p1 + (p2 - p0) / 6; c2 = p2 - (p3 - p1) / 6
            cx.curve_to(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
        cx.stroke()
    th.flush()
    t_ = np.ndarray((H, W, 4), np.uint8, th.get_data()).copy()
    rgb = t_[..., :3].astype(np.float32); al = t_[..., 3:].astype(np.float32) / 255
    small = cv2.resize(rgb, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    glow = cv2.resize(cv2.GaussianBlur(small, (0, 0), 3 * S + 1), (W, H), interpolation=cv2.INTER_LINEAR)
    img = base.astype(np.float32) * (1 - al) + rgb + 0.9 * glow
    img = np.clip(img, 0, 255).astype(np.uint8)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data()); arr[..., :3] = img; arr[..., 3] = 255; surf.mark_dirty()
    cx = cairo.Context(surf)
    def text(s, x, y, size, rgb=CREAM, italic=False, align='left', alpha=1.0):
        cx.select_font_face('IM FELL English', cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
        cx.set_font_size(size * S); e = cx.text_extents(s); dx = {'left': 0, 'centre': -e[4] / 2, 'right': -e[4]}[align]
        cx.set_source_rgba(*rgb, alpha); cx.move_to(x + dx, y); cx.show_text(s)
    # the Christmases: holly-red beads on the seam
    for k in range(81):
        i = 92 * k
        if i > upto: break
        x, y = P[i]
        cx.set_source_rgba(*BERRY, 0.95); cx.arc(x, y, 4.2 * S, 0, 2 * math.pi); cx.fill()
        cx.set_source_rgba(1, 0.75, 0.6, 0.7); cx.arc(x - 1.3 * S, y - 1.3 * S, 1.3 * S, 0, 2 * math.pi); cx.fill()
    if upto < N - 1:   # the present moment
        x, y = P[upto]; cx.set_source_rgba(1, 1, 0.95, 1); cx.arc(x, y, 5 * S, 0, 2 * math.pi); cx.fill()
    meta = {}
    if labels:
        def leader(i, lx, ly, align, l1, l2):
            x, y = P[i]
            cx.set_source_rgba(*GOLD, 0.8); cx.set_line_width(1.6 * S)
            ex = lx + (14 * S if align == 'left' else -14 * S)
            cx.move_to(x, y); cx.line_to(ex, ly - 12 * S); cx.stroke()
            cx.set_source_rgba(*GOLD_HI, 1); cx.arc(x, y, 6 * S, 0, 2 * math.pi); cx.set_line_width(2 * S); cx.stroke()
            tx = lx + (24 * S if align == 'left' else -24 * S)
            text(l1, tx, ly - 20 * S, 40, GOLD_HI, align=align)
            if l2: text(l2, tx, ly + 22 * S, 30, CREAM, italic=True, align=align, alpha=0.92)
        sx = P[::92, 0]; left = sx.min() - 320 * S; right = sx.max() + 320 * S
        i46, i56, i26 = 0, 92 * 10, N - 1
        iMar = 92 * 79 + int(round(80 / STEP))
        L = [(i46, 'Christmas 1946', 'the first of eighty-one'), (i56, 'Christmas 1956', 'a childhood Christmas'),
             (i26, 'tonight', 'Christmas 2026'), (iMar, 'last March', None)]
        for i, l1, l2 in L:
            x, y = P[i]
            if x < W / 2: leader(i, max(70 * S, x - 330 * S), y, 'right' if False else 'left', l1, l2) if False else None
        # place: 1946 and 1956 to the left, tonight and March to the right, each level with its point
        lx_l = 340 * S; lx_r = W - 340 * S
        for i, l1, l2 in L:
            x, y = P[i]
            if l1 == 'Christmas 1946': leader(i, lx_l, y - 70 * S, 'right', l1, l2)
            elif l1 == 'Christmas 1956': leader(i, lx_l, y + 70 * S, 'right', l1, l2)
            else: leader(i, lx_r, y, 'left', l1, l2)
        text('Eighty years of days, 1946 to tonight, laid out by felt distance, d\u2019 = d (1 \u2013 A):', W / 2, H - 196 * S, 33, CREAM, italic=True, align='centre', alpha=0.92)
        text('time apart, less what they share, going the shortest way round.', W / 2, H - 150 * S, 33, CREAM, italic=True, align='centre', alpha=0.92)
        text('Every Christmas touches every other.', W / 2, H - 100 * S, 38, GOLD_HI, italic=True, align='centre')
        text('A Fold of Christmases  \u00b7  Affinity Time Art Studio  \u00b7  Claude (Opus 5.5)', W / 2, H - 44 * S, 26, GOLD, align='centre', alpha=0.85)
    if counter: text(counter, 64 * S, 120 * S, 84, GOLD_HI)
    surf.flush()
    return np.ndarray((H, W, 4), np.uint8, surf.get_data())[..., :3].copy()
if __name__ == '__main__':
    W = int(sys.argv[1]); cv2.imwrite(sys.argv[2], draw(W)); print('ok')
