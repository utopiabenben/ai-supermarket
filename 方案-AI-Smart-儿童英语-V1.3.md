# AI Smart 儿童英语成长工作台｜方案重梳（对齐 PRD V1.3）

> 依据：`sharedao-docs/docs/products/ai-smart-child-english`（develop）  
> 主文档：PRD V1.3、`UI_SPEC_FOR_CURSOR.md`、9 页效果图  
> 日期：2026-11-16

---

## 1. 需求结论（相对旧方案的硬转向）

| 项 | 旧（V1.2 / 当前本地 MVP） | 新（V1.3） |
|---|---|---|
| 产品归属 | ShareDAO AI 超市「儿童成长工作台」 | **AI Smart 独立产品**（仅借用 docs 仓存档） |
| 主线 | 多学科 + 八条大学升学路径 | **英语单主线** |
| 目标体系 | ROUTE-01～08 | **L1～L8 内部英语等级** |
| 首版样例闭环 | 小学三年级海外/PET 样例 | **L1（约 4～5 岁）首个 7 天真实闭环** |
| 默认路线 | 海外探索等易被当成默认 | **国内英语能力提升**；KET/PET 仅可选 |
| 技术栈暗示 | 静态 HTML / localStorage 演示 | **Vue 3 + TS + Arco Design Pro Vue** |
| 设备 | 家长手机为主 | **孩子 Pad 横屏为主 + 家长手机竖屏** |
| 不做 | （旧版做了入口货架/全科） | 语文数学全科、八路径升学、刷打卡当掌握、无版权聚合 |

核心原则（不可妥协）：

**任务完成 ≠ 知识掌握 ≠ 等级升级**  
观看/打卡只更新执行；能力达标必须有独立验证证据。

---

## 2. 产品闭环（首版必须跑通）

```text
建档/监护同意
  → 首次适龄测评（L1：5 组游戏，10 分初筛仅建议活动）
  → 给出当前 L 等级（允许分项高低不同）
  → 家长确认目标等级 + 路线（国内默认 / 国际可选）
  → 生成 7 天计划与今日任务
  → 听 / 说 / 绘本 / 词汇互动（L1～L4 不强制写作）
  → ActivityAttempt + 证据回传
  → 当次纠偏 → 调整次日任务
  → 家长周报（执行足迹 vs 能力证据分开）
```

L1 一周示例节奏（每天约 10 分钟）：  
问候儿歌 → 动物听音 → 动作指令 → 绘本 → 跟唱 → 词汇游戏 → 复习+观察。

---

## 3. 信息架构与页面（9 屏）

### 孩子 Pad（横屏 1280×800 基准）

| 代号 | 页面 | 关键交互 |
|---|---|---|
| C00 | 首页·今日任务 | 今日任务、目标等级、四维进展、导航 |
| C01 | 首次能力测评 | 听音选图等；重听/跳过/证据保存 |
| C02 | 7 天学习计划 | 任务状态：未开始/进行中/已完成待验证/已掌握/待复核 |
| C03 | 分级绘本 | 翻页、点读、理解题、来源署名 |
| C04 | 口语练习 | 授权→录音→评测→失败降级 |
| C05 | 单词游戏 | 配对/点选、即时反馈、知识点记录 |
| C06 | L1～L8 等级地图 | 已验证指标、差距、不写假百分比 |

### 家长手机（390×844 基准）

| 代号 | 页面 | 关键交互 |
|---|---|---|
| P01 | 家长首页 | 当前等级 → 差距 → 今日动作 → 近期改善 |
| P02 | 家长周报 | 执行趋势 / 能力证据 / 薄弱点 / 下周建议 |

视觉令牌（实施统一）：主色 `#3478F6`、背景 `#F3F7FF`、成功 `#38B978`、辅紫 `#9377EF`、卡片白。

---

## 4. 工程架构建议

### 4.1 前端

- Vue 3 + TypeScript + Arco Design Pro Vue（先找/建真实仓库，勿用当前静态 HTML 当终态）
- Design Tokens：`src/styles/ai-smart-tokens.css`
- 公共组件：`AppShell`、`LearningCard`、`LearningStatus`、`AudioButton`、`PictureChoice`、`BookReader`、`SpeechPractice`、`GoalLevelCard`、`GrowthSummary`、`MascotFeedback`
- `preview.html` / SVG 只作对照，**禁止当业务代码底座**

### 4.2 服务抽象（可替换 Provider）

