# KI-Training NOBTIME Reconstruct – Fortschritt

Auftrag: siehe `ki/PROMPT.md`. Jeder Lauf: `sh ki/setup.sh`, dann diese Datei lesen, die oberste offene Aufgabe machen,
Ergebnisse unten eintragen, neue Aufgaben ergänzen, committen und pushen (nur `ki/`, App nur wenn messbar besser).

## Trainingsvideos (ki/videos, 10 fps, 432x768 nach setup.sh in /home/claude/nv)
- t1_front.mov (t1.raw, 132 Frames): Kamera von vorne, Würfel groß in den Händen, Timer am Bildschirm oben (Ziffern groß), am Ende gelöst auf der Matte.
- t2_side.mp4 (t2.raw, 97 Frames): seitlich-schräg, Würfel klein (~10 px Sticker), viel Bewegungsunschärfe.
- t3_top.mp4 (t3.raw, 123 Frames): von oben (= altes Video 2). Lösung bekannt: `ki/gt_t3.json` (Oberseite + Farben je Frame, Scramble, Zeit 9.786).

## Was schon da ist (Code in ki/code, nach setup.sh in /home/claude/ml2)
- `render.py`, `anim.py`: künstliche Würfel/Solve-Videos mit bekannter Lösung und Lage (poses).
- `recon3.py`: Lesen aller 3 sichtbaren Seiten (27 Sticker), `beam2` Strahlsuche (vorwärts / rückwärts vom gelösten Würfel), Farbmodell (`models/col.json`).
- `pose.py`: Lage = Ecke P + 3 Kantenenden (8 Zahlen); `refine_track` (Kanten + Steifheit + Glätte) verfolgt sehr genau (0.05–0.26 Sticker).
- `auto.py`: vollautomatisch (Start suchen am Ende, Ausrichtung aus Mittelfarben, rückwärts verfolgen, Suche). Startsuche ist die Schwachstelle.
- `recon-engine3.js` + `kimodel.js`: App-Engine v286 (nur Oberseite, Detektor `models/dall.json`), gebündelt nach `recon-engine.js` im Repo-Root.

## Messwerte bisher
- Künstliche Solves (8 Stück, 30–79 Grad): mit echter Lage 6/8 exakt ohne Scramble; mit selbst verfolgter Lage (Start vorgegeben) 4/8 exakt; voll automatisch 0/8 (Startsuche).
- Echte Videos, App v286: Übereinstimmung der Züge mit dem Video 29–41 % -> "nicht erkannt".

## Offene Aufgaben (oben = als Nächstes)
1. t1: Lage des gelösten Würfels im letzten Frame finden (frontal, groß). Kontrollbild speichern.
2. t1: Lage rückwärts über alle Frames verfolgen (pose.refine_track), Kontrollbilder; Neu-Suche wenn verloren.
3. Farbkalibrierung pro Video am gelösten Ende (Prototypen je Farbe), mit col.json mischen.
4. t1: Rückwärtssuche (recon3.beam2 backward) + Vorwärts-Gegenprobe; Übereinstimmung messen.
5. Gleiches für t3 und mit gt_t3.json vergleichen (Züge richtig?).
6. Port nach JS (Lage-Tracking + beam2 + Gegenprobe) in recon-engine3.js, Browser-Test, App v287 (admin-only), wenn besser.
7. Timer-Ziffern lesen (t1: großer Bildschirm-Timer, t3/t2: Stackmat).
8. t2 (klein, unscharf).
9. Slices/Wide-Moves/Ganzwürfel-Drehungen in beam2.

## Log
- 2026-12-28 23:45: Trainingspaket ins Repo gelegt (ki/), Aufgabenliste erstellt.
