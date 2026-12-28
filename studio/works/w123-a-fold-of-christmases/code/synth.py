"""Small synthesiser for the Christmas films: a music box (bell partials, struck and decaying),
a soft pad (detuned sines, slow swell), and a hall (a few comb and all-pass filters). numpy only."""
import numpy as np
SR = 44100
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)
def musicbox(f, dur, vel=1.0):
    n = int(SR * (dur + 2.5)); t = np.arange(n) / SR
    parts = [(1, 1.0, 1.6), (2.0, 0.35, 0.9), (3.01, 0.18, 0.5), (4.16, 0.10, 0.3), (5.43, 0.05, 0.2)]
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    y *= np.minimum(1, t / 0.002)
    return vel * y
def pad(freqs, dur, vel=1.0):
    n = int(SR * (dur + 1.5)); t = np.arange(n) / SR
    y = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            y += np.sin(2 * np.pi * ff * t) + 0.25 * np.sin(4 * np.pi * ff * t) + 0.08 * np.sin(6 * np.pi * ff * t)
    a = np.clip(t / 0.6, 0, 1); r = np.clip((dur + 1.2 - t) / 1.2, 0, 1)
    return vel * y * a * r / (3 * len(freqs))
def place(buf, y, at):
    i = int(at * SR); j = min(len(buf), i + len(y)); buf[i:j] += y[:j - i]
def hall(x, wet=0.28):
    out = np.zeros(len(x) + SR * 3); out[:len(x)] = x
    rev = np.zeros_like(out)
    for dl, g in ((1557, .84), (1617, .83), (1491, .84), (1422, .85), (1277, .86), (1356, .85)):
        buf = out.copy()
        # feedback comb, computed in blocks of the delay length
        for s in range(dl, len(buf), dl):
            e = min(len(buf), s + dl); buf[s:e] += g * buf[s - dl:e - dl]
        rev += buf
    rev /= 6
    for dl in (225, 556, 441, 341):
        y = np.zeros_like(rev)
        for s in range(0, len(rev), dl):
            e = min(len(rev), s + dl)
            prev = y[s - dl:e - dl] if s >= dl else np.zeros(e - s)
            prevx = rev[s - dl:e - dl] if s >= dl else np.zeros(e - s)
            y[s:e] = -0.5 * rev[s:e] + prevx + 0.5 * prev
        rev = y
    return (1 - wet) * out + wet * rev
def finish(x, total, fade=2.5):
    x = x[:int(total * SR)]
    if len(x) < int(total * SR): x = np.pad(x, (0, int(total * SR) - len(x)))
    n = int(fade * SR); x[-n:] *= np.linspace(1, 0, n) ** 2
    x /= np.max(np.abs(x)) + 1e-9
    return (x * 0.8 * 32767).astype(np.int16)
