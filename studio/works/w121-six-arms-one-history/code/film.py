"""Making film for Six Arms, One History: every saved state of the one run, in order, at film size,
with the air it fell through drawn as a strip along the bottom and the present moment marked on it.
Ends on the measured likeness, then on the finished flake alone."""
import sys, os, glob, subprocess, numpy as np, cv2
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont
from render import load, render
N, PX, R, FPS = 841, 1080, 440, 12
frames = sorted(glob.glob('run/f_*.bin'))
log = [tuple(map(float, l.split())) for l in open('run/log.txt')]
assert len(log) == len(frames), (len(log), len(frames))
T = log[-1][0]
F = lambda sz, it=False: ImageFont.truetype('/root/.fonts/im-fell-english%s.ttf' % ('-italic' if it else ''), sz)
OUT = 'film'; os.makedirs(OUT, exist_ok=True)
def strip(img, t):
    d = ImageDraw.Draw(img, 'RGBA')
    x0, x1, y0, y1 = 90, PX - 90, PX - 150, PX - 84           # strip box
    d.rectangle((x0 - 20, y0 - 56, x1 + 20, y1 + 50), fill=(6, 14, 34, 180))
    lo, hi = 0.35, 0.70
    Y = lambda v: y1 - (v - lo) / (hi - lo) * (y1 - y0)
    X = lambda tt: x0 + tt / T * (x1 - x0)
    pts = []
    for tt, _, v in log: pts.append((X(tt), Y(v)))
    d.line(pts, fill=(150, 175, 210, 130), width=3)
    now = [p for (tt, _, v), p in zip(log, pts) if tt <= t]
    if len(now) > 1: d.line(now, fill=(235, 242, 255, 255), width=5)
    if now: d.ellipse((now[-1][0] - 8, now[-1][1] - 8, now[-1][0] + 8, now[-1][1] + 8), fill=(255, 255, 255, 255))
    f = F(32, True)
    d.text((x0, y0 - 50), 'the air it fell through', font=f, fill=(190, 205, 230))
    for tt, lab in ((300, 'moist'), (4300, 'a drier layer'), (9700, 'moist again')):
        d.text((X(tt), y1 + 6), lab, font=F(30, True), fill=(185, 200, 225))
    return img
def one(k):
    t = log[k][0]
    im = render(load(frames[k], N), N, PX, R)
    img = strip(Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)), t)
    ImageDraw.Draw(img).text((44, 30), f'step {int(t):,}', font=F(48), fill=(200, 212, 232))
    img.save(f'{OUT}/r_{k:05d}.jpg', quality=92)
if __name__ == '__main__':
    with Pool(2) as p: p.map(one, range(len(frames)), chunksize=8)
    last = cv2.cvtColor(render(load(frames[-1], N), N, PX, R), cv2.COLOR_BGR2RGB)
    Image.fromarray(last).save(f'{OUT}/last.png')
    seq = []
    seq += [f'{OUT}/r_00000.jpg'] * int(FPS * 2)
    seq += [f'{OUT}/r_{k:05d}.jpg' for k in range(len(frames))]
    # the measured likeness, held 5 s over the finished flake
    card = Image.fromarray(last).convert('RGBA'); d = ImageDraw.Draw(card, 'RGBA')
    d.rectangle((0, PX - 380, PX, PX), fill=(4, 10, 26, 210))
    lines = [('Its six arms share about 78% of their ice.', F(46), 64),
             ('A second flake that fell through the same air', F(36, True), 46),
             ('shares 79% of its ice with this one.', F(36, True), 56),
             ('A flake that missed the drier layer shares 59%.', F(36, True), 66),
             ('Alike because they lived through the same moments.', F(40), 0)]
    y = PX - 350
    for s, f, gap in lines:
        w = d.textlength(s, font=f); d.text(((PX - w) / 2, y), s, font=f, fill=(236, 242, 252)); y += gap
    card.convert('RGB').save(f'{OUT}/card.jpg', quality=92)
    seq += [f'{OUT}/card.jpg'] * int(FPS * 6)
    seq += [f'{OUT}/last.png'] * int(FPS * 4)
    with open('seq.txt', 'w') as fh:
        for s in seq: fh.write(f"file '{s}'\nduration {1/FPS:.6f}\n")
        fh.write(f"file '{seq[-1]}'\n")
    print('frames', len(seq), 'seconds', round(len(seq) / FPS, 1))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'seq.txt', '-i', '/home/claude/music/six_arms.wav', '-vsync', 'cfr', '-r', str(FPS), '-c:a', 'aac', '-b:a', '128k', '-shortest',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'making.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'making.mp4', '-c:a', 'libopus', '-b:a', '96k', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36',
                    '-row-mt', '1', '-deadline', 'realtime', '-cpu-used', '8', 'making.webm'], check=True)
    for f in ('making.mp4', 'making.webm'): print(f, round(os.path.getsize(f) / 1e6, 2), 'MB')