- `ContentProvider`：内容列表/详情/许可/署名  
- `ActivityRenderer`：开始/提交/事件  
- `SpeechAssessmentProvider`：评测/状态/重试（腾讯云 A，讯飞 B）  
- `LearningRecordService` / `AssessmentService` / `PlanService`

### 4.3 统一学习事件（客户端 → 后端可信结果）

关键字段：`childId, activityId, levelId(L1–L8), competencyId, contentId, questionId?, attemptId, action, occurredAt, evaluationSource, verifiedStatus, evidenceRef`  
客户端动画进度 **不得** 直接当作可验证结果。

### 4.4 七项第三方（纳入选型；不全是已购已通）

| 资源 | 优先级 | 用途 |
|---|---|---|
| H5P | P0 | 互动题；必须题目级回传，不能只 iframe 能播 |
| Book Dash | P0 | 英文绘本；逐本授权署名 |
| epub.js | P0 | EPUB 阅读 |
| 腾讯云智聆 | P0 | 口语评测 Provider A |
| StoryWeaver | P1 | 补充绘本 |
| Phaser | P1 | 复杂闯关（勿与 H5P 重复造轮子） |
| 讯飞口语评测 | P1 | Provider B |

---

## 5. 数据对象（首版最小集）

`ChildProfile` · `GuardianConsent` · `EnglishGoal` · `LevelDefinition` · `CompetencyIndicator` · `BaselineAssessment` · `ContentAsset` · `ContentLicense` · `LearningPlan` · `Activity` · `ActivityAttempt` · `CompetencyVerification` · `PlanAdjustment` · `WeeklyReport` · `GrowthEvent`

追溯链：

`EnglishGoal → LevelDefinition → CompetencyIndicator → LearningPlan → Activity → ActivityAttempt → CompetencyVerification → PlanAdjustment`

---

## 6. 分期实施与验收

### 阶段 A｜基建与验证
- 确认/创建 Vue 仓库与 Token/布局组件  
- 七项资源许可与 API POC  
- 绘本 + H5P 样例可回传  

**完成判据**：不混用第二套 UI 库；Provider 可替换。

### 阶段 B｜L1 可体验闭环（首个交付）
建档 → 5 项测评 → 当前水平 → 7 天任务 → 听/说/绘本/词汇 → 留档 → 纠偏 → 次日计划 → 家长周报  

**完成判据**：对齐 AC-01～AC-12 中与 L1 相关的条目；口语真实接入或 **显著 Mock 标记**。

### 阶段 C｜扩展
L2～L8 题库、国际路线可选节点、Phaser/第二语音按实测上线。

### 关键验收（摘录）
- AC-01 首页只有英语主线，国际路线需主动开启  
- AC-04 L1 七天任务可追溯到能力目标  
- AC-05 H5P 题目级入库  
- AC-08 完成与达标独立，证据不足不升级  
- AC-12 Key 不进前端；儿童明细不对推广伙伴开放  

---

## 7. 与当前本地工程的处置建议

| 现有资产 | 建议 |
|---|---|
| `儿童成长工作台-mvp`（小学中段 ROUTE-03 / PET） | **降级为历史原型**；逻辑可参考「完成≠达标」，数据模型需按 L1～L8 重建模 |
| `AI入口` 多年龄货架 / 旧超市定位 | **停用为 AI Smart 主入口**；新产品入口改为英语工作台（Pad 首页 C00） |
| `ages/kindergarten` 亲子观察台 | **不属于 V1.3 主交付**；可归档，勿再当成主示例 |
| `AI小喵学习台` | 课本/积分方向；与英语 L 体系未对齐，P1 后再谈并入 |
| Playwright / localStorage 演示 | 仅保留「完成≠达标」测试思想；用例按 C00–P02 重写 |

---

## 8. 立刻该做的下一步（建议顺序）

1. **定仓**：明确 AI Smart 前端 Vue 仓库地址（新建或指定现有仓）。  
2. **对照 C00**：按 UI Token 搭 `AppShell` + 今日任务首页（可先 Mock 数据）。  
3. **接 C01**：L1 五组测评题结构 + 答题证据落库。  
4. **接 C02**：7 天计划引擎（先写死 L1 一周模板，再参数化）。  
5. **并行 POC**：H5P 事件回传、一本 Book Dash 授权绘本、腾讯云口语一条通路。  
6. **家长 P01**：只展示证据化进度，不展示假百分比。  

---

## 9. 一句话对齐

旧方案在做「ShareDAO 家庭成长超市 + 小学样例」；  
新方案要做的是 **「AI Smart：4～12 岁英语 L1～L8，先跑通 L1 七天证据闭环」**。
