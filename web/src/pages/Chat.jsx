import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useWsStore } from '../store/wsStore.js';
import { getRules, createRule, updateRule, deleteRule } from '../api/chat.js';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { formatRelative } from '../utils/formatters.js';

const ACTION_COLORS = { flag: 'text-yellow-400', timeout: 'text-orange-400', ban: 'text-red-400' };

function RuleModal({ rule, onClose, onSave }) {
  const [form, setForm] = useState({ pattern: '', patternType: 'keyword', action: 'flag', duration: '', reason: '', isActive: true, ...rule });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md space-y-4">
        <h3 className="font-semibold">{rule ? 'Edit Rule' : 'New Flag Rule'}</h3>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Pattern</label>
          <input value={form.pattern} onChange={(e) => set('pattern', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Type</label>
            <select value={form.patternType} onChange={(e) => set('patternType', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100">
              <option value="keyword">Keyword</option>
              <option value="regex">Regex</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Action</label>
            <select value={form.action} onChange={(e) => set('action', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100">
              <option value="flag">Flag</option>
              <option value="timeout">Timeout</option>
              <option value="ban">Ban</option>
            </select>
          </div>
        </div>
        {form.action === 'timeout' && (
          <div>
            <label className="block text-xs text-gray-400 mb-1">Duration (seconds)</label>
            <input type="number" value={form.duration} onChange={(e) => set('duration', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
          </div>
        )}
        <div>
          <label className="block text-xs text-gray-400 mb-1">Reason</label>
          <input value={form.reason} onChange={(e) => set('reason', e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} id="active" />
          <label htmlFor="active" className="text-sm text-gray-300">Active</label>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200">Cancel</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 text-sm bg-brand hover:bg-brand-dark text-white rounded-lg">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function Chat() {
  const [tab, setTab] = useState('live');
  const [modalRule, setModalRule] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const liveChatMessages = useWsStore((s) => s.liveChatMessages);
  const bottomRef = useRef(null);
  const qc = useQueryClient();

  const { data: rulesData, isLoading: rulesLoading } = useQuery({ queryKey: ['chat-rules'], queryFn: getRules });
  const createMut = useMutation({ mutationFn: createRule, onSuccess: () => qc.invalidateQueries({ queryKey: ['chat-rules'] }) });
  const updateMut = useMutation({ mutationFn: ({ id, data }) => updateRule(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['chat-rules'] }) });
  const deleteMut = useMutation({ mutationFn: deleteRule, onSuccess: () => qc.invalidateQueries({ queryKey: ['chat-rules'] }) });

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [liveChatMessages]);

  const handleSave = async (form) => {
    if (modalRule?.id) {
      await updateMut.mutateAsync({ id: modalRule.id, data: form });
    } else {
      await createMut.mutateAsync(form);
    }
    setShowModal(false);
    setModalRule(null);
  };

  const ruleColumns = [
    { key: 'pattern', header: 'Pattern', render: (r) => <code className="text-xs bg-gray-800 px-1 rounded">{r.pattern}</code> },
    { key: 'pattern_type', header: 'Type' },
    { key: 'action', header: 'Action', render: (r) => <span className={`text-xs font-medium capitalize ${ACTION_COLORS[r.action]}`}>{r.action}</span> },
    { key: 'duration', header: 'Duration', render: (r) => r.duration ? `${r.duration}s` : '—' },
    { key: 'is_active', header: 'Active', render: (r) => <span className={r.is_active ? 'text-green-400' : 'text-gray-600'}>{r.is_active ? '✓' : '✗'}</span> },
    {
      key: 'actions', header: '', render: (r) => (
        <div className="flex gap-2">
          <button onClick={() => { setModalRule(r); setShowModal(true); }} className="text-xs text-brand hover:underline">Edit</button>
          <button onClick={() => deleteMut.mutate(r.id)} className="text-xs text-red-400 hover:underline">Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Chat Monitor</h1>
        {tab === 'rules' && (
          <button onClick={() => { setModalRule(null); setShowModal(true); }}
            className="px-4 py-2 text-sm bg-brand hover:bg-brand-dark text-white rounded-lg">
            + Add Rule
          </button>
        )}
      </div>

      <div className="flex gap-1 border-b border-gray-800">
        {['live', 'rules'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize border-b-2 transition-colors ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>
            {t === 'live' ? 'Live Feed' : 'Flag Rules'}
          </button>
        ))}
      </div>

      {tab === 'live' && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl h-[600px] overflow-y-auto p-4 space-y-1 flex flex-col-reverse">
          {liveChatMessages.length === 0 ? (
            <EmptyState message="Waiting for chat messages…" icon="💬" />
          ) : (
            liveChatMessages.map((msg) => (
              <div key={msg.id} className={`flex items-start gap-2 text-sm py-0.5 ${msg.flagged ? 'bg-red-500/5 px-2 rounded' : ''}`}>
                <span className="text-gray-600 text-xs w-16 shrink-0">{formatRelative(msg.created_at)}</span>
                <span className="font-medium shrink-0" style={{ color: msg.color || '#9147ff' }}>{msg.username}</span>
                <span className="text-gray-300 break-all">{msg.message}</span>
                {msg.flagged && <span className="text-red-400 text-xs shrink-0">⚑</span>}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {tab === 'rules' && (
        <DataTable columns={ruleColumns} data={rulesData?.rules} isLoading={rulesLoading} emptyMessage="No flag rules yet" />
      )}

      {showModal && <RuleModal rule={modalRule} onClose={() => setShowModal(false)} onSave={handleSave} />}
    </div>
  );
}
