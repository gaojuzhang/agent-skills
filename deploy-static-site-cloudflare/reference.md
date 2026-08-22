# 参考：文件模板与实例

## wrangler.jsonc

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "YOUR-WORKER-NAME",
  "compatibility_date": "2026-08-20",
  "observability": {
    "enabled": true
  },
  "assets": {
    "directory": ".",
    "not_found_handling": "404-page"
    // Do NOT set html_handling: "none" — public URLs are extensionless.
  }
}
```

说明：

- `name` 必须与 Cloudflare 上的 Worker 项目名一致（例：`kakar-app-www`）
- 纯静态站**不要**设 `main`（无 Worker 脚本）
- `not_found_handling: "404-page"` 会返回最近的 `404.html`
- **公开规范 URL 使用无 `.html` 后缀**（sitemap / canonical / 内链一致）；磁盘文件仍可以是 `.html`
- `compatibility_date` 用部署当日附近日期即可

## 公开 URL（扩展名）检查清单

部署前确认：

- [ ] sitemap `<loc>` 无 `.html`
- [ ] 各页 canonical / og:url / schema 主实体 URL 无 `.html`
- [ ] 站内链接指向无后缀路径
- [ ] 未设置 `html_handling: "none"`
- [ ] GSC 仍提交 `https://www.…/sitemap.xml`（路径不变）

## .assetsignore

放在 `assets.directory` 根（本流程为仓库根）：

```gitignore
**/node_modules
**/.DS_Store
**/.git
**/.wrangler
**/bun.lock
**/bun.lockb
**/package-lock.json
**/yarn.lock
**/pnpm-lock.yaml
package.json
server.js
wrangler.jsonc
wrangler.toml
.gitignore
.assetsignore
```

按需追加：本地工具目录、草稿 HTML、大型不应公开的路径。

## .gitignore

```gitignore
.DS_Store
node_modules
.wrangler
.dev.vars
```

## package.json scripts

在现有 scripts 上追加（保留本地 `dev`）：

```json
{
  "scripts": {
    "dev": "node server.js",
    "deploy": "wrangler deploy",
    "preview": "wrangler dev"
  }
}
```

不必强制把 `wrangler` 写入 `devDependencies`：Workers Builds 使用 `npx wrangler deploy` 即可。若本地要预览，再 `npm i -D wrangler`。

## 404.html

最小可用页（或从现有 `error.html` 复制）：

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex,nofollow">
  <title>404 Not Found</title>
</head>
<body>
  <h1>404</h1>
  <p>Sorry, the page you are looking for does not exist.</p>
  <a href="/">Return to Homepage</a>
</body>
</html>
```

## Cloudflare Dashboard 配置摘要

| 项 | 值 |
|----|-----|
| 产品 | Workers（Git 集成） |
| Production branch | 与 Git 默认/生产分支一致 |
| Deploy command | `npx wrangler deploy` |
| 正式域名 | Custom Domain = `www` |
| 根域 DNS | A `@` → `192.0.2.0` Proxied |
| 跳转 | Zone → Rules → Redirect root → www，301 |

## 实例：kakar-app-www（2026-08 实装）

| 项 | 值 |
|----|-----|
| 仓库 | `gaojuzhang/kakar-app-www` |
| 生产分支 | `master` |
| Worker 名 | `kakar-app-www` |
| workers.dev | `https://kakar-app-www.alanzhang-gpt.workers.dev/` |
| 正式域名 | `https://www.kakar.app/` |
| 根域 | `kakar.app` → 301 → `www.kakar.app` |
| 旧主机 | 曾 CNAME 到 `*.thepacificmax.com`，接入前需删除 |
| 邮件 | 保留 Namecheap eforward 的 MX + SPF TXT |
| DNS | 原 Namecheap → 改 NS 到 Cloudflare Full setup |

### 该次踩坑摘要

1. 最初按「经典 Pages 空 Build」设想，Dashboard 实际创建的是 **Workers Git + `npx wrangler deploy`**
2. 无 `wrangler.jsonc` → 交互 setup → 上传含 `workerd` 的 `node_modules` → 失败
3. 删除 `master` 只留 `main` 后，CF 仍构建 `master` → 分支必须与 Production branch 对齐
4. 绑 `www` 前必须删除 zone 里已有 `www` CNAME
5. Redirect Rules 在 **域名 Zone 的 Rules**，不在 Worker 的 Domains 页
6. Workers Paid 升级弹窗选 Maybe later
