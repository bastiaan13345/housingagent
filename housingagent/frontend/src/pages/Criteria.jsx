import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Badge from '../components/Badge';

export default function Criteria() {
  const [profiles, setProfiles] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(getInitialForm());

  function getInitialForm() {
    return {
      name: '', is_active: true, type_filter: ['studio', 'apartment'],
      price_min: 0, price_max: 2000, size_min: 0, furnished_pref: 'any',
      exclude_keywords: [], required_keywords: [], include_sources: [], exclude_sources: [],
      auto_respond_enabled: false, response_method: 'email', cooldown_hours: 24, max_responses_per_day: 5,
    };
  }

  const fetch = () => api.get('/criteria').then(r => setProfiles(r.data));
  useEffect(() => { fetch(); }, []);

  const save = async () => {
    try {
      if (editingId) {
        await api.put(`/criteria/${editingId}`, form);
      } else {
        await api.post('/criteria', form);
      }
      toast.success('Saved successfully');
      closeModal();
      fetch();
    } catch (error) {
      toast.error('Failed to save profile');
    }
  };

  const deleteProfile = async (id) => {
    if (!confirm('Are you sure you want to delete this profile?')) return;
    try {
      await api.delete(`/criteria/${id}`);
      toast.success('Profile deleted');
      fetch();
    } catch (error) {
      toast.error('Failed to delete profile');
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setForm(getInitialForm());
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name, is_active: p.is_active, type_filter: p.type_filter || [],
      price_min: p.price_min, price_max: p.price_max, size_min: p.size_min || 0,
      furnished_pref: p.furnished_pref || 'any',
      exclude_keywords: p.exclude_keywords || [], required_keywords: p.required_keywords || [],
      include_sources: p.include_sources || [], exclude_sources: p.exclude_sources || [],
      auto_respond_enabled: p.auto_respond_enabled, response_method: p.response_method || 'email',
      cooldown_hours: p.cooldown_hours || 24, max_responses_per_day: p.max_responses_per_day || 5,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const preview = async (id) => {
    try {
      const res = await api.post(`/criteria/${id}/preview`);
      toast.success(`Found ${res.data.matches} matching listings`);
    } catch (error) {
      toast.error('Failed to preview matches');
    }
  };

  const toggleProfileActive = async (p) => {
    try {
      await api.put(`/criteria/${p.id}`, { ...p, is_active: !p.is_active });
      toast.success(p.is_active ? 'Profile paused' : 'Profile activated');
      fetch();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">Search Criteria</h1>
          <p className="text-gray-500 mt-1">Manage your housing search profiles and auto-responder settings.</p>
        </div>
        <Button onClick={openNewModal}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          New Profile
        </Button>
      </div>

      {/* Existing Profiles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {profiles.map(p => (
          <Card key={p.id} className="flex flex-col h-full">
            <Card.Header className="mb-5">
              <div>
                <Card.Title className="text-xl mb-1.5">{p.name}</Card.Title>
                <div className="flex items-center gap-2">
                  <Badge variant={p.is_active ? 'success' : 'neutral'} size="sm">
                    {p.is_active ? 'Active' : 'Paused'}
                  </Badge>
                  {p.auto_respond_enabled && (
                    <Badge variant="info" size="sm">
                      Auto-respond ON
                    </Badge>
                  )}
                </div>
              </div>
              <Input.Toggle 
                checked={p.is_active} 
                onChange={() => toggleProfileActive(p)} 
              />
            </Card.Header>
            
            <Card.Content className="flex-1">
              <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm mb-6">
                <div>
                  <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Property Types</span>
                  <span className="text-gray-800 capitalize">{(p.type_filter || []).join(', ') || 'Any'}</span>
                </div>
                <div>
                  <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Price Range</span>
                  <span className="text-gray-800">€{p.price_min} - €{p.price_max}</span>
                </div>
                <div>
                  <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Min Size</span>
                  <span className="text-gray-800">{p.size_min || 0} m²</span>
                </div>
                <div>
                  <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Furnished</span>
                  <span className="text-gray-800 capitalize">{p.furnished_pref}</span>
                </div>
              </div>

              {((p.exclude_keywords || []).length > 0 || (p.required_keywords || []).length > 0) && (
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  {(p.required_keywords || []).length > 0 && (
                    <div>
                      <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5">Must Include</span>
                      <div className="flex flex-wrap gap-1.5">
                        {p.required_keywords.map(kw => (
                          <span key={kw} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {(p.exclude_keywords || []).length > 0 && (
                    <div>
                      <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1.5">Must Exclude</span>
                      <div className="flex flex-wrap gap-1.5">
                        {p.exclude_keywords.map(kw => (
                          <span key={kw} className="px-2 py-1 bg-red-50 text-red-700 rounded-md text-xs">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card.Content>

            <Card.Footer className="mt-auto pt-5">
              <Button variant="secondary" size="sm" onClick={() => preview(p.id)} className="flex-1">
                Preview Matches
              </Button>
              <Button variant="secondary" size="sm" onClick={() => openEditModal(p)} className="flex-1">
                Edit
              </Button>
              <Button variant="danger" size="sm" onClick={() => deleteProfile(p.id)} className="px-3">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </Button>
            </Card.Footer>
          </Card>
        ))}
        
        {profiles.length === 0 && (
          <div className="col-span-full py-16 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No profiles yet</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">Create a search criteria profile to start finding matching properties automatically.</p>
            <Button onClick={openNewModal}>Create First Profile</Button>
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
          
          <Card className="relative w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden" padding="none" hover={false}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingId ? 'Edit Profile' : 'New Criteria Profile'}
              </h3>
              <button onClick={closeModal} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-8">
                {/* General Section */}
                <section>
                  <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">General</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input 
                      label="Profile Name" 
                      value={form.name} 
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))} 
                      placeholder="e.g. Main Search" 
                      className="sm:col-span-2"
                    />
                    
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2.5">Property Types</label>
                      <div className="flex flex-wrap gap-4">
                        {['studio', 'apartment', 'room', 'house'].map(t => (
                          <Input.Checkbox 
                            key={t} 
                            label={<span className="capitalize">{t}</span>}
                            checked={form.type_filter.includes(t)} 
                            onChange={e => {
                              setForm(f => ({ 
                                ...f, 
                                type_filter: e.target.checked 
                                  ? [...f.type_filter, t] 
                                  : f.type_filter.filter(x => x !== t) 
                              }));
                            }} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <hr className="border-gray-100" />

                {/* Requirements Section */}
                <section>
                  <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Requirements</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input 
                      label="Min Price (€)" 
                      type="number" 
                      value={form.price_min} 
                      onChange={e => setForm(f => ({ ...f, price_min: +e.target.value }))} 
                    />
                    <Input 
                      label="Max Price (€)" 
                      type="number" 
                      value={form.price_max} 
                      onChange={e => setForm(f => ({ ...f, price_max: +e.target.value }))} 
                    />
                    <Input 
                      label="Min Size (m²)" 
                      type="number" 
                      value={form.size_min} 
                      onChange={e => setForm(f => ({ ...f, size_min: +e.target.value }))} 
                    />
                    <Input.Select 
                      label="Furnished Preference" 
                      value={form.furnished_pref} 
                      onChange={e => setForm(f => ({ ...f, furnished_pref: e.target.value }))}
                      options={[
                        { value: 'any', label: 'Any' },
                        { value: 'furnished', label: 'Furnished' },
                        { value: 'upholstered', label: 'Upholstered' },
                        { value: 'unfurnished', label: 'Unfurnished' }
                      ]}
                    />
                    <Input 
                      label="Required Keywords" 
                      value={(form.required_keywords || []).join(', ')} 
                      onChange={e => setForm(f => ({ ...f, required_keywords: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} 
                      placeholder="e.g. balcony, parking" 
                      className="sm:col-span-2"
                    />
                    <Input 
                      label="Exclude Keywords" 
                      value={(form.exclude_keywords || []).join(', ')} 
                      onChange={e => setForm(f => ({ ...f, exclude_keywords: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} 
                      placeholder="e.g. no pets, no students" 
                      className="sm:col-span-2"
                    />
                  </div>
                </section>

                <hr className="border-gray-100" />

                {/* Auto-Responder Section */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Auto-Responder</h4>
                    <Input.Toggle 
                      checked={form.auto_respond_enabled} 
                      onChange={() => setForm(f => ({ ...f, auto_respond_enabled: !f.auto_respond_enabled }))} 
                    />
                  </div>
                  
                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-5 transition-opacity duration-200 ${form.auto_respond_enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                    <Input.Select 
                      label="Response Method" 
                      value={form.response_method} 
                      onChange={e => setForm(f => ({ ...f, response_method: e.target.value }))}
                      options={[
                        { value: 'email', label: 'Email' },
                        { value: 'contact_form', label: 'Contact Form (Playwright)' }
                      ]}
                      className="sm:col-span-2"
                    />
                    <Input 
                      label="Cooldown (hours)" 
                      type="number" 
                      value={form.cooldown_hours} 
                      onChange={e => setForm(f => ({ ...f, cooldown_hours: +e.target.value }))} 
                    />
                    <Input 
                      label="Max Responses / Day" 
                      type="number" 
                      value={form.max_responses_per_day} 
                      onChange={e => setForm(f => ({ ...f, max_responses_per_day: +e.target.value }))} 
                    />
                  </div>
                </section>
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
              <Button variant="ghost" onClick={closeModal}>Cancel</Button>
              <Button onClick={save}>{editingId ? 'Save Changes' : 'Create Profile'}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
