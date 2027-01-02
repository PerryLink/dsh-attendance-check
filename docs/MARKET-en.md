# dsh-attendance-check Marketplace Overview

Local-only attendance and overtime reconciliation plugin for DeepSeek Harness. It audits punch-clock CSV ledgers (≤ 20 MB) offline against configurable daily standard hours (default 8h), daily overtime cap (3h), monthly overtime cap (36h), and minimum break duration (60 min), producing severity-ranked violations, monthly employee rollups, and SHA-256 verified reconciliation CSV exports.

## Highlights

- **Daily hours & overnight shifts**: Computes `clock_out - clock_in - break_minutes`, supporting overnight timestamps written as `次日 HH:MM` or `24:00`–`29:59`.
- **Daily & monthly overtime caps**: Flags daily overtime above 3h (medium) and monthly overtime above 36h / 2,160 min (high).
- **Non-blocking anomaly ranking**: Records missing punches (`E_ATT_MISSING_PUNCH`) and short breaks (`E_ATT_REST_SHORT`) without aborting the file, ordered by severity (missing punch 30 > monthly cap 25 > daily cap 20 > short break 10).
- **Monthly rollups & verified CSV export**: Summarizes expected vs. attended days and overtime per employee-month and writes a Chinese-header CSV with `sha256` under `$DSH_HOME/dsh-attendance-check/exports/`.

## Tools

| Tool | Risk | Purpose |
|---|---|---|
| `attendance_check` | R0 read-only | Audits daily hours, overtime, missing punches, short breaks, and ranked violations |
| `attendance_summary` | R0 read-only | Rolls up expected/attended days, overtime totals, anomalies, and monthly cap flags |
| `attendance_export` | R1 local write | Exports daily reconciliation CSV under `$DSH_HOME/dsh-attendance-check/exports/` with `sha256` |

## Quick Start

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

Sample prompt (using `samples/quickstart/input/attendance-2026-06.csv`):

> Audit this 6-employee, 5-workday punch CSV using an 8h standard day, 3h daily overtime cap, and 36h monthly overtime cap, list violations, and export the reconciliation CSV.

## Security & Scope

- Reads only the specified CSV (≤ 20 MB) and writes only to `$DSH_HOME/dsh-attendance-check/exports/`; zero runtime dependencies, zero network or model calls, and zero source edits.
- Identifies weekends only (no statutory holiday calendar) and supports one in/out pair per employee per day; excludes leave balances, wages, taxes, social security, and direct PDF/Excel parsing.
