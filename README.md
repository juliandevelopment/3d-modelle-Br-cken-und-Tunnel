# Lübecker Puppenbrücke – Interaktive 3D-App

Eine Android-App, mit der die Lübecker Puppenbrücke als möglichst realitätsnahes 3D-Modell erkundet werden kann. Einzelne Figuren und Schmuckvasen sollen antippbar sein und historische Informationen anzeigen.

## Projektziele

- Realistische digitale Rekonstruktion der Brücke und ihres Figurenschmucks.
- Jede Statue und jede Vase als separat auswählbares 3D-Objekt.
- Touch-Steuerung: drehen, zoomen und verschieben.
- Informationskarten mit Name, Bedeutung, Attributen und Quellen.
- Zunächst lokal auf einem Android-Emulator und später auf einem echten Gerät testen.

## Geplanter Technologie-Stack

- **3D-Erstellung:** Blender
- **Austauschformat:** glTF 2.0 / GLB
- **Android:** Kotlin + Jetpack Compose
- **3D-Rendering:** SceneView (Google Filament)
- **Daten:** versionierte JSON-Datei im App-Projekt

Die genaue Bibliotheksversion wird beim Anlegen des Android-Projekts gegen die aktuelle Dokumentation geprüft.

## Entwicklungsphasen

1. **Referenzsammlung:** Ansichten der Brücke, Figuren, Vasen und Maße sammeln; Rechte und Quellen dokumentieren.
2. **3D-Blockout:** Brückenkörper, Geländer, Sockel und Aufstellungspositionen modellieren.
3. **Figuren:** Figuren und Vasen einzeln modellieren bzw. aus geeigneten Referenzdaten rekonstruieren.
4. **Optimierung:** UVs, Materialien, Polygonzahl, Beleuchtung und GLB-Export für Mobilgeräte.
5. **Android-Viewer:** Modell laden, Kamera-Gesten und Objekt-Tap-Auswahl implementieren.
6. **Inhalte:** Historisch geprüfte Texte, Quellen und gegebenenfalls Detailbilder integrieren.

## Wichtiger historischer Hinweis

Die Originalfiguren aus Sandstein wurden 1774–1776 von Dietrich Jürgen Boy geschaffen. Auf der Brücke stehen heute Nachbildungen; die Originale befinden sich im St.-Annen-Museum. Die Hansestadt Lübeck nennt sieben Statuen und vier Vasen. Die genaue Zuordnung und Reihenfolge der einzelnen Objekte wird vor dem finalen Modell anhand verlässlicher Referenzen geprüft.

## Ordnerstruktur (Ziel)

```
app/                  Android-App
  src/main/assets/
    models/           puppenbruecke.glb
    data/             sculptures.json
docs/                 Recherche und Modellierungsnotizen
blender/              Blender-Projektdateien und Export-Skripte
references/           Quellenverzeichnis (keine ungeklärten Fremd-Bilder)
```

## Quellen zum Einstieg

- [Hansestadt Lübeck – Puppenbrücke](https://www.luebeck.de/de/stadtleben/tourismus/luebeck/sehenswuerdigkeiten/bruecken-von-luebeck/puppenbruecke)
- [Kunst@SH – Brückenfiguren von Dietrich Jürgen Boy](https://sh-kunst.de/)
- [SceneView-Dokumentation](https://sceneview.github.io/docs/)

## Status

Aktuell: Projektplanung und Referenzrecherche. Es gibt noch kein fertiges 3D-Modell.
