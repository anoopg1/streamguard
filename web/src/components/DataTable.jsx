import LoadingSpinner from './LoadingSpinner.jsx';
import EmptyState from './EmptyState.jsx';

export default function DataTable({ columns, data, isLoading, emptyMessage }) {
  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
  if (!data?.length) return <EmptyState message={emptyMessage} />;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-800">
      <table className="min-w-full divide-y divide-gray-800 text-sm">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-900">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 bg-gray-950">
          {data.map((row, i) => (
            <tr key={row.id ?? i} className="hover:bg-gray-900/50 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-gray-300 whitespace-nowrap">
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
