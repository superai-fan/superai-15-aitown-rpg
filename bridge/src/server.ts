import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { JobQueue, validateRequest } from './queue.js'
import { createUpstreamAdapter } from './upstreamAdapter.js'
import type { BridgeOptions, JobEvent, Preset } from './types.js'

const json = (res: ServerResponse, status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' }); res.end(JSON.stringify(body)) }
const noContent = (res: ServerResponse) => { res.writeHead(204, { 'access-control-allow-origin': '*' }); res.end() }
async function body(req: IncomingMessage) { let value = ''; for await (const chunk of req) value += chunk; if (!value.trim()) return undefined; try { return JSON.parse(value) as unknown } catch { return null } }
const pathParts = (url: string) => url.split('?')[0].split('/').filter(Boolean)

export function createBridgeServer(options: BridgeOptions = {}) {
  const adapter = options.adapter ?? createUpstreamAdapter(options.upstreamBaseUrl)
  const queue = new JobQueue(adapter)
  const presets = new Map<string, Preset>()
  let presetSequence = 0
  const server = createServer(async (req, res) => {
    const method = req.method ?? 'GET'; const parts = pathParts(req.url ?? '/')
    if (method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,DELETE,OPTIONS', 'access-control-allow-headers': 'content-type' }); return res.end() }
    try {
      if (parts.join('/') === 'api/health' && method === 'GET') return json(res, 200, { status: 'ok', upstreamMode: adapter.mode, queue: queue.metrics() })
      if (parts[0] === 'api' && parts[1] === 'presets') {
        if (parts.length === 2 && method === 'GET') return json(res, 200, { presets: [...presets.values()] })
        if (parts.length === 2 && method === 'POST') {
          const input = await body(req); if (!input || typeof input !== 'object') return json(res, 400, { error: 'Invalid preset.' })
          const value = input as Record<string, unknown>; if (typeof value.name !== 'string' || typeof value.scenarioId !== 'string' || !Array.isArray(value.npcs)) return json(res, 400, { error: 'Preset requires name, scenarioId, and npcs.' })
          const id = typeof value.id === 'string' && value.id ? value.id : `preset-${++presetSequence}`; const now = new Date().toISOString()
          const preset = { id, name: value.name, scenarioId: value.scenarioId, npcs: value.npcs, createdAt: now, updatedAt: now } as Preset
          presets.set(id, preset); return json(res, 201, preset)
        }
        if (parts.length === 3 && method === 'DELETE') { if (!presets.delete(parts[2])) return json(res, 404, { error: 'Preset not found.' }); return noContent(res) }
      }
      if (parts[0] === 'api' && parts[1] === 'jobs') {
        if (parts.length === 2 && method === 'GET') return json(res, 200, { jobs: queue.list(), metrics: queue.metrics() })
        if (parts.length === 2 && method === 'POST') { const input = await body(req); if (!validateRequest(input)) return json(res, 400, { error: 'Invalid job request. turnsCount must be an integer from 1 to 10.' }); const job = queue.enqueue(input); return json(res, 201, job) }
        if (parts.length === 4 && parts[3] === 'cancel' && method === 'POST') { if (!queue.get(parts[2])) return json(res, 404, { error: 'Job not found.' }); if (!queue.cancel(parts[2])) return json(res, 409, { error: 'Job is no longer active.' }); return json(res, 200, queue.get(parts[2])) }
        if (parts.length === 4 && parts[3] === 'events' && method === 'GET') return streamEvents(parts[2], req, res, queue)
        if (parts.length === 3 && method === 'GET') { const job = queue.get(parts[2]); return job ? json(res, 200, job) : json(res, 404, { error: 'Job not found.' }) }
      }
      if (parts.join('/') === 'api/batch' && method === 'POST') {
        const input = await body(req); const requests = input && typeof input === 'object' && Array.isArray((input as Record<string, unknown>).jobs) ? (input as Record<string, unknown>).jobs : input
        if (!Array.isArray(requests) || requests.length === 0 || requests.some((item) => !validateRequest(item))) return json(res, 400, { error: 'Batch must contain one or more valid jobs.' })
        return json(res, 201, { jobIds: requests.map((item) => queue.enqueue(item).id) })
      }
      return json(res, 404, { error: 'Not found.' })
    } catch (error) { return json(res, 500, { error: error instanceof Error ? error.message : 'Internal server error.' }) }
  })
  return { server, queue, listen: (port = options.port ?? 8787, host = options.host ?? '127.0.0.1') => new Promise<Server>((resolve) => server.listen(port, host, () => resolve(server))), close: () => new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())) }
}

function streamEvents(id: string, req: IncomingMessage, res: ServerResponse, queue: JobQueue) {
  const job = queue.get(id); if (!job) return json(res, 404, { error: 'Job not found.' })
  res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', connection: 'keep-alive', 'access-control-allow-origin': '*' })
  const send = (event: JobEvent) => { res.write(`id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`) }
  job.events.forEach(send)
  if (['completed', 'cancelled', 'failed'].includes(job.status)) { res.end(); return }
  const emitter = queue.emitter(id); if (!emitter) return res.end()
  const onEvent = (event: JobEvent) => send(event); const onClose = () => { cleanup(); res.end() }; const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 15000)
  const cleanup = () => { clearInterval(heartbeat); emitter.off('event', onEvent); emitter.off('close', onClose); req.off('close', cleanup) }
  emitter.on('event', onEvent); emitter.once('close', onClose); req.on('close', cleanup)
}

export async function startBridge(options: BridgeOptions = {}) { const bridge = createBridgeServer(options); await bridge.listen(options.port, options.host); return bridge }
