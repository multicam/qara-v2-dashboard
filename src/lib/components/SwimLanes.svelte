<script lang="ts">
  import { eventStore } from '$lib/stores/events.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  import type { LaneType, QaraEvent } from '$lib/types';
  
  const laneConfig: Record<LaneType, { label: string; color: string; bgColor: string; barColor: string }> = {
    router: { label: 'Router', color: 'bg-blue-500', bgColor: 'bg-blue-900/20', barColor: '#3b82f6' },
    orchestrator: { label: 'Orchestrator', color: 'bg-purple-500', bgColor: 'bg-purple-900/20', barColor: '#a855f7' },
    research: { label: 'Research', color: 'bg-green-500', bgColor: 'bg-green-900/20', barColor: '#22c55e' },
    llm: { label: 'LLM', color: 'bg-orange-500', bgColor: 'bg-orange-900/20', barColor: '#f97316' },
    system: { label: 'System', color: 'bg-gray-500', bgColor: 'bg-gray-900/20', barColor: '#6b7280' }
  };
  
  const lanes: LaneType[] = ['router', 'orchestrator', 'research', 'llm'];
  
  function getEventPosition(event: QaraEvent): number {
    const { start, duration } = eventStore.timeline;
    if (duration === 0) return 5;
    return 5 + ((event.timestamp - start) / duration) * 90;
  }
  
  function getEventWidth(event: QaraEvent): number {
    const data = event.data;
    if ('durationMs' in data && typeof data.durationMs === 'number') {
      const { duration } = eventStore.timeline;
      if (duration === 0) return 3;
      return Math.max((data.durationMs / duration) * 90, 3);
    }
    return 3;
  }
  
  function formatTimeAxis(ms: number): string {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  }
  
  function getEventLabel(event: QaraEvent): string | null {
    const data = event.data;
    if (event.lane === 'llm' && 'client' in data) {
      return data.client as string;
    }
    if (event.type === 'skill.route' && 'matchedSkill' in data) {
      return (data.matchedSkill as string).replace('research-', '');
    }
    return null;
  }
</script>

<div class="h-full flex flex-col">
  <!-- Time axis -->
  <div class="flex items-center px-24 py-2 border-b border-gray-700 text-xs text-gray-500">
    <span>0</span>
    <div class="flex-1"></div>
    {#if eventStore.timeline.duration > 0}
      <span>{formatTimeAxis(eventStore.timeline.duration / 2)}</span>
      <div class="flex-1"></div>
      <span>{formatTimeAxis(eventStore.timeline.duration)}</span>
    {/if}
  </div>
  
  <!-- Lanes -->
  <div class="flex-1 overflow-auto">
    {#each lanes as lane}
      {@const config = laneConfig[lane]}
      {@const events = eventStore.eventsByLane[lane]}
      {@const isVisible = uiStore.visibleLanes.has(lane)}
      
      <div class="flex border-b border-gray-800 {isVisible ? '' : 'opacity-30'}">
        <!-- Lane label -->
        <button
          class="w-24 shrink-0 px-3 py-3 text-xs font-medium text-left flex items-center gap-2 hover:bg-gray-800/50"
          onclick={() => uiStore.toggleLane(lane)}
        >
          <div class="w-2 h-2 rounded-full {config.color}"></div>
          {config.label}
        </button>
        
        <!-- Lane content -->
        <div class="flex-1 relative h-12 {config.bgColor} overflow-hidden">
          {#if isVisible}
            {#each events as event (event.id)}
              {@const left = getEventPosition(event)}
              {@const width = getEventWidth(event)}
              {@const isSelected = uiStore.selectedEventId === event.id}
              {@const label = getEventLabel(event)}
              <button
                class="event-bar absolute top-2 h-8 rounded-sm hover:brightness-125 flex items-center justify-center overflow-hidden {isSelected ? 'ring-2 ring-white' : ''}"
                style="left: {left}%; width: {width}%; background-color: {config.barColor};"
                onclick={() => uiStore.selectEvent(event.id)}
                title="{event.type}"
              >
                {#if label}
                  <span class="event-label text-[10px] font-medium text-white/90 px-1 truncate">{label}</span>
                {/if}
              </button>
            {/each}
          {/if}
        </div>
      </div>
    {/each}
  </div>
  
  {#if eventStore.events.length === 0}
    <div class="flex-1 flex items-center justify-center text-gray-500 text-sm">
      Waiting for events...
    </div>
  {/if}
</div>

<style>
  .event-bar {
    min-width: 24px;
    transition: left 150ms ease-out, width 150ms ease-out, opacity 150ms ease-out;
    opacity: 0.85;
    animation: fadeIn 200ms ease-out;
  }
  
  .event-bar:hover {
    opacity: 1;
    z-index: 10;
  }
  
  .event-label {
    text-shadow: 0 1px 2px rgba(0,0,0,0.5);
    white-space: nowrap;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scaleX(0.8);
    }
    to {
      opacity: 0.85;
      transform: scaleX(1);
    }
  }
</style>
