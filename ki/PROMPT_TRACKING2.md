NOBTIME RECONSTRUCT – NACHTTRAINING 2: WÜRFEL DAUERHAFT TRACKEN, PUNKT AUF JEDEM STICKER (Admin-only)

ZIEL DIESER NACHT
Die KI in der App (Repo Bananennob/NOBTIME, Admin-Bereich „Rekonstruktionen“) soll in jedem
Frame genau wissen:
- wo der Würfel ist,
- wo jede sichtbare Seite ist,
- wo jeder einzelne erkennbare Sticker ist, als Punkt.
Bei jedem Zug wandern die Punkte mit dem drehenden Layer mit. Danach rasten sie wieder auf den
Stickern ein. Erst wenn das sitzt, kommen Farben und Züge dran. Die Reihenfolge ist Pflicht:
erst Würfel, dann Seiten, dann Sticker-Punkte, dann Mitbewegen bei Zügen, dann Farben, dann Züge.
Keine Phase überspringen. Eine Phase gilt erst als fertig, wenn ihr Abnahmekriterium gemessen
erfüllt ist.

PHASE 1 – WÜRFEL DAUERHAFT TRACKEN
Ziel: Der Würfel wird in jedem Frame gefunden und nie wieder verloren. Das darf dauern. Lieber
langsam und sicher als schnell und falsch.
- Erst den Würfel als Ganzes finden. Matte, Matten-Logo, Mini-Würfel-Aufdruck, Timer, Bildschirm,
  Tastatur, Wand und Hände sind nie der Würfel.
- Gute Hinweise auf den echten Würfel: Er bewegt sich zwischen den Händen. Er ist ein kompaktes
  Objekt mit 2 bis 3 Seiten aus Stickerfarben. Er ist am Ende gelöst.
- Lage als Würfel: vorderste Ecke plus 3 Kanten, nicht als flaches Quadrat. Größe und Winkel
  werden in JEDEM Frame neu bestimmt. Nie die Größe vom Ende übernehmen, denn im Solve ist der
  Würfel näher an der Kamera.
- Verfolgen in beide Richtungen, vom gelösten Ende rückwärts und vom Anfang vorwärts. Wo beide
  Wege übereinstimmen, ist die Lage sicher.
- Wird der Würfel verdeckt (Hände, Unschärfe): Lage aus den Nachbar-Frames vorhersagen und als
  „vorhergesagt“ markieren. Nicht auf etwas anderes springen.
- Bewerter nur mit gelernten Merkmalen auf ECHTEN Bildern (Hand-Labels in ki/labels) plus
  künstlichen Bildern. Kantenwerte allein reichen nicht: Sie passen auch auf Bildschirm,
  Mattendruck und Finger.
Abnahme: Auf allen gelabelten Frames von t3, s1 und t1 liegt die Würfelmitte in mindestens 95 %
der Frames weniger als 0.3 Sticker daneben. Kein einziger Frame liegt auf Hintergrund.

PHASE 2 – SEITEN
Ziel: Jede sichtbare Seite (meist 1 bis 3) als eigenes 3x3-Gitter im Bild, auch schräg und
perspektivisch verzerrt (Viereck, kein Quadrat).
- Die Seiten teilen sich die Kanten der Würfellage. Ist eine Seite nur ein dünner Streifen,
  wird sie als „zu schmal“ markiert und nicht gelesen.
Abnahme: Ecken jeder sichtbaren Seite weniger als 0.3 Sticker daneben, in mindestens 90 % der
gelabelten Frames.

PHASE 3 – PUNKT AUF JEDEM ERKENNBAREN STICKER
Ziel: Auf jedem sichtbaren, nicht verdeckten Sticker sitzt ein Punkt genau in der Mitte.
- Jeder Punkt wird einzeln feinjustiert: Stickerfläche suchen, Mitte nehmen, Abstand zu den
  Nachbarpunkten prüfen.
- Verdeckte Sticker (Finger, Daumen) bekommen keinen Punkt, sie werden als verdeckt markiert.
- Jeder Punkt hat eine feste Nummer: Seite, Zeile, Spalte im Würfel. Er behält sie über die
  Frames, solange kein Zug ihn bewegt.
Abnahme: mittlerer Punktfehler unter 0.25 Sticker, und unter 5 % der sichtbaren Sticker ohne
Punkt.

PHASE 4 – PUNKTE BEWEGEN SICH BEI JEDEM ZUG MIT
Ziel: Bei einem Zug drehen sich die Punkte des drehenden Layers sichtbar mit. Danach sitzen sie
wieder genau auf den Stickern.
- Bewegung zwischen Frames per optischem Fluss an jedem Punkt messen (Lucas-Kanade auf kleinen
  Bildstücken, in JS selbst umgesetzt).
