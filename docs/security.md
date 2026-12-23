# Security boundaries

## Search-only defaults are not technical isolation

The skill prohibits carts, reservations, ticketing, checkout, payments, feedback submission, calendar changes and monitoring. The MCP tool sets exposed by the three providers may change or include write tools. Configuration files define connections; they do not provide a shared server-side allowlist. Use a client with per-tool permissions and explicitly restrict access to flight search and quote reading. Do not grant every tool simply because the package is called a comparison kit.

The Hermes `untrusted` extension request matters only in clients that support it and cannot replace permission controls across platforms. Follow the actual consent flows for OpenClaw capability approval, Claude Connectors, DS Bot content reauthorization and other clients. Do not bypass these protections.

## Data sent to services

Send only necessary routes, local dates and times, passenger counts, cabin class, currency and filters. Do not send names, identity documents, phone numbers, email addresses, payment details, calendars, messages or complete chat records. Do not reuse credentials from other services. Result links may contain provider attribution parameters; final bookings take place on the provider's website.

Repository configuration contains no credentials, HTTP authorization headers, tokens, tracking queries or local machine paths. Third-party authentication requirements may change. If authentication fails, stop and use the platform's secure authorization flow. Do not extract or guess hidden credentials.

## Fare and itinerary risks

Cached or reference prices differ from live inventory. Taxes, fees, luggage counts and weights, and refund rules may be unknown. Do not rank fares across currencies without a citable exchange rate and timestamp; conversions are estimates only. The same airline on consecutive segments does not prove a single protected ticket, through-checked luggage or missed-connection protection. Transit and entry requirements must be checked against the traveler's actual documents and cannot be assumed.

Seven full days require at least **168 hours** between destination arrival and departure, calculated with time zones; comparing local dates alone is insufficient. Delays can reduce the planned stay, so borderline itineraries need an explicit warning about limited buffer.

Google Flights may supplement results only when the specific-date page is readable and its amounts and conditions can be verified. Do not bypass login, verification, anti-fraud controls, blank pages or truncated content. A generic starting price on a route page is not a quote for the user's itinerary.

## Installation and development

- Root plugins and extensions are declarative configuration. There are no npm installation hooks, local travel commands or new aggregation service.
- Load only tags or commits you have reviewed, and recheck permissions after repository updates.
- `configs:write` updates only fixed templates in the maintainer's repository. It does not search the user's HOME or modify application configuration. Merge configuration during installation rather than overwriting it.
- The optional protocol checker performs only initialize, initialized, tools/list and close operations. It sends no search criteria and invokes no business tools. It reads JSON/SSE incrementally, cancels the stream after a matching response and enforces a size limit while reading. All requests reject redirects to avoid sending session headers to another address. It must not run automatically in CI.
- The DSH adapter uses only Node built-ins to read the fixed packaged skill. Its lifecycle is managed by the DSH skill service. It loads only where DSH is available and is not a runtime dependency for other platforms.
- Run offline safety scans and tests before submitting changes. Do not add traveler data, tokens or complete service responses to issues, fixtures, screenshots or public CI logs.

## Copyright and service ownership

Original project code and documentation are published under MIT. The providers' names, trademarks, official servers and terms remain with their respective owners. This project does not represent them and does not bundle their implementations or logos. The MIT license does not grant permission to access the hosted services.
