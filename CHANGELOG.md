# Changelog

## [Unreleased]

## [0.2.18] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.17] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.15] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.14] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.13] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.12] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.2.11] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.10] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.9] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-attendance-check-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `attendance_check` / `attendance_summary` / `attendance_export` output (6 employees / 30 audited days, 5.00h overtime, 3 violations; 30-row reconciliation CSV). `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors and assertions; the READMEs also gain the version line their lint requires. The generated old hero banner, structure figure and demo images stay in `docs/assets/` for external deep links. No code/API change.

## [0.2.8] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.2.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.0] — 2026-11-13

### Breaking

- The provider validates every `tools[].name` against `^[a-zA-Z0-9_-]+$`; a dot
  makes the whole `tools` array invalid, so the plugin registered but every
  request that carried the tools failed. The three tool names are now
  `attendance_check`, `attendance_summary` and `attendance_export` — a 1:1
  rename from the previous dotted spelling, with no dotted alias registered
  (an alias would keep the entire tools array rejected).
- Migration: update prompts, configs and scripts to the underscore names. The
  parameters, outputs, permission levels (R0/R1) and CSV format are unchanged;
  only the wire names differ. Historical entries below are normalized to the
  current spelling.

### Added

- Regression test `test/tool-name-wire.test.mjs`: every registered tool name
  matches `^[a-zA-Z0-9_-]+$`, contains no dot, keeps the `attendance_`
  namespace, and is unique.

### Changed

- Version bumped to 0.2.0 (minor) under the repository compatibility promise
  (breaking changes require a minor bump).

## [0.1.0] — 2026-11-03

### Stable

- First non-alpha release: tool names and the CLI surface are covered by a
  compatibility promise (breaking changes require a minor bump).
- Ships a quickstart sample, a one-line prompt, a permission block and real captures.

## 0.1.0-alpha.1 — 2026-11-03

- First public alpha of `dsh-attendance-check`.
- `attendance_check`: punch CSV ingest, 8h standard workday, 3h daily overtime cap, 36h monthly overtime cap, minimum break minutes, optional weekend/holiday work; per-employee daily hours, overtime, over-limit days, missing punches, short breaks and a severity-sorted violation list.
- `attendance_summary`: employee-month rollup of expected/attended days, overtime total, anomaly count and the monthly `over_limit` flag; optional `month=YYYY-MM` filter.
- `attendance_export`: day-level Chinese reconciliation CSV under `$DSH_HOME/dsh-attendance-check/exports/` with safe-path and sha256 metadata.
- Cross-midnight clocks (`次日 HH:MM`, `24:00+`) and missing punches as issues rather than errors.
- Synthetic 6-employee × 5-workday quickstart ledger, real-output golden file, real terminal screenshot and acceptance evidence.
- Local only: no network, no model call, no upload.
