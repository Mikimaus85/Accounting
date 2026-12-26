# Desktop-Programme: Trockenbau Geldverteiler und Mein Geldverteiler

© 2026 Miroslav Bojanic · alle Rechte vorbehalten

## Installieren

**Windows 10/11:** `…_Windows_Setup_….exe` doppelklicken. Meldet Windows „Der Computer wurde durch Windows geschützt“: „Weitere Informationen“ → „Trotzdem ausführen“ (das Programm ist nicht signiert).

**Linux Ubuntu, Mint, Debian:** `.deb` doppelklicken oder `sudo apt install ./Datei.deb`

**Anderes Linux:** `.AppImage` → Rechtsklick → Eigenschaften → „Als Programm ausführen“ erlauben, dann doppelklicken.

## Daten übernehmen

Das Programm startet leer. Auf dem iPhone eine Komplettsicherung machen, auf den Rechner übertragen und im Programm unter Einstellungen → „Sicherung einlesen“ öffnen. Oder den Google-Abgleich einrichten.

## Google-Abgleich (einmalig)

Google Cloud Console → APIs & Dienste → Anmeldedaten → OAuth-Client öffnen → „Autorisierte Weiterleitungs-URIs“ → hinzufügen:

- Trockenbau: `http://localhost:47115/`
- Geldverteiler: `http://localhost:47116/`

Die vorhandene Adresse stehen lassen. Die Client-ID ist dieselbe wie auf dem iPhone. Eine Google-Anmeldung gilt eine Stunde.

## Gespeicherte Dateien

PDF, ZIP und CSV landen automatisch unter Dokumente → Name der App, sortiert in Ordner wie 01_Sicherungen oder 03_Ausgangsrechnungen. Ändern: Menü Datei.

## Selbst bauen über GitHub

1. Neues Repository `desktop` anlegen und alle Dateien hochladen.
2. `desktop.yml` öffnen → Stift → vor den Dateinamen `.github/workflows/` tippen → Commit.
3. Actions → „Desktop-Programme bauen“ → Run workflow. Die fertigen Programme liegen danach unter Releases.

Der Bau holt sich immer den neuesten Stand aus `trockenbau` und `Geldverteiler`. Bei einem Update der Web-App also nur Schritt 3 wiederholen.

## Dateien

| Datei | Wofür |
|---|---|
| main.js | Fenster, Menü, Google-Anmeldung, Speichern |
| ablage.js | welche Datei in welchen Ordner kommt |
| preload.js | Meldung „Gespeichert“ |
| prepare.js | holt die Web-App und passt sie für den Rechner an |
| bauen.sh, windows-setup.nsi | bauen die Installationsdateien |
| package.json | verwendete Werkzeuge |
| desktop.yml | automatischer Bau bei GitHub |
