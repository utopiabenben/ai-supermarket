# AI Smart English · 微信小程序（uni-app Vue3）

与 H5 工程 `ai-smart-english` 共用 SaaS 中台，本仓库为小程序端骨架。

## 已打通

- 登录页：微信登录占位（`uni.login`）+ 邮箱密码调试登录
- 中台 JWT 会话（`uni.storage`）
- 首页权益展示 / 学习页权益挡门 / 家长中心

## 本地开发

```bash
# 1) 启动中台（saas-platform）
# docker compose up / npm run start:dev  → :3100

# 2) 本工程（已配置 npmmirror，见 .npmrc）
cd ai-smart-english-mp
cp .env.example .env.development   # 已有则改 tenantId
npm install
npm run dev:mp-weixin
# 可选独立 BFF：npm run bff   → :3200，并设置 VITE_PLATFORM_BFF_URL
```

用微信开发者工具打开目录：`dist/dev/mp-weixin`（或 `dist/build/mp-weixin`）  
详情 → 本地设置 → **不校验合法域名**（开发期）。

H5 联调：`npm run dev:h5`

## 环境变量

见 `.env.example`。密钥不要写进小程序；事件签名走 `VITE_PLATFORM_BFF_URL`。

## 下一步

1. 中台 / BFF 实现 `POST /auth/wechat`（code → openid → 绑定账号 → JWT）
2. 接入听 / 读 / 词游内容（从 H5 迁 stores + mock）
3. 口语：`RecorderManager` → speech BFF
4. 微信支付对接 `PAYMENT_PROVIDER=wechat`
