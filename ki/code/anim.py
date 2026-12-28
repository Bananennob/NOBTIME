"""Synthetische Solve-Videos mit bekannter Lösung: 27 Würfelchen, drehende Schichten, schräge Kamera, Hände.
make_video(seed) -> (frames[list RGB uint8 432x768], gt dict)"""
import sys, numpy as np, cv2, random, json
sys.path.insert(0, '/home/claude/rec'); sys.path.insert(0, '/home/claude/ml2')
import cube as C
from render import CLS, BASE, look, bg, W, H

FACE_MOVES = [f + s for f in 'URFDLB' for s in ('', "'", '2')]


def layer_info(m):
    ax, lay, q = C.mdef(m)
    return ax, lay, q


def rotmat(ax, ang):
    c, s = np.cos(ang), np.sin(ang)
    # passend zu cube.rot: Uhrzeigersinn von der +Achse gesehen = Drehung um -ang
    if ax == 0: return np.array([[1, 0, 0], [0, c, s], [0, -s, c]])
    if ax == 1: return np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
    return np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])


def check_rot():
    # Drehung um 90 Grad muss cube.rot entsprechen
    for ax in range(3):
        R = rotmat(ax, np.pi / 2)
        for v in [(1, 0, 0), (0, 1, 0), (0, 0, 1)]:
            a = np.round(R @ np.array(v)).astype(int); b = np.array(C.rot(v, ax, 1))
            assert (a == b).all(), (ax, v, a, b)


