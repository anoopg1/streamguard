export default function StatCard({ title, value, subtitle, trend }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{title}</p>
      <p className="mt-1 text-2xl font-bold text-gray-100">{value ?? '—'}</p>
      {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      {trend !== undefined && (
        <p className={`mt-1 text-xs ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </p>
      )}
    </div>
  );
}
