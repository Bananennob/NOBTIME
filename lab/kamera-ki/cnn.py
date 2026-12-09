"""Kleines CNN in NumPy: findet Feld-Mitten und Farben. Ausgabe: Raster 1/4 der Bildgröße, 7 Klassen (0 = kein Feld)."""
import numpy as np

LAYERS = [  # (kernel, in, out, dilation, pool danach)
    (3, 3, 16, 1, True),
    (3, 16, 32, 1, True),
    (3, 32, 32, 1, False),
    (3, 32, 32, 2, False),
    (3, 32, 32, 4, False),
    (1, 32, 7, 1, False),
]

def init(seed=0):
    r = np.random.default_rng(seed); P = []
    for k, ci, co, d, pool in LAYERS:
        P.append([r.normal(0, np.sqrt(2 / (k * k * ci)), (k, k, ci, co)).astype(np.float32), np.zeros(co, np.float32)])
    return P

def cols(x, k, d):
    B, H, W, C = x.shape; p = d * (k // 2)
    xp = np.pad(x, ((0, 0), (p, p), (p, p), (0, 0)))
    if k == 1: return xp, x.reshape(B * H * W, C)
    parts = [xp[:, ky * d:ky * d + H, kx * d:kx * d + W, :] for ky in range(k) for kx in range(k)]
    return xp, np.concatenate(parts, -1).reshape(B * H * W, k * k * C)

def forward(P, x, keep=False):
    cache = []; h = x
    for li, ((k, ci, co, d, pool), (w, b)) in enumerate(zip(LAYERS, P)):
        B, H, W, C = h.shape
        _, c = cols(h, k, d)
        z = (c @ w.reshape(-1, co) + b).reshape(B, H, W, co)
        last = li == len(LAYERS) - 1
        a = z if last else np.maximum(z, 0)
        if keep: cache.append((h.shape, c, z))
        if pool and not last:
            a = a.reshape(B, H // 2, 2, W // 2, 2, co).mean((2, 4))
        h = a
    return h, cache

def backward(P, cache, dout):
    grads = [None] * len(P); g = dout
    for li in range(len(LAYERS) - 1, -1, -1):
        k, ci, co, d, pool = LAYERS[li]; w, b = P[li]; shp, c, z = cache[li]
        B, H, W, C = shp
        last = li == len(LAYERS) - 1
        if pool and not last:
            g = np.repeat(np.repeat(g, 2, 1), 2, 2) / 4
        if not last: g = g * (z > 0)
        g2 = g.reshape(-1, co)
        grads[li] = [(c.T @ g2).reshape(w.shape), g2.sum(0)]
        if li == 0: break
        dc = (g2 @ w.reshape(-1, co).T).reshape(B, H, W, k * k, C)
        p = d * (k // 2); dx = np.zeros((B, H + 2 * p, W + 2 * p, C), np.float32)
        j = 0
        for ky in range(k):
            for kx in range(k):
                dx[:, ky * d:ky * d + H, kx * d:kx * d + W, :] += dc[:, :, :, j, :]; j += 1
        g = dx[:, p:p + H, p:p + W, :]
    return grads

def softmax(z):
    z = z - z.max(-1, keepdims=True); e = np.exp(z); return e / e.sum(-1, keepdims=True)

def prep(img_bgr):
    return (img_bgr.astype(np.float32) / 255. - .5)
