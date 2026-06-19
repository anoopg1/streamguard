import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIncidents, createIncident, deleteIncident, exportIncident, addAnnotation } from '../api/evidence.js';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatDate, formatRelative } from '../utils/formatters.js';

function CreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', description: '', tags: '' });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md space-y-4">
        <h3 className="font-semibold">Capture Incident</h3>
        <p className="text-xs text-gray-500">The last 50 chat messages and current viewer count will be automatically captured.</p>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Title</label>
          <input value={form.title} onChange={(e) => set('title', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Description</label>
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={4}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand resize-none" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Tags (comma separated)</label>
          <input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="harassment, viewbot"
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200">Cancel</button>
          <button onClick={() => onCreate({ ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) })}
            className="px-4 py-2 text-sm bg-brand hover:bg-brand-dark text-white rounded-lg">Capture</button>
        </div>
      </div>
    </div>
  );
}

function IncidentDetail({ incident, onClose, onAnnotate }) {
  const [annotation, setAnnotation] = useState('');
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <h3 className="font-semibold">{incident.title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-lg leading-none">×</button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-400">{incident.description}</p>
          <div className="flex gap-2 flex-wrap">
            {incident.tags?.map((t) => (
              <span key={t} className="px-2 py-0.5 bg-brand/20 text-brand text-xs rounded">{t}</span>
            ))}
          </div>
          <div className="text-xs text-gray-500 flex gap-4">
            <span>Captured: {formatDate(incident.created_at)}</span>
            <span>Viewers at time: {incident.viewer_count?.toLocaleString()}</span>
          </div>
          <div>
            <h4 className="text-xs font-medium text-gray-400 mb-2">Chat Snapshot ({incident.chat_snapshot?.length ?? 0} messages)</h4>
            <div className="bg-gray-800 rounded-lg p-3 max-h-48 overflow-y-auto space-y-1">
              {(incident.chat_snapshot ?? []).slice(0, 20).map((m, i) => (
                <p key={i} className="text-xs"><span className="text-brand">{m.username}</span>: <span className="text-gray-300">{m.message}</span></p>
              ))}
              {incident.chat_snapshot?.length > 20 && <p className="text-xs text-gray-600">…and {incident.chat_snapshot.length - 20} more</p>}
            </div>
          </div>
          {incident.annotations?.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-400 mb-2">Annotations</h4>
              {incident.annotations.map((a) => (
                <div key={a.id} className="bg-gray-800 rounded p-2 mb-1 text-xs">
                  <span className="text-brand">{a.author}</span>: {a.text}
                  <span className="ml-2 text-gray-600">{formatRelative(a.created_at)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input value={annotation} onChange={(e) => setAnnotation(e.target.value)} placeholder="Add annotation…"
              className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
            <button onClick={() => { onAnnotate(annotation); setAnnotation(''); }}
              className="px-4 py-2 text-sm bg-brand hover:bg-brand-dark text-white rounded-lg">Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Evidence() {
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ['incidents'], queryFn: () => getIncidents({}) });

  const createMut = useMutation({
    mutationFn: createIncident,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['incidents'] }); setShowCreate(false); },
  });
  const deleteMut = useMutation({ mutationFn: deleteIncident, onSuccess: () => qc.invalidateQueries({ queryKey: ['incidents'] }) });
  const annotateMut = useMutation({
    mutationFn: ({ id, text }) => addAnnotation(id, { text }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['incidents'] });
      const updated = data?.incidents?.find((i) => i.id === id);
      if (updated) setSelected(updated);
    },
  });

  const columns = [
    { key: 'title', header: 'Title', render: (r) => <button className="text-brand hover:underline text-left" onClick={() => setSelected(r)}>{r.title}</button> },
    { key: 'tags', header: 'Tags', render: (r) => (r.tags ?? []).map((t) => <span key={t} className="mr-1 px-1.5 py-0.5 bg-gray-800 text-xs rounded">{t}</span>) },
    { key: 'viewer_count', header: 'Viewers', render: (r) => r.viewer_count?.toLocaleString() },
    { key: 'created_at', header: 'Captured', render: (r) => formatRelative(r.created_at) },
    {
      key: 'actions', header: '', render: (r) => (
        <button onClick={() => deleteMut.mutate(r.id)} className="text-xs text-red-400 hover:underline">Delete</button>
      ),
    },
  ];

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Evidence</h1>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 text-sm bg-brand hover:bg-brand-dark text-white rounded-lg">
          + Capture Incident
        </button>
      </div>

      <DataTable columns={columns} data={data?.incidents} isLoading={isLoading} emptyMessage="No incidents captured yet" />

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreate={(form) => createMut.mutate(form)} />}
      {selected && (
        <IncidentDetail
          incident={selected}
          onClose={() => setSelected(null)}
          onAnnotate={(text) => annotateMut.mutate({ id: selected.id, text })}
        />
      )}
    </div>
  );
}
