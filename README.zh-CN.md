# Flight compare kit

[English](README.en.md) · [安装指南](docs/installation.md) · [兼容性与验证范围](docs/compatibility.md) · [上传 GitHub](docs/github.md) · [MIT](LICENSE)

**平台无关的机票比价 Skill + 三家官方远程 MCP 配置。** 不依赖 DSH 或 DS Bot，不自建查价服务器，不捆绑旅行 CLI、账号或密钥。

本项目通过 Agent 按 `flight-compare` 技能调用 Trip.com、lastminute.com、Kiwi.com 的现有搜索工具，统一原币往返总价、人数、舱位、行李、转机及实际停留时间。**不是新的聚合 MCP 服务，也没有独立 `compare_flights` 工具。**

## 能做什么

- 比较单程、往返及弹性日期机票；只比较实际成功查询的来源。
- 区分全体旅客／单人、往返／单程、个人物品／客舱／托运行李，未知费用标待确认。
- 目的地“停留满七天”按带时区的抵达和离开时刻核算至少 **168 小时**。
- 限流、认证失败和其他错误不伪装成“没有航班”；不编造报价、链接或已查询状态。
- 默认仅查价和返回预订链接，不订座、不出票、不付款、不创建购物车。

## 从你的客户端开始

| 客户端 | 本项目提供的接入入口 | 是否一份包就自动完成所有连接 |
| --- | --- | --- |
| Claude Code | `.claude-plugin/plugin.json` + `.mcp.json` + `skills/` | 插件加载时可注册 Skill 和 MCP，仍受用户权限限制 |
| Claude 网页／桌面 | Claude 风格插件 ZIP；或逐个添加官方 MCP URL | **不保证**；插件列出连接后仍需用户 Add/connect，账号连接数量也有限制 |
| Gemini CLI | `gemini-extension.json` + `skills/` + `GEMINI.md` | 支持该扩展格式的版本可同时加载，账户可用性以官方为准 |
| OpenClaw | Claude 风格 bundle 入口 + `.mcp.json` | 支持 HTTP MCP 的新版需批准并启用插件 |
| Hermes | Agent Plugins **1.0.0** 的 `plugin.json` + `mcp.json` + `skills/` | 需安装并启用；本包请求 `untrusted`，仍须检查逐工具权限 |
| Antigravity | Agent Plugins **1.0.0** 根目录布局 | 支持该规范的版本可发现三家配置与 Skill |
| Cursor | `.cursor/mcp.json`；按当前 Skills 入口安装或让 Agent 读取技能 | 提供 MCP 配置；不能承诺所有版本自动加载 Skill |
| VS Code Copilot | 原生 `.mcp.json`；另保留 `.vscode/mcp.json` 供旧版本使用 | 取决于版本、工作区信任和工具权限 |
| DSH／DS Bot | **独立** `adapters/dsh/` 插件包 | 技能与 MCP 同包；更新后可能须重新批准或重启 |
| ChatGPT 或其他 MCP 客户端 | `config/generic.mcp.json` 或手工添加 URL | 有自定义远程 MCP 入口时才可用；不会自动读取本项目的 Skill/插件布局 |

**“多平台”不是无条件兼容所有 AI 网站。** 不支持自定义远程 MCP 的纯聊天平台，不能只上传 Skill 就获得查价工具。本项目提供配置适配并核对官方格式；没有逐一完成所有客户端的端到端安装验收。详见[兼容性说明](docs/compatibility.md)。

## 三家官方服务

| 来源 | 远程 MCP 地址 | 说明 |
| --- | --- | --- |
| Trip.com | `https://ext-agent-api.trip.com/mcp` | 官方说明无需 API Key／账号；航班为缓存价，可能限流 |
| lastminute.com | `https://mcp.lastminute.com/mcp` | 支持纯机票；返回币种依赖服务 profile，可能还暴露写工具 |
| Kiwi.com | `https://mcp.kiwi.com` | 日期、行李和自行转机条件以当前工具 schema 为准 |

客户端配置统一使用 `flight_trip`、`flight_lastminute`、`flight_kiwi` 名称；具体工具前缀由客户端决定。DSH 适配器为兼容既有连接包保留 `trip`／`lastminute`／`kiwi`。不要重复添加同一服务。

## 最小手工安装

