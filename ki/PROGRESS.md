# KI-Training NOBTIME Reconstruct – Fortschritt

Auftrag: siehe `ki/PROMPT.md`. Jeder Lauf: `sh ki/setup.sh`, dann diese Datei lesen, die oberste offene Aufgabe machen,
Ergebnisse unten eintragen, neue Aufgaben ergänzen, committen und pushen (nur `ki/`, App nur wenn messbar besser).

## Morgen-Bericht Nacht 2 (30.12.2026, Stand 05:05)
Ehrlicher Stand: KEINE der 7 Phasen ist erfüllt. Die Nacht ist bei Phase 1 (Würfel dauerhaft tracken) stehen geblieben; die Reihenfolge ist Pflicht, darum wurden Phase 2-6 nicht bearbeitet, nur ihr Ausgangswert gemessen.

Phase 1 – Würfelmitte (Werkzeug `code/p1/tcube.js`, Mitte < 0.3 Sticker | daneben >= 1.5 | fehlt | mittl. Fehler; Ziel >= 0.95 und 0 daneben):
| Video | Abend (v289) | jetzt (App v292) | erfüllt? |
|---|---|---|---|
| t3 (31 gelabelte Frames) | 0.516 / 8 / 0 / 0.80 | 0.839 / 0 / 0 / 0.19 | nein (5 Frames 0.3-1.0 daneben: 36, 60, 63, 87, 105) |
| s1 (69) | 0.623 / 4 / 2 / 0.45 | 0.667 / 3 / 2 / 0.39 | nein (12, 39, 40, 93/94, 101, 105-118, 127) |
| t1 (15) | 0.733 / 1 / 0 / 0.42 | 0.933 / 0 / 0 / 0.12 | nein (Frame 3: 0.63) |
| t2 | keine Phase-1-Labels | nicht messbar | - |
Hinweis: Ein Teil des t3-Gewinns (0.710 -> 0.774) kommt aus 4 korrigierten Labels (Stunde 3), nicht vom Tracker.
Phase 2-6 (Ausgangswerte 00:50, unverändert, nicht bearbeitet): Seiten t3 0 % aller Seiten ok; Punkte Oberseite mittl. Fehler t3 0.35, s1 0.58, t1 0.42 (Ziel < 0.25); Layer-Bewegung kein Werkzeug; Farben an den Punkten t3 0.650, s1 0.342; Züge oben_exakt t3 0.431, s1 0.139, kein Video gelöst.

Live in der App: Build v292 (seit 03:00, Worker recon-engine.js?v=8): Fusion G3.fuse (grid3-Flecken + Engine-Logo-Gitter in 3 Größen + Hintergrund-Strafe + weiße Oberseite), gelöste Endseite als Kandidat, Ausreißer-Vorhersage (pred), Logo-Kappe als Anker; Schalter "Punkte" zeigt die Punkte je Sticker. Stunde 4 und 5 haben nichts Neues ausgeliefert, weil kein Versuch nirgends schlechter war.

Kontrollbild mit Punkten auf den Stickern: `ki/labels/p1_punkte_morgen_n2.jpg` (Stand v292; rot = Punkte Oberseite, rotes Kreuz = Mitte, magenta = Seitenpunkte, grünes X = Label-Mitte). Reihe 1 t3 21/48 richtig, t3 63 eine Reihe zu tief; Reihe 2 s1 50 richtig, s1 116 (verwischte Drehung) auf dem Schriftzug BANANENNOB = Fehler; Reihe 3 t1 24 und t1 128 (gelöste rote Seite) richtig.

Was die Nacht gelernt hat: Die Kappe (weiße Logo-Mitte) ist in t3 über den blauen Aufdruck und in s1 über die Textur erkennbar, aber die Textursuche verwechselt sie mit schattierten weißen Stickern (Bild `ki/labels/p1_s1_kappenzustand_n2h5.jpg`, s1 92: Kappe richtig in der Mitte, Variante springt auf den weißen Sticker links). Zeitliches Glätten (Zwei-Zustands-Viterbi, Stunde 5) unterdrückt einzelne Fehlsprünge (t1), löst das aber nicht.

Nächste Schritte (Phase 1, in dieser Reihenfolge):
1. Kappen-Erkenner lernen statt Schwellen: Bildstücke an den Label-Mitten (Kappe ja/nein, weiße Nachbarsticker als Negative) aus t3/s1, kleiner Klassifikator auf echten Bildern (Auftrag: gelernte Merkmale auf echten Labels). Dann erst Zwei-Zustands-Viterbi wieder messen.
2. Verwischte Drehungen (s1 105-118, t3 87): Lage aus Nachbarframes vorhersagen und als pred markieren statt Gitter auf Schriftzug/Hand.
3. Labels ergänzen: s1-Ende 140-172, t1-Solve, t2 (Abnahme verlangt alle gelabelten Frames).
4. Erst danach Phase 2 (Seiten als Viereck aus der Würfellage).

## Nacht 2 (30.12.) – Auftrag ki/PROMPT_TRACKING2.md (Phasen 1-7, Reihenfolge Pflicht)

### Ausgangsmesswerte je Phase (00:50, App v289 = grid3.js-Verfolgung)
- Phase 1 Würfel (Werkzeug `code/p1/tcube.js`: Mitte der Oberseite gegen Labels cube3_<v>.json, top_ok-Frames; ok < 0.3 Sticker, "daneben" >= 1.5 Sticker, "fehlt" = kein Ergebnis): 
  t3 0.516 (31 Frames, 8 daneben), s1 0.623 (69, 4 daneben, 2 fehlen), t1 0.733 (15, 1 daneben). Ziel 0.95 und 0 daneben -> NICHT erfüllt.
- Phase 2 Seiten (Ecken jeder sichtbaren Seite < 0.3, Ziel 90 %): nur t3 hat verlässliche Seitenlabels; v289 seiten_alle_ok t3 0 (Stunde 4). Nicht erfüllt.
- Phase 3 Punkte (mittl. Fehler < 0.25, < 5 % ohne Punkt): v289 Oberseite mittl. Fehler t3 0.85, s1 0.61, t1 0.44. Nicht erfüllt.
- Phase 4 Layer-Bewegung: noch kein Werkzeug (Ziel 90 % Züge zur richtigen Zeit). Nicht erfüllt.
- Phase 5 Farben an den Punkten: Lesungen Oberseite richtig t3 0.650, s1 0.342 (treads.js). Nicht erfüllt.
- Phase 6 Züge: oben_exakt t3 0.431, s1 0.139; kein Video gelöst. Nicht erfüllt.
- Phase 7 App: v289 live (Punkte je Sticker, Schalter Punkte). Seit 01:20 v290 (Phase-1-Fusion), 02:10 v291, 03:00 v292 (Logo-Kappe).
- Stand Phase 1 nach Stunde 3 (v292, t3-Labels in 4 Frames korrigiert): t3 0.839 / 0, s1 0.667 / 3 / 2 fehlen, t1 0.933 / 0. Nicht erfüllt.
- Stand Phase 1 nach Stunde 4 (04:20, App v292 unverändert): gleich, drei Versuche verworfen (siehe Log 04:20).
- Stand Phase 1 nach Stunde 5 (05:05, App v292 unverändert): gleich, Zwei-Zustands-Viterbi verworfen (siehe Log 05:05).

### Aufgabenliste nach Phasen
- P1 (neu nach Stunde 4, zuerst): (z1) Kappen-Kandidat (t3: blauer Aufdruck, s1: Textur captex) als eigener Viterbi-Kandidat mit Gittergröße aus den umliegenden Flecken, Zustand "Logo-Seite oben" zeitlich glätten; (z2) s1 Frames 12-58: Logo auf der Nachbarseite darf die Mitte nicht ziehen (Engine-lam aus, wenn die Kappen-Ellipse stark verkürzt ist; Messung mit captex an Label-Lage).
- P1: (a) Hintergrund (ruhende Matte/Schriftzug) als Strafe, (b) Nachbarseite oberhalb als Kandidat (weiße Oberseite ohne Flecken, t3 36-90), (c) Logo-Anker der Engine gegen Versatz um 1 Sticker (s1), (d) gelöste einfarbige Seite am Ende als Kandidat (t1 122-131, keine Fugenflecken), (e) Vorhersage bei Verdeckung (markiert pred), (f) zweiseitiges Verfolgen (vorwärts/rückwärts, Übereinstimmung = sicher), (g) Lage als Würfel (Ecke + 3 Kanten), (h) mehr Labels (t1 Solve, s1 Ende), (i) gelernter Lage-Bewerter auf echten Bildern.
- P2: Seiten als Viereck aus der Würfellage, "zu schmal" markieren; Seitenlabels s1/t1 neu.
- P3: Sticker-Mitte per Flächensuche je Punkt, verdeckt markieren, feste Nummer.
- P4: Lucas-Kanade je Punkt in JS, Layer aus Reihen-/Spaltenbewegung; Werkzeug gegen gt_moves_t3/s1.
- P5: Farbkalibrierung am gelösten Ende, zeitliches Abstimmen.
- P6: Strahlsuche mit Layer-Vorschlägen, rückwärts + Gegenprobe.
- P7: jede messbar bessere Phase in die App.

### Log Nacht 2
- 05:05 Stunde 5 (letzter Lauf, Phase 1): Zwei-Zustands-Viterbi "Kappe oben / andere Seite oben" (Aufgabe z1). Caches neu (mkblobs, cachetrk_opt: s1 208 s, t3 127 s, t1 113 s). Ausgang reproduziert (QS=2, `code/p1/m.sh`): t3 0.839 / 0 / 0 / 0.19, s1 0.667 / 3 / 2 / 0.39, t1 0.933 / 0 / 0 / 0.12.
  Umsetzung (grid3.js, Option ltv=3, alles standardmäßig aus): Kandidaten tragen cap=1, wenn die Textur-Kappe an ihrer Mitte liegt (Pfad schon auf der Kappe oder verschobener Kappen-Kandidat); Viterbi-Übergang kostet wst bei Zustandswechsel. Zusätzlich Torprüfung ltg (Zellen Fleck oder weiß) und zeitliche Bestätigung ltn (Kappe in Nachbarframes an gleicher Stelle, ltcd 0.4 Sticker/Frame).
  Messung (t3 | s1 | t1, Mitte < 0.3 / daneben): wst 0 ltvb 1: 0.774/1 | 0.652/4 | 0.800; wst 1 ltvb 0.5: 0.839/1 | 0.638/4 | 0.933; wst 2 ltvb 1: 0.839/1 | 0.623/4 | 0.933; wst 3: 0.806/1 | 0.609/4 | 0.933; mit ltg 7: 0.774-0.806 | 0.580 | 0.933; ltn 1/2 (wst 2): 0.806/0 | 0.580-0.609/3 | 0.933; ltn 2 wst 1: 0.839/0 | 0.623/3 | 0.867; ltn 2 wst 0: 0.806 | 0.652 | 0.867; ltn 2 ltvb 2: t1 0.467. Erste Version hatte versehentlich auch die Textur-Kappe in logoCap an (ltx), ähnliche Zahlen (s1 0.58-0.638).
  Ergebnis: nirgends besser, s1 immer schlechter -> verworfen, App bleibt v292. Standard nachgeprüft byte-gleich mit dem Stand vor der Stunde (t3/s1/t1). Die Wechselstrafe wirkt (t1 0.800 -> 0.933 gegenüber ohne Strafe), aber s1 Einzelframes: besser 93 (0.88 -> 0.09), 94 (1.1 -> 0.22), 101 (1.26 -> 0.45), 119; schlechter 13/14 (0.06 -> 1.06, Kappe auf Nachbarseite), 92/96/97 (0.03 -> 0.9-1.2: Textur-Kappe auf schattiertem weißem Sticker neben der echten Kappe). Bild `labels/p1_s1_kappenzustand_n2h5.jpg` (oben v292, unten Variante; s1 13, 92, 93, 101).
  Folgerung: Engpass ist der Kappen-Erkenner selbst (Schwellen auf Textur trennen Kappe und schattierte weiße Sticker nicht). Nächster Schritt: gelernter Kappen-Erkenner auf echten Bildstücken, siehe Morgen-Bericht.
  Kontrollbild Morgen-Bericht: `labels/p1_punkte_morgen_n2.jpg`. Messskript `code/p1/m.sh <tag> '<FO-json>'` (ftq QS=2 + tcube für t3/s1/t1, Caches in /home/claude/p1).
