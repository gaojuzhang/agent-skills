# Google Analytics 4 与 Search Console

## Search Console（GSC）

- 控制台：https://search.google.com/search-console
- **推荐资源类型**：网址前缀 `https://www.example.com/`
- 验证方式：
  - HTML 文件（如 `googleXXXX.html`）上传到站点根
  - 或 HTML 标签 / DNS TXT（Cloudflare DNS 时 DNS 往往更稳）
- 验证后：**Sitemaps** → 提交 `https://www.example.com/sitemap.xml`
- 关键 URL →「请求编入索引」（新发或大改后）
- 定期看：索引覆盖、体验、查询效果、外链（有限）

### Workers 验证坑

若 `google….html` 被 `html_handling` **307 到无扩展名路径**，文件验证可能失败。优先：

1. 临时 `html_handling: "none"` 再验证，或  
2. 改用 **DNS 验证** / meta tag，或  
3. 确认 Google 跟随重定向后仍能读到验证串（不可靠时不要赌）

## GA4（gtag.js）

官方要求：代码放在**每个要统计的网页** `<head>` 之后；每页一段。

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXX');
</script>
```

### 安装清单

- [ ] 首页与所有公开内容页
- [ ] 博客列表与文章
- [ ] 法律页（若需了解流量；隐私政策可保留）
- [ ] 自定义 404（可选，便于看死链）
- [ ] **不要**装在纯验证 token 文件上
- [ ] **不要**装在明确废弃且 Disallow 的旧页（可选）
- [ ] 每页仅一个主测量 ID，避免重复 `config` 同一 ID 两次（除非有意）

### 上线验证

1. 无痕窗口打开站点  
2. GA4 → 报告 → 实时  
3. 应看到当前在线用户与页面路径  

### 建议事件（App 营销站，按需）

| 事件名 | 触发 |
|--------|------|
| `select_content` / 自定义 `store_click` | 点击 App Store / Play 徽章 |
| `generate_lead` 或自定义 | 邮件订阅（若有） |
| `click` | 出站到 stores（也可用增强衡量「出站点击」） |

增强衡量可先开「出站点击 / 站点搜索」，再补自定义事件。  
智能下载按钮若用 JS 跳转，确保仍能被增强衡量或手动 `gtag('event', …)`。

### GSC ↔ GA4

在 GA4 管理 → 产品关联中关联 Search Console，便于在探索中看查询与着陆页（注意延迟与阈值阈值）。

## 隐私与合规

- 隐私政策中说明使用 Google Analytics / 类似工具
- 若面向欧盟等地区，评估同意横幅与区域配置（按法律意见，不在此 skill 替代法务）
- 勿把测量 ID 以外的密钥写进公开 skill 仓库；站点里的 `G-` ID 通常可公开
