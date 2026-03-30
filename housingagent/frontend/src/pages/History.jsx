import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';

export default function History() {
  const [entries, setEntries] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [type, setType] = useState('');

  const fetch = () => {
    const params = { page, per_page: 50 };
    if (type) params.entry_type = type;
    api.get('/history', { params }).then(r => {
      setEntries(r.data.entries);
      setTotal(r.data.total);
    });
  };

  useEffect(() => { fetch(); }, [page, type]);

  const exportData = async (fmt) => {
    const res = await api.get(`/history/export?format=${fmt}`);
    if (fmt === 'csv') {
      const blob = new Blob([res.data.csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'history.csv'; a.click();
    } else {
      const blob = new Blob([JSON.stringify(res.data.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'history.json'; a.click();
    }
    toast.success(`Exported as ${fmt.toUpperCase()}`);
  };

  const typeColors = {
    response: 'bg-indigo-100 text-indigo-700',
    scrape: 'bg-blue-100 text-blue-700',
    notification: 'bg-green-100 text-green-700',
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">History & Logs</h2>
        <div className="flex gap-2">
          <button onClick={() => exportData('csv')} className="text-sm px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">Export CSV</button>
          <button onClick={() => exportData('json')} className="text-sm px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">Export JSON</button>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {['', 'response', 'scrape', 'notification'].map(t => (
          <button key={t} onClick={() => { setType(t); setPage(1); }} className={`text-sm px-4 py-2 rounded-lg ${type === t ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
            {t || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {entries.map(e => (
            <div key={e.id} className="p-4 hover:bg-gray-50">
              <div className="flex items-start gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${typeColors[e.entry_type] || 'bg-gray-100'}`}>
                  {e.entry_type}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between">
                    <span className="font-medium text-sm">
                      {e.listing_title || e.source || 'System'}
                    </span>
                    <span className="text-xs text-gray-400">
                      {e.created_at ? new Date(e.created_at).toLocaleString() : ''}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{e.message}</p>
                  {e.listing_url && (
                    <a href={e.listing_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">View listing →</a>
                  )}
                  {!e.success && <span className="text-xs text-red-600 ml-2">Failed</span>}
                </div>
              </div>
            </div>
          ))}
          {entries.length === 0 && <div className="p-8 text-center text-gray-400">No history entries yet.</div>}
        </div>
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-4">
        {Array.from({ length: Math.min(Math.ceil(total / 50), 10) }, (_, i) => (
          <button key={i} onClick={() => setPage(i + 1)} className={`px-3 py-1 rounded text-sm ${page === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
}
