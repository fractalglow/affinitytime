"""Making film for The Order of Arrival: the engine's own frames, panel by panel, in the order they were painted."""
import numpy as np, cv2, glob, subprocess, sys, cairocffi as cairo
import compose as CP

FPS = 24; SC = 0.625
seq = {k: sorted(glob.glob(f'frames/{k}_*.png')) for k in ['AB', 'BA', 'A', 'B']}
I = {k: cv2.imread(f'p_{k}.png') for k in ['AB', 'BA', 'A', 'B', 'C', 'paper']}
painted, both = np.load('masks.npy')
maps = [CP.dE_map(I[a], I[b]) for _, a, b in CP.MAPS]
nums = [f'mean colour difference {m[both].mean():.1f} where the hands overlap' for m in maps]
paper = I['paper']
cache = {}
def rd(p):
    if p not in cache: cache[p] = cv2.imread(p)
    return cache[p]

timeline = []   # each: (images dict, show dict, caption)
blank = {'AB': paper, 'BA': paper, 'C': paper}
CAP = ['A, then B: the second hand arrives while the first is still wet.',
       'The same marks, the other way round.',
       'Each hand alone on an untouched sheet, then the two laid together.',
       'Darker where two panels differ: what the encounter left.']
for _ in range(72): timeline.append((blank, {}, None))
for p in seq['AB']: timeline.append(({'AB': rd(p), 'BA': paper, 'C': paper}, {}, 0))
for _ in range(36): timeline.append(({'AB': I['AB'], 'BA': paper, 'C': paper}, {}, 0))
for p in seq['BA']: timeline.append(({'AB': I['AB'], 'BA': rd(p), 'C': paper}, {}, 1))
for _ in range(36): timeline.append(({'AB': I['AB'], 'BA': I['BA'], 'C': paper}, {}, 1))
for p in seq['A']: timeline.append(({'AB': I['AB'], 'BA': I['BA'], 'C': rd(p)}, {}, 2))
for _ in range(18): timeline.append(({'AB': I['AB'], 'BA': I['BA'], 'C': I['A']}, {}, 2))
for p in seq['B']: timeline.append(({'AB': I['AB'], 'BA': I['BA'], 'C': rd(p)}, {}, 2))
for _ in range(18): timeline.append(({'AB': I['AB'], 'BA': I['BA'], 'C': I['B']}, {}, 2))
for j in range(48):    # laid together: B's sheet takes A's colour by multiplication, relative to the bare paper
    t = (j + 1) / 48
    P = paper.astype(np.float32); Ai = I['A'].astype(np.float32); Bi = I['B'].astype(np.float32)
    mix = np.clip(Bi * (1 + t * (Ai / np.maximum(P, 1) - 1)), 0, 255).astype(np.uint8)
    timeline.append(({'AB': I['AB'], 'BA': I['BA'], 'C': mix}, {}, 2))
final = {'AB': I['AB'], 'BA': I['BA'], 'C': I['C']}
show = {}
for i in range(3):
    for j in range(24):
        s = dict(show); s['map%d' % i] = (j + 1) / 24; s['num%d' % i] = nums[i]; timeline.append((final, s, 3))
    show['map%d' % i] = 1; show['num%d' % i] = nums[i]
    for _ in range(40): timeline.append((final, dict(show), 3))
for _ in range(130): timeline.append((final, dict(show), None))

def caption(img, s, a):
    h, w = img.shape[:2]
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); c = cairo.Context(surf); c.scale(SC, SC)
    c.select_font_face(CP.FONT, cairo.FONT_SLANT_ITALIC, cairo.FONT_WEIGHT_NORMAL); c.set_font_size(30)
    xb, yb, tw, th, xa, ya = c.text_extents(s)
    c.set_source_rgba(0.13, 0.12, 0.11, 0.88 * a); c.rectangle(1024 - tw / 2 - 26, 1196 - 34, tw + 52, 48); c.fill()
    c.set_source_rgba(1, 1, 1, 0.95 * a); c.move_to(1024 - tw / 2 - xb, 1196); c.show_text(s)
    surf.flush()
    al = np.ndarray((h, w, 4), np.uint8, surf.get_data()); A = al[..., 3:4].astype(np.float32) / 255
    return np.clip(img.astype(np.float32) * (1 - A) + al[..., :3].astype(np.float32), 0, 255).astype(np.uint8)

# caption alpha: fade in and out at each change; each caption runs >= 4.5 s by construction (each stage is longer)
caps = [t[2] for t in timeline]
w, h = int(round(CP.W * SC)), int(round(CP.H * SC))
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sys.argv[1]], stdin=subprocess.PIPE)
for n, (ims, s, cp) in enumerate(timeline):
    img = CP.compose(ims, SC, s, maps, paper)
    if cp is not None:
        i0 = n;
        while i0 > 0 and caps[i0 - 1] == cp: i0 -= 1
        i1 = n
        while i1 + 1 < len(caps) and caps[i1 + 1] == cp: i1 += 1
        a = min(1.0, (n - i0 + 1) / 10, (i1 - n + 1) / 10)
        img = caption(img, CAP[cp], a)
    if n == len(timeline) - 1: cv2.imwrite('film_last.png', img)
    ff.stdin.write(img.tobytes())
ff.stdin.close(); ff.wait()
print('frames', len(timeline), 'seconds', len(timeline) / FPS)
