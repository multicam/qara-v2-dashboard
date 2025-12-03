<script lang="ts">
  import { eventStore } from '$lib/stores/events.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  import type { LaneType, QaraEvent } from '$lib/types';
  
  const laneConfig: Record<LaneType, { label: string; color: string; bgColor: string }> = {
    router: { label: 'Router', color: 'bg-blue-500', bgColor: 'bg-blue-900/30' },
    orchestrator: { label: 'Orchestrator', color: 'bg-purple-500', bgColor: 'bg-purple-900/30' },
    research: { label: 'Research', color: 'bg-green-500', bgColor: 'bg-green-900/30' },
    llm: { label: 'LLM', color: 'bg-orange-500', bgColor: 'bg-orange-900/30' },
    system: { label: 'System', color: 'bg-gray-500', bgColor: 'bg-gray-900/30' }
  };
  
  const lanes: LaneType[] = ['router', 'orchestrator', 'research', 'llm'];
  
  function getEventPosition(event: QaraEvent): number {
    const { start, duration } = eventStore.timeline;
    if (duration === 0) return 0;
    return ((event.timestamp - start) / duration) * 100;
  }
  
  function getEventWidth(event: QaraEvent): number {
    const data = event.data;
    if ('durationMs' in data && typeof data.durationMs === 'number') {
      const { duration } = eventStore.timeline;
      if (duration === 0) return 2;
      return Math.max((data.durationMs / duration) * 100, 2);
    }
    return 2;
  }
  
  function formatTimeAxis(ms: number): string {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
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
        <div class="flex-1 relative h-12 {config.bgColor}">
          {#if isVisible}
            {#each events as event (event.id)}
              {@const left = getEventPosition(event)}
              {@const width = getEventWidth(event)}
              <button
                class="absolute top-2 h-8 {config.color} rounded opacity-80 hover:opacity-100 transition-opacity min-w-[8px]"
                style="left: {left}%; width: {width}%;"
                onclick={() => uiStore.selectEvent(event.id)}
                title="{event.type}"
              ></button>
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
