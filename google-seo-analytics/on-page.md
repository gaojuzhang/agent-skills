# On-page SEO 详解

## Title

- 每页唯一；反映该页主题，不是全站同一句
- 品牌可放后：`主标题 | 品牌` 或 `品牌 — 主标题`
- 避免关键词堆砌与全大写
- 英文经验长度约 50–60 字符（按像素截断，非硬限制）

## Meta description

- 每页唯一；补充 title，不重复堆词
- 约 150–160 字符；写清差异点与下一步（下载、阅读、了解）
- 不出现虚假承诺（医疗疗效、保证减重等）

## 标题与正文结构

```
H1 — 页面主题（通常 1 个）
  H2 — 主要章节
    H3 — 小节
```

- 首屏附近用自然语言覆盖主意图
- 用短段落、列表提升可扫读性
- FAQ 区块与 FAQPage schema 内容保持一致

## 搜索意图对齐

| 意图 | 页面应提供 |
|------|------------|
| 信息型（how/what） | 完整回答 + 示例 + FAQ；软 CTA |
| 比较型（vs） | 公平对比维度；适用人群；推荐混合方案 |
| 交易/产品型 | 价值主张、证据、定价/下载、异议处理（FAQ） |

## 内链

- 博客 ↔ 博客：相关主题互链
- 博客 → 首页下载区（`/#download`）自然锚文本
- 首页 → `/blog/`（Journal）
- 锚文本描述主题，少用「点击这里」
- 孤儿页（无内链进入）应消除或加入口

## 图片与媒体

- `alt` 描述内容，非堆关键词
- 大图 WebP/压缩；英雄图可 `fetchpriority="high"`
- OG/Twitter 图：稳定 URL，约 1200×630；每文可共用品牌 cover，重要文可定制

## 结构化数据（JSON-LD）

按页选用，勿堆无关类型：

| 页面 | 常用类型 |
|------|----------|
| 首页（App） | `MobileApplication` 或 `SoftwareApplication`；可选 `Organization`、`WebSite` |
| FAQ 区块 | `FAQPage`（与可见 FAQ 一致） |
| 文章 | `Article` 或 `BlogPosting`（headline、datePublished、author、image、mainEntityOfPage） |
| 列表 | 可选 `ItemList` / `BreadcrumbList` |

校验：Google Rich Results Test / Schema Markup Validator。

## 多语言

- 正确 `lang`；不同语言用独立 URL + `hreflang`（若真有多语言）
- 勿用自动翻译页充数且无标注

## 内容质量红线（健康/营养类 App）

- 不声称诊断、治疗、保证减重或精确到实验室级准确率
- 有条件时指向专业人士；与应用商店审核口径一致
- 更新日期（`dateModified`）在实质修订时同步
