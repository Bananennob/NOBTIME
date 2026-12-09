# Kamera-KI (pausiert)

Stand vom 09.12.2026. Kamera-Tracking wurde aus der App genommen, weil die Zugerkennung auf echten Solves nicht zuverlässig war.

- `index.html` in diesem Branch: letzter Stand mit Rahmen-Check (Teil 1), Aufnehmen + Auswerten (Teil 2), KI-Fix.
- `cnn7.pkl`: trainierte Gewichte (NumPy-CNN, `cnn.py`), Export für den Browser mit `export_q.py`, Einbau mit `inject.py`.
- Training: `train_cnn.py`, Daten aus `gen.py`/`mkimg.py` (synthetisch), `mkreal.py`/`mkuser.py` (echte, markierte Bilder; Markierungen in `labels.json`, `ov.json`, `neg.json`).
- Ergebnis: Felder finden klappt ordentlich, die Lage des Würfels während schneller Solves nicht.
