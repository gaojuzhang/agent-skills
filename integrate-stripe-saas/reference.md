# Stripe 集成参考（踩坑与细节）

配合 [SKILL.md](SKILL.md)。本文不重复主流程步骤，只展开易错点与实现要点。

## 1. Test/Live × Preview/Production 组合

| 目标 | Stripe | Cloudflare 放哪 |
|------|--------|-----------------|
| 预览域名联调 | Test（`sk_test_` + Test `price_`） | Preview Secret + `[env.preview.vars]` |
| 正式域名练手 | Test | Production Secret + `[env.production.vars]`（可暂填 Test price） |
| 正式域名真收款 | Live | **仅** Production：Live Secret + Live price |

Webhook endpoint URL 必须落在「能读到同属 Test 或同属 Live 的 Secret/Price」的那次部署上。

## 2. Cloudflare Pages 变量纪律

典型踩坑（Upload‑Ready）：

1. 项目策略：**明文禁止**在 Dashboard 添加 → Price / 开关只能进 `wrangler.toml`
2. Pages **不会**把顶层 `[vars]` 自动合并进 `[env.preview]` / `[env.production]`  
   → 共用明文（站点 URL、OAuth client id 等）也要在 **每个 env 段各写一份**
3. `sk_` / `whsec_` **只**放 Dashboard Secret
4. 改 toml → 必须重新部署；只改 Secret 有时也要等下一次请求冷启动

本地：`wrangler pages dev` + 根目录 `.dev.vars`。

## 3. Edge / Workers：为何 Checkout 必须用 fetch

现象：密钥看似配了，创建 Session 时 Worker 返回 **Cloudflare HTML 502**，日志里像 isolate 崩溃。

原因：Stripe **Node SDK** 在部分 Workers / next-on-pages 组合下不稳定。

做法：

- **创建 Checkout / Portal Session**：`fetch('https://api.stripe.com/v1/…')` + `Authorization: Bearer sk_…` + `application/x-www-form-urlencoded`
- **Webhook 验签**：可用官方 SDK 的 `constructEventAsync`（仅验签路径），或自实现 HMAC；仍不要为了 Checkout 拉起整套 Node 客户端默认行为

启动前形状校验示例逻辑：

- 去空白后必须以 `sk_test_` / `sk_live_` 开头（若团队用 restricted key，再显式允许 `rk_`）
- 拒绝：`pk_`、`whsec_`、无前缀乱码 → 返回 JSON 错误码，避免 SDK 抛穿

## 4. Checkout Session 要点

表单字段级注意：

- `success_url` / `cancel_url`：带 query 区分成功页
- `client_reference_id` 或 `metadata.userId`：Webhook 认人
- `metadata.pack` **或** `metadata.planId`：与代码常量枚举一致
- 订阅：`mode=subscription` + recurring Price
- 一次性：`mode=payment` + one-off Price
- 可选：`subscription_data` / `payment_intent_data` 的 descriptor suffix

已登录强制；未登录 → 401 并由前端跳转 OAuth，`callbackUrl` 回定价页。

## 5. Webhook 验签与幂等

```text
rawBody = await request.text()
event = verify(rawBody, Stripe-Signature, whsec_)
switch event.type …
return 200
```

- 先 JSON 再验签 → **必失败**
- 同一 `checkout.session.completed` 可能重试 → 用 session id / event id 唯一约束
- `invoice.paid`：续费加点/重置；与 `checkout.session.completed` 分工要在设计里写清，避免双加
- `customer.subscription.updated|deleted`：同步 plan / 清空 subscription id

建议最少事件集：

1. `checkout.session.completed`
2. `invoice.paid`
3. `customer.subscription.updated`
4. `customer.subscription.deleted`

## 6. Customer Portal

- 前提：Webhook 成功后已写入 `stripe_customer_id`
- 从未付过费的用户点「管理订阅」→ 应友好报错，而不是 500
- Portal 内取消/换卡 **不**需要新 webhook 类型（仍用 subscription.* / invoice.*）
- Dashboard 需启用 Customer portal；return URL 指回账户页或定价页

## 7. 产品与文案

- 权威金额：代码常量（如 `constants.ts`），Dashboard 只是镜像
- 改价：Test/Live **各**建新 Price（或按 Stripe 流程归档旧价）；更新环境变量后部署
- Description 与定价页 i18n 对齐；Stripe 侧常用英文（Checkout 展示）

可用脚本核对 toml 中的 `price_` 与 API 返回的 unit_amount / recurring 是否一致（参考 `scripts/verify-stripe-prices.mjs` 思路）。

## 8. 多 App 共 Stripe 账户

- **可以**共账户；开户问卷如实概括业务范围
- 主 statement descriptor → **公司商号**，避免只写某一个 App 名导致别的产品拒付争议
- 产品级用 suffix 区分，例如 `UPLOAD` / `KAKAR`（长度与字符集以 Stripe 校验为准）

## 9. 测试卡与联调顺序

1. 配齐 Test Secret + Price + 开关，部署
2. 配 Webhook + whsec，Dashboard「Send test webhook」或真实 Checkout
3. 卡号 `4242 4242 4242 4242`
4. 查库：权益、customer id、payment 幂等行
5. 再测 Portal / 取消订阅

## 10. 上线 Live 检查表

- [ ] Live 下重建/确认全部 Price，金额一致
- [ ] Production Secret → `sk_live_`
- [ ] Production Webhook → 新 `whsec_`，URL 为正式域名
- [ ] `[env.production.vars]` 全部换成 Live `price_`
- [ ] Preview 仍可留在 Test，互不干扰
- [ ] 条款/隐私已声明支付处理方
- [ ] 小额真卡冒烟（团队自担风险）

## 11. 与业务文档的边界

本 skill 管 **接入姿态与平台坑**。下列内容以**目标仓库**设计文档为准，不要在 skill 里写死：

- 积分重置规则、批量上限、订阅与买点互斥细节
- 双通道（曾 PayPal + Stripe）切换策略
- 具体表名 / route 路径命名

新项目：先产出 SKU 表 + 事件→权益映射，再套本 skill 步骤 1–7。
