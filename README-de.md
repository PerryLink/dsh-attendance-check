# dsh-attendance-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Rein lokales Zeiterfassungs- und Überstunden-Abgleich-Plugin für DeepSeek Harness: prüft Tagesstunden, Überstundengrenzen, fehlende Buchungen und kurze Pausen aus einer Stempel-CSV und erstellt Monatsübersichten sowie SHA-256-geprüfte CSV-Exporte.**

![dsh-attendance-check Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine Laufzeitabhängigkeiten

## Überblick

`dsh-attendance-check` prüft lokale Stempel-CSVs (≤ 20 MB) offline gegen konfigurierbare Standards: Tagesarbeitszeit (Standard 8 Std.), tägliche Überstundengrenze (3 Std.), monatliche Überstundengrenze (36 Std.) und Mindestpause (60 Min.). Es liefert nach Schweregrad sortierte Verstöße, monatliche Mitarbeiter-Übersichten und Abgleich-CSVs mit SHA-256-Prüfsumme, ohne Quelldateien zu verändern.

> **Statushinweis**: Derzeit `alpha` und ausschließlich mit öffentlichen synthetischen Testdaten geprüft; enthält keine echten Mitarbeiterdaten und erhebt keinen Anspruch auf Produktionsreife, Lohnabrechnung, Rechts- oder Prüfungsberatung.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. Registrierung prüfen und das Referenzbeispiel ausführen:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. Den Agenten mit Ihrer Stempel-CSV anweisen:

```text
Prüfe diese Stempel-CSV mit 6 Mitarbeitenden und 5 Arbeitstagen anhand von 8 Std. Regelarbeitszeit, 3 Std. Tages- und 36 Std. Monats-Überstundengrenze, liste Verstöße auf und exportiere die Abgleich-CSV.
```

![dsh-attendance-check Schnellstart-Ausgabe](docs/assets/quickstart.png)

Zum Deinstallieren `dsh plugin --profile <profile> remove dsh-attendance-check` ausführen.

## Kernfunktionen

- **Tagesstunden & Nachtschichten**: Berechnet `clock_out - clock_in - break_minutes` und unterstützt Nachtschichten als `次日 HH:MM` oder `24:00`–`29:59`.
- **Tages- & Monatsgrenzen**: Markiert tägliche Überstunden über 3 Std. (`over_limit`, mittel) und monatliche Überstunden über 36 Std. / 2.160 Min. (`over_limit`, hoch).
- **Nicht blockierende Anomalie-Erfassung**: Protokolliert fehlende Buchungen (`E_ATT_MISSING_PUNCH`) und kurze Pausen (`E_ATT_REST_SHORT`) nach Schweregrad geordnet (fehlende Buchung 30 > Monatsgrenze 25 > Tagesgrenze 20 > kurze Pause 10).
- **Monatsauswertung & CSV-Export**: Fasst Soll-/Ist-Arbeitstage und Überstunden pro Mitarbeiter und Monat zusammen und exportiert eine CSV mit chinesischen Spaltenköpfen samt `sha256`.

## Funktionsweise

![dsh-attendance-check Ablaufdiagramm](docs/assets/dsh-attendance-check-flow-v5-light.svg)

Jede Stempelzeile durchläuft eine sechsstufige Prioritätspipeline (Wochenende überspringen → fehlende Buchung → Tagesgrenze → kurze Pause → Feiertag → Überstunden → normal) und speist die sortierte Verstoßliste sowie den Monatszähler vor `attendance_summary` und `attendance_export`.

## Befehle, Tools & UI

| Tool | Risiko | Zweck |
|---|---|---|
| `attendance_check` | R0 schreibgeschützt | Prüft Tagesstunden, Überstunden, fehlende Buchungen, kurze Pausen und sortierte Verstöße |
| `attendance_summary` | R0 schreibgeschützt | Fasst Soll-/Ist-Tage, Überstundensummen, Anomalien und Monatsgrenz-Flags zusammen |
| `attendance_export` | R1 lokaler Schreibzugriff | Exportiert die tägliche Abgleich-CSV unter `$DSH_HOME/dsh-attendance-check/exports/` mit `sha256` |

## Konfiguration

Es sind keine Cordis-Konfigurationsschlüssel auf Profilebene erforderlich; alle Regelparameter werden pro Tool-Aufruf übergeben. Vollständige Parametertabelle, CSV-Spaltenaliase und Regeln siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline-Lese-/Schreibgrenzen**: Liest nur die angegebene CSV (≤ 20 MB) und schreibt ausschließlich in `$DSH_HOME/dsh-attendance-check/exports/`. Keine Netzwerkanfragen, keine Modellaufrufe, keine Änderungen an Quelldateien.
- **Funktionsgrenzen**: Erkennt nur Wochenenden (kein gesetzlicher Feiertagskalender); unterstützt ein Ein-/Ausstempelpaar pro Mitarbeiter und Tag; berechnet keine Urlaubssalden, Löhne, Steuern oder Sozialabgaben und liest kein PDF/Excel direkt.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (keine Laufzeitabhängigkeiten)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Erweiterungen & fortgeschrittene Nutzung

Passen Sie `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes` und `include_holidays` pro Aufruf an und führen Sie `pnpm run quickstart` für das mitgelieferte Referenzbeispiel (6 Mitarbeitende × 5 Arbeitstage) aus.

## FAQ

- **Wie sollten Nachtschichten formatiert werden?**
  Geben Sie das Ausstempeln als `次日 01:30` oder erweiterte Uhrzeit `25:30` an; `01:30` wird als früher als das Einstempeln am selben Tag gewertet und löst `E_ATT_TIME_INVALID` aus.
- **Warum wird eine fehlende Buchung als Problem statt als Abbruchfehler erfasst?**
  Fehlende Buchungen sind in HR-Daten üblich; `E_ATT_MISSING_PUNCH` mit 0 Stunden ermöglicht die vollständige Prüfung der restlichen Datei.
- **Wie werden Wochenenden und Feiertage behandelt?**
  Wochenenden werden standardmäßig übersprungen; mit `include_holidays=true` zählen alle am Wochenende gearbeiteten Minuten als Überstunden (innerhalb der Tagesgrenze).

## Ökosystem & Interoperabilität

Passt zu `dsh-payroll-audit` und `dsh-labor-contract` in der PerryLink-HR- und Finanzfamilie. Den Gesamtkatalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

- Lokale Prüfung: `pnpm run check` (führt `lint`, `typecheck`, `test`, `check:readmes` und `gate` aus)
- Lizenz: Apache-2.0 (siehe [LICENSE](LICENSE))

© PerryLink · Apache-2.0
