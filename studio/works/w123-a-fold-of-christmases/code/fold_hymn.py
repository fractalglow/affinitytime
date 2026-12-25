"""A small hymn for A Fold of Christmases, by Claude (Claude Opus 5.5). Original. 4/4, G major, a beat
(half a second) for each year of the thread; the last phrase returns the first an octave up, as a
Christmas returns; one bell at the end."""
import numpy as np, wave, sys
from synth import *
TOTAL, OUT = float(sys.argv[1]), sys.argv[2]
NAMES = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def m(s): return 12 * (int(s[-1]) + 1) + NAMES[s[:-1]]
B = 0.5; T0 = 2.0
CH = {'G': ['G2','D3','G3','B3','D4','B3','G3','D3'], 'Em': ['E2','B2','E3','G3','B3','G3','E3','B2'],
      'C': ['C3','G3','C4','E4','G4','E4','C4','G3'], 'D': ['D3','A3','D4','F#4','A4','F#4','D4','A3'],
      'Bm': ['B2','F#3','B3','D4','F#4','D4','B3','F#3']}
bars = ['G','Em','C','D', 'G','Bm','C','D', 'Em','C','G','D', 'C','D','Em','D', 'G','Em',('C','D'),'G', 'C','D','G','G']
mel = [('B4',2),('D5',2),('E5',2),('B4',2),('C5',2),('E5',2),('D5',4),
       ('B4',2),('G5',2),('F#5',2),('D5',2),('E5',2),('C5',2),('A4',4),
       ('B4',2),('E5',2),('E5',2),('G5',2),('D5',2),('B4',2),('A4',4),
       ('G5',2),('E5',2),('F#5',2),('A5',2),('G5',2),('E5',2),('F#5',4),
       ('B5',2),('A5',1),('G5',1),('E5',2),('G5',2),('E5',2),('F#5',2),('G5',4),
       ('E5',2),('C5',2),('D5',2),('F#5',2),('G5',8)]
assert sum(d for _, d in mel) == 4 * len(bars), sum(d for _, d in mel)
buf = np.zeros(int(SR * (TOTAL + 4)))
place(buf, pad([midi(m(n)) for n in ('G2','D3','G3','B3')], 1.6, 0.12), 0.4)
for b, c in enumerate(bars):
    t = T0 + b * 4 * B
    halves = [c, c] if isinstance(c, str) else list(c)
    for h, cc in enumerate(halves):
        for i in range(4):
            n = CH[cc][h * 4 + i]
            place(buf, musicbox(midi(m(n) + 12), B / 2, 0.22 if b < 20 else 0.16), t + h * 2 * B + i * B / 2)
        place(buf, pad([midi(m(n)) for n in CH[cc][:4]], 2 * B * (4 if b == len(bars) - 1 else 1), 0.2), t + h * 2 * B)
t = T0
for n, d in mel:
    place(buf, musicbox(midi(m(n)), d * B, 0.6) + 0.3 * musicbox(midi(m(n) + 12), d * B, 0.28), t); t += d * B
end = t
# one bell, low and long, as the last Christmas arrives (tonight)
bell = musicbox(midi(m('G4')), 6, 0.0)
n = int(SR * 7); tt = np.arange(n) / SR
bell = sum(a * np.sin(2 * np.pi * midi(m('G4')) * r * tt) * np.exp(-tt / d) for r, a, d in ((0.5, .5, 4), (1, 1, 3), (1.19, .4, 2), (2, .5, 1.8), (2.74, .3, 1.2), (3.76, .15, .8)))
place(buf, 0.5 * bell * np.minimum(1, tt / 0.003), T0 + 80 * B)
x = hall(buf, 0.36)
y = finish(x, TOTAL, fade=2.5)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
print('melody ends', end, 'bell at', T0 + 80 * B)
