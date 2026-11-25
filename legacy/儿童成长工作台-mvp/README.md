# 儿童成长工作台 MVP

按 PRD V1.2 打通的最小闭环：小学中段样例 + 英语目标 + 占位动画练习。

## 怎么打开

用本地静态服务打开本目录（不要 `file://` 直开跨页脚本也行，同源即可）：

```bash
cd "$(dirname "$0")"
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/
```

- [parent/index.html](parent/index.html) — 家长端
- [child/index.html](child/index.html) — 孩子端
- [shared/core.js](shared/core.js) — 表常量 + 验证/纠偏引擎 + localStorage

## 文档

- [docs/sample-path.md](docs/sample-path.md) — 样例儿童与目标路径
- [docs/schema.md](docs/schema.md) — WorkBuddy 表名
- [docs/acceptance.md](docs/acceptance.md) — AC → Phase DoD
- [docs/phase4.md](docs/phase4.md) — P1：AI小喵并入说明

## 核心规则已实现

- 观看任务只记「已观看」，不改能力达标
- 练习/复述按正确率更新 `competency_verifications`
- 未达标自动生成次日 `reinforce` 任务 + 错题
- 家长三分栏：行动进度 / 能力状态 / 目标差距
- 成长手记需家长确认
- 渠道 `partnerSafeView` 不含儿童明细
