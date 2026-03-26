import {
  logger,
  logAuth,
  logEnrollment,
  logProgress,
  logCourse,
  logApi,
  LogLevel,
  LogCategory,
} from '@/lib/logger';

describe('Logger Module', () => {
  beforeEach(() => {
    logger.clear();
  });

  describe('Basic Logging', () => {
    it('should log info messages', () => {
      const entry = logger.info(LogCategory.AUTH, 'Test message', { userId: '123' });
      expect(entry.message).toBe('Test message');
      expect(entry.level).toBe(LogLevel.INFO);
      expect(entry.category).toBe(LogCategory.AUTH);
    });

    it('should log error messages', () => {
      const entry = logger.error(LogCategory.API, 'Error occurred', { error: 'test' });
      expect(entry.level).toBe(LogLevel.ERROR);
    });

    it('should log warn messages', () => {
      const entry = logger.warn(LogCategory.SECURITY, 'Warning', { detail: 'test' });
      expect(entry.level).toBe(LogLevel.WARN);
    });

    it('should log debug messages', () => {
      const entry = logger.debug(LogCategory.API, 'Debug info', { detail: 'test' });
      expect(entry.level).toBe(LogLevel.DEBUG);
    });
  });

  describe('logAuth', () => {
    it('should log successful login', () => {
      logAuth.login('user123', 'user@test.com', '192.168.1.1', true);
      const logs = logger.getLogs({ category: LogCategory.AUTH });
      expect(logs).toHaveLength(1);
      expect(logs[0].message).toBe('User logged in');
    });

    it('should log failed login attempt', () => {
      logAuth.failedAttempt('user@test.com', '192.168.1.1', 'Invalid password');
      const logs = logger.getLogs({ category: LogCategory.SECURITY });
      expect(logs).toHaveLength(1);
      expect(logs[0].message).toBe('Failed login attempt');
    });

    it('should log logout', () => {
      logAuth.logout('user123', '192.168.1.1');
      const logs = logger.getLogs({ category: LogCategory.AUTH });
      expect(logs[0].message).toBe('User logged out');
    });
  });

  describe('logEnrollment', () => {
    it('should log enrollment', () => {
      logEnrollment.enrolled('user123', 'course123', '192.168.1.1');
      const logs = logger.getLogs({ category: LogCategory.ENROLLMENT });
      expect(logs[0].message).toBe('User enrolled in course');
    });

    it('should log failed enrollment', () => {
      logEnrollment.failed('user123', 'course123', '192.168.1.1', 'Already enrolled');
      const logs = logger.getLogs({ category: LogCategory.ENROLLMENT });
      expect(logs[0].message).toBe('Enrollment failed');
    });
  });

  describe('logProgress', () => {
    it('should log lesson completion', () => {
      logProgress.lessonCompleted('user123', 'lesson123', '192.168.1.1');
      const logs = logger.getLogs({ category: LogCategory.PROGRESS });
      expect(logs[0].message).toBe('User completed lesson');
    });

    it('should log course progress update', () => {
      logProgress.courseProgress('user123', 'course123', 50, '192.168.1.1');
      const logs = logger.getLogs({ category: LogCategory.PROGRESS });
      expect(logs[0].context.percentage).toBe(50);
    });
  });

  describe('logCourse', () => {
    it('should log course creation', () => {
      logCourse.created('user123', 'course123', '192.168.1.1');
      const logs = logger.getLogs({ category: LogCategory.COURSE });
      expect(logs[0].message).toBe('Course created');
    });

    it('should log course deletion', () => {
      logCourse.deleted('user123', 'course123', '192.168.1.1');
      const logs = logger.getLogs({ category: LogCategory.COURSE });
      expect(logs[0].level).toBe(LogLevel.WARN);
    });
  });

  describe('Filtering', () => {
    it('should filter by level', () => {
      logger.info(LogCategory.API, 'Info message');
      logger.error(LogCategory.API, 'Error message');
      const errors = logger.getLogs({ level: LogLevel.ERROR });
      expect(errors).toHaveLength(1);
    });

    it('should filter by category', () => {
      logger.info(LogCategory.AUTH, 'Auth message');
      logger.info(LogCategory.API, 'API message');
      const authLogs = logger.getLogs({ category: LogCategory.AUTH });
      expect(authLogs).toHaveLength(1);
    });
  });
});
