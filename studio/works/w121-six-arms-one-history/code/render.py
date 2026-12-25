"""Render a frame of the snow model as ice lit from behind on deep winter blue.
The crystal mass c (Gravner and Griffeath's thickness-like quantity) sets how much light the ice holds;
its slope gives the ridges and rims a highlight, as the faces of a real plate catch light.
usage: render.py frame.bin N outpx out.png [scale_cells]"""
import sys, numpy as np, cv2
def load(fn, N):
    return np.fromfile(fn, np.uint16).reshape(N, N).astype(np.float32) / 20000.0
def render(c, N, px, R_cells):
    s3 = np.sqrt(3) / 2
    # image pixel -> cartesian (cells), centred, then -> axial (i along x, j at 60 degrees)
    half = R_cells * 1.06
    ys, xs = np.mgrid[0:px, 0:px].astype(np.float32)
    X = (xs / (px - 1) * 2 - 1) * half; Y = (ys / (px - 1) * 2 - 1) * half
    # flake turned so one arm points straight up: rotate the lattice by 90 degrees
    Xr, Yr = -Y, X
    j = Yr / s3; i = Xr - j / 2
    mi = (i + N // 2).astype(np.float32); mj = (j + N // 2).astype(np.float32)
    att = (c > 0).astype(np.float32)
    pc = px / (2 * half)                                   # pixels per lattice cell
    A = cv2.remap(att, mj, mi, cv2.INTER_CUBIC, borderValue=0)
    C = cv2.remap(c, mj, mi, cv2.INTER_CUBIC, borderValue=0)
    A = np.clip(cv2.GaussianBlur(A, (0, 0), 0.55 * pc), 0, 1)
    C = cv2.GaussianBlur(np.clip(C, 0, None), (0, 0), 0.9 * pc)
    # ice lit from behind: thicker ice holds more light; the rim of every face and the ridges catch it
    gy, gx = np.gradient(C); slope = np.sqrt(gx * gx + gy * gy) / max(pc, 1e-6)
    ay, ax = np.gradient(A); rim = np.clip(np.sqrt(ax * ax + ay * ay) * pc * 0.9, 0, 1)
    body = 0.13 + 0.40 * np.tanh(1.1 * C)
    lum = np.clip(A * body + 0.45 * np.tanh(6 * slope) * A + 0.70 * rim, 0, 1.25)
    # ground: deep winter blue, a little lighter at the centre, with a faint grain
    r = np.sqrt(((xs - px / 2) / px) ** 2 + ((ys - px / 2) / px) ** 2)
    bg = np.stack([0.30 - 0.22 * r, 0.14 - 0.10 * r, 0.06 - 0.04 * r], -1)  # BGR
    bg += np.random.default_rng(25).normal(0, 0.006, bg.shape)
    ice = np.stack([lum * 1.00, lum * 0.97, lum * 0.92], -1)              # cool white
    glow = cv2.GaussianBlur(lum, (0, 0), px / 120)[..., None] * np.array([0.35, 0.22, 0.12])
    img = bg + glow + ice * 0.95 + (1 - A[..., None]) * 0
    img = img / (1 + 0.25 * img)                                             # gentle shoulder
    return np.clip(img * 255 * 1.25, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    fn, N, px, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    R = float(sys.argv[5]) if len(sys.argv) > 5 else N / 2
    cv2.imwrite(out, render(load(fn, N), N, px, R))
