import { NavLink, useNavigate } from 'react-router-dom';
import { useWsStore } from '../store/wsStore.js';
import { useAuthStore } from '../store/authStore.js';
import { logout } from '../api/auth.js';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '◈' },
  { to: '/chat', label: 'Chat', icon: '💬' },
  { to: '/revenue', label: 'Revenue', icon: '💰' },
  { to: '/fraud', label: 'Fraud', icon: '🛡' },
  { to: '/bot', label: 'Bot', icon: '🤖' },
  { to: '/analytics', label: 'Analytics', icon: '📊' },
  { to: '/evidence', label: 'Evidence', icon: '📁' },
];

export default function Sidebar() {
  const connected = useWsStore((s) => s.connected);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout().catch(() => {});
    clearAuth();
    navigate('/login');
  };

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-gray-800 bg-gray-900">
      <div className="flex h-12 items-center px-4 border-b border-gray-800">
        <span className="text-brand font-bold text-lg tracking-tight">StreamGuard</span>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-brand/20 text-brand font-medium'
                  : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800'
              }`
            }
          >
            <span>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-800 p-3 space-y-2">
        <div className="flex items-center gap-2 px-2 text-xs text-gray-500">
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-400' : 'bg-gray-600'}`} />
          {connected ? 'Connected' : 'Disconnected'}
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-1.5 text-xs text-gray-500 hover:text-gray-300 rounded transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
