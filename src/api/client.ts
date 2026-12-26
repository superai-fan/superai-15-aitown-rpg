import type { HealthResponse, LiveEvent, LiveJob, LiveJobRequest } from './types'

export const DEFAULT_BRIDGE_URL = 'http://127.0.0.1:8787'
export class BridgeError extends Error { constructor(message: string, readonly status?: number) { super(message); this.name = 'BridgeError' } }
export class LiveBridgeClient {
  constructor(readonly baseUrl = DEFAULT_BRIDGE_URL) {}
  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response
    try { response = await fetch(`${this.baseUrl}${path}`, { ...init, headers: { accept: 'application/json', ...init?.headers } }) } catch { throw new BridgeError('Bridge is unavailable.') }
    const data = await response.json().catch(() => undefined) as { error?: string } & T
    if (!response.ok) throw new BridgeError(data?.error ?? `Bridge request failed (${response.status}).`, response.status)
    return data
  }
  health() { return this.request<HealthResponse>('/api/health') }
  jobs() { return this.request<{ jobs: LiveJob[]; metrics: Record<string, number> }>('/api/jobs') }
  enqueue(request: LiveJobRequest) { return this.request<LiveJob>('/api/jobs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request) }) }
  getJob(id: string) { return this.request<LiveJob>(`/api/jobs/${encodeURIComponent(id)}`) }
  cancel(id: string) { return this.request<LiveJob>(`/api/jobs/${encodeURIComponent(id)}/cancel`, { method: 'POST' }) }
  events(id: string, onEvent: (event: LiveEvent) => void, onError?: (error: unknown) => void) {
    const source = new EventSource(`${this.baseUrl}/api/jobs/${encodeURIComponent(id)}/events`)
    const types = ['progress', 'log', 'npc_move', 'dialogue_line', 'memory_saved', 'choice_ready', 'completed', 'cancelled', 'error']
    const listeners = types.map((type) => { const listener = (message: MessageEvent<string>) => { try { onEvent({ id: Number(message.lastEventId), jobId: id, type: type as LiveEvent['type'], data: JSON.parse(message.data), at: new Date().toISOString() }) } catch (error) { onError?.(error) } }; source.addEventListener(type, listener); return [type, listener] as const })
    source.onerror = (error) => onError?.(error)
    return () => { listeners.forEach(([type, listener]) => source.removeEventListener(type, listener)); source.close() }
  }
}
