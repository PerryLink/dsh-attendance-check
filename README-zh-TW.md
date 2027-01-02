# dsh-attendance-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的純本地考勤與加班核對外掛：從打卡明細 CSV 逐日核對工時、加班上限、缺卡與休息不足，產生月度彙總並匯出附帶 SHA-256 校驗值的核對表 CSV。**

![dsh-attendance-check 在 DeepSeek Harness Web UI 中的工具結果卡片](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零執行期相依套件

## 簡介

`dsh-attendance-check` 在離線環境下依可配置的標準日工時（預設 8 小時）、單日加班上限（3 小時）、月加班上限（36 小時）與最短休息時長（60 分鐘）核對本地打卡 CSV（≤ 20 MB）。它會輸出按嚴重度排序的異常清單、按員工彙總的月度報表，以及附帶 SHA-256 摘要的核對表 CSV，且絕不修改來源檔案。

> **狀態說明**：目前為 `alpha` 版本，僅在公開合成樣例上驗證；不含真實員工資料，亦不構成生產環境、薪資、法律或審計意見承諾。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. 確認外掛已註冊並執行黃金快速開始樣例：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. 使用你的打卡 CSV 對代理下達提示詞：

```text
我有這份 6 名員工 5 個工作日的打卡明細，用 8 小時標準工時、單日加班上限 3 小時、月加班上限 36 小時核對，輸出異常清單並匯出核對表 CSV。
```

![dsh-attendance-check 快速開始輸出](docs/assets/quickstart.png)

如需解除安裝，請執行 `dsh plugin --profile <profile> remove dsh-attendance-check`。

## 核心能力

- **日工時與跨夜班計算**：計算 `clock_out - clock_in - break_minutes`，支援以 `次日 HH:MM` 或 `24:00`–`29:59` 標記跨夜班。
- **日／月加班上限偵測**：標記單日加班超過 3 小時（`over_limit`，中危）與月累計加班超過 36 小時／2,160 分鐘（`over_limit`，高危）。
- **非阻塞異常追蹤**：將缺卡（`E_ATT_MISSING_PUNCH`）與休息不足（`E_ATT_REST_SHORT`）記錄為結構化異常並按嚴重度排序（缺卡 30 > 月超限 25 > 日超限 20 > 休息不足 10）。
- **月度彙總與 CSV 交付**：按員工－月份彙總應出勤／實出勤天數與加班總量，並匯出中文表頭與 `sha256` 校驗值的 CSV。

## 運作原理

![dsh-attendance-check 工作流程圖](docs/assets/dsh-attendance-check-flow-v5-light.svg)

每筆打卡紀錄皆通過六道優先順序管線（週末略過 → 缺卡 → 日上限 → 休息不足 → 假日 → 加班 → 正常），匯入依嚴重度排序的異常清單與月度加班累計器，再由 `attendance_summary` 與 `attendance_export` 產出最終報表。

## 指令、工具與介面

| 工具 | 風險等級 | 用途 |
|---|---|---|
| `attendance_check` | R0 唯讀 | 核對每日工時、加班、缺卡、休息不足與排序異常 |
| `attendance_summary` | R0 唯讀 | 彙總應出勤／實出勤天數、加班總量、異常與月超限標記 |
| `attendance_export` | R1 本地寫入 | 於 `$DSH_HOME/dsh-attendance-check/exports/` 匯出附帶 `sha256` 的每日核對表 CSV |

## 配置

無須 profile 層級 Cordis 配置鍵，所有規則參數均於每次呼叫工具時傳入。完整參數表、CSV 表頭別名與規則詳見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## 安全邊界、權限與已知限制

- **離線讀寫範圍**：僅讀取指定 CSV（≤ 20 MB），僅寫入 `$DSH_HOME/dsh-attendance-check/exports/`；零網路請求、零模型呼叫、零來源檔修改。
- **功能邊界**：僅辨識週末（不含法定節假日行事曆）；每人每日支援一對上下班打卡；不計算假別餘額、薪資、稅金、社保，亦不直接解析 PDF/Excel。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`（零執行期相依套件）
- **Peer Dependencies**：`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`

## 擴充與進階用法

可於每次呼叫自訂 `standard_hours`、`daily_overtime_cap_hours`、`monthly_overtime_cap_hours`、`min_break_minutes` 與 `include_holidays`，並執行 `pnpm run quickstart` 驗證內建 6 名員工 × 5 個工作日黃金樣例。

## FAQ

- **跨夜班時間應如何填寫？**
  下班時間請填寫 `次日 01:30` 或延伸小時 `25:30`；直接填寫 `01:30` 會被視為早於上班時間並觸發 `E_ATT_TIME_INVALID`。
- **為何缺卡只記錄為異常而不拋出錯誤？**
  缺卡在人事考勤資料中很常見；記錄 `E_ATT_MISSING_PUNCH` 並計為 0 工時，可讓整份檔案順利完成核對。
- **週末與假日如何處理？**
  預設略過週末；傳入 `include_holidays=true` 時，週末工作分鐘數全部計入加班（仍受單日上限約束）。

## 生態與互通

可與 PerryLink 人事與財務外掛家族中的 `dsh-payroll-audit` 與 `dsh-labor-contract` 搭配使用。完整外掛目錄請見 [docs/family.md](docs/family.md)。

## 開發與授權條款

- 本地驗證：`pnpm run check`（執行 `lint`、`typecheck`、`test`、`check:readmes` 與 `gate`）
- 授權條款：Apache-2.0（詳見 [LICENSE](LICENSE)）

© PerryLink · Apache-2.0
