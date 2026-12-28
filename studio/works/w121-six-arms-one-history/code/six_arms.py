"""A small waltz for Six Arms, One History, by Claude (Claude Opus 5.5). Original; follows the run's history.
Each bar is six eighths, one for each arm. Moist air: flowing arpeggios under a tune (D major).
The drier layer: the arpeggios stop, plain open fifths and a still line (B minor), no pad.
Moist again: the tune returns, feathered, arpeggios twice as fast. Then the six-note figure once, slowly.
Section starts are the film's: 2.0 s, 14.0 s (step 3,600), 30.67 s (step 8,600); card at 48.25 s."""
import numpy as np, wave, sys
from synth import *
TOTAL, OUT = float(sys.argv[1]), sys.argv[2]
NAMES = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def m(s):  # 'F#5' -> midi
    return 12 * (int(s[-1]) + 1) + NAMES[s[:-1]]
buf = np.zeros(int(SR * (TOTAL + 4)))
BEAT = 0.5; BAR = 3 * BEAT
CH = {'D': ['D3','A3','D4','F#4','A4','F#4'], 'Bm': ['B2','F#3','B3','D4','F#4','D4'], 'G': ['G2','D3','G3','B3','D4','B3'],
      'A': ['A2','E3','A3','C#4','E4','C#4'], 'Em': ['E3','B3','E4','G4','B4','G4'], 'F#m': ['F#2','C#3','F#3','A3','C#4','A3']}
PADC = {k: [m(n) for n in v[:4]] for k, v in CH.items()}
def section_A(t0, feathered=False):
    chords = ['D','Bm','G','A','D','Bm','Em','A']
    tune = [('A5',2),('F#5',1),('B5',2),('A5',1),('G5',2),('B5',1),('A5',3),('F#5',2),('A5',1),('D6',2),('B5',1),('G5',2),('E5',1),('A5',3)]
    for b, c in enumerate(chords):
        notes = CH[c]
        if feathered:   # twice as fast, the figure up and back
            fig = notes + notes[::-1]
            for i, n in enumerate(fig): place(buf, musicbox(midi(m(n) + 12), BEAT / 4, 0.15), t0 + b * BAR + i * BEAT / 4)
        else:
            for i, n in enumerate(notes): place(buf, musicbox(midi(m(n)), BEAT / 2, 0.34), t0 + b * BAR + i * BEAT / 2)
        place(buf, pad([midi(x) for x in PADC[c]], BAR, 0.18), t0 + b * BAR)
    t = t0
    for n, d in tune:
        if feathered:
            place(buf, musicbox(midi(m(n) + 2), 0.06, 0.25), t - 0.07)      # a grace note from above
        place(buf, musicbox(midi(m(n)), d * BEAT, 0.6) + 0.3 * musicbox(midi(m(n) + 12), d * BEAT, 0.3), t); t += d * BEAT
    return t0 + len(chords) * BAR
def section_B(t0):
    bars = [('B','F#','B5'), ('G','D','A5'), ('D','A','F#5'), ('A','E','E5'), ('B','F#','D5'), ('E','B','E5'),
            ('F#','C#','F#5'), ('G','D','G5'), ('E','B','B5'), ('A','E','A5'), ('A','E','C#6')]
    for b, (r, f, mel) in enumerate(bars):
        t = t0 + b * BAR
        place(buf, musicbox(midi(m(r + '3') + 12), BAR, 0.3), t)
        place(buf, musicbox(midi(m(f + '4')), BAR, 0.24), t + 0.03)
        place(buf, musicbox(midi(m(mel)), BAR, 0.5), t + BEAT)
    return t0 + len(bars) * BAR
e = section_A(2.0)
section_B(14.0)
e2 = section_A(30.67, feathered=True)
# cadence: G, A, D, D
for b, c in enumerate(['G', 'A', 'D', 'D']):
    t = e2 + b * BAR
    for i, n in enumerate(CH[c]): place(buf, musicbox(midi(m(n) + 12), BEAT / 2, 0.2), t + i * BEAT / 2)
    place(buf, pad([midi(x) for x in PADC[c]], BAR * (2 if b == 3 else 1), 0.18), t)
for n, t in (('B5', e2), ('C#6', e2 + BAR), ('D6', e2 + 2 * BAR)):
    place(buf, musicbox(midi(m(n)), BAR, 0.6), t)
coda = e2 + 4 * BAR
# the six-note figure once, slowly, then a rolled chord
for i, n in enumerate(['D5', 'F#5', 'A5', 'B5', 'A5', 'F#5']): place(buf, musicbox(midi(m(n)), 0.7, 0.5), coda + i * 0.62)
t = coda + 6 * 0.62 + 0.3
for i, n in enumerate(['D4', 'A4', 'D5', 'F#5', 'A5', 'D6']): place(buf, musicbox(midi(m(n)), 3, 0.38), t + i * 0.07)
place(buf, pad([midi(x) for x in PADC['D']], 4.0, 0.2), t)
x = hall(buf, 0.34)
y = finish(x, TOTAL, fade=2.0)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
print('A ends', round(e, 2), 'A2 ends', round(e2, 2), 'coda', round(coda, 2), 'last chord', round(t, 2))
