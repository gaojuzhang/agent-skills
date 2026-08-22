# 实例对照：Kakar（www.kakar.app）

基于 2026-08 部署与内容状态，审计时可对照。

## 已具备

- 规范域：`https://www.kakar.app/`；`kakar.app` → www 301
- **公开 URL：无 `.html` 后缀**（sitemap / canonical / 内链对齐 Workers 默认 HTML 处理）
- 首页：title、description、canonical、OG/Twitter、`MobileApplication` + `FAQPage` JSON-LD
- 博客 Round 1：3 文 + `/blog/`；Article + FAQ schema；canonical
- `sitemap.xml`、`robots.txt`（含 Disallow 旧页与 `/tools/`；旧页带/不带 `.html` 均 Disallow）
- 页脚/导航 Journal 内链；文章互链与下载 CTA（平台分流 + 双徽章）
- GA4：`G-XNXH72D7Z8` 已加入公开页 gtag
- GSC：属性已添加且页面可收录；地图 URL 仍为 `https://www.kakar.app/sitemap.xml`

## 常见待办（运营 + 技术）

| 优先级 | 项 |
|--------|-----|
| P1 | GA 实时确认；可选商店点击事件 |
| P1 | 首页补全 twitter:title / description（可选） |
| P2 | 博客 Round 2；外链：评测/PR/可引用资产 |
| P2 | 监测 Cloudflare 改写后的 robots 是否仍含 Sitemap 行 |

## 仓库关键路径

- `index.html`、`blog/**/*.html`
- `sitemap.xml`、`robots.txt`
- `googlef9899d256dce4971.html`
- `wrangler.jsonc`（`assets.not_found_handling`、`html_handling`）
- `content/blog-plan-2026-08.md`（内容与发布节奏）

## 外链方向（适合 Kakar）

- 营养/习惯类长文被健康科技 Newsletter 引用
- App 评测、Photo calorie tracker 对比文被收录后的自然链
- 创始人/公司 ForgeLumen 页面与合作提及
- 避免医疗绝对宣称，降低编辑与商店风险
