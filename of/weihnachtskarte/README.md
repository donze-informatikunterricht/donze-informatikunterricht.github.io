# Weihnachtskarte

Statische GitHub-Pages-Aktivität. Den Ordner `weihnachtskarte` in das veröffentlichte Verzeichnis des Repositorys kopieren und `weihnachtskarte/` verlinken. Keine Installation, kein Build, keine externen Bibliotheken.

Lokal: im übergeordneten Ordner `python -m http.server 8000` ausführen und im Browser `http://localhost:8000/weihnachtskarte/` öffnen. Für PNG-Export bitte HTTP statt file:// verwenden.

## Für Codex

- index.html: Oberfläche; style.css: Layout; script.js: Editor, SVG-Validierung, Hilfe, Canvas-Komposition, Export und localStorage.
- SVG wird als Bild gerendert; nur eine begrenzte Menge SVG-Elemente und lokale Fragmentreferenzen sind erlaubt. Kein JavaScript oder externe Ressourcen im Schülercode.
- PNG kombiniert Hintergrund (mittig zugeschnitten) und SVG; SVG/HTML exportieren nur den Vordergrund. Raster ist eine separate Canvas-Ebene.
- Bildquellen aus Vektorgrafik.zip stehen in bilder/readme.txt. Vor Veröffentlichung Nutzungsrechte prüfen. Keine Musterlösungen übernommen.
- Uploads werden lokal auf maximal 1600 Pixel Kantenlänge verkleinert. Speicherung ist browserabhängig.
- Testplan: Galerie, Upload, Farben, Formate, ungültiges SVG, Hilfe einfügen, Raster, beide Seitenleisten, Reload, PNG/SVG/HTML-Downloads, mobile Ansicht. Browser-End-to-End-Test noch offen.

## SVG-Referenz

Die Lasche «SVG-Elemente» öffnet im gemeinsamen linken Werkzeugbereich ein Nachschlagewerk mit Grundlagen und fortgeschrittenen Themen. Beispiele zeigen SVG-Grafiken mit separaten Hilfsmarkierungen, Attributtabellen, Code und Experimentieraufträgen. Nur «Code einfügen» übernimmt Formen in den Editor; Hilfslinien bleiben ausserhalb der Karte. IDs werden beim Einfügen neu vergeben.

Prüfung der Überarbeitung: JavaScript-Syntax und XML-Struktur aller 16 Beispiele geprüft. Eine visuelle Browserprüfung, Klicktests und erneute Exporttests stehen weiterhin aus, da der Browserzugriff in der Sitzung nicht verfügbar war.

## Abschliessende Überarbeitung (10. Dezember 2026)

Geändert: index.html, style.css, script.js, colors.js und diese Dokumentation.

- Gemeinsame Fensterhöhe für Werkzeugbereich, SVG-Code und Vorschau auf breiten Bildschirmen; internes Scrollen, Umbruch auf schmalen Fenstern.
- Einheitliche Begriffe und helle Hinweise; Hauptfarben rechnerisch mit mindestens 4.5:1 Textkontrast geprüft.
- Einfügen serialisiert die Bausteine im SVG-Kontext, sodass der geerbte SVG-Namensraum nicht pro Element wiederholt wird. ID-Anpassung und Sicherheitsprüfung bleiben bestehen.
- Erläuterungen zu Namespace, viewBox, Polygonfüllung, Drehwinkel, Pfadschluss und Verweisen korrigiert. Ergänzt: Deckkraft, Bézierkurven, Schriftfamilien, Eckrundungen, RGB und Hex.
- Farbsuche normalisiert Leerzeichen, Gross-/Kleinschreibung, RGB-Klammern und Hex-Raute. Die zwei nicht standardisierten Namen sind entfernt.
- XML-Syntaxfehler zeigen die vom Browser gemeldete Zeile, sofern vorhanden; Spalten werden wegen intern ergänztem Namespace nicht angezeigt. Führende Leerzeilen bleiben erhalten. Die Vorschau kennzeichnet den letzten gültigen Stand.
- Eigene viewBox-Abmessungen erscheinen als eigenes Format; Projekt speichern (HTML) ist klar von PNG und SVG getrennt.

Tatsächlich ausgeführte Prüfungen: node --check für beide JavaScript-Dateien; Aufbau der 17 Hilfseinträge mit DOM-Testdouble samt Einfüge-Handlern; XML-Prüfung von 17 Bausteinen und 26 generierten Hilfsgrafiken; eindeutige HTML-IDs und Laschenziele; RGB-/Hex-Suchnormalisierung; Kontrastberechnung der Hauptfarben.

Nur anhand des Quellcodes geprüft: Sicherheitsfilter, Namensraumbehandlung, ID-Referenzen, Canvas-Komposition, Raster/Koordinaten für negative und gebrochene viewBox-Werte, localStorage-Fehlerbehandlung sowie Import/Export. Dies sind keine bestandenen Browser-Funktionstests.

Offene Abnahme: tatsächliche Einfügeklicks und mehrfaches Einfügen von defs/use; PNG/SVG/Projekt-Rundlauf mit allen fünf Hintergrundmodi; Reload und Speicherquoten; kleine/grosse Fenster und Browserzoom; negative/gebrochene viewBox in Darstellung und Export. Browseranbindung war nicht verfügbar; der Versuch über native Chrome-Steuerung lief in ein Timeout.

Bewusst nicht ergänzt: automatischer Editor-Zeilenumbruch (Synchronisation der Markierung und Zeilennummern), Fehlerspalten und Zeilenmarkierung (keine browserübergreifend verlässlich verfügbaren Positionen), Hintergrunddarstellung beim direkten Öffnen der HTML-Projektdatei (Projektformat bleibt einfach und portabel).
