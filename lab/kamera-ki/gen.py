"""Trainingsdaten: gerenderte Würfel (Sticker + stickerless) auf echten und künstlichen Hintergründen,
mit Händen, Unschärfe und Farbstich. Label = Mitte jedes sichtbaren Feldes + Farbe."""
import numpy as np, cv2, random, math

OW, OH = 128, 96          # Ausgabegröße fürs Netz
S = 2                     # intern doppelt so groß rendern (Kantenglättung)

# Hintergründe: echte Fotos (Würfel-Bereich ausgespart) + künstliche
def load_bgs():
    bgs = []
    r1 = cv2.imread('real1.png')
    if r1 is not None:
        r1 = r1[600:2250]            # Statusleiste/Buttons weg
        m = np.ones(r1.shape[:2], bool); m[1100-600:1400-600, 600:900] = False  # Würfel
        bgs.append((r1, m))
    r2 = cv2.imread('real2.png')
    if r2 is not None:
        m = np.ones(r2.shape[:2], bool); m[720:1360, 500:1130] = False
        m[900:1700, 0:700] = False  # Hand am Würfel lassen wir nicht als Hintergrund
        bgs.append((r2, m))
    import glob
    for f in sorted(glob.glob('bg/*.png')):
        if f.endswith('_m.png'): continue
        im = cv2.imread(f); mm = cv2.imread(f[:-4] + '_m.png', 0)
        if im is not None and mm is not None:
            bgs.append((im, mm > 0))
    return bgs

BGS = load_bgs()

