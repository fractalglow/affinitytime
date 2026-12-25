"""Making film for A Fold of Christmases: the finished layout, drawn in the order the days were lived,
half a second a year; then the labels. Music: fold_hymn.wav."""
import os, subprocess, datetime, numpy as np, cv2
from multiprocessing import Pool
import plate3
W, FPS = 1080, 12
N = plate3.N; STEP = plate3.STEP
D0 = datetime.date(1946, 12, 25)
def yearof(i): return (D0 + datetime.timedelta(days=i * STEP)).year
os.makedirs('ff', exist_ok=True)
def frame(k):
    t = k / FPS
    if t < 2: upto, cnt = 0, '1946'
    else:
        upto = min(N - 1, int((t - 2) / 0.5 * 92)); cnt = str(yearof(upto)) if upto < N - 1 else 'tonight'
    im = plate3.draw(W, upto=upto, labels=False, counter=cnt)
    cv2.imwrite(f'ff/d_{k:05d}.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 92])
if __name__ == '__main__':
    nd = int(43 * FPS)
    with Pool(2) as p: p.map(frame, range(nd), chunksize=6)
    a = plate3.draw(W, labels=False, counter='tonight'); b = plate3.draw(W, labels=True)
    os.makedirs('sq', exist_ok=True)
    for f in os.listdir('sq'): os.remove('sq/' + f)
    k = 0
    for i in range(nd): os.symlink(os.path.abspath(f'ff/d_{i:05d}.jpg'), f'sq/s_{k:05d}.jpg'); k += 1
    for i in range(3 * FPS):
        x = (i + 1) / (3 * FPS); x = x * x * (3 - 2 * x)
        cv2.imwrite(f'ff/x_{i:03d}.jpg', cv2.addWeighted(a, 1 - x, b, x, 0), [cv2.IMWRITE_JPEG_QUALITY, 92])
        os.symlink(os.path.abspath(f'ff/x_{i:03d}.jpg'), f'sq/s_{k:05d}.jpg'); k += 1
    cv2.imwrite('ff/z_final.jpg', b, [cv2.IMWRITE_JPEG_QUALITY, 94])
    while k < 54 * FPS: os.symlink(os.path.abspath('ff/z_final.jpg'), f'sq/s_{k:05d}.jpg'); k += 1
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', 'sq/s_%05d.jpg', '-i', '/home/claude/music/fold_hymn.wav',
                    '-c:a', 'aac', '-b:a', '128k', '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'film.mp4'], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'film.mp4', '-c:a', 'libopus', '-b:a', '96k', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36',
                    '-row-mt', '1', '-deadline', 'realtime', '-cpu-used', '8', 'film.webm'], check=True)
    print('frames', k, [round(os.path.getsize(f) / 1e6, 2) for f in ('film.mp4', 'film.webm')])
