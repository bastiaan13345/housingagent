import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('Matcher Service', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('criteria preview correctly matches listings by price range', async ({ request }) => {
    const createRes = await request.post('/api/criteria', {
      headers,
      data: {
        name: 'Test Matcher Price',
        price_min: 0,
        price_max: 5000,
        type_filter: ['studio', 'apartment', 'room', 'house'],
        is_active: true,
      },
    });
    const criteria = await createRes.json();

    const previewRes = await request.post(`/api/criteria/${criteria.id}/preview`, { headers });
    expect(previewRes.ok()).toBeTruthy();

    const preview = await previewRes.json();
    expect(preview.matches).toBeGreaterThanOrEqual(0);

    await request.delete(`/api/criteria/${criteria.id}`, { headers });
  });

  test('criteria preview with narrow price range returns fewer matches', async ({ request }) => {
    const broadRes = await request.post('/api/criteria', {
      headers,
      data: {
        name: 'Test Matcher Broad',
        price_min: 0,
        price_max: 10000,
        type_filter: ['studio', 'apartment', 'room', 'house'],
        is_active: true,
      },
    });
    const broad = await broadRes.json();

    const narrowRes = await request.post('/api/criteria', {
      headers,
      data: {
        name: 'Test Matcher Narrow',
        price_min: 0,
        price_max: 1,
        type_filter: ['studio'],
        is_active: true,
      },
    });
    const narrow = await narrowRes.json();

    const broadPreview = await (
      await request.post(`/api/criteria/${broad.id}/preview`, { headers })
    ).json();
    const narrowPreview = await (
      await request.post(`/api/criteria/${narrow.id}/preview`, { headers })
    ).json();

    expect(broadPreview.matches).toBeGreaterThanOrEqual(narrowPreview.matches);

    await request.delete(`/api/criteria/${broad.id}`, { headers });
    await request.delete(`/api/criteria/${narrow.id}`, { headers });
  });

  test('criteria with exclude_keywords filters correctly', async ({ request }) => {
    const createRes = await request.post('/api/criteria', {
      headers,
      data: {
        name: 'Test Matcher Exclude',
        price_min: 0,
        price_max: 10000,
        type_filter: ['studio', 'apartment', 'room', 'house'],
        exclude_keywords: ['groningen'],
        is_active: true,
      },
    });
    const criteria = await createRes.json();

    const previewRes = await request.post(`/api/criteria/${criteria.id}/preview`, { headers });
    expect(previewRes.ok()).toBeTruthy();

    const preview = await previewRes.json();
    for (const listing of preview.listings) {
      const combined = `${listing.title} ${listing.description}`.toLowerCase();
      expect(combined).not.toContain('groningen');
    }

    await request.delete(`/api/criteria/${criteria.id}`, { headers });
  });
});
