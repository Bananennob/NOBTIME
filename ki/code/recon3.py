"""Neue Rekonstruktion mit 3 sichtbaren Seiten.
Lesen: Farbmodell auf jeder sichtbaren Zelle (27 Sticker). Suche: Strahlsuche über alle 18 Züge,
Beobachtung = alle sichtbaren Sticker. Mit Scramble vorwärts, ohne Scramble rückwärts vom gelösten Ende."""
import sys, json, numpy as np, glob, struct
sys.path.insert(0, '/home/claude/rec')
import cube as C
from render import CLS
from feat import stickfeat

MOVES = [f + s for f in 'URFDLB' for s in ('', "'", '2')]
PERM = {m: np.array(C.perm(m)) for m in MOVES}
NCLS = {k: v for k, v in CLS.items()}


def state_cls(st):
    return np.array([CLS[tuple(int(v) for v in x)] for x in st], np.int8)


class _JsonMLP:
    """Farbmodell aus models/col.json (gleiche Rechnung wie sklearn-MLP, ReLU + Softmax)."""
    def __init__(self, d):
        self.mu = np.array(d['mu']); self.sd = np.array(d['sd']); self.W1 = np.array(d['W1']); self.b1 = np.array(d['b1'])
        self.W2 = np.array(d['W2']); self.b2 = np.array(d['b2']); self.classes_ = np.array(d['cls'])
    def transform(self, X): return (np.asarray(X) - self.mu) / self.sd
    def predict_proba(self, Z):
        h = np.maximum(0, Z @ self.W1 + self.b1); z = h @ self.W2 + self.b2; z -= z.max(1, keepdims=True); e = np.exp(z); return e / e.sum(1, keepdims=True)
    def predict(self, Z): return self.classes_[self.predict_proba(Z).argmax(1)]


def colour_model():
    import os
    for p in ('/home/claude/ml2/col.json',):
        if os.path.exists(p) and not glob.glob('/home/claude/ml2/syn/c*.npz'):
            m = _JsonMLP(json.load(open(p))); return m, m
    from sklearn.neural_network import MLPClassifier
    from sklearn.preprocessing import StandardScaler
    Z = [np.load(f) for f in sorted(glob.glob('/home/claude/ml2/syn/c*.npz'))]
    X = np.vstack([z['SX'] for z in Z]); y = np.concatenate([z['SY'] for z in Z])
    sc = StandardScaler().fit(X); m = MLPClassifier((32,), max_iter=300, random_state=0).fit(sc.transform(X), y)
    return sc, m


def load(name):
    b = open(name + '.raw', 'rb').read(); w, h, n = struct.unpack('<3I', b[:12])
    fr = np.frombuffer(b, np.uint8, offset=12).reshape(n, h, w, 4)[..., :3]
    return fr, json.load(open(name + '.json'))


def slot_keys(pose):
    """Slot-Index (cube.IDX) jeder sichtbaren Zelle, in der Reihenfolge face0 (i,j), face1, face2."""
    sg = np.array(pose['sg']); E = [np.eye(3)[a] * sg[a] for a in range(3)]; P3 = 1.5 * sg; out = []
    for fc in pose['faces']:
        a, b = fc['ab']; third = [k for k in range(3) if k not in (a, b)][0]
        for i in range(3):
            for j in range(3):
                p = P3 - (j + 0.5) * E[a] - (i + 0.5) * E[b]
                p = np.round(p - 0.5 * np.eye(3)[third] * sg[third])
                out.append(C.IDX[(tuple(int(v) for v in p), tuple(int(v) for v in np.eye(3)[third] * sg[third]))])
    return np.array(out)


def read_frame(img, P, ends, abs_, sc, m, floor=0.05):
    P = np.array(P); ends = [np.array(e) for e in ends]; F = []
    for a, b in abs_:
        u = (ends[a] - P) / 3; v = (ends[b] - P) / 3; c = P + 1.5 * u + 1.5 * v
        for i in range(3):
            for j in range(3):
                F.append(stickfeat(img, c, u, v, i, j))
    pr = m.predict_proba(sc.transform(np.array(F)))
    full = np.full((len(F), 6), 1e-3); full[:, m.classes_] = pr
    return np.log(floor + (1 - floor) * full)