class Scene:
    def __init__(self, seed):
        random.seed(seed); np.random.seed(seed % (2 ** 31))
        self.el = np.radians(random.uniform(30, 80)); self.az = random.uniform(0, 2 * np.pi)
        self.dist = random.uniform(8, 16); self.roll = np.radians(random.gauss(0, 12))
        self.sp = random.uniform(16, 40)
        self.cx, self.cy = random.uniform(0.35, 0.65) * W, random.uniform(0.3, 0.6) * H
        self.bgimg = self.mat_bg()
        self.L = np.random.randn(3); self.L[1] = abs(self.L[1]) + 0.8; self.L /= np.linalg.norm(self.L)
        self.amb = random.uniform(0.5, 0.75); self.tint = np.random.uniform(0.9, 1.08, 3)
        self.gap = random.uniform(0.03, 0.09); self.body = random.randint(8, 40)
        self.pal = BASE * np.random.uniform(0.88, 1.1, (6, 3)) + np.random.uniform(-8, 8, (6, 3))
        self.skin = np.array([random.uniform(180, 235), random.uniform(130, 185), random.uniform(110, 160)])
        self.wob = np.random.uniform(0, 2 * np.pi, 6)

    def mat_bg(self):
        # Matte und Tisch ohne echten Würfel im Bild
        im = np.zeros((H, W, 3), np.float32)
        mat = np.array(random.choice([[30, 60, 140], [25, 25, 30], [60, 60, 70], [20, 90, 110], [90, 30, 40]]), np.float32) * random.uniform(0.7, 1.2)
        desk = np.random.uniform(40, 160, 3)
        im[:] = desk
        y0 = random.randint(0, H // 4); im[y0:] = mat
        g = np.linspace(random.uniform(0.7, 1), random.uniform(1, 1.3), H)[:, None, None]
        im = im * g
        for _ in range(random.randint(1, 5)):
            c = np.random.uniform(0, 255, 3); x, y = random.randint(0, W), random.randint(0, H)
            cv2.rectangle(im, (x, y), (x + random.randint(30, 200), y + random.randint(20, 120)), tuple(float(v) for v in c), -1)
        im = np.clip(im, 0, 255).astype(np.uint8)
        for _ in range(random.randint(0, 3)):
            cv2.putText(im, random.choice(['BANANENNOB', 'NOB', 'GAN', '0.000', 'SPEED']), (random.randint(0, W // 2), random.randint(40, H)),
                        cv2.FONT_HERSHEY_SIMPLEX, random.uniform(1, 3), tuple(float(v) for v in np.random.uniform(150, 255, 3)), random.randint(2, 6))
        im = cv2.GaussianBlur(im.astype(np.float32), (0, 0), random.uniform(1, 4)) + np.random.randn(H, W, 3) * 4
        return np.clip(im, 0, 255).astype(np.uint8)

    def cam(self, t):
        # Würfel in der Hand: leichtes Wackeln
        el = self.el + 0.06 * np.sin(1.3 * t + self.wob[0]); az = self.az + 0.12 * np.sin(0.9 * t + self.wob[1])
        cam = self.dist * np.array([np.cos(el) * np.sin(az), np.sin(el), np.cos(el) * np.cos(az)])
        R = look(cam, np.zeros(3), self.roll + 0.05 * np.sin(1.7 * t + self.wob[2]))
        off = np.array([6 * np.sin(0.8 * t + self.wob[3]), 6 * np.sin(1.1 * t + self.wob[4])])
        return cam, R, off

    def pose(self, st, t):
        cam, Rm, off = self.cam(t); f = self.sp * self.dist; cx, cy = self.cx + off[0], self.cy + off[1]
        def proj(P):
            q = (np.asarray(P, float) - cam) @ Rm.T
            return np.array([cx + f * q[0] / q[2], cy + f * q[1] / q[2]])
        sg = np.sign(cam); sg[sg == 0] = 1
        P3 = 1.5 * sg; P = proj(P3); ends = []; faces = []
        E = [np.eye(3)[a] * sg[a] for a in range(3)]
        for a in range(3):
            ends.append(proj(P3 - 3 * E[a]).tolist())
        for a, b in ((0, 1), (1, 2), (2, 0)):
            n = np.cross(E[a], E[b]); n = -n if np.dot(n, sg) < 0 else n
            third = [k for k in range(3) if k not in (a, b)][0]
            cols = []
            for i in range(3):
                for j in range(3):
                    p = P3 - (j + 0.5) * E[a] - (i + 0.5) * E[b]
                    p = np.round(p - 0.5 * np.eye(3)[third] * sg[third])
                    key = (tuple(int(v) for v in p), tuple(int(v) for v in (np.eye(3)[third] * sg[third])))
                    cols.append(CLS[tuple(int(v) for v in st[C.IDX[key]])])
            faces.append(dict(ab=[a, b], cols=cols))
        return dict(P=P.tolist(), ends=ends, faces=faces, sg=sg.tolist())

    def draw(self, st, t, mv=None, frac=0.0, S=2):
        cam, Rm, off = self.cam(t); f = self.sp * self.dist; cx, cy = self.cx + off[0], self.cy + off[1]

        def proj(P):
            q = (np.asarray(P, float) - cam) @ Rm.T
            return np.stack([cx + f * q[..., 0] / q[..., 2], cy + f * q[..., 1] / q[..., 2]], -1), q[..., 2]
        rot = None
        if mv:
            ax, lay, q = layer_info(mv); qq = q if q != 3 else -1
            rot = (ax, lay, rotmat(ax, frac * qq * np.pi / 2))
        quads = []
        for x in (-1, 0, 1):
            for y in (-1, 0, 1):
                for z in (-1, 0, 1):
                    p = np.array([x, y, z], float)
                    if not (x or y or z): continue
                    Rl = rot[2] if rot and rot[1]((x, y, z)[rot[0]]) else np.eye(3)
                    for a in range(3):
                        for sg in (1, -1):
                            n = np.zeros(3); n[a] = sg
                            t1 = np.zeros(3); t1[(a + 1) % 3] = 1; t2 = np.cross(n, t1)
                            nw = Rl @ n
                            ctr = Rl @ (p + 0.5 * n)
                            if np.dot(nw, cam - ctr) <= 0: continue
                            outer = (p[a] == sg)
                            shade = self.amb + (1 - self.amb) * max(0, float(np.dot(nw, self.L)))
                            body = [Rl @ (p + 0.5 * n + u * 0.5 * t1 + v * 0.5 * t2) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                            depth = np.linalg.norm(ctr - cam)
                            quads.append((depth + 0.001, body, (self.body * shade,) * 3))
                            if outer:
                                key = (tuple(int(v) for v in p), tuple(int(v) for v in n))
                                col = CLS[tuple(int(v) for v in st[C.IDX[key]])]
                                h = 0.5 - self.gap
                                sq = [Rl @ (p + 0.5 * n + 0.002 * n + u * h * t1 + v * h * t2) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                                c = np.clip(self.pal[col] * shade * self.tint, 0, 255)
                                quads.append((depth, sq, tuple(float(v) for v in c)))
        quads.sort(key=lambda q: -q[0])
        big = cv2.resize(self.bgimg, (W * S, H * S)).astype(np.float32)
        for _, pts, col in quads:
            pp, _ = proj(np.array(pts))
            cv2.fillConvexPoly(big, np.round(pp * S * 16).astype(np.int32), col, cv2.LINE_AA, 4)
        img = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
        # zwei Hände: Daumen/Finger an den Seiten
        for side in (-1, 1):
            base = np.array([cx + side * self.sp * 4.2, cy + self.sp * 2.5])
            for k in range(3):
                tip = np.array([cx + side * self.sp * (1.6 + 0.4 * k + 0.5 * np.sin(3 * t + k)), cy + self.sp * (-0.8 + 1.1 * k)])
                m = np.zeros((H, W), np.uint8)
                cv2.line(m, tuple(int(v) for v in base), tuple(int(v) for v in tip), 255, int(self.sp * 0.9), cv2.LINE_AA)
                a = (m.astype(np.float32) / 255)[..., None]
                img = img * (1 - a) + a * (self.skin * (0.85 + 0.05 * k))
        if mv and frac > 0.1:
            img = cv2.GaussianBlur(img, (0, 0), 0.8)
        img = np.clip(img + np.random.randn(H, W, 3) * 2.5, 0, 255).astype(np.uint8)
        return cv2.imdecode(cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 80])[1], 1)


def make_video(seed, fps=10):
    rnd = random.Random(seed)
    scr = []
    while len(scr) < 20:
        m = rnd.choice(FACE_MOVES)
        if scr and scr[-1][0] == m[0]: continue
        scr.append(m)
    sol = [C.inv(m) for m in scr[::-1]]  # Lösung: rückwärts (bekannt, gültig)
    sc = Scene(seed)
    st = C.apply(C.solved(), ' '.join(scr))
    frames, states, moves, poses = [], [], [], []
    t = 0.0
    for _ in range(int(fps * rnd.uniform(0.8, 1.5))):  # Inspektion
        frames.append(sc.draw(st, t)); states.append(st); poses.append(sc.pose(st, t)); t += 1 / fps
    for m in sol:
        dur = rnd.uniform(0.1, 0.25) * (1.5 if m.endswith('2') else 1)
        nf = max(1, int(round(dur * fps)))
        a = len(frames)
        for k in range(nf):
            frames.append(sc.draw(st, t, m, (k + 0.5) / nf)); states.append(None); poses.append(dict(sc.pose(st, t), moving=m)); t += 1 / fps
        st = C.apply(st, m); moves.append(dict(m=m, a=a, b=len(frames) - 1))
        if rnd.random() < 0.15:
            for _ in range(rnd.randint(1, 3)):
                frames.append(sc.draw(st, t)); states.append(st); poses.append(sc.pose(st, t)); t += 1 / fps
    for _ in range(int(fps * 0.8)):
        frames.append(sc.draw(st, t)); states.append(st); poses.append(sc.pose(st, t)); t += 1 / fps
    return frames, dict(scramble=' '.join(scr), solution=' '.join(sol), moves=moves, el=float(np.degrees(sc.el)), sp=sc.sp, poses=poses)


if __name__ == '__main__':
    check_rot()
    fr, gt = make_video(int(sys.argv[1]) if len(sys.argv) > 1 else 1)
    print(len(fr), gt['scramble'], '|', gt['solution'], gt['el'])
    pick = fr[::max(1, len(fr) // 12)][:12]
    sheet = np.vstack([np.hstack([cv2.resize(p, (216, 384)) for p in pick[i:i + 6]]) for i in (0, 6)])
    cv2.imwrite('/home/claude/ml2/anim.jpg', cv2.cvtColor(sheet, cv2.COLOR_RGB2BGR))
