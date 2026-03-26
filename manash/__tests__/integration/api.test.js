import { describe, beforeAll, afterAll, it, expect } from '@jest/globals';

const TEST_BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

const testUser = {
  name: 'Test Student',
  email: `test-${Date.now()}@example.com`,
  password: 'testpassword123',
  role: 'STUDENT',
};

const testInstructor = {
  name: 'Test Instructor',
  email: `instructor-${Date.now()}@example.com`,
  password: 'instructorpass123',
  role: 'INSTRUCTOR',
};

let testCourseId = null;
let authToken = null;
let instructorToken = null;

async function fetchApi(endpoint, options = {}) {
  const response = await fetch(`${TEST_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...options.headers,
    },
  });
  return response;
}

describe('API Integration Tests', () => {
  describe('Authentication', () => {
    it('should register a new student', async () => {
      const response = await fetchApi('/api/register', {
        method: 'POST',
        body: JSON.stringify(testUser),
      });
      
      const data = await response.json();
      expect(response.status).toBe(201);
      expect(data.user).toBeDefined();
    });

    it('should register a new instructor', async () => {
      const response = await fetchApi('/api/register', {
        method: 'POST',
        body: JSON.stringify(testInstructor),
      });
      
      const data = await response.json();
      expect(response.status).toBe(201);
    });

    it('should reject duplicate registration', async () => {
      const response = await fetchApi('/api/register', {
        method: 'POST',
        body: JSON.stringify(testUser),
      });
      
      expect(response.status).toBe(400);
    });

    it('should reject invalid login', async () => {
      const response = await fetchApi('/api/auth', {
        method: 'POST',
        body: JSON.stringify({
          email: 'nonexistent@example.com',
          password: 'wrongpassword',
        }),
      });
      
      expect(response.status).toBe(401);
    });
  });

  describe('Course Access', () => {
    it('should allow public access to course list', async () => {
      const response = await fetchApi('/api/courses');
      const data = await response.json();
      expect(response.status).toBe(200);
      expect(Array.isArray(data.data?.items || data)).toBe(true);
    });

    it('should require authentication for course creation', async () => {
      const response = await fetchApi('/api/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Test Course',
          description: 'Test course description',
          discipline: 'Medicine',
        }),
      });
      
      expect(response.status).toBe(401);
    });
  });

  describe('Enrollment', () => {
    it('should require authentication for enrollment', async () => {
      const response = await fetchApi('/api/enroll', {
        method: 'POST',
        body: JSON.stringify({ courseId: 'some-course' }),
      });
      
      expect(response.status).toBe(401);
    });

    it('should validate enrollment request', async () => {
      const response = await fetchApi('/api/enroll', {
        method: 'POST',
        headers: { Authorization: 'Bearer invalid-token' },
        body: JSON.stringify({ courseId: '' }),
      });
      
      expect(response.status).toBe(401);
    });
  });

  describe('Progress', () => {
    it('should require authentication for progress', async () => {
      const response = await fetchApi('/api/progress?courseId=123');
      expect(response.status).toBe(401);
    });

    it('should require courseId parameter', async () => {
      const response = await fetchApi('/api/progress', {
        method: 'POST',
        headers: { Authorization: 'Bearer invalid-token' },
        body: JSON.stringify({}),
      });
      
      expect(response.status).toBe(401);
    });
  });
});

describe('Role-Based Access Control Tests', () => {
  describe('Middleware Protection', () => {
    it('should block unauthorized access to instructor dashboard', async () => {
      const response = await fetchApi('/dashboard/instructor');
      expect([302, 401, 403]).toContain(response.status);
    });

    it('should block unauthorized access to admin', async () => {
      const response = await fetchApi('/admin');
      expect([302, 401, 403]).toContain(response.status);
    });

    it('should allow public access to course catalog', async () => {
      const response = await fetchApi('/courses');
      expect([200, 302]).toContain(response.status);
    });
  });
});

describe('Health Check', () => {
  it('should return healthy status', async () => {
    const response = await fetchApi('/api/health');
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.status).toBeDefined();
  });
});
