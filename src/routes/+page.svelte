<script lang="ts">
  import { onMount } from 'svelte';
  import { connect } from '$lib/websocket';
  import Toolbar from '$lib/components/Toolbar.svelte';
  import SwimLanes from '$lib/components/SwimLanes.svelte';
  import EventList from '$lib/components/EventList.svelte';

  onMount(() => {
    connect();
  });
</script>

<div class="h-screen flex flex-col bg-gray-900 text-gray-100">
  <Toolbar />
  
  <div class="flex-1 flex flex-col overflow-hidden">
    <!-- Swim Lanes: 40% height -->
    <div class="h-2/5 border-b border-gray-700 overflow-auto">
      <SwimLanes />
    </div>
    
    <!-- Event List: 60% height -->
    <div class="h-3/5 overflow-auto">
      <EventList />
    </div>
  </div>
</div>
