import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getEvents, getSummary } from '../api/revenue.js';
import StatCard from '../components/StatCard.jsx';
import DataTable from '../components/DataTable.jsx';
import { formatCurrency, formatDate, formatNumber } from '../utils/formatters.js';

const EVENT_TYPES = ['sub', 'gift_sub', 'cheer', 'raid'];
const EVENT_ICONS = { sub: '⭐', gift_sub: '🎁', cheer: '💎', raid: '⚔️' };

export default function Revenue() {
  const [filter, setFilter] = useState(null);

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['revenue-events', filter],
    queryFn: () => getEvents({ limit: 100, eventType: filter }),
  });
  const { data: summaryData } = useQuery({
    queryKey: ['revenue-summary'],
    queryFn: () => getSummary({}),
  });

  const summary = summaryData?.summary ?? [];
  const totalUSD = summary.reduce((s, r) => s + parseFloat(r.total_amount ?? 0), 0);
  const subRow = summary.find((r) => r.event_type === 'sub');
  const giftRow = summary.find((r) => r.event_type === 'gift_sub');
  const cheerRow = summary.find((r) => r.event_type === 'cheer');

  const columns = [
    { key: 'event_type', header: 'Type', render: (r) => <span>{EVENT_ICONS[r.event_type]} {r.event_type?.replace('_', ' ')}</span> },
    { key: 'username', header: 'User' },
    { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount) },
    { key: 'tier', header: 'Tier', render: (r) => r.tier ? `T${r.tier[0]}` : '—' },
    { key: 'quantity', header: 'Qty', render: (r) => r.quantity ?? '—' },
    { key: 'created_at', header: 'Time', render: (r) => formatDate(r.created_at) },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-xl font-semibold">Revenue</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatCurrency(totalUSD)} />
        <StatCard title="Subs" value={formatNumber(subRow?.count)} subtitle={formatCurrency(subRow?.total_amount)} />
        <StatCard title="Gift Subs" value={formatNumber(giftRow?.count)} subtitle={formatCurrency(giftRow?.total_amount)} />
        <StatCard title="Bits" value={formatNumber(cheerRow?.count)} subtitle={formatCurrency(cheerRow?.total_amount)} />
      </div>

      <div>
        <div className="flex gap-2 mb-4">
          <button onClick={() => setFilter(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!filter ? 'bg-brand text-white' : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
            All
          </button>
          {EVENT_TYPES.map((t) => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === t ? 'bg-brand text-white' : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
              {EVENT_ICONS[t]} {t.replace('_', ' ')}
            </button>
          ))}
        </div>
        <DataTable columns={columns} data={eventsData?.events} isLoading={isLoading} emptyMessage="No revenue events yet" />
      </div>
    </div>
  );
}
