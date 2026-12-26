import { randomUUID } from 'node:crypto'
import { EventEmitter } from 'node:events'
import { createUpstreamAdapter } from './upstreamAdapter.js'
import type { Job, JobEvent, JobEventType, RpgTurnJobRequest, UpstreamAdapter } from './types.js'

export function validateRequest(value: unknown): value is RpgTurnJobRequest {
  if (!value || typeof value !== 'object') return false
  const request = value as Record<string, unknown>
  const turnsCount = request.turnsCount
  return typeof request.scenarioId === 'string' && request.scenarioId.trim().length > 0 && typeof turnsCount === 'number' && Number.isInteger(turnsCount) && turnsCount >= 1 && turnsCount <= 10 && ['directorEvent', 'playerAction', 'targetNpcId'].every((key) => request[key] === undefined || typeof request[key] === 'string')
}

export class JobQueue {
  private readonly jobs = new Map<string, Job>()
  private readonly streams = new Map<string, EventEmitter>()
  private readonly controllers = new Map<string, AbortController>()
  private sequence = 0
  constructor(private readonly adapter: UpstreamAdapter = createUpstreamAdapter()) {}
  metrics() {
    const jobs = [...this.jobs.values()]
    return { queued: jobs.filter((job) => job.status === 'queued').length, running: jobs.filter((job) => job.status === 'running').length, completed: jobs.filter((job) => job.status === 'completed').length, cancelled: jobs.filter((job) => job.status === 'cancelled').length, total: jobs.length }
  }
  list() { return [...this.jobs.values()].map(({ events: _events, ...job }) => job) }
  get(id: string) { return this.jobs.get(id) }
  emitter(id: string) { return this.streams.get(id) }
  enqueue(request: RpgTurnJobRequest) {
    const now = new Date().toISOString()
    const id = `job-${++this.sequence}-${randomUUID().slice(0, 8)}`
    const job: Job = { id, request: { ...request }, status: 'queued', progress: 0, createdAt: now, updatedAt: now, events: [] }
    this.jobs.set(id, job)
    this.streams.set(id, new EventEmitter())
    queueMicrotask(() => void this.process(job))
    return job
  }
  cancel(id: string) {
    const job = this.jobs.get(id)
    if (!job || !['queued', 'running'].includes(job.status)) return false
    job.status = 'cancelled'; job.updatedAt = new Date().toISOString()
    this.controllers.get(id)?.abort()
    this.emit(job, 'cancelled', { message: 'Job cancelled.' })
    this.streams.get(id)?.emit('close')
    return true
  }
  private emit(job: Job, type: JobEventType, data: Record<string, unknown>) {
    const event: JobEvent = { id: job.events.length + 1, jobId: job.id, type, data, at: new Date().toISOString() }
    job.events.push(event); job.updatedAt = event.at
    if (type === 'progress' && typeof data.progress === 'number') job.progress = Math.max(0, Math.min(100, data.progress))
    this.streams.get(job.id)?.emit('event', event)
  }
  private async process(job: Job) {
    if (job.status !== 'queued') return
    job.status = 'running'; job.updatedAt = new Date().toISOString()
    const controller = new AbortController()
    this.controllers.set(job.id, controller)
    try {
      this.emit(job, 'log', { message: 'Job started.' })
      const result = await this.adapter.run(job.request, (type, data) => this.emit(job, type, data), controller.signal)
      if (job.status !== 'running') return
      job.status = 'completed'; job.progress = 100; job.result = result
      this.emit(job, 'completed', { result })
      this.streams.get(job.id)?.emit('close')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      job.status = 'failed'; job.error = error instanceof Error ? error.message : 'Job failed.'
      this.emit(job, 'error', { message: job.error }); this.streams.get(job.id)?.emit('close')
    } finally {
      this.controllers.delete(job.id)
    }
  }
}
