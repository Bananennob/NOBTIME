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
- Zähler (nach jedem Lauf hochzählen): Läufe erledigt = 0 von 5
