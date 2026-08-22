# 排障对照表

## 构建 / 部署

| 日志或现象 | 原因 | 处理 |
|------------|------|------|
| `Failed: error occurred while fetching repository` | GitHub App 无权或仓库/分支不存在 | GitHub → Settings → Applications → Cloudflare；确认仓库与 Production branch |
| `Empty commit message` + 错误分支名 | 构建触发了已删除/空分支 | 重建分支或改 Production branch；只保留一条生产分支 |
| `Executing user deploy command: npx wrangler deploy` 后出现 `? Do you want to modify these settings?` | 仓库无 `wrangler.jsonc`，CI 非交互回落 | 提交 `wrangler.jsonc` 后重试 |
| `Asset too large` … `node_modules/workerd/bin/workerd` … `144 MiB` | assets 含整个仓库 + 安装产物 | 提交 `.assetsignore`（含 `**/node_modules`）+ 固定 `wrangler.jsonc` |
| `No packages! Deleted empty lockfile` | 无依赖的静态站，可忽略 | 正常 |
| Active deployment 成功但 Traffic 0% | 尚无访问 | 不算失败；用浏览器打开 URL 验收 |

## 域名 / DNS

| 现象 | 原因 | 处理 |
|------|------|------|
| `Hostname 'www…' already has externally managed DNS records` | zone 已有 www 的 A/CNAME | DNS 删除 www 记录后再 Add Domain |
| Add Domain 列表里点 zone 却绑不上 | 需填 Subdomain=`www`，不是只选 apex | Subdomain 填 `www`；留空则是根域 |
| www 打不开 / 仍指向旧站 | 旧 CNAME 未删或 NS 未切到 CF | 确认 NS Active；DNS 无 thepacificmax 等旧目标 |
| 根域不跳转 | 未配 Redirect，或 apex 未橙云，或在 Worker 页找 Rules | Zone → Rules；apex A `192.0.2.0` Proxied |
| 找不到 Rules | 停在 Workers 项目页 | 切到域名 `example.com` 网站视图 → Rules |
| 邮件收不到 | 误删 MX/SPF | 恢复注册商 eforward MX 与 SPF TXT |
| 证书 Pending | DNS/NS 未完全生效 | 等 Active；查 www 记录是否由 Custom Domain 托管 |

## 产品选择误区

| 误区 | 正确理解 |
|------|----------|
| 「必须用 Pages 才适合静态站」 | CF 推荐新项目用 **Workers Static Assets** |
| 「Workers 一定要写 Worker 脚本」 | 纯静态只需 `assets`，无 `main` |
| 「和 Pages 一样会自动忽略 node_modules」 | Workers **不会**；必须 `.assetsignore` |
| 「绑了 www Custom Domain，根域自动跳转」 | 不会；需单独 Redirect Rule + apex 占位 DNS |

## 验收命令示例

```bash
# 首页
curl -sI "https://www.example.com/" | head -n 15

# 根域应 301 到 www
curl -sI "https://example.com/" | head -n 15
curl -sI "https://example.com/blog/" | head -n 15

# 404
curl -sI "https://www.example.com/this-path-should-404" | head -n 15
```
