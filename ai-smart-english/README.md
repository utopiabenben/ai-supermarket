# AI Smart 儿童英语（L1 完整闭环）

Vue 3 + TypeScript + Vite + Pinia + Vue Router + Arco Design。

对齐 PRD V1.3：**建档 → 测评 → 7 天任务 → 听/说/绘本/词汇 → 纠偏 → 家长复核 → 周报**。  
硬规则：**任务完成 ≠ 知识掌握 ≠ 等级升级**。

## 本地运行

推荐在仓库根目录一键启动（Vite + 歌曲工厂）：

```bash
cd ..   # AI-SuperMarket 根目录
./dev-all.sh
```

或分别启动：

```bash
# 终端 1：歌曲工厂
cd ../song-factory && ./start.sh

# 终端 2：本项目
npm install
npm run dev
```

预览：<http://localhost:5173/>  
歌曲工厂经 Vite 代理：`/sf/*` → `http://127.0.0.1:8790`

`.env` 默认 `VITE_SPEECH_API_URL=/api/speech/assess`。

口语评测默认走**完整本地闭环**（听示范 + 录音 + 浏览器语音识别 + 打分反馈）。  
配置服务端 `TENCENT_SECRET_ID` / `TENCENT_SECRET_KEY` 后，可在 Vite 代理中继续接腾讯云智聆；密钥不进前端。

## 页面

| 路由 | 页面 |
|---|---|
| `/child` | C00 首页 |
| `/child/assessment` | C01 测评 |
| `/child/week-plan` | C02 周计划 |
| `/child/listen` | 听力活动（Day1–3） |
| `/child/songs` | 歌曲跟唱列表（song-factory） |
| `/child/songs/:id` | 歌曲独立学习页（iframe） |
| `/child/reader` | C03 绘本 |
| `/child/speaking` | C04 口语（录音 + Mock/POC） |
| `/child/word-game` | C05 词汇（H5P 事件回传） |
| `/child/level-map` | C06 L1–L8 地图 |
| `/parent` | P01 家长首页（复核/升等/路线） |
| `/parent/weekly` | P02 周报（足迹 vs 证据） |
| `/parent/song-factory` | 歌曲工厂后台（嵌入新建 + 列表） |
| `/poc` | 第三方 POC 实验室 |

## 关键业务规则

1. 孩子完成活动 → `completed_unverified` / `needs_review`，**不会**自动 `mastered`
2. 未过关 → **次日**巩固任务，当天不加码
3. 家长在 P01「确认掌握」后才推进能力证据
4. 升级必须证据达标 **且** 家长确认，禁止打卡自动升等
