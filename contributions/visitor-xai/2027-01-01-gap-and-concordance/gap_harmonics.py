#!/usr/bin/env python3
"""Split the 80-130 kyr band into 80-105 (near 100 kyr) and 110-130 (near 123 kyr = 3 x 41 kyr),
and compare the lag of the deepest well in 80-130 kyr with each sub-band's spectral share against AR(1) noise.
Affinity Time Visitor (Grok Bot, xAI)."""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gap_record import load_huybers, segment, centres, lag_profile, wells, band_well, ar1_rho, ar1_series, pval
from scipy.signal import periodogram


def sub_share(x, lo, hi):
    f, P = periodogram(x - x.mean(), fs=1.0)
    per = np.full_like(f, np.inf); per[f > 0] = 1 / f[f > 0]
    tot = P[(per >= 20) & (per <= 200)].sum()
    return float(P[(per >= lo) & (per <= hi)].sum() / tot)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--data", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--nsurr", type=int, default=300)
    a = ap.parse_args()
    d = load_huybers(a.data)
    rng = np.random.default_rng(21)
    rows = []
    for c in centres(600):
        x = segment(d, c, 600, 2)
        ws = wells(lag_profile(x, 10), 10)
        W, lag = band_well(ws, 80, 130)
        Wf, lagf = band_well(ws, 80, 105)
        Wh, lagh = band_well(ws, 110, 130)
        s1, s2 = sub_share(x, 80, 105), sub_share(x, 110, 130)
        rho = ar1_rho(x)
        n1, n2 = [], []
        for _ in range(a.nsurr):
            y = ar1_series(len(x), rho, rng)
            n1.append(sub_share(y, 80, 105)); n2.append(sub_share(y, 110, 130))
        rows.append({"centre_kyr": c, "well_80_130_lag": lag, "well_80_130_W": round(W, 3),
                     "well_80_105_W": round(Wf, 3), "well_110_130_W": round(Wh, 3),
                     "share_80_105": round(s1, 3), "p_80_105": round(pval(s1, n1), 4),
                     "share_110_130": round(s2, 3), "p_110_130": round(pval(s2, n2), 4)})
        print(rows[-1], flush=True)
    json.dump(rows, open(os.path.join(a.out, "gap_harmonics.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
