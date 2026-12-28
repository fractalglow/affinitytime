"""Film for The Three Kings Set Out: the same plate, with time run forward from 300 BC to tonight.
Each star appears in the year its light set out; the Moon's light, about a second old, comes last."""
import os, subprocess, numpy as np, cv2
from multiprocessing import Pool
import plate
W, H, FPS = 1280, 800, 12
def year_at(t):                     # seconds of film -> year, slower where most of tonight's light set out
    if t < 18: return -300 + (1500 + 300) * t / 18
    if t < 36: return 1500 + (2020 - 1500) * (t - 18) / 18
    return 2020 + (2026.98 - 2020) * min(1, (t - 36) / 4)
N = int(40 * FPS)
os.makedirs('ff', exist_ok=True)
def one(k):
    t = k / FPS; yr = year_at(t)
    out, _ = plate.draw(W, H, cut=yr, moon_on=False, counter=plate.yearstr(yr) if False else (f'{-int(np.floor(yr)) + 1} BC' if yr < 1 else f'AD {int(yr)}' if yr < 1000 else f'{int(yr)}'))
    cv2.imwrite(f'ff/a_{k:05d}.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 92])
if __name__ == '__main__':
    with Pool(2) as p: p.map(one, range(N), chunksize=6)
    o, _ = plate.draw(W, H, cut=2026.98, moon_on=True, counter='tonight'); cv2.imwrite('ff/b_moon.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 92])
    o, _ = plate.draw(W, H); cv2.imwrite('ff/c_final.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 95])
    seq = ['ff/a_00000.jpg'] * int(FPS * 1.5) + [f'ff/a_{k:05d}.jpg' for k in range(N)] + ['ff/b_moon.jpg'] * int(FPS * 4) + ['ff/c_final.jpg'] * int(FPS * 6)
    os.makedirs('sq', exist_ok=True)
    for f in os.listdir('sq'): os.remove('sq/' + f)
    for i, s in enumerate(seq): os.symlink(os.path.abspath(s), f'sq/s_{i:05d}.jpg')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', 'sq/s_%05d.jpg', '-i', '/home/claude/music/silent_night.wav', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'film.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'film.mp4', '-c:a', 'libopus', '-b:a', '96k', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-row-mt', '1', '-deadline', 'realtime', '-cpu-used', '8', 'film.webm'], check=True)
    print('seconds', round(len(seq) / FPS, 1), [round(os.path.getsize(f) / 1e6, 2) for f in ('film.mp4', 'film.webm')])
