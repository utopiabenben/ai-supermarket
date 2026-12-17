# AI Smart English · 微信小程序（uni-app Vue3）

与 H5 工程 `ai-smart-english` 共用 SaaS 中台，对齐学习闭环：测评 → 周计划 → 听/说/绘本/词/歌 → 家长复核升等。

## 已打通

- 微信一键登录（生产失败可见错误）；开发态显式「演示账号登录」
- 中台 JWT 会话 + refresh；权益挡门（生产 `GATE_STRICT=true`）
- Pinia `learning` store（进度持久化到 `uni.storage`）
- 页面：首页今日任务、测评、周计划、成长地图、学习报告、家长复核/周报、订阅
- 听 / 词 / 绘本 / 口语 / 歌曲完成写回待复核；口语优先 speech assess，失败降级自评
- 订阅：`POST /subscriptions`（沙箱即时开通）/ `billing/checkout`；微信商户号就绪后走 `wx.requestPayment`

## 本地开发

```bash
cd ai-smart-english-mp
cp .env.example .env.development   # 已有则改 tenantId / tenantAppId
npm install
npm run dev:mp-weixin
# 可选独立 BFF：npm run bff   → :3200，并设置 VITE_PLATFORM_BFF_URL
```

用微信开发者工具打开：`dist/dev/mp-weixin`（或 `dist/build/mp-weixin`）  
详情 → 本地设置 → **不校验合法域名**（开发期）。

### 合法域名

生产需在小程序后台配置：

- request：`https://api.sharedao.site`（中台、歌词 JSON、语音）
- downloadFile：`https://api.sharedao.site` + `https://sharedao-1256864225.cos.ap-shanghai.myqcloud.com`（音频/封面/绘本）

## 环境变量

见 `.env.example`。密钥不要写进小程序；事件签名走 `VITE_PLATFORM_BFF_URL`（未配置时事件跳过，不阻断学习）。

## 构建

```bash
npm run build:mp-weixin
npm run type-check
```
