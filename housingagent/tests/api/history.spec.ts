import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('History API', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('GET /api/history returns paginated entries', async ({ request }) => {
    const res = await request.get('/api/history', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body).toHaveProperty('entries');
    expect(body).toHaveProperty('total');
    expect(body).toHaveProperty('page');
    expect(body).toHaveProperty('per_page');
    expect(Array.isArray(body.entries)).toBeTruthy();
  });

  test('GET /api/history supports entry_type filter', async ({ request }) => {
    const res = await request.get('/api/history?entry_type=scrape', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    for (const entry of body.entries) {
      expect(entry.entry_type).toBe('scrape');
    }
  });

  test('GET /api/history supports pagination', async ({ request }) => {
    const res = await request.get('/api/history?page=1&per_page=5', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.entries.length).toBeLessThanOrEqual(5);
  });

  test('GET /api/history/export returns JSON by default', async ({ request }) => {
    const res = await request.get('/api/history/export?format=json', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body).toHaveProperty('data');
    expect(Array.isArray(body.data)).toBeTruthy();
  });

  test('GET /api/history/export supports CSV format', async ({ request }) => {
    const res = await request.get('/api/history/export?format=csv', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body).toHaveProperty('csv');
    expect(typeof body.csv).toBe('string');
  });

  test('history entry has correct schema', async ({ request }) => {
    const res = await request.get('/api/history?per_page=1', { headers });
    const body = await res.json();

    if (body.entries.length > 0) {
      const entry = body.entries[0];
      expect(entry).toHaveProperty('id');
      expect(entry).toHaveProperty('entry_type');
      expect(entry).toHaveProperty('source');
      expect(entry).toHaveProperty('message');
      expect(entry).toHaveProperty('success');
      expect(entry).toHaveProperty('created_at');
    }
  });
});
