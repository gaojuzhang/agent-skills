# 技术 SEO

## URL 与重定向

- 全站 HTTPS
- **只保留一套规范主机**：通常 `www`；apex → www 用 **301**（保留路径与查询串）
- 统一尾斜杠与是否暴露 `.html`；sitemap、canonical、内链、OG url **同一套规则**
- 链式重定向尽量压成单次 301

## robots.txt

```
User-agent: *
Allow: /
Disallow: /私有或旧路径/

Sitemap: https://www.example.com/sitemap.xml
```

- Cloudflare 可能在文件前注入 Managed Content-Signal；确认自定义 `Sitemap:` 与 `Disallow` 仍在响应中
- `Disallow` 不等于 `noindex`（已被收录的 URL 还需 meta robots 或 GSC 移除）

## sitemap.xml

- 只列**应被收录**的规范 URL（200，非 noindex）
- 含 `lastmod`（真实修订日）；不必强求假精确到秒
- 博客新增文章后更新 sitemap，并在 GSC 重新提交或等待抓取
- 大站再拆 sitemap index；小营销站单文件即可

## canonical

- 每个索引页一条 `<link rel="canonical" href="https://www…/规范路径">`
- 参数页、预览页指回干净 URL
- 与 `<meta property="og:url">` 尽量一致

## 状态码

| 码 | 用途 |
|----|------|
| 200 | 正常索引候选 |
| 301 | 永久搬家（换域、归一 www） |
| 404/410 | 删除内容；自定义友好 404 |
| 304/软 404 | 避免「200 但几乎无内容」 |

## JavaScript 与静态站

- 关键引擎能渲染 JS，但**关键标题与正文放在初始 HTML**更稳
- 纯静态 HTML 站对 SEO 友好；避免用客户端路由把整站变成空壳

## Cloudflare Workers / Pages 注意点

1. **`html_handling`（默认常剥 `.html`）**  
   - `page.html` 可能 307 → `/page`  
   - **规范：对外 URL 一律无后缀**；部署前就把 sitemap / canonical / 内链写成无 `.html`（见 deploy skill §1.4）  
   - **GSC HTML 验证文件** `google….html` 也可能被改写 → 优先 DNS/meta 验证，或临时 `html_handling: "none"` 仅用于验证  
   - **不要**长期使用 `html_handling: "none"` 同时又宣称无后缀规范  
   - 并统一 sitemap/canonical 与真实落地 URL

2. **Custom Domain + apex 跳转**  
   - www 绑 Worker；apex 用占位 A（如 `192.0.2.0` Proxied）+ Redirect Rule  
   - Rules 在 **Zone → Rules**，不在 Worker Domains 页

3. **缓存**  
   - HTML 宜短缓存或 `must-revalidate`；改完 title/schema 后可用 GSC「实测」看抓取结果

## Core Web Vitals（实用层）

- **LCP**：压缩英雄图、预连接字体、少阻塞 CSS
- **INP**：减少主线程长任务；慎用重型一页脚本
- **CLS**：图片宽高或宽高比；字体 `display=swap` 可接受闪动但避免大布局跳变

工具：PageSpeed Insights、Chrome UX Report（若有数据）、本地 Lighthouse（作参考非绝对）。

## 安全与杂项

- 无混合内容；敏感页不进 sitemap
- `security.txt` / 隐私政策可链到页脚（信任信号，非直接排名因素）
