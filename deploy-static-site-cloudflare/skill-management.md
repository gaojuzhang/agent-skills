# 如何管理自己的 Agent Skills（跨工具）

`SKILL.md` 属于开放的 **Agent Skills** 格式（与 Claude Code 同源）。**同一份 skill 内容可在多工具间复用**；差异主要在「装到哪个目录」，不是「每种工具写一份」。

权威说明可参考：[Cursor Skills 文档](https://cursor.com/docs/skills)、[agentskills.io](https://agentskills.io/)。

## 兼容性一览

| 工具 | 能否直接用本仓库 `SKILL.md` | 个人目录 | 项目目录 |
|------|------------------------------|----------|----------|
| Cursor | 能 | `~/.cursor/skills/` | `.cursor/skills/` |
| Claude Code CLI | 能 | `~/.claude/skills/` | `.claude/skills/` |
| OpenAI Codex CLI | 基本能 | `~/.codex/skills/` | `.codex/skills/` |
| 其他支持 Agent Skills 的 CLI/IDE | 通常能 | 以各产品文档为准 | 同上 |

**额外兼容：** Cursor 还会发现并加载 Claude / Codex 目录下的 skill（`~/.claude/skills/`、`.claude/skills/`、`~/.codex/skills/`、`.codex/skills/`），因此「只链到 Claude 目录」有时 Cursor 也能读到；为稳妥仍建议按工具各挂一条软链，或统一链到 Cursor 并再链到 Claude。

| 工具 | 说明 |
|------|------|
| ChatGPT 网页 / Custom GPT | **一般不能**把 `SKILL.md` 当原生 Skill 安装；可把正文贴进自定义指令/知识库，或只用 **Codex CLI** 侧的 skill |
| Kimi 等 | **勿默认**已支持 Agent Skills；不支持时当项目文档 / 系统提示引用 |

**禁止手改：** Cursor 内置目录 `~/.cursor/skills-cursor/`（系统维护）。

本 Skill 若仅装在 Cursor，默认路径为：`~/.cursor/skills/deploy-static-site-cloudflare/`。

## 要不要单独建 GitHub 仓库？

**推荐：是。** 一份源仓库，多工具、多机共用，便于备份与版本历史。

仓库名建议用中性名（如 `agent-skills` / `my-agent-skills`），不要叫死 `cursor-skills`，以免误以为只能给 Cursor 用。

### 推荐结构

```text
agent-skills/                         # GitHub 仓库（私有或公开）
├── README.md                         # 说明如何软链到各工具
├── deploy-static-site-cloudflare/
│   ├── SKILL.md                      # 主流程（各工具通用）
│   ├── reference.md
│   ├── troubleshooting.md
│   └── skill-management.md
├── other-skill/
│   └── SKILL.md
└── ...
```

编写时提高通用性：

- 流程写产品无关步骤；UI 路径写「Cloudflare Dashboard → …」，少写死单一 IDE
- 少用仅某一家认识的 frontmatter；必备字段：`name`、`description`
- `name` 与父目录名一致；`SKILL.md` 尽量控制在约 500 行内，细节进 `reference.md`

## 本机安装 / 同步

### A. Git clone + 多工具符号链接（推荐）

```bash
git clone git@github.com:YOUR_USER/agent-skills.git ~/src/agent-skills
SKILL=deploy-static-site-cloudflare
SRC=~/src/agent-skills/$SKILL

mkdir -p ~/.cursor/skills ~/.claude/skills ~/.codex/skills

ln -sfn "$SRC" ~/.cursor/skills/$SKILL    # Cursor
ln -sfn "$SRC" ~/.claude/skills/$SKILL    # Claude Code CLI
ln -sfn "$SRC" ~/.codex/skills/$SKILL     # Codex CLI（若使用）
```

多机：每台 `git clone` / `git pull` 后执行同样 `ln -sfn`。  
更新 skill：在源仓库改完 → `git push` → 各机 `git pull`（软链无需重装）。

### B. skills CLI

若仓库符合 [skills.sh](https://skills.sh/) / `npx skills` 约定：

```bash
npx skills add YOUR_USER/agent-skills --skill deploy-static-site-cloudflare
npx skills update
```

安装落点以 CLI 当前行为为准；装完后确认是否已出现在你使用的工具目录中，必要时再补软链。

### C. 仅项目内共享

复制到业务仓库的 `.cursor/skills/` 和/或 `.claude/skills/`（团队用哪套工具就放哪套；也可两处都放同一内容或共用 git submodule）。适合「跟这个项目走」的规范；个人跨项目流程仍放个人 `agent-skills` 仓库。

## 维护建议

1. **一个目录一个 skill**；源头只维护一份，禁止 Cursor/Claude 各改各的分叉
2. **description 写清 WHAT + WHEN**（第三人称），便于各 Agent 自动发现
3. 实战后更新 `troubleshooting.md` 与实例表
4. 重大修订打 git tag（如 `v1.1.0`）
5. 不要提交 API Token、账户 ID、内网地址；用 `YOUR-*` 占位符

## 与本 Skill 的关系

`deploy-static-site-cloudflare` 固化静态站上 Cloudflare Workers Static Assets 的完整流程， intentionally 写成工具无关文档。  
IDE 只负责「发现并加载」这份说明；部署操作本身在 Git + Cloudflare Dashboard / 注册商完成。
