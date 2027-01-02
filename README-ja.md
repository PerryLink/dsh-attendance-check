# dsh-attendance-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けの完全ローカル勤怠・残業突合プラグイン：打刻 CSV から日次勤務時間、残業上限、打刻漏れ、休憩不足を監査し、月次サマリーと SHA-256 検証済み CSV を出力します。**

![DeepSeek Harness Web UI での dsh-attendance-check ツール結果カード](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ランタイム依存関係ゼロ

## 概要

`dsh-attendance-check` は、ローカルの打刻 CSV 台帳（20 MB 以下）を設定可能な所定労働時間（既定 8 時間）、日次残業上限（3 時間）、月次残業上限（36 時間）、最低休憩時間（60 分）に対して完全オフラインで監査します。重要度別の違反一覧、従業員別月次サマリー、SHA-256 チェックサム付きの突合 CSV を出力し、元ファイルは一切変更しません。

> **ステータス注記**：現在は `alpha` 版であり、公開合成フィクスチャのみで検証されています。実従業員データは含まず、本番保証・給与計算・法的助言・監査意見の表明は行いません。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. 登録確認とゴールデンフィクスチャ検証を実行します：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. 打刻 CSV を指定してエージェントにプロンプトを実行します：

```text
6名×5営業日の打刻 CSV を所定8時間・日次残業上限3時間・月次残業上限36時間で監査し、異常一覧と突合表 CSV を出力してください。
```

![dsh-attendance-check クイックスタート出力](docs/assets/quickstart.png)

アンインストールは `dsh plugin --profile <profile> remove dsh-attendance-check` を実行してください。

## 主な機能

- **日次労働時間と深夜跨ぎ勤務**：`clock_out - clock_in - break_minutes` を算出し、`次日 HH:MM` や `24:00`–`29:59` 表記の夜勤に対応します。
- **日次・月次残業上限検知**：日次残業 3 時間超（`over_limit`、中）および月次残業 36 時間 / 2,160 分超（`over_limit`、高）を検出します。
- **非ブロッキング異常追跡**：打刻漏れ（`E_ATT_MISSING_PUNCH`）や休憩不足（`E_ATT_REST_SHORT`）を重要度順（打刻漏れ 30 > 月次上限 25 > 日次上限 20 > 休憩不足 10）の構造化異常として記録します。
- **月次集計＆CSV 出力**：従業員・月ごとの所定/出勤日数と残業を集計し、中国語ヘッダーと `sha256` 付きの CSV を出力します。

## 仕組み

![dsh-attendance-check ワークフロー図](docs/assets/dsh-attendance-check-flow-v5-light.svg)

各打刻行は 6 段階の優先パイプライン（週末スキップ → 打刻漏れ → 日次上限 → 休憩不足 → 休日 → 残業 → 通常）を通過し、重要度順の違反リストと月次残業累計器を経て `attendance_summary` と `attendance_export` でレポート化されます。

## コマンド・ツール・UI

| ツール | リスク | 用途 |
|---|---|---|
| `attendance_check` | R0 読み取り専用 | 日次労働時間、残業、打刻漏れ、休憩不足、重要度順違反を監査 |
| `attendance_summary` | R0 読み取り専用 | 所定/出勤日数、残業合計、異常件数、月次上限フラグを集計 |
| `attendance_export` | R1 ローカル書き込み | `$DSH_HOME/dsh-attendance-check/exports/` に `sha256` 付き日次突合 CSV を出力 |

## 設定

プロファイルレベルの Cordis 設定キーは不要で、すべてのポリシー規則はツール呼び出し時に渡します。パラメータ一覧、CSV ヘッダー別名、規則の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## セキュリティ境界・権限・既知の制限

- **オフライン読み書き範囲**：指定 CSV（20 MB 以下）のみを読み取り、`$DSH_HOME/dsh-attendance-check/exports/` にのみ書き込みます。ネットワーク通信・モデル呼び出し・元ファイル改変はゼロです。
- **対象範囲の制限**：週末のみ識別（法定祝日カレンダー非搭載）。1 従業員 1 日あたり 1 組の出退勤打刻に対応。有給残数・給与・税金・社会保険の計算や PDF/Excel 直接解析は対象外です。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`（ランタイム依存関係ゼロ）
- **Peer Dependencies**：`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`

## 拡張と高度な使い方

呼び出しごとに `standard_hours`、`daily_overtime_cap_hours`、`monthly_overtime_cap_hours`、`min_break_minutes`、`include_holidays` を調整でき、`pnpm run quickstart` で同梱の 6 名 × 5 営業日ゴールデンフィクスチャと照合できます。

## FAQ

- **深夜跨ぎ勤務の退勤時刻はどう記述しますか？**
  `次日 01:30` または拡張表記 `25:30` で記述してください。`01:30` のままだと出勤時刻より前とみなされ `E_ATT_TIME_INVALID` が発生します。
- **なぜ打刻漏れを例外エラーではなく異常として記録するのですか？**
  勤怠データでは打刻漏れが日常的に発生するため、`E_ATT_MISSING_PUNCH`（0 時間）として記録することでファイル全体の監査を最後まで完了できます。
- **週末と休日はどう扱われますか？**
  既定では週末をスキップします。`include_holidays=true` を渡すと週末の勤務分がすべて残業として計上されます（日次上限の対象）。

## エコシステムと相互運用

PerryLink 人事・財務プラグイン群の `dsh-payroll-audit` や `dsh-labor-contract` と連携できます。全カタログは [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

- ローカル検証：`pnpm run check`（`lint`、`typecheck`、`test`、`check:readmes`、`gate` を実行）
- ライセンス：Apache-2.0（詳細は [LICENSE](LICENSE)）

© PerryLink · Apache-2.0