- 04:20 Stunde 4 (Phase 1): drei Ansätze gegen "Gitter 1 Sticker daneben" in s1, alle gemessen, KEINER übernommen. App bleibt v292. Neue Optionen in grid3.js sind alle aus (Standard nachgeprüft byte-gleich auf t3/s1/t1).
  Caches neu erzeugt (Container leer, 2 Kerne: cachetrk t3 429 s, s1 556 s, t1 402 s). Ausgang reproduziert (tcube, QS=2): t3 0.839 / 0 / 0 / 0.19, s1 0.667 / 3 / 2 / 0.39, t1 0.933 / 0 / 0 / 0.12. s1 schlechte Frames jetzt: 12 (1.36), 39 (2.51), 40 (1.02), 93/94 (0.9-1.1), 101 (1.26), 105-108 (0.9-1.8), 109/112 fehlen, 115-118 (1.1-3.9), 127 (0.88).
  (1) nlf = Logo auf Nachbarseite: gibt es ein fast quadratisches volles Gitter mit Mittelfleck und liegt das Engine-Logo 1.3-3 Sticker außerhalb, fällt die Logo-Strafe weg. s1 unverändert 0.667, t3 0.839 -> 0.774-0.806. Ursache (code/p1/dbgfuse.js): in s1 39 gewinnt ohne Strafe der verkürzte Oben-Kandidat (upC) auf der Logo-Seite; das richtige Gitter hat nur n=7 und Seitenverhältnis 0.77 (Perspektive).
  (2) wr = Verkürzung bestrafen (wr*max(0, 0.9 - kurze/lange Kante)): wr 2: s1 0.652, wr 3: 0.652, wr 4: 0.681, wr 5: 0.652 / 6 daneben, wr 8: 0.652 / 6. t3/t1 gleich. Nicht monoton -> Rauschen, verworfen.
  (3) Kappe ohne blauen Aufdruck. Messung an den Labels (code/p1/captex.js): in s1 ab Frame 68 ist die Oberseite die Logo-Seite, aber der Aufdruck ist blass: Anteil "blau" an der Kappe p = 0.00-0.11 (t3: 0.3-0.8). Darum greift logoCap in s1 nie. Weiß-Scheibe + Ring trennt NICHT (Ring um die Kappe ist auch weiß, code/p1/capsep.js). Textur innen trennt dagegen gut: (Median - 10%-Quantil der Helligkeit)/3 an der Kappe 8-54 (44/46 >= 10), an weißen Nachbarstickern 0-7 (2 von ~120 darüber); dunkelstes 10 % an der Kappe 165-226 (nicht schwarz, Fugen schon).
      Eingebaut als Rückfall texCap in logoCap (Option ltx, ltl, ltr, ltm, ltb). Ergebnis: findet die Kappe, aber oft die auf der FALSCHEN Seite: s1 12-58 (Mitte = blauer Sticker, Logo sichtbar auf der Nachbarseite) springen von 0.05 auf 1.1; t1 springt von der gelben Mitte auf schattierte weiße Sticker (0.933 -> 0.4). Mit Sperren (Engine liest farbige Mitte; Farbfleck an der Mitte; Sprung >= 0.6 Sticker) t1 wieder 0.933, s1 0.667 / 4 daneben (93, 105, 108, 127 besser, andere schlechter), t3 0.806 -> verworfen.
      Weite Kappensuche (lgr, 5 Sticker, nur bei schwachem Gitter): verschiebt nur richtige Frames weg (t3 0.806 / 2-4 daneben, s1 0.565-0.667) -> verworfen.
  Bilder: labels/p1_s1_105_n2h4.jpg (s1 105-118: grüner Kreis = Label auf der Kappe, rot = Punkte, gelb = Engine-Logo; Kappe klar sichtbar, Gitter 1-4 Sticker daneben, 116 auf dem Schriftzug), labels/p1_texcap_n2h4.jpg (rot = v292, magenta = mit Textur-Kappe, grün = Label; oben t1: Sprung auf weißen Sticker, unten s1: richtig).
  Stand Phase 1 unverändert (App v292): t3 0.839 / 0 / 0, s1 0.667 / 3 / 2, t1 0.933 / 0 / 0. Ziel 0.95 und 0 daneben -> NICHT erfüllt.
  (4) 04:24 Nachtrag z1 einfach: Textur-Kappe als zusätzlicher Viterbi-Kandidat (Pfad-Gitter dorthin verschoben + snap, n = Treffer + ltvb), Option ltv=2: ltvb 0.5: t3 0.806 / 1, s1 0.652 / 4, t1 0.867; ltvb 1: t3 0.806, s1 0.652, t1 0.800; ltvb 2: t3 0.806, s1 0.681 / 3, t1 0.533 -> verworfen. Ursache wie (3): Kandidat ohne Seitenentscheidung (t1 weiße schattierte Sticker, s1 12-58 Kappe auf der Nachbarseite).
  Folgerung: Die Kappe (Logo-Mitte) ist jetzt in BEIDEN Videos erkennbar (t3 blauer Aufdruck, s1 Textur). Das Problem ist die Frage, welche Seite oben ist. Nächster Versuch: Entscheidung nicht pro Frame, sondern über die Zeit (Viterbi mit zwei Zuständen "Logo-Seite oben" / "andere Seite oben", Wechsel nur bei Würfeldrehung); Kappe als Kandidat mit eigener Gittergröße aus den Nachbarflecken, nicht als Nachschieben.
- 03:00 Stunde 3 (Phase 1): Logo-Kappe als Anker + t3-Labels geprüft. App v292.
  Caches neu erzeugt (Container leer): `code/p1/mkblobs.js`, `code/p1/cachetrk_opt.js` -> /home/claude/p1 (t3 124 s, s1 194 s, t1 100 s). Ausgang wie App (ftq.js mit QS=2): t3 0.710 / 0 / 0, s1 0.667 / 3 / 2, t1 0.933 / 0 / 0 (= v291). Achtung: ftq.js mit Standard QS=4 gibt s1 0.652 / 6 / 2, App-Maß ist QS=2.
  (1) Label-Prüfung t3 (Werkzeug `code/p1/gridz.py`: 4x-Zoom mit 10-px-Gitter, ohne Tracker-Bild): Mitte der Logo-Kappe (Logo sitzt physisch auf der weißen Mittelkappe) in 21 Frames mit weißer Oberseite von Hand abgelesen. 17 Frames passen zum Label (< 0.2 Sticker), 4 Labels waren falsch: 60 (0.36), 72 (0.27), 81 (0.74), 105 (0.88 Sticker). Korrigiert in `labels/cube3_t3.json` (Feld c_alt_n2h3 = alt, Gitter nur verschoben, Drehung in 81/105 nicht neu abgelesen). Alte Labels: /home/claude/p1/cube3_t3_vor_h3.json bzw. git. Bild `labels/p1_t3_labelfix_n2h3.jpg`. Allein dadurch t3 0.710 -> 0.774 (gleicher Tracker) – das ist KEINE Tracker-Verbesserung.
  (2) Logo-Kappe als Anker (`G3.logoCap` in grid3.js, Option lc, Prototyp `code/p1/logocap.js`): nach der Fusion wird im Umkreis 0.6 Sticker (mit Engine-Logo lv >= 0.4) bzw. 0.8 Sticker (ohne, strengere Schwelle) die weiße Kappe mit blauem Aufdruck gesucht und die Mitte auf den Aufdruck-Schwerpunkt gesetzt, ganzes Gitter verschoben. Wichtig: Aufdruck darf den Ring um die Kappe nicht berühren (lrmax 0.08), sonst rastet es in s1 auf der Kante zu einem blassblauen Nachbarsticker ein (s1 80/85/90/125 waren damit 0.7 daneben, s1 0.652 -> 0.594).
  Messung (tcube, Mitte < 0.3 / daneben / fehlt / mittl.), QS=2 wie App: t3 neue Labels 0.774 / 0 / 0 / 0.23 -> 0.839 / 0 / 0 / 0.19; t3 alte Labels 0.710 -> 0.774; s1 0.667 / 3 / 2 -> gleich; t1 0.933 / 0 -> gleich. Punkte (tstick, QS=4) t3 Oberseite alle 9 0.516 -> 0.548, Punkte oben 0.652 -> 0.688, Seite 0.438 -> 0.457; s1/t1 gleich. Bild `labels/p1_t3_logokappe_n2h3.jpg` (rot = Punkte, grün = Label, gelb = Engine-Logo): 24, 57, 72, 81, 105 jetzt mit Mitte auf der Kappe.
  Ausprobiert, schlechter: Suchradius 0.9 (t3 0.806-0.839), Kreisradius rp 0.25 (72 springt), Aufdruck auch außerhalb als Weiß (s1 schlechter), Suche ohne Logo bis 1.1-1.3 Sticker (s1 0.638 bzw. keine Wirkung auf t3 63).
  App v292 (Worker recon-engine.js?v=8, sw nobtime-v292): Browser-Test google-chrome t3 123/123 Frames mit Punkten, 29 Züge, fit 0.47 (gleich wie v291, Zugsuche unberührt), 140 s; Mitte aus dem Browser 0.839 / 0 daneben (alte Labels 0.774) = Node. index.html zeigt v292, Syntax-Check aller Scripts ok (index.html 77 Blöcke, recon-view, recon-engine.js, sw.js). Bekannte Testumgebungs-Fehler: "0" (gesperrte externe Quellen), 404 favicon im Testserver.
  Stand Phase 1 (App v292): t3 0.839 / 0 / 0, s1 0.667 / 3 / 2, t1 0.933 / 0 / 0. Ziel 0.95 und 0 daneben -> NICHT erfüllt.
  Diagnose s1 danach (Bild `labels/p1_s1_logonachbar_n2h3.jpg`, rot = Punkte, grün = Label, gelb = Engine-Logo): in 39/40 sitzt das Logo auf der NACHBARSEITE (weiße Seite oben, nur als Streifen sichtbar); der Engine-Logo-Anker (lam-Strafe in G3.fuse) zieht das Gitter 1 Reihe dorthin. 12: Inspektion, Würfel schräg, Gitter 1 Sticker versetzt. 113-118: Drehung verwischt. Erste Idee für (a): Logo-Anker und logoCap nur, wenn die Kappe als volle Scheibe erscheint (nicht verkürzt, Weiß rundum innerhalb der Seite), sonst kein lam.
  Nächste Aufgaben Phase 1: (a) s1: 3 daneben (12, 39, 40 Inspektion/Drehung; 113-116 Logo-Bereich) + 2 fehlend (109, 112) – s1-Aufdruck ist blass, Kappe per Weiß-Scheibe statt Aufdruck suchen (Fugensterne um die Kappe, siehe gridz-Bilder); (b) t3 57 (QS=4 1.15) / 63 (1.0, Logo 1 Sticker über der Fusionsmitte, Engine lv 0) / 87 (verwischt): Logo-Suche ohne Engine bis 1.2 Sticker nur mit Weiß-Scheibe + Sternen; (c) logoK-Ersatz je Frame (Stunde 2 (a)); (d) Labels s1-Ende 140-172 und t1-Solve; (e) s1-Labels mit gridz.py stichprobenartig gegen die Kappe prüfen wie in t3.
- 02:23 Stunde 2 Nachtrag: logoK-Ersatz direkt in der Engine versucht (Option logoF, Patch `code/p1/logoF_versuch.patch`, nicht übernommen).
  (i) TK-Suche nur wenn die normale Logo-Suche keinen Peak >= 0.5 hat: s1/t3 exakt unverändert (0.667/3/2, 0.710/0). Ursache: in s1 105-118 findet die normale Suche durchaus Peaks >= 0.5, nur an falscher Stelle; gewählt wird dann ein Gitter ohne Logo (lv 0, Größe 0.57-0.63 der echten). Die Prototyp-Fusion (mergect) gewinnt dagegen über die logoK-Gittergröße (kRun) des ganzen Laufs.
  (ii) TK-Peaks immer zusätzlich (Vereinigung): s1 0.725/3/0 (Punkte 0.665), aber t3 0.710/0 -> 0.645/1 (Punkte 0.609 -> 0.566) -> verworfen.
  Zugsuche (tmoves.js, App-Verfolgung v291-Engine-Pfad): t3 fit 0.471 / 29 Züge / oben_exakt 0.431, s1 0.413 / 46 / 0.139 (unverändert gegenüber v290).
  Folgerung für (a): Der Gewinn in s1 kommt von der Gittergröße. Nächster Versuch: Größe je Frame aus der Logo-Größe des besten TK-Peaks (nicht kRun über den Lauf), nur für Kandidaten an TK-Peaks; t3 darf sich dabei nicht ändern.
