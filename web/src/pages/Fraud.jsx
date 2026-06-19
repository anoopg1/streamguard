import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAlerts, resolveAlert, getStats } from '../api/fraud.js';
import AlertBadge from '../components/AlertBadge.jsx';
import StatCard from '../components/StatCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatRelative } from '../utils/formatters.js';

function ResolveModal({ alertId, onClose, onResolve }) {
  const [notes, setNotes] = useState('');
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md space-y-4">
        <h3 className="font-semibold">Resolve Alert</h3>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Resolution notes (optional)</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand resize-none" />
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200">Cancel</button>
          <button onClick={() => onResolve(notes)} className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg">Resolve</button>
        </div>
      </div>
    </div>
  );
}

export default function Fraud() {
  const [severityFilter, setSeverityFilter] = useState(null);
  const [resolvedFilter, setResolvedFilter] = useState(false);
  const [resolveTarget, setResolveTarget] = useState(null);
  const qc = useQueryClient();

  const { data: alertsData, isLoading } = useQuery({
    queryKey: ['fraud-alerts', severityFilter, resolvedFilter],
    queryFn: () => getAlerts({ limit: 100, severity: severityFilter, resolved: resolvedFilter }),
  });
  const { data: statsData } = useQuery({ queryKey: ['fraud-stats'], queryFn: getStats });

  const resolveMut = useMutation({
    mutationFn: ({ id, notes }) => resolveAlert(id, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fraud-alerts'] });
      qc.invalidateQueries({ queryKey: ['fraud-stats'] });
      setResolveTarget(null);
    },
  });

  const stats = statsData?.stats ?? [];
  const SEVERITIES = ['low', 'medium', 'high', 'critical'];

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-xl font-semibold">Fraud Detection</h1>

      <div className="grid grid-cols-4 gap-4">
        {SEVERITIES.map((s) => {
          const row = stats.find((r) => r.severity === s);
          return (
            <StatCard key={s} title={s.charAt(0).toUpperCase() + s.slice(1)}
              value={row?.total ?? 0}
              subtitle={`${row?.resolved_count ?? 0} resolved`} />
          );
        })}
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setSeverityFilter(null)}
          className={`px-3 py-1.5 rounded-lg text-xs ${!severityFilter ? 'bg-brand text-white' : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
          All
        </button>
        {SEVERITIES.map((s) => (
          <button key={s} onClick={() => setSeverityFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs capitalize ${severityFilter === s ? 'bg-brand text-white' : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
            {s}
          </button>
        ))}
        <button onClick={() => setResolvedFilter(!resolvedFilter)}
          className={`ml-auto px-3 py-1.5 rounded-lg text-xs ${resolvedFilter ? 'bg-green-700 text-white' : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
          {resolvedFilter ? 'Showing Resolved' : 'Show Resolved'}
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner /></div>
      ) : !alertsData?.alerts?.length ? (
        <EmptyState message="No alerts found" icon="🛡" />
      ) : (
        <div className="space-y-2">
          {alertsData.alerts.map((alert) => (
            <div key={alert.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <AlertBadge severity={alert.severity} />
                  <span className="text-xs text-gray-500 uppercase">{alert.alert_type}</span>
                </div>
                <p className="text-sm text-gray-300">{alert.description}</p>
                {alert.resolution_notes && (
                  <p className="mt-1 text-xs text-gray-500 italic">Note: {alert.resolution_notes}</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <span className="text-xs text-gray-600">{formatRelative(alert.created_at)}</span>
                {!alert.resolved && (
                  <button onClick={() => setResolveTarget(alert.id)}
                    className="px-3 py-1 text-xs bg-green-600/20 hover:bg-green-600/40 text-green-400 rounded transition-colors">
                    Resolve
                  </button>
                )}
                {alert.resolved && <span className="text-xs text-green-500">✓ Resolved</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {resolveTarget && (
        <ResolveModal
          alertId={resolveTarget}
          onClose={() => setResolveTarget(null)}
          onResolve={(notes) => resolveMut.mutate({ id: resolveTarget, notes })}
        />
      )}
    </div>
  );
}