def beam(lp, slots, start, moves_ok=MOVES, B=3000, cost=2.5, backward=False):
    """lp[k]: (27,6) Log-Wahrscheinlichkeiten je Frame (None = nicht sichtbar). slots[k]: (27,) Slot-Indizes.
    Vorwärts: start = Zustand vor Frame 0. Rückwärts: start = Zustand nach letztem Frame."""
    n = len(lp); order = range(n - 1, -1, -1) if backward else range(n)
    S = start[None, :].copy(); sc = np.zeros(1); hist = [[]]
    INV = {m: C.inv(m) for m in moves_ok}
    for k in order:
        cand_S = [S]; cand_sc = [sc]; cand_h = [(i, None) for i in range(len(S))]
        for mv in moves_ok:
            P = PERM[INV[mv]] if backward else PERM[mv]
            cand_S.append(S[:, P]); cand_sc.append(sc - cost); cand_h += [(i, mv) for i in range(len(S))]
        A = np.vstack(cand_S); s = np.concatenate(cand_sc)
        if lp[k] is not None:
            s = s + lp[k][np.arange(27)[None, :], A[:, slots[k]]].sum(1)
        # gleiche Zustände zusammenfassen
        keys = A.view(np.dtype((np.void, A.shape[1])))[:, 0] if A.flags['C_CONTIGUOUS'] else np.ascontiguousarray(A).view(np.dtype((np.void, A.shape[1])))[:, 0]
        idx = np.argsort(-s, kind='stable'); _, first = np.unique(keys[idx], return_index=True); keep = idx[first]
        keep = keep[np.argsort(-s[keep])][:B]
        S = A[keep]; sc = s[keep]; hist = [hist[cand_h[i][0]] + ([(k, cand_h[i][1])] if cand_h[i][1] else []) for i in keep]
    return S[0], sc[0], hist[0]


def merge(seq):
    out = []
    for k, m in seq:
        if out and out[-1][1][0] == m[0]:
            q = ({'': 1, "'": 3, '2': 2}[out[-1][1][1:]] + {'': 1, "'": 3, '2': 2}[m[1:]]) % 4
            out.pop()
            if q: out.append((k, m[0] + {1: '', 2: '2', 3: "'"}[q]))
        else:
            out.append((k, m))
    return out


def lcs(a, b):
    L = np.zeros((len(a) + 1, len(b) + 1), int)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            L[i, j] = L[i - 1, j - 1] + 1 if a[i - 1] == b[j - 1] else max(L[i - 1, j], L[i, j - 1])
    return L[-1, -1]


if __name__ == '__main__':
    sc, m = colour_model()
    for name in sys.argv[1:]:
        fr, gt = load(name); poses = gt['poses']
        lp = []; slots = []; acc = []
        for k, (img, po) in enumerate(zip(fr, poses)):
            abs_ = [f['ab'] for f in po['faces']]
            L = read_frame(img, po['P'], po['ends'], abs_, sc, m)
            truth = np.concatenate([f['cols'] for f in po['faces']])
            if 'moving' not in po: acc.append((L.argmax(1) == truth).mean())
            lp.append(None if 'moving' in po else L); slots.append(slot_keys(po))
        scr = state_cls(C.apply(C.solved(), gt['scramble'])); sol = gt['solution'].split()
        end, s1, h1 = beam(lp, slots, scr)
        fw = [x[1] for x in merge(h1)]
        st, s2, h2 = beam(lp, slots, state_cls(C.solved()), backward=True)
        bw = [C.inv(x[1]) for x in merge(h2)]  # rückwärts gefundene Züge in Vorwärtsrichtung
        bw_ok = (st == scr).all()
        print(json.dumps(dict(video=name.split('/')[-1], el=round(gt['el']), lesen=round(float(np.mean(acc)) * 100),
                              vorwaerts=f"{lcs(fw, sol)}/{len(sol)} exakt={fw == sol}",
                              rueckwaerts=f"{lcs(bw, sol)}/{len(sol)} exakt={bw == sol} scramble_richtig={bool(bw_ok)}")), flush=True)


