import { test, expect } from '@playwright/test';

test.describe('Health & Auth Endpoints', () => {
  test('GET /api/health returns ok', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.status).toBe('ok');
  });

  test('GET /api/auth/check returns password_set boolean', async ({ request }) => {
    const res = await request.get('/api/auth/check');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body).toHaveProperty('password_set');
    expect(typeof body.password_set).toBe('boolean');
  });

  test('POST /api/auth/login with correct password returns token', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { password: 'test-password-123' },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body).toHaveProperty('access_token');
    expect(body.token_type).toBe('bearer');
    expect(body.access_token.length).toBeGreaterThan(10);
  });

  test('POST /api/auth/login with wrong password returns 401', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { password: 'definitely-wrong-password-xyz' },
    });
    expect(res.status()).toBe(401);
  });

  test('authenticated endpoints reject requests without token', async ({ request }) => {
    const endpoints = [
      '/api/listings',
      '/api/sources',
      '/api/criteria',
      '/api/profile',
      '/api/notifications',
      '/api/history',
    ];

    for (const endpoint of endpoints) {
      const res = await request.get(endpoint);
      expect(res.status()).toBe(403);
    }
  });

  test('authenticated endpoints accept valid JWT token', async ({ request }) => {
    const loginRes = await request.post('/api/auth/login', {
      data: { password: 'test-password-123' },
    });
    const { access_token } = await loginRes.json();
    const headers = { Authorization: `Bearer ${access_token}` };

    const endpoints = [
      '/api/listings',
      '/api/sources',
      '/api/criteria',
      '/api/profile',
      '/api/notifications',
      '/api/history',
    ];

    for (const endpoint of endpoints) {
      const res = await request.get(endpoint, { headers });
      expect(res.ok()).toBeTruthy();
    }
  });

  test('invalid JWT token returns 401', async ({ request }) => {
    const res = await request.get('/api/listings', {
      headers: { Authorization: 'Bearer invalid.token.here' },
    });
    expect(res.status()).toBe(401);
  });
});
