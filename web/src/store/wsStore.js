import { create } from 'zustand';

export const useWsStore = create((set) => ({
  connected: false,
  lastEvent: null,
  viewerCount: 0,
  isLive: false,
  liveChatMessages: [],

  setConnected: (connected) => set({ connected }),
  setLastEvent: (event) => set({ lastEvent: event }),
  setViewerCount: (viewerCount) => set({ viewerCount }),
  setLive: (isLive) => set({ isLive }),
  addChatMessage: (message) =>
    set((state) => ({
      liveChatMessages: [message, ...state.liveChatMessages].slice(0, 200),
    })),
  clearChat: () => set({ liveChatMessages: [] }),
}));
