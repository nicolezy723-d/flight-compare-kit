# 兼容性与验证范围

文档／源码核对日期：**2026-12-23**。平台和服务可改变；此日期不是未来兼容保证。

## 四种验证不能混同

1. **格式核对**：读取官方规范／客户端文档或 loader 源码。
2. **离线检查**：JSON、版本、端点一致性、Skill 资源路径、归档及安全扫描通过。
3. **服务协议检查**：可选 initialize + tools/list 成功，不等于客户端安装成功。
4. **端到端客户端验收**：真实客户端安装、批准、发现 Skill／工具并完成指定条件的搜索。

本项目提供 1／2 的适配和检查，没有宣称所有客户端已完成 4。发布 GitHub 也不自动进入任何插件市场或官方 catalog。CI 的不同操作系统／Node 版本矩阵验证源码可运行，不是 AI 客户端兼容认证；上传后 CI 实际运行结果须另行查看。

## 矩阵

| 客户端 | 提供布局 | 核对证据 | 端到端状态／限制 |
| --- | --- | --- | --- |
| Claude Code | `.claude-plugin/plugin.json`、`.mcp.json`、`skills/` | 官方插件文档 | 未逐版本实测；连接受权限限制 |
| Claude web／desktop | Claude 风格 ZIP、远程 URL、技能 | 官方 platform-support/build | 未账户实测；MCP 需 Add/connect，Free 连接数量有限 |
| Gemini CLI | 扩展 manifest、`httpUrl`、`skills/` | 官方 extension reference | 未客户端实测；账户／版本可用性以官方为准 |
| OpenClaw | Claude bundle 入口、`.mcp.json` | 官方 bundle-MCP loader 与 normalize 源码 | 未客户端实测；必须有 HTTP MCP runtime 支持 |
| Hermes | Agent Plugins **1.0.0**、`mcp.json` | 官方 `agent_plugins.py` 与开发指南 | 未客户端实测；本包请求 untrusted，不保证权限已应用 |
| Antigravity | Agent Plugins **1.0.0** 根布局 | 官方 build-plugins | 未客户端实测；不放 native marker，允许预期多工具警告 |
| Cursor | `.cursor/mcp.json`、手动／原生 Skill | 官方路径已找到，但正文读取不完整 | 配置模板，不能宣称完成官网字段全量核对或安装验收 |
| VS Code Copilot | 根 `.mcp.json` + legacy `.vscode/mcp.json` | 官方 MCP configuration（本次文档为 2026-12-15 版本） | 未客户端实测；legacy 为旧 editor-managed 入口 |
| DSH／DS Bot | 独立 `adapters/dsh/` | 安装版本 0.2.2-rc.5 的技能接口与隔离测试 | 提供器隔离测试曾通过；整包运行仍须用户批准、实际连接验收 |
| ChatGPT／其他 MCP 客户端 | 手动远程 URL／generic 模板 | 按平台自定义 MCP 入口条件使用 | 未计划、组织或客户端实测；不自动读取本项目 plugin/Skill |

## 为什么选 Agent Plugins 1.0.0

当前规范站已有 1.1.0，但本次核对的 Hermes／OpenClaw loader 对 portable 入口仍要求 canonical 1.0.0。Antigravity 的 1.0.0 支持范围也更广。追最新 schema 不等于覆盖更多客户端。

- `plugin.json` 使用 `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`。
- `mcp.json` 必須有 `$schema` 和 `mcpServers`，server `type` 为 `streamable-http`。
- `.mcp.json` 不加该 schema，Claude 风格 `type` 为 `http`。
- OpenClaw 在同时存在 `.claude-plugin/` 时优先按 Claude bundle 读取 `.mcp.json`。
- Antigravity 不放 `.antigravity-plugin/`，让其读取根 portable manifest 和 `mcp.json`。
- Gemini 和 Cursor 使用各自字段，不能共用一个完全相同的 JSON 文件。

## 可追溯来源

- [Agent Plugins manifest schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)
- [Agent Plugins MCP schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/mcp.schema.json)
- [Claude Code plugins](https://code.claude.com/docs/en/plugins)
- [Claude platform support](https://claude.com/docs/plugins/platform-support.md)
- [Gemini extension reference](https://github.com/google-gemini/gemini-cli/blob/main/docs/extensions/reference.md)
- [OpenClaw bundle manifest](https://github.com/openclaw/openclaw/blob/main/src/plugins/bundle-manifest.ts)
- [OpenClaw MCP loader](https://github.com/openclaw/openclaw/blob/main/src/plugins/bundle-mcp.ts)
- [OpenClaw MCP normalization](https://github.com/openclaw/openclaw/blob/main/src/config/mcp-config-normalize.ts)
- [Hermes Agent Plugins implementation](https://github.com/NousResearch/hermes-agent/blob/main/hermes_cli/agent_plugins.py)
- [Hermes plugin guide](https://github.com/NousResearch/hermes-agent/blob/main/docs/apps/docs/content/en/developer-guide/plugins/index.md)
- [Antigravity build plugins](https://antigravity.google/docs/build-plugins.md)
- [VS Code MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
- [Cursor MCP](https://cursor.com/docs/mcp)

官方远程服务的说明链接在 `config/servers.json` 和技能参考文件中。服务器当前工具 schema 和真实调用结果高于包内静态参数提醒。安装配置正确也可能遇到限流、地区、网络、认证或客户端策略限制。