- 02:10 Stunde 2 (Phase 1): drei Bausteine, gemessen mit tcube.js (Mitte < 0.3 / daneben / fehlt / mittl. Fehler) und tstick.js (Punkte Oberseite).
  (1) Gelöste einfarbige Endseite als Kandidat in G3.fuse (Option uni/ucen): Engine-Gitter mit 9 gleichen Zellen (q >= 0.9, ohne Logo) wird Kandidat, Mitte = Schwerpunkt der gleichfarbigen Fläche (Radius 2.5 Sticker, Farbabstand < 60). t1: 0.800 / 1 / 0 / 0.37 -> 0.933 / 0 / 0 / 0.12; Frames 122-131 jetzt 0.07-0.13 daneben statt 0.08-3.9. Punkte t1 oben 0.704 -> 0.867 (mittl. 0.42 -> 0.16). t3/s1 unverändert.
  (2) Ausreißer-Vorhersage (Option op=2): springt die Mitte >= 2 Sticker weg, während Vorgänger und Nachfolger sich einig sind, wird die Lage aus den Nachbarn interpoliert und als pred markiert (Punkte ohne Farbe). s1 daneben 4 -> 3 (113), sonst nichts verändert. Schwellen 0.8-1.5 ersetzen zu viele fast richtige Frames (s1 0.725 -> 0.696) -> 2 genommen.
  (3) logoK nur als Ersatz, wo die normale Logo-Suche nichts findet (code/p1/mergect.js, Engine zweimal laufen lassen): s1 0.667 / 4 / 2 -> 0.725 / 2 / 0 (mit (1)+(2)), Punkte s1 0.634 -> 0.660, mittl. 0.58 -> 0.39; t3 unverändert 0.710 / 0 (nur 7 Frames ergänzt), t1 ohne Logo (0 Frames). Noch NICHT in der App: braucht in der Engine eine Rückfall-Suche je Frame (TK nur wenn T keinen Peak > Schwelle liefert), ohne die Gittergröße der Zugsuche zu ändern.
  Ausprobiert ohne Gewinn: Viterbi-Gewichte wsz 8/12, wj 10 (gemischt); Weiß-Ring-Merkmal für die Logo-Mittelkappe (code/p1/logoscore.py): Mitte weiß, aber Nachbarn auf weißer Oberseite ebenso -> trennt nicht.
  App v291 (Engine recon-engine.js?v=7): (1)+(2) in G3.fuse. Browser-Test google-chrome t3: 123/123 Frames mit Punkten, Mitte 0.710 / 0 daneben, 29 Züge, fit 0.47, 146 s = gleich wie v290; index.html zeigt v291, Syntax-Check aller Scripts ok (einziger Treffer ist JSON-LD, kein JS). Bilder: labels/p1_t1_endseite_n2h2.jpg (t1 Ende, grünes X = Label; rote Punkte auf roter Seite schwer sichtbar), labels/p1_s1_logoKmerge_n2h2.jpg.
  Stand Phase 1 nach Stunde 2 (App v291): t3 0.710 / 0 / 0, s1 0.667 / 3 / 2, t1 0.933 / 0 / 0; mit logoK-Ersatz (nur Prototyp) s1 0.725 / 2 / 0. Ziel 0.95 und 0 daneben -> NICHT erfüllt.
  Nächste Aufgaben Phase 1: (a) logoK-Ersatz je Frame in die Engine (recon-engine.js Zeile ~357: TK nur wenn T-Peak < 0.5), Zugsuche vorher/nachher prüfen; (b) s1 12/39/40 (Inspektion, Würfel gedreht, 1.0-2.5 daneben) ansehen; (c) t3 36/57/63/81/87/105: Gitter 0.7-1.15 Sticker zu tief (auf der Vorderseite) bei weißer Oberseite -> Logo-Mittelkappe per Engine-Logo-Vorlage als Anker, wenn lv hoch; (d) s1 117/118 Größe 1.5x zu groß -> Größen-Prior aus Nachbarframes; (e) Labels s1-Ende 140-172 und t1-Solve.
- 00:47 Start Stunde 1. Ausgangswerte oben. Flecken je Video zwischengespeichert (`code/p1/mkblobs.js`), Verfolgung darauf in Sekunden (`code/p1/runtrk.js`).
- 01:30 Nachtest logoK (Engine-Logo in 4 Größen, nur als Anker für G3.fuse, `code/p1/cachetrk_opt.js` + `CT=... code/p1/ftq.js`): s1 0.667 -> 0.725, daneben 4+2 fehlend -> 3+0, Fehler 0.42 -> 0.32, Punkte oben mittl. 0.58 -> 0.42; ABER t3 0.710 -> 0.645, daneben 0 -> 2, Punkte 0.35 -> 0.44. Gemischt -> nicht in die App. Idee: logoK nur dort nutzen, wo das normale Logo fehlt (beide Pfade, je Frame der mit Logo), und ohne Einfluss auf die Zugsuche (logoK verändert sonst die Lesungen, siehe 29.12. 07:30).
- 01:20 Stunde 1 Ende: Phase 1 t3 0.516 -> 0.710 (daneben 8 -> 0), s1 0.623 -> 0.667 (4/2 gleich), t1 0.733 -> 0.800 (1 gleich); Punkte überall besser. App v290 gepusht. Nächste Aufgaben Phase 1 (in dieser Reihenfolge): (1) Logo-Anker in s1 105-118 (Engine-Logo mit logoK in mehreren Größen; Lauf `OPT='{"logoK":[1,1.15,1.3,1.5]}' node code/p1/cachetrk_opt.js s1 ...` abgebrochen, neu starten, ca. 8 min je Video), (2) gelöste einfarbige Seite am Ende als Kandidat (Engine-Endlage TR.end in fuse, rückwärts solange Bild gleich), (3) Gitter auf weißer Oberseite: Größe/Winkel aus den Fugen statt aus dem Engine-Gitter, (4) zweiseitiges Verfolgen (Viterbi vorwärts/rückwärts getrennt bewerten, Übereinstimmung = sicher, sonst pred), (5) Labels: s1-Ende 140-172 und t1-Solve ergänzen (Phase-1-Abnahme verlangt alle gelabelten Frames).
- 01:10 Stunde 1 (Phase 1, Würfel verfolgen): Fusion `G3.fuse` in grid3.js (Prototyp `code/p1/ftrack.js`, Node-Test der App-Version `code/p1/ftq.js`).

### Phase 1 – Messungen Stunde 1 (tcube.js: Mitte < 0.3 | daneben >= 1.5 | fehlt | mittl. Fehler; Labels t3 31, s1 69, t1 15 Frames)
Ursachen gesehen (Bilder `labels/p1_t3_seitenfehler_n2.jpg`, `labels/p1_s1_versatz_n2.jpg`): (1) t3 36-90 weiße Oberseite ohne Flecken -> Gitter rastet auf der bunten Vorderseite ein (1.6-2.7 daneben); (2) s1 oft genau 1 Sticker versetzt (Logo-Mitte liefert keinen Fleck); (3) s1 101/114/160 Gitter auf dem weißen Schriftzug BANANENNOB der Matte, 160 sogar neben dem gelösten Würfel; (4) t1 Ende: gelöste einfarbige rote Seite ohne Fugenflecken.
| Variante | t3 | s1 | t1 |
|---|---|---|---|
| v289 grid3 (Ausgang) | 0.516 / 8 / 0 / 0.80 | 0.623 / 4 / 2 / 0.45 | 0.733 / 1 / 0 / 0.42 |
| Weiß-Zellen zählen überall (wtrack) | 0.129 / 6 | 0.029 / 62 | 0.200 / 4 | -> verworfen (Schriftzug, Hände) |
| Logo-Weiß-Bonus | 0.484 | 0.580 | 0.733 | -> verworfen: Logo-Mitte ist nicht weiß (dunkler Aufdruck) |
| Zeitlicher Median-Filter (smooth.js) | 0.516 / 8 | 0.623 / 2 / 2 / 0.38 | 0.733 / 1 | kaum Wirkung |
| Oben-Nachbarseite als Kandidat (utrack) | 0.548 / 6 | 0.580 / 9 | 0.733 / 1 | s1 schlechter (Schriftzug) |
| Hintergrund-Median-Strafe 0.6 (btrack) | 0.516 / 8 | 0.623 / 4 / 2 / 0.43 | 0.800 / 1 / 0 / 0.37 | Gitter auf Hintergrund t1 13 -> 2 Frames |
| Hintergrund + Oben-Kandidat | 0.548 / 6 | 0.623 / 4 | 0.800 / 1 | s1 101/114/160 jetzt auf dem Würfel |
| Engine-Pfad allein (Logo-Anker, cachetrk) | 0.452 / 0 / 0 / 0.41 | 0.188 / 9 / 0 / 0.87 | 0.533 / 0 / 0 / 0.25 | nie weit daneben in t3, aber ungenau |
| Fusion (+ Engine-Gitter mit Logo, Abstand zur Logo-Mitte als Strafe, eingerastet an Flecken) | 0.645 / 0 / 0 / 0.31 | 0.652 / 4 / 2 / 0.42 | 0.800 / 1 / 0 / 0.37 |
| + Engine-Gitter in 3 Größen (1, 1.12, 1.25) = **G3.fuse** | **0.710 / 0 / 0 / 0.26** | **0.667 / 4 / 2 / 0.42** | **0.800 / 1 / 0 / 0.37** |
| G3.fuse mit Viertelauflösung (Speicher) | 0.710 / 1 | 0.652 / 6 | 0.800 / 1 | s1 schlechter -> halbe Auflösung genommen |
- Punkte (tstick, Oberseite alle 9 < 0.3 | Punkte < 0.3 | mittl. Fehler), v289 -> G3.fuse: t3 0.419 | 0.470 | 0.85 -> 0.516 | 0.609 | 0.35; s1 0.493 | 0.607 | 0.61 -> 0.507 | 0.634 | 0.58; t1 0.600 | 0.681 | 0.44 -> 0.600 | 0.704 | 0.42. Seiten t3 Punkte 0.179 -> 0.395.
- Ausprobiert ohne Gewinn: verschobene Kandidaten +-1 Sticker (s1 105-118 werden falsch gewählt), Vorhersage fehlender Frames aus Nachbarn (die 2 s1-Frames 109/112 liegen dann daneben statt zu fehlen; Option `fill`, aus).
- App v290 (01:20): G3.fuse in der Engine (Frames in halber Auflösung im Worker gespeichert, Fusion in finishRun, Rückfall G3.track). Wie in der App gemessen (tdots.js, 24 Proben, cal): t3 0.710 / 0 / 0 / 0.26, s1 0.667 / 4 / 2 / 0.42, t1 0.800 / 1 / 0 / 0.37 = gleich wie Prototyp; Frames mit Punkten t3 123/123 (vorher 121), s1 171/173; Züge unverändert (t3 fit 0.47 / 29 Züge, s1 0.41 / 46, t1 0.38 / 89). Browser-Test google-chrome (Worker recon-engine.js?v=6, t3): 123/123 Frames mit Punkten, Mitte 0.710 / 0 daneben, 29 Züge, 147 s, gleich wie Node. Syntax-Check aller Scripts ok. Seitenfehler "0" beim Laden besteht schon in v289 (gesperrte externe Quellen in der Testumgebung). Kontrollbilder `labels/p1_t3_app_v290.jpg`, `labels/p1_s1_app_v290.jpg` (rot = Punkte Oberseite, magenta = Seitenpunkte, grünes X = Label-Mitte).
- Phase 1 ist damit NICHT erfüllt (Ziel 0.95 und 0 daneben). Rest: s1 105-118 (Engine findet dort kein Logo -> kein Anker; Versatz 1 Sticker), s1 12/39/40 (Inspektion/Drehung), t3 Gitter auf der weißen Oberseite zu klein/gedreht, t1 Ende 131 (gelöste Seite).

