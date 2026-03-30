import { APIRequestContext, expect } from '@playwright/test';

const TEST_PASSWORD = 'test-password-123';

/**
 * Authenticate and get a JWT token via the API.
 * Handles both first-run (creates password) and subsequent runs.
 */
export async function getAuthToken(request: APIRequestContext): Promise<string> {
  // Try login first
  const loginRes = await request.post('/api/auth/login', {
    data: { password: TEST_PASSWORD },
  });

  if (loginRes.ok()) {
    const body = await loginRes.json();
    return body.access_token;
  }

  throw new Error(`Login failed: ${loginRes.status()} ${await loginRes.text()}`);
}

/**
 * Get auth headers for authenticated API requests.
 */
export async function authHeaders(request: APIRequestContext): Promise<Record<string, string>> {
  const token = await getAuthToken(request);
  return { Authorization: `Bearer ${token}` };
}
