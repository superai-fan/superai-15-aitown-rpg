import type { JobEventType, RpgTurnJobRequest, UpstreamAdapter, UpstreamMode } from './types.js'

const sleep = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const timer = setTimeout(resolve, ms)
  const abort = () => { clearTimeout(timer); reject(new DOMException('The operation was aborted', 'AbortError')) }
  if (signal.aborted) abort()
  signal.addEventListener('abort', abort, { once: true })
})

const emitMock = (type: JobEventType, data: Record<string, unknown>, emit: (type: JobEventType, data: Record<string, unknown>) => void) => emit(type, data)

export class MockUpstreamAdapter implements UpstreamAdapter {
  readonly mode: UpstreamMode = 'mock'
  async run(request: RpgTurnJobRequest, emit: (type: JobEventType, data: Record<string, unknown>) => void, signal: AbortSignal) {
    const npc = request.targetNpcId ?? 'lia'
    for (let turn = 1; turn <= request.turnsCount; turn += 1) {
      await sleep(8, signal)
      emitMock('npc_move', { turn, npcId: npc, x: 20 + turn * 3, y: 40 + turn * 2 }, emit)
      emitMock('progress', { turn, progress: Math.round(((turn - 0.75) / request.turnsCount) * 100) }, emit)
      await sleep(8, signal)
      emitMock('dialogue_line', {
        turn,
        npcId: npc,
        text: [`第 ${turn} 回合：${request.playerAction ?? request.directorEvent ?? '小镇继续探索。'}`, `Turn ${turn}: ${request.playerAction ?? request.directorEvent ?? 'The town continues to explore.'}`],
      }, emit)
      await sleep(8, signal)
      emitMock('memory_saved', { turn, npcId: npc, importance: 6 + (turn % 4), text: ['新的线索已被记住。', 'A new clue was remembered.'] }, emit)
      emitMock('choice_ready', { turn, options: ['继续调查', '返回小镇', '询问居民'] }, emit)
      emitMock('progress', { turn, progress: Math.round((turn / request.turnsCount) * 100) }, emit)
    }
    return { summary: ['模拟回合完成。', 'Mock turn completed.'], turns: request.turnsCount }
  }
}

export class ProxyUpstreamAdapter implements UpstreamAdapter {
  readonly mode: UpstreamMode = 'proxy'
  constructor(private readonly baseUrl: string) {}
  async run(request: RpgTurnJobRequest, emit: (type: JobEventType, data: Record<string, unknown>) => void, signal: AbortSignal) {
    const response = await fetch(new URL('/api/jobs', this.baseUrl), {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(request),
      signal,
    })
    if (!response.ok) throw new Error(`Upstream returned HTTP ${response.status}`)
    const body = await response.json() as { jobId?: string; id?: string; result?: Record<string, unknown> }
    emit('log', { message: 'Upstream job accepted.' })
    return body.result ?? { upstreamJobId: body.jobId ?? body.id ?? 'unknown' }
  }
}

export function createUpstreamAdapter(baseUrl = process.env.UPSTREAM_BASE_URL): UpstreamAdapter {
  return baseUrl ? new ProxyUpstreamAdapter(baseUrl) : new MockUpstreamAdapter()
}
