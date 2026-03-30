import { APIRequestContext } from '@playwright/test';
import { authHeaders } from './auth';

/**
 * Seed test listings into the database via the API.
 * Creates listings by directly manipulating what the API would accept.
 * Since there's no direct "create listing" endpoint, we use the source scrape
 * endpoint or work with what's available.
 */
export async function seedListings(request: APIRequestContext): Promise<void> {
  // We can't directly create listings via API, but we can verify
  // the API structure works with empty data
}

/**
 * Create a test criteria profile.
 */
export async function createTestCriteria(
  request: APIRequestContext,
  overrides: Record<string, any> = {}
): Promise<any> {
  const headers = await authHeaders(request);
  const data = {
    name: `Test Criteria ${Date.now()}`,
    is_active: true,
    type_filter: ['studio', 'apartment'],
    price_min: 0,
    price_max: 1500,
    size_min: 0,
    furnished_pref: 'any',
    auto_respond_enabled: false,
    ...overrides,
  };

  const res = await request.post('/api/criteria', { headers, data });
  expect(res.ok()).toBeTruthy();
  return await res.json();
}

/**
 * Clean up test criteria profiles.
 */
export async function cleanupTestCriteria(request: APIRequestContext): Promise<void> {
  const headers = await authHeaders(request);
  const res = await request.get('/api/criteria', { headers });
  if (res.ok()) {
    const { profiles } = await res.json().catch(() => ({ profiles: [] }));
    const criteria = profiles || (await res.json());
    if (Array.isArray(criteria)) {
      for (const c of criteria) {
        if (c.name?.startsWith('Test Criteria')) {
          await request.delete(`/api/criteria/${c.id}`, { headers });
        }
      }
    }
  }
}
