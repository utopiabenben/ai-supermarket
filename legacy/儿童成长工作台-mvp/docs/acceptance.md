# 验收 DoD（AC → Phase）

| AC | 内容 | Phase | DoD |
|----|------|-------|-----|
| AC-01 | 同家庭多儿童档案，家长管授权 | 1 | `child_profiles` 可切换；演示可加「豆豆」 |
| AC-02 | 八方向可选，主/备路径 | 1 | MVP 深做 ROUTE-03；UI 展示方向代码 |
| AC-03 | 标准区分官方/自选，含年份来源 | 0/1 | sample-path + `standards.official_or_optional` |
| AC-04 | 基线评估，未知不伪造 | 1 | 待测维度显示「待测」，`setBaseline` 不写假分 |
| AC-05 | 任务可反查阶段目标与能力 | 1/2 | task 含 `competency_id` + `plan_id` |
| AC-06 | 完成任务保存执行与证据 | 2 | `task_results` 必写 |
| AC-07 | 仅完成不直接改「已达标」 | 2 | `completeWatch` 不改 verification |
| AC-08 | 提交后即时反馈并可巩固 | 2 | quiz 错点 → reinforce 任务 |
| AC-09 | 下次学习前可按结果更新任务 | 2 | 巩固任务 `scheduled_at=tomorrow` |
| AC-10 | 家长端三分栏：行动/能力/差距 | 2 | parent 首页三卡 |
| AC-11 | 周趋势可运行 | 3 | `weekTrend` + 家长周报区 |
| AC-12 | 重大目标变更需家长确认 | 3/P1 | MVP 记录 adjustments；重大目标 UI 后置 |
| AC-13 | 手记仅家长确认后永久保存 | 3 | `growth_events.parent_confirmation` |
| AC-14 | 同账号同任务数据多端 | 2 | parent/child 共用 `localStorage`/`CGW` |
| AC-15 | 伙伴不可见儿童学习明细 | 3 | `partnerSafeView` 无任务成绩字段 |

## MVP 必过锚点

AC-04 / 05 / 06 / 07 / 08 / 09 / 10 / 13 / 14
