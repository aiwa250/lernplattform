# Greenlight Akademie: Lernplattform Videoproduktion

Statische Website, Neubau 2025: der Lernpfad ist die tragende Struktur aller Seiten. Kein Build, keine
Abhängigkeiten, reines HTML/CSS/JS.

## Starten

```bash
python3 -m http.server 8000   # http://localhost:8000
```

Ein Klick auf `index.html` genügt ebenfalls.

## Seiten

| Datei | Inhalt |
| --- | --- |
| `index.html` | Hero mit Pfad-Bühne (vier Stationen, Ringe), Fortschritts-Panel, Kennzahlen, Aktuelles |
| `kurse.html` | Vier Stufen als Karten mit Ring und Modul-Chips |
| `kurs.html?kurs=<slug>` | Modul-Stationen mit Verbindungspfaden, Lektionen, Kursring |
| `lektion.html?kurs=..&lektion=..` | Kapitel-Schiene links (gefüllt nach Fortschritt), Kapitel rechts |
| `kursaufbau.html` | Ansteigender Pfad mit vier Lernzielen, Tabellen, Lernaktivitäten |
| `methodik.html` | Kirkpatrick-Ebenen als Pfad plus Konzepttext |
| `merkliste.html` | Mini-Pfad über die Stufen, gemerkte Lektionen |
| `kontakt.html` | Kontakt, Beratung, Einstieg |

## Struktur

```
Kurs → Modul → Lektion → Kapitel (Übersicht, Theorie, Beispiel, Übung, Zusammenfassung)
```

4 Kurse, 29 Module, 30 Lektionen, 47 Kapitel in `assets/js/data.js`.

## Animation und Fortschritt

`assets/js/path.js`:

- **Pfad zeichnen:** `stroke-dasharray` aus `getTotalLength()`, Fortschritt aus der Scrollposition
  (`stroke-dashoffset`). Startanimation zeichnet beim Laden von 0 bis zur aktuellen Position.
- **Punkt auf dem Pfad:** `getPointAtLength()` liefert Nutzerkoordinaten, die über die `viewBox` in Prozent
  umgerechnet werden (`left`/`top`). Bewusst ohne `getScreenCTM()`, dessen Bezugssystem je Engine abweicht.
  Updates laufen synchron im `scroll`-Listener, nicht über `requestAnimationFrame` (in WebKit gedrosselt).
- **Verbindungspfade** zwischen Modulen zeichnen beim Scrollen, erledigte Module sind voll gefüllt.
- **Fortschritt:** Kapitel-Häkchen, Ringe (Kurs, Modul), Balken (Lektion, global), Kapitel-Schiene, Mini-Pfad.
- **Fallbacks:** ohne JavaScript bleibt alles sichtbar, `prefers-reduced-motion` schaltet Animationen ab,
  unter 900 px ersetzt eine Stationsliste die breite Pfad-Bühne.

Fortschritt und Merkliste liegen in `localStorage` (`glvideo.progress.v1`, `glvideo.merkliste.v1`).

## Gestaltung

Inter, Akzente `#047edf` und `#06e8bd`, Text `#12242c`, Flächen `#f5fafb`, Karten mit 16 px Radius,
Shell 1240 px. Alle Tokens oben in `assets/css/styles.css`.
