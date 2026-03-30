import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('Listings API', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('GET /api/listings returns paginated response', async ({ request }) => {
    const res = await request.get('/api/listings', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body).toHaveProperty('listings');
    expect(body).toHaveProperty('total');
    expect(body).toHaveProperty('page');
    expect(body).toHaveProperty('per_page');
    expect(body).toHaveProperty('pages');
    expect(Array.isArray(body.listings)).toBeTruthy();
    expect(typeof body.total).toBe('number');
    expect(body.page).toBe(1);
  });

  test('GET /api/listings supports pagination parameters', async ({ request }) => {
    const res = await request.get('/api/listings?page=1&per_page=5', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body.per_page).toBe(5);
  });

  test('GET /api/listings rejects per_page > 200', async ({ request }) => {
    const res = await request.get('/api/listings?per_page=999', { headers });
    expect(res.status()).toBe(422);
  });

  test('GET /api/listings supports source filter', async ({ request }) => {
    const res = await request.get('/api/listings?source=Pararius', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    for (const listing of body.listings) {
      expect(listing.source).toBe('Pararius');
    }
  });

  test('GET /api/listings supports type filter', async ({ request }) => {
    const res = await request.get('/api/listings?listing_type=studio', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    for (const listing of body.listings) {
      expect(listing.type).toBe('studio');
    }
  });

  test('GET /api/listings supports price range filter', async ({ request }) => {
    const res = await request.get('/api/listings?price_min=500&price_max=1000', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    for (const listing of body.listings) {
      expect(listing.price_month).toBeGreaterThanOrEqual(500);
      expect(listing.price_month).toBeLessThanOrEqual(1000);
    }
  });

  test('GET /api/listings supports sorting', async ({ request }) => {
    const res = await request.get('/api/listings?sort_by=price_month&sort_order=asc', { headers });
    expect(res.ok()).toBeTruthy();
  });

  test('GET /api/listings/stats returns statistics object', async ({ request }) => {
    const res = await request.get('/api/listings/stats', { headers });
    expect(res.ok()).toBeTruthy();

    const body = await res.json();
    expect(body).toHaveProperty('total');
    expect(body).toHaveProperty('today');
    expect(body).toHaveProperty('new');
    expect(body).toHaveProperty('applied');
    expect(body).toHaveProperty('auto_responded');
    expect(body).toHaveProperty('active_sources');
    expect(typeof body.total).toBe('number');
  });

  test('GET /api/listings/{id} returns 404 for nonexistent listing', async ({ request }) => {
    const res = await request.get('/api/listings/nonexistent-id-12345', { headers });
    expect(res.status()).toBe(404);
  });

  test('PATCH /api/listings/{id}/status returns 404 for nonexistent listing', async ({ request }) => {
    const res = await request.patch('/api/listings/nonexistent-id-12345/status', {
      headers,
      data: { status: 'seen' },
    });
    expect(res.status()).toBe(404);
  });

  test('GET /api/listings returns correct listing schema', async ({ request }) => {
    const res = await request.get('/api/listings?per_page=1', { headers });
    const body = await res.json();

    if (body.listings.length > 0) {
      const listing = body.listings[0];
      expect(listing).toHaveProperty('id');
      expect(listing).toHaveProperty('source');
      expect(listing).toHaveProperty('title');
      expect(listing).toHaveProperty('url');
      expect(listing).toHaveProperty('address');
      expect(listing).toHaveProperty('neighborhood');
      expect(listing).toHaveProperty('city');
      expect(listing).toHaveProperty('type');
      expect(listing).toHaveProperty('price_month');
      expect(listing).toHaveProperty('utilities_included');
      expect(listing).toHaveProperty('size_m2');
      expect(listing).toHaveProperty('rooms');
      expect(listing).toHaveProperty('furnished');
      expect(listing).toHaveProperty('status');
      expect(listing).toHaveProperty('matched_criteria');
      expect(listing).toHaveProperty('auto_responded');
      expect(listing).toHaveProperty('notes');
      expect(listing).toHaveProperty('ai_score');
      expect(listing).toHaveProperty('ai_summary');
    }
  });
});