def _dedupe_top(A, s, H, B):
    A = np.ascontiguousarray(A); keys = A.view(np.dtype((np.void, A.shape[1])))[:, 0]
    idx = np.argsort(-s, kind='stable'); _, first = np.unique(keys[idx], return_index=True); keep = idx[first]
    keep = keep[np.argsort(-s[keep])][:B]
    return A[keep], s[keep], [H[i] for i in keep]


def beam2(lp, slots, start, B=3000, B1=20000, cost=2.5, backward=False, moves=MOVES):
    """Nur Frames mit Lesung zählen; dazwischen 1 Zug, bei Lücken (Würfel in Bewegung) bis zu 3 Züge."""
    obs = [k for k in range(len(lp)) if lp[k] is not None]
    if backward: obs = obs[::-1]
    INV = {m: C.inv(m) for m in moves}
    S = start[None, :].copy(); sc = np.zeros(1); H = [()]
    prev = None
    for k in obs:
        gap = 0 if prev is None else abs(k - prev) - 1
        depth = 1 if gap == 0 else (2 if gap <= 2 else 3)
        if prev is None: depth = 2
        def obs_score(A):
            return lp[k][np.arange(27)[None, :], A[:, slots[k]]].sum(1)
        pool_A = [S]; pool_s = [sc]; pool_H = list(H)
        cur_A, cur_s, cur_H = S, sc, H
        for d in range(depth):
            nA = []; ns = []; nH = []
            for mv in moves:
                P = PERM[INV[mv]] if backward else PERM[mv]
                nA.append(cur_A[:, P]); ns.append(cur_s - cost); nH += [h + ((k, mv),) for h in cur_H]
            nA = np.vstack(nA); ns = np.concatenate(ns)
            o = obs_score(nA)
            # Vorauswahl mit Beobachtung, aber Beobachtung nicht doppelt zählen
            nA2, tmp, nH2 = _dedupe_top(nA, ns + o, nH, B1)
            back = {h: i for i, h in enumerate(nH)}
            ns2 = np.array([ns[back[h]] for h in nH2])
            pool_A.append(nA2); pool_s.append(ns2); pool_H += nH2
            cur_A, cur_s, cur_H = nA2, ns2, nH2
        A = np.vstack(pool_A); s = np.concatenate(pool_s) + obs_score(np.vstack(pool_A))
        S, sc, H = _dedupe_top(A, s, pool_H, B)
        prev = k
    return S[0], sc[0], list(H[0])


def run(name, sc, m, poses_override=None):
    fr, gt = load(name); poses = poses_override or gt['poses']
    lp = []; slots = []
    for img, po in zip(fr, poses):
        lp.append(None if po.get('skip') else read_frame(img, po['P'], po['ends'], [f['ab'] for f in po['faces']], sc, m))
        slots.append(slot_keys(po))
    scr = state_cls(C.apply(C.solved(), gt['scramble'])); sol = gt['solution'].split()
    end, s1, h1 = beam2(lp, slots, scr); fw = [x[1] for x in merge(h1)]
    st, s2, h2 = beam2(lp, slots, state_cls(C.solved()), backward=True); bw = [C.inv(x[1]) for x in merge(sorted(h2))]
    _, _, h3 = beam2(lp, slots, st); fw2 = [x[1] for x in merge(h3)]
    return dict(video=name.split('/')[-1], el=round(gt['el']), ohne_scramble=f"{lcs(fw2, sol)}/{len(sol)} exakt={fw2 == sol}", vorwaerts=f"{lcs(fw, sol)}/{len(sol)} exakt={fw == sol}",
                rueckwaerts=f"{lcs(bw, sol)}/{len(sol)} exakt={bw == sol} scramble_richtig={bool((st == scr).all())}")