## Morgen-Bericht (29.12.2026, Stand 07:35)
Ehrlicher Stand: Kein Video wird bisher fehlerfrei rekonstruiert. Die App läuft weiter mit Build v287 (admin-only Reconstruct, Engine + det_real_v1); heute Nacht wurde nichts Neues ausgeliefert, weil keine Änderung im ganzen Lauf über alle Videos messbar besser war.

Echte Messwerte je Video (App-Engine v287, `oben_exakt` = Anteil Frames mit exakt richtiger Oberseite gegen Hand-Rekonstruktion; "fit" = Anteil gut sichtbarer Frames, die der gefundene Zugweg erklärt):
- t1 (von vorne, 132 Frames): fit 0.44 (gemessen 03:23, heute nicht neu gemessen), nicht gelöst, Scramble nicht gefunden, Züge nicht prüfbar (keine Hand-Züge). Zeit: Timer wird noch nicht gelesen.
- t2 (seitlich, klein, 97 Frames): fit 0.40 (gemessen 03:23), nicht gelöst, Scramble nicht gefunden. Zeit: nicht gelesen.
- t3 (von oben, 123 Frames, Lösung bekannt): mit vorgegebenem Scramble oben_exakt 0.504 (heute reproduziert), fit 0.48, 37 Züge statt 43, Endzustand nicht gelöst; ohne Scramble 0.350, Scramble nicht gefunden. Echte Zeit 9.786 s, Engine liest keine Zeit.
- s1 (von oben, Prüfvideo mit Hand-Rekonstruktion, 55 Züge): oben_exakt 0.139, fit 0.37 (gemessen 05:23), nicht gelöst, Scramble nicht gefunden.
- Künstliche Solves (Stand 28.12.): 4/8 exakt mit selbst verfolgter Lage und vorgegebenem Start, 0/8 voll automatisch.

Was heute Nacht verbessert wurde (alle Läufe 00:00-07:35):
- Endlage (gelöste Seite am Ende) fair 3/3 statt 1/3; Farbklasse "Weiß-oder-Blau unsicher" -> t3 oben_exakt 0.187 -> 0.504 mit Scramble (das ist v287, live).
- Echte Züge für t3 und s1 als Prüf-Labels; Diagnose: der echte Zugweg erklärt nur 41 % der t3-Frames -> Lesungen sind der Engpass, nicht die Suche.
- s1-Gitter eingerastet (69 geprüfte Frames); Farbkalibrierung je Video (hueCal, Option).
- Letzter Lauf: Ursache des s1-Versatzes gefunden: Die Engine nimmt die Stickergröße vom gelösten Würfel auf der Matte (28 px), im Solve ist der Würfel näher an der Kamera (37 px). Mit zu kleinem Gitter rastet sie auf eine Ecke zwischen 4 Stickern ein (Versatz 0.5/0.5 Sticker). Neue Option logoK (Logo-Vorlagen in 4 Größen): Lage nahe auf s1 21 -> 37 von 69 Frames, t3 97 -> 100 von 123 (Sticker richtig t3 6.56 -> 6.53/9). Ganze Läufe gemischt (siehe Messwerte 07:30) -> nicht in die App.
- Bild: `ki/labels/s1_versatz_alt.png` (grün = wahre Lage, lila = Engine vorher, Mitte auf der Stickerecke) und `ki/labels/s1_versatz_logoK.png` (mit logoK: Mitte meist auf dem Logo, Gitter aber noch zu klein).

Nächste Schritte: (1) Gittergröße an die Logo-Größe binden (fitAt mit engem Bereich um die Logo-Skala), (2) Strahlsuche stabilisieren (fast gleiche Lesungen geben 0.187 statt 0.504 -> Suche ist chaotisch), (3) Farben für Blau/Weiß je Video kalibrieren, (4) Timer-Ziffern lesen.

## Trainingsvideos (ki/videos, 10 fps, 432x768 nach setup.sh in /home/claude/nv)
- t1_front.mov (t1.raw, 132 Frames): Kamera von vorne, Würfel groß in den Händen, Timer am Bildschirm oben (Ziffern groß), am Ende gelöst auf der Matte.
- t2_side.mp4 (t2.raw, 97 Frames): seitlich-schräg, Würfel klein (~10 px Sticker), viel Bewegungsunschärfe.
- s1 = _recon/solve-01.mp4 (s1.raw, 173 Frames, von oben, 55 Züge): Prüfvideo mit Hand-Rekonstruktion; Labels gt_s1.json (Zustände), gt_s1r.json (eingerastetes Gitter, 69 Frames ok).
- t3_top.mp4 (t3.raw, 123 Frames): von oben (= altes Video 2). Lösung bekannt: `ki/gt_t3.json` (Oberseite + Farben je Frame, Scramble, Zeit 9.786).

## Was schon da ist (Code in ki/code, nach setup.sh in /home/claude/ml2)
- `render.py`, `anim.py`: künstliche Würfel/Solve-Videos mit bekannter Lösung und Lage (poses).
- `recon3.py`: Lesen aller 3 sichtbaren Seiten (27 Sticker), `beam2` Strahlsuche (vorwärts / rückwärts vom gelösten Würfel), Farbmodell (`models/col.json`).
- `pose.py`: Lage = Ecke P + 3 Kantenenden (8 Zahlen); `refine_track` (Kanten + Steifheit + Glätte) verfolgt sehr genau (0.05–0.26 Sticker).
- `auto.py`: vollautomatisch (Start suchen am Ende, Ausrichtung aus Mittelfarben, rückwärts verfolgen, Suche). Startsuche ist die Schwachstelle.
- `recon-engine3.js` + `kimodel.js`: App-Engine (nur Oberseite). Seit v287 mit Detektor `models/det_real_v1.json`, gebündelt mit `python3 code/bundle.py models/det_real_v1.json ../recon-engine.js` (Worker-URL in index.html `?v=` hochzählen).
- Messwerkzeuge: `tcolgt.js` (Farben an wahrer Lage, t3 und s1), `tposgt.js` (Lage gegen gt_s1r), `tfull.js` (ganzer Lauf; Env `SCR`=Scramble, `TH`=Farbschwellen JSON, `CAL=1` Farbkalibrierung; bei t3 und s1 zusätzlich `oben_exakt` = Anteil Frames mit exakt richtiger Oberseite gegen gt), `ttrack.js` (Lage je Frame gegen gt t3: Kandidat nahe / Viterbi nahe / Sticker richtig), `tcolor.js` (Farb-Lesung an der wahren Lage), `tend.js` (Endlage; `FAIR=1` nimmt *_ohne_tX-Modelle).

## Messwerte bisher
- Künstliche Solves (8 Stück, 30–79 Grad): mit echter Lage 6/8 exakt ohne Scramble; mit selbst verfolgter Lage (Start vorgegeben) 4/8 exakt; voll automatisch 0/8 (Startsuche).
- Echte Videos, App v286: Übereinstimmung der Züge mit dem Video 29–41 % -> "nicht erkannt".

## Messwerte Lauf 29.12. 14:46-15:15 (Plan Tracking, Stunde 5: Züge aus den grid3-Stickern)
- Neue Werkzeuge: `code/cachetrk.js <video> out.json` (App-Lauf wie tdots.js bis vor die Zugsuche; speichert Gitterpfad, grid3-Verfolgung und die Farbklassenbilder halb aufgelöst als out.cm, ca. 2-3 min), `code/tmoves.js <cache.json>` (nur Zugsuche wie finishRun, Env G3R=Variante, SCR, OPT; oben_exakt/oben_7v9 gegen gt), `code/treads.js <cache.json>` (Lesungen der Oberseite gegen gt je Variante: richtig/falsch/unbekannt).
- Engine: neue Option `g3r` in finishRun (Standard aus = Verhalten v289 unverändert, nachgeprüft: t3 0.431 / fit 0.47 / 29 Züge), Option `keepCm` im Tracker (Farbklassenbild je Frame halb aufgelöst). Varianten:
  rep = Farben der grid3-Flecken als Lesung; mixg = Zellen zusammenführen; cm = Engine-Farbklassen an der grid3-Lage lesen; cmb = bessere von beiden nach score; cmf = nur Lücken füllen; cmn = grid3-Lage nur, wenn sie mit dem Engine-Gitter übereinstimmt (Mitte < 0.5 Sticker).
- Lesungen gegen gt (treads.js), Oberseite richtig / falsch / Frames >= 8 richtig und 0 falsch:
  - t3: alt 0.650 / 0.124 / 41 | rep 0.414 / 0.213 / 14 | mixg 0.637 / 0.193 / 24 | cm 0.528 / 0.150 / 46 | cmb 0.693 / 0.164 / 50 | cmf 0.652 / 0.126 / 41 | cmn 0.675 / 0.112 / 51.
  - s1: alt 0.342 / 0.362 / 23 | rep 0.335 / 0.312 / 16 | cm 0.265 / 0.119 / 16 | cmb 0.364 / 0.371 / 24 | cmn 0.332 / 0.342 / 22. (s1-Lesungen sind in jeder Variante zu 34-36 % falsch.)
  - Befund: Die Fleckfarben von grid3 sind schlechter als die Engine-Klassen (falsch 0.21 statt 0.12). Wo BEIDE Lagen stimmen (30 t3-Frames, Mitte < 0.3 Sticker zum gt-Gitter), liest die grid3-Lage besser: 248 richtig / 2 falsch statt 228 / 12. Wo grid3 daneben liegt, schadet es -> cmn.
- Ganze Zugsuche (tmoves.js), oben_exakt / oben_7v9 bzw. fit:
  - t3 ohne Scramble (wie die App), Strahl 3000: alt 0.431 / 0.593 (29 Züge) | cmb 0.382 / 0.602 | cm 0.195 / 0.309 | cmn 0.415 / 0.642 (39 Züge).
  - t3 ohne Scramble, Strahl 4000: alt 0.431 / 0.593 | cmn 0.488 / 0.691.
  - t3 mit Scramble: alt 0.187 / 0.203 | cmb 0.358 / 0.659 | cmn 0.317 / 0.675.
  - s1 ohne Scramble: alt 0.139 / 0.139 | cmb 0.139 / 0.139 | cmn 0.139 / 0.139; Strahl 4000: alt 0.139 / 0.139 | cmn 0.139 / 0.214. (0.139 = nur die gelösten End-Frames, s1 wird praktisch nicht rekonstruiert.)
  - t1 fit: alt 0.385 | cmb 0.214 | cmn 0.383; Strahl 4000: alt 0.408 | cmn 0.195.
  - Kein Video gelöst. Ergebnis ehrlich: cmn hilft auf t3 meist (7v9 immer besser, exakt 3 von 4 Einstellungen), aber in der App-Einstellung (Strahl 3000) ist exakt etwas schlechter (0.431 -> 0.415) und t1 mit Strahl 4000 bricht ein (0.408 -> 0.195). Nicht messbar besser im Ganzen -> App unverändert (v289), g3r nur als Option.
- Seitenpunkte noch nicht in obsScore (dafür muss je Hypothese bekannt sein, welche Würfelseite an welcher Bildkante liegt; Seitenpunkte sind erst zu 0.18-0.21 < 0.3 Sticker genau) -> nächste Aufgabe.

## Messwerte Lauf 29.12. 13:46-14:15 (Plan Tracking, Stunde 4: Punkte je Sticker in der App, v289)
- `code/grid3.js`: JS-Port von grid3.py + blobs.seg_blobs (Palette aus Bewegungsbereich, Farbtonfächer + Fugen + Black-Hat, Abstandstransformation, Hautfilter, RANSAC-3x3, Viterbi, Seitenrichtung gesucht). OHNE optischen Fluss (vflow=0). Node-Test `node code/grid3.js <video> out.json`.
  - Referenz Python grid3 mit vflow=0: t3 oben_alle 0.419 / alle_ok 0.290, s1 0.493, t1 0.667. JS: t3 0.419 / 0.290 (gleich), s1 0.493 (gleich), t1 0.600 (1 Frame anders).
