# Wochenplaner

Der Wochenplaner erstellt ein A4-Deckblatt für die Klasse. Das Blatt lässt sich direkt bearbeiten, drucken und als PDF speichern.

[Im Browser öffnen](https://onuresko.github.io/Wochenplaner/) · [Wochenplaner herunterladen](https://github.com/onuresko/Wochenplaner/releases/latest/download/Wochenplaner.html) · [Alle Versionen und Neuerungen](https://github.com/onuresko/Wochenplaner/releases)

## Einstieg

1. Öffne den Wochenplaner über den Browserlink oder lade `Wochenplaner.html` für die Offline-Nutzung herunter.
2. Trage unter „Gestaltung“ deine Klasse und den Zeitraum ein. Im Layout „Schulkinder“ kannst du ein passendes Wochenmotiv auswählen. Im Layout „Modern“ kannst du dein Klassentier festlegen.
3. Ersetze die Beispielaufgaben oder klicke unter „Aufgaben“ auf „Texte leeren“. Die Symbole für Material und Sozialform kannst du für jede Aufgabe einzeln ändern.
4. Wähle unter „Rückmeldung“ die Kontrollspalten, Bemerkungen und Unterschriften.
5. Speichere das Blatt als PDF. Über das Menü neben „PDF speichern“ kannst du auch einen Klassensatz mit wechselnden Motiven ausgeben.

## Im Dock auf dem Mac

Öffne den [Wochenplaner](https://onuresko.github.io/Wochenplaner/) ab macOS Sonoma 14 in Safari. Wähle im Menü „Ablage“ den Eintrag „Zum Dock hinzufügen“. Prüfe den Namen „Wochenplaner“ und das Kalendersymbol und klicke auf „Hinzufügen“.

Die Web-App hat ihren eigenen Speicher. Wenn du bereits Pläne im Browser angelegt hast, übertrage sie mit der [privaten Sicherung](#vorlagen-und-sicherungen).

## Klassentiere

Wähle unter „Gestaltung“ das Layout „Modern“. Klicke auf das Bild im Wochenplan oder auf „Alle 25 Tiere“. Du kannst auch den Papierflieger ohne Tier verwenden. Mit „In Farbe drucken“ wechselst du zwischen Farbe und Graustufen.

Das Tier bleibt beim Wochenwechsel und auf allen Blättern eines Klassensatzes gleich. Wenn du mehrere Klassen unterrichtest, kannst du für jede Klasse eine eigene Vorlage mit ihrem Tier speichern.

## Updates

Unter „Version und Updates“ im Menü neben „PDF speichern“ kannst du jederzeit nach einer neuen Version suchen. Wenn du die automatische Prüfung einschaltest, fragt die App beim Öffnen höchstens einmal täglich die letzte öffentliche Version bei GitHub ab. Die Prüfung sendet keine Wochenplaninhalte. GitHub erhält dabei die üblichen Verbindungsdaten.

Mit einem GitHub-Konto kannst du über „Watch“, „Custom“ und „Releases“ die Benachrichtigungen zu neuen Versionen abonnieren. Welche Nachrichten du per E-Mail bekommst, hängt von deinen GitHub-Einstellungen ab.

## Vorlagen und Sicherungen

Die App speichert Entwurf und Vorlagen lokal im jeweiligen Browser, sofern dieser das zulässt. Ein anderer Dateipfad, Browser oder Rechner kann einen eigenen Speicher haben. Sichere deine Daten vor einem Wechsel über „Version und Updates“ und „Private Sicherung herunterladen“. Öffne die Sicherung in der neuen Version über „Plan oder Vorlage öffnen“.

Eine private Sicherung enthält auch Namen und Bemerkungen. Gib sie nicht weiter. Mit „App ohne eigene Daten weitergeben“ erhältst du eine neutrale Kopie der App. Eine separat exportierte Vorlage enthält Klasse und gegebenenfalls Aufgabentexte. Prüfe diese vor der Weitergabe. Stelle keine Schülerdaten in GitHub-Issues ein.

## Quellcode

Die ausführbare Datei ist `index.html`. Die bearbeitbaren Quelldateien liegen in `src/`. Schriften, Motive, PDF-Bibliotheken und ihre Lizenztexte sind direkt in der HTML-Datei enthalten. Das Programm `build.py` übernimmt diese Daten beim Erstellen einer neuen Version.

- In `src/model.js` stehen die Felder und die Startvorlage.
- Für ein weiteres Klassentier ergänze eine eindeutige Kennung in `animalLabels` und in den Bilddaten unter `animals`. Pro Tier enthalten `color`, `mono` und `thumb` je ein Base64-kodiertes JPEG für Farbdruck, Graustufen und Vorschau. Die Galerie zeigt die Einträge in der Reihenfolge von `animalLabels` an.
- `src/year.js` und `src/recommend.js` steuern den Bildkalender. Die Ferien in Baden-Württemberg folgen dem [Ferienkalender des Landes](https://km.baden-wuerttemberg.de/de/service/ferien) bis Sommer 2030.
- `src/derived.js` und `src/paint.js` zeichnen die PDF-Seite. Die Vorschau zeigt dieselbe PDF.
- `src/updates.js` enthält die Versionsnummer und die Update-Prüfung.
- `src/app-icon.svg` und `src/tab-icon.svg` enthalten die Symbole. Nur bei Änderungen an den Grafiken brauchst du Node.js mit `sharp`. Erzeuge dann mit `node src/render-icons.cjs` die PNG-Dateien neu und baue anschließend die App.

### Neue Version erstellen

Passe die Versionsnummer in `src/updates.js` an und ergänze die Neuerungen in `CHANGELOG.md`. Zum Erstellen genügt Python 3.

```sh
python3 build.py --release release
python3 build.py --check
```

Der erste Befehl aktualisiert `index.html` und erzeugt `release/Wochenplaner.html`. Die Webversion verweist auf das Manifest und die PNG-Symbole. Die eigenständige Datei enthält das Tab-Symbol direkt und benötigt keine weiteren Dateien.

Prüfe vor dem Veröffentlichen ein Deckblatt, den PDF-Export und das Öffnen einer bestehenden Vorlage. Übernimm die Quelldateien und die aktualisierte `index.html` gemeinsam ins Repository. Erstelle dann eine reguläre GitHub-Veröffentlichung mit einem Tag wie `v1.0.0` und hänge die Datei `Wochenplaner.html` unter genau diesem Namen an. So bleibt der Downloadlink gleich.

Zum Bearbeiten der eingebetteten Bilddaten kannst du `python3 build.py --export-assets bilder.json` verwenden. Die überarbeitete Datei bindest du mit `python3 build.py --assets bilder.json --release release` ein. Bei neuen Motiven müssen Bild, Vorschaubild, Beschriftung und Themenzuordnung zusammenpassen.
