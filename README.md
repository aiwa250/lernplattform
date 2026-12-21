# Greenlight Akademie – Lernplattform für Videoproduktion

Statische Website im Aufbau von [basel-verbindet.ch](https://basel-verbindet.ch), inhaltlich neu: Lerninhalte für
Videoproduktion in vier Stufen. Kein Build-Schritt, kein Framework, keine externen Abhängigkeiten – reines
HTML, CSS und JavaScript.

## Starten

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Ein Klick auf `index.html` funktioniert ebenfalls; die Seite läuft vollständig ohne Server.

## Seiten

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite: Hero, Fortschritt, vier Stufen, Aktuelles, Kursaufbau-Teaser |
| `kurse.html` | Alle Kurse mit Suche und Filter nach Stufe |
| `kurs.html?kurs=<slug>` | Kursdetail: Module und Lektionen mit Fortschritt |
| `lektion.html?kurs=<slug>&lektion=<slug>` | Lektion mit Kapiteln, Inhaltsverzeichnis, Kapitel-Navigation |
| `kursaufbau.html` | Lernziele pro Stufe, Erfolgskontrolle mit Terminen, Lernaktivitäten |
| `methodik.html` | Kirkpatrick-Modell (Reaction, Learning, Behavior, Results) und didaktisches Konzept |
| `merkliste.html` | Gemerkte Lektionen und Lernfortschritt |
| `kontakt.html` | Kontakt, Beratung, Feedback |

## Inhaltliche Struktur

Die Kurse liegen in `assets/js/data.js`:

```
Kurs → Modul → Lektion → Kapitel (Übersicht, Theorie, Beispiel, Übung, Zusammenfassung)
```

| Stufe | Kurs | Lernziel |
| --- | --- | --- |
| 1 | Einfaches Video | Erstes eigenes Video |
| 2 | Mittleres Video | Grundlegende Ressourcen für eigene Videos und Fotos |
| 3 | Schweres Video | Selbständig auf Social Media posten |
| 4 | Full Production Prozess | Ganzer Produktionsprozess mit voller Ausrüstung |

Stand: 4 Kurse, 29 Module, 30 Lektionen, 47 Kapitel.

Eine Lektion folgt immer demselben Muster: Kapitelübersicht mit Leitsatz, Konzept, Beispiel, Erläuterung, Übung,
Zusammenfassung.

## Gestaltung

Angelehnt an das Original:

- Inter als Schrift, Anzeigegrössen 30/36 px (mobil/Desktop)
- Akzentfarben `#047edf` (Blau) und `#06e8bd` (Türkis), Textfarbe `#1e4557`
- Pill-Buttons mit 999 px Radius, Karten mit 8 px Radius auf `#f2f7f3`
- Verlaufskarte im Footer, `container-wide` mit max. 1920 px

## Animationen

Alles ohne Bibliothek, `assets/js/motion.js`:

- **Lernpfad auf der Startseite:** Der SVG-Pfad zeichnet sich beim Scrollen (`stroke-dashoffset`, berechnet über
  `getTotalLength()`), ein Marker folgt der Linie: `getPointAtLength()` liefert den Punkt in Nutzerkoordinaten, der
  über die `viewBox` in Prozent der Bühne umgerechnet wird (`left`/`top`). Bewusst ohne `getScreenCTM()`, weil dessen
  Bezugssystem zwischen den Engines abweicht. Aktualisiert wird synchron im `scroll`-Listener mit 16-ms-Grenze, nicht
  über `requestAnimationFrame` – rAF-Callbacks sind in manchen Engines gedrosselt, dann friert der Marker ein.
- **Reveal:** `[data-reveal]`-Elemente blenden beim Eintritt in den Viewport ein (`IntersectionObserver`), Staffelung
  über `--reveal-delay`.
- **Hero:** Titel und Bild laufen einmalig ein (CSS-`@keyframes`).
- **Fallbacks:** ohne JavaScript bleibt alles sichtbar (die `.js`-Klasse wird erst in `motion.js` gesetzt);
  bei `prefers-reduced-motion: reduce` wird der Pfad sofort vollständig gezeichnet und jede Animation abgeschaltet.

Unter 980 px Breite ersetzt eine vertikale Stationsliste den gezeichneten Pfad.

## Funktionales

- **Fortschritt:** pro Kapitel abhakbar, gespeichert in `localStorage` (`glvideo.progress.v1`)
- **Merkliste:** Lektionen merken, gespeichert in `localStorage` (`glvideo.merkliste.v1`)
- **Suche/Filter:** Volltextsuche über Kurse, Module und Lektionen
- **Navigation:** Dropdown „Kurse“, mobiles Menü, Brotkrumen, Kapitel-Navigation vor/zurück

## Anpassen

- **Kursinhalte:** `assets/js/data.js` bearbeiten (`KURSE`, `LERNZIELE`, `TERMINE`, `AKTIVITAETEN`, `KIRKPATRICK`, `AKTUELLES`)
- **Farben und Typografie:** CSS-Variablen am Anfang von `assets/css/styles.css`
- **Beispielvideo:** in `data.js` im Kapitel „Beispiel“ den Platzhalterrahmen durch `<iframe>`/`<video>` ersetzen
