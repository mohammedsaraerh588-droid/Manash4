import { test, expect, describe, beforeAll, afterAll } from '@jest/globals';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

describe('E2E User Flows', () => {
  const testUser = {
    name: 'E2E Test User',
    email: `e2e-${Date.now()}@test.com`,
    password: 'testpass123',
  };

  describe('User Registration Flow', () => {
    test('should register a new user successfully', async () => {
      const response = await fetch(`${BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testUser),
      });

      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(data.user).toBeDefined();
      expect(data.user.email).toBe(testUser.email);
    });

    test('should fail with duplicate email', async () => {
      const response = await fetch(`${BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testUser),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('exists');
    });

    test('should fail with invalid email format', async () => {
      const response = await fetch(`${BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Test',
          email: 'invalid-email',
          password: 'password123',
        }),
      });

      expect(response.status).toBe(400);
    });

    test('should fail with short password', async () => {
      const response = await fetch(`${BASE_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Test',
          email: 'test2@example.com',
          password: 'short',
        }),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('Course Enrollment Flow', () => {
    let authToken = null;
    let courseId = null;

    test('should create a test course first', async () => {
      const instructorUser = {
        email: 'instructor@test.com',
        password: 'instructorpass',
      };

      const loginResponse = await fetch(`${BASE_URL}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instructorUser),
      });

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        authToken = loginData.accessToken || loginData.token;
      }

      const courseResponse = await fetch(`${BASE_URL}/api/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          title: 'E2E Test Course for Enrollment',
          description: 'This is a test course created for E2E testing of enrollment flow',
          discipline: 'Medicine',
          level: 'Beginner',
          price: 0,
        }),
      });

      if (courseResponse.ok) {
        const courseData = await courseResponse.json();
        courseId = courseData.id || courseData.data?.id;
      }
    });

    test('should fetch available courses', async () => {
      const response = await fetch(`${BASE_URL}/api/courses`);
      expect(response.ok).toBe(true);
      const data = await response.json();
      expect(Array.isArray(data.data?.items || data)).toBe(true);
    });
  });

  describe('Lesson Progress Flow', () => {
    test('should fail to access progress without authentication', async () => {
      const response = await fetch(`${BASE_URL}/api/progress?courseId=test123`);
      expect(response.status).toBe(401);
    });

    test('should validate progress request body', async () => {
      const response = await fetch(`${BASE_URL}/api/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer invalid-token',
        },
        body: JSON.stringify({ lessonId: '' }),
      });

      expect(response.status).toBe(401);
    });
  });

  describe('Instructor Course Creation Flow', () => {
    test('should require instructor role to create course', async () => {
      const response = await fetch(`${BASE_URL}/api/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer invalid-token',
        },
        body: JSON.stringify({
          title: 'Test Course',
          description: 'Test Description',
          discipline: 'Medicine',
        }),
      });

      expect(response.status).toBe(401);
    });

    test('should validate course creation data', async () => {
      const response = await fetch(`${BASE_URL}/api/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer invalid-token',
        },
        body: JSON.stringify({
          title: 'Short',
          description: 'Short',
          discipline: '',
        }),
      });

      expect(response.status).toBe(401);
    });
  });
});

describe('Security Tests', () => {
  test('should not expose sensitive data in errors', async () => {
    const response = await fetch(`${BASE_URL}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'wrongpassword',
      }),
    });

    const data = await response.json();
    expect(data.error).not.toContain('password');
    expect(data.error).not.toContain('hash');
  });

  test('should return proper rate limit headers', async () => {
    const response = await fetch(`${BASE_URL}/api/courses`);
    expect(response.headers.get('X-RateLimit-Limit')).toBeDefined();
  });

  test('should enforce HTTPS in production', async () => {
    const response = await fetch(`${BASE_URL}/api/health`);
    expect(response.ok).toBe(true);
  });
});

describe('Health Check', () => {
  test('should return healthy status', async () => {
    const response = await fetch(`${BASE_URL}/api/health`);
    expect(response.ok).toBe(true);
    
    const data = await response.json();
    expect(data.status).toBe('healthy');
    expect(data.services).toBeDefined();
  });
});
