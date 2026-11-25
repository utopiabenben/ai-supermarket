# AI Smart 儿童英语成长工作台｜统一交付入口

> 产品归属：**AI Smart 独立产品**；暂存 `sharedao-docs` 文档仓库，不代表与 ShareDAO 合并。UI 设计稿 V1.0，2026-11-16。

## 开始使用（Cursor）

1. **先读 [完整 PRD V1.3](../child-growth-workbench-prd-2026-11-16.md)**：英语单主线、L1–L8等级、测评、学习任务和数据闭环。
2. **再读 [UI实施规范（完整原版）](UI_SPEC_FOR_CURSOR.md)**：组件、设计令牌、尺寸、Pad / 手机适配、七项第三方模块、验收标准。
3. **查看下方9张效果图**，以已确认的 Pad 首页为风格基准；当前目录另提供9张可直接在 GitHub 打开的 SVG 页面效果图。
4. 用 L1 首次测评 → 7天任务 → 听说读练习 → 结果 → 即时纠偏 → 家长周报 跑通完整流程。语音等API须真实验收，Mock需显著标记。

## 九页视觉效果图

| 序号 | 画面 | 终端 | 查看 |
| --- | --- | --- | --- |
| 01 | 首页·今日任务 | Pad 横屏 | [打开](screens/01_approved_pad_home.svg) |
| 02 | 首次能力测评 | Pad 横屏 | [打开](screens/02_assessment.svg) |
| 03 | 7天学习计划 | Pad 横屏 | [打开](screens/03_weekly_plan.svg) |
| 04 | 分级绘本 | Pad 横屏 | [打开](screens/04_reader.svg) |
| 05 | 口语练习 | Pad 横屏 | [打开](screens/05_speaking.svg) |
| 06 | 单词游戏 | Pad 横屏 | [打开](screens/06_word_game.svg) |
| 07 | L1–L8等级地图 | Pad 横屏 | [打开](screens/07_level_map.svg) |
| 08 | 家长首页 | 家长手机 | [打开](screens/08_parent_home.svg) |
| 09 | 家长周报 | 家长手机 | [打开](screens/09_parent_weekly_report.svg) |

**网页交互稿：** [preview.html](preview.html)（下载后用浏览器打开；内含页面导航、示意交互）。为保证仓库自包含，原图素材位置以SVG替代素材占位，功能逻辑和文案与原HTML一致。

### 效果图预览

![Pad 首页](screens/01_approved_pad_home.svg)
![首次测评](screens/02_assessment.svg)
![分级绘本](screens/04_reader.svg)
![家长首页](screens/08_parent_home.svg)

> 说明：SVG是根据本轮已确认的页面结构重新绘制的仓库可预览版本。聊天中交付的原始高清 PNG / HTML 交互预览仍在 `AI_Smart_English_UI_Handoff_V1.zip` 附件内，**本次GitHub提交不含原始二进制PNG**。Cursor实施时可结合原始附件和本目录矢量稿；不要将SVG中的演示数字作为真实业务数据。

## 统一设计原则

- 语言：简体中文（界面说明），练习素材使用英语；文本须可编辑，不把文案烧录进位图。
- 颜色：蓝 `#3478F6`、背景 `#F3F7FF`、成功绿 `#38B978`、辅助紫 `#9377EF`、卡片白。
- 排版：Pad 1280×800为主要基准，家长手机390×844；适配窄Pad和360–430px手机。
- 组件：Vue 3 + Arco Design Pro Vue，圆角卡片、统一按钮、可访问性和明确状态。
- 学习逻辑：**任务完成 ≠ 知识掌握 ≠ 等级升级**；学习后即时反馈，每天调整任务，每周查看趋势。
- 业务限制：首版英语优先；国内路线默认，KET/PET仅可选；L1–L4不强制写作。

## 实施状态

已完成：PRD、UI规范、9页可预览SVG效果图。尚未完成：Vue实现、接口联调、真实语音评测和第三方版权核验。
