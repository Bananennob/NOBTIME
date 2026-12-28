"""Lage-Bewerter trainieren (harte Gegenbeispiele in Runden): Merkmale der 3 Seiten zusammen."""
import sys, json, numpy as np, random, time
from anim import Scene
import cube as C
import pose
from feat import warp, feat
from auto import rand_rot, pose_from, blobs
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

MV = [f + s for f in 'URFDLB' for s in ('', "'", '2')]


def feat3(img, X):
    P = X[0:2]; E = [X[2 + 2 * k:4 + 2 * k] for k in range(3)]; out = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        u = (E[a] - P) / 3; v = (E[b] - P) / 3
        if np.linalg.norm(u) < 2 or np.linalg.norm(v) < 2: return None
        out.append(feat(warp(img, P + 1.5 * u + 1.5 * v, u, v)))
    # Reihenfolge der Seiten egal machen: sortiert nach Fläche
    ar = [abs((E[a] - P)[0] * (E[b] - P)[1] - (E[a] - P)[1] * (E[b] - P)[0]) for a, b in ((0, 1), (1, 2), (2, 0))]
    o = np.argsort(ar)[::-1]
    return np.concatenate([out[i] for i in o] + [np.array([pose.rigid_pen(X)], np.float32)])


def sample(seed):
    rnd = random.Random(seed); sc = Scene(seed)
    solved = rnd.random() < 0.4
    st = C.solved() if solved else C.apply(C.solved(), ' '.join(rnd.choice(MV) for _ in range(20)))
    t = rnd.uniform(0, 6); img = sc.draw(st, t); po = sc.pose(st, t)
    X = np.array(po['P'] + sum(po['ends'], []), float)
    return img, X


def corner_err(X, G):
    sp = np.linalg.norm(G[2:4] - G[0:2]) / 3
    return np.linalg.norm(X[0:2] - G[0:2]) / sp


def candidates(img, rng, n=6000):
    G = pose.grad_img(img); out = []
    for area, cen, side, bb in blobs(img):
        x0, y0, bw, bh = bb
        for _ in range(n):
            R = rand_rot(rng); s = max(bw, bh) / 3 * rng.uniform(0.25, 0.75)
            X = pose_from(R, np.array([x0 + rng.uniform(0.15, 0.85) * bw, y0 + rng.uniform(0.15, 0.85) * bh]), s)
            out.append((pose.pose_score_edge(G, X) - pose.LAM * pose.rigid_pen(X), X))
    out.sort(key=lambda x: -x[0])
    return out[:200], G


if __name__ == '__main__':
    rounds = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    rng = np.random.default_rng(7)
    data = []
    t0 = time.time()
    for seed in range(1000, 1120):
        img, Gt = sample(seed); cands, G = candidates(img, rng)
        pos = []
        for _ in range(4):
            j = Gt + rng.normal(0, 0.05 * np.linalg.norm(Gt[2:4] - Gt[0:2]) / 3, 8); f = feat3(img, j)
            if f is not None: pos.append(f)
        neg = [feat3(img, X) for s, X in cands[:60] if corner_err(X, Gt) > 0.8]
        neg = [f for f in neg if f is not None]
        data.append(dict(img=img, G=Gt, cands=cands, pos=pos, neg=neg))
    print('Daten', len(data), round(time.time() - t0), 's', flush=True)
    w = None
    for r in range(rounds):
        P = np.vstack([np.array(d['pos']) for d in data if d['pos']]); N = np.vstack([np.array(d['neg']) for d in data if d['neg']])
        X = np.vstack([P, N]); y = np.r_[np.ones(len(P)), np.zeros(len(N))]
        sc = StandardScaler().fit(X); m = LogisticRegression(C=0.02, max_iter=4000, class_weight='balanced').fit(sc.transform(X), y)
        w = m.coef_[0] / sc.scale_; b = m.intercept_[0] - (sc.mean_ * w).sum()
        # neue harte Gegenbeispiele: was der Bewerter jetzt am besten findet, aber falsch ist
        hit = 0; added = 0
        for d in data:
            sc_ = []
            for s, Xc in d['cands']:
                f = feat3(d['img'], Xc)
                sc_.append(-1e9 if f is None else s + 0.3 * float(f @ w + b))
            o = np.argsort(sc_)[::-1]
            if corner_err(d['cands'][o[0]][1], d['G']) < 0.8: hit += 1
            for i in o[:8]:
                if corner_err(d['cands'][i][1], d['G']) > 0.8:
                    f = feat3(d['img'], d['cands'][i][1])
                    if f is not None: d['neg'].append(f); added += 1
        print(f'Runde {r + 1}: Positive {len(P)}, Negative {len(N)}, richtige Ecke ganz oben {hit}/{len(data)}, neu {added}', flush=True)
        json.dump(dict(w=w.tolist(), b=float(b)), open('pose_clf.json', 'w'))
