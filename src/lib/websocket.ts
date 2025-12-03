import { eventStore } from './stores/events.svelte';
import { uiStore } from './stores/ui.svelte';
import type { QaraEvent } from './types';

let ws: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

export function connect(url = 'ws://localhost:3940') {
  if (ws?.readyState === WebSocket.OPEN) return;

  uiStore.connectionStatus = 'connecting';
  ws = new WebSocket(url);

  ws.onopen = () => {
    console.log('[ws] Connected to Qara View server');
    uiStore.connectionStatus = 'connected';
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  ws.onmessage = (event) => {
    if (uiStore.isPaused) return;
    
    try {
      const data = JSON.parse(event.data) as QaraEvent | { type: string };
      if ('lane' in data) {
        eventStore.addEvent(data as QaraEvent);
      }
    } catch (e) {
      console.error('[ws] Failed to parse event:', e);
    }
  };

  ws.onclose = () => {
    console.log('[ws] Disconnected, reconnecting in 2s...');
    uiStore.connectionStatus = 'disconnected';
    reconnectTimer = setTimeout(() => connect(url), 2000);
  };

  ws.onerror = (error) => {
    console.error('[ws] Error:', error);
  };
}

export function disconnect() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  ws?.close();
  ws = null;
  uiStore.connectionStatus = 'disconnected';
}

export function send(message: unknown) {
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}
