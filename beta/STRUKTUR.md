# Arbeitszeit Beta – Architektur ab 6.5.0 Beta 4

Die Beta ist eine PWA mit einem gemeinsamen Dokument und der bisherigen Navigation. Die Produktiv-App im Hauptverzeichnis wird nicht verändert. HTML-Fragmente sind keine separat aufrufbaren Anwendungen; sie werden von `beta/index.html` aus eingebunden.

## Dateien und Zuständigkeiten

- `index.html`: App-Start, CSS-Links, Manifest, Ladehinweis.
- `pages/dashboard/`, `pages/capture/`, `pages/calendar/`, `pages/timeaccount/`: statische Haupt- und Unterseiten, Formulare und Widgets.
- `pages/settings/`: statische Einstellungsabschnitte und Vorlagen (allgemein, Soll-/Standardzeiten, Urlaub, Export/Backup, App-Informationen, Designvorschau, Gesten, Haptik).
- `pages/dialogs/`: gemeinsame Bestätigungsdialoge und Sheet-Grundgerüst.
- `components/`: App-Grundgerüst, Header, Navigation, Drawer und gemeinsame UI-Vorlagen (Karten, Felder, Aktionen, Schalter, Auswahl- und Listenzeilen).
- `css/`: bisherige vier Stylesheets; ihre Reihenfolge und Kaskade bleiben erhalten.
- `js/`: die 18 bisherigen Fachskripte plus `layout-loader.js`. Die historisch verketteten Initialisierungen verbleiben in `app.js`. Dynamische Seiten, beispielsweise Kostenstellen, Fahrten, Ausgaben und Widgetverwaltung, werden weiterhin zur Laufzeit aus den Fachfunktionen aufgebaut; hierfür werden gemeinsame HTML-Vorlagen genutzt. Noch keine vollständige Trennung in unabhängige ES-Module.
- `sw.js`: versionierter Offline-Cache, getrennt von der Produktiv-App.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: unveränderte Beta-Installationskennung und Symbole.

## Vorlagen ändern

`<!-- az:include pages/...html -->` bindet ein anderes lokales Fragment ein. Die Fragmente werden vor der JavaScript-Initialisierung geladen; `azTemplates.fragment()` bzw. `azTemplates.element()` erzeugen frische DOM-Kopien für dynamische Ansichten. Ein Element-Template benötigt genau ein Wurzelelement. Bestehende IDs, Klassen und die Reihenfolge der Felder sind Teil der Anbindung an die bisherige Logik. Keine zweite Kopie derselben ID anlegen. Texte aus Benutzerdaten weiter über `textContent` setzen, nicht als HTML einsetzen.

Neue Fragmente in `js/layout-loader.js` und `sw.js` eintragen. Bei einem neuen Patch die Build-/Cachekennung, die geänderten Ressourcen-URLs sowie die Versionsanzeigen zusammen aktualisieren. Es ist kein zusätzlicher Build-Schritt für GitHub Pages nötig.

## Praxistest nach dem Update

1. Beta online laden, unter App-Informationen Beta 8 prüfen und erst nach vollständiger Installation des Service Workers offline testen.
2. Startseite, Erfassung, Kalender, Zeitkonto, Mehr und Unterseiten öffnen. Schalter, Auswahlfelder, Zeit-/Datumsauswahl und Dialoge prüfen.
3. Einstempeln, laufenden Beginn bearbeiten, ausstempeln, Kontrollfenster bearbeiten und speichern. Originalzeiten in den Tagesdetails prüfen.
4. Urlaub, Sollzeiten, Fahrten, Ausgaben, Baustellen, Kostenstellen, Designprofile und Widgets mit Testdaten prüfen.
5. JSON-Sicherung in der Beta exportieren und wieder importieren; die Hauptversion und ihre Daten müssen unverändert bleiben.
6. Beta online aktualisieren, anschließend im Flugmodus erneut öffnen. Die App muss alle Ansichten ohne Netzwerk anzeigen können. Apple-Kurzbefehle separat in der Beta prüfen.

Hinweis: Beide Apps teilen weiterhin dieselbe Web-Origin. Speicherschlüssel und Cache-Namen sind logisch getrennt. Das Löschen sämtlicher Websitedaten betrifft gegebenenfalls beide Apps.

## Beta 5 – gemeinsame Formular- und Ergebnisdarstellung

`unifyForm650()` nutzt die bestehenden Karten-/Feldvorlagen und belässt die Originalfelder im DOM. `applySharedDesign650()` verbindet die restlichen statischen Formulargruppen (Feierabendrechner, Urlaubsplanung) mit den gemeinsamen Formularzeilen. Die CSS-Klassen `uiForm650`, `uiSurface650`, `uiResult650` verwenden die Designprofilvariablen. Uhrzeit- und Auswahlfelder benutzen weiterhin `timePicker52()` und `controls6430`; Datumsfelder bleiben native Datumseingaben. Spezialisierte Ansichten und historische Regeln bleiben erhalten, bis sie einzeln auf Abhängigkeiten geprüft wurden.

## Beta 6 – PDF-Export

`js/pdf.js` erzeugt lokale PDF-1.4-Dateien aus den vorhandenen Berichtsansichten. `printReport640()` ist der gemeinsame Einstieg; PDF-Download, optionales Datei-Teilen und Browserdruck nutzen dieselben Berichtsdaten. Die PDF-Ausgabe verwendet A4-Hochformat bzw. Querformat für Tabellen, wiederholte Tabellenüberschriften, automatische Seitenumbrüche und Seitenzahlen. Sie benötigt keine externe Bibliothek oder Netzwerkverbindung. Diagrammwerte werden textuell ausgegeben. Standardfonts mit WinAnsi; nicht unterstützte Zeichen werden als Unicode-Codepunkte kenntlich gemacht.

## Beta 7 – kompakte Werbungskosten

`taxSummaryPdf657(year)` in `js/pdf.js` verwendet die vorhandenen `taxReport640`- und `serviceReport643`-Berechnungen. `taxPdfFormat657` in `js/app.js` bestimmt den Umfang für Download, Teilen und Drucken. Die Detailausgabe und alle anderen Berichtstypen bleiben erhalten.

## Beta 8 – Bedienung & Navigation

`mountPunchReview658` nutzt weiterhin die bestehende Speichertransaktion, inklusive Fahrten und Kostenstellen. Die Originalstempel bleiben erhalten. Zusätzliche Pausenintervalle werden als Minuten in das bestehende Datenmodell übernommen. `renderHistory658` gruppiert bestehende Zeitkontobuchungen nach Datum; der CSV-Export bleibt unverändert.
