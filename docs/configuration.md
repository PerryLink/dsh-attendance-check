# dsh-attendance-check 配置、工具参数与核对规则参考

本文档汇总 `dsh-attendance-check` 的 Cordis 挂载、三个工具的共享策略参数、CSV 输入约束、六道优先级闸门与本地落盘路径。

## 1. Cordis 挂载配置

`dsh-attendance-check` 无 profile 级配置键，`cordis.patch.yml` 仅挂载插件本体：

```yaml
- insert:
    - id: dsh-attendance-check
      name: dsh-attendance-check
```

## 2. 工具参数一览

| 参数 | 适用工具 | 默认值 | 说明 |
|---|---|---|---|
| `path` | 全部三个工具 | 必填 | 本地打卡明细 CSV 路径（只读，≤ 20 MB） |
| `standard_hours` | 全部三个工具 | `8` | 标准工时（小时/日），范围 1–24 |
| `daily_overtime_cap_hours` | 全部三个工具 | `3` | 单日加班上限（小时），范围 0–24 |
| `monthly_overtime_cap_hours` | 全部三个工具 | `36` | 月加班上限（小时），范围 0–744 |
| `min_break_minutes` | 全部三个工具 | `60` | 最少休息分钟，范围 0–720 整数 |
| `include_holidays` | 全部三个工具 | `false` | `true` 时周末记录按节假日核对（标准工时 0，全部计加班，单日上限仍生效） |
| `month` | `attendance_summary` | 空 | `YYYY-MM`，只看指定月份 |
| `filename` | `attendance_export` | 按期间自动生成 | 导出文件名，仅允许 `[A-Za-z0-9._-]` |

## 3. CSV 输入规范与核对规则

- **表头**：`employee,date,clock_in,clock_out,break_minutes`（支持中文别名：`员工 / 姓名 / 日期 / 上班时间 / 下班时间 / 休息分钟`，大小写不敏感，多余列自动忽略）。
- **时间与跨零点**：`H:MM` 或 `HH:MM`；跨零点夜班写 `次日 01:30`、`次日01:30` 或 `24:00`–`29:59`；单次当班不超过 24 小时，非法格式报 `E_ATT_TIME_INVALID`。
- **缺卡与休息**：`clock_in` 或 `clock_out` 留空记为 `E_ATT_MISSING_PUNCH` issue（不中断整份核对）；休息分钟为 0–1440 整数且小于当班时长，不足 `min_break_minutes` 记 `E_ATT_REST_SHORT`。
- **违规严重度排序**：缺卡（30）> 月超限（25，>2160 分钟）> 单日超限（20）> 休息不足（10）。
- **唯一性**：同一员工同一天仅允许一条记录，重复报 `E_ATT_CSV_ROW`。

## 4. 本地导出路径

- **默认导出目录**：`$DSH_HOME/dsh-attendance-check/exports/`（列固定为 `员工,日期,上班,下班,休息分钟,日工时,加班小时,状态,问题`）。
