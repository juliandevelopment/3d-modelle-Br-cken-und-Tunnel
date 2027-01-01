# Modellierungsplan: Lübecker Puppenbrücke

## Zielbild
Eine maßstäbliche, visuell glaubwürdige Rekonstruktion der Puppenbrücke. Architektur, Statuen und Vasen bleiben getrennte Objekte. Jedes Objekt erhält einen stabilen technischen Namen (z. B. `statue_merkur`) für die spätere Auswahl in der App.

## Empfohlener Workflow

### 1. Referenzen sammeln
- Gesamtansichten von beiden Brückenseiten und beiden Stirnseiten.
- Jede Statue von vorne, hinten, links, rechts und möglichst schräg oben/unten.
- Nahaufnahmen von Attributen (z. B. Gegenstände in Händen, Tiere, Sockelreliefs).
- Aufstellungspositionen und Blickrichtungen dokumentieren.
- Bildrechte und Herkunft für jedes Referenzbild notieren.

### 2. Maßstab und Blockout
- Einheiten in Blender auf Meter stellen.
- Zuerst Brückenlänge, Breite, Bögen, Geländer, Pfeiler, Sockel und Figurenpositionen modellieren.
- Mit einfachen Platzhalter-Meshes prüfen, ob alle Objekte richtig angeordnet sind.
- Maße nur als gemessen kennzeichnen, wenn sie tatsächlich gemessen wurden; sonst als Näherung dokumentieren.

### 3. Detailmodellierung
- Architektur: große Formen zuerst, dann Steinprofile, Fugen und dezente Verwitterung.
- Figuren: Silhouette und Pose, danach Kleidung, Gesichter, Hände und symbolische Attribute.
- Vasen: Gefäßkörper und Reliefs als eigene Objekte.
- Realistische Materialien: Sandstein-/Kunststein-Anmutung, aber keine übertriebene Oberflächenstruktur.

### 4. GLB-Export
- Eine GLB-Datei mit getrennten Meshes und eindeutigen Namen exportieren.
- Transformationswerte anwenden, Normalen prüfen, Texturen einbetten.
- Für Mobilgeräte Polygonzahl und Texturauflösung begrenzen.
- Auswahl testen: jedes Mesh muss in der App eindeutig identifizierbar sein.

## Geplante Objekt-IDs
- `bridge_deck`, `bridge_arch_01...`, `railing_...`, `pedestal_...`
- `statue_freiheit`, `statue_merkur`, `statue_frieden`, `statue_neptun`, `statue_eintracht`, `statue_buergertugend`, `statue_klugheit`
- `vase_01` bis `vase_04`

Die IDs sind technische Platzhalter und keine Aussage über die exakte Reihenfolge. Die Positionen müssen anhand von Referenzfotos verifiziert werden.

## Qualitätsstufen
1. Blockout: Proportionen und Aufstellung.
2. Silhouette: Figuren eindeutig erkennbar.
3. Detail: Attribute, Gewänder und Reliefs.
4. Material: Steinoberfläche, Licht und Schatten.
5. Mobile Optimierung: flüssige Darstellung und zuverlässige Objekt-Treffer.
