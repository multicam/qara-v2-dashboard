<script lang="ts">
  import { eventStore } from '$lib/stores/events.svelte';
  import { uiStore } from '$lib/stores/ui.svelte';
  
  function exportEvents() {
    const data = JSON.stringify(eventStore.events, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qara-events-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
  
  function formatDuration(ms: number): string {
    return (ms / 1000).toFixed(1) + 's';
  }
  
  const statusColors = {
    connected: 'bg-green-500',
    connecting: 'bg-yellow-500',
    disconnected: 'bg-red-500'
  };
</script>

<div class="bg-gray-800 border-b border-gray-700 p-3">
  <div class="flex items-center gap-3">
    <!-- Connection Status -->
    <div class="flex items-center gap-2">
      <div class="w-2 h-2 rounded-full {statusColors[uiStore.connectionStatus]}"></div>
      <span class="text-xs text-gray-400 capitalize">{uiStore.connectionStatus}</span>
    </div>
    
    <!-- Live/Pause -->
    <button
      class="px-3 py-1.5 rounded text-sm font-medium transition-colors {uiStore.isPaused ? 'bg-yellow-600' : 'bg-green-600'}"
      onclick={() => uiStore.isPaused = !uiStore.isPaused}
    >
      {uiStore.isPaused ? '⏸ Paused' : '● Live'}
    </button>
    
    <!-- Clear -->
    <button
      class="px-3 py-1.5 rounded bg-gray-700 hover:bg-gray-600 text-sm"
      onclick={() => eventStore.clear()}
    >
      Clear
    </button>
    
    <!-- Export -->
    <button
      class="px-3 py-1.5 rounded bg-gray-700 hover:bg-gray-600 text-sm"
      onclick={exportEvents}
    >
      Export
    </button>
    
    <!-- Spacer -->
    <div class="flex-1"></div>
    
    <!-- Stats -->
    <div class="text-sm text-gray-400">
      Events: <span class="text-white">{eventStore.stats.total}</span> |
      LLM Calls: <span class="text-white">{eventStore.stats.llmCalls}</span> |
      Duration: <span class="text-white">{formatDuration(eventStore.stats.duration)}</span>
    </div>
  </div>
</div>
