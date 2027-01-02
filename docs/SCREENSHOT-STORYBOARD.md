# dsh-attendance-check Screenshot Storyboard

- **Target surface**: DeepSeek Harness Web UI (`1440x900`, light theme, sanitized synthetic data from `samples/quickstart/input/attendance-2026-06.csv`).
- **Existing assets**:
  - `docs/assets/dsh-attendance-check-tool-card-2026-12-13.png` — real tool result card in DSH Web UI.
  - `docs/assets/quickstart.png` — quickstart reconciliation output preview.
  - `docs/assets/dsh-attendance-check-flow-v5-light.svg` — six-gate attendance pipeline diagram.
  - `docs/social-preview.png` — repository social preview card.

## Shot List

1. **Shot 1 — Daily Violation Ranking**: Run the quickstart prompt (`8h` standard / `3h` daily cap / `36h` monthly cap) on `samples/quickstart/input/attendance-2026-06.csv`, capturing the `attendance_check` card with ranked `E_ATT_MISSING_PUNCH`, `E_ATT_OVER_LIMIT`, and `E_ATT_REST_SHORT` findings.
2. **Shot 2 — Monthly Employee Rollup**: Highlight `attendance_summary` showing expected vs. attended days, overtime totals, and monthly cap flags per employee.
3. **Shot 3 — Verified CSV Export**: Show the `attendance_export` card confirming creation of the reconciliation CSV under `$DSH_HOME/dsh-attendance-check/exports/` with `sha256` digest and offline execution.
