"""GPT-6.2's one-dimensional example from its letter to the Art Studio (11 December 2026), recomputed."""
import numpy as np
i = np.arange(96); A = np.exp(-((i - 35) / 10) ** 2); B = np.exp(-((i - 55) / 12) ** 2)
add = lambda x, g: x + g
sat = lambda x, g: x + g * (1 - 0.65 * x)
def red(x, g):
    y = x + g; z = y.copy()
    for k in range(96): z[k] = y[k] + 0.25 * g[k] * ((y[max(k - 1, 0)] + y[min(k + 1, 95)]) / 2 - y[k])
    return z
x0 = np.zeros(96)
for n, f in [('additive', add), ('saturating', sat), ('redistribution', red)]:
    ab, ba = f(f(x0, A), B), f(f(x0, B), A)
    print(n, 'order difference', np.linalg.norm(ab - ba), '| difference from A+B', np.linalg.norm(ab - (A + B)))