- Engine (`recon-engine3.js`): `prepare` -> `G3.palette(samples)`, `frame` -> `G3.blobs` je Frame, `finishRun` -> `G3.track` -> `track[i].pts=[[x,y,oben,farbe],...]` (Option `dots:false` schaltet ab). `bundle.py` hängt grid3.js vor die Engine.
- Messung wie in der App (24 Proben, cal:true, 10 fps), Werkzeug `code/tdots.js <video> out.json` + `tstick.js` (alle_ok | Oberseite alle 9 < 0.3 | Punkte oben < 0.3 | mittl. Fehler oben):
  - t3 (31 Frames): v288 0.065 | 0.065 | 0.341 | 0.44  ->  v289 0.290 | 0.419 | 0.470 | 0.85. Seitenpunkte < 0.3: 0 -> 0.179.
  - s1 (69): v288 0.000 | 0.043 | 0.150 | 1.21  ->  v289 0.493 | 0.493 | 0.607 | 0.61.
  - t1 (15): v288 0.467 | 0.467 | 0.585 | 0.38  ->  v289 0.600 | 0.600 | 0.681 | 0.44.
  - Ziel 95 % weiter weit weg. Mittlerer Fehler oben in t3/t1 höher als v288 (Fehlschläge liegen weit daneben).
  - Browser-Test google-chrome (Worker wie index.html, t3): gleiche Werte wie Node, 121/123 Frames mit Punkten, 29 Züge, fit 0.47, 148 s. Ansicht mit Punkten ohne Fehler, Prüfbild `labels/dots_t3_h4.jpg` (Frames 76/168/260 mit Punkten, 280 Schalter aus).
- Züge/fit unverändert (Punkte fließen noch nicht in die Zugsuche). Tempo: Flecken ca. 0.5 s je Frame zusätzlich (t3 Node 1.7 s/Frame gesamt).
- Sichtbar schwach: Seitenpunkte hängen oft unter dem Würfel (Seitenhöhe zu groß geschätzt), weiße Oberseite fehlt weiter.
- Nachtest Seitenhöhe (Option `lmax` in grid3.js, Länge der dritten Kante höchstens 0.3+0.1*(lmax-1) Sticker; Standard 8 = 1.0): t3 lmax 6 -> Seitenpunkte 0.179 -> 0.210, seiten_alle 0 -> 0.118, alle_ok 0.290 -> 0.323; lmax 4 -> 0.216 / 0.059 / 0.323. Nur 17 t3-Frames mit Seitenlabels und diese nicht unabhängig (gleiche Annahme) -> nicht in die App, erst mit neuen Seitenlabels (s1/t1) prüfen.

## Messwerte Lauf 29.12. 12:46-13:10 (Plan Tracking, Stunde 3: Gitter aus Flecken + Verfolgung)
- Neues Werkzeug `code/grid3.py video out.json` (Env `OPT` JSON), Ausgabe je Frame `pts:[{f,x,y}]` (9 Oberseite + Seiten) für `tstick.js`. Prüfbild `code/vis_grid3.py video out.json bild.jpg` (grün = Label, rot = grid3).
  1. Flecken je Frame aus `blobs.seg_blobs` (Stunde 2, Palette fair), Hautfilter: Fleck mit Farbton < 45 Grad und Sättigung 0.2-0.62 fällt raus (entfernt 55 % der falschen Flecken, 4-8 % der richtigen).
  2. RANSAC: Fleck + 2 von 6 Nachbarn -> Gitter (u,v); Treffer = Gitterrest < 0.25 Sticker UND < 8 px; jedes 3x3-Fenster mit >= 5 belegten Zellen wird Kandidat (Feinlage affin per kleinste Quadrate). Strafe für Flecken im Inneren der Seite, die zu keiner Zelle passen (0.5 je Fleck; trennt Riesengitter über Händen/Matte).
  3. Viterbi über alle Frames (24 Kandidaten je Frame): Belohnung = belegte Zellen, Strafe Sprung 6/Sticker + Größenwechsel.
  4. Seiten: Richtung w der dritten Kante gesucht (65-115 Grad, Länge 0.3-1.0 Sticker) nach Fleck-Unterstützung. Achtung: dieselbe Annahme steckt in den t3-Seitenlabels, also nicht unabhängig.
- Labels geprüft (Prüfbild `labels/cube3_t3_verworfen_h3.jpg`): t3-Oberseite in 45, 66, 114, 120 war falsch (Gitter ca. 45 Grad gedreht und zu klein) -> top_ok/side_ok False (alt in *_h2). t3 hat jetzt 31 Oberseiten-Frames. s1-Labels im Prüfbild `labels/grid3_s1_h3.jpg` alle stimmig.
- Ergebnisse tstick (alle_ok | Oberseite alle 9 < 0.3 | Punkte oben < 0.3 | mittl. Fehler oben):
  - t3 (31 Frames): App v288 (neu gemessen gegen die bereinigten Labels) 0.065 | 0.065 | 0.341 | 0.44  ->  grid3 0.290 | 0.452 | 0.502 | 0.83. Seiten: v288 0, grid3 Punkte 0.204, alle Seiten ok 0.
  - s1 (69 Frames): v288 0.000 | 0.043 | 0.150 | 1.21 (Stunde 1)  ->  grid3 0.507 | 0.507 | 0.617 | 0.60.
  - t1 (15 Frames, meist ruhig): v288 0.467 | 0.467 | 0.585 | 0.38  ->  grid3 0.667 | 0.667 | 0.748 | 0.40.
  - Ziel Stunde 3 (s1 und t3 >= 80 %) NICHT erreicht. Der mittlere Fehler oben ist in t3 höher als v288, weil grid3 bei Fehlschlag weit daneben liegt (ganzes Gitter falsch statt leicht versetzt).
- Diagnose (Orakel: ist ein richtiger Kandidat unter den 24?): t3 nur 16/35, s1 39/69, t1 7/15 -> der Engpass ist das Finden, nicht die Auswahl. Fehlschläge: weiße Oberseite mit Logo (kaum Flecken, t3 36-105, s1 105-119), verwischte Drehungen.
- Ausprobiert, nicht übernommen (gemessen): Kandidaten aus Nachbarframes kopieren und neu bewerten (s1 0.449 -> 0.333); optischer Fluss (LK) vom sicheren Frame aus in unsichere Frames (s1 0.507 -> 0.36-0.46, Fluss reißt bei schnellen Zügen, 10 fps); Fluss als Vorhersage im Viterbi (keine Änderung); Fluss-Kandidaten im Viterbi (s1 0.478). Code bleibt als Option (`flow`, `fprop`, `vflow`, `prop`).
- App unverändert (v288): grid3 ist klar besser als v288 bei der Lage, aber Port in die App ist Stunde 4.

## Messwerte Lauf 29.12. 11:46-12:10 (Plan Tracking, Stunde 2: Sticker als Farbflecken ohne Gitter)
- Neues Werkzeug `code/blobs.py video labels/cube3_<v>.json [out.json] [fair|label]` (Env `OPT` JSON), Prüfbild `code/vis_blobs.py video out.json labels/cube3_<v>.json bild.png [frames]` (links Bild mit Label-Kreisen 0.3 Sticker und Fleck-Kreuzen in Fleckfarbe, rechts Farbklassen-Karte).
  - Variante 1 `mode:pal`: Pixel -> nächste Würfelfarbe (Palette fair per k-Mittel im Bewegungsbereich), Komponenten je Farbe. Scheitert: Matten-Blau zieht die blaue Palette weg (helles Sticker-Blau fällt raus), gleichfarbige Nachbarn wachsen zusammen.
  - Variante 2 `mode:seg` (Standard): Pixel -> Farbtonfach (24 Fächer, je 2 Nachbarfächer zusammen) / unbunt / dunkel; Kantenpixel raus (Gradient > 80. Perzentil + Black-Hat der Helligkeit > 4 = dünne dunkle Fugen); Komponenten, kompakte in Stickergröße direkt, zusammengewachsene (runde Kacheln hängen an Hälsen) per Abstandstransformation in Kerne geteilt (Kern > 0.65 x Maximum); Farbe danach per Palette. Keine Labels, keine Größenvorgabe aus Labels.
- Messung = je Label-Sticker der nächste Fleck < 0.3 Sticker (großzügiger als tstick, weil kein Gitter zugeordnet wird; Zufallstreffer geprüft: Label um halbe Diagonale verschoben -> nur 6-7 %).
- Ergebnisse (Oberseite, Anteil Sticker mit Fleck < 0.3 | Anteil Frames mit allen 9 | falsche Flecken außerhalb des Würfels je Frame):
  - Variante 1: t3 0.171 | 0 | 11; s1 0.341 | 0 | 19; t1 0.267 | 0 | 7.
  - Variante 2: t3 0.489 (alte Labels) / 0.562 (nachgezogene Labels) | 0 | 96; s1 0.787 | 0.275 | 100; t1 0.704 | 0.20 | 114.
  - Zum Vergleich App v288 (tstick, Punkte oben < 0.3, strenger da Gitter-Zuordnung): t3 0.324 / 0.308 (nachgezogen), s1 0.150, t1 0.585.
  - Seiten (nur t3 verlässlich gelabelt): Variante 2 0.323 (alte) / 0.267 (nachgezogene Labels, 180 Punkte), v288 0 (liefert keine).
  - Je Farbe (t3 | s1): Weiß 0.39 | 0.52 ist der Engpass (Fugen zwischen weißen Kacheln nur 2-4 Helligkeitsstufen, ganze weiße Seite wird ein Fleck), Blau t3 0.30 (Logo-Mitte), Rest 0.65-0.95. Fleckfarbe = Farbe am Label in 86 % (t3) / 81 % (s1) der Treffer.
- Ausprobiert, nicht übernommen: Parameter-Schleifen (gq 70/88, dtk 0.45, blur, er 0, smin) je +-3 Punkte; Hintergrund-Median (Flecken, die wie der ruhende Hintergrund aussehen, raus, `bg:15`): falsche Flecken 96 -> 57 (t3) / 100 -> 47 (s1) bei kaum weniger Treffern, ABER der ruhige Würfel (t1 Inspektion/Ende) fällt mit raus (t1 Seiten 0.22 -> 0) -> nur als weicher Hinweis für Stunde 3 nutzen. Löcher füllen (Logo-Schrift): s1 0.787 -> 0.834 und alle 9: 0.275 -> 0.507, aber t1 0.704 -> 0.570 (die dunklen Sterne an den Kachelecken der gelösten Seite gehen verloren); mit Größen-/Helligkeitsgrenze kein Gewinn mehr. Schwache Fugen auf Weiß (`bhw`): kein Gewinn.
- Label-Prüfung (per Prüfbild): 
  - s1 Seiten-Labels sind falsch: Kamera fast senkrecht oben, die Seitenpunkte liegen auf Fingern/unter dem Würfel (`labels/blobs_s1_h2.jpg`). side_ok in s1 überall auf False (alt: side_ok_h1).
  - t1 Seiten der Endframes 122-131: linke Seite liegt über der Oberseite -> side_ok False (alt: side_ok_h1). Verlässliche Seiten-Labels gibt es damit nur in t3 (19 Frames).
  - t3 Oberseite: in 12 Frames lag das gt-Gitter 0.19-0.49 Sticker neben den Kacheln. Mit `code/fix_top_blobs.py` (affines Gitter aus Fleckmitten, nur bei >= 5 Paaren und Restfehler < 0.12) nachgezogen, jedes per Prüfbild `labels/cube3_t3_fix_h2.jpg` (rot alt, grün neu) bestätigt. Achtung: Messung gegen diese 12 Frames ist nicht unabhängig vom Fleckfinder, darum oben beide Zahlen.
- Folgerung für Stunde 3: Flecken liefern auf den bunten Seiten schon brauchbare Punkte (s1 79 %), die Lücken (Weiß, ganze einfarbige Seiten) muss das Gitter schließen: RANSAC-Gitter aus 3 Flecken, dann fehlende Sticker vom Gitter, Fugen/Sterne als Prüfung. Falsche Flecken (~100 je Frame) sind viele, aber zufällig verteilt (Treffer bei verschobenem Gitter 6 %) -> Gitter-Konsens trennt sie.
- tstick.js: Frames mit side_ok, aber ohne sichtbare Seitenpunkte zählen jetzt nur mit der Oberseite (vorher leer = "alle Seiten ok").
- App unverändert (v288): Flecken allein ergeben noch keine Würfellage und keinen Punkt je Sticker.

