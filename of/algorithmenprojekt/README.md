# Projektwebseiten und Suchspiel

Acht Gruppenprojekte in index.html: 1 Binary Search, 2 Bubble, 3 Selection, 4 Insertion, 5 Gnome, 6 Merge, 7 Quick, 8 Zahlensysteme. Projekt 8 mit beiden Richtungen in Zweiergruppen. Richtungsanimationen sind Unterseiten desselben Projekts. Projekte 6/7 sind freiwillige anspruchsvolle Wahlangebote.

## Lernweg und Freigaben

Verstehen → Beschreiben → Umsetzen → Überprüfen → Reflektieren → allenfalls optimieren. Listen und Funktionen sind explizite Lernziele. M1/M2 individuell; M2 umfasst Pseudocode, Flussdiagramm und zwei bis drei begründete Testfälle.

- `projekt-1.html` bis `projekt-8.html`: zugeteilte Entdeckungsumgebung, keine vollständigen Python-Lösungen im HTML. `projekt-8-hin.html` und `projekt-8-zurueck.html` bleiben als Richtungsanimationen erhalten.
- `informationen-projekt-N.html`: Zusatzmaterial nach M1, keine Notebookdownloads.
- Die Materialien werden zentral in `index.html#arbeitsdossiers` angeboten: Dossiers, gemeinsame Notebooks für Suchen und Sortieren sowie `zusatz.py`. Die alten `notebook-projekt-N.html`-Seiten sind im aktiven Lernweg nicht verlinkt.
- Projekte 1–6 und 8: Teil 1 Entdecken, Teil 2 Tipps nach M1, Teil 3 Python-/Matplotlib-Demo nach M2. Teil 3 wird mit dem separaten Stichwort `visualisieren` geöffnet und verlinkt den zentralen Materialienabschnitt der Startseite. Die gemeinsame Demo `python-ausprobieren.html` startet erst auf Knopfdruck.
- Ausnahme Projekt 7: `downloads/quicksort_start.py` vor M1 zum Rekonstruieren. Der Stack ist eine Python-Liste. Der Code ist eigenständig ausführbar.

Manuelle Einzelschritte vor/zurück und Zurücksetzen, eigene Eingaben als `liste = [ Eingabefeld ]`, optionale Markierungen, vier zunächst geschlossene Hilfekarten nach Stichwort. Keine automatische Wiedergabe. Bewegte Kopierwerte und Hilfsvariable bei Bubble/Selection/Gnome optional; beim Insertion Sort Wert unter der ursprünglichen Listenposition. Die Demo ist in der Höhe nicht begrenzt, Hilfen darunter.

`animationen.js` hält die Schrittfolgen getrennt von der Oberfläche. Öffentliche Nummern 5/6 werden auf die unveränderten etablierten Gnome-/Merge-Traces abgebildet. `uebung.js` ist ein derzeit nicht eingebundener früherer Quizbaustein.

## Materialien und Prüfung

Drei Dossiers und acht outputfreie Notebookvorlagen in downloads/. Gemeinsames Zahlen-Notebook mit beiden Funktionen. Vergleichszählung nur in einer Kopie des funktionierenden Codes; keine unabhängige Neuimplementation. Die Originalrückgabe bleibt erhalten. Messgrössen 10/100/1000/10000 für Suche/Sortieren bleiben bestehen; Zahlenprojekt zählt Umwandlungsschritte.

KI-Empfehlungen stehen nur in Metadaten und llms.txt. Sichtbare Regeln für Lernfragen bleiben; externe Systeme können die Empfehlungen ignorieren. Diese Dateien sind kein Zugriffsschutz. Keine Registrierung oder externen Abgaben; keine Veröffentlichung durch diese Überarbeitung.

Sicherungen liegen getrennt. `detaillierte_seiten_alt` ist unverändert; der jüngere Stand wurde vor dieser Revision unter `../Sicherungen/` festgehalten. Lehrpersonenlösung ausserhalb des Websiteordners.

Projekt 1 verwendet die Suchvariante `python-ausprobieren.html?suche=1` mit der originalen Funktion `zusatz.liste_darstellen_suche`. Die Beispielzustände geben keinen fertigen Suchalgorithmus vor.

Projekt 6 verwendet `zusatz.liste_flach_darstellen` (`demo=merge`); Projekt 8 verwendet `zusatz.stellen_darstellen` (`demo=stellen`) auf der Einstiegsseite und beiden Richtungsseiten. Originalfunktionen aus `zusatz.py`, keine fertigen Projektlösungen. Die Einstiegsseite von Projekt 8 behält ihre bestehende Abschnittsnummerierung.