1. 按客户端官方要求，把对应配置的服务节点**合并**进现有 MCP 配置，或逐个添加上述 URL。必须支持 **Streamable HTTP**；不能把它当成旧版 SSE 端点。
2. 批准必要连接，确认发现了三家的机票搜索工具。配置文件存在不等于连接成功。
3. 安装整个 `skills/flight-compare/` 目录，保留 `references/`；不支持 Skills 时让 Agent 读取 `skills/flight-compare/SKILL.md` 或将其作为自定义指令。
4. 提出路线、日期、人数和行李要求。缺必要条件时先对齐，不自行假设证件／签证条件。

虚构示例：

> 比较伦敦到罗马的往返机票，1 位成人、经济舱；在目的地实际停留满七天。只查询已连接的平台，统一往返总价和行李条件，不订座或付款。

## 仓库结构

```text
plugin.json                  Agent Plugins 1.0.0
mcp.json                     Agent Plugins: streamable-http + 必需 schema
.claude-plugin/plugin.json    Claude 风格 manifest
.mcp.json                    Claude / 原生 Copilot: http + url
.cursor/mcp.json              Cursor: url
.vscode/mcp.json              旧版 editor-managed Copilot: servers + http
gemini-extension.json        Gemini: httpUrl + 搜索 includeTools
config/servers.json          三家来源的唯一维护清单
config/*.json                可合并的客户端配置示例
skills/flight-compare/       平台无关技能及参考文件
adapters/dsh/                可选 DSH / DS Bot 安装包
scripts/                    离线生成检查、可选远程 tools/list 检查
tests/                      无依赖离线测试
.github/workflows/          跨系统离线 CI
```

`mcp.json` 与 `.mcp.json` **刻意不同**，不要相互覆盖：Agent Plugins 要求 `streamable-http` 和规范 schema；Claude 风格文件使用 `http`。不放置 Antigravity native marker 或 OpenClaw native-code manifest，以免覆盖根规范并漏载连接。

## 验证与开发

只需 Node.js 20+，没有 npm 依赖，无需 `npm install`：

```sh
npm run validate
```

配置由 `config/servers.json` 生成。维护者可运行 `npm run configs:write` 更新**本仓库自己的模板**，随后检查差异；此命令不是用户配置安装器，不会查找或写入用户 HOME／客户端配置。

可选 `npm run mcp:check` 会对三家公共服务发送协议握手及 `tools/list`，**不会查询航班或发送旅客信息**。它需要网络，可能限流；成功仅证明服务协议可访问，不等于某个客户端安装成功。CI 不执行它，也不使用任何凭证。

运行 `npm run build` 会先做离线验证，再在 `dist/` 生成两份 ZIP：带 `flight-compare-kit/` 外层目录的 `-source.zip` 用于 GitHub 源码交付；根目录直接含插件 manifest 的 `-plugin.zip` 用于支持 ZIP 的客户端导入。两份均包含白名单中的完整公开源码，不能据此保证所有客户端都接受 ZIP。构建仅用 Node 内置模块，在各系统不需要额外 zip 软件；已有输出文件会拒绝覆盖。

## 安全与版权

[安全说明](docs/security.md) · [安全问题报告](SECURITY.md)

- “只搜索”是 Agent 工作流约束，**不是服务端技术只读隔离**。特别是 lastminute 的购物车、checkout 等，以及 Kiwi 的反馈提交，不在授权范围内。客户端支持时只开放搜索／报价读取工具。
- Hermes 的客户端扩展请求三家 `untrusted`；其他客户端可能忽略它，不把它当作全平台权限保证。
- 不发送证件、联系方式、支付资料、整份日历或短信原文；不复用其他服务密钥，不绕过登录、验证码或权限。
- Google Flights **没有包含 MCP 连接**，只在指定日期网页可读时补查；泛化起价、空白页面或截断内容不纳入比价。
- 飞猪 CLI、Expedia、Skyscanner、Booking 等未默认接入。
- 价格、库存、税费、退改、行李重量和联程保护以预订页确认；不保证全网最低、全部库存或远程服务永远可用。
- MIT 只授权本项目代码和文档，不授予第三方服务使用权、商标或品牌权。本项目不是三家公司的官方聚合产品；不分发其标志或实现代码。

项目仓库为私有的 [nicolezy723-d/flight-compare-kit](https://github.com/nicolezy723-d/flight-compare-kit)，其他人需要获得访问权限。源码包不包含账号、密钥、聊天记录、真实行程或历史报价。发布与访问说明见[GitHub 指南](docs/github.md)。
