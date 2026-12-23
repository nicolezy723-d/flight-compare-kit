import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const { providers } = JSON.parse(readFileSync(join(root, 'config/servers.json'), 'utf8'))
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

export function parseMcpResponse(text, expectedId) {
  if (Buffer.byteLength(text, 'utf8') > 2 * 1024 * 1024) throw new Error('MCP response exceeds diagnostic size limit')
  const candidates = []
  try { candidates.push(JSON.parse(text.trim())) } catch { /* may be SSE */ }
  for (const event of text.split(/\r?\n\r?\n/u)) {
    const data = event.split(/\r?\n/u).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n')
    if (!data) continue
    try { candidates.push(JSON.parse(data)) } catch { /* comments or incomplete event */ }
  }
  const response = candidates.find(item => item && item.jsonrpc === '2.0' && item.id === expectedId)
  if (!response) throw new Error('Matching MCP JSON-RPC response was not readable')
  if (response.error) throw new Error('MCP server returned a protocol error')
  if (!response.result || typeof response.result !== 'object') throw new Error('MCP result was missing')
  return response.result
}

export async function readMcpResponse(response, expectedId) {
  if (!response.body) throw new Error('Matching MCP JSON-RPC response was not readable')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  let bytes = 0
  let ended = false
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) {
        ended = true
        text += decoder.decode()
        return parseMcpResponse(text, expectedId)
      }
      bytes += chunk.value.byteLength
      if (bytes > 2 * 1024 * 1024) throw new Error('MCP response exceeds diagnostic size limit')
      text += decoder.decode(chunk.value, { stream: true })
      try {
        // Return as soon as the matching event is complete, even if SSE stays open.
        return parseMcpResponse(text, expectedId)
      } catch (error) {
        if (error.message !== 'Matching MCP JSON-RPC response was not readable') throw error
      }
    }
  } finally {
    if (!ended) await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

export async function probeProvider(provider, fetcher = globalThis.fetch) {
  const trusted = providers.find(item => item.id === provider.id)
  if (!trusted || provider.url !== trusted.url || provider.searchTool !== trusted.searchTool) throw new Error('Probe only accepts a configured public provider')
  const url = new URL(provider.url)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error('Invalid public endpoint')
  let session
  let protocol = '2025-03-26'
  let stage = 'initialize'
  const outcome = { provider: provider.id, url: provider.url, mode: 'protocol-only', flightSearchExecuted: false }
  const headers = () => ({
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'MCP-Protocol-Version': protocol,
    ...(session ? { 'Mcp-Session-Id': session } : {}),
  })
  async function post(payload, responseId) {
    const response = await fetcher(url, { method: 'POST', redirect: 'error', headers: headers(), body: JSON.stringify(payload), signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    if (stage === 'initialize') session = response.headers.get('mcp-session-id') || undefined
    if (responseId === undefined) {
      await response.body?.cancel().catch(() => {})
      return undefined
    }
    return readMcpResponse(response, responseId)
  }
  try {
    const initialized = await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: protocol, capabilities: {}, clientInfo: { name: 'flight-compare-kit-probe', version } } }, 1)
    if (typeof initialized.protocolVersion !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(initialized.protocolVersion)) throw new Error('Invalid negotiated protocol version')
    protocol = initialized.protocolVersion
    stage = 'initialized'
    await post({ jsonrpc: '2.0', method: 'notifications/initialized' })
    stage = 'tools/list'
    const listing = await post({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }, 2)
    if (!Array.isArray(listing.tools)) throw new Error('Tools list was missing')
    const names = listing.tools.map(tool => tool?.name).filter(name => typeof name === 'string' && /^[A-Za-z0-9_.-]{1,128}$/u.test(name))
    outcome.toolNames = names.slice(0, 64)
    outcome.toolCount = names.length
    outcome.listingComplete = !listing.nextCursor && names.length <= 64
    outcome.searchToolFound = names.includes(provider.searchTool)
    outcome.status = outcome.searchToolFound ? 'ok' : listing.nextCursor ? 'incomplete-listing' : 'missing-search-tool'
    // Server instructions and raw responses are not printed or executed.
  } catch (error) {
    outcome.status = 'error'
    outcome.stage = stage
    outcome.error = /^HTTP \d{3}$/u.test(error?.message ?? '') ? error.message : 'Protocol or network check failed; no flight search was executed'
  } finally {
    if (session) {
      try {
        const response = await fetcher(url, { method: 'DELETE', redirect: 'error', headers: headers(), signal: AbortSignal.timeout(5000) })
        outcome.closeStatus = response.status
        outcome.closeConfirmed = response.ok
      } catch { outcome.closeConfirmed = false }
    } else {
      outcome.closeConfirmed = true
      outcome.session = 'stateless'
    }
  }
  return outcome
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2)
  const selected = args.length === 0 ? providers : args.length === 2 && args[0] === '--provider' ? providers.filter(item => item.id === args[1]) : []
  if (!selected.length) {
    console.error('Usage: node scripts/check-mcp.mjs [--provider flight_trip|flight_lastminute|flight_kiwi]')
    process.exitCode = 2
  } else {
    const results = await Promise.all(selected.map(provider => probeProvider(provider)))
    console.log(JSON.stringify({ mode: 'protocol-only', flightSearchExecuted: false, results }, null, 2))
    if (results.some(result => result.status !== 'ok' || !result.closeConfirmed)) process.exitCode = 1
  }
}
