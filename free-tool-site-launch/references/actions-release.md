# GitHub Actions 合并发布到 Cloudflare Workers

适用于同仓库 dev 预发、默认分支 main 正式发布的项目。先替换仓库名、分支、环境、构建命令与 Worker 配置。生产分支与默认分支不同的项目要重新核实事件上下文，不能只改分支过滤器。

## 已验证的故障与修复

一次同仓 PR 合并后，测试全绿，部署任务两秒内失败，没有步骤日志。Actions 运行摘要的 Annotations 显示环境拒绝了 `refs/pull/1/merge`。普通 `pull_request` 的合并关闭事件虽通过工作流内的 main 判断，环境仍按 PR 虚拟引用检查。此时先查摘要和线上版本，不能根据日志 404 推断令牌失效。

保留 production 仅接受 main。普通 PR 只跑检查。正式发布改为 [pull_request_target 的 closed 事件](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request_target)，从默认分支运行。修复通过新的 dev → main PR 验证，前后台均自动发布成功。不要添加 `refs/pull/*`、取消环境限制、扩大令牌权限或直接推 main 补发。

## 可复用的事件与任务条件

下面两段分别放在工作流顶层和正式发布 job 内。保留项目现有测试、构建、部署步骤。示例中的 verify 和 browser 是前置任务名，按项目替换。若与预发共用工作流，为预发另设只接受本仓库 dev 非删除 push 且 after 等于 github.sha 的部署条件。

```yaml
on:
  push:
    branches: [dev]
  pull_request:
    branches: [main]
    types: [opened, reopened, synchronize]
  pull_request_target:
    branches: [main]
    types: [closed]
permissions:
  contents: read
```

```yaml
needs: [verify, browser]
if: >-
  github.repository == 'OWNER/REPO' &&
  github.event_name == 'pull_request_target' &&
  github.event.action == 'closed' &&
  github.event.pull_request.merged == true &&
  github.ref == 'refs/heads/main' &&
  github.event.pull_request.merge_commit_sha == github.sha &&
  github.event.pull_request.head.repo.full_name == github.repository &&
  github.event.pull_request.base.repo.full_name == github.repository &&
  github.event.pull_request.head.ref == 'dev' &&
  github.event.pull_request.base.ref == 'main'
environment: production
concurrency:
  group: cloudflare-production
  cancel-in-progress: false
```

- 对所有由 pull_request_target 触发的前置任务也先执行同样的来源与合并判断。普通 PR 和预发仍走各自检查。正式任务只使用可信默认分支的事件提交，关闭 checkout 的 persist-credentials。禁止检出 PR head、加载 PR 产物、把 PR 标题等外部文本拼入 shell。发布脚本用事件文件再次验证相同条件，切换事件时同步更新脚本和测试。
- 若 Actions 未触发，检查默认分支工作流、事件类型、分支过滤和跳过标记。按 PR 号、事件、时间和来源 SHA 查找运行记录，单查合并 SHA 可能漏掉。部署任务跳过时检查条件和依赖。进入步骤后才失败时再按日志定位构建、授权或绑定。核实当前版本后决定是否重试。
- 分别配置 preview 仅 dev、production 仅 main，核实规则已保存且匹配预期分支。GitHub 的分支保护和环境限制分别验收。出现 Not enforced 时明确披露，仓库写入者仍可能改写工作流。本地 pre-push 只能防当前克隆误推。不要擅自升级套餐或公开仓库。
- 每个环境的每个 Worker 分别生成 Individual Workers Editor 令牌，放入对应环境的 Secrets，仅发布步骤引用本环境令牌，每次 Wrangler 调用只传目标令牌。核实实际权限，保留已有域名绑定时检查并去掉多余的 Workers Routes Write。替换后核查旧工作流和临时凭据，按授权清理 GitHub Secret 和 Cloudflare 令牌，分别验证。

## 验收与回滚检查

1. 本地模拟合法合并和 dev 推送。拒绝普通 PR、虚拟引用、未合并关闭、fork、错误仓库或分支、手动事件、直接推 main、删除 dev 和 SHA 不符。真实运行中确认 PR 合并前只检查、预发只更新预发。合并前复查 PR 差异与两端提交，锁定已验收的 head SHA，并核对上线授权。
2. 按环境串行部署。用锁定的 Wrangler 对每个目标运行 `deployments status --json`，记录流量和前一稳定版本。单版本方案遇到多版本分流、比例不为 100% 或基线缺失就停止，先确认现有发布策略。检查旧版数据和绑定兼容性。
3. 每次上传和切流前核对本地 HEAD、远端 main 最新 SHA 和本次合并 SHA。用 `versions upload --keep-vars` 逐个上传，按 Worker 名校验返回的版本 ID。全部上传成功后逐个复读在线版本，与基线不符立即停止。仅对本次返回的 ID 执行 `versions deploy <ID>@100%`，每次切流后复查 ID 和比例。多个 Worker 依次生效，可能只有一部分成功。
4. 将合并 SHA、各 Worker 的旧版、待发布版、在线版写入 GITHUB_STEP_SUMMARY。对照 Cloudflare 实际版本和流量，用 `versions view <旧版ID> --json` 复查旧版可查询。仅保留必要字段。模拟分流和上传期间版本变化，验证切流前中止。区分基线核对、模拟测试和实际回滚。
5. 验证生产主域、语言页、移动端核心动作、资源、robots、Sitemap、重定向、404 和适用的 ads.txt。有后台时验证登录、生产环境标识、禁止索引、草稿隔离、退出后拒绝访问。预发保持访问限制和 noindex。确认后快进同步 dev，若触发预发，跟踪到结束并确认仅更新预发。
6. 失败时暂停继续切流，逐个核对实际在线 ID。切流后验收失败不会自动回退。得到回滚授权后仅对受影响且兼容的 Worker 恢复已记录的稳定版本，再验流量和关键路径。数据库、对象存储和域名配置单独处理。
