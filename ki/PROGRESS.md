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

## Erkenntnisse 29.12. 00:00-01:30
- End-Seiten-Finder der App (nur Quadrat von oben) trifft bei t1 und t2 weiße Hintergrundflächen (t1: (95,480), t2: (363,250)); bei t3 richtig.
- t1 Endlage von Hand gesetzt (ki/labels/end_poses.json). Rückwärts verfolgen mit pose.refine_track: die letzten ~15 Frames richtig, dann verloren (Würfel springt/dreht stark zwischen Frames bei 10 fps).
- Mit weiter Neu-Suche (pose.refine_wide, real_track.py) werden die Kantenwerte höher, aber die Lage ist FALSCH (Bildschirm, Mattendruck, Finger haben auch starke Kanten). Kantenwert allein reicht auf echten Videos nicht.
- Folgerung: Es braucht einen gelernten Würfel-Lage-Bewerter auf ECHTEN Bildern. Dafür Lagen von Hand auf Schlüsselbildern ablesen (Bild vergrößern mit Gitter, Ecken ablesen) -> Positive; falsche Lagen aus refine_wide -> harte Negative.

## Offene Aufgaben (oben = als Nächstes)
1. Echte Lage-Labels: in t1, t2, t3 je ~15 Frames die Würfel-Lage (Ecke P + 3 Kantenenden) von Hand ablesen (Bild mit Gitter vergrößern, siehe real_track.py/sheet), in ki/labels/poses_tX.json speichern. t3: Oberseite steht schon in gt_t3.json.
2. Gelernten Lage-Bewerter trainieren (wie train_init.py feat3, aber mit echten Labels + künstlichen), harte Negative aus refine_wide; in pose.refine_track/refine_wide als Zusatzwert nutzen. Messen: Lagefehler auf zurückgehaltenen gelabelten Frames.
2b. Gelösten Würfel am Ende automatisch finden: Kandidaten (Quadrat-Finder + refine_wide) mit dem Lage-Bewerter ranken; Ziel: t1/t2/t3 Endlage automatisch richtig.
3. Farbkalibrierung pro Video am gelösten Ende (Prototypen je Farbe), mit col.json mischen.
4. t1: Rückwärtssuche (recon3.beam2 backward) + Vorwärts-Gegenprobe; Übereinstimmung messen.
5. Gleiches für t3 und mit gt_t3.json vergleichen (Züge richtig?).
6. Port nach JS (Lage-Tracking + beam2 + Gegenprobe) in recon-engine3.js, Browser-Test, App v287 (admin-only), wenn besser.
7. Timer-Ziffern lesen (t1: großer Bildschirm-Timer, t3/t2: Stackmat).
8. t2 (klein, unscharf).
9. Slices/Wide-Moves/Ganzwürfel-Drehungen in beam2.

## Log
- 2026-12-29 01:30: t1 Endlage von Hand, Rückwärts-Tracking getestet (s. Erkenntnisse). pose.refine_wide + real_track.py ergänzt.
- 2026-12-28 23:45: Trainingspaket ins Repo gelegt (ki/), Aufgabenliste erstellt.
