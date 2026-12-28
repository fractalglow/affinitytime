"""Silent Night (Franz Xaver Gruber, 1818; public domain), arranged for music box and pad, 6/8, in C."""
import numpy as np, wave, sys
from synth import *
TOTAL = float(sys.argv[1]); START = float(sys.argv[2]); E8 = float(sys.argv[3]); OUT = sys.argv[4]
G4,A4,B4,C5,D5,E5,F5 = 67,69,71,72,74,76,77; C4,D4,E4,F4 = 60,62,64,65
# melody: (note, eighths)
mel = [(G4,3),(A4,1),(G4,2),(E4,6), (G4,3),(A4,1),(G4,2),(E4,6),
       (D5,4),(D5,2),(B4,6), (C5,4),(C5,2),(G4,6),
       (A4,4),(A4,2),(C5,3),(B4,1),(A4,2),(G4,3),(A4,1),(G4,2),(E4,6),
       (A4,4),(A4,2),(C5,3),(B4,1),(A4,2),(G4,3),(A4,1),(G4,2),(E4,6),
       (D5,4),(D5,2),(F5,3),(D5,1),(B4,2),(C5,6),(E5,6),
       (C5,3),(G4,1),(E4,2),(G4,3),(F4,1),(D4,2),(C4,12)]
assert sum(d for _, d in mel) == 144
# harmony per bar (6 eighths): I I I I V V I I IV IV I I IV IV I I V V I I I V I I
I, IV, V = [48,55,60,64], [53,57,60,65], [43,55,59,62,65]
bars = [I,I,I,I,V,V,I,I,IV,IV,I,I,IV,IV,I,I,V,V,I,I,I,V,I,I]
buf = np.zeros(int(SR * (TOTAL + 4)))
t = START
for n, d in mel:
    place(buf, musicbox(midi(n + 12), d * E8, 0.55) + 0.35 * musicbox(midi(n), d * E8, 0.4), t); t += d * E8
end = t
for b, ch in enumerate(bars):
    place(buf, pad([midi(m) for m in ch], 6 * E8 * (2 if b == len(bars) - 1 else 1), 0.32), START + b * 6 * E8)
x = hall(buf, 0.32)
y = finish(x, TOTAL)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
print('melody ends', round(end, 2), 's')
