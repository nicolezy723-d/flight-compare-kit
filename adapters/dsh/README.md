# DSH / DS Bot 适配器

这是平台无关 `flight-compare-kit` 项目的可选 DSH 适配目录，不是其他客户端的安装入口。

一次安装同时包含 `flight-compare` 技能、配套来源参考文件，以及 Trip.com、lastminute.com、Kiwi.com 三家官方远程 MCP 的连接配置。无需另行复制技能，无本地服务器、安装脚本或第三方运行时依赖，不包含账号、API Key 或历史报价。

## 安装与使用

1. 在 DSH 的 **Plugins → Add plugin** 选择本包目录，确认授权后安装并启用。直接选择本目录安装；也可以自行把本目录打成标准 npm `.tgz`。本项目的源码 ZIP 不等于 DSH 插件根目录。
2. 在 DS Bot 中升级旧包时，若 **Settings → Plugins** 提示 **consent-required**／内容已变更，请在那里重新批准当前包并启用。DS Bot 会强制停用未重新批准的变更包；普通 DSH 安装或开关成功不等于完成了 DS Bot 的内容授权，不能绕过该保护。
3. 等待插件激活和三家服务完成工具发现。首次安装或更新若明确提示 **restart-required**，保存工作后重启应用；不要把“包已保存”当作连接已成功。
4. 新消息中直接提出机票需求，例如：“比较伦敦往返罗马，1成人、经济舱，在目的地实际停留满七天。”（虚构示例）技能按需加载，不会在安装时自动发起查价。
5. 查看当前工具是否包含 `mcp__trip__search_flights`、`mcp__lastminute__search_flights`、`mcp__kiwi__search-flight`。只有真实查询成功才能纳入比价。

## 内容和生命周期

- 包内 `skills/flight-compare/SKILL.md` 及其 `references/providers.md` 随安装分发。提供器按包自身位置解析路径，不依赖原作者的用户名、工作区或源技能目录。
- 保留原连接包的包名 `@local/flight-compare-mcp` 和三个 MCP 行标识，作为版本 1.1.0 升级，不创建第二套同名连接。
- 在 **Plugins** 禁用或移除此包，会撤销本包的技能提供器及三个连接；不删除用户已有的独立技能、其他插件或账号。
- DSH 的项目、用户及更近作用域技能可能覆盖本包同名技能。本包使用打包技能标准 rank 600；之前单独安装的 `flight-compare` 副本仍可见时属于正常回退，不代表本包未禁用。
- 同一作用域已有 `trip`、`lastminute` 或 `kiwi` 连接时应先处理重复配置，不能重复注册相同服务器名。
- 本包不扫描其他技能目录。修改本包的元数据或代码后需重装，按安装结果判断是否需要重启，不承诺代码更新热加载。

## 安全和限制

- 仅授权航班搜索及报价读取。不得创建购物车、订座、出票、付款、变更行程、收集证件或复用其他服务的凭证。
- 三个 MCP 客户端会发现提供方公布的工具；“只搜索”是 Skill 工作流限制，**不是技术强制只读 allowlist**。lastminute 可能提供购物车等写工具，它们不在本任务授权范围内。
- 只发送必要路线、日期、人数、币种和搜索偏好。远程服务可限流、报错、变更 schema 或要求认证；失败不等于“没有航班”。
- Google Flights **不包含 MCP 连接**，仅当客户端具备网页读取能力且页面可读时补查。空白、截断、登录或验证阻挡时不报告虚构价格，不用路线页泛化起价替代指定日期报价。
- 飞猪 CLI、Expedia、Skyscanner、Booking 等未自动接入，也不捆绑本地命令。
- 各平台原币往返总价、行李和退改口径不一定相同。无可引用汇率和时间，不跨币种排名；美国停留满七天按带时区的起降时刻核算至少 168 小时。
- 票价和库存以预订页为准；外部服务连通性、全网覆盖及最低价不作保证。本包没有保留任何此前查价结果。

## English summary

One installation contains the skill, its reference file, and all three official MCP connections. The skill is registered from the installed package's own directory. No additional skill copying, local process, install script or credential is included. Disabling the bundle withdraws only its own provider and connections; independent skill copies may remain or override it. Workflow-only search restrictions are not a technical tool allowlist. Google Flights is optional readable web content, not an included MCP server. Respect explicit restart-required outcomes and provider errors.

## 官方来源 / Official sources

- Trip.com: https://github.com/Trip-com-Group/trip-deals-plugin — https://ext-agent-api.trip.com/mcp
- lastminute.com: https://technology.lastminute.com/mcp/ — https://mcp.lastminute.com/mcp
- Kiwi.com: https://www.kiwi.com/en/pages/mcp/ — https://mcp.kiwi.com

原创飞机图标，不分发第三方商标。原生 MCP 客户端行保留 DSH 自身展示元数据。安装及静态资源验证不能代替真实插件页面的视觉核验。
