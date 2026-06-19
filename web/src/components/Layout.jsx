import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import { useWebSocket } from '../hooks/useWebSocket.js';
import { useWsStore } from '../store/wsStore.js';

export default function Layout() {
  useWebSocket();
  const { isLive, viewerCount } = useWsStore();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-end border-b border-gray-800 px-6 gap-3">
          <span className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${isLive ? 'bg-red-500/20 text-red-400' : 'bg-gray-800 text-gray-500'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-red-400 animate-pulse' : 'bg-gray-600'}`} />
            {isLive ? `LIVE · ${viewerCount.toLocaleString()} viewers` : 'OFFLINE'}
          </span>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
