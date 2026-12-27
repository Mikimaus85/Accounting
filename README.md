# Desktop-Programme: Trockenbau Geldverteiler und Mein Geldverteiler

Stand 27.12.2026: Trockenbau 2.21.0, Mein Geldverteiler 61 · © 2026 Miroslav Bojanic · alle Rechte vorbehalten

## Installieren und aktualisieren

**Windows 10/11:** `Windows_Setup.exe` doppelklicken. Meldet Windows „Der Computer wurde durch Windows geschützt“: „Weitere Informationen“ → „Trotzdem ausführen“ (das Programm ist nicht signiert).

**Linux Ubuntu, Mint, Debian:** `.deb` doppelklicken oder `sudo apt install ./Datei.deb`

**Anderes Linux:** `.AppImage` → Rechtsklick → Eigenschaften → „Als Programm ausführen“ erlauben, dann doppelklicken.

**Update:** vorher in der App eine Komplettsicherung machen, dann die neue Datei einfach über die alte Version installieren. Die Daten liegen getrennt vom Programm und bleiben erhalten.

## Daten übernehmen

Das Programm startet leer. Auf dem iPhone eine Komplettsicherung machen, auf den Rechner übertragen und im Programm unter Einstellungen → „Sicherung einlesen“ öffnen. Oder den Google-Abgleich einrichten.

## Google-Abgleich (einmalig)

Google Cloud Console → APIs & Dienste → Anmeldedaten → OAuth-Client öffnen → „Autorisierte Weiterleitungs-URIs“ → hinzufügen:

- Trockenbau: `http://localhost:47115/`
- Geldverteiler: `http://localhost:47116/`

Die vorhandene Adresse stehen lassen. Die Client-ID ist dieselbe wie auf dem iPhone. Eine Google-Anmeldung gilt eine Stunde.

## Gespeicherte Dateien

PDF, ZIP und CSV landen automatisch unter Dokumente → Name der App, sortiert in Ordner wie 01_Sicherungen oder 03_Ausgangsrechnungen. Ändern: Menü Datei.

## E-Mail mit Anhang

„Per E-Mail“ öffnet den fertigen Entwurf mit Anhang im Mailprogramm des Rechners. Gesendet wird erst dort. Zeigt das Mailprogramm ihn als empfangene Nachricht an (zum Beispiel Thunderbird): „Als neu bearbeiten“ wählen (Strg + E). Ohne Mailprogramm liegt der Entwurf im Ordner E-Mail_Entwuerfe.

## Automatische Sicherung

Nach dem Benutzen legt das Programm von selbst eine verschlüsselte `sicherung_JJJJMMTT_HHMMUhr.zip` ab: Dokumente → Name der App → Sicherungsordner → `Automatisch`. Dieser Ordner liegt auf derselben Festplatte, also regelmäßig auf einen USB-Stick oder in eine Cloud kopieren.

## Selbst bauen über GitHub

1. Neues Repository `desktop` anlegen und alle Dateien hochladen.
2. `desktop.yml` öffnen → Stift → vor den Dateinamen `.github/workflows/` tippen → Commit.
3. Actions → „Desktop-Programme bauen“ → Run workflow. Die fertigen Programme liegen danach unter Releases.

Der Bau holt sich immer den neuesten Stand aus `trockenbau` und `Geldverteiler`. Bei einem Update der Web-App also nur Schritt 3 wiederholen.

## Dateien

| Datei | Wofür |
|---|---|
| main.js | Fenster, Menü, Google-Anmeldung, Speichern, E-Mail-Entwurf |
| ablage.js | welche Datei in welchen Ordner kommt |
| preload.js | Meldung „Gespeichert“ und Brücke für die automatische Sicherung |
| prepare.js | holt die Web-App und passt sie für den Rechner an |
| bauen.sh, windows-setup.nsi | bauen die Installationsdateien |
| package.json | verwendete Werkzeuge |
| desktop.yml | automatischer Bau bei GitHub |
