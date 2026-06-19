import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getConfig, updateConfig, getInteractions } from '../api/bot.js';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { formatRelative, formatNumber } from '../utils/formatters.js';

export default function Bot() {
  const [tab, setTab] = useState('config');
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);
  const qc = useQueryClient();

  const { data: configData, isLoading: configLoading } = useQuery({ queryKey: ['bot-config'], queryFn: getConfig });
  const { data: interactionsData, isLoading: intLoading } = useQuery({ queryKey: ['bot-interactions'], queryFn: () => getInteractions({}) });

  useEffect(() => {
    if (configData?.config && !form) {
      const c = configData.config;
      setForm({ systemPrompt: c.system_prompt, isEnabled: c.is_enabled, cooldownSeconds: c.cooldown_seconds, maxResponseLength: c.max_response_length });
    }
  }, [configData]);

  const saveMut = useMutation({
    mutationFn: updateConfig,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bot-config'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); },
  });

  const interactionColumns = [
    { key: 'username', header: 'User' },
    { key: 'user_message', header: 'Question', render: (r) => <span className="max-w-xs truncate block">{r.user_message}</span> },
    { key: 'bot_response', header: 'Response', render: (r) => <span className="max-w-sm truncate block text-gray-400">{r.bot_response}</span> },
    { key: 'tokens_used', header: 'Tokens', render: (r) => formatNumber(r.tokens_used) },
    { key: 'created_at', header: 'Time', render: (r) => formatRelative(r.created_at) },
  ];

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="text-xl font-semibold">Claude Bot</h1>

      <div className="flex gap-1 border-b border-gray-800">
        {['config', 'interactions'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize border-b-2 transition-colors ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-gray-300'}`}>
            {t === 'config' ? 'Configuration' : 'Interaction Log'}
          </button>
        ))}
      </div>

      {tab === 'config' && (
        configLoading ? <div className="flex justify-center py-12"><LoadingSpinner /></div> : form && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-300">Bot enabled</span>
              <button onClick={() => setForm((f) => ({ ...f, isEnabled: !f.isEnabled }))}
                className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${form.isEnabled ? 'bg-brand' : 'bg-gray-700'}`}>
                <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform mt-0.75 ml-0.75 ${form.isEnabled ? 'translate-x-4' : 'translate-x-0'}`} style={{ marginTop: '3px', marginLeft: form.isEnabled ? '18px' : '3px' }} />
              </button>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">System Prompt</label>
              <textarea
                value={form.systemPrompt}
                onChange={(e) => setForm((f) => ({ ...f, systemPrompt: e.target.value }))}
                rows={6}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand resize-none font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Cooldown (seconds)</label>
                <input type="number" value={form.cooldownSeconds}
                  onChange={(e) => setForm((f) => ({ ...f, cooldownSeconds: parseInt(e.target.value) }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Max Response Length</label>
                <input type="number" value={form.maxResponseLength}
                  onChange={(e) => setForm((f) => ({ ...f, maxResponseLength: parseInt(e.target.value) }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending}
                className="px-5 py-2 text-sm bg-brand hover:bg-brand-dark disabled:opacity-50 text-white rounded-lg">
                {saveMut.isPending ? 'Saving…' : 'Save Changes'}
              </button>
              {saved && <span className="text-xs text-green-400">✓ Saved</span>}
            </div>
          </div>
        )
      )}

      {tab === 'interactions' && (
        <DataTable columns={interactionColumns} data={interactionsData?.interactions} isLoading={intLoading} emptyMessage="No bot interactions yet" />
      )}
    </div>
  );
}
