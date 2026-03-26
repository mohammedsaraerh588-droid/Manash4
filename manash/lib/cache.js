import { PrismaClient } from "@prisma/client";

class CacheService {
  constructor() {
    this.cache = new Map();
    this.defaultTTL = 300000;
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  set(key, value, ttl = this.defaultTTL) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl,
    });
  }

  delete(key) {
    this.cache.delete(key);
  }

  deletePattern(pattern) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  clear() {
    this.cache.clear();
  }

  invalidateCourse(courseId) {
    this.deletePattern(`course:${courseId}`);
    this.deletePattern(`modules:${courseId}`);
    this.deletePattern(`enrollment:${courseId}`);
  }

  invalidateUser(userId) {
    this.deletePattern(`user:${userId}`);
    this.deletePattern(`progress:${userId}`);
  }
}

const cacheService = new CacheService();

export const cacheKeys = {
  course: (id) => `course:${id}`,
  courses: (filters) => `courses:${JSON.stringify(filters)}`,
  modules: (courseId) => `modules:${courseId}`,
  lesson: (id) => `lesson:${id}`,
  enrollment: (userId, courseId) => `enrollment:${userId}:${courseId}`,
  userEnrollments: (userId) => `userEnrollments:${userId}`,
  progress: (userId, courseId) => `progress:${userId}:${courseId}`,
  instructorCourses: (userId) => `instructorCourses:${userId}`,
};

export async function withCache(key, fetchFn, ttl = 300000) {
  const cached = cacheService.get(key);
  if (cached) return cached;

  const data = await fetchFn();
  cacheService.set(key, data, ttl * 1000);
  return data;
}

export function invalidateCache(pattern) {
  cacheService.deletePattern(pattern);
}

export const CACHE_TTL = {
  COURSE_DETAILS: 600,
  COURSE_LIST: 300,
  MODULES: 300,
  LESSONS: 300,
  ENROLLMENT: 60,
  PROGRESS: 30,
  USER_PROFILE: 300,
};

export default cacheService;
