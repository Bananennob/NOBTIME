"""Synthetischer Würfel: zufälliger Zustand, zufälliger Winkel (nie von unten), Licht, Hände, Unschärfe.
Liefert Bild (RGB uint8, 432x768) und Labels je sichtbarer Seite: 4 Ecken im Bild, 9 Farbklassen, Sichtbarkeit je Sticker."""
import sys, numpy as np, cv2, random, glob, os
sys.path.insert(0, '/home/claude/rec')
import cube as C

W, H = 432, 768
CLS = {(0, 1, 0): 0, (0, -1, 0): 1, (1, 0, 0): 2, (-1, 0, 0): 3, (0, 0, 1): 4, (0, 0, -1): 5}  # w y r o g b
BASE = np.array([[238, 238, 232], [232, 238, 40], [212, 38, 48], [246, 118, 28], [58, 214, 72], [28, 98, 222]], np.float32)
MOVES = [f + s for f in 'URFDLB' for s in ('', "'", '2')]
ROTS = ['', 'x', 'x2', "x'", 'z', "z'"]
BGS = []
for d in ('/home/claude/rec/na', '/home/claude/rec/w', '/home/claude/rec/nn', '/home/claude/rec/n6', '/home/claude/rec/n7'):
    BGS += sorted(glob.glob(d + '/*.jpg'))[::7]


def rand_state():
    seq = ' '.join(random.choice(MOVES) for _ in range(random.randint(0, 30)))
    rot = random.choice(ROTS) + ' ' + random.choice(['', 'y', 'y2', "y'"])
    return C.apply(C.solved(), (seq + ' ' + rot).strip()) if (seq + rot).strip() else C.solved()


def look(cam, tgt, roll):
    f = tgt - cam; f /= np.linalg.norm(f)
    up = np.array([0, 1.0, 0])
    r = np.cross(f, up); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    c, s = np.cos(roll), np.sin(roll)
    r, u = c * r + s * u, -s * r + c * u
    return np.stack([r, -u, f])  # Zeilen: Bild-x, Bild-y (nach unten), Blickrichtung


def bg():
    if BGS and random.random() < 0.85:
        im = cv2.imread(random.choice(BGS))
        im = cv2.cvtColor(im, cv2.COLOR_BGR2RGB)
        h, w = im.shape[:2]; k = random.uniform(1.0, 1.8)
        cw, ch = int(w / k), int(h / k)
        x0, y0 = random.randint(0, w - cw), random.randint(0, h - ch)
        im = cv2.resize(im[y0:y0 + ch, x0:x0 + cw], (W, H), interpolation=cv2.INTER_AREA)
        if random.random() < 0.5: im = im[:, ::-1]
        return im.copy()
    im = np.zeros((H, W, 3), np.uint8); im[:] = np.random.randint(10, 120, 3)
    return cv2.GaussianBlur((im + np.random.randint(0, 25, (H, W, 3))).astype(np.uint8), (0, 0), 6)


