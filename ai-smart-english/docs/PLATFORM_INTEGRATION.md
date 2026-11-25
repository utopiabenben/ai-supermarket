# 接入 SaaS 中台（saas-platform）

中台仓库：https://github.com/utopiabenben/saas-platform  
本应用 `applicationKey`：`ai-smart-english`

## 本地联调

1. 启动中台

```bash
cd /path/to/saas-platform/platform-api
npm run start:dev   # :3100 /api/v1
```

2. 配置本仓 `.env.local`（已 gitignore）

复制 [`.env.example`](../.env.example)，填入中台种子租户 `demo-a` 的 `TENANT_ID` / `TENANT_APP_ID`。  
密钥文件也可参考中台仓 `integrations/ai-smart-english.env`（勿提交）。

3. 启动英语 App

```bash
npm run dev   # :5173，/platform-api 代理到中台
```

4. 打开 `/parent/login`，用 `admin-a@example.com` / `ChangeMe123` 登录。

## 已接入能力

| 能力 | 位置 |
|------|------|
| 登录 / JWT 会话 | `src/services/platform/client.ts`、`/parent/login` |
| 权益查询 | `usePlatformStore().refreshEntitlements` |
| 订单事件 `order.paid` | 家长首页「模拟购课回传」 |
| 用量事件 `usage.recorded` | 家长首页「上报 AI 用量」 |

## 生产注意

- 浏览器不要携带 `CLIENT_SECRET`；事件签名应由 BFF 使用 HMAC 完成。
- 租户上下文以 JWT 为准，勿信任前端随意传入的 tenantId（事件入口当前用配置的 `VITE_PLATFORM_TENANT_ID`，后续应收口到网关）。