def rand_bg(w, h):
    t = random.random()
    if BGS and t < .7:
        im, m = random.choice(BGS)
        for _ in range(30):
            sc = random.uniform(.25, 1.2)
            cw, ch = int(w / sc * 2), int(h / sc * 2)
            if cw >= im.shape[1] or ch >= im.shape[0]:
                continue
            x = random.randint(0, im.shape[1] - cw); y = random.randint(0, im.shape[0] - ch)
            if m[y:y + ch, x:x + cw].mean() > .995:
                return cv2.resize(im[y:y + ch, x:x + cw], (w, h), interpolation=cv2.INTER_AREA)
    img = np.zeros((h, w, 3), np.uint8)
    base = np.array([random.randint(0, 255) for _ in range(3)], np.float32)
    kind = random.random()
    if kind < .25:   # Holz (orange/braun Streifen)
        c = np.array([random.randint(60, 140), random.randint(110, 190), random.randint(170, 240)], np.float32)
        for y in range(h):
            img[y] = np.clip(c * (0.8 + .2 * math.sin(y / random.uniform(4, 14))) + random.gauss(0, 6), 0, 255)
        if random.random() < .5: img = img.transpose(1, 0, 2)[:h, :w] if w == h else img
    elif kind < .45:  # Tastatur: Raster aus hellen Tasten
        img[:] = random.randint(10, 60)
        kw = random.randint(10, 26); gap = random.randint(2, 5); col = random.randint(170, 245)
        tint = np.array([random.uniform(.9, 1), random.uniform(.92, 1), random.uniform(.9, 1.05)])
        for y in range(0, h, kw + gap):
            off = random.randint(0, kw)
            for x in range(-off, w, kw + gap):
                cv2.rectangle(img, (x, y), (x + kw, y + kw), tuple(int(col * t) for t in tint[::-1]), -1)
    elif kind < .65:  # Fläche mit Farbverlauf (Wand, Schrank, Decke)
        c2 = np.array([random.randint(0, 255) for _ in range(3)], np.float32)
        g = np.linspace(0, 1, h)[:, None, None]
        img = np.clip(base * (1 - g) + c2 * g, 0, 255).astype(np.uint8).repeat(w, 1)
    else:            # Unordnung: Rechtecke/Linien/Kreise
        img[:] = base.astype(np.uint8)
        for _ in range(random.randint(3, 20)):
            col = tuple(random.randint(0, 255) for _ in range(3))
            if random.random() < .5:
                x, y = random.randint(-20, w), random.randint(-20, h)
                cv2.rectangle(img, (x, y), (x + random.randint(5, w // 2), y + random.randint(5, h // 2)), col, -1)
            else:
                cv2.circle(img, (random.randint(0, w), random.randint(0, h)), random.randint(3, w // 3), col, random.choice([-1, 1, 2]))
    noise = np.random.normal(0, random.uniform(0, 6), img.shape)
    return np.clip(img + noise, 0, 255).astype(np.uint8)

# Würfelfarben (BGR), mit Spielraum
PAL = {0: (235, 235, 235), 1: (40, 30, 200), 2: (70, 170, 30), 3: (40, 215, 245), 4: (20, 120, 255), 5: (200, 80, 20)}
NRM = [(0, 1, 0), (1, 0, 0), (0, 0, 1), (0, -1, 0), (-1, 0, 0), (0, 0, -1)]

def rotm(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Rx @ Ry

def tang(n):
    a = [abs(v) for v in n].index(1); t1 = [0, 0, 0]; t2 = [0, 0, 0]; t1[(a + 1) % 3] = 1; t2[(a + 2) % 3] = 1
    return np.array(t1, float), np.array(t2, float)

def skin():
    b = random.choice([(150, 175, 225), (120, 150, 210), (90, 120, 190), (60, 85, 150), (110, 130, 200), (40, 60, 120)])
    return tuple(int(np.clip(v + random.gauss(0, 15), 0, 255)) for v in b)

def sample(with_cube=True):
    W, H = OW * S, OH * S
    img = rand_bg(W, H).astype(np.float32)
    labels = []   # (x, y, color, face)
    if with_cube:
        size = random.uniform(.3, .95) * H
        cx, cy = random.uniform(.25, .75) * W, random.uniform(.3, .7) * H
        R = rotm(random.uniform(-1.1, 1.1), random.uniform(-3.2, 3.2), random.uniform(-.5, .5))
        if random.random() < .5:   # typische Haltungen öfter
            R = rotm(random.uniform(.2, .8), random.uniform(-1, 1) + random.choice([0, math.pi / 2, math.pi, -math.pi / 2]), random.uniform(-.25, .25))
        dist = random.uniform(5, 14)
        f = size / 3 * dist / 1.0
        def P(v):
            c = R @ v; z = dist - c[2]
            return np.array([cx + f * c[0] / z, cy - f * c[1] / z]), c[2]
        cols = np.random.randint(0, 6, (6, 3, 3))
        for fi in range(6): cols[fi, 1, 1] = fi
        if random.random() < .15:
            for fi in range(6): cols[fi] = fi     # gelöster Würfel
        stickerless = random.random() < .6
        body = np.array([random.randint(5, 40)] * 3, np.float32) if not stickerless else np.array([random.randint(30, 90)] * 3, np.float32)
        wb = np.array([random.uniform(.75, 1.25), random.uniform(.85, 1.15), random.uniform(.75, 1.3)])
        bright = random.uniform(.6, 1.3) if random.random()<.75 else random.uniform(.35, .7)
        light = np.array([random.uniform(-1, 1), random.uniform(.2, 1), random.uniform(.2, 1)]); light /= np.linalg.norm(light)
        def hsvcol(h0, s0, v0, dh, ds, dv):
            h = (h0 + random.uniform(-dh, dh)) % 180; sa = np.clip(s0 + random.uniform(-ds, ds), 0, 255); va = np.clip(v0 + random.uniform(-dv, dv), 0, 255)
            return cv2.cvtColor(np.uint8([[[h, sa, va]]]), cv2.COLOR_HSV2BGR)[0, 0].astype(np.float32)
        pal = {0: hsvcol(25, 25, 235, 15, 25, 20), 1: hsvcol(178, 220, 200, 5, 35, 50), 2: hsvcol(62, 210, 200, 14, 45, 50),
               3: hsvcol(28, 210, 240, 5, 45, 25), 4: hsvcol(10, 230, 245, 4, 25, 25), 5: hsvcol(108, 210, 210, 8, 45, 45)}
        faces = []
        for fi, n in enumerate(NRM):
            n = np.array(n, float); rn = R @ n
            if rn[2] < .08: continue
            faces.append((fi, n, rn))
        for fi, n, rn in faces:
            t1, t2 = tang(tuple(int(v) for v in n))
            shade = .72 + .33 * max(0, float(rn @ light))
            corners = [P(n * 1.5 + t1 * a + t2 * b)[0] for a, b in [(-1.5, -1.5), (1.5, -1.5), (1.5, 1.5), (-1.5, 1.5)]]
            cv2.fillConvexPoly(img, np.array(corners, np.int32), tuple(float(v) for v in body))
            for a in range(3):
                for b in range(3):
                    c = cols[fi, a, b]
                    col = np.clip(pal[c] * wb * bright * shade, 0, 255)
                    sh = random.uniform(.93, .99) if stickerless else random.uniform(.68, .86)
                    ca, cb = a - 1, b - 1
                    quad = [P(n * 1.5 + t1 * (ca + u * sh / 2) + t2 * (cb + v * sh / 2))[0] for u, v in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
                    rr = random.uniform(.15, .45) if stickerless else random.uniform(0, .25)
                    pts = []
                    for (u0, v0), (u1, v1) in [((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))]:
                        for t in (rr / 2, 1 - rr / 2):
                            u = u0 + (u1 - u0) * t; v = v0 + (v1 - v0) * t
                            pts.append(P(n * 1.5 + t1 * (ca + u * sh / 2) + t2 * (cb + v * sh / 2))[0])
                    cv2.fillPoly(img, [np.array(pts, np.int32)], tuple(float(v) for v in col), lineType=cv2.LINE_AA)
                    if random.random() < .5:
                        hc = P(n * 1.5 + t1 * (ca - .15) + t2 * (cb - .15))[0]
                        ov = img.copy(); cv2.circle(ov, (int(hc[0]), int(hc[1])), max(1, int(f / dist * .12)), tuple(min(255, float(v) * 1.35 + 30) for v in col), -1)
                        img = cv2.addWeighted(ov, .35, img, .65, 0)
                    if stickerless:   # Rillen dunkler
                        cv2.polylines(img, [np.array(quad, np.int32)], True, tuple(float(v) * .6 for v in col), 1, cv2.LINE_AA)
                    if a == 1 and b == 1 and random.random() < .35:   # Logo auf der Mitte
                        ctr = P(n * 1.5 + t1 * ca + t2 * cb)[0]
                        cv2.circle(img, tuple(int(v) for v in ctr), int(f / dist * .18), (230, 230, 230) if c != 0 else (180, 90, 40), -1)
                    ctr, _ = P(n * 1.5 + t1 * ca + t2 * cb)
                    vis = float(rn[2])
                    if vis > .22: labels.append([ctr[0], ctr[1], int(c), fi, vis])
        # Hände
        hand = np.zeros((H, W), np.uint8)
        for _ in range(random.choice([0, 1, 2, 2, 3])):
            col = skin()
            ang = random.uniform(0, 2 * math.pi); r = size * random.uniform(.5, .8)
            hx, hy = cx + math.cos(ang) * r, cy + math.sin(ang) * r
            pts = []
            for k in range(random.randint(5, 9)):
                a2 = ang + math.pi + random.uniform(-.9, .9); l = size * random.uniform(.2, .75)
                pts.append((hx + math.cos(a2) * l, hy + math.sin(a2) * l))
            pts.append((hx + math.cos(ang) * size, hy + math.sin(ang) * size))
            hull = cv2.convexHull(np.array(pts, np.float32)).astype(np.int32)
            cv2.fillConvexPoly(hand, hull, 1)
            cv2.fillConvexPoly(img, hull, col)
            for _ in range(random.randint(0, 3)):   # Finger
                fx, fy = cx + random.uniform(-.5, .5) * size, cy + random.uniform(-.5, .5) * size
                fw = int(size * random.uniform(.08, .14))
                ex, ey = fx + math.cos(ang) * size * .8, fy + math.sin(ang) * size * .8
                cv2.line(img, (int(fx), int(fy)), (int(ex), int(ey)), col, fw * 2)
                cv2.line(hand, (int(fx), int(fy)), (int(ex), int(ey)), 1, fw * 2)
        keep = []
        for l in labels:
            x, y = int(l[0]), int(l[1])
            if 0 <= x < W and 0 <= y < H and not hand[y, x]:
                keep.append(l)
        labels = keep
    # Unschärfe, Rauschen, Farbstich
    if random.random() < .35:
        k = random.randint(3, 11); ker = np.zeros((k, k)); a = random.uniform(0, math.pi)
        cv2.line(ker, (k // 2 - int(math.cos(a) * k / 2), k // 2 - int(math.sin(a) * k / 2)), (k // 2 + int(math.cos(a) * k / 2), k // 2 + int(math.sin(a) * k / 2)), 1, 1)
        ker /= max(1, ker.sum()); img = cv2.filter2D(img, -1, ker)
    img = cv2.GaussianBlur(img, (0, 0), random.uniform(.3, 1.2))
    img = img * np.array([random.uniform(.85, 1.15) for _ in range(3)]) * random.uniform(.7, 1.2)
    img = np.clip(img + np.random.normal(0, random.uniform(1, 7), img.shape), 0, 255).astype(np.uint8)
    img = cv2.resize(img, (OW, OH), interpolation=cv2.INTER_AREA)
    if random.random() < .5:
        ok, enc = cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, random.randint(35, 90)]); img = cv2.imdecode(enc, 1)
    labels = [[l[0] / S, l[1] / S, l[2], l[3], l[4]] for l in labels]
    return img, labels

if __name__ == '__main__':
    random.seed(3); np.random.seed(3)
    tiles = []
    for i in range(12):
        im, lab = sample(random.random() < .9)
        im = cv2.resize(im, (OW * 3, OH * 3), interpolation=cv2.INTER_NEAREST)
        for x, y, c, fi, v in lab:
            cv2.circle(im, (int(x * 3), int(y * 3)), 4, (0, 0, 0), -1); cv2.circle(im, (int(x * 3), int(y * 3)), 3, PAL[c], -1)
        tiles.append(im)
    rows = [np.hstack(tiles[i:i + 4]) for i in range(0, 12, 4)]
    cv2.imwrite('/tmp/samples.png', np.vstack(rows))
