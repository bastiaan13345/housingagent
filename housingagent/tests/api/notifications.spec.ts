import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('Notifications API', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('GET /api/notifications returns notification config', async ({ request }) => {
    const res = await request.get('/api/notifications', { headers });
    expect(res.ok()).toBeTruthy();

    const config = await res.json();
    expect(config).toHaveProperty('notify_new_match');
    expect(config).toHaveProperty('notify_response_sent');
    expect(config).toHaveProperty('notify_scrape_error');
    expect(config).toHaveProperty('email_enabled');
    expect(config).toHaveProperty('telegram_enabled');
    expect(config).toHaveProperty('quiet_hours_enabled');
    expect(config).toHaveProperty('daily_digest');
  });

  test('PUT /api/notifications updates notification settings', async ({ request }) => {
    const res = await request.put('/api/notifications', {
      headers,
      data: {
        notify_new_match: true,
        notify_response_sent: false,
        quiet_hours_enabled: true,
        quiet_start: '23:00',
        quiet_end: '07:00',
        daily_digest: true,
        digest_time: '08:00',
      },
    });
    expect(res.ok()).toBeTruthy();

    const verify = await request.get('/api/notifications', { headers });
    const config = await verify.json();
    expect(config.notify_response_sent).toBe(false);
    expect(config.quiet_hours_enabled).toBe(true);
    expect(config.quiet_start).toBe('23:00');
    expect(config.digest_time).toBe('08:00');
  });

  test('PUT /api/notifications partial update works', async ({ request }) => {
    await request.put('/api/notifications', {
      headers,
      data: { email_enabled: true, telegram_enabled: false },
    });

    const res = await request.get('/api/notifications', { headers });
    const config = await res.json();
    expect(config.telegram_enabled).toBe(false);
  });
});
