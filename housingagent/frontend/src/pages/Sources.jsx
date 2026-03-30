import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';

export default function Sources() {
  const [sources, setSources] = useState([]);

  const fetch = () => api.get('/sources').then(r => setSources(r.data));
  useEffect(() => { fetch(); }, []);

  const toggleActive = async (source) => {
    await api.patch(`/sources/${source.id}`, { is_active: !source.is_active });
    toast.success(`${source.name} ${source.is_active ? 'paused' : 'activated'}`);
    fetch();
  };

  const updateInterval = async (source, minutes) => {
    await api.patch(`/sources/${source.id}`, { scrape_interval_minutes: minutes });
    fetch();
  };

  const triggerScrape = async (source) => {
    toast.loading(`Scraping ${source.name}...`, { id: source.id });
    try {
      await api.post(`/sources/${source.id}/scrape`);
      toast.success(`${source.name} scrape triggered`, { id: source.id });
      setTimeout(fetch, 2000);
    } catch (err) {
      toast.error(`Failed: ${err.response?.data?.detail || 'Unknown error'}`, { id: source.id });
    }
  };

  const tierLabels = { 1: 'Public', 2: 'Account Required', 3: 'Playwright' };
  const tierColors = { 1: 'bg-green-100 text-green-700', 2: 'bg-yellow-100 text-yellow-700', 3: 'bg-purple-100 text-purple-700' };

  const grouped = sources.reduce((acc, s) => {
    (acc[s.tier] = acc[s.tier] || []).push(s);
    return acc;
  }, {});

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Sources Manager</h2>
      {[1, 2, 3].map(tier => (
        <div key={tier} className="mb-8">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <span className={`text-xs px-2 py-0.5 rounded-full ${tierColors[tier]}`}>{tierLabels[tier]}</span>
            Tier {tier}
          </h3>
          <div className="grid gap-3">
            {(grouped[tier] || []).map(s => (
              <div key={s.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${s.is_active ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="font-medium">{s.name}</span>
                    {s.tier === 2 && s.has_credentials && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">Creds saved</span>}
                  </div>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-400 hover:text-blue-500 truncate block">{s.url}</a>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {/* Status */}
                  <div className="text-center">
                    <div className={`text-xs px-2 py-0.5 rounded-full ${
                      s.last_scrape_status === 'success' ? 'bg-green-100 text-green-700' :
                      s.last_scrape_status === 'error' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {s.last_scrape_status}
                    </div>
                    {s.last_scraped && <div className="text-xs text-gray-400 mt-0.5">{new Date(s.last_scraped).toLocaleString()}</div>}
                  </div>
                  {/* Count */}
                  <div className="text-center w-16">
                    <div className="font-bold text-sm">{s.last_scrape_count}</div>
                    <div className="text-xs text-gray-400">listings</div>
                  </div>
                  {/* Interval */}
                  <select value={s.scrape_interval_minutes} onChange={e => updateInterval(s, +e.target.value)} className="text-xs px-2 py-1 border rounded">
                    <option value={15}>15min</option>
                    <option value={30}>30min</option>
                    <option value={60}>1hr</option>
                    <option value={180}>3hr</option>
                    <option value={360}>6hr</option>
                    <option value={720}>12hr</option>
                  </select>
                  {/* Actions */}
                  <button onClick={() => triggerScrape(s)} className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100">
                    Scrape Now
                  </button>
                  <button onClick={() => toggleActive(s)} className={`text-xs px-3 py-1 rounded ${s.is_active ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                    {s.is_active ? 'Pause' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
