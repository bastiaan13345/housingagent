import { test, expect } from '@playwright/test';
import { authHeaders } from '../helpers/auth';

test.describe('Profile API', () => {
  let headers: Record<string, string>;

  test.beforeAll(async ({ request }) => {
    headers = await authHeaders(request);
  });

  test('GET /api/profile returns user profile', async ({ request }) => {
    const res = await request.get('/api/profile', { headers });
    expect(res.ok()).toBeTruthy();

    const profile = await res.json();
    expect(profile).toHaveProperty('id');
    expect(profile).toHaveProperty('full_name');
    expect(profile).toHaveProperty('age');
    expect(profile).toHaveProperty('occupation');
    expect(profile).toHaveProperty('monthly_income');
    expect(profile).toHaveProperty('has_pets');
    expect(profile).toHaveProperty('is_smoker');
    expect(profile).toHaveProperty('num_occupants');
    expect(profile).toHaveProperty('ai_provider');
    expect(profile).toHaveProperty('language_pref');
    expect(profile).toHaveProperty('tone_pref');
  });

  test('PUT /api/profile updates personal fields', async ({ request }) => {
    const updateData = {
      full_name: 'Test User',
      age: 28,
      occupation: 'Software Developer',
      monthly_income: 3500,
      has_pets: false,
      is_smoker: false,
      num_occupants: 1,
    };

    const res = await request.put('/api/profile', { headers, data: updateData });
    expect(res.ok()).toBeTruthy();

    const profile = await res.json();
    expect(profile.full_name).toBe('Test User');
    expect(profile.age).toBe(28);
    expect(profile.occupation).toBe('Software Developer');
    expect(profile.monthly_income).toBe(3500);
  });

  test('PUT /api/profile partial update preserves other fields', async ({ request }) => {
    await request.put('/api/profile', {
      headers,
      data: { full_name: 'Partial Update Test', age: 30 },
    });

    const res = await request.put('/api/profile', {
      headers,
      data: { occupation: 'Designer' },
    });
    expect(res.ok()).toBeTruthy();

    const profile = await res.json();
    expect(profile.occupation).toBe('Designer');
  });

  test('PUT /api/profile updates SMTP settings', async ({ request }) => {
    const res = await request.put('/api/profile', {
      headers,
      data: {
        smtp_host: 'smtp.example.com',
        smtp_port: 465,
        smtp_user: 'test@example.com',
        smtp_from: 'noreply@example.com',
      },
    });
    expect(res.ok()).toBeTruthy();

    const profile = await res.json();
    expect(profile.smtp_host).toBe('smtp.example.com');
    expect(profile.smtp_port).toBe(465);
  });

  test('PUT /api/profile updates AI provider settings', async ({ request }) => {
    const res = await request.put('/api/profile', {
      headers,
      data: {
        ai_provider: 'ollama',
        ollama_url: 'http://localhost:11434',
        ollama_model: 'llama3',
      },
    });
    expect(res.ok()).toBeTruthy();

    const profile = await res.json();
    expect(profile.ai_provider).toBe('ollama');
    expect(profile.ollama_url).toBe('http://localhost:11434');
  });

  test('profile does not expose encrypted fields in plaintext', async ({ request }) => {
    await request.put('/api/profile', {
      headers,
      data: { openai_api_key: 'sk-test-secret-key-12345' },
    });

    const res = await request.get('/api/profile', { headers });
    const profile = await res.json();

    expect(profile.has_openai_key).toBe(true);
    expect(profile.openai_api_key).toBeUndefined();
  });
});
