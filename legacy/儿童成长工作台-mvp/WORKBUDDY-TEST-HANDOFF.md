# WorkBuddy 跑测任务单（请按此执行）

## 目标

对「儿童成长工作台 MVP」跑 Playwright e2e，验证目标闭环：观看≠达标、答错巩固、手记确认。

## 目录

```
/Users/wuyanze/WorkBuddy/2026-11-07-16-50-23/cursor-projects/儿童成长工作台-mvp
```

## 命令（在该目录执行）

```bash
cd /Users/wuyanze/WorkBuddy/2026-11-07-16-50-23/cursor-projects/儿童成长工作台-mvp
npm install
npx playwright install chromium
npm run test:e2e
```

`playwright.config.ts` 会自动起 `python3 -m http.server 8765`。

## 用例文件

- `tests/e2e/parent-smoke.spec.ts`
- `tests/e2e/mvp-closed-loop.spec.ts`

## 验收

- 全部用例绿色
- 失败则保留 `test-results/` 与 `playwright-report/`，用中文写清失败步骤与截图路径
- 不要改业务代码；若失败疑似环境问题，先查 8765 端口占用与 Chromium 是否安装

## 附：本机已确认

- Playwright CLI 可用：`playwright` / `npx playwright`
- 工作区副本：`/Users/devs/AI-SuperMarket/儿童成长工作台-mvp`