- Bewegt sich eine ganze Reihe oder Spalte gemeinsam gegen den Rest, ist das ein drehender Layer.
  Daraus folgen Layer, Richtung und Viertel- bzw. halbe Drehung.
- Nach dem Zug rasten die Punkte wieder ein (Phase 3). Ihre neue Nummer ergibt sich aus dem Zug.
  So weiß die KI zu jedem Zeitpunkt, welcher Sticker wohin gewandert ist.
- Bewegt sich der ganze Würfel gemeinsam, ist das eine Würfeldrehung (x, y, z) oder Handbewegung,
  kein Zug.
Abnahme: Auf t3 und s1 (Züge bekannt) werden mindestens 90 % der Züge als „Layer dreht“ zur
richtigen Zeit erkannt. Bei mindestens 80 % stimmen Layer und Richtung.

PHASE 5 – FARBEN
- Farbe je Punkt mit dem Farbmodell, kalibriert pro Video am gelösten Ende. Die sichtbaren
  Seiten sind dort einfarbig, das liefert die echten Farben dieses Würfels bei diesem Licht.
- Zeitlich abstimmen: Zwischen zwei Zügen hat ein Punkt immer dieselbe Farbe. Über alle Frames
  ohne Zug abstimmen.
Abnahme: mindestens 95 % der Sticker-Farben richtig auf t3 und s1 an den Punkten.

PHASE 6 – ZÜGE UND SCRAMBLE
- Strahlsuche über alle Züge: Die erkannten Layer-Bewegungen aus Phase 4 schlagen Züge vor, die
  Farben aus Phase 5 prüfen sie.
- Rückwärts vom gelösten Ende bis zum Anfang. Der Zustand am Anfang ist der Scramble.
- Gegenprobe vorwärts.
Abnahme: Übereinstimmung von mindestens 95 % mit dem Video, und t3 und s1 exakt richtig
(Züge und Scramble).

PHASE 7 – IN DIE APP
- Jede Phase, die messbar besser ist, kommt sofort in die App.
- Die Ansicht zeigt die Punkte auf den Stickern über dem Video (Schalter „Punkte“), farbig nach
  gelesener Farbe. Drehende Layer werden hervorgehoben.
- Nur Admin, Build-Nummer hochzählen, Syntax-Check jedes Scripts, Browser-Test, Push auf main,
  grünen Build abwarten. Kein Nachfragen. Texte zweisprachig, keine Emojis.

MESSEN
- Vorhandene Werkzeuge und Labels nutzen: ki/labels, gt_t3.json, gt_s1*.json, ttrack.js,
  tposgt.js, tcolgt.js, tfull.js, tdots.js, cachetrk.js, tmoves.js, treads.js.
- Für Phase 1 bis 3 fehlende Labels selbst erzeugen: Bild mit Gitter vergrößern, Ecken und
  Sticker-Mitten ablesen, speichern.
- Jede Änderung vorher/nachher auf allen Videos messen. In die App nur, was nirgends schlechter
  wird.
- Vorhersagen, Labels und Ergebnisse als Bilder speichern (Punkte auf den Frames), damit man
  sieht, was passiert.

ARBEITSWEISE
- Durcharbeiten, nicht aufhören. Ist eine Aufgabe fertig oder steckt sie fest, nächste Idee aus
  der Liste nehmen oder selbst eine neue anlegen.
- Keine Ausreden. Scheitert etwas, Ursache mit Bild und Zahl finden, dann den nächsten Versuch.
- Ideen-Liste:
  - Lage-Bewerter mit mehr echten Labels,
  - zweiseitiges Verfolgen,
  - Vorhersage bei Verdeckung,
  - Sticker-Mitten per Flächensuche,
  - Lucas-Kanade-Fluss,
  - Layer-Erkennung aus Punktbewegung,
  - Farbkalibrierung,
  - zeitliches Abstimmen,
  - Timer-Ziffern.
- Stand, Messwerte je Phase, Log mit Uhrzeit und offene Aufgaben in ki/PROGRESS.md. Jeder Lauf
  macht genau dort weiter.
- Morgen-Bericht ganz oben in ki/PROGRESS.md:
  - welche Phase fertig ist, mit Zahlen pro Video,
  - was in der App live ist (Build-Nummer),
  - ein Bild mit Punkten auf den Stickern,
  - nächste Schritte.
  Ehrlich, nichts geschönt.
