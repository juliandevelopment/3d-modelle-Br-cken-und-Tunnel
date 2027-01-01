# Puppenbrücke – Browser-Prototyp

Dieser Prototyp ist der erste interaktive Entwicklungsschritt. Er verwendet Three.js direkt aus einem CDN und benötigt deshalb zunächst keine lokale Installation von Blender, Android Studio, Node.js oder Python.

## Lokal auf Windows starten

Die HTML-Datei sollte über einen lokalen Webserver geöffnet werden, nicht per Doppelklick mit `file://`, weil der Browser sonst das Laden der JSON-Daten blockieren kann.

1. Visual Studio Code installieren: https://code.visualstudio.com/
2. Das GitHub-Repository in Visual Studio Code öffnen (alternativ als ZIP herunterladen und entpacken).
3. In Visual Studio Code die Erweiterung **Live Server** installieren.
4. Im Explorer `prototype/index.html` öffnen und mit der rechten Maustaste **Open with Live Server** wählen.
5. Die Seite öffnet sich im Browser. Änderungen an den Dateien werden nach dem Speichern neu geladen.

## Bedienung

- Linke Maustaste ziehen: Modell drehen
- Mausrad: hinein- und herauszoomen
- Rechte Maustaste ziehen: Ansicht verschieben
- Figur oder Vase anklicken: Informationen anzeigen
- „Ansicht zurücksetzen“: Kamera auf Startposition setzen

## Aktueller Modellstatus

- Brücke: grober geometrischer Blockout, noch keine korrekten Gewölbe oder Maßverhältnisse
- Figuren: abstrakte Platzhalter, keine Rekonstruktionen der Originalskulpturen
- Vasen: vereinfachte Platzhalter ohne Reliefs
- Interaktion: Auswahl über 3D-Klick oder Objektliste
- Inhalte: werden aus `../app/src/main/assets/data/sculptures.json` geladen

## Nächste Modellierungsstufe

1. Referenzfotos der Brücke aus mehreren Blickwinkeln sammeln.
2. Brückenmaße und Positionen der elf Objekte verifizieren.
3. Brückengewölbe, Geländer, Sockel und Figuren anhand der Referenzen modellieren.
4. Platzhalter schrittweise durch getrennte, benannte 3D-Objekte ersetzen.
5. Später das fertige Modell als GLB exportieren und in den Android-Viewer übernehmen.
