# 安装指南 / Installation

本仓库包含多个客户端的原生入口。**先选客户端，再选对应文件**；不是所有平台都读同一份 JSON。

仓库为私有的 [nicolezy723-d/flight-compare-kit](https://github.com/nicolezy723-d/flight-compare-kit)。Git 安装需要仓库访问权限；不支持私有 Git 仓库的客户端，应先下载源码并使用其本地安装入口。命令中的 `REF` 需要替换为已审查的 tag 或完整提交 SHA，未创建的 tag 不能直接使用。客户端版本、账号和组织权限也可能限制安装。

## Claude Code

根目录已提供 `.claude-plugin/plugin.json`、`.mcp.json` 和 `skills/`。本地调试可从克隆目录启动：

```sh
claude --plugin-dir ./flight-compare-kit
```

已在仓库目录时使用 `--plugin-dir .`。该参数是客户端插件加载，不是本仓库执行安装脚本。按客户端提示批准连接，确认插件 Skill 及三个 MCP 工具已出现。本仓库还提供 `.claude-plugin/marketplace.json`。发布后可在 Claude Code 中执行 `/plugin marketplace add nicolezy723-d/flight-compare-kit`，再执行 `/plugin install flight-compare-kit@flight-compare-kit`。该兼容流程比只依赖最新版本的直接 GitHub plugin install 更稳妥；按[官方插件文档](https://code.claude.com/docs/en/plugins)核验当地版本。本仓库没有替你发布 Marketplace。

直接打开仓库而不以插件加载时，项目级 `.claude/skills/flight-compare/` 也随源码分发；不要同时重复安装多套同名技能。

只配置 MCP 时，可使用项目级 `.mcp.json`，或用官方 CLI `claude mcp add --transport http <name> <url>` 逐个添加三家地址；不要覆盖已有条目。Skill 应单独安装或读取。

## Claude 网页／桌面

支持插件上传的版本可使用 Claude 风格插件 ZIP。**remote MCP 被列入插件并不代表已连接**，仍须在 Connectors 中逐个 Add/connect；也可直接在自定义连接器中逐项填入三家 URL。当前官方文档提到 Free 账号仅一个自定义连接器，不能承诺免费账号同时接入三家。以实际账号界面和组织策略为准。

支持 Skills 的账户可添加完整技能目录；否则用技能内容作为自定义指令。这不是自动安装全部 MCP 的通用入口。

官方：[平台支持](https://claude.com/docs/plugins/platform-support.md) · [构建插件](https://claude.com/docs/plugins/build.md)。

## Gemini CLI

根目录 `gemini-extension.json` 使用原生 `mcpServers.<name>.httpUrl` 和 `includeTools`，仅列出对应机票搜索工具；`skills/` 为扩展内技能，`GEMINI.md` 为简短上下文。不要用 `url` 代替 `httpUrl`，Gemini 的 `url` 指旧版 SSE。

发布后：

```sh
gemini extensions install https://github.com/nicolezy723-d/flight-compare-kit
```

批准并重开会话，检查扩展、Skill 和三个远程服务器。不能假设所有账户或旧版本都支持；以[扩展参考](https://github.com/google-gemini/gemini-cli/blob/main/docs/extensions/reference.md)和当前客户端状态为准。手工合并用户配置时使用 `config/gemini.settings.json`，不是 Agent Plugins 的 `mcp.json`。

## OpenClaw

不提供 native-code `openclaw.plugin.json`，使用受支持的 Claude 风格 bundle；`.mcp.json` 中 `http` 应被新版客户端归一为 Streamable HTTP。须安装后启用：

```sh
openclaw plugins install git:github.com/nicolezy723-d/flight-compare-kit@REF
openclaw plugins enable flight-compare-kit
openclaw plugins inspect flight-compare-kit --runtime --json
```

按交互提示审查并批准能力；`--accept-capabilities` 只能在你已审查该版本后显式使用，不作为绕过权限的默认命令。旧版本可能没有 HTTP MCP 运行支持。官方：[安装](https://github.com/openclaw/openclaw/blob/main/docs/cli/plugins/install.md) · [管理](https://github.com/openclaw/openclaw/blob/main/docs/plugins/manage-plugins.md)。

## Hermes

读取根 `plugin.json`、`mcp.json`、`skills/`。兼容当前 loader 的 Agent Plugins **1.0.0**；不要把 MCP 配置换成 Claude 的 `.mcp.json`。

```sh
hermes plugins install nicolezy723-d/flight-compare-kit --no-enable
hermes plugins enable flight-compare-kit
```

支持时用 `--ref` 固定到审查过的完整 SHA。技能可能显示为 `flight-compare-kit:flight-compare`，以实际目录为准。本包通过 `extensions.com.nousresearch.hermes.servers` 请求三家 `trust: untrusted`；必须检查实际工具审批设置，不授予购物车、checkout、反馈等写工具。官方：[插件指南](https://github.com/NousResearch/hermes-agent/blob/main/docs/apps/docs/content/en/developer-guide/plugins/index.md)。

## Antigravity

使用根 Agent Plugins **1.0.0** 布局，不放 `.antigravity-plugin/` native marker，以免覆盖 portable manifest 并忽略 `mcp.json`。当前官方文档把 1.0.0 支持列为 App 2.29.0+／CLI 1.5.9+；这不是本项目对这些版本的端到端认证。

```sh
agy plugin install https://github.com/nicolezy723-d/flight-compare-kit
agy plugin validate ./flight-compare-kit
agy plugin list --json
```

需要时启用 `flight-compare-kit`。同目录有其他客户端的 manifest，validate 可能有预期的多工具文件提示，不要用 `--strict` 盲目判断不兼容。官方：[构建插件](https://antigravity.google/docs/build-plugins.md)。

## Cursor

项目级 `.cursor/mcp.json` 使用 `mcpServers` 和 `url`。也可合并 `config/cursor.mcp.json` 到客户端官方指定的用户级配置。**不要整份覆盖现有配置。**

按当前官方 Skills 功能安装完整 `skills/flight-compare/`；无原生技能入口时，让 Agent 读取仓库内 `SKILL.md`。本项目不宣称所有 Cursor 版本都能自动从通用 `skills/` 发现技能。官方页面正文在本次核对中未完整取得，因此此入口为配置模板，不是客户端安装实测：[MCP](https://cursor.com/docs/mcp) · [插件](https://cursor.com/docs/plugins)。

## VS Code Copilot

按本次读取的当前文档，原生工作区配置是根 `.mcp.json`，顶层 `mcpServers`、`type: http` 和 `url`。旧的 editor-managed `.vscode/mcp.json` 使用 `servers`；本仓库保留它及 `config/vscode-legacy.mcp.json` 以覆盖旧版本，**不要把旧适配当成最新原生格式**。

打开工作区后按信任和工具审批提示设置，确认三个服务器。源码已提供项目级 `.github/skills/flight-compare/`；支持该 Skills 功能的 Copilot 可发现它，旧版本也可直接让 Agent 读取核心技能。以插件方式安装时，按插件规范读取根 `skills/`。官方：[MCP 配置](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)。

## DSH／DS Bot

选择 **`adapters/dsh/`**，不要把仓库根目录作为 DSH 插件安装。该目录拥有自己的 `package.json`、注册代码、MCP patch 和完整技能。

在 **Plugins → Add plugin** 选择适配器目录。更新后 DS Bot 可能要求在 **Settings → Plugins** 重新批准当前内容；普通 DSH 安装成功不等于已完成 DS Bot 的内容授权。尊重 `consent-required`、`restart-required` 和服务器错误，不改 profile 或内部状态文件，不绕过许可。具体见[适配器说明](../adapters/dsh/README.md)。

## ChatGPT 和其他远程 MCP 客户端

仅当账户提供自定义远程 MCP／应用入口时，按其官方说明逐项添加三家 URL，或合并 `config/generic.mcp.json` 的服务器节点。ChatGPT 不会因你上传 GitHub 源码就自动消费本仓库的 Claude／Agent Plugins manifest 或标准技能目录；若没有可用自定义工具入口，单独提示词不能代替 MCP。

本项目没有实测 ChatGPT 的不同套餐及管理员策略，不保证其一键安装。官方：[自定义 MCP](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)。其他客户端也可能使用 `servers`、`transport`、`httpUrl` 或 UI 表单，必须按其当前官方格式适配。

## 所有平台的验收

1. Skill 可被发现或读取，参考文件路径正确。
2. 实际工具发现包括三家的机票搜索，而不只是配置文件存在。
3. 只做一次必要的真实搜索，确认币种、人数、往返和起降时刻；不运行购物车或付款工具。
4. 权限拒绝、限流、认证、空白网页和工具错误均明确报告。
5. 只把符合原条件且口径可比的结果纳入排名；缺时区不能宣称精确停留小时数。
