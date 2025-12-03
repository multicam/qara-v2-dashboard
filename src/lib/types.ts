export type EventType = 
  | 'session.start'
  | 'session.end'
  | 'skill.route'
  | 'skill.start'
  | 'skill.progress'
  | 'skill.complete'
  | 'skill.error'
  | 'research.validate'
  | 'research.decompose'
  | 'research.query.start'
  | 'research.query.complete'
  | 'research.factcheck'
  | 'research.synthesize'
  | 'llm.request'
  | 'llm.response'
  | 'llm.stream';

export type LaneType = 'router' | 'orchestrator' | 'research' | 'llm' | 'system';
export type EventStatus = 'pending' | 'running' | 'complete' | 'error';

export interface QaraEvent {
  id: string;
  timestamp: number;
  type: EventType;
  lane: LaneType;
  parentId?: string;
  data: Record<string, unknown>;
}

export interface TimelineBounds {
  start: number;
  end: number;
  duration: number;
}

export interface Stats {
  total: number;
  llmCalls: number;
  duration: number;
}
