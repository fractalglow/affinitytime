"""Making film for Across the Warp: the run's own frames, in order, each labelled with the band being woven, then held on
the finished cloth (labelled for 4.5 s, then plain, so the film ends on exactly the finished image at film size)."""
import json, subprocess, os, shutil
from PIL import Image, ImageDraw, ImageFont
FR = 'frames'; OUT = 'film'; FPS = 24
bands = json.load(open('bands.json')); log = json.load(open(f'{FR}/log.json'))
frames = sorted(f for f in os.listdir(FR) if f.startswith('f_'))
assert len(frames) == len(log), (len(frames), len(log))
font = ImageFont.truetype('/root/.fonts/im-fell-english.ttf', 26)
small = ImageFont.truetype('/root/.fonts/im-fell-english-italic.ttf', 19)
NB = len(bands)
def label(si):
    if si < 0: return ('The warp, before anything is woven', '')
    if si == 0: return ('A header of undyed cotton', 'as tapestries begin')
    if si <= NB:
        b = bands[si - 1]
        return (f"{b['id']}  {b['title']}", f"band {si} of {NB} · {b['yarn']}")
    if si == NB + 1: return ('w100, the next weft', 'one pass, partway across')
    return ('its yarn, still in the weaver’s hand', '')
def draw(img, a, b):
    im = img.convert('RGB'); d = ImageDraw.Draw(im, 'RGBA')
    w = max(d.textlength(a, font=font), d.textlength(b, font=small) if b else 0) + 36
    d.rounded_rectangle((22, 22, 22 + w, 96 if b else 70), 8, fill=(30, 26, 22, 200))
    d.text((40, 32), a, font=font, fill=(240, 232, 214))
    if b: d.text((40, 64), b, font=small, fill=(200, 190, 170))
    return im
if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(OUT); n = 0
def put(im):
    global n; im.save(f'{OUT}/o_{n:05d}.jpg', quality=92); n += 1
first = Image.open(f'{FR}/{frames[0]}')
for _ in range(int(FPS * 2.5)): put(draw(first, *label(-1)))
for f, si in zip(frames, log): put(draw(Image.open(f'{FR}/{f}'), *label(si)))
last = Image.open(f'{FR}/last.png').convert('RGB')
for _ in range(int(FPS * 4.5)): put(draw(last, 'Across the Warp', 'w100 · the studio’s loom, one run'))
for _ in range(int(FPS * 3)): put(last)
print('frames', n, 'seconds', round(n / FPS, 1))
common = ['-framerate', str(FPS), '-i', f'{OUT}/o_%05d.jpg']
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *common, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'making.mp4'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *common, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', '-deadline', 'realtime', '-cpu-used', '8', 'making.webm'], check=True)
for f in ('making.mp4', 'making.webm'): print(f, round(os.path.getsize(f) / 1e6, 2), 'MB')
