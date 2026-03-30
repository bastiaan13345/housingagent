import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('Sources API', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('GET /api/sources returns array of source configs', async ({ request }) => {
    const res = await request.get('/api/sources', { headers });
    expect(res.ok()).toBeTruthy();

    const sources = await res.json();
    expect(Array.isArray(sources)).toBeTruthy();
    expect(sources.length).toBeGreaterThan(0);
  });

  test('each source has correct schema', async ({ request }) => {
    const res = await request.get('/api/sources', { headers });
    const sources = await res.json();

    for (const source of sources) {
      expect(source).toHaveProperty('id');
      expect(source).toHaveProperty('name');
      expect(source).toHaveProperty('url');
      expect(source).toHaveProperty('tier');
      expect(source).toHaveProperty('is_active');
      expect(source).toHaveProperty('scrape_interval_minutes');
      expect(source).toHaveProperty('last_scrape_status');
      expect(source).toHaveProperty('min_delay_seconds');
      expect(typeof source.is_active).toBe('boolean');
      expect(typeof source.scrape_interval_minutes).toBe('number');
      expect([1, 2, 3]).toContain(source.tier);
    }
  });

  test('default sources are seeded correctly', async ({ request }) => {
    const res = await request.get('/api/sources', { headers });
    const sources = await res.json();

    const sourceNames = sources.map((s: any) => s.name);
    expect(sourceNames).toContain('Pararius');
    expect(sourceNames).toContain('Funda');
    expect(sourceNames).toContain('Huurwoningen');
    expect(sourceNames).toContain('Kamernet');
    expect(sourceNames).toContain('SSH');
  });

  test('PATCH /api/sources/{id} can toggle active status', async ({ request }) => {
    const sourcesRes = await request.get('/api/sources', { headers });
    const sources = await sourcesRes.json();
    const source = sources[0];

    const newStatus = !source.is_active;
    const patchRes = await request.patch(`/api/sources/${source.id}`, {
      headers,
      data: { is_active: newStatus },
    });
    expect(patchRes.ok()).toBeTruthy();

    const updated = await patchRes.json();
    expect(updated.is_active).toBe(newStatus);

    await request.patch(`/api/sources/${source.id}`, {
      headers,
      data: { is_active: source.is_active },
    });
  });

  test('PATCH /api/sources/{id} can update scrape interval', async ({ request }) => {
    const sourcesRes = await request.get('/api/sources', { headers });
    const sources = await sourcesRes.json();
    const source = sources[0];

    const patchRes = await request.patch(`/api/sources/${source.id}`, {
      headers,
      data: { scrape_interval_minutes: 60 },
    });
    expect(patchRes.ok()).toBeTruthy();

    const updated = await patchRes.json();
    expect(updated.scrape_interval_minutes).toBe(60);

    await request.patch(`/api/sources/${source.id}`, {
      headers,
      data: { scrape_interval_minutes: source.scrape_interval_minutes },
    });
  });

  test('POST /api/sources/{id}/scrape triggers scrape', async ({ request }) => {
    const sourcesRes = await request.get('/api/sources', { headers });
    const sources = await sourcesRes.json();
    const source = sources.find((s: any) => s.is_active);

    if (source) {
      const res = await request.post(`/api/sources/${source.id}/scrape`, { headers });
      expect(res.ok()).toBeTruthy();

      const body = await res.json();
      expect(body).toHaveProperty('ok', true);
      expect(body).toHaveProperty('message');
    }
  });

  test('POST /api/sources/{id}/scrape returns 404 for nonexistent source', async ({ request }) => {
    const res = await request.post('/api/sources/99999/scrape', { headers });
    expect(res.status()).toBe(404);
  });
});
