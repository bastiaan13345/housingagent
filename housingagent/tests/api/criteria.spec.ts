import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('Criteria API', () => {
  let headers: Record<string, string>;
  let createdId: number;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test.afterAll(async ({ request }) => {
    if (createdId) {
      await request.delete(`/api/criteria/${createdId}`, { headers });
    }
  });

  test('GET /api/criteria returns array', async ({ request }) => {
    const res = await request.get('/api/criteria', { headers });
    expect(res.ok()).toBeTruthy();

    const criteria = await res.json();
    expect(Array.isArray(criteria)).toBeTruthy();
  });

  test('default criteria profile is seeded', async ({ request }) => {
    const res = await request.get('/api/criteria', { headers });
    const criteria = await res.json();

    const mainProfile = criteria.find((c: any) => c.name === 'Main Search');
    expect(mainProfile).toBeDefined();
    expect(mainProfile.is_active).toBe(true);
  });

  test('POST /api/criteria creates a new profile', async ({ request }) => {
    const data = {
      name: 'Test Criteria Create',
      is_active: true,
      type_filter: ['studio'],
      price_min: 400,
      price_max: 900,
      size_min: 20,
      furnished_pref: 'furnished',
      required_keywords: ['balcony'],
      exclude_keywords: ['no pets'],
      auto_respond_enabled: false,
    };

    const res = await request.post('/api/criteria', { headers, data });
    expect(res.ok()).toBeTruthy();

    const profile = await res.json();
    expect(profile).toHaveProperty('id');
    expect(profile.name).toBe('Test Criteria Create');
    expect(profile.price_min).toBe(400);
    expect(profile.price_max).toBe(900);
    expect(profile.type_filter).toEqual(['studio']);
    expect(profile.required_keywords).toEqual(['balcony']);
    expect(profile.exclude_keywords).toEqual(['no pets']);

    createdId = profile.id;
  });

  test('PUT /api/criteria/{id} updates an existing profile', async ({ request }) => {
    const createRes = await request.post('/api/criteria', {
      headers,
      data: {
        name: 'Test Criteria Update',
        price_min: 0,
        price_max: 1000,
      },
    });
    const created = await createRes.json();

    const updateRes = await request.put(`/api/criteria/${created.id}`, {
      headers,
      data: {
        name: 'Test Criteria Updated',
        price_min: 300,
        price_max: 1200,
        is_active: true,
        type_filter: ['studio', 'apartment'],
        furnished_pref: 'any',
      },
    });
    expect(updateRes.ok()).toBeTruthy();

    const updated = await updateRes.json();
    expect(updated.name).toBe('Test Criteria Updated');
    expect(updated.price_min).toBe(300);
    expect(updated.price_max).toBe(1200);

    await request.delete(`/api/criteria/${created.id}`, { headers });
  });

  test('DELETE /api/criteria/{id} removes a profile', async ({ request }) => {
    const createRes = await request.post('/api/criteria', {
      headers,
      data: { name: 'Test Criteria Delete', price_max: 500 },
    });
    const created = await createRes.json();

    const deleteRes = await request.delete(`/api/criteria/${created.id}`, { headers });
    expect(deleteRes.ok()).toBeTruthy();

    const body = await deleteRes.json();
    expect(body.ok).toBe(true);
  });

  test('DELETE /api/criteria/{id} returns 404 for nonexistent', async ({ request }) => {
    const res = await request.delete('/api/criteria/99999', { headers });
    expect(res.status()).toBe(404);
  });

  test('POST /api/criteria/{id}/preview returns match count', async ({ request }) => {
    const createRes = await request.post('/api/criteria', {
      headers,
      data: {
        name: 'Test Criteria Preview',
        price_min: 0,
        price_max: 5000,
        type_filter: ['studio', 'apartment', 'room', 'house'],
        is_active: true,
      },
    });
    const created = await createRes.json();

    const previewRes = await request.post(`/api/criteria/${created.id}/preview`, { headers });
    expect(previewRes.ok()).toBeTruthy();

    const preview = await previewRes.json();
    expect(preview).toHaveProperty('matches');
    expect(preview).toHaveProperty('listings');
    expect(typeof preview.matches).toBe('number');

    await request.delete(`/api/criteria/${created.id}`, { headers });
  });

  test('POST /api/criteria validates price_max constraint', async ({ request }) => {
    const res = await request.post('/api/criteria', {
      headers,
      data: { name: 'Invalid', price_max: 99999 },
    });
    expect(res.status()).toBe(422);
  });

  test('POST /api/criteria validates negative price', async ({ request }) => {
    const res = await request.post('/api/criteria', {
      headers,
      data: { name: 'Invalid', price_min: -100 },
    });
    expect(res.status()).toBe(422);
  });
});
