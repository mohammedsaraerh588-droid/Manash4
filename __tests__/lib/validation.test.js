import {
  validateRequest,
  enrollSchema,
  progressSchema,
  courseCreateSchema,
  paginationSchema,
  registerSchema,
  loginSchema,
  createApiResponse,
  createErrorResponse,
  createPaginationResponse,
} from '@/lib/validation';

describe('Validation Module', () => {
  describe('enrollSchema', () => {
    it('should validate valid enrollment data', () => {
      const data = { courseId: 'abc123' };
      const result = validateRequest(enrollSchema, data);
      expect(result.valid).toBe(true);
      expect(result.data).toEqual(data);
    });

    it('should reject empty courseId', () => {
      const data = { courseId: '' };
      const result = validateRequest(enrollSchema, data);
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });
  });

  describe('progressSchema', () => {
    it('should validate valid progress data', () => {
      const data = { lessonId: 'lesson123', completed: true };
      const result = validateRequest(progressSchema, data);
      expect(result.valid).toBe(true);
      expect(result.data.completed).toBe(true);
    });

    it('should use default completed value', () => {
      const data = { lessonId: 'lesson123' };
      const result = validateRequest(progressSchema, data);
      expect(result.valid).toBe(true);
      expect(result.data.completed).toBe(true);
    });

    it('should reject missing lessonId', () => {
      const data = { completed: true };
      const result = validateRequest(progressSchema, data);
      expect(result.valid).toBe(false);
    });
  });

  describe('courseCreateSchema', () => {
    it('should validate valid course data', () => {
      const data = {
        title: 'Introduction to Medicine',
        description: 'A comprehensive guide to medical basics',
        discipline: 'Medicine',
        level: 'Beginner',
        price: 0,
      };
      const result = validateRequest(courseCreateSchema, data);
      expect(result.valid).toBe(true);
    });

    it('should reject short title', () => {
      const data = {
        title: 'Short',
        description: 'A comprehensive guide to medical basics',
        discipline: 'Medicine',
      };
      const result = validateRequest(courseCreateSchema, data);
      expect(result.valid).toBe(false);
      expect(result.errors[0].message).toContain('10 characters');
    });

    it('should reject short description', () => {
      const data = {
        title: 'Introduction to Medicine',
        description: 'Short',
        discipline: 'Medicine',
      };
      const result = validateRequest(courseCreateSchema, data);
      expect(result.valid).toBe(false);
    });

    it('should reject negative price', () => {
      const data = {
        title: 'Introduction to Medicine',
        description: 'A comprehensive guide to medical basics',
        discipline: 'Medicine',
        price: -10,
      };
      const result = validateRequest(courseCreateSchema, data);
      expect(result.valid).toBe(false);
    });
  });

  describe('paginationSchema', () => {
    it('should validate default pagination', () => {
      const result = validateRequest(paginationSchema, {});
      expect(result.valid).toBe(true);
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
    });

    it('should parse string numbers', () => {
      const data = { page: '2', limit: '10' };
      const result = validateRequest(paginationSchema, data);
      expect(result.valid).toBe(true);
      expect(result.data.page).toBe(2);
      expect(result.data.limit).toBe(10);
    });

    it('should reject invalid limit', () => {
      const data = { limit: '200' };
      const result = validateRequest(paginationSchema, data);
      expect(result.valid).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('should validate valid registration data', () => {
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      };
      const result = validateRequest(registerSchema, data);
      expect(result.valid).toBe(true);
    });

    it('should reject invalid email', () => {
      const data = {
        name: 'John',
        email: 'invalid-email',
        password: 'password123',
      };
      const result = validateRequest(registerSchema, data);
      expect(result.valid).toBe(false);
    });

    it('should reject short password', () => {
      const data = {
        name: 'John',
        email: 'john@example.com',
        password: 'short',
      };
      const result = validateRequest(registerSchema, data);
      expect(result.valid).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('should validate valid login data', () => {
      const data = { email: 'john@example.com', password: 'password123' };
      const result = validateRequest(loginSchema, data);
      expect(result.valid).toBe(true);
    });

    it('should reject missing password', () => {
      const data = { email: 'john@example.com' };
      const result = validateRequest(loginSchema, data);
      expect(result.valid).toBe(false);
    });
  });

  describe('API Response Helpers', () => {
    it('should create success response', () => {
      const response = createApiResponse({ id: 1 }, 'Success');
      expect(response.success).toBe(true);
      expect(response.data).toEqual({ id: 1 });
      expect(response.message).toBe('Success');
      expect(response.timestamp).toBeDefined();
    });

    it('should create error response', () => {
      const response = createErrorResponse('Bad Request', 'Invalid input', 400);
      expect(response.success).toBe(false);
      expect(response.error).toBe('Bad Request');
      expect(response.statusCode).toBe(400);
    });

    it('should create pagination response', () => {
      const items = [1, 2, 3];
      const response = createPaginationResponse(items, 100, 1, 20);
      expect(response.items).toEqual(items);
      expect(response.pagination.total).toBe(100);
      expect(response.pagination.totalPages).toBe(5);
      expect(response.pagination.hasNextPage).toBe(true);
    });
  });
});
