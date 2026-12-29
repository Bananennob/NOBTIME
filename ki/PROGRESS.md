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

## Messwerte Lauf 29.12. 02:23 (Endlage = gelöste Seite am Ende finden)
- Test `node code/tend.js <engine> <modell>` (nach setup.sh aus /home/claude/ml2), Wahrheit: t1 rote Seite Mitte ca. (192,478) Sticker 34 px; t2 gelbe Oberseite Mitte ca. (193,470) Sticker ca. 19-25 px; t3 gt (211,355) Sticker 32.
- v286 (App, dall.json): t1 FALSCH (95,480 Sticker 14 = Hintergrund), t2 FALSCH (363,250 = Schreibtisch), t3 richtig (210,369). => 1/3.
- recon-engine3.js neu (findSolvedFace: 24 Kandidaten mit Abstand, KI-Feinlage + KI-Wert entscheidet mit) + det_real_v1:
  - fair (Video nicht im Training): t1 mit det_real_v1_ohne_t1 richtig (192,481 Sticker 30.5); t2 mit det_real_v1_ohne_t2 richtig (202,470 Sticker 17.3); t3 richtig. => 3/3.
  - nur neue Suche mit altem dall.json: t1 falsch (Timer, 169,697), t2 richtig, t3 richtig => 2/3. Ohne echte Daten reicht es also nicht.
  - Rest-Training det_real_v1 (code/resid.py): Wert = dall(x) + w'x, L2 klein, Positive: t3 gt (31 Frames), t1 21, t2 6 (Hand-Labels + Frames, in denen der Würfel still liegt); Negative: Ganzbild-Fenster >= 1 Sticker neben der Seite + verschobene/skalierte/gedrehte Fenster.
- Reines Neu-Training nur auf echten t3-Daten (code/face_real.py, scan_real.py): auf t3 gleich gut wie dall (Top-1 14/16 vs 13/16 Ganzbild), auf t1 viel schlechter (2/5 vs 5/5) -> überangepasst an die Kamera. Deshalb Rest-Training auf dall statt neu.
- Ganzer Lauf (code/tfull.js, ohne Scramble), alt = v286+dall, neu = recon-engine3 neu + det_real_v1 (t1/t2 in dessen Training!):
  - t1: alt fit 0.45, nicht gelöst, 42 Züge (verfolgt Hintergrund) | neu fit 0.22, nicht gelöst, 79 Züge (Endlage richtig, Verfolgung im Lauf bricht weg)
  - t2: alt fit 0.26, Abdeckung 0.29, nicht gelöst, 18 Züge | neu fit 0.47, Abdeckung 0.78, nicht gelöst, 38 Züge
  - t3: {"v":"t3","model":"dall.json","end":[210,369,31.8],"fit":0.41,"cov":1,"solved":false,"n":33,"scr":"","s":119} | {"v":"t3","model":"det_all.json","end":[204,363,33],"fit":0.53,"cov":0.98,"solved":false,"n":27,"scr":"","s":113}
  - Folgerung: Endlage richtig reicht nicht; fit allein ist kein guter Maßstab (alt t1 hatte 0.45 auf dem falschen Objekt). Kein Video gelöst -> App bleibt auf v286.

## Erkenntnisse 29.12. 00:00-01:30
- End-Seiten-Finder der App (nur Quadrat von oben) trifft bei t1 und t2 weiße Hintergrundflächen (t1: (95,480), t2: (363,250)); bei t3 richtig.
- t1 Endlage von Hand gesetzt (ki/labels/end_poses.json). Rückwärts verfolgen mit pose.refine_track: die letzten ~15 Frames richtig, dann verloren (Würfel springt/dreht stark zwischen Frames bei 10 fps).
- Mit weiter Neu-Suche (pose.refine_wide, real_track.py) werden die Kantenwerte höher, aber die Lage ist FALSCH (Bildschirm, Mattendruck, Finger haben auch starke Kanten). Kantenwert allein reicht auf echten Videos nicht.
- Folgerung: Es braucht einen gelernten Würfel-Lage-Bewerter auf ECHTEN Bildern. Dafür Lagen von Hand auf Schlüsselbildern ablesen (Bild vergrößern mit Gitter, Ecken ablesen) -> Positive; falsche Lagen aus refine_wide -> harte Negative.

## Offene Aufgaben (oben = als Nächstes)
0. Ganzen Lauf messen: `node tfull.js` alt (recon-engine3 v286 + dall) gegen neu (ki/code/recon-engine3.js + det_real_v1) für t1/t2/t3: Übereinstimmung (fit), gelöst?, Zahl der Züge. Wenn besser: in die App (v287), sonst Ursache (Verfolgung im Lauf) suchen. Engine ist langsam (5+ min/Video in node) -> Tempo prüfen.
1. Mehr echte Labels: Seiten (4 Ecken) in t1/t2 während des Solves, nicht nur still liegend (labels/faces_t1.json, faces_t2.json; Format mit "static"). Bisher t1: 5 Frames + 2 Stillstand-Bereiche, t2: 2 Frames + Stillstand. Von Hand ganze Lagen (Ecke + 3 Kanten) war zu unsicher bei gehaltenem Würfel (Seiten im Bild schwer zuzuordnen) -> lieber Einzelseiten labeln.
2. Lage-Bewerter für 3 Seiten (feat3) mit Rest-Training wie resid.py; harte Negative aus refine_wide; in pose.refine_track/refine_wide nutzen. Messen: Lagefehler auf gelabelten Frames.
2b. (teilweise erledigt) Endlage automatisch: 3/3 Videos richtig, aber Sticker-Größe bei t2 (17) kleiner als echt (gelb oben stark verkürzt, Raster ist quadratisch) -> Parallelogramm-Raster (u,v frei) statt Quadrat.
3. Farbkalibrierung pro Video am gelösten Ende (Prototypen je Farbe), mit col.json mischen.
4. t1: Rückwärtssuche (recon3.beam2 backward) + Vorwärts-Gegenprobe; Übereinstimmung messen.
5. Gleiches für t3 und mit gt_t3.json vergleichen (Züge richtig?).
6. Port nach JS (Lage-Tracking + beam2 + Gegenprobe) in recon-engine3.js, Browser-Test, App v287 (admin-only), wenn besser.
7. Timer-Ziffern lesen (t1: großer Bildschirm-Timer, t3/t2: Stackmat).
8. t2 (klein, unscharf).
9. Slices/Wide-Moves/Ganzwürfel-Drehungen in beam2.

## Log
- 2026-12-29 03:05: Endlagen-Finder mit KI-Rangfolge + Rest-Training auf echten Daten (det_real_v1): gelöste Seite fair 3/3 statt 1/3. Labels t1/t2 ergänzt (faces_t1/2.json, end_poses t2). App noch nicht geändert (ganzer Lauf noch nicht gemessen).
- 2026-12-29 01:30: t1 Endlage von Hand, Rückwärts-Tracking getestet (s. Erkenntnisse). pose.refine_wide + real_track.py ergänzt.
- 2026-12-28 23:45: Trainingspaket ins Repo gelegt (ki/), Aufgabenliste erstellt.
