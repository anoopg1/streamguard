import { formatDistanceToNow, format } from 'date-fns';

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount ?? 0);

export const formatDate = (date) =>
  date ? format(new Date(date), 'MMM d, yyyy h:mm a') : '—';

export const formatRelative = (date) =>
  date ? formatDistanceToNow(new Date(date), { addSuffix: true }) : '—';

export const formatDuration = (seconds) => {
  if (!seconds) return '0m';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

export const formatNumber = (n) =>
  new Intl.NumberFormat('en-US').format(n ?? 0);

export const severityColor = (severity) => {
  const map = {
    low: 'text-green-400 bg-green-400/10',
    medium: 'text-yellow-400 bg-yellow-400/10',
    high: 'text-orange-400 bg-orange-400/10',
    critical: 'text-red-400 bg-red-400/10',
  };
  return map[severity] ?? 'text-gray-400 bg-gray-400/10';
};

export const severityBorder = (severity) => {
  const map = {
    low: 'border-green-500',
    medium: 'border-yellow-500',
    high: 'border-orange-500',
    critical: 'border-red-500',
  };
  return map[severity] ?? 'border-gray-500';
};
