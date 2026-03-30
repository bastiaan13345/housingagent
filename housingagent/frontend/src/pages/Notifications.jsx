import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

export default function Notifications() {
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/notifications').then(r => setConfig(r.data));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/notifications', config);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    }
    setSaving(false);
  };

  if (!config) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse pb-12">
        <div className="h-10 w-48 bg-gray-200 rounded-lg mb-4"></div>
        <div className="h-6 w-64 bg-gray-200 rounded-lg mb-10"></div>
        <div className="space-y-8">
          {[1, 2, 3].map(i => (
            <div key={i}>
              <div className="h-4 w-24 bg-gray-200 rounded mb-3 ml-4"></div>
              <div className="h-32 bg-gray-100 rounded-2xl"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-gray-900 mb-2 tracking-tight">Notifications</h2>
          <p className="text-gray-500 text-lg">Configure how and when you receive alerts.</p>
        </div>
        <Button variant="primary" size="md" loading={saving} onClick={save} className="hidden sm:flex">
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="space-y-8">
        <section>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 ml-4">Triggers</h3>
          <Card padding="none" className="overflow-hidden">
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">New listing matches criteria</span>}
                checked={config.notify_new_match}
                onChange={() => setConfig(c => ({ ...c, notify_new_match: !c.notify_new_match }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">Auto-response sent</span>}
                checked={config.notify_response_sent}
                onChange={() => setConfig(c => ({ ...c, notify_response_sent: !c.notify_response_sent }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">Scrape error</span>}
                checked={config.notify_scrape_error}
                onChange={() => setConfig(c => ({ ...c, notify_scrape_error: !c.notify_scrape_error }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>
          </Card>
        </section>

        <section>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 ml-4">Channels</h3>
          <Card padding="none" className="overflow-hidden">
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">Email notifications</span>}
                checked={config.email_enabled}
                onChange={() => setConfig(c => ({ ...c, email_enabled: !c.email_enabled }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">Telegram notifications</span>}
                checked={config.telegram_enabled}
                onChange={() => setConfig(c => ({ ...c, telegram_enabled: !c.telegram_enabled }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>
          </Card>
          <p className="text-sm text-gray-500 mt-3 ml-4">
            Configure SMTP and Telegram in <Link to="/profile" className="text-primary hover:underline">Profile settings</Link>.
          </p>
        </section>

        <section>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 ml-4">Quiet Hours</h3>
          <Card padding="none" className="overflow-hidden transition-all duration-300">
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">Enable quiet hours</span>}
                checked={config.quiet_hours_enabled}
                onChange={() => setConfig(c => ({ ...c, quiet_hours_enabled: !c.quiet_hours_enabled }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>
            
            {config.quiet_hours_enabled && (
              <div className="bg-gray-50/50 animate-fade-in">
                <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 flex items-center justify-between">
                  <span className="text-base text-gray-700">Start Time</span>
                  <input
                    type="time"
                    value={config.quiet_start || '22:00'}
                    onChange={e => setConfig(c => ({ ...c, quiet_start: e.target.value }))}
                    className="bg-gray-200/50 border-none rounded-lg px-3 py-1.5 text-gray-900 font-medium focus:ring-2 focus:ring-primary/30 outline-none transition-shadow"
                  />
                </div>
                <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 flex items-center justify-between">
                  <span className="text-base text-gray-700">End Time</span>
                  <input
                    type="time"
                    value={config.quiet_end || '08:00'}
                    onChange={e => setConfig(c => ({ ...c, quiet_end: e.target.value }))}
                    className="bg-gray-200/50 border-none rounded-lg px-3 py-1.5 text-gray-900 font-medium focus:ring-2 focus:ring-primary/30 outline-none transition-shadow"
                  />
                </div>
              </div>
            )}
          </Card>
          <p className="text-sm text-gray-500 mt-3 ml-4">
            Pause notifications during specific times.
          </p>
        </section>

        <section>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 ml-4">Daily Digest</h3>
          <Card padding="none" className="overflow-hidden transition-all duration-300">
            <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <Input.Toggle
                label={<span className="text-base text-gray-900 font-medium">Send daily summary</span>}
                checked={config.daily_digest}
                onChange={() => setConfig(c => ({ ...c, daily_digest: !c.daily_digest }))}
                className="flex-row-reverse justify-between w-full"
              />
            </div>

            {config.daily_digest && (
              <div className="bg-gray-50/50 animate-fade-in">
                <div className="p-4 sm:px-6 border-b border-gray-100 last:border-0 flex items-center justify-between">
                  <span className="text-base text-gray-700">Digest Time</span>
                  <input
                    type="time"
                    value={config.digest_time || '09:00'}
                    onChange={e => setConfig(c => ({ ...c, digest_time: e.target.value }))}
                    className="bg-gray-200/50 border-none rounded-lg px-3 py-1.5 text-gray-900 font-medium focus:ring-2 focus:ring-primary/30 outline-none transition-shadow"
                  />
                </div>
              </div>
            )}
          </Card>
          <p className="text-sm text-gray-500 mt-3 ml-4">
            Receive a single summary instead of individual alerts.
          </p>
        </section>
      </div>

      <div className="mt-10 sm:hidden">
        <Button variant="primary" size="lg" loading={saving} onClick={save} className="w-full">
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
