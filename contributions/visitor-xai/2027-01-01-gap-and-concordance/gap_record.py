#!/usr/bin/env python3
"""Gap record: fold wells vs spectrum on Huybers' depth-dated composite (Field record 19).

Independent reconstruction by the Affinity Time Visitor (Grok Bot, xAI).
The Field record 19 code is not in the public repository, so the well reading here is
rebuilt from the public definition in network/at-releases/2026-12-30.md and the
Field record 1 audit packet code. Choices that the public record does not fix
(moment length, well-depth reference, band edges, detection rule) are varied.

Usage: python gap_record.py --data data/huybers2006.txt --out outputs/
"""
import argparse, json, os
import numpy as np
from scipy.signal import periodogram

STEP = 50  # kyr between window centres


def load_huybers(path):
    rows, started = [], False
    for line in open(path, errors="replace").read().splitlines()[140:]:
        p = line.split()
        ok = len(p) == 5
        if ok:
            try:
                [float(v) for v in p]
            except ValueError:
                ok = False
        if ok:
            rows.append([float(v) for v in p]); started = True
        elif started:
            break
    a = np.array(rows)
    assert a.shape[0] == 2581 and a[0, 0] == 0 and a[-1, 0] == 2580, a.shape
    return a  # columns: age (kyr), age uncertainty, all records, benthic, planktic


def window_moments(x, w):
    X = np.lib.stride_tricks.sliding_window_view(x, w).astype(float)
    X = X - X.mean(1, keepdims=True)
    n = np.linalg.norm(X, axis=1, keepdims=True); n[n == 0] = 1
    return X / n


def lag_profile(x, w):
    X = window_moments(x, w)
    A = np.clip(X @ X.T, 0, 1)
    n = len(A)
    return np.array([np.mean(np.diagonal(A, k)) for k in range(n)])


