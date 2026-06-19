import { useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore.js';
import { useWsStore } from '../store/wsStore.js';

const WS_URL = import.meta.env.VITE_WS_URL ?? 'ws://localhost:3001';

export function useWebSocket() {
  const { token } = useAuthStore();
  const { setConnected, setLastEvent, setViewerCount, setLive, addChatMessage } = useWsStore();
  const wsRef = useRef(null);
  const retryDelay = useRef(1000);

  useEffect(() => {
    if (!token) return;
    let active = true;

    function connect() {
      if (!active) return;
      const ws = new WebSocket(`${WS_URL}/ws?token=${token}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        retryDelay.current = 1000;
      };

      ws.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          setLastEvent(payload);
          handleEvent(payload);
        } catch { /* ignore malformed frames */ }
      };

      ws.onclose = () => {
        setConnected(false);
        if (active) {
          setTimeout(connect, retryDelay.current);
          retryDelay.current = Math.min(retryDelay.current * 2, 30_000);
        }
      };

      ws.onerror = () => ws.close();
    }

    function handleEvent({ event, data }) {
      if (event === 'CHAT_MESSAGE') addChatMessage(data);
      if (event === 'VIEWER_UPDATE') setViewerCount(data.viewerCount);
      if (event === 'STREAM_STATUS') setLive(data.online);
    }

    connect();
    return () => {
      active = false;
      wsRef.current?.close();
    };
  }, [token]);

  return {
    connected: useWsStore((s) => s.connected),
    lastEvent: useWsStore((s) => s.lastEvent),
  };
}