def render(seed=None, S=2):
    if seed is not None: random.seed(seed); np.random.seed(seed % (2 ** 31))
    st = rand_state()
    # Kamera: Höhe 12..90 Grad über dem Würfel, beliebiger Drehwinkel, leichte Neigung
    el = np.radians(random.uniform(12, 88)); az = random.uniform(0, 2 * np.pi)
    dist = random.uniform(7, 22)
    cam = dist * np.array([np.cos(el) * np.sin(az), np.sin(el), np.cos(el) * np.cos(az)])
    tgt = np.random.uniform(-0.4, 0.4, 3)
    Rm = look(cam, tgt, np.radians(random.gauss(0, 25)))
    sp = random.uniform(11, 48)  # Stickergröße in Pixel
    f = sp * dist
    cx, cy = random.uniform(0.25, 0.75) * W, random.uniform(0.22, 0.75) * H

    def proj(P):
        q = (np.asarray(P, float) - cam) @ Rm.T
        return np.stack([cx + f * q[..., 0] / q[..., 2], cy + f * q[..., 1] / q[..., 2]], -1)

    img = bg().astype(np.float32)
    big = cv2.resize(img, (W * S, H * S), interpolation=cv2.INTER_LINEAR)
    L = np.random.randn(3); L[1] = abs(L[1]) + 0.6; L /= np.linalg.norm(L)
    amb = random.uniform(0.45, 0.75); tint = np.random.uniform(0.88, 1.1, 3)
    gap = random.uniform(0.03, 0.12); body = np.random.randint(5, 45)
    pal = BASE * np.random.uniform(0.85, 1.12, (6, 3)) + np.random.uniform(-10, 10, (6, 3))
    faces = []
    for ax in range(3):
        for sg in (1, -1):
            n = np.zeros(3); n[ax] = sg
            ctr = 1.5 * n
            if np.dot(n, cam - ctr) <= 0: continue
            t1 = np.zeros(3); t1[(ax + 1) % 3] = 1; t2 = np.cross(n, t1)
            shade = amb + (1 - amb) * max(0, float(np.dot(n, L)))
            corners = [ctr + a * 1.5 * t1 + b * 1.5 * t2 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            pc = proj(corners)
            cv2.fillConvexPoly(big, np.round(pc * S * 16).astype(np.int32), (body * shade,) * 3, cv2.LINE_AA, 4)
            # Sticker im Raster: Zeile i entlang t2, Spalte j entlang t1
            cls = np.zeros(9, int); cen = np.zeros((9, 2))
            spec_c = np.random.uniform(-1, 1, 2); spec = random.uniform(0, 0.35)
            for i in range(3):
                for j in range(3):
                    a, b = j - 1, i - 1
                    p = ctr + a * t1 + b * t2
                    key = (tuple(int(round(v)) for v in (p - 0.5 * n)), tuple(int(v) for v in n))
                    col = CLS[tuple(int(v) for v in st[C.IDX[key]])]
                    cls[i * 3 + j] = col
                    h = 0.5 - gap
                    sq = [p + u * h * t1 + v * h * t2 for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                    ps = proj(sq)
                    gl = spec * max(0, 1 - np.hypot(a / 1.5 - spec_c[0], b / 1.5 - spec_c[1]))
                    c = np.clip(pal[col] * shade * tint + 255 * gl, 0, 255)
                    cv2.fillConvexPoly(big, np.round(ps * S * 16).astype(np.int32), tuple(float(x) for x in c), cv2.LINE_AA, 4)
                    cen[i * 3 + j] = proj(p)
            faces.append(dict(n=n.astype(int).tolist(), corners=pc, cls=cls, cen=cen, vis=np.ones(9, bool),
                              facing=float(np.dot(n, (cam - ctr) / np.linalg.norm(cam - ctr)))))
    img = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
    # Hände/Finger: hautfarbene Kapseln über dem Würfel
    mask = np.zeros((H, W), np.uint8)
    for _ in range(random.choice([0, 0, 1, 2, 3, 4])):
        skin = np.array([random.uniform(170, 235), random.uniform(120, 185), random.uniform(100, 160)]) * random.uniform(0.7, 1.05)
        p0 = np.array([cx, cy]) + np.random.randn(2) * sp * 3
        d = np.random.randn(2); d /= np.linalg.norm(d)
        p1 = p0 + d * sp * random.uniform(2, 8); r = int(sp * random.uniform(0.35, 0.9))
        m = np.zeros((H, W), np.uint8)
        cv2.line(m, tuple(int(x) for x in p0), tuple(int(x) for x in p1), 255, max(2, 2 * r), cv2.LINE_AA)
        a = (m.astype(np.float32) / 255)[..., None]
        img = img * (1 - a) + a * (skin + np.random.randn(H, W, 1) * 6)
        mask = np.maximum(mask, m)
    for fc in faces:
        for k, (x, y) in enumerate(fc['cen']):
            xi, yi = int(round(x)), int(round(y))
            if not (0 <= xi < W and 0 <= yi < H) or mask[yi, xi] > 100: fc['vis'][k] = False
    # Kamera-Effekte
    if random.random() < 0.4:
        k = random.choice([3, 5, 7, 9]); ang = random.uniform(0, np.pi)
        K = np.zeros((k, k), np.float32); cv2.line(K, (int(k / 2 - np.cos(ang) * k / 2), int(k / 2 - np.sin(ang) * k / 2)),
                                                   (int(k / 2 + np.cos(ang) * k / 2), int(k / 2 + np.sin(ang) * k / 2)), 1, 1)
        img = cv2.filter2D(img, -1, K / max(K.sum(), 1))
    if random.random() < 0.3: img = cv2.GaussianBlur(img, (0, 0), random.uniform(0.5, 1.4))
    img = img * random.uniform(0.75, 1.2) + np.random.randn(H, W, 3) * random.uniform(1, 6)
    img = np.clip(img, 0, 255).astype(np.uint8)
    q = random.randint(55, 92)
    img = cv2.imdecode(cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, q])[1], 1)
    return img, dict(faces=faces, sp=sp, state=st)


if __name__ == '__main__':
    tiles = []
    for s in range(12):
        im, lab = render(s)
        im = im.copy()
        for fc in lab['faces']:
            cv2.polylines(im, [np.round(fc['corners']).astype(np.int32)], True, (255, 0, 255), 1)
        tiles.append(cv2.resize(im, (216, 384)))
    sheet = np.vstack([np.hstack(tiles[i:i + 6]) for i in (0, 6)])
    cv2.imwrite('/home/claude/ml2/syn.jpg', cv2.cvtColor(sheet, cv2.COLOR_RGB2BGR))
