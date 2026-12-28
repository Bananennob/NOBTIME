NOBTIME RECONSTRUCT – NACHTTRAINING DER KI (Admin-only)

ZIEL
In der NOBTIME-App (Repo Bananennob/NOBTIME, Admin-Bereich „Rekonstruktionen“)
läuft eine eigene KI auf dem Gerät. Ich lade ein Solve-Video hoch, und die KI liefert
von selbst, ohne dass ich etwas eintippe:
- den Würfel in jedem Frame,
- jede sichtbare Seite und jeden sichtbaren Sticker,
- jeden Zug,
- den Scramble,
- die Zeit,
- die Schritte Kreuz, F2L, OLL und PLL.
Die Anzeige ist wie in meinen Hand-Rekonstruktionen. Trainiert und getestet wird an
meinen 3 Videos (3 Kamerawinkel). Fertig ist die KI erst, wenn sie jedes der Videos
fehlerfrei rekonstruiert.

SO TRACKT DIE KI DEN WÜRFEL OHNE SCRAMBLE
1. Würfel finden: Der echte Würfel ist das Objekt, das sich in den Händen bewegt.
   Matte, Aufdrucke (BN-Logo, Mini-Würfel), Timer, Tastatur und Wand werden
   ausgeschlossen: Sie bewegen sich nicht oder bedecken großflächig dieselbe Farbe.
2. Lage als Würfel, nicht als Quadrat: vorderste Ecke plus 3 Kanten. Damit sind alle
   sichtbaren Seiten (meist 2 bis 3) gleichzeitig bekannt.
   - Verfolgen über die Kanten zwischen den Stickern.
   - Bedingungen: Der Würfel bleibt ein Würfel (Kanten gleich lang, rechtwinklig in 3D),
     und er springt nicht von Frame zu Frame.
   - Start am gelösten Ende, von dort rückwärts verfolgen.
   - Geht er verloren, neu suchen.
3. Farben: Grundmodell aus künstlichen Würfeln, zusätzlich pro Video kalibriert am
   gelösten Ende. Die sichtbaren Seiten sind dort einfarbig, daraus lernt die KI die
   echten Farben genau dieses Würfels bei genau diesem Licht.
4. Ausrichtung: Die Mittelsteine der sichtbaren Seiten legen fest, welche Seite welche
   ist. Drehungen des ganzen Würfels (x, y, z) sind eigene Züge.
5. Züge finden, rückwärts vom gelösten Würfel:
   - Strahlsuche über alle Züge (18 Seitenzüge, Slices, Wide-Moves, Drehungen).
   - Jeder Frame wird mit allen sichtbaren Stickern verglichen.
   - Verdeckte oder unscharfe Sticker zählen nur begrenzt.
   - Zwischen zwei Frames sind bis zu 3 Züge erlaubt.
6. Scramble: Der Zustand am Anfang des Videos ist der Scramble. Die Inspektion
   bestätigt ihn, denn da wird der Würfel gedreht und mehr Seiten sind sichtbar.
   Daraus wird ein normaler Scramble-Text errechnet.
7. Gegenprobe: Vom gefundenen Scramble aus noch einmal vorwärts suchen. Gültig ist
   eine Rekonstruktion nur, wenn sie mindestens 90 % der gut sichtbaren Frames
   erklärt. Sonst gilt sie als nicht erkannt, und die nächste Variante wird probiert
   (andere Lage, andere Kalibrierung, breitere Suche).
8. Zeit: die Ziffern auf dem Timer lesen. Ist kein Timer sichtbar, gilt: Hände weg vom
   Timer = Start, Hände wieder drauf = Ende.
9. Schritte (Kreuz, F2L, OLL, PLL) werden aus dem Zustand nach jedem Zug bestimmt.

WIE TRAINIERT WIRD
- Künstliche Solve-Videos in genau meinen 3 Kamerawinkeln, mit Händen, Unschärfe,
  Matte und Licht wie in meinen Videos, mit bekannter Lösung. Daran wird jede Stufe
  gemessen.
- Meine echten Videos: Was die Gegenprobe zu mindestens 95 % besteht, wird zu
  Trainingsdaten (Farben, Lage, Erkenner). Danach geht die nächste Runde los.
- Nach jeder Runde messen: Lagefehler, Farben richtig, Züge richtig. Neuer Stand nur,
  wenn er messbar besser ist.

ARBEITSWEISE
- Nicht aufhören, bis die KI jedes meiner Videos fehlerfrei rekonstruiert.
- Keine Ausreden, kein „geht nicht“. Wenn etwas scheitert: Ursache finden, nächste
  Idee, weiter.
- Nicht nachfragen. Ist eine Aufgabe fertig, gibst du dir selbst die nächste.
- Ideen-Liste für neue Aufgaben:
  - bessere Lagesuche,
  - Farbkalibrierung,
  - mehr und realistischere künstliche Daten,
  - schnellere Suche,
  - Timer-Ziffern,
  - Slices und Wide-Moves,
  - Ganzwürfel-Drehungen.
- Fortschritt und offene Aufgaben in ki/PROGRESS.md im Repo festhalten, damit jeder
  nächste Lauf genau dort weitermacht.
- In die App kommt alles, sobald es messbar besser ist:
  - nur Admin,
  - Build-Nummer hochzählen,
  - jedes Script mit Syntax-Check, dazu ein Browser-Test,
  - pushen auf main, auf den grünen Build warten.
  Fragen, ob gepusht werden soll, entfällt.
- Alle Texte zweisprachig (Deutsch/Englisch), keine Emojis.
- Am Morgen: pro Video die echten Messwerte (Züge richtig, Scramble richtig, Zeit) und
  ein Bild. Ehrliche Zahlen, nichts geschönt.