## Messwerte Lauf 29.12. 10:46-11:00 (Plan Tracking, Stunde 1: Labels mit 3 Seiten + Messwerkzeug)
- Neues Messwerkzeug `code/tstick.js reads.json labels/cube3_<v>.json [out.json]`: Engine-Stickerpunkte gegen Labels, Fehler in Stickerbreiten. Oberseite streng zugeordnet (beste der 8 Drehungen/Spiegelungen des 3x3-Gitters, ein um 1 Sticker verschobenes Gitter zählt also nicht halb richtig), Seitenpunkte über nächsten Engine-Seitenpunkt (Engine-Lesung darf `pts:[{f,x,y}]` liefern, f='U' = Oberseite). Ausgabe: `alle_ok` (Anteil Frames mit ALLEN geprüften Punkten < 0.3), `oben_alle_ok`, `seiten_alle_ok`, Trefferquoten je Punkt, mittlerer Fehler (gekappt bei 3). Selbsttest mit gt-Gitter als Engine: Oberseite 1.000.
- Prüfbild Engine gegen Label: `code/vis_stick.py video reads.json cube3.json out.png [frames]` (grün/magenta = Label, gelbe Kreuze = Engine). Bilder: `labels/tstick_t3_v288.png`, `labels/tstick_s1_v288.png`; Label-Prüfbilder `labels/cube3_t3_check.jpg`, `labels/cube3_s1_check.jpg` (alle Frames, vor dem Setzen von side_ok).
- Labels mit 3 Seiten (`labels/cube3_<v>.json`, je Frame c,u,v,w, sp und `pts` = [Seite,x,y] je sichtbarem Sticker, `top_ok`/`side_ok` = per Prüfbild bestätigt):
  - Bau: `code/mk_cube3.py video gt.json out.json [schritt] [nur_ok]` + `code/cube3lib.py`. Oberseite aus dem gt-Gitter; dritte Kante w (Projektion "1 Sticker nach unten") aus der Orthogonalität (schwache Perspektive, M M^T = s^2 I), dann eingerastet per Bildwert (Seitensticker nah an einer im Video gelernten Würfelfarbe, in sich einheitlich, dunkle Fugen auf allen Gitterlinien der Seite).
  - Was nicht ging (im Prüfbild gesehen): freie Suche +-w rastet auf Matte/Schriftzug "BANANENNOB" über dem Würfel ein; Halbebene unten (15-165 Grad) noch oft Hände/Matte. Grund: In t3/s1 (Kamera oben-vorne) zeigt die Tiefenachse wegen der Perspektive fast senkrecht nach unten, auch wenn die Orthogonal-Herleitung w=0 ergibt. Darum jetzt Winkel 65-115 Grad und Sichtbarkeit nur bei cos(Kante, w) > 0.5.
  - t3 (jeder 3. Frame, 41): Oberseite ok 35 (verworfen 30,33,84,93,96,102: verschmiert/Gitter daneben), Seiten ok 21 (Seitenstreifen meist nur 0.3-0.6 Sticker hoch, Genauigkeit grob ca. 0.2 Sticker; Frames 0-18 Seite nicht gefunden, unter dem Würfel ist es dunkel).
  - s1 (alle 69 ok-Frames aus gt_s1r): Oberseite 69, Seiten ok 57 (verworfen Inspektion 12-14, 39 und verwischte Drehungen 69,88,101,109-111,116,117).
  - t1 (Hand, `code/mk_cube3_hand.py`): 15 Frames = Inspektion still (0, 3-24), Solve nur Frame 55 und 70 (große Seite, Zoombild mit 10-px-Gitter, ca. 3 px), gelöste Endlage 122-131 mit 3 Seiten aus end_poses. Verworfen: 35 (Hand verdeckt Ecke), 40/60/80 (mitten im Zug), 75/85/90 (angeschnitten). t1 ist nah und fast immer mitten im Zug -> mehr Solve-Labels brauchen das 30-fps-Original.
  - Achtung: Oberseiten-Labels t3/s1 stammen aus den gt-Gittern (gleiche Quelle wie tposgt), sie sind nur per Augenschein geprüft, nicht neu abgelesen.
- Basis-Messung App-Engine v288 (recon-engine3 + det_real_v1, mit cal wie in der App | ohne cal):
  - t3 (35 Frames): alle_ok 0.029 | 0.029, Oberseite alle 9 < 0.3: 0.057 | 0.057, Punkte oben < 0.3: 0.324 | 0.308, mittlerer Fehler 0.48 | 0.51 Sticker; Seiten 0 (Engine liefert keine).
  - s1 (69 Frames): alle_ok 0.000 | 0.000, Oberseite alle: 0.043 | 0.029, Punkte oben: 0.150 | 0.167, Fehler 1.21 | 1.04.
  - t1 (15 Frames, vor allem ruhige Frames): alle_ok 0.467 | 0.467, Punkte oben 0.585 | 0.578, Fehler 0.38 | 0.38.
  - Ziel laut Plan: >= 0.95 alle_ok auf t1, t3, s1. Abstand riesig.
- Diagnose: Engine-Gitter hat nur 3 Größenstufen (29.8/33.5/37.3 px), meist 10-20 % kleiner als wahr (t3 wahr 34-41 px), dazu 5-10 px Mittenversatz und teils 90-Grad-Fehldrehung. Nur die Größe hochskalieren hilft nicht (t3 k=1.1: Punkte 0.333, alle 0.057; s1 k=1.1 schlechter 0.126) -> Lage und Drehung sind falsch, nicht nur die Größe. Spricht für Stunde 2 (Sticker ohne Gitter als Farbflecken finden).
- Nebenbefund: In t1 steht im Bild "Slow turning sub-10". t1 ist also sehr wahrscheinlich dasselbe Solve wie die Bildschirmaufnahme des Nutzers (App v288, 32 %); das Rohvideo liegt damit als t1 vor. Offene Frage an den Nutzer: Ist t1_front.mov das Rohvideo von "Slow turning sub-10"? Falls nicht, bitte das Rohvideo nach ki/videos legen.
- App unverändert (v288), da in dieser Stunde nur gemessen wurde.

## Messwerte Lauf 29.12. 06:23-07:30 (Aufgabe 1: s1-Lage, Ursache Gittergröße)
- Werkzeuge: `code/tposgt.js reads.json gt.json` gilt jetzt für gt_s1r (ok-Frames) UND gt_t3 (alle Frames) und gibt `groesse_median` (Engine-Gitter / wahres Gitter) aus; `cachereads.js` und `tfull.js` nehmen Env `OPT` (JSON, Tracker-Optionen) und speichern ux,uy,vx,vy,sp; `code/offs.js` (Versatz in Gitterkoordinaten), `code/vis.py video reads.json frames out.png` (Gitter zeichnen).
- Befund: Engine-Kandidaten auf s1 haben 0.49-0.73 der wahren Stickergröße. Endlage s1 sp 28.4 (richtig, geprüft im Bild), im Solve wahre Größe median 37.0 (t3: 36.8, Endlage 37.3). fitAt sucht nur 0.8-1.22 x Endgröße -> kleineres Gitter sitzt auf der Ecke von 4 Stickern (Versatz meist ~0.5/0.5, Bild labels/s1_versatz_alt.png). Logo-Spitzen liegen dagegen richtig (pa,pb ~0).
- Versuche (Lage nahe / Sticker richtig an naher Lage / Größe), s1 von 69 | t3 von 123:
  - Basis v287: s1 21 / 4.33 / – | t3 97 / 6.56 / 0.90
  - fitK bis 1.66, ohne Bonus: s1 18 / 4.67 / 0.62
  - + sizeBonus 0.15: s1 33 / 4.30 / 0.80
  - fitK 0.9-1.56 + sizeBonus 0.3: s1 36 / 4.19 / 0.99 | t3 98 / 6.02 / 1.08 (+cal: s1 37 / 5.41)
  - sizeBonus 0.5: s1 54 / 4.31 / 1.05 | t3 92 / 5.32 / 1.24 (t3 Gitter zu groß -> verworfen); + shrink (Größe ohne Bonus nachziehen): s1 46 | t3 92 / 5.50
  - Fugen-Bonus seamW 0.3 (dunkle Fugen an Zellgrenzen): s1 21 / 3.43 | t3 79 / 5.87 -> schlecht, verworfen (Bewegungsunschärfe)
  - logoK [1,1.15,1.3,1.5] (Logo-Vorlagen in 4 Größen, laufende Größe kRun aus der besten Logo-Spitze): s1 37 / 4.32 / 0.77 | t3 100 / 6.53 / 0.91 -> einziger Versuch ohne Verlust auf t3. Mit 0.87 zusätzlich und engem fitK: s1 17 (schlecht).
- Ganze Läufe (tfull.js), oben_exakt: 
  - s1: Basis 0.139 | logoK 0.139 | logoK+cal 0.249 (Basis+cal war 0.098)
  - t3 ohne Scramble: Basis 0.350 | logoK 0.398 | logoK+cal 0.325
  - t3 mit Scramble: Basis 0.504 (reproduziert) | logoK 0.187 (fit 0.16!) | logoK+cal 0.407
  - Laufzeit logoK in node ca. 2x (t3 5.7 -> 8-14 min bei 4 parallelen Läufen).
  - Ergebnis: gemischt, t3 mit Scramble deutlich schlechter -> nicht messbar besser, App bleibt v287. Optionen sizeBonus, shrink, seamW, logoK, fitK in recon-engine3.js eingebaut, Standard aus (= altes Verhalten).
  - Wichtig: Fast gleiche Lesungen (t3 100 vs 97 nahe, 6.53 vs 6.56) geben im ganzen Lauf 0.187 statt 0.504 -> die Strahlsuche ist sehr empfindlich; einzelne ganze Läufe sind als Maß verrauscht.

## Messwerte Lauf 29.12. 05:23 (s1-Gitter eingerastet, Farbkalibrierung je Video)
- s1-Gitter (Aufgabe 0): `code/refine_s1.js` rastet das Hand-Gitter je Frame ein, OHNE Farbschwellen der Engine: Farbmittel je Farbe per EM aus s1 selbst gelernt (erwartete Farben aus der Hand-Rekonstruktion), Suche Versatz +-1.25 Sticker, Größe 0.45-1.15, Winkel +-0.4, 4 Drehungen, dann Feinsuche. Aufruf: `SC='[0.45,0.55,0.65,0.75,0.85,1,1.15]' MODE=cent node code/refine_s1.js` -> `gt_s1r.json` (top dort in Gitterreihenfolge).
  - Befund: Das Hand-Gitter in solve-01 ist oft 1.5-1.7x zu groß und bis 2 Sticker versetzt (Frames 0-38 Inspektion: statisch, conf 0). Erster Versuch nur mit Gleich/Ungleich-Ähnlichkeit rastete auf Händen/Timer ein (verworfen).
  - 76 Frames automatisch "good" (s>=55, Abstand zum verschobenen Gitter >=12), per Augenschein geprüft (labels/s1r_check_1.png, _2.png): 7 falsch (59,61,74,76,104,120,146) -> 69 Frames `ok` = saubere Prüf-Labels (Frames 12-14, 39-58, 68-127). Frames davor/danach (Inspektion, Ende) bleiben ohne sauberes Gitter.
  - Engine-Basis s1 (v287-Engine, `cachereads.js` + `code/tposgt.js`): Lage nahe (<0.5 Sticker) nur in 21/69 ok-Frames, dort 4.33/9 Sticker richtig. Ganzer Lauf s1 (tfull.js, jetzt mit oben_exakt gegen gt_s1.json): fit 0.37, 65 Züge, oben_exakt 0.139, nicht gelöst.
