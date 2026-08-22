# 实例对照：Kakar（www.kakar.app）

基于 2026-08 部署与内容状态，审计时可对照。

## 已具备

- 规范域：`https://www.kakar.app/`；`kakar.app` → www 301
- 首页：title、description、canonical、OG/Twitter、`MobileApplication` + `FAQPage` JSON-LD
- 博客 Round 1：3 文 + `/blog/`；Article + FAQ schema；canonical
- `sitemap.xml`、`robots.txt`（含 Disallow 旧页与 `/tools/`）
- 页脚/导航 Journal 内链；文章互链与下载 CTA（平台分流 + 双徽章）
- GA4：`G-XNXH72D7Z8` 已加入公开页 gtag
- GSC 验证文件：`googlef9899d256dce4971.html`（注意 Workers 可能 307 剥 `.html`）

## 常见待办（运营 + 技术）

| 优先级 | 项 |
|--------|-----|
| P0 | GSC 验证 www 属性；提交 sitemap；关键 URL 请求索引 |
| P0 | 若验证失败：处理 `html_handling` 或改 DNS/meta 验证 |
| P1 | 统一 `.html` vs 无扩展名 URL（sitemap/canonical/真实跳转） |
| P1 | GA 实时确认；可选商店点击事件 |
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
