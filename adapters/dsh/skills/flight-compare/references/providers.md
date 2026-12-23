# 官方来源与调用提醒

以下是连接入口和参数提醒，不是实时连接状态。每次以客户端工具发现、当前 schema 及实际搜索结果为准。

| 来源 | 官方远程 MCP | 官方说明 |
| --- | --- | --- |
| Trip.com | https://ext-agent-api.trip.com/mcp | https://github.com/Trip-com-Group/trip-deals-plugin |
| lastminute.com | https://mcp.lastminute.com/mcp | https://technology.lastminute.com/mcp/ |
| Kiwi.com | https://mcp.kiwi.com | https://www.kiwi.com/en/pages/mcp/ |

## Trip.com

用 `search_flights`。`head={locale,language,currency}`；`route={departureCity,arrivalCity}` 默认 CITY，机场用相应 `departureType/arrivalType=AIRPORT`；`dates={departureStart,departureEnd,returnStart,returnEnd}` 为 YYYY-MM-DD，出发日期窗口最多七天；`tripType=RT/OW`，`cabin=Y/W/C/F`，`passengers={adults,children,infants}`，`limit=1..20`。

机票为缓存价，需在预订页确认。公共接口可能限流，不对同平台并行扇出。

## lastminute.com

纯机票用 `search_flights`，不调用机酒搜索。`departure/arrival` 用 IATA 城市或机场代码，`start_date/end_date` 用 YYYY-MM-DD。人数和儿童年龄按 schema；`max_stops` 与 `return_max_stops` 分别限制去回转机。

`total_price` 为全体旅客总价，实际币种由业务 profile 决定，不能把 EUR 当 CNY。行李以每个 leg 的 included 字段为准，重量可能待查。按工具要求展示返回航班与 `website_link`；不调用购物车或 checkout 工具。

## Kiwi.com

用 `search-flight`，日期 DD/MM/YYYY；有 `returnDate` 才是往返。`max_sector_stopovers` 对每个方向生效，`currency` 可请求 CNY。

可选日期范围和星期字段不能传空字符串。普通联程要求下，可按 schema 禁止自行转机、换机场及不允许的过夜连接；这些条件触发服务错误时，不等同没有航班。诊断放宽后必须复核原条件，不能据航空公司相同断言联程。

`price` / `priceFormatted` 为整个行程、全体旅客的报价；行李为全体旅客包含件数。遵循工具的最低价、最短时长和其他候选展示规则。

## 仅作为可选扩展，不默认连接

- Google Flights：没有在本包提供官方 MCP，仅可读网页补充；页面可读不代表出票价已核验。
- 飞猪 FlyAI：[官方仓库](https://github.com/alibaba-flyai/flyai-skill)、[快速开始](https://flyai.open.fliggy.com/docs/quickstart)。官方 CLI 请求可能附带系统/架构、CPU 核数、粗内存档、Node/系统主版本、语言、时区偏移和随机设备标识，并保存本地设备种子。先阅读当前官方披露，取得必要同意与运行权限；本包不捆绑或运行其 CLI，不提取内嵌凭证。金额未确认是否含税全体往返总价时不得参与排名。
- Expedia：[官方开源实现](https://github.com/ExpediaGroup/expedia-travel-recommendations-mcp)，需要 API Key 与服务运行，不属于本包即插即用来源。
- Skyscanner：[官方 MCP 文档](https://developers.skyscanner.net/docs/mcp-server)，按合作方/场景申请权限，没有在本包配置公共入口。
- Booking：[官方 MCP 文档入口](https://developers.booking.com/mcp-server/docs/about)，机票能力及认证未在本包验证，不列为已连接来源。

官方服务和文档可能变更。不用社区爬虫、逆向或第三方同名项目冒充官方服务。
