export type Mood = 'curious' | 'excited' | 'suspicious' | 'calm' | 'dramatic'
export type JobEventType = 'progress' | 'log' | 'npc_move' | 'dialogue_line' | 'memory_saved' | 'choice_ready' | 'completed' | 'cancelled' | 'error'
export interface LiveNpc { id: string; name: string; role: string; identityPrompt: string; plan: string; x: number; y: number; mood: Mood }
export interface LiveJobRequest { scenarioId: string; directorEvent?: string; playerAction?: string; targetNpcId?: string; turnsCount: number }
export interface LiveJob { id: string; request: LiveJobRequest; status: 'queued' | 'running' | 'completed' | 'cancelled' | 'failed'; progress: number; createdAt: string; updatedAt: string; result?: Record<string, unknown>; error?: string }
export interface LiveEvent { id: number; jobId: string; type: JobEventType; data: Record<string, unknown>; at: string }
export interface HealthResponse { status: string; upstreamMode: 'mock' | 'proxy'; queue: Record<string, number> }
