<script lang="ts">
  import { eventStore } from '$lib/stores/events.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  import type { QaraEvent } from '$lib/types';
  
  const laneColors: Record<string, string> = {
    router: 'bg-blue-900/50 text-blue-300',
    orchestrator: 'bg-purple-900/50 text-purple-300',
    research: 'bg-green-900/50 text-green-300',
    llm: 'bg-orange-900/50 text-orange-300',
    system: 'bg-gray-800/50 text-gray-300'
  };
  
  function formatTime(ts: number): string {
    return new Date(ts).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }) + '.' + String(ts % 1000).padStart(3, '0');
  }
  
  function getEventSummary(event: QaraEvent): string {
    const data = event.data;
    switch (event.type) {
      case 'session.start':
        return `${data.input}`;
      case 'session.end':
        return data.success ? `✓ ${((data.durationMs as number) / 1000).toFixed(1)}s` : '✗ Failed';
      case 'skill.route':
        return `→ ${data.matchedSkill} (${((data.confidence as number) * 100).toFixed(0)}% ${data.matchType})`;
      case 'skill.start':
        return `${data.skillName}`;
      case 'skill.progress':
        return `${data.phase}: ${((data.progress as number) * 100).toFixed(0)}%`;
      case 'skill.complete':
        return data.success ? `✓ ${((data.durationMs as number) / 1000).toFixed(1)}s` : '✗ Failed';
      case 'skill.error':
        return `✗ ${data.error}`;
      case 'research.validate':
        return data.isClear ? `✓ ${(data.topics as string[]).length} topics` : '? Needs clarification';
      case 'research.decompose':
        return `${data.queryCount} sub-queries`;
      case 'research.query.start':
        return `${data.focus}`;
      case 'research.query.complete':
        return `${data.focus} (${data.findingsCount} findings)`;
      case 'research.factcheck':
        return `${data.verified}/${data.claimsChecked} verified`;
      case 'research.synthesize':
        return `${data.sourcesUsed} sources`;
      case 'llm.request':
        return `${data.client} → ${data.function}`;
      case 'llm.response':
        return data.success ? `${data.client} ✓ ${((data.durationMs as number) / 1000).toFixed(1)}s` : `${data.client} ✗`;
      default:
        return JSON.stringify(data).slice(0, 50);
    }
  }
</script>

<div class="divide-y divide-gray-800">
  {#each eventStore.events as event (event.id)}
    {@const isExpanded = uiStore.expandedEvents.has(event.id)}
    {@const isSelected = uiStore.selectedEventId === event.id}
    
    <div
      class="hover:bg-gray-800/50 cursor-pointer transition-colors {isSelected ? 'bg-gray-800' : ''}"
      onclick={() => { uiStore.selectEvent(event.id); uiStore.toggleEventExpanded(event.id); }}
      role="button"
      tabindex="0"
      onkeydown={(e) => e.key === 'Enter' && uiStore.toggleEventExpanded(event.id)}
    >
      <!-- Row -->
      <div class="flex items-center gap-3 px-4 py-2 text-sm">
        <button
          class="w-4 text-gray-500 hover:text-gray-300"
          onclick={(e) => { e.stopPropagation(); uiStore.toggleEventExpanded(event.id); }}
        >
          {isExpanded ? '▼' : '▶'}
        </button>
        
        <span class="text-gray-500 font-mono text-xs w-24 shrink-0">
          {formatTime(event.timestamp)}
        </span>
        
        <span class="font-medium w-40 truncate shrink-0">
          {event.type}
        </span>
        
        <span class="px-2 py-0.5 rounded text-xs {laneColors[event.lane]} shrink-0">
          {event.lane}
        </span>
        
        <span class="text-gray-400 truncate flex-1">
          {getEventSummary(event)}
        </span>
      </div>
      
      <!-- Expanded Detail -->
      {#if isExpanded}
        <div class="px-12 pb-3">
          <pre class="bg-gray-950 rounded p-3 text-xs overflow-auto max-h-48 text-gray-300">{JSON.stringify(event.data, null, 2)}</pre>
        </div>
      {/if}
    </div>
  {/each}
  
  {#if eventStore.events.length === 0}
    <div class="p-8 text-center text-gray-500">
      <p class="text-lg mb-2">No events yet</p>
      <p class="text-sm">Run a Qara command to see events appear here</p>
    </div>
  {/if}
</div>
