export type UpstreamMode = 'mock' | 'proxy'
export type JobStatus = 'queued' | 'running' | 'completed' | 'cancelled' | 'failed'
export type JobEventType = 'progress' | 'log' | 'npc_move' | 'dialogue_line' | 'memory_saved' | 'choice_ready' | 'completed' | 'cancelled' | 'error'
export type Mood = 'curious' | 'excited' | 'suspicious' | 'calm' | 'dramatic'

export interface TownNpc {
  id: string
  name: string
  role: string
  identityPrompt: string
  plan: string
  x: number
  y: number
  mood: Mood
}

export interface RpgTurnJobRequest {
  scenarioId: string
  directorEvent?: string
  playerAction?: string
  targetNpcId?: string
  turnsCount: number
}

export interface Preset {
  id: string
  name: string
  scenarioId: string
  npcs: TownNpc[]
  createdAt: string
  updatedAt: string
}

export interface JobEvent {
  id: number
  jobId: string
  type: JobEventType
  data: Record<string, unknown>
  at: string
}

export interface Job {
  id: string
  request: RpgTurnJobRequest
  status: JobStatus
  progress: number
  createdAt: string
  updatedAt: string
  events: JobEvent[]
  result?: Record<string, unknown>
  error?: string
}

export interface BridgeOptions {
  port?: number
  host?: string
  upstreamBaseUrl?: string
  adapter?: UpstreamAdapter
}

export interface UpstreamAdapter {
  readonly mode: UpstreamMode
  run(request: RpgTurnJobRequest, emit: (type: JobEventType, data: Record<string, unknown>) => void, signal: AbortSignal): Promise<Record<string, unknown>>
}
