import type { QaraEvent, LaneType, TimelineBounds, Stats } from '$lib/types';

class EventStore {
  events = $state<QaraEvent[]>([]);
  
  get eventsByLane(): Record<LaneType, QaraEvent[]> {
    const lanes: Record<LaneType, QaraEvent[]> = {
      router: [],
      orchestrator: [],
      research: [],
      llm: [],
      system: []
    };
    
    for (const event of this.events) {
      lanes[event.lane].push(event);
    }
    
    return lanes;
  }
  
  get timeline(): TimelineBounds {
    if (this.events.length === 0) {
      return { start: 0, end: 0, duration: 0 };
    }
    
    const start = Math.min(...this.events.map(e => e.timestamp));
    const end = Math.max(...this.events.map(e => e.timestamp));
    
    return { start, end, duration: end - start };
  }
  
  get stats(): Stats {
    return {
      total: this.events.length,
      llmCalls: this.events.filter(e => e.type === 'llm.request').length,
      duration: this.events.length > 0 
        ? Math.max(...this.events.map(e => e.timestamp)) - Math.min(...this.events.map(e => e.timestamp))
        : 0
    };
  }
  
  addEvent(event: QaraEvent) {
    this.events = [...this.events, event].slice(-1000);
  }
  
  clear() {
    this.events = [];
  }
}

export const eventStore = new EventStore();
