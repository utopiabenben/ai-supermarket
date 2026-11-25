# WorkBuddy 表名常量（PRD §9 子集）

来源：`shared/core.js` → `CGW.TABLES`

| 常量键 | 表名 | 用途 |
|--------|------|------|
| child_profiles | child_profiles | 儿童档案 |
| goals | goals | 目标路径 |
| standards | standards | 官方/自选标准 |
| milestones | milestones | 阶段里程碑 |
| baseline_assessments | baseline_assessments | 起点评估 |
| learning_plans | learning_plans | 学习计划 |
| tasks | tasks | 每日/巩固任务 |
| task_results | task_results | 执行结果与证据 |
| competency_verifications | competency_verifications | 能力验证状态 |
| adjustments | adjustments | 纠偏记录 |
| growth_events | growth_events | 成长手记候选/归档 |
| mistakes | mistakes | 基础错题 |
| partner_attributions | partner_attributions | 渠道归因（无儿童明细） |

## 关键关系

`Goal → Standard → Milestone → LearningPlan → Task → TaskResult → CompetencyVerification → Adjustment`

重大里程碑可生成 `GrowthEvent`（需家长确认）。

## 本地演示

MVP 默认 `localStorage` 键 `cgw_mvp_v1`。接入 WorkBuddy 时：保留表名与字段，将 `load/save` 换成云表 SDK，页面逻辑不用改。
