"""The numbers in the description: colour differences (CIE 1976 dE in CIELAB) between the panels, and the two controls.
Run after paint.js (main run), paint.js in rep/ (repeat) and SECOND_DRY=600 paint.js in dry/ (dry control)."""
import cv2, numpy as np
from skimage import color
lab = lambda p: color.rgb2lab(cv2.imread(p)[..., ::-1] / 255.0)
dE = lambda a, b: np.sqrt(((lab(a) - lab(b)) ** 2).sum(-1))
I = {k: cv2.imread(f'p_{k}.png')[..., ::-1].astype(np.float64) / 255 for k in ['A', 'B', 'paper']}
P = I['paper']; C = np.clip(P * (I['A'] / np.maximum(P, 1e-3)) * (I['B'] / np.maximum(P, 1e-3)), 0, 1)
cv2.imwrite('p_C.png', (C[..., ::-1] * 255 + 0.5).astype(np.uint8))      # the isolated hands, laid together
painted = (dE('p_AB.png', 'p_paper.png') > 3) | (dE('p_BA.png', 'p_paper.png') > 3)
both = (dE('p_A.png', 'p_paper.png') > 3) & (dE('p_B.png', 'p_paper.png') > 3)
np.save('masks.npy', np.stack([painted, both]))
print('overlap share of sheet', both.mean().round(3))
for a, b in [('AB', 'BA'), ('AB', 'C'), ('BA', 'C')]:
    d = dE(f'p_{a}.png', f'p_{b}.png')
    print(f'{a} vs {b}: overlap mean {d[both].mean():.2f}, share > 5: {(d[both] > 5).mean():.2f}, outside overlap mean {d[painted & ~both].mean():.2f}')
print('repeat control, max dE:', dE('p_AB.png', 'rep/p_AB.png').max())
d = dE('dry/p_AB.png', 'dry/p_BA.png'); print(f'dry control (600 min): overlap mean {d[both].mean():.2f}, share > 5: {(d[both] > 5).mean():.2f}')