- Farben an der WAHREN Lage (`code/tcolgt.js engine video gt`): s1 richtig 0.512 / unbekannt 0.097 / unsicher 0.187 / falsch 0.205 (r->o 51, o->y 43); t3 0.713 / 0.131 / 0.085 / 0.071.
  - Ursache (code/huestat.py): Farbtöne je Video verschoben. s1 Rot 21, Orange 42, Gelb 59, Grün 88, Blau 217; t3 Rot 355, Orange 26, Gelb 65, Grün 122. Feste Grenzen ro 12 / oy 38 passen für s1 nicht.
  - Feste Grenzen probiert: oy 46 -> s1 0.580, t3 unverändert 0.713; ro 24 + oy 46 -> s1 0.651 (falsch 0.055), t3 0.706 (falsch 0.081). Eine feste Grenze passt nicht für alle.
  - Kalibrierung je Video ohne Labels (`hueCal` in recon-engine3.js, Prototyp code/huecal.py): Farbton-Histogramm der gesättigten Pixel (S>140, V>120) im bewegten Bereich (oberste 15 % Helligkeits-Streuung über die Beispielbilder), 4 stärkste Gipfel in -40..140 Grad = Rot/Orange/Gelb/Grün (Plausibilitätsprüfung der Lage), Grenzen = Mitte zwischen den Gipfeln. Gefunden: s1 Gipfel 15/41/55/89 -> ro 28 oy 48 yg 72; t3 -3/21/65/119 -> 9/43/92; t1 -11/17/63/123 -> 3/40/93; t2 keine 4 Gipfel -> Standard. Dauer ca. 40 ms.
  - An wahrer Lage: s1 0.512 -> 0.659 richtig, falsch 0.205 -> 0.053; t3 0.713 -> 0.708 (gleich). s1 Engine-Lesungen an naher Lage 4.33 -> 5.12/9 (Lage nahe 21 -> 17/69).
  - Ganze Läufe (tfull.js, CAL=1 schaltet ein), alt | neu: t3 ohne Scramble oben_exakt 0.350 | 0.382 (7v9 0.659 | 0.610), t3 mit Scramble 0.504 | 0.496, t1 fit 0.44 | 0.40, s1 oben_exakt 0.139 | 0.098 (7v9 0.139 | 0.150). Kein Video gelöst. => Nicht messbar besser im Ganzen, App unverändert (v287). hueCal ist in der Engine nur mit opt.cal aktiv (Standard aus = altes Verhalten).
  - Folgerung: Bei s1 ist die Lage der Engpass (nur 17-21 von 69 Frames nahe), bessere Farben allein helfen dort nicht. Blau ist in s1 blass (Sättigung median 119) und fällt in die Klasse -2 (unsicher 0.187).

## Messwerte Lauf 29.12. 04:23 (Aufgabe 0: Diagnose mit echten Zügen)
- Echte Züge t3 gefunden: Hand-Rekonstruktion `_recon/solve-02.json` (30 fps, 43 Züge, Start = Scramble + y'). Umgerechnet auf 10-fps-Frames (Zugmitte/3): `ki/labels/gt_moves_t3.json`, passt in 118/123 Frames zu gt_t3.json (Rest = Frames mitten im Zug). Erzeugen/Prüfen: `node code/gtmoves.js` (OUT=pfad schreibt die Datei).
- Neue Werkzeuge (aus /home/claude/ml2): `cachereads.js engine modell video out.json` (Lesungen der Engine je Frame speichern, ca. 3-4 min); `diag.js engine reads.json fwd|sum` (Rang des echten Zustands im Strahl je Frame; `sum` mit Env OPT='{"lam":..,"wt":..,"cap":..,"xpen":..}' gibt oben_exakt der Vorwärtssuche); `tconf3.js` (Farb-Verwechslungen gegen gt); `tpos3.js` (Gitterlage gegen gt).
- Ausgangswert ganzer Lauf mit Scramble reproduziert: oben_exakt 0.504, fit 0.48, 37 Züge, nicht gelöst. Vorwärtssuche allein auf gespeicherten Lesungen: 0.455, 49 Züge.
- Kernbefund: Der ECHTE Zugweg erklärt nur 41 % der gut sichtbaren Frames (agreement 0.413). Der Strahl hat den echten Zustand bis Frame ~50 auf Rang 3-50, ab Frame 52 fällt er raus (echter Weg ll 128 gegen bester 141): Zusatzzüge (z. B. "L' L L", "F' F' F'") erklären Lesefehler billiger als die Fehler kosten. => Die Suche ist nicht der Engpass, die Lesungen sind es.
- Suche-Parameter getestet (oben_exakt Vorwärts, Basis 0.455): lam 1.5: 0.341, lam 2: 0.154, lam 3: 0.187, lam 2 + Strahl 6000: 0.154, wt 0.35: 0.341, Kappung 3 (statt 6): 0.463 (mit xpen 1), Kappung 2: 0.398, xpen 1: 0.463, Kappung 3 + lam 1.3: 0.163. Nichts davon messbar besser (+0.008 ist Rauschen) -> Standard bleibt, App unverändert (v287). Parameter `cap`/`xpen` sind jetzt in recon-engine3.js einstellbar (Standard = altes Verhalten).
- Lesungen gegen gt (tpos3.js): 97 Frames Gitter nahe (< 0.5 Sticker): im Mittel nur 6.56/9 Sticker richtig, nur 39 Frames >= 8/9. 26 Frames Gitter daneben (0.5-3.9 Sticker; Frames 24-35, 62-105): 3.96/9.
- Verwechslungen (tconf3.js, alle Frames): o->w 19, r->w 16, g->w 17, b->w 7, b->o 7, w unbekannt 70, w unsicher(-2) 44, g unbekannt 31, b unbekannt 28. Farbige Sticker werden zu oft als Weiß gelesen (Glanz/Überbelichtung?).
- Farben, erster Versuch gelernter Sticker-Klassifikator (code/stickds.py -> stickclf.py, Sticker an der WAHREN Lage t3 aus gt grid, 1107 Sticker, 5 Proben x 3x3 Pixel, Merkmale RGB-Median/Quartile, Chromatizität, S/V, Farbton-Vektor). Achtung: gt-Farbe zählt auch verdeckte Sticker/Frames mitten im Zug, daher nirgends 100 %.
  - Engine-Schwellen (Python-Nachbau von classify+readGrid): richtig 0.628, unbekannt 0.263, unsicher(-2) 0.043, falsch 0.066.
  - Kreuzvalidierung in t3 über 1-s-Blöcke (NICHT fair über Videos): Random Forest, Sicherheit >= 0.6: abgedeckt 0.812, richtig 0.742, falsch 0.070; >= 0.8: richtig 0.628, falsch 0.042. Logistische Regression >= 0.6: richtig 0.780, falsch 0.102.
  - Fair (nur auf t3 trainiert) an gelösten Seiten t1 (rot, Frames 120-131) und t2 (gelb, 95-96): Engine, Forest, LogReg alle 1.000 -> zu leicht, kein Unterschied messbar. Darum noch nicht in die Engine.
  - Neu entdeckt: `_recon/solve-01.{mp4,json}` = viertes Video (17.3 s, von oben wie t3, 55 Züge, Gitter je 30-fps-Frame in `track`, Koordinaten 1080x1920 -> *0.4). Weder t1 noch t2. Damit fairer Farb- und Zug-Test (trainieren t3, prüfen solve-01 und umgekehrt).
- Fairer Test über Videos (code/mkgt_s1.js -> ki/gt_s1.json, labels/gt_moves_s1.json; s1 = _recon/solve-01, Startlage Scramble + x' y2, Zugkette passt zu states): Achtung, das Gitter der Hand-Rekonstruktion ist in s1 grob (Frame 0 conf 0 und klar daneben, sonst ca. 0.5 Sticker versetzt, siehe labels/s1_gitter_check.png). Alle s1-Frames: Engine nur 0.306 richtig -> Labels unbrauchbar; nur Frames conf >= 0.45 (65 Frames, 585 Sticker; CONFMIN=0.45 python3 code/stickds.py s1): Engine 0.568 richtig / 0.082 falsch.
  - code/stickx.py (trainieren auf einem Video, prüfen auf dem anderen), richtig/falsch:
    - t3 -> s1: Engine 0.568/0.082 | LogReg >=0.6 0.540/0.070, >=0.8 0.472/0.024 | Forest >=0.6 0.227/0.014 (zu unsicher).
    - s1 -> t3: Engine 0.628/0.066 | LogReg >=0.6 0.612/0.104, >=0.8 0.504/0.061 | Forest >=0.6 0.211/0.029.
  - code/stickx2.py (zusätzlich Schwellen-Klasse als Merkmal): t3 -> s1 >=0.8 0.480/0.041; s1 -> t3 >=0.8 0.469-0.504/0.051-0.057. 
  - Ergebnis ehrlich: Über Videos hinweg ist der gelernte Klassifikator NICHT besser als die Schwellen (nur weniger falsch bei deutlich weniger richtig). Der Vorsprung in t3 (0.74) war Anpassung an das eine Video. Nicht in die Engine übernommen.

## Messwerte Lauf 29.12. 03:23 (Farben statt Lage ist der Engpass)
- Diagnose t3 (`ttrack.js`, Engine vorher): wahre Lage unter den Kandidaten 116/123 Frames, Viterbi wählt sie 91/123; Sticker an der WAHREN Lage nur 72.0 % richtig (19.4 % unbekannt, 8.6 % falsch). => Engpass sind die Farben, nicht die Verfolgung.
- Ursache: Weiß ist im Schatten der Hände bläulich (Farbton ~197, Sättigung median 120), echtes Blau hat Sättigung ~245. Feste Grenze (Weiß nur bis Sättigung 70) machte daraus "unbekannt" oder Blau.
- Feste höhere Weißgrenze (wsb 175): t3 Sticker 79.1 % richtig, ABER t2 Endlage kippt auf Hintergrund (bläulicher Tisch, Sättigung 120-150). Verworfen. Kalibrierung am gelösten Ende hilft bei t3 nicht (dort Weiß neutral, anderes Licht). Verworfen.
- Umgesetzt: Klasse -2 "Weiß-oder-Blau unsicher" (hell, bläulich, Sättigung < 200): stützt w/b schwach (+0.4), spricht gegen r/o/y/g (-0.6), Endlagensuche und alle c>=0-Stellen ignorieren sie. Sticker an wahrer Lage: falsch 8.6 -> 7.1 %, unbekannt 19.4 -> 13.1 %, unsicher-passend 7.7 %, unsicher-unpassend 0.8 %.
- Fehler behoben: Feinlage in findSolvedFace hatte bei Verschiebungen Größenfaktor 0 (Gitter Größe 0 konnte gewinnen). Endlage fair weiter 3/3 (t1 190,479 sp30.6; t2 200,472 sp18.8; t3 207,366 sp37.3 - t3 Stickergröße jetzt zu groß, echt 32).
- Ganzer Lauf t3, `oben_exakt` (Frames mit exakt richtiger Oberseite / 123), ohne Scramble | mit Scramble:
  - App v286 (dall): 0.187 | 0.187
  - Engine vorher (Lauf 02:23): 0.203 | 0.341
  - nur Fix, ohne neue Klasse: 0.187 | 0.333
  - Fix + Klasse -2 (= v287): 0.350 | 0.504 (fit 0.49 / 0.48, 39 / 37 Züge, nicht gelöst)
- t1/t2 fit (schwaches Maß; -2-Zellen zählen in agreement nicht, macht es etwas leichter): t1 0.24 -> 0.44, t2 0.22 -> 0.40 (Lauf 02:23 hatte t2 0.47, t1 0.22). Kein Video gelöst.
- App v287 gebaut (recon-engine.js = kimodel + det_real_v1 + recon-engine3), Browser-Test google-chrome: Worker auf t3 fit 0.48, 37 Züge, wie in Node.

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
0. VORRANG (Nutzer 29.12. 09:10): Plan `ki/PLAN_TRACKING.md` abarbeiten, Stunde für Stunde: Würfel perfekt verfolgen, Punkt auf jedem sichtbaren Sticker, gemessen gegen Labels. Alle anderen Aufgaben danach.
   - Stunde 1 erledigt (Labels cube3_t3/s1/t1, tstick.js, Basis v288).
   - Stunde 4 erledigt (v289: Punkte je Sticker in der App, grid3.js; t3 0.42 / s1 0.49 / t1 0.60 Oberseite alle < 0.3). Als Nächstes Stunde 5: Züge aus allen sichtbaren Stickern (beamReadings/obsScore mit pts-Farben), messen oben_exakt t3/s1, fit t1.
   - Stunde 5 erledigt, Plan abgeschlossen (5 von 5): grid3-Lage für die Lesungen (Option g3r, beste Variante cmn) auf t3 meist besser, t1/s1 nicht -> App bleibt v289. Weiter mit:
     a) Seitenpunkte in die Zugsuche: obsScore3 (je Hypothese und Drehung der Oberseite die Seitenflächen an den Bildkanten Pu/Mu/Pv/Mv zuordnen, Seitenreihe nahe der Oberseite zuerst), Seitenpunkte nur mit Farbe der Engine-Klassen; messen mit tmoves.js (Cache in /home/claude/cache neu mit cachetrk.js erzeugen).
     b) Zugsuche stabil machen (gleiche Lesungen, Strahl 3000 vs 4000 -> 0.415 vs 0.488 bei cmn): mehrere Strahlbreiten laufen lassen und nach Erklärungswert wählen, erst dann Varianten vergleichen.
     c) s1-Lesungen sind zu 34-36 % falsch (an jeder Lage): Farbkalibrierung s1 (Blau blass, -2) zuerst; t1 Weiß/Glanz.
     d) Anzeige wie beim Kollegen (Schritte Kreuz/F2L-Paare/OLL/PLL mit Zeiten, 3D-Würfel) vorbereiten, sobald ein Video gelöst wird.
   - Danach: Weiß-Kandidaten (Fugenkreuz/Logo-Anker für die weiße Seite), Seitenhöhe begrenzen (Punkte unter dem Würfel), Tempo der Flecksuche (0.5 s/Frame).
   - Stunde 3 erledigt (code/grid3.py: Oberseite alle < 0.3 t3 0.45, s1 0.51, t1 0.67; Weiß fehlt).
   - Stunde 2 erledigt (code/blobs.py Variante seg: Oberseiten-Sticker mit Fleck < 0.3: t3 0.49-0.56, s1 0.79, t1 0.70; Weiß ist der Engpass; s1/t1-Seitenlabels verworfen, t3-Oberseite in 12 Frames nachgezogen). Als Nächstes Stunde 3: aus den Flecken per RANSAC 3x3-Gitter je Seite, Würfel-Lage aus 2-3 Seiten, Viterbi-Verfolgung, messen mit tstick.js (Engine-Ausgabe pts je Sticker).
   - Offen aus Stunde 2: Seitenlabels für s1 (wo Seite wirklich sichtbar, z. B. schräge Drehungen 85, 98) und t1 neu; Weiß-Fugen; Hintergrund-Median als weicher Hinweis.
   - Offen aus Stunde 1: t1 mehr Solve-Labels (30-fps-Original, saubere Frames zwischen Zügen); t3-Seiten in Frames 0-18 (Streifen unter dem Würfel); Oberseiten-Labels t3/s1 einmal unabhängig neu ablesen (heute aus gt-Gittern übernommen).
