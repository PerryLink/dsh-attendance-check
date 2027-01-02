# dsh-attendance-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local-only attendance and overtime reconciliation plugin for DeepSeek Harness: audits daily hours, overtime caps, missing punches, and short breaks from a punch CSV, then generates monthly summaries and SHA-256 verified CSV exports.**

![dsh-attendance-check tool result card in DeepSeek Harness Web UI](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **3,031** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-attendance-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-attendance-check` audits local punch-clock CSV ledgers (≤ 20 MB) offline against configurable daily standard hours (default 8h), daily overtime cap (3h), monthly overtime cap (36h), and minimum break duration (60 min). It produces severity-ranked violation lists, per-employee monthly summaries, and reconciliation CSV exports with SHA-256 checksums while leaving source files untouched.

> **Status notice**: Currently `alpha` and verified on public synthetic fixtures only; contains no real employee data and makes no production, payroll, legal, or audit-opinion claims.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. Verify registration and run the golden quickstart fixture:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. Prompt the agent with your punch CSV:

```text
Audit this 6-employee, 5-workday punch CSV using an 8h standard day, 3h daily overtime cap, and 36h monthly overtime cap, list violations, and export the reconciliation CSV.
```

![dsh-attendance-check quickstart output](docs/assets/quickstart.png)

To uninstall, run `dsh plugin --profile <profile> remove dsh-attendance-check`.

## Core Capabilities

- **Daily hours & overnight shifts**: Computes `clock_out - clock_in - break_minutes`, supporting overnight shifts written as `次日 HH:MM` or `24:00`–`29:59`.
- **Daily & monthly cap detection**: Flags daily overtime above 3h (`over_limit`, medium) and monthly overtime above 36h / 2,160 min (`over_limit`, high).
- **Non-blocking anomaly tracking**: Records missing punches (`E_ATT_MISSING_PUNCH`) and short breaks (`E_ATT_REST_SHORT`) as structured issues ranked by severity (missing punch 30 > monthly cap 25 > daily cap 20 > short break 10).
- **Monthly rollups & CSV delivery**: Summarizes expected vs. attended days and overtime per employee-month, and exports a Chinese-header CSV with `sha256`.

## How It Works

![dsh-attendance-check workflow diagram](docs/assets/dsh-attendance-check-flow-v5-light.svg)

Each punch row passes through a six-gate priority pipeline (weekend skip → missing punch → daily cap → short break → holiday → overtime → normal), feeding a severity-sorted violation list and monthly overtime accumulator before `attendance_summary` and `attendance_export` produce final reports.

## Commands, Tools & UI

| Tool | Risk | Purpose |
|---|---|---|
| `attendance_check` | R0 read-only | Audits daily hours, overtime, missing punches, short breaks, and ranked violations |
| `attendance_summary` | R0 read-only | Rolls up expected/attended days, overtime totals, anomalies, and monthly cap flags |
| `attendance_export` | R1 local write | Exports daily reconciliation CSV under `$DSH_HOME/dsh-attendance-check/exports/` with `sha256` |

## Configuration

No profile-level Cordis config keys are required; all policy rules are passed per tool call. See [docs/configuration.md](docs/configuration.md) for the full parameter table, CSV header aliases, and rules.

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## Security Boundaries, Permissions & Known Limitations

- **Offline read/write scope**: Reads only the specified CSV (≤ 20 MB) and writes only to `$DSH_HOME/dsh-attendance-check/exports/`. Zero network calls, zero model calls, and zero source edits.
- **Scope limits**: Identifies weekends only (no statutory holiday calendar); supports one in/out punch pair per employee per day; does not compute leave balances, wages, taxes, social security, or parse PDF/Excel directly.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (zero runtime dependencies)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensions & Advanced Usage

Customize `standard_hours`, `daily_overtime_cap_hours`, `monthly_overtime_cap_hours`, `min_break_minutes`, and `include_holidays` per call, and run `pnpm run quickstart` to validate against the bundled 6-employee × 5-workday golden fixture.

## FAQ

- **How should overnight shifts be formatted?**
  Enter clock-out as `次日 01:30` or extended hours `25:30`; entering `01:30` is treated as same-day earlier than clock-in and raises `E_ATT_TIME_INVALID`.
- **Why is a missing punch recorded as an issue instead of throwing an error?**
  Missing punches are routine in HR data; recording `E_ATT_MISSING_PUNCH` with 0 hours lets the rest of the file finish auditing cleanly.
- **How are weekends and holidays handled?**
  Weekends are skipped by default; pass `include_holidays=true` to count all worked weekend minutes as overtime (subject to the daily cap).

## Ecosystem & Interoperability

Pairs with `dsh-payroll-audit` and `dsh-labor-contract` in the PerryLink HR and finance plugin family. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

- Local verification: `pnpm run check` (runs `lint`, `typecheck`, `test`, and `gate`)
- License: Apache-2.0 (see [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-attendance-check)
<!-- /automd:footer -->
