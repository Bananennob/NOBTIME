"""Vollautomatisch: Würfel im letzten Frame finden (gelöst), Ausrichtung aus den Mittelfarben, Lage rückwärts verfolgen, Suche."""
import sys, json, time, numpy as np, cv2
import pose
from recon3 import load, colour_model, read_frame, slot_keys, state_cls, beam2, merge, lcs, C

pose.FW, pose.FB = pose.load_face()
cr = lambda a, b: a[0] * b[1] - a[1] * b[0]


def rand_rot(rng):
    q = rng.normal(size=4); q /= np.linalg.norm(q); a, b, c, d = q
    return np.array([[a*a+b*b-c*c-d*d, 2*(b*c-a*d), 2*(b*d+a*c)], [2*(b*c+a*d), a*a-b*b+c*c-d*d, 2*(c*d-a*b)], [2*(b*d-a*c), 2*(c*d+a*b), a*a-b*b-c*c+d*d]])


def pose_from(R, c, s):
    sg = -np.sign(R[2]); sg[sg == 0] = 1
    pr = lambda X: c + s * (R[:2] @ X)
    P3 = 1.5 * sg
    return np.concatenate([pr(P3)] + [pr(P3 - 3 * sg[k] * np.eye(3)[k]) for k in range(3)])


def blobs(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV)
    m = ((hsv[..., 1] > 110) & (hsv[..., 2] > 90)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(m)
    out = sorted([(st[i, 4], cen[i], np.sqrt(st[i, 4]), st[i, :4]) for i in range(1, n) if st[i, 4] > 150], key=lambda x: -x[0])[:3]
    return out


def global_init(img, rng, n_rot=20000):
    G = pose.grad_img(img); best = []
    for area, cen, side, bb in blobs(img):
        x0, y0, bw, bh = bb
        for _ in range(n_rot):
            R = rand_rot(rng); s = max(bw, bh) / 3 * rng.uniform(0.25, 0.75)
            X = pose_from(R, np.array([x0 + rng.uniform(0.15, 0.85) * bw, y0 + rng.uniform(0.15, 0.85) * bh]), s)
            sc = pose.pose_score_edge(G, X) - pose.LAM * pose.rigid_pen(X)
            best.append((sc, X))
    best.sort(key=lambda x: -x[0]); best = best[:300]
    best = [(pose.init_obj(img, G, X), X) for s0, X in best]
    best.sort(key=lambda x: -x[0]); res = []
    for sc, X in best[:30]:
        Y, s2 = pose.refine_solved(img, G, X, rng)
        res.append((s2, Y))
    res.sort(key=lambda x: -x[0])
    return res


def mappings(X):
    """Alle 24 echten Drehungen: Kante e -> Würfelrichtung d_e (Einheitsachse mit Vorzeichen)."""
    P = X[0:2]; E = [X[2 + 2 * k:4 + 2 * k] - P for k in range(3)]
    area = np.sign(cr(E[0], E[1]) + cr(E[1], E[2]) + cr(E[2], E[0]))
    out = []
    import itertools
    for perm in itertools.permutations(range(3)):
        for sgn in itertools.product((1, -1), repeat=3):
            D = np.zeros((3, 3))
            for e in range(3): D[e, perm[e]] = sgn[e]
            if np.sign(np.linalg.det(D)) != area: continue
            out.append(D)
    return out


def pose_dict(X, D):
    P = X[0:2]; ends_by_axis = [None] * 3
    P3 = -1.5 * D.sum(0); sg = np.sign(P3)
    for e in range(3):
        k = int(np.nonzero(D[e])[0][0]); ends_by_axis[k] = list(X[2 + 2 * e:4 + 2 * e])
    return dict(P=list(P), ends=ends_by_axis, sg=sg.tolist(), faces=[dict(ab=[0, 1]), dict(ab=[1, 2]), dict(ab=[2, 0])])


def run_auto(name, sc, m, scramble=None):
    fr, gt = load(name); rng = np.random.default_rng(1); n = len(fr)
    cands = global_init(fr[-1], rng)
    solved = state_cls(C.solved())
    # beste Kombination aus Lage und Ausrichtung am gelösten Ende
    best = None
    for s, X in cands[:5]:
        for D in mappings(X):
            pd = pose_dict(X, D)
            L = read_frame(fr[-1], pd['P'], pd['ends'], [f['ab'] for f in pd['faces']], sc, m)
            ll = L[np.arange(27), solved[slot_keys(pd)]].sum() + 3 * s
            if best is None or ll > best[0]: best = (ll, X, D)
    _, X, D = best
    # Lage rückwärts verfolgen
    est = [None] * n; est[-1] = X
    for k in range(n - 2, -1, -1):
        Y, _ = pose.refine_track(pose.grad_img(fr[k]), est[k + 1], est[k + 1].copy(), rng); est[k] = Y
    poses = [pose_dict(Y, D) for Y in est]
    lp = [read_frame(img, p['P'], p['ends'], [f['ab'] for f in p['faces']], sc, m) for img, p in zip(fr, poses)]
    slots = [slot_keys(p) for p in poses]
    if scramble:
        st0 = state_cls(C.apply(C.solved(), scramble))
    else:
        st0, _, _ = beam2(lp, slots, solved, backward=True)
    _, _, h = beam2(lp, slots, st0); mv = [x[1] for x in merge(h)]
    G = np.array(gt['poses'][-1]['P'] + sum(gt['poses'][-1]['ends'], []))
    return mv, st0, est, poses


if __name__ == '__main__':
    sc, m = colour_model()
    for name in sys.argv[1:]:
        t = time.time(); fr, gt = load(name)
        mv, st0, est, poses = run_auto(name, sc, m)
        sol = gt['solution'].split(); scr = state_cls(C.apply(C.solved(), gt['scramble']))
        # Scramble-Vergleich bis auf Ganzwürfel-Drehung: gleiche Züge?
        print(json.dumps(dict(video=name.split('/')[-1], el=round(gt['el']), zuege=f"{lcs(mv, sol)}/{len(sol)}", exakt=mv == sol,
                              scramble_richtig=bool((st0 == scr).all()), s=round(time.time() - t), gefunden=' '.join(mv))), flush=True)
