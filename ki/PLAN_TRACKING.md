# Plan: Würfel perfekt verfolgen, Punkt auf jedem Sticker (5 Stunden, ab 29.12. 09:20)

Anlass (Nutzer, 29.12. 09:10): Vergleich mit der App eines Kollegen (solvotimer: 3D-Würfel, jeder Zug je Schritt, Zeiten je Schritt)
und einer Bildschirmaufnahme unserer App v288 (Video "Slow turning sub-10": Eckmarken nur auf einer Seite, springen, "Züge nicht erkannt, 32 %").
Die beiden Videos liegen NICHT im Repo (nur im Chat hochgeladen).
Auftrag: ERST den Würfel richtig tracken (wo er ist, perfekt), DANN auf jeden sichtbaren Sticker einen Punkt. Züge erst danach.

## Ziel und Messgröße
- Pro Frame: Lage des ganzen Würfels (vorderste Ecke + 3 Kanten) und ein Punkt auf JEDEM sichtbaren Sticker (2-3 Seiten, bis 27 Punkte), jeder Punkt mit Farbe.
- Gemessen gegen Hand-Labels: Punktfehler je Sticker in Stickerbreiten. "Perfekt" = Punkt < 0.3 Sticker von der Stickermitte.
- Ziel: in >= 95 % der Frames alle sichtbaren Stickerpunkte < 0.3 Sticker, auf t1, t3 und s1.
- Stand 29.12. 09:00: Oberseite (9 Punkte) nahe in t3 ca. 97/123 Frames, s1 nur 21/69 (meist 0.5-1 Sticker versetzt), 3 Seiten gar nicht.

## Stunde 1: Labels mit 3 Seiten + Messwerkzeug
- Werkzeug `code/tstick.js`: Engine-Punkte (alle Sticker) je Frame gegen Labels -> Anteil Frames "alle Punkte < 0.3", mittlerer Fehler, Prüfbild mit Punkten.
- Labels 3 Seiten (Ecke P + Kantenenden, 8 Zahlen wie pose.py) für jeden 3. Frame in t3, s1 (ok-Frames), t1: Start aus gt-Gitter der Oberseite (gt_t3, gt_s1r) bzw. Hand, die 2 Seitenflächen aus Fugen/Farbflecken einrasten (wie refine_s1.js), jedes Ergebnis per Prüfbild ansehen, Falsche verwerfen. Datei `labels/cube3_<video>.json`.
- Das Rohvideo "Slow turning sub-10" fehlt; als offene Frage an den Nutzer in PROGRESS notieren (Rohvideo nach ki/videos legen).

## Stunde 2: Sticker finden ohne Gitter (Farbflecken)
- Farben mit hueCal (je Video kalibriert) + Klasse -2; zusammenhängende Flecken in Stickergröße (Fläche, Füllgrad, annähernd Viereck) -> Fleckmitten.
- Seiten = Gruppen von Fleckmitten auf einem Parallelogramm-Gitter (RANSAC: 3 Flecken -> Gitter, zählen wie viele weitere passen). Weiße Mitte mit Logo als Anker.
- Messen: Anteil gelabelter Sticker mit einem Fleck < 0.3 Sticker (Trefferquote) und falsche Flecken auf Händen/Matte.

## Stunde 3: Würfel-Lage aus den Seiten + Verfolgung
- Aus 2-3 gefundenen Seiten-Gittern die Würfel-Lage bauen (gemeinsame Ecke, Kanten gleich lang, rechtwinklig in 3D); daraus alle 27 Punkte.
- Verfolgung: Kandidaten je Frame, Viterbi mit Glätte (kein Springen), Neu-Suche wenn verloren. Start am gelösten Ende (findSolvedFace, 3/3 richtig).
- Messen mit tstick.js. Ziel: s1 und t3 >= 80 % Frames alle Punkte < 0.3.

## Stunde 4: In die App (nur Admin)
- Port nach recon-engine3.js (Tracker liefert je Frame pts: [{x,y,c}] bis 27), Overlay zeigt einen Punkt in Stickerfarbe auf jedem Sticker statt der Eckmarken, Schalter T('Punkte','Dots').
- Nur wenn tstick-Werte besser als v288. Build hochzählen, Syntax-Check, Browser-Test, push, grüner Check.

## Stunde 5: Züge aus allen sichtbaren Stickern
- beamReadings/obsScore mit allen sichtbaren Seiten (27 statt 9 Sticker) -> messen: oben_exakt t3/s1, Übereinstimmung t1, gelöst ja/nein.
- Anzeige wie beim Kollegen vorbereiten (Schritte Kreuz/F2L-Paare/OLL/PLL mit Zeiten, 3D-Würfel) als nächste Aufgabe notieren.

## Regeln
- Jede Stunde: messen, ehrliche Zahlen in PROGRESS.md (Abschnitt + Log-Zeile mit Uhrzeit), committen, pushen. App nur wenn messbar besser.
- Läuft eine Stunde schief: Ursache notieren, nächster Ansatz, weiter.
- Zähler (nach jedem Lauf hochzählen): Läufe erledigt = 5 von 5

