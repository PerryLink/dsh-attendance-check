# dsh-attendance-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的纯本地考勤与加班核对插件：读取打卡明细 CSV，按标准工时、单日与月加班上限逐日核对，识别超限、缺卡与休息不足，按月汇总并导出核对表 CSV。**

![dsh-attendance-check 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-attendance-check-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,031**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-attendance-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 我有这份 6 名员工 5 个工作日的打卡明细，用 8 小时标准工时、单日加班上限 3 小时、月加班上限 36 小时核对，输出异常清单并导出核对表 CSV。

## 简介

`dsh-attendance-check` 读取本地打卡明细 CSV（≤ 20 MB），默认按 8 小时标准工时、单日加班上限 3 小时、月加班上限 36 小时、最少休息 60 分钟逐日核对，输出每人的日工时、加班、超限日、缺卡、休息不足与按严重度排序的违规清单，并导出带 SHA-256 校验值的核对表 CSV。全程纯本地计算，不联网、不调用模型、不改写源文件。

> **状态声明**：当前版本处于 `alpha` / 公开合成样本验证阶段，不含真实员工数据，也不作生产可用、薪酬结算、法律或审计结论声明。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

2. 验证挂载并复跑内置样例核对金标：

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-attendance-check
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-attendance-check
node samples/quickstart/run.mjs --check
```

3. 在对话中发送样例指令：

```text
我有这份 6 名员工 5 个工作日的打卡明细，用 8 小时标准工时、单日加班上限 3 小时、月加班上限 36 小时核对，输出异常清单并导出核对表 CSV。
```

![dsh-attendance-check 快速上手输出](docs/assets/quickstart.png)

卸载请执行 `dsh plugin --profile <profile> remove dsh-attendance-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **逐日工时与跨零点夜班**：按`下班 − 上班 − 休息`计算日工时，支持 `次日 HH:MM` 与 `24:00`–`29:59` 跨零点夜班写法。
- **单日与月度加班超限识别**：单日加班超 3 小时记 `over_limit`（medium），月加班累计超 36 小时（2160 分钟）记 `over_limit`（high）。
- **缺卡与休息不足不中断流程**：缺卡记为 `E_ATT_MISSING_PUNCH` issue（不抛异常），休息不足记为 `E_ATT_REST_SHORT`，并按严重度排序（缺卡 30 > 月超限 25 > 单日超限 20 > 休息不足 10）。
- **月度汇总与可复核 CSV 导出**：按“员工 × 月份”输出应出勤/实出勤/加班合计/月超限标记，导出中文表头核对表 CSV 与 `sha256` 回执。

## 工作原理

![dsh-attendance-check 处理流程图](docs/assets/dsh-attendance-check-flow-v5-light.svg)

打卡 CSV 与策略参数进入六道优先级闸门（周末跳过 → 缺卡 → 日超限 → 休息不足 → 节假日 → 加班 → 正常），识别出的问题按严重度汇总为违规清单，同时按自然月累计对比月加班上限，最后通过 `attendance_summary` 与 `attendance_export` 输出汇总及落盘 CSV。

## 命令、工具与界面

| 工具名 | 风险等级 | 用途 |
|---|---|---|
| `attendance_check` | R0 只读 | 逐日核对打卡 CSV，输出工时、加班、缺卡、休息不足与排序违规清单 |
| `attendance_summary` | R0 只读 | 按员工 × 月份汇总应出勤、实出勤、加班合计、异常次数与月超限标记 |
| `attendance_export` | R1 本地写 | 导出逐日核对表 CSV 至 `$DSH_HOME/dsh-attendance-check/exports/`，返回路径与 `sha256` |

## 配置

插件无 profile 级配置键，所有规则均在工具调用参数中指定。完整参数表、CSV 表头别名与规则详情见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## 安全边界、权限与已知限制

- **纯本地只读输入**：只读用户指定的打卡 CSV（≤ 20 MB），仅写入 `$DSH_HOME/dsh-attendance-check/exports/`，不联网、不调用模型、不改写源文件。
- **能力边界**：仅识别周六/周日（不内置法定节假日日历）；每人每天仅支持一对上下班打卡；不计算请假/调休、工资、加班费、个税或社保，也不直接读取 PDF/Excel（请先导出 CSV）。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（零运行时依赖）
- **Peer Dependencies**：`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`

## 扩展与进阶

可通过传入自定义的 `standard_hours`、`daily_overtime_cap_hours`、`monthly_overtime_cap_hours`、`min_break_minutes` 与 `include_holidays` 适配不同班制；执行 `pnpm run quickstart` 可用 6 人 × 5 工作日合成样例复跑并核对金标。

## FAQ

- **跨零点夜班应该怎么写？**
  下班时间写 `次日 01:30`（带或不带空格均可）或扩展小时 `25:30`；仅写 `01:30` 会因早于上班时间触发 `E_ATT_TIME_INVALID`。
- **缺卡为什么记为 issue 而不是报错？**
  真实考勤中缺卡常见，记为当日 `missing_punch` 与 `E_ATT_MISSING_PUNCH` issue（工时与加班记 0）可确保其他员工核对不被中断，方便 HR 补卡后重跑。
- **周末与法定节假日怎么处理？**
  默认跳过周六/周日打卡；传入 `include_holidays=true` 时周末已工作分钟全部计为加班（仍受单日上限约束）。工作日的法定节假日请在源 CSV 中预先标注或剔除。

## 生态与互操作

属于 PerryLink 本地人力与财务核对系列，可与 `dsh-payroll-audit`、`dsh-labor-contract` 等插件协同使用。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

- 本地验证：`pnpm run check`（依次执行 `lint`、`typecheck`、`test` 与 `gate`）
- 许可证：Apache-2.0（见 [LICENSE](LICENSE)）

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-attendance-check)
<!-- /automd:footer -->
