import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getStats, getSessions, getViewerHistory } from '../api/analytics.js';
import StatCard from '../components/StatCard.jsx';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { formatDate, formatDuration, formatNumber } from '../utils/formatters.js';
import { format } from 'date-fns';

export default function Analytics() {
  const [selectedSession, setSelectedSession] = useState(null);

  const { data: statsData } = useQuery({ queryKey: ['analytics-stats'], queryFn: () => getStats({}) });
  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({ queryKey: ['analytics-sessions'], queryFn: () => getSessions({}) });
  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: ['viewer-history', selectedSession],
    queryFn: () => getViewerHistory({ sessionId: selectedSession }),
    enabled: !!selectedSession,
  });

  const stats = statsData?.stats;
  const chartData = historyData?.history?.map((h) => ({
    time: format(new Date(h.created_at), 'HH:mm'),
    viewers: h.viewer_count,
  })) ?? [];

  const sessionColumns = [
    { key: 'stream_title', header: 'Title' },
    { key: 'started_at', header: 'Started', render: (r) => formatDate(r.started_at) },
    { key: 'duration', header: 'Duration', render: (r) => formatDuration(r.duration_seconds) },
    { key: 'peak_viewers', header: 'Peak', render: (r) => formatNumber(r.peak_viewers) },
    { key: 'avg_viewers', header: 'Avg', render: (r) => formatNumber(r.avg_viewers) },
    {
      key: 'view', header: '', render: (r) => (
        <button onClick={() => setSelectedSession(r.id)} className="text-xs text-brand hover:underline">View chart</button>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-xl font-semibold">Analytics</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Sessions" value={stats?.session_count ?? '—'} />
        <StatCard title="Hours Streamed" value={stats?.total_hours ? parseFloat(stats.total_hours).toFixed(1) + 'h' : '—'} />
        <StatCard title="Avg Viewers" value={formatNumber(stats?.avg_viewers)} />
        <StatCard title="Peak Viewers" value={formatNumber(stats?.peak_viewers)} />
      </div>

      {selectedSession && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-gray-300">Viewer Count — Selected Session</h2>
            <button onClick={() => setSelectedSession(null)} className="text-xs text-gray-500 hover:text-gray-300">Clear</button>
          </div>
          {historyLoading ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }} />
                <Line type="monotone" dataKey="viewers" stroke="#9147ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      <div>
        <h2 className="text-sm font-medium text-gray-400 mb-3">Stream Sessions</h2>
        <DataTable columns={sessionColumns} data={sessionsData?.sessions} isLoading={sessionsLoading} emptyMessage="No sessions recorded" />
      </div>
    </div>
  );
}
