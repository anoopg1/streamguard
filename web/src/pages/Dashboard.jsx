import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard.jsx';
import AlertBadge from '../components/AlertBadge.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useWsStore } from '../store/wsStore.js';
import { getStats as getChatStats } from '../api/chat.js';
import { getSummary } from '../api/revenue.js';
import { getAlerts } from '../api/fraud.js';
import { formatCurrency, formatRelative } from '../utils/formatters.js';

const MODULES = [
  { to: '/chat', label: 'Chat Monitor', icon: '💬', desc: 'Real-time messages & flag rules' },
  { to: '/revenue', label: 'Revenue', icon: '💰', desc: 'Subs, bits, and earnings' },
  { to: '/fraud', label: 'Fraud Detection', icon: '🛡', desc: 'Viewbot & follow spike alerts' },
  { to: '/bot', label: 'Claude Bot', icon: '🤖', desc: 'AI-powered chat commands' },
  { to: '/analytics', label: 'Analytics', icon: '📊', desc: 'Viewer counts & sessions' },
  { to: '/evidence', label: 'Evidence', icon: '📁', desc: 'Incident logging & export' },
];

export default function Dashboard() {
  const { isLive, viewerCount } = useWsStore();

  const { data: chatStats } = useQuery({ queryKey: ['chat-stats'], queryFn: () => getChatStats({}) });
  const { data: revenueSummary } = useQuery({ queryKey: ['revenue-summary'], queryFn: () => getSummary({}) });
  const { data: fraudAlerts } = useQuery({ queryKey: ['fraud-alerts-recent'], queryFn: () => getAlerts({ limit: 3, resolved: false }) });

  const totalRevenue = revenueSummary?.summary?.reduce((sum, s) => sum + parseFloat(s.total_amount ?? 0), 0) ?? 0;

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-semibold text-gray-100">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">StreamGuard overview</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Status"
          value={isLive ? 'LIVE' : 'Offline'}
          subtitle={isLive ? `${viewerCount.toLocaleString()} viewers` : 'Channel is offline'}
        />
        <StatCard
          title="Revenue (all-time)"
          value={formatCurrency(totalRevenue)}
          subtitle="Total tracked"
        />
        <StatCard
          title="Messages"
          value={chatStats?.stats?.message_count ?? '—'}
          subtitle={`${chatStats?.stats?.unique_chatters ?? 0} unique chatters`}
        />
        <StatCard
          title="Flagged"
          value={chatStats?.stats?.flagged_count ?? '—'}
          subtitle="Messages flagged"
        />
      </div>

      {fraudAlerts?.alerts?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <h2 className="text-sm font-medium text-gray-300 mb-3">Recent Fraud Alerts</h2>
          <ul className="space-y-2">
            {fraudAlerts.alerts.map((alert) => (
              <li key={alert.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-400">{alert.description}</span>
                <div className="flex items-center gap-2">
                  <AlertBadge severity={alert.severity} />
                  <span className="text-xs text-gray-600">{formatRelative(alert.created_at)}</span>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/fraud" className="block mt-3 text-xs text-brand hover:underline">View all alerts →</Link>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {MODULES.map(({ to, label, icon, desc }) => (
          <Link
            key={to}
            to={to}
            className="bg-gray-900 border border-gray-800 hover:border-brand/50 rounded-xl p-4 transition-colors group"
          >
            <span className="text-2xl">{icon}</span>
            <p className="mt-2 font-medium text-gray-200 group-hover:text-brand transition-colors">{label}</p>
            <p className="mt-0.5 text-xs text-gray-500">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
