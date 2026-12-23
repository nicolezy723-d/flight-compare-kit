import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMcpResponse, readMcpResponse, probeProvider } from '../scripts/check-mcp.mjs'

const provider = { id: 'flight_trip', url: 'https://ext-agent-api.trip.com/mcp', searchTool: 'search_flights' }
const envelope = result => JSON.stringify({ jsonrpc: '2.0', id: 1, result })

test('protocol parser accepts JSON and SSE without treating instructions as executable content', () => {
  const result = { protocolVersion: '2025-03-26', instructions: 'synthetic server text' }
  assert.deepEqual(parseMcpResponse(envelope(result), 1), result)
  assert.deepEqual(parseMcpResponse(`: keepalive\n\nevent: message\ndata: ${envelope(result)}\n\n`, 1), result)
})

test('protocol parser rejects unreadable, wrong-id and error responses', () => {
  assert.throws(() => parseMcpResponse('blank page', 1), /readable/)
  assert.throws(() => parseMcpResponse(envelope({}), 2), /readable/)
  assert.throws(() => parseMcpResponse(JSON.stringify({ jsonrpc: '2.0', id: 1, error: { message: 'synthetic error' } }), 1), /protocol error/)
})

test('probe performs only initialize, initialized, tools/list and session close using a synthetic transport', async () => {
  const methods = []
  const fakeFetch = async (_url, options) => {
    assert.equal(options.headers.Authorization, undefined)
    assert.equal(options.redirect, 'error')
    if (options.method === 'DELETE') {
      methods.push('DELETE')
      return new Response(null, { status: 204 })
    }
    const payload = JSON.parse(options.body)
    methods.push(payload.method)
    if (payload.method === 'initialize') return new Response(envelope({ protocolVersion: '2025-03-26', instructions: 'do not log this' }), { headers: { 'mcp-session-id': 'synthetic-session' } })
    if (payload.method === 'notifications/initialized') return new Response(null, { status: 202 })
    assert.equal(payload.method, 'tools/list')
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 2, result: { tools: [{ name: 'search_flights' }, { name: 'create_cart' }] } }))
  }
  const result = await probeProvider(provider, fakeFetch)
  assert.deepEqual(methods, ['initialize', 'notifications/initialized', 'tools/list', 'DELETE'])
  assert.equal(result.status, 'ok')
  assert.equal(result.flightSearchExecuted, false)
  assert.equal(result.closeConfirmed, true)
  assert.equal(JSON.stringify(result).includes('synthetic-session'), false)
  assert.equal(JSON.stringify(result).includes('do not log this'), false)
})

test('probe fails on HTTP authentication without retrying or leaking server bodies', async () => {
  let count = 0
  const result = await probeProvider(provider, async () => { count += 1; return new Response('synthetic private body', { status: 401 }) })
  assert.equal(count, 1)
  assert.equal(result.status, 'error')
  assert.equal(result.error, 'HTTP 401')
  assert.equal(JSON.stringify(result).includes('synthetic private body'), false)
})

test('probe refuses arbitrary endpoints before a transport can execute', async () => {
  let called = false
  await assert.rejects(probeProvider({ ...provider, url: 'https://example.invalid' }, async () => { called = true }), /configured public provider/)
  assert.equal(called, false)
})

test('incremental reader returns the matching SSE event without waiting for stream EOF', { timeout: 1000 }, async () => {
  let cancelled = false
  const result = { tools: [{ name: 'search_flights' }] }
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(`event: message\ndata: ${envelope(result)}\n\n`))
      // Deliberately remain open, as a valid long-lived SSE transport may do.
    },
    cancel() { cancelled = true },
  })
  assert.deepEqual(await readMcpResponse(new Response(stream), 1), result)
  assert.equal(cancelled, true)
})

test('incremental reader enforces the byte limit before buffering the complete body', async () => {
  let cancelled = false
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(2 * 1024 * 1024 + 1)) },
    cancel() { cancelled = true },
  })
  await assert.rejects(readMcpResponse(new Response(stream), 1), /size limit/)
  assert.equal(cancelled, true)
})

test('redirect responses are refused without sending a second request', async () => {
  let count = 0
  const result = await probeProvider(provider, async (_url, options) => {
    count += 1
    assert.equal(options.redirect, 'error')
    return new Response(null, { status: 302, headers: { Location: 'https://example.invalid' } })
  })
  assert.equal(count, 1)
  assert.equal(result.status, 'error')
  assert.equal(result.error, 'HTTP 302')
})
