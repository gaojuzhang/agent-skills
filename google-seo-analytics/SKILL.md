---
name: google-seo-analytics
description: >-
  Audit and improve website SEO and Google Analytics/Search Console setup.
  Covers on-page SEO, technical SEO, content strategy, ethical backlinks,
  GA4 gtag, sitemap/robots, canonical/indexing. Use when the user asks about
  SEO, Search Console, Google Analytics, gtag, sitemap, robots.txt, meta tags,
  schema, 外链, backlinks, 收录, or how to analyze/optimize a page for Google.
---

# Google SEO 与分析（站点审计与优化）

## 何时使用

- 用户要做 SEO 分析、优化建议、上线后收录检查
- 涉及 Google Search Console、GA4 / gtag、sitemap、robots、canonical、结构化数据
- 讨论外链 / 反向链接 / 外发链接策略
- 静态站或营销站（含 Cloudflare Workers/Pages）的 SEO 技术问题

## 工作原则

1. **先审计再改代码**；给出优先级（P0/P1/P2），等用户确认再动仓库
2. **白帽优先**：不建议买链、PBN、隐藏文字、门页、大规模 AI 垃圾内容
3. 输出用**中文**；检查项用可勾选清单；改动遵循最小改动
4. 区分 **站内 SEO（可控）** vs **站外权威（慢、需运营）** vs **分析配置（GA/GSC）**
5. Cloudflare / 扩展名剥离等环境坑见 [technical.md](technical.md)

## 标准审计流程

复制进度：

```
SEO Audit:
- [ ] 1. 目标与现状（域名、主 URL、市场/语言）
- [ ] 2. 抓取与索引（GSC、sitemap、robots、canonical）
- [ ] 3. 逐页 On-page（标题/描述/H1/内容/内链/Schema/OG）
- [ ] 4. 技术性能与移动端
- [ ] 5. 外链与品牌提及（现状 + 建议，不承诺排名）
- [ ] 6. GA4 / 转化事件（若已装 gtag）
- [ ] 7. 输出优先级清单与下一步
```

### 1. 目标与现状

问清或从仓库推断：

- 主规范域名（推荐 `https://www.example.com/`，apex 301 到 www）
- 目标市场与 `lang`（如 `en`）
- 业务目标：品牌词、品类词、博客长尾、App 下载

线上抽检（示例）：

```bash
curl -sI "https://www.example.com/" | head -n 20
curl -sI "https://example.com/" | head -n 20          # 期望 301 → www
curl -sL "https://www.example.com/robots.txt" | head -n 40
curl -sL "https://www.example.com/sitemap.xml" | head -n 30
```

### 2. 抓取与索引

| 检查 | 期望 |
|------|------|
| Google Search Console | 已添加 **网址前缀** `https://www.…/` 并验证 |
| Sitemap | GSC → Sitemaps 提交 `https://www.…/sitemap.xml` |
| robots.txt | `Allow` 重要路径；`Sitemap:` 行正确；勿误 Disallow 全站 |
| 规范 URL | 每页唯一 `rel=canonical`；与 sitemap `loc`、OG url 一致 |
| 无索引页 | 感谢页、内部工具、旧版页用 `noindex` 或 robots Disallow |
| 重复内容 | apex/www、http/https、带/不带 `.html`、尾斜杠策略统一 |

GSC 入口：https://search.google.com/search-console  

验证与 sitemap 操作细节：[analytics-gsc.md](analytics-gsc.md)

### 3. On-page（逐页）

对每个重要 URL 检查（首页、核心落地页、博客文章）：

| 元素 | 要求 |
|------|------|
| `<title>` | 唯一；主关键词靠前；约 50–60 字符（英文） |
| `meta description` | 唯一；约 150–160 字符；含价值主张与行动暗示 |
| 单一 `H1` | 与标题相关，勿堆砌 |
| 标题层级 | H2/H3 理清结构；可扫读 |
| 正文 | 满足搜索意图；E-E-A-T（经验/专业/权威/可信）；无医疗等绝对承诺 |
| 内链 | 相关文章互链；重要 CTA / 支柱页可达 |
| 图片 | 压缩；有意义 `alt`；OG 图约 1200×630 |
| Schema | 按页类型：`Organization`/`WebSite`/`MobileApplication`/`Article`/`FAQPage`/`BreadcrumbList` |
| 外发链接 | 引用权威来源时用；`target="_blank"` 配 `rel="noopener"`；用户生成外链需 `nofollow`/`ugc`/`sponsored` 视情况 |

详细清单与写法：[on-page.md](on-page.md)

### 4. 技术与体验

- 移动端可用；LCP/INP/CLS 无严重问题（大图、阻塞脚本）
- HTTPS；混合内容无
- 404 自定义页；错误链接少
- JS 关键关键若影响首屏，关键文案仍在初始 HTML 中（利于爬虫）
- 静态站 + Workers：注意 `.html` 自动改写与 GSC 验证文件路径，见 [technical.md](technical.md)

### 5. 外链与品牌（Off-page）

**目标：** 获得相关、可信任站点的自然引用，而非链接数量。

推荐做法（摘要）：

- 可被引用的资产：原创数据、实用指南、开源/工具、高质量博客
- 数字 PR / 媒体、播客、行业目录（精选）、合作伙伴、创始人专栏
- App：App Store / Play 列表、Product Hunt、垂直评测
- 修复失效外链（broken link building）——仅在真正有用时

避免：买卖链接、链接农场、大规模访客留言垃圾链、伪装跳转。

完整策略与「外发链接」建议：[off-page-backlinks.md](off-page-backlinks.md)

### 6. GA4 / 分析

- 全站唯一测量 ID；gtag 紧跟 `<head>` 后（Google 官方要求）
- 勿在验证专用 HTML、纯 token 文件上挂 GA
- 实时报告验证；关键事件（如 `download` CTA）可后补
- 与 GSC 关联（GA 管理后台）便于查询词分析

安装与事件建议：[analytics-gsc.md](analytics-gsc.md)

## 输出模板（审计报告）

```markdown
# SEO 审计 — [站点/日期]

## 结论（3–5 句）
…

## 已做好
- …

## P0（立刻）
1. …

## P1（本周）
1. …

## P2（之后）
1. …

## 外链 / 内容建议
- …

## 建议改动的文件（若进入实现）
- `path` — 原因
```

## 实现时注意

- 改 title/description/canonical/schema/sitemap/robots/gtag 前先列文件清单给用户确认
- App 营销站：下载按钮 SEO 价值有限，但落地页与博客长尾是收录主力
- 不承诺「做完排到第几」；只给可验证的技术与内容动作

## 参考文件

- [on-page.md](on-page.md) — 页面元素与内容
- [technical.md](technical.md) — 抓取、索引、Cloudflare/Workers
- [off-page-backlinks.md](off-page-backlinks.md) — 外链与外发链接
- [analytics-gsc.md](analytics-gsc.md) — GA4 + Search Console
- [kakar-checklist.md](kakar-checklist.md) — Kakar（www.kakar.app）实例对照
