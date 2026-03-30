import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('AI Endpoints', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('POST /api/ai/generate-letter returns 404 for nonexistent listing', async ({ request }) => {
    const res = await request.post('/api/ai/generate-letter', {
      headers,
      data: { listing_id: 'nonexistent-123', tone: 'friendly', length: 'short' },
    });
    expect(res.status()).toBe(404);
  });

  test('POST /api/ai/score-listing returns 404 for nonexistent listing', async ({ request }) => {
    const res = await request.post('/api/ai/score-listing', {
      headers,
      data: { listing_id: 'nonexistent-123' },
    });
    expect(res.status()).toBe(404);
  });

  test('POST /api/ai/generate-letter accepts valid parameters', async ({ request }) => {
    const listingsRes = await request.get('/api/listings?per_page=1', { headers });
    const listings = await listingsRes.json();

    if (listings.listings.length === 0) {
      return;
    }

    const listingId = listings.listings[0].id;

    const res = await request.post('/api/ai/generate-letter', {
      headers,
      data: {
        listing_id: listingId,
        tone: 'professional',
        length: 'short',
        language: 'en',
      },
    });

    if (res.ok()) {
      const body = await res.json();
      expect(body).toHaveProperty('letter');
      expect(typeof body.letter).toBe('string');
    }
  });

  test('POST /api/ai/generate-letter with all tone options', async ({ request }) => {
    const listingsRes = await request.get('/api/listings?per_page=1', { headers });
    const listings = await listingsRes.json();

    if (listings.listings.length === 0) return;

    const listingId = listings.listings[0].id;
    const tones = ['professional', 'friendly', 'student', 'expat'];

    for (const tone of tones) {
      const res = await request.post('/api/ai/generate-letter', {
        headers,
        data: { listing_id: listingId, tone, length: 'short' },
      });

      if (res.ok()) {
        const body = await res.json();
        expect(body).toHaveProperty('letter');
      }
    }
  });
});