## Ergebnisse je Stunde
- Stunde 1 (29.12. 10:46-11:00): erledigt. Labels `labels/cube3_t3.json` (41 Frames, 35 Oberseite ok, 21 mit Seiten), `cube3_s1.json` (69/69/57), `cube3_t1.json` (15 Frames, Hand, davon nur 2 im Solve). Messwerkzeug `code/tstick.js` (+ Prüfbild `code/vis_stick.py`). Basis App v288: alle Punkte < 0.3 in t3 2.9 %, s1 0 %, t1 46.7 % der Frames; Oberseite allein t3 5.7 %, s1 4.3 %; Seiten 0 (Engine liefert keine). Die dritte Kante automatisch einzurasten klappt nur mit der Annahme "Tiefenachse fast senkrecht nach unten" (Kamera oben-vorne), Seitenlabels daher grob (ca. 0.2 Sticker). "Slow turning sub-10" steht im Bild von t1 -> Rohvideo ist vermutlich t1.
- Stunde 2 (29.12. 11:46-12:10): erledigt. Fleckfinder `code/blobs.py` (Standard mode seg) + Prüfbild `code/vis_blobs.py` (Bilder `labels/blobs_t3_h2.jpg`, `labels/blobs_s1_h2.jpg`). Oberseiten-Sticker mit Fleck < 0.3 Sticker: t3 0.489 (0.562 gegen nachgezogene Labels), s1 0.787, t1 0.704; alle 9 in einem Frame: t3 0, s1 0.275, t1 0.20; Seiten t3 0.32. Vorher (App v288, Gitter): t3 0.324, s1 0.150, t1 0.585, Seiten 0. Schwach: Weiß (0.39 t3 / 0.52 s1), ~100 falsche Flecken je Frame. Labels: s1- und t1-Seiten verworfen (lagen auf Fingern/über der Oberseite), t3-Oberseite in 12 Frames nachgezogen (`code/fix_top_blobs.py`, Prüfbild `labels/cube3_t3_fix_h2.jpg`). App unverändert.
- Stunde 3 (29.12. 12:46-13:10): erledigt, Ziel verfehlt. `code/grid3.py` (Flecken + Hautfilter -> RANSAC-3x3-Gitter mit Innen-Ausreißer-Strafe -> Viterbi; Seiten per Richtungssuche). Oberseite alle 9 < 0.3: t3 0.452 (v288 0.065), s1 0.507 (0.043), t1 0.667 (0.467); alle_ok t3 0.290, s1 0.507, t1 0.667; Seitenpunkte t3 0.20. Ziel 80 % nicht erreicht: richtiger Kandidat fehlt bei weißen Seiten/verwischten Frames (Orakel t3 16/35, s1 39/69). Optischer Fluss getestet: schlechter. t3-Labels 45/66/114/120 verworfen (falsch). Prüfbilder `labels/grid3_t3_h3.jpg`, `labels/grid3_s1_h3.jpg`. App unverändert.
- Stunde 4 (29.12. 13:46-14:15): erledigt. grid3 nach JS portiert (`code/grid3.js`, ohne optischen Fluss), in der Engine (Flecken je Frame in `frame()`, Viterbi + Seiten in `finishRun`, je Frame `track[i].pts`), Ansicht zeigt Punkte in Stickerfarbe, Schalter T('Punkte','Dots') (Standard an, Overlay-Knopf schaltet alles aus). App v289. Gemessen wie die App (24 Proben, cal, Node `code/tdots.js` und google-chrome-Worker gleich): Oberseite alle 9 < 0.3 t3 0.419 (v288 0.065), s1 0.493 (0.043), t1 0.600 (0.467); alle_ok t3 0.290, s1 0.493, t1 0.600. Züge/fit unverändert (t3 fit 0.47, 29 Züge). Kosten: ca. 0.5 s mehr je Frame (Engine-Lauf t3 in Chrome 148 s). Prüfbild `labels/dots_t3_h4.jpg`.
- Stunde 5 (29.12. 14:46-15:15): erledigt, App unverändert. Lesungen der Oberseite an der grid3-Lage statt nur am Engine-Gitter (Option `g3r` in finishRun, Werkzeuge `code/cachetrk.js`, `code/tmoves.js`, `code/treads.js`). Fleckfarben allein schlechter (t3 falsch 0.21 statt 0.12); Engine-Farbklassen an der grid3-Lage, nur wenn beide Lagen übereinstimmen (cmn): t3 Lesungen richtig 0.650 -> 0.675, falsch 0.124 -> 0.112. Ganze Suche: t3 exakt 0.431 -> 0.415 (Strahl 3000), 0.488 (Strahl 4000), mit Scramble 0.187 -> 0.317; s1 0.139 gleich; t1 fit 0.385 -> 0.383, mit Strahl 4000 0.408 -> 0.195. Nicht messbar besser -> nicht in die App. Seitenpunkte noch nicht in der Zugsuche (nächste Aufgabe in PROGRESS.md, 0a). Ziel 95 % Punkte < 0.3 nicht erreicht (Stand v289: t3 0.42, s1 0.49, t1 0.60).