1. Gittergröße an die Logo-Skala binden (Fortsetzung s1-Lage): mit logoK liegt die Mitte meist auf dem Logo, aber fitAt wählt weiter zu kleine Gitter (groesse_median 0.77). Idee: bei Logo-Spitze mit v>0.5 fitAt nur k in [0.93,1,1.07] x Logo-Skala; Kandidaten ohne Logo mit kRun. Messen mit cachereads (OPT) + tposgt auf s1 UND t3 (t3 darf nicht unter 97 nahe / 6.5 fallen), dann tfull. Tempo: logoK-Suche auf 2 Größen um kRun begrenzen.
1b. Strahlsuche stabilisieren: gleiche Lesungen -> 0.187 vs 0.504 (t3 mit Scramble). Mit diag.js auf den gespeicherten Lesungen (reads aus cachereads mit OPT logoK) prüfen, wo der echte Zustand rausfällt; mehrere Läufe (beam 3000/6000) mitteln, bevor etwas als besser gilt.
2. Farben weiter: hueCal auch für Blau/Weiß (Sättigungsgipfel von Blau je Video -> Grenze amb/smin, s1 Blau ist blass und landet in -2); Kalibrierung zusätzlich aus der Inspektion (Scramble bekannt -> erwartete Farben). Messen mit tcolgt.js auf s1 (69 ok-Frames) UND t3, beide dürfen nicht schlechter werden. Glanzlichter (farbig -> Weiß in t3: o->w 12, g->w 11, r->w 10) nicht als Weiß zählen.
3. Gitterlage in 26 t3-Frames daneben (24-35, 62-105): Viterbi mit Farb-Erwartung aus dem Zustand (roundTrack als Runde 2).
4. Mit Scramble gelöst bekommen (t3): diag.js zeigt Rang des echten Zustands; Zusatzzüge, die sich innerhalb weniger Frames aufheben (X X'), stärker bestrafen. diag.js auf s1 verallgemeinern (gt-Datei, Startlage aus gt_s1.ori, labels/gt_moves_s1.json).
5. Endlage t3 Stickergröße 37 statt 32 (Größenbonus in findSolvedFace); tend.js muss 3/3 bleiben.
6. Mehr echte Labels: s1-Inspektion (Frames 0-38) und t1/t2 während des Solves; refine_s1.js lässt sich mit anderem gt-Gitter als Start wiederverwenden.
7. Lage-Bewerter für 3 Seiten (feat3) mit Rest-Training wie resid.py; harte Negative aus refine_wide.
8. Endlage-Raster als Parallelogramm (t2 gelb oben stark verkürzt).
9. t1: Rückwärtssuche (recon3.beam2 backward) + Vorwärts-Gegenprobe.
10. Port nach JS (Lage-Tracking 3 Seiten + beam2 + Gegenprobe), wenn besser.
11. Timer-Ziffern lesen (t1 Bildschirm-Timer, t3/s1/t2 Stackmat).
12. t2 (klein, unscharf).
13. Slices/Wide-Moves/Ganzwürfel-Drehungen in beam2.
14. Tempo: Engine in node 3-7 min pro Video. Speicher: höchstens 4 node-Läufe parallel.

## Log
- 2026-12-29 15:15: Plan Tracking Stunde 5 (letzte): Lesungen der Oberseite an der grid3-Lage (Option g3r, Varianten rep/mixg/cm/cmb/cmf/cmn), Zwischenstand-Cache cachetrk.js + schnelle Zugsuche tmoves.js + Lesungstest treads.js. Beste Variante cmn: t3 Lesungen richtig 0.650 -> 0.675, falsch 0.124 -> 0.112; ganze Suche t3 exakt 0.431 -> 0.415 (Strahl 3000) bzw. 0.488 (4000), mit Scramble 0.187 -> 0.317; s1 gleich (0.139), t1 fit 0.385 -> 0.383 bzw. 0.408 -> 0.195 (4000). Nicht messbar besser -> App unverändert (v289). Plan abgeschlossen, geplante Aufgabe abgeschaltet.
- 2026-12-29 14:15: Plan Tracking Stunde 4: grid3 nach JS (code/grid3.js), in Engine und Ansicht: Punkt in Stickerfarbe auf jedem gefundenen Sticker, Schalter Punkte/Dots. App v289 (Worker ?v=5). Wie in der App gemessen: Oberseite alle 9 < 0.3 t3 0.065 -> 0.419, s1 0.043 -> 0.493, t1 0.467 -> 0.600; Züge unverändert. Browser-Test google-chrome gleich wie Node.
- 2026-12-29 13:10: Plan Tracking Stunde 3: code/grid3.py (RANSAC-Gitter aus Flecken + Hautfilter + Viterbi, Seitenrichtung gesucht). Oberseite alle 9 Punkte < 0.3: t3 0.065 -> 0.452, s1 0.043 -> 0.507, t1 0.467 -> 0.667 (gegen v288); alle_ok t3 0.29, s1 0.51, t1 0.67. Ziel 80 % nicht erreicht, Engpass weiße Seiten (Kandidat fehlt). 4 falsche t3-Labels verworfen. Optischer Fluss probiert, schlechter. App unverändert (v288).
- 2026-12-29 12:10: Plan Tracking Stunde 2: Fleckfinder code/blobs.py (Farbtonfächer + Fugen + Abstandstransformation, ohne Gitter, ohne Labels). Oberseiten-Sticker mit Fleck < 0.3 Sticker: t3 0.49 (0.56 mit nachgezogenen Labels), s1 0.79, t1 0.70 (v288 Engine: 0.32 / 0.15 / 0.59); aber ~100 falsche Flecken je Frame und Weiß nur 0.39-0.52. Labels: s1/t1-Seiten verworfen (falsch, Prüfbild), t3-Oberseite in 12 Frames nachgezogen. App unverändert (v288).
- 2026-12-29 11:00: Plan Tracking Stunde 1: Labels mit 3 Seiten (cube3_t3 41 Frames/21 mit Seiten, cube3_s1 69/57, cube3_t1 15/4), Messwerkzeug tstick.js + vis_stick.py. Basis v288: alle Punkte < 0.3 in t3 2.9 %, s1 0 %, t1 46.7 % der Frames (Oberseite allein t3 5.7 %, s1 4.3 %). Engine-Gitter zu klein und versetzt, Skalieren allein hilft nicht. t1 = "Slow turning sub-10" (Text im Bild). App unverändert (v288).
- 2026-12-29: Auf Wunsch des Nutzers Farbkalibrierung (hueCal, opt.cal) in die App übernommen: v288, Worker recon-engine.js?v=4, prepare mit opt {cal:true}, Antwort 'prepared' enthält cal. Browser-Test google-chrome t3: cal ro 9 / oy 43 / yg 92, fit 0.46, 37 Züge (wie Node). Achtung: im ganzen Lauf nicht eindeutig besser gemessen (s. Lauf 05:23).
- 2026-12-29 07:35: Aufgabe 1 (s1-Lage): Ursache = Gittergröße aus der Endlage zu klein (28 statt 37 px), Gitter rastet auf Stickerecken ein. Option logoK (Logo in 4 Größen): s1 Lage nahe 21 -> 37/69, t3 97 -> 100/123; ganze Läufe gemischt (s1+cal 0.139 -> 0.249, t3 mit Scramble 0.504 -> 0.187/0.407). Nicht in die App, App bleibt v287. Morgen-Bericht oben.
- 2026-12-29 05:56: s1-Lage diagnostiziert: im Solve meist 0.5-1 Sticker versetzt (Logo-Mitte?), in der Inspektion verloren. Nächste Aufgabe: Logo-Mitte als Anker.
- 2026-12-29 05:50: Aufgabe 0 erledigt: s1-Gitter eingerastet (refine_s1.js, farbklassen-unabhängig), 69 geprüfte Frames (gt_s1r.json). Engine an wahrer Lage s1 nur 51 % Sticker richtig (Farbtöne verschoben). Farbkalibrierung je Video (hueCal) hebt s1 auf 66 %, t3 gleich, ganze Läufe aber nicht messbar besser (t3 0.350->0.382 ohne / 0.504->0.496 mit Scramble, s1 0.139->0.098). Nur als Option (opt.cal) übernommen, App unverändert (v287).
- 2026-12-29 04:47: Fairer Farbtest über Videos mit s1 (_recon/solve-01, neu in setup.sh): gelernter Klassifikator nicht besser als Schwellen (t3->s1 0.54/0.070 vs 0.57/0.082). Nicht übernommen. s1-Gitter muss erst verfeinert werden. App unverändert (v287).
- 2026-12-29 04:45: Farben: gelernter Sticker-Klassifikator in t3 richtig 0.63 -> 0.74 bei gleicher Fehlerquote (nur innerhalb t3 gemessen, nicht fair). Viertes Video mit Zügen gefunden (_recon/solve-01) als fairer Test -> nächste Aufgabe. App unverändert.
- 2026-12-29 04:40: Aufgabe 0 diagnostiziert: echte Züge t3 aus _recon/solve-02.json (gt_moves_t3.json). Echter Weg erklärt nur 41 % der Frames, Strahl verliert ihn ab Frame 52; Suche-Parameter bringen nichts (beste 0.463 vs 0.455). Engpass = Farben an richtiger Lage (6.56/9) + 26 Frames Lage daneben. App unverändert (v287).
- 2026-12-29 04:10: Engpass Farben gefunden (t3 nur 72 % Sticker richtig an wahrer Lage). Klasse Weiß-oder-Blau unsicher + Fix Feinlage Endlage. t3 oben_exakt 0.187 (v286) -> 0.350 ohne / 0.504 mit Scramble. App v287 (admin-only Reconstruct, Engine + det_real_v1).
- 2026-12-29 03:05: Endlagen-Finder mit KI-Rangfolge + Rest-Training auf echten Daten (det_real_v1): gelöste Seite fair 3/3 statt 1/3. Labels t1/t2 ergänzt (faces_t1/2.json, end_poses t2). App noch nicht geändert (ganzer Lauf noch nicht gemessen).
- 2026-12-29 01:30: t1 Endlage von Hand, Rückwärts-Tracking getestet (s. Erkenntnisse). pose.refine_wide + real_track.py ergänzt.
- 2026-12-28 23:45: Trainingspaket ins Repo gelegt (ki/), Aufgabenliste erstellt.