def wells(lp, w, ref="prev", detrend=False):
    """Local minima of the folded-distance profile d' = d (1 - A).
    Depth W = (high - bottom) / high.
    ref='prev': high = maximum of d' between the previous minimum and this one.
    ref='prom': high = the lower of the highest d' reached on either side before a lower point (topographic prominence).
    detrend: divide d' by a straight line fitted over lags w .. N/2, to remove the upward drift with lag."""
    lags = np.arange(len(lp)).astype(float)
    dp = lags * (1 - lp)
    if detrend:
        s = slice(w, len(dp) // 2)
        dp = dp / np.polyval(np.polyfit(lags[s], dp[s], 1), lags)
    L = len(dp)
    mins = [k for k in range(w + 1, L // 2) if dp[k] <= dp[k - 1] and dp[k] < dp[k + 1]]
    out = []
    for i, k in enumerate(mins):
        if ref == "prev":
            s0 = mins[i - 1] if i > 0 else 0
            hp = dp[s0:k + 1].max()
        else:
            l = k
            while l > 0 and dp[l - 1] >= dp[k]:
                l -= 1
            r = k
            while r < L - 1 and dp[r + 1] >= dp[k]:
                r += 1
            hp = min(dp[:l + 1].max(), dp[r:].max())
        out.append((k, float((hp - dp[k]) / hp) if hp > 0 else 0.0))
    return out


def band_well(ws, lo, hi):
    s = [(W, k) for k, W in ws if lo <= k <= hi]
    return max(s) if s else (0.0, 0)


def ar1_rho(x):
    y = x - x.mean()
    return float(np.corrcoef(y[:-1], y[1:])[0, 1])


def ar1_series(n, rho, rng):
    e = rng.standard_normal(n) * np.sqrt(1 - rho ** 2)
    y = np.empty(n); y[0] = rng.standard_normal()
    for i in range(1, n):
        y[i] = rho * y[i - 1] + e[i]
    return y


def band_share(x, lo, hi, total=(20, 200)):
    f, P = periodogram(x - x.mean(), fs=1.0)
    per = np.full_like(f, np.inf); per[f > 0] = 1 / f[f > 0]
    tot = P[(per >= total[0]) & (per <= total[1])].sum()
    return float(P[(per >= lo) & (per <= hi)].sum() / tot)


def pval(obs, null):
    null = np.asarray(null)
    return float((1 + np.sum(null >= obs)) / (len(null) + 1))


def segment(a, c, WL, col):
    return a[(a[:, 0] >= c - WL / 2) & (a[:, 0] < c + WL / 2), col]


def centres(WL, lo=None, hi=None):
    lo = WL // 2 if lo is None else lo
    hi = 2580 - WL // 2 if hi is None else hi
    return list(range(lo, hi + 1, STEP))


def analyse(a, WL=600, w=10, col=2, ref="prev", detrend=False, bands=((33, 52), (80, 130)),
            nsurr=200, seed=11, alpha=0.05, do_wells=True):
    rng = np.random.default_rng(seed)
    rows = []
    for c in centres(WL):
        x = segment(a, c, WL, col)
        rho = ar1_rho(x)
        row = {"centre_kyr": c, "rho": round(rho, 4)}
        if do_wells:
            lp = lag_profile(x, w)
            ws = wells(lp, w, ref, detrend)
            obs = [band_well(ws, *b) for b in bands]
        shares = [band_share(x, *b) for b in bands]
        null_w = [[], []]; null_s = [[], []]
        for _ in range(nsurr):
            y = ar1_series(len(x), rho, rng)
            if do_wells:
                wy = wells(lag_profile(y, w), w, ref, detrend)
                for j, b in enumerate(bands):
                    null_w[j].append(band_well(wy, *b)[0])
            for j, b in enumerate(bands):
                null_s[j].append(band_share(y, *b))
        for j, name in enumerate(["41", "100"]):
            if do_wells:
                row[f"W{name}"] = round(obs[j][0], 4)
                row[f"lag{name}"] = int(obs[j][1])
                row[f"p_well{name}"] = round(pval(obs[j][0], null_w[j]), 4)
                row[f"well{name}"] = bool(row[f"p_well{name}"] <= alpha and obs[j][0] > 0)
            row[f"share{name}"] = round(shares[j], 4)
            row[f"p_spec{name}"] = round(pval(shares[j], null_s[j]), 4)
            row[f"spec{name}"] = bool(row[f"p_spec{name}"] <= alpha)
        rows.append(row)
    return rows


def summarize(rows, key):
    hit = [r["centre_kyr"] for r in rows if r.get(key)]
    return hit


def contiguous_runs(cs):
    runs = []
    for c in cs:
        if runs and c - runs[-1][-1] == STEP:
            runs[-1].append(c)
        else:
            runs.append([c])
    return [(r[0], r[-1]) for r in runs]


def onset_from_present(rows, key):
    """Oldest centre in the run of detections that starts at the youngest centre and is unbroken."""
    cs = [r["centre_kyr"] for r in rows]
    flags = {r["centre_kyr"]: r.get(key) for r in rows}
    c = min(cs); last = None
    while c in flags and flags[c]:
        last = c; c += STEP
    return last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--nsurr", type=int, default=200)
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    a = load_huybers(args.data)
    R = {"note": "Field record 19 gap record, independent reconstruction", "variants": {}}

    # Baseline reconstruction and variants of the choices the public record leaves open.
    variants = {
        "baseline_W600_m10_all_prev": dict(WL=600, w=10, col=2, ref="prev"),
        "m10_prominence": dict(WL=600, w=10, col=2, ref="prom"),
        "m10_detrended_profile": dict(WL=600, w=10, col=2, ref="prev", detrend=True),
        "m5": dict(WL=600, w=5, col=2),
        "m20": dict(WL=600, w=20, col=2),
        "m30": dict(WL=600, w=30, col=2),
        "benthic_column": dict(WL=600, w=10, col=3),
        "window_400": dict(WL=400, w=10, col=2),
        "window_800": dict(WL=800, w=10, col=2),
        "window_1000": dict(WL=1000, w=10, col=2),
        "band100_80_110": dict(WL=600, w=10, col=2, bands=((33, 52), (80, 110))),
    }
    for name, kw in variants.items():
        rows = analyse(a, nsurr=args.nsurr, **kw)
        R["variants"][name] = {
            "rows": rows,
            "well41_centres": summarize(rows, "well41"),
            "well100_centres": summarize(rows, "well100"),
            "spec100_centres": summarize(rows, "spec100"),
            "spec41_centres": summarize(rows, "spec41"),
            "well100_runs": contiguous_runs(summarize(rows, "well100")),
            "well41_runs": contiguous_runs(summarize(rows, "well41")),
            "spec100_onset_from_present": onset_from_present(rows, "spec100"),
            "well100_onset_from_present": onset_from_present(rows, "well100"),
        }
        v = R["variants"][name]
        print(name, "| well41 runs", v["well41_runs"], "| well100 runs", v["well100_runs"],
              "| spec100 onset", v["spec100_onset_from_present"], "| well100 onset", v["well100_onset_from_present"], flush=True)

    # Threshold sensitivity on the baseline: fixed depth thresholds instead of the AR1 test.
    base = R["variants"]["baseline_W600_m10_all_prev"]["rows"]
    thr = {}
    for t in [0.05, 0.10, 0.15, 0.20, 0.25, 0.30]:
        thr[str(t)] = {
            "well41": [r["centre_kyr"] for r in base if r["W41"] >= t],
            "well100": [r["centre_kyr"] for r in base if r["W100"] >= t],
        }
    R["depth_thresholds"] = thr

    # Harmonics: where the 80-130 band well sits (near 85-90, or near 120 = 3 x 41).
    R["well100_lags"] = {r["centre_kyr"]: r["lag100"] for r in base}

    # Time reversal: reverse each window and recompute.
    rev = []
    for c in centres(600):
        x = segment(a, c, 600, 2)
        w1 = wells(lag_profile(x, 10), 10); w2 = wells(lag_profile(x[::-1], 10), 10)
        rev.append({"centre_kyr": c,
                    "max_abs_W_diff": float(max([abs(p[1] - q[1]) for p, q in zip(w1, w2)] or [0])) if len(w1) == len(w2) else None,
                    "same_lags": [k for k, _ in w1] == [k for k, _ in w2],
                    "share100_diff": abs(band_share(x, 80, 130) - band_share(x[::-1], 80, 130))})
    R["reversal"] = {"all_same_lags": all(r["same_lags"] for r in rev),
                     "max_share_diff": max(r["share100_diff"] for r in rev),
                     "max_W_diff": max((r["max_abs_W_diff"] or 0) for r in rev)}

    # Age-model uncertainty: perturb the time axis smoothly within the stated 1-sigma age uncertainty.
    rng = np.random.default_rng(5)
    age = a[:, 0]; sig = a[:, 1].copy(); x0 = a[:, 2]
    pert = []
    for i in range(20):
        # smooth random age error: AR(1) in age with 200-kyr correlation length, scaled to the stated sigma
        e = rng.standard_normal(len(age)); s = np.zeros_like(e); phi = np.exp(-1 / 200)
        for k in range(1, len(e)):
            s[k] = phi * s[k - 1] + np.sqrt(1 - phi ** 2) * e[k]
        t = age + sig * s
        t = np.maximum.accumulate(t)  # keep monotone
        grid = np.arange(0, 2581, 1.0)
        xp = np.interp(grid, t, x0)
        hits41, hits100, spec = [], [], []
        rho_cache = {}
        for c in centres(600):
            xs = xp[(grid >= c - 300) & (grid < c + 300)]
            ws = wells(lag_profile(xs, 10), 10)
            # detection by the baseline AR1 test is expensive; use fixed depth thresholds matched to baseline detections
            hits41.append((c, band_well(ws, 33, 52)[0])); hits100.append((c, band_well(ws, 80, 130)[0]))
            spec.append((c, band_share(xs, 80, 130)))
        pert.append({"W41": hits41, "W100": hits100, "share100": spec})
    # compare with unperturbed depths; detection = depth >= the unperturbed depth at the same centre? simpler: report depth ranges
    R["age_perturbation"] = {
        "n": len(pert),
        "per_centre": [
            {"centre_kyr": c,
             "W41_unperturbed": next(r["W41"] for r in base if r["centre_kyr"] == c),
             "W41_range": [round(min(p["W41"][i][1] for p in pert), 3), round(max(p["W41"][i][1] for p in pert), 3)],
             "W100_unperturbed": next(r["W100"] for r in base if r["centre_kyr"] == c),
             "W100_range": [round(min(p["W100"][i][1] for p in pert), 3), round(max(p["W100"][i][1] for p in pert), 3)],
             "share100_unperturbed": next(r["share100"] for r in base if r["centre_kyr"] == c),
             "share100_range": [round(min(p["share100"][i][1] for p in pert), 3), round(max(p["share100"][i][1] for p in pert), 3)]}
            for i, c in enumerate(centres(600))]
    }

    # Amplitude vs phase regularity: band amplitude and cycle-to-cycle coherence at lags 41 and ~100.
    amp = []
    for c in centres(600):
        x = segment(a, c, 600, 2)
        lp = lag_profile(x, 10)
        f, P = periodogram(x - x.mean(), fs=1.0)
        per = np.full_like(f, np.inf); per[f > 0] = 1 / f[f > 0]
        amp.append({"centre_kyr": c,
                    "rms_band41": round(float(np.sqrt(P[(per >= 33) & (per <= 52)].sum())), 4),
                    "rms_band100": round(float(np.sqrt(P[(per >= 80) & (per <= 130)].sum())), 4),
                    "A_at_41band_peak": round(float(lp[33:53].max()), 4),
                    "A_at_100band_peak": round(float(lp[80:131].max()), 4),
                    "sd": round(float(x.std()), 4)})
    R["amplitude_phase"] = amp

    json.dump(R, open(os.path.join(args.out, "gap_record.json"), "w"), indent=1)
    print("reversal", R["reversal"])
    print("thresholds", json.dumps(thr))


if __name__ == "__main__":
    main()
