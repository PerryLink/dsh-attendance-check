# dsh-attendance-check 市场详情页

面向 DeepSeek Harness 的纯本地考勤与加班核对插件：读取打卡明细 CSV（≤ 20 MB），按可配置的标准工时（默认 8 小时）、单日加班上限（3 小时）、月加班上限（36 小时）与最短休息时长（60 分钟）逐日核对，识别超限日、缺卡与休息不足，按员工与月份汇总并导出带 SHA-256 校验值的核对表 CSV。

## 核心亮点

- **日工时与跨夜班支持**：按 `clock_out - clock_in - break_minutes` 核算工时，支持 `次日 HH:MM` 与 `24:00`–`29:59` 跨夜班写法。
- **日/月加班超限检测**：自动标记单日加班超过 3 小时（中危）与月累计加班超过 36 小时 / 2,160 分钟（高危）的超限记录。
- **非阻塞异常分级**：缺卡（`E_ATT_MISSING_PUNCH`）与休息不足（`E_ATT_REST_SHORT`）不中断整表核对，按严重度排序输出（缺卡 30 > 月超限 25 > 日超限 20 > 休息不足 10）。
- **月度汇总与带摘要 CSV 导出**：按人按月统计应出勤/实出勤天数与加班工时，并在 `$DSH_HOME/dsh-attendance-check/exports/` 导出中文表头 CSV 与 `sha256`。

## 工具清单

| 工具 | 风险级别 | 用途 |
|---|---|---|
| `attendance_check` | R0 只读 | 逐日核对工时、加班、缺卡、休息不足并输出按严重度排序的异常列表 |
| `attendance_summary` | R0 只读 | 汇总应出勤/实出勤天数、加班总量、异常数与月超限标记 |
| `attendance_export` | R1 本地写入 | 导出每日考勤核对表 CSV 并返回路径与 `sha256` |

## 快速体验

```sh
dsh plugin --profile <profile> add dsh-attendance-check
```

示例提示词（基于 `samples/quickstart/input/attendance-2026-06.csv`）：

> 我有这份 6 名员工 5 个工作日的打卡明细，用 8 小时标准工时、单日加班上限 3 小时、月加班上限 36 小时核对，输出异常清单并导出核对表 CSV。

## 安全与边界

- 仅读取用户指定 CSV（≤ 20 MB），仅写入 `$DSH_HOME/dsh-attendance-check/exports/`；零运行依赖、零网络调用、零模型调用，源 CSV 永不改动。
- 仅识别周末（不含法定节假日日历），每人每日支持一对上下班打卡；不计算年假余额、工资、个税或社保，不直接解析 PDF/Excel。
