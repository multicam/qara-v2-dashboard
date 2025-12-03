import type { LaneType } from '$lib/types';

class UIStore {
  selectedEventId = $state<string | null>(null);
  isPaused = $state(false);
  visibleLanes = $state<Set<LaneType>>(new Set(['router', 'orchestrator', 'research', 'llm']));
  searchQuery = $state('');
  expandedEvents = $state<Set<string>>(new Set());
  connectionStatus = $state<'connecting' | 'connected' | 'disconnected'>('disconnected');
  
  toggleEventExpanded(id: string) {
    const newSet = new Set(this.expandedEvents);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    this.expandedEvents = newSet;
  }
  
  toggleLane(lane: LaneType) {
    const newSet = new Set(this.visibleLanes);
    if (newSet.has(lane)) {
      newSet.delete(lane);
    } else {
      newSet.add(lane);
    }
    this.visibleLanes = newSet;
  }
  
  selectEvent(id: string | null) {
    this.selectedEventId = id;
  }
}

export const uiStore = new UIStore();